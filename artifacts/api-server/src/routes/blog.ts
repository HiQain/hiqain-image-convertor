import { Router, type IRouter } from "express";
import {
  listPosts,
  getPost,
  decoratePost,
  contentIsHtml,
  type DecoratedPost,
} from "../lib/blog-store";

const router: IRouter = Router();

/** Public blog list — newest first, scheduled (future) posts hidden. */
router.get("/posts", async (_req, res, next) => {
  try {
    const posts = (await listPosts()).map(decoratePost);
    res.json({ posts });
  } catch (err) {
    next(err);
  }
});

/**
 * Public single post by slug. Returns the post plus the adjacent published
 * posts for Previous / Next navigation, and the content rendering mode
 * (is_html vs. plain-text paragraphs) — matching the validator's blog_post view.
 */
router.get("/posts/:slug", async (req, res, next) => {
  try {
    const post = await getPost(req.params.slug);
    if (!post) {
      res.status(404).json({ error: "Post not found." });
      return;
    }

    const decorated = decoratePost(post);

    // The public list is newest-first: the post above is newer, below is older.
    const publicPosts = await listPosts();
    const slugs = publicPosts.map((p) => p.slug);
    const position = slugs.indexOf(req.params.slug);
    const newer = position > 0 ? publicPosts[position - 1] : null;
    const older =
      position >= 0 && position < publicPosts.length - 1 ? publicPosts[position + 1] : null;

    const isHtml = contentIsHtml(post.content);
    const paragraphs = isHtml
      ? []
      : post.content
          .split("\n\n")
          .map((block) => block.trim())
          .filter(Boolean);

    const nav = (p: typeof newer): Pick<DecoratedPost, "slug" | "title"> | null =>
      p ? { slug: p.slug, title: p.title } : null;

    res.json({
      post: decorated,
      is_html: isHtml,
      paragraphs,
      newer_post: nav(newer),
      older_post: nav(older),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
