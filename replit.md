# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Artifacts

- **image-converter** (`/`) — PixelShift, a privacy-first in-browser image converter (PNG/JPEG/WebP/GIF/BMP → PNG/JPEG/WebP) using Canvas API, with quality slider, resize, and bulk ZIP download.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Blog system

The blog replicates the US Phone Validator blog feature-for-feature (dynamic posts,
admin dashboard, rich-text editor, image uploads, scheduled posts, SEO, sitemap/robots),
while keeping the Image Converter theme.

- **Backend** (`artifacts/api-server`): Express 5 + **MySQL** (via `mysql2`, not Drizzle/Postgres
  for the blog). Routes:
  - Public: `GET /api/posts`, `GET /api/posts/:slug`, plus `/sitemap.xml` and `/robots.txt` at root.
  - Admin (signed-cookie session): `POST /api/admin/login` · `POST /api/admin/logout` ·
    `GET /api/admin/session` · `GET|POST /api/admin/posts` · `GET|POST /api/admin/posts/:id` ·
    `DELETE /api/admin/posts/:id` · `POST /api/admin/uploads`.
  - Uploaded images are stored on disk (`uploads/`) and served at `/uploads/<file>`.
  - The table (`posts`) and 3 seed posts are created automatically on startup.
- **Frontend** (`artifacts/image-converter`): wouter routes `/blog`, `/blog/:slug`,
  `/admin/login`, `/admin`, using TanStack Query + `src/lib/blog-api.ts`.

### Configuration (env vars, all optional — defaults target local Laragon)

| Var | Default | Purpose |
| --- | --- | --- |
| `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` | `127.0.0.1` / `3306` / `root` / `` / `image_converter_blog` | MySQL connection |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@hiqain.com` / `admin123` | Admin login |
| `SECRET_KEY` | persisted to `.secret_key` | Signs the admin session cookie |
| `PORT` | `8080` | API server port |
| `UPLOAD_DIR` | `<cwd>/uploads` | Where blog images are written |

### Running locally (Laragon MySQL on :3306)

1. Start MySQL (Laragon).
2. API server: `pnpm --filter @workspace/api-server run dev` (serves on :8080).
3. Frontend: `pnpm --filter @workspace/image-converter run dev` (vite on :5173, proxies
   `/api`, `/uploads`, `/sitemap.xml`, `/robots.txt` to :8080 — override target with `API_PROXY_TARGET`).
4. Open `http://localhost:5173` → `/blog` and `/admin` (log in with the admin defaults).

In production (`NODE_ENV=production`) the API server also serves the built SPA from
`artifacts/image-converter/dist/public`, so the whole site runs from one Node process.
Note: the blog requires this running backend — a static-only host (e.g. the Netlify config)
cannot serve the admin/API.
