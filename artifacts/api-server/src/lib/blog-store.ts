import type { RowDataPacket, ResultSetHeader } from "mysql2";
import { getPool } from "./db";

/**
 * Blog data layer — a direct port of the US Phone Validator blog_store.py so
 * the Image Converter blog behaves identically: slugging, scheduled posts,
 * auto excerpts and featured-image bookkeeping all match.
 */

export type Post = {
  id: number;
  slug: string;
  title: string;
  published_on: string;
  excerpt: string;
  content: string;
  created_at: string;
  image: string;
};

const SEED_POSTS: Array<[string, string, string, string]> = [
  [
    "How to Convert Images Without Losing Momentum",
    "2026-04-18",
    "A quick walkthrough for batch-converting assets while keeping quality under control.",
    "Use the Image Converter when you need flexible output types, then switch to Resize or Compress " +
      "for delivery-specific tweaks. Keeping those steps separate makes it easier to produce web-ready " +
      "exports without redoing your whole workflow.",
  ],
  [
    "When Stretch Resize Is the Right Call",
    "2026-04-10",
    "Some banners, placeholders, and marketplace assets need exact dimensions, even if that changes the aspect ratio.",
    "Exact-size resizing is useful when a destination requires a fixed frame like 1600 by 800. In those " +
      "cases, matching the target dimensions matters more than preserving the original ratio, so a stretch " +
      "mode is often the most practical option.",
  ],
  [
    "Choosing Between PNG, JPEG, and WEBP",
    "2026-03-29",
    "A simple rule of thumb for picking the right export format for product, content, and social images.",
    "PNG works well for graphics and crisp edges, JPEG is strong for photographs, and WEBP is a solid " +
      "default when you want smaller files with modern browser support. The best format depends on whether " +
      "you care most about transparency, detail, or download size.",
  ],
];

function nowIso(): string {
  return new Date().toISOString().replace(/\.\d+Z$/, "Z");
}

