import { randomUUID } from "node:crypto";
import { mkdirSync, writeFileSync, unlinkSync } from "node:fs";
import path from "node:path";
import { ValidationError } from "./blog-store";

/**
 * Featured / inline image storage — mirrors the validator's save_blog_image:
 * extension allow-list, 5 MB cap, magic-byte sniffing, and server-generated
 * filenames so a client-supplied name never touches disk.
 */

export const UPLOAD_DIR = path.resolve(
  process.env.UPLOAD_DIR?.trim() || path.join(process.cwd(), "uploads"),
);

mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".gif", ".webp"]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function looksLikeImage(head: Buffer): boolean {
  if (head.length >= 8 && head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return true; // PNG
  }
  if (head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) {
    return true; // JPEG
  }
  if (head.length >= 6) {
    const sig = head.subarray(0, 6).toString("latin1");
    if (sig === "GIF87a" || sig === "GIF89a") return true; // GIF
  }
  if (head.length >= 12) {
    const riff = head.subarray(0, 4).toString("latin1");
    const webp = head.subarray(8, 12).toString("latin1");
    if (riff === "RIFF" && webp === "WEBP") return true; // WEBP
  }
  return false;
}

export type UploadedFile = {
  originalname: string;
  buffer: Buffer;
};

/**
 * Validate and store an uploaded image. Returns the stored filename, or ""
 * when no file was provided. Throws ValidationError on bad input.
 */
export function saveBlogImage(file: UploadedFile | undefined): string {
  if (!file || !file.originalname) return "";

  const extension = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(extension)) {
    throw new ValidationError("Image must be a JPG, PNG, GIF, or WEBP file.");
  }

  const data = file.buffer;
  if (!data || data.length === 0) return "";
  if (data.length > MAX_IMAGE_BYTES) {
    throw new ValidationError("Image must be 5 MB or smaller.");
  }
  if (!looksLikeImage(data.subarray(0, 16))) {
    throw new ValidationError("That file does not look like a valid image.");
  }

  const filename = `${randomUUID().replace(/-/g, "")}${extension}`;
  writeFileSync(path.join(UPLOAD_DIR, filename), data);
  return filename;
}

/** Remove a stored image, ignoring anything that escapes the upload folder. */
export function deleteBlogImage(filename: string): void {
  if (!filename) return;
  const target = path.resolve(UPLOAD_DIR, filename);
  if (path.dirname(target) !== UPLOAD_DIR) return;
  try {
    unlinkSync(target);
  } catch {
    // Already gone — nothing to clean up.
  }
}
