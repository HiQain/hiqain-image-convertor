import { Router, type IRouter } from "express";
import { TOOL_PAGES } from "../../../image-converter/src/lib/tool-pages";
import { CONVERT_PAGES } from "../../../image-converter/src/lib/convert-pages";
import { listPosts } from "../lib/blog-store";
import { getPublicBaseUrl, PUBLIC_PAGE_PATHS } from "../lib/site";

/**
 * sitemap.xml and robots.txt, mounted at the site root (not under /api) so they
 * match the validator's output exactly.
 */
const router: IRouter = Router();

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

router.get("/sitemap.xml", async (_req, res, next) => {
  try {
    const baseUrl = getPublicBaseUrl();
    const today = new Date().toISOString().slice(0, 10);

    const entries: Array<{ path: string; lastmod: string; changefreq: string; priority: string }> =
      PUBLIC_PAGE_PATHS.map((p) => ({
        path: p,
        lastmod: today,
        changefreq: "weekly",
        priority: p === "/" ? "1.0" : "0.8",
      }));

    for (const id of Object.keys(TOOL_PAGES)) {
      entries.push({ path: `/tools/${id}`, lastmod: today, changefreq: "monthly", priority: "0.7" });
    }

    for (const id of Object.keys(CONVERT_PAGES)) {
      entries.push({ path: `/${id}`, lastmod: today, changefreq: "monthly", priority: "0.8" });
    }

    for (const post of await listPosts()) {
      entries.push({
        path: `/blog/${post.slug}`,
        lastmod: post.published_on || today,
        changefreq: "weekly",
        priority: "0.6",
      });
    }

    const body = entries
      .map(
        (e) =>
          `  <url>\n` +
          `    <loc>${escapeXml(`${baseUrl}${e.path}`)}</loc>\n` +
          `    <lastmod>${e.lastmod}</lastmod>\n` +
          `    <changefreq>${e.changefreq}</changefreq>\n` +
          `    <priority>${e.priority}</priority>\n` +
          `  </url>`,
      )
      .join("\n");

    const xml =
      `<?xml version="1.0" encoding="utf-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;

    res.set("Content-Type", "application/xml; charset=utf-8");
    res.set("Cache-Control", "public, max-age=3600");
    res.send(xml);
  } catch (err) {
    next(err);
  }
});

router.get("/robots.txt", (_req, res) => {
  const content = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /admin",
    "",
    `Sitemap: ${getPublicBaseUrl()}/sitemap.xml`,
    "",
  ].join("\n");

  res.set("Content-Type", "text/plain; charset=utf-8");
  res.set("Cache-Control", "public, max-age=3600");
  res.send(content);
});

export default router;
