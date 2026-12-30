import path from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import express, { type Express, type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import router from "./routes";
import seoRouter from "./routes/seo";
import { logger } from "./lib/logger";
import { loadSecretKey } from "./lib/auth";
import { UPLOAD_DIR } from "./lib/images";
import { renderPage } from "./lib/page-html";
import { isSpamUrl } from "./lib/spam-urls";
import { CONVERT_PAGES } from "../../image-converter/src/lib/convert-pages";
import { OLD_URLS } from "./lib/old-urls";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

// Credentials must be allowed so the admin session cookie flows in dev, where
// the SPA (vite) and API run on different ports behind a proxy.
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(loadSecretKey()));

// Uploaded blog images, served the same way the validator serves /static/uploads.
app.use(
  "/uploads",
  express.static(UPLOAD_DIR, {
    maxAge: "7d",
    index: false,
  }),
);

// sitemap.xml + robots.txt live at the site root.
app.use("/", seoRouter);

app.use("/api", router);

// The API server can also serve the built SPA, so the whole site (pages, blog,
// admin) runs from a single Node process. It serves the SPA whenever a build is
// found: SPA_DIST if set, otherwise the first candidate folder (relative to the
// working directory) that actually contains an index.html. In dev, vite serves
// the SPA instead and these candidates don't exist, so this stays inert.
// Directory of this bundle at runtime (where index.mjs lives). On some hosts
// (e.g. Hostinger) the process working directory is NOT where the app files
// live, so relative SPA paths must be resolved from the bundle's own folder
// first, then fall back to the working directory.
const APP_DIR = path.dirname(fileURLToPath(import.meta.url));

function resolveSpaDist(): string | null {
  const explicit = process.env.SPA_DIST?.trim();
  const candidates = explicit
    ? [explicit]
    : ["dist/public", "dist", "client", "public", "."];
  const bases = [APP_DIR, process.cwd()];
  for (const base of bases) {
    for (const candidate of candidates) {
      const resolved = path.resolve(base, candidate);
      if (existsSync(path.join(resolved, "index.html"))) return resolved;
    }
  }
  return null;
}

const SPA_DIST = resolveSpaDist();

if (SPA_DIST) {
  logger.info({ spaDist: SPA_DIST }, "Serving SPA from this folder");
  app.use(express.static(SPA_DIST, { index: false, redirect: false }));
  // Every page URL gets its own title, canonical and text; unknown URLs get a real 404.
  app.get(/^\/(?!api(?:\/|$)|uploads\/).*/, async (req, res, next) => {
    try {
      // Old spam addresses are gone for good: answer 410 directly, without a redirect first.
      const bare = req.path.replace(/(.)\/+$/, "$1");
      if (isSpamUrl(bare, req.query as Record<string, unknown>)) {
        const gone = await renderPage(path.join(SPA_DIST, "index.html"), "/410-gone");
        res.status(410).type("html").send(gone.html);
        return;
      }
      const lower = bare.toLowerCase();
      // Conversion pages have one lowercase address.
      const moved = OLD_URLS[lower] ?? (bare !== lower && Object.hasOwn(CONVERT_PAGES, lower.slice(1)) ? lower : undefined);
      if (moved) {
        res.redirect(301, moved + req.originalUrl.slice(req.path.length));
        return;
      }
      if (req.path.length > 1 && req.path.endsWith("/")) {
        const clean = req.path.replace(/\/+$/, "").replace(/^\/+/, "/");
        res.redirect(301, (clean || "/") + req.originalUrl.slice(req.path.length));
        return;
      }
      const page = await renderPage(path.join(SPA_DIST, "index.html"), req.path);
      res.status(page.status).type("html").send(page.html);
    } catch (err) {
      next(err);
    }
  });
} else {
  logger.warn(
    { appDir: APP_DIR, cwd: process.cwd(), spaDistEnv: process.env.SPA_DIST ?? null },
    "No SPA build found (no index.html) — running API-only. " +
      "Set SPA_DIST to the folder that contains the frontend's index.html.",
  );
}

// Central error handler so unexpected failures return clean JSON.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  req.log?.error({ err }, "Unhandled request error");
  if (res.headersSent) return;
  const message =
    err && typeof err === "object" && "message" in err
      ? String((err as { message: unknown }).message)
      : "Something went wrong.";
  res.status(500).json({ error: message });
});

export default app;
