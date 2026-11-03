import { Router, type IRouter, type Response } from "express";
import multer from "multer";
import {
  listPosts,
  getPost,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  decoratePost,
  ValidationError,
} from "../lib/blog-store";
import { saveBlogImage, deleteBlogImage } from "../lib/images";
import {
  checkCredentials,
  isAuthed,
  requireAdmin,
  SESSION_COOKIE,
  REMEMBER_DAYS,
  ADMIN_EMAIL,
} from "../lib/auth";

const router: IRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 6 * 1024 * 1024 }, // slightly above the 5 MB app limit
});

const isProduction = process.env.NODE_ENV === "production";

// When the frontend and API are on different origins (e.g. the SPA on
// imgsconverter.com and the API on api.imgsconverter.com), set
// COOKIE_SAMESITE=none so the browser sends the session cookie cross-site.
// SameSite=None requires Secure, which in turn requires HTTPS.
const COOKIE_SAMESITE = (process.env.COOKIE_SAMESITE?.trim().toLowerCase() as
  | "lax"
  | "strict"
  | "none"
  | undefined) || "lax";
const COOKIE_SECURE = COOKIE_SAMESITE === "none" ? true : isProduction;

function setSession(res: Response, remember: boolean): void {
  res.cookie(SESSION_COOKIE, "1", {
    httpOnly: true,
    sameSite: COOKIE_SAMESITE,
    secure: COOKIE_SECURE,
    signed: true,
    ...(remember ? { maxAge: REMEMBER_DAYS * 24 * 3600 * 1000 } : {}),
  });
}

// --- Authentication ---------------------------------------------------------

router.get("/admin/session", (req, res) => {
  res.json({ authenticated: isAuthed(req), email: isAuthed(req) ? ADMIN_EMAIL : null });
});

router.post("/admin/login", (req, res) => {
  const email = String(req.body?.email ?? "").trim();
  const password = String(req.body?.password ?? "");
  const remember = Boolean(req.body?.remember);

  if (!checkCredentials(email, password)) {
    res.status(401).json({ error: "Incorrect email or password." });
    return;
  }

  setSession(res, remember);
  res.json({ ok: true });
});

router.post("/admin/logout", (req, res) => {
  res.clearCookie(SESSION_COOKIE);
  res.json({ ok: true });
});

// --- Post management --------------------------------------------------------

router.get("/admin/posts", requireAdmin, async (_req, res, next) => {
  try {
    const posts = (await listPosts(true)).map(decoratePost);
    res.json({ posts });
  } catch (err) {
    next(err);
  }
});

router.get("/admin/posts/:id", requireAdmin, async (req, res, next) => {
  try {
    const post = await getPostById(Number(req.params.id));
    if (!post) {
      res.status(404).json({ error: "That post no longer exists." });
      return;
    }
    res.json({ post: decoratePost(post) });
  } catch (err) {
    next(err);
  }
});

router.post("/admin/posts", requireAdmin, upload.single("image"), async (req, res, next) => {
  let imageName = "";
  try {
    imageName = saveBlogImage(req.file);
    const slug = await createPost({
      title: String(req.body?.title ?? ""),
      excerpt: String(req.body?.excerpt ?? ""),
      content: String(req.body?.content ?? ""),
      publishedOn: String(req.body?.published_on ?? ""),
      image: imageName,
      slug: String(req.body?.slug ?? ""),
    });

    const created = await getPost(slug, true);
    res.json({
      ok: true,
      slug,
      scheduled: created ? decoratePost(created).is_scheduled : false,
      scheduled_for: created ? decoratePost(created).display_date : null,
    });
  } catch (err) {
    deleteBlogImage(imageName);
    if (err instanceof ValidationError) {
      res.status(400).json({ error: err.message });
      return;
    }
    next(err);
  }
});

router.post("/admin/posts/:id", requireAdmin, upload.single("image"), async (req, res, next) => {
  const postId = Number(req.params.id);
  let uploaded = "";
  try {
    const existing = await getPostById(postId);
    if (!existing) {
      res.status(404).json({ error: "That post no longer exists." });
      return;
    }

    // A new upload replaces the featured image; leaving it empty keeps the current one.
    uploaded = saveBlogImage(req.file);
    const newImage = uploaded ? uploaded : null;

    const { slug, oldImage } = await updatePost({
      postId,
      title: String(req.body?.title ?? ""),
      excerpt: String(req.body?.excerpt ?? ""),
      content: String(req.body?.content ?? ""),
      publishedOn: String(req.body?.published_on ?? ""),
      image: newImage,
      slug: String(req.body?.slug ?? ""),
    });

    if (oldImage) deleteBlogImage(oldImage);
    res.json({ ok: true, slug });
  } catch (err) {
    deleteBlogImage(uploaded);
    if (err instanceof ValidationError) {
      res.status(400).json({ error: err.message });
      return;
    }
    next(err);
  }
});

router.delete("/admin/posts/:id", requireAdmin, async (req, res, next) => {
  try {
    const removedImage = await deletePost(Number(req.params.id));
    deleteBlogImage(removedImage);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Store an image pasted or dropped into the content editor; return its URL.
router.post("/admin/uploads", requireAdmin, upload.single("image"), (req, res, next) => {
  try {
    const filename = saveBlogImage(req.file);
    if (!filename) {
      res.status(400).json({ error: "No image was received." });
      return;
    }
    res.json({ url: `/uploads/${filename}` });
  } catch (err) {
    if (err instanceof ValidationError) {
      res.status(400).json({ error: err.message });
      return;
    }
    next(err);
  }
});

export default router;
