import { useEffect } from "react";

const SITE_NAME = "Image Converter";
const DEFAULT_DESCRIPTION =
  "Image Converter is a privacy-first, in-browser toolkit to convert, compress, resize, and edit " +
  "images and PDFs — no uploads, everything runs locally in your browser.";

type SeoOptions = {
  title?: string;
  description?: string;
  image?: string;
  type?: "website" | "article";
  /** When true, the title is used as-is (no " | Image Converter" suffix). */
  fullTitle?: boolean;
};

function setMeta(selector: string, attr: "name" | "property", key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setLink(rel: string, href: string): void {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

/**
 * Client-side equivalent of the validator's inject_seo() context processor:
 * sets the document title, description, canonical and Open Graph / Twitter tags
 * for the current page or blog post.
 */
export function useSeo(options: SeoOptions): void {
  const { title, description, image, type = "website", fullTitle = false } = options;

  useEffect(() => {
    const resolvedTitle = title
      ? fullTitle
        ? title
        : `${title} | ${SITE_NAME}`
      : SITE_NAME;
    const resolvedDescription = description || DEFAULT_DESCRIPTION;
    const canonical = `${window.location.origin}${window.location.pathname}`;
    const resolvedImage = image
      ? image.startsWith("http")
        ? image
        : `${window.location.origin}${image}`
      : `${window.location.origin}/opengraph.jpg`;

    document.title = resolvedTitle;
    setMeta('meta[name="description"]', "name", "description", resolvedDescription);
    setMeta('meta[name="robots"]', "name", "robots", "index, follow");
    setLink("canonical", canonical);

    setMeta('meta[property="og:type"]', "property", "og:type", type);
    setMeta('meta[property="og:site_name"]', "property", "og:site_name", SITE_NAME);
    setMeta('meta[property="og:title"]', "property", "og:title", resolvedTitle);
    setMeta('meta[property="og:description"]', "property", "og:description", resolvedDescription);
    setMeta('meta[property="og:url"]', "property", "og:url", canonical);
    setMeta('meta[property="og:image"]', "property", "og:image", resolvedImage);

    setMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", resolvedTitle);
    setMeta('meta[name="twitter:description"]', "name", "twitter:description", resolvedDescription);
    setMeta('meta[name="twitter:image"]', "name", "twitter:image", resolvedImage);
  }, [title, description, image, type, fullTitle]);
}
