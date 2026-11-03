import { timingSafeEqual, randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Request, Response, NextFunction } from "express";

/**
 * Admin authentication — mirrors the validator's scheme: fixed credentials
 * from the environment (defaulting to the shared demo login), a constant-time
 * comparison, and a "remember me" session that survives restarts.
 */

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL?.trim() || "admin@hiqain.com";
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD?.trim() || "password";

// ~10 years — browsers cap cookie lifetimes, so this is effectively "never".
export const REMEMBER_DAYS = 3650;
export const SESSION_COOKIE = "ic_admin";

/**
 * A stable secret is required so signed "remember me" cookies survive a server
 * restart. Use SECRET_KEY from the environment, else a key persisted on disk.
 */
export function loadSecretKey(): string {
  const envKey = process.env.SECRET_KEY?.trim();
  if (envKey) return envKey;

  const keyFile = path.join(process.cwd(), ".secret_key");
  try {
    const existing = readFileSync(keyFile, "utf8").trim();
    if (existing) return existing;
  } catch {
    // No file yet — fall through and create one.
  }

  const generated = randomBytes(32).toString("hex");
  try {
    writeFileSync(keyFile, generated);
  } catch {
    // Fall back to an in-memory key if the file can't be written.
  }
  return generated;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    // Still compare against a fixed-length value to avoid early return timing.
    timingSafeEqual(bufA, bufA);
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

export function checkCredentials(email: string, password: string): boolean {
  const emailOk = safeEqual((email || "").toLowerCase(), ADMIN_EMAIL.toLowerCase());
  const passwordOk = safeEqual(password || "", ADMIN_PASSWORD);
  return emailOk && passwordOk;
}

export function isAuthed(req: Request): boolean {
  return req.signedCookies?.[SESSION_COOKIE] === "1";
}

/** Express guard for admin-only routes: 401 when not signed in. */
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!isAuthed(req)) {
    res.status(401).json({ error: "Not authenticated." });
    return;
  }
  next();
}