function todayIso(): string {
  // Local calendar date, YYYY-MM-DD (matches Python's date.today().isoformat()).
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function slugify(title: string): string {
  const slug = (title || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
  return slug || "post";
}

export async function initDb(): Promise<void> {
  const pool = await getPool();
  await pool.query(
    `CREATE TABLE IF NOT EXISTS posts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      slug VARCHAR(255) NOT NULL UNIQUE,
      title VARCHAR(255) NOT NULL,
      published_on VARCHAR(10) NOT NULL,
      excerpt TEXT NOT NULL,
      content MEDIUMTEXT NOT NULL,
      created_at VARCHAR(32) NOT NULL,
      image VARCHAR(255) NOT NULL DEFAULT ''
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  );

  const [countRows] = await pool.query<RowDataPacket[]>("SELECT COUNT(*) AS n FROM posts");
  const alreadySeeded = Number(countRows[0]?.n ?? 0) > 0;
  if (!alreadySeeded) {
    for (const [title, publishedOn, excerpt, content] of SEED_POSTS) {
      await pool.query(
        `INSERT INTO posts (slug, title, published_on, excerpt, content, created_at, image)
         VALUES (?, ?, ?, ?, ?, ?, '')`,
        [slugify(title), title, publishedOn, excerpt, content, nowIso()],
      );
    }
  }
}

async function uniqueSlug(source: string, excludeId?: number): Promise<string> {
  const pool = await getPool();
  const base = slugify(source);
  let slug = base;
  let suffix = 2;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    let taken: RowDataPacket[];
    if (excludeId === undefined) {
      [taken] = await pool.query<RowDataPacket[]>("SELECT 1 FROM posts WHERE slug = ?", [slug]);
    } else {
      [taken] = await pool.query<RowDataPacket[]>(
        "SELECT 1 FROM posts WHERE slug = ? AND id != ?",
        [slug, excludeId],
      );
    }
    if (taken.length === 0) return slug;
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
}

export async function listPosts(includeScheduled = false): Promise<Post[]> {
  const pool = await getPool();
  let rows: RowDataPacket[];
  if (includeScheduled) {
    [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM posts ORDER BY published_on DESC, id DESC",
    );
  } else {
    [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM posts WHERE published_on <= ? ORDER BY published_on DESC, id DESC",
      [todayIso()],
    );
  }
  return rows as Post[];
}

export async function getPost(slug: string, includeScheduled = false): Promise<Post | null> {
  const pool = await getPool();
  const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM posts WHERE slug = ?", [slug]);
  if (rows.length === 0) return null;
  const post = rows[0] as Post;
  if (!includeScheduled && post.published_on > todayIso()) return null;
  return post;
}

export async function getPostById(postId: number): Promise<Post | null> {
  const pool = await getPool();
  const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM posts WHERE id = ?", [postId]);
  return rows.length ? (rows[0] as Post) : null;
}

export function isScheduled(post: Pick<Post, "published_on">): boolean {
  return (post.published_on || "") > todayIso();
}

function autoExcerpt(content: string, excerpt: string): string {
  const trimmed = (excerpt || "").trim();
  if (trimmed) return trimmed;
  // Content may be HTML from the rich text editor; strip tags for the excerpt.
  const plain = content
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  let result = plain.slice(0, 220).trimEnd();
  if (plain.length > 220) result += "…";
  return result;
}

export async function createPost(args: {
  title: string;
  excerpt: string;
  content: string;
  publishedOn?: string;
  image?: string;
  slug?: string;
}): Promise<string> {
  const title = (args.title || "").trim();
  const content = (args.content || "").trim();
  const publishedOn = (args.publishedOn || "").trim() || todayIso();
  const requestedSlug = (args.slug || "").trim();

  if (!title) throw new ValidationError("Please enter a title.");
  if (!content) throw new ValidationError("Please enter the post content.");

  const excerpt = autoExcerpt(content, args.excerpt);
  const slug = await uniqueSlug(requestedSlug || title);

  const pool = await getPool();
  await pool.query<ResultSetHeader>(
    `INSERT INTO posts (slug, title, published_on, excerpt, content, created_at, image)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [slug, title, publishedOn, excerpt, content, nowIso(), (args.image || "").trim()],
  );
  return slug;
}

export async function updatePost(args: {
  postId: number;
  title: string;
  excerpt: string;
  content: string;
  publishedOn?: string;
  /** null keeps the current image; a string replaces it. */
  image?: string | null;
  /** null keeps the current slug; a string sets a custom one. */
  slug?: string | null;
}): Promise<{ slug: string; oldImage: string }> {
  const title = (args.title || "").trim();
  const content = (args.content || "").trim();
  const publishedOn = (args.publishedOn || "").trim() || todayIso();

  if (!title) throw new ValidationError("Please enter a title.");
  if (!content) throw new ValidationError("Please enter the post content.");

  const excerpt = autoExcerpt(content, args.excerpt);

  const pool = await getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT slug, image FROM posts WHERE id = ?",
    [args.postId],
  );
  if (rows.length === 0) throw new ValidationError("That post no longer exists.");
  const current = rows[0] as { slug: string; image: string };

  let oldImage = "";
  let newImage: string;
  if (args.image === null || args.image === undefined) {
    newImage = current.image;
  } else {
    newImage = (args.image || "").trim();
    if (current.image && current.image !== newImage) oldImage = current.image;
  }

  let newSlug: string;
  if (args.slug === null || args.slug === undefined) {
    newSlug = current.slug;
  } else {
    const desired = (args.slug || "").trim() || title;
    newSlug = await uniqueSlug(desired, args.postId);
  }

  await pool.query(
    `UPDATE posts
     SET slug = ?, title = ?, published_on = ?, excerpt = ?, content = ?, image = ?
     WHERE id = ?`,
    [newSlug, title, publishedOn, excerpt, content, newImage, args.postId],
  );
  return { slug: newSlug, oldImage };
}

export async function deletePost(postId: number): Promise<string> {
  const pool = await getPool();
  const [rows] = await pool.query<RowDataPacket[]>("SELECT image FROM posts WHERE id = ?", [postId]);
  await pool.query("DELETE FROM posts WHERE id = ?", [postId]);
  return (rows.length ? (rows[0] as { image: string }).image : "") || "";
}

export function formatDisplayDate(value: string): string {
  // Render an ISO date as 'July 22, 2026'; fall back to the raw value.
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  if (!match) return value;
  const [, y, m, d] = match;
  const date = new Date(Number(y), Number(m) - 1, Number(d));
  if (Number.isNaN(date.getTime())) return value;
  const month = date.toLocaleString("en-US", { month: "long" });
  return `${month} ${date.getDate()}, ${date.getFullYear()}`;
}

export class ValidationError extends Error {
  readonly name = "ValidationError";
}

// Block/inline tags that mark a post as rich HTML (written with the editor)
// rather than the older plain-text format split into paragraphs on blank lines.
const HTML_TAG_RE =
  /<\/?(p|div|br|h[1-6]|ul|ol|li|strong|em|b|i|u|a|img|blockquote|span|pre|code)\b/i;

/** True when the stored content already contains HTML markup. */
export function contentIsHtml(text: string): boolean {
  return Boolean(text) && HTML_TAG_RE.test(text);
}

export type DecoratedPost = Post & { display_date: string; is_scheduled: boolean };

/** Attach the human-readable date and scheduled flag used by the blog UI. */
export function decoratePost(post: Post): DecoratedPost {
  return {
    ...post,
    display_date: formatDisplayDate(post.published_on),
    is_scheduled: isScheduled(post),
  };
}
