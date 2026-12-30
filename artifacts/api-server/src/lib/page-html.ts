import { readFileSync } from "node:fs";
import { TOOL_PAGES } from "../../../image-converter/src/lib/tool-pages";
import { CONVERT_PAGES } from "../../../image-converter/src/lib/convert-pages";
import { DEFAULT_DESCRIPTION, getPublicBaseUrl, SITE_NAME } from "./site";
import { listPosts } from "./blog-store";

const PAGES: Record<string, [h1: string, title: string, description: string]> = {
  "/": [SITE_NAME, "Image Converter | Convert, Compress & Resize Images Online", "Convert, compress, resize and edit images and PDFs in your browser. Files stay on your device: no upload and no account."],
  "/about": ["About Us", "About Us | Image Converter", "What Image Converter does, who runs it and how your files are handled in the browser."],
  "/blog": ["Blog", "Blog | Image Converter", "Practical guides on image and PDF workflows, format choices and getting cleaner exports."],
  "/contact": ["Contact Us", "Contact Us | Image Converter", "Contact the Image Converter team with questions, problems with a tool, feedback or content concerns."],
  "/disclaimer": ["Disclaimer", "Disclaimer | Image Converter", "The limits of responsibility for results produced by the Image Converter image and PDF tools."],
  "/privacy-policy": ["Privacy Policy", "Privacy Policy | Image Converter", "How Image Converter handles your files, cookies, analytics and advertising on this website."],
  "/terms-of-service": ["Terms of Service", "Terms of Service | Image Converter", "The terms that apply when you use the Image Converter website and its image and PDF tools."],
};

const escapeHtml = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const short = (v: string) => {
  const text = v.replace(/\s+/g, " ").trim();
  return text.length <= 155 ? text : `${text.slice(0, 154).replace(/\s+\S*$/, "")}…`;
};

const toolLinks = () =>
  `<nav><ul>${Object.entries(TOOL_PAGES)
    .map(([id, t]) => `<li><a href="/tools/${id}">${escapeHtml(t.name)}</a></li>`)
    .join("")}</ul><ul>${Object.entries(CONVERT_PAGES)
    .map(([id, t]) => `<li><a href="/${id}">${escapeHtml(t.name)}</a></li>`)
    .join("")}</ul><a href="/about">About</a> <a href="/blog">Blog</a> <a href="/privacy-policy">Privacy Policy</a></nav>`;

let template: { path: string; html: string } | undefined;

/** index.html with the right title, description, canonical, schema and readable text for one URL. */
export async function renderPage(indexPath: string, route: string): Promise<{ status: number; html: string }> {
  if (template?.path !== indexPath) template = { path: indexPath, html: readFileSync(indexPath, "utf8") };
  const base = getPublicBaseUrl();
  let status = 200;
  let robots = "index, follow";
  let [h1, title, description] = PAGES[route] ?? PAGES["/"]!;
  let body = "";
  const jsonLd: object[] = [];
  const crumbs: Array<[string, string]> = [["Home", "/"]];

  const tool = /^\/tools\/([a-z0-9-]+)$/.exec(route)?.[1];
  const slug = /^\/blog\/([^/]+)$/.exec(route)?.[1];
  const convert = Object.hasOwn(CONVERT_PAGES, route.slice(1)) ? CONVERT_PAGES[route.slice(1)] : undefined;
  if (convert || (tool && Object.hasOwn(TOOL_PAGES, tool))) {
    const page = convert ?? TOOL_PAGES[tool!]!;
    h1 = page.name;
    title = `${page.name} | ${SITE_NAME}`;
    description = page.description;
    body =
      `<p>${escapeHtml(page.intro)}</p><h2>How to use it</h2><ol>${page.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ol>` +
      page.faq.map(([q, a]) => `<h3>${escapeHtml(q!)}</h3><p>${escapeHtml(a!)}</p>`).join("");
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.faq.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
    });
    crumbs.push([page.name, route]);
  } else if (slug) {
    // If the database is down, serve the app as usual instead of an error page.
    const posts = await listPosts().catch(() => null);
    const post = posts?.find((p) => p.slug === slug);
    if (post) {
      h1 = post.title;
      title = `${post.title} | ${SITE_NAME}`;
      description = short(post.excerpt || DEFAULT_DESCRIPTION);
      jsonLd.push({
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        datePublished: post.published_on,
        author: { "@type": "Organization", name: SITE_NAME },
        mainEntityOfPage: base + route,
      });
      crumbs.push(["Blog", "/blog"], [post.title, route]);
    } else if (posts) status = 404;
  } else if (route === "/admin" || route === "/admin/login") {
    robots = "noindex, nofollow";
  } else if (PAGES[route]) {
    if (route !== "/") crumbs.push([h1, route]);
    else body = `<p>${escapeHtml(description)}</p>`;
  } else status = 404;

  if (status === 404) {
    h1 = "Page not found";
    title = `Page not found | ${SITE_NAME}`;
    robots = "noindex, nofollow";
  }
  if (crumbs.length > 1) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: base + path })),
    });
  }

  const set = (html: string, pattern: RegExp, value: string) =>
    html.replace(pattern, (_m, start: string, end: string) => start + escapeHtml(value) + end);
  let html = set(template.html, /(<title>)[\s\S]*?(<\/title>)/, title);
  html = set(html, /(<meta\s+name="description"\s+content=")[^"]*(")/, description);
  html = set(html, /(<meta\s+name="robots"\s+content=")[^"]*(")/, robots);
  html = set(html, /(<meta\s+property="og:title"\s+content=")[^"]*(")/, title);
  html = set(html, /(<meta\s+property="og:description"\s+content=")[^"]*(")/, description);
  const head =
    (status === 200 ? `<link rel="canonical" href="${escapeHtml(base + route)}" />` : "") +
    jsonLd.map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, "\\u003c")}</script>`).join("");
  html = html.replace("</head>", () => `${head}</head>`);
  // React replaces this when it loads.
  html = html.replace('<div id="root"></div>', () => `<div id="root"><h1>${escapeHtml(h1)}</h1>${body}${toolLinks()}</div>`);
  return { status, html };
}
