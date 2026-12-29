/**
 * Site-level SEO configuration, mirroring the validator's PAGE_META / inject_seo
 * setup. Used by the sitemap and exposed to the client so per-page and per-post
 * meta tags match what the validator renders server-side.
 */

export const DEFAULT_SITE_URL = "https://imageconverter.hiqain.com";
export const SITE_NAME = "Image Converter";
export const DEFAULT_DESCRIPTION =
  "Image Converter is a privacy-first, in-browser toolkit to convert, compress, resize, and edit " +
  "images and PDFs — no uploads, everything runs locally in your browser.";

export const PUBLIC_PAGE_PATHS = [
  "/",
  "/about",
  "/blog",
  "/contact",
  "/disclaimer",
  "/privacy-policy",
  "/terms-of-service",
] as const;

export function getPublicBaseUrl(): string {
  return (process.env.SITE_URL?.trim().replace(/\/+$/, "") || DEFAULT_SITE_URL);
}
