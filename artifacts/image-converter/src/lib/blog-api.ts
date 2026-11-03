/**
 * Client for the blog + admin API served by @workspace/api-server.
 * All admin requests send cookies (credentials: "include") so the signed
 * session cookie set at login is attached automatically.
 */

export type BlogPost = {
  id: number;
  slug: string;
  title: string;
  published_on: string;
  excerpt: string;
  content: string;
  created_at: string;
  image: string;
  display_date: string;
  is_scheduled: boolean;
};

export type PostNav = { slug: string; title: string } | null;

export type PostDetail = {
  post: BlogPost;
  is_html: boolean;
  paragraphs: string[];
  newer_post: PostNav;
  older_post: PostNav;
};

export type SessionInfo = { authenticated: boolean; email: string | null };

/**
 * Base URL for the API. Empty by default → same-origin ("/api/...", "/uploads/...").
 * Set VITE_API_BASE_URL at build time (e.g. "https://api.imgsconverter.com") when
 * the backend lives on a different origin than the frontend.
 */
const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

/** Public URL for a stored featured/inline image filename. */
export function imageUrl(filename: string): string {
  return `${API_BASE}/uploads/${filename}`;
}

async function parseError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (data && typeof data.error === "string") return data.error;
  } catch {
    // Non-JSON error body — fall through to a generic message.
  }
  return `Request failed (${res.status}).`;
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(apiUrl(path), { credentials: "include" });
  if (!res.ok) throw new Error(await parseError(res));
  return (await res.json()) as T;
}

// --- Public -----------------------------------------------------------------

export async function fetchPosts(): Promise<BlogPost[]> {
  const data = await getJson<{ posts: BlogPost[] }>("/api/posts");
  return data.posts;
}

export async function fetchPost(slug: string): Promise<PostDetail> {
  return getJson<PostDetail>(`/api/posts/${encodeURIComponent(slug)}`);
}

// --- Admin: session ---------------------------------------------------------

export async function fetchSession(): Promise<SessionInfo> {
  return getJson<SessionInfo>("/api/admin/session");
}

export async function login(
  email: string,
  password: string,
  remember: boolean,
): Promise<void> {
  const res = await fetch(apiUrl("/api/admin/login"), {
    method: "POST",
    credentials: "include",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password, remember }),
  });
  if (!res.ok) throw new Error(await parseError(res));
}

export async function logout(): Promise<void> {
  await fetch(apiUrl("/api/admin/logout"), { method: "POST", credentials: "include" });
}

// --- Admin: posts -----------------------------------------------------------

export async function fetchAdminPosts(): Promise<BlogPost[]> {
  const data = await getJson<{ posts: BlogPost[] }>("/api/admin/posts");
  return data.posts;
}

export async function fetchAdminPost(id: number): Promise<BlogPost> {
  const data = await getJson<{ post: BlogPost }>(`/api/admin/posts/${id}`);
  return data.post;
}

export type CreateResult = {
  ok: true;
  slug: string;
  scheduled: boolean;
  scheduled_for: string | null;
};

export async function createPost(form: FormData): Promise<CreateResult> {
  const res = await fetch(apiUrl("/api/admin/posts"), {
    method: "POST",
    credentials: "include",
    body: form,
  });
  if (!res.ok) throw new Error(await parseError(res));
  return (await res.json()) as CreateResult;
}

export async function updatePost(id: number, form: FormData): Promise<{ slug: string }> {
  const res = await fetch(apiUrl(`/api/admin/posts/${id}`), {
    method: "POST",
    credentials: "include",
    body: form,
  });
  if (!res.ok) throw new Error(await parseError(res));
  return (await res.json()) as { slug: string };
}

export async function deletePost(id: number): Promise<void> {
  const res = await fetch(apiUrl(`/api/admin/posts/${id}`), {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) throw new Error(await parseError(res));
}

export async function uploadEditorImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("image", file);
  const res = await fetch(apiUrl("/api/admin/uploads"), {
    method: "POST",
    credentials: "include",
    body: form,
  });
  if (!res.ok) throw new Error(await parseError(res));
  const data = (await res.json()) as { url: string };
  return data.url;
}
