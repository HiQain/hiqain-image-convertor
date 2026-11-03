import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, Link } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { List, PlusCircle, Search, LogOut } from "lucide-react";
import { ThemedPageShell } from "@/components/ThemedPageShell";
import { ThemedPanel } from "@/components/ThemedPanel";
import { RichTextEditor } from "@/components/RichTextEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import {
  fetchSession,
  fetchAdminPosts,
  createPost,
  updatePost,
  deletePost,
  logout,
  imageUrl,
  type BlogPost,
} from "@/lib/blog-api";
import { useSeo } from "@/hooks/use-seo";

type Tab = "listing" | "add";

function slugify(value: string): string {
  return (value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}

function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate(),
  ).padStart(2, "0")}`;
}

/** True when editor HTML has no visible text and no image. */
function isContentEmpty(html: string): boolean {
  const withoutTags = html.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();
  return withoutTags === "" && !/<img\b/i.test(html);
}

export function Admin() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  useSeo({ title: "Blog Admin" });

  const [authChecked, setAuthChecked] = useState(false);
  const [tab, setTab] = useState<Tab>("listing");
  const [editingId, setEditingId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [publishedOn, setPublishedOn] = useState(todayIso());
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [editorSignal, setEditorSignal] = useState(0);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [existingImage, setExistingImage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<React.ReactNode>(null);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);

  // --- Auth gate ---
  useEffect(() => {
    fetchSession()
      .then((s) => {
        if (!s.authenticated) {
          navigate("/admin/login");
        } else {
          setAuthChecked(true);
        }
      })
      .catch(() => navigate("/admin/login"));
  }, [navigate]);

  const { data: posts } = useQuery<BlogPost[]>({
    queryKey: ["/api/admin/posts"],
    queryFn: fetchAdminPosts,
    enabled: authChecked,
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/admin/posts"] });
    queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setSlugEdited(false);
    setPublishedOn(todayIso());
    setExcerpt("");
    setContent("");
    setExistingImage("");
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setEditorSignal((n) => n + 1);
    setError(null);
  };

  const startNew = () => {
    resetForm();
    setSuccess(null);
    setTab("add");
  };

  const startEdit = (post: BlogPost) => {
    setEditingId(post.id);
    setTitle(post.title);
    setSlug(post.slug);
    setSlugEdited(true);
    setPublishedOn(post.published_on);
    setExcerpt(post.excerpt);
    setContent(post.content);
    setExistingImage(post.image);
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setEditorSignal((n) => n + 1);
    setError(null);
    setSuccess(null);
    setTab("add");
  };

  const onTitleChange = (value: string) => {
    setTitle(value);
    if (!slugEdited) setSlug(slugify(value));
  };

  const onSlugChange = (value: string) => {
    setSlugEdited(true);
    setSlug(value.toLowerCase().replace(/[^a-z0-9-]+/g, "-"));
  };

  const onSlugBlur = () => {
    if (slug.trim() === "") {
      setSlugEdited(false);
      setSlug(slugify(title));
    }
  };

  const onPickImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setImageFile(file);
    setImagePreview(file ? URL.createObjectURL(file) : null);
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Please enter a title.");
      return;
    }
    if (isContentEmpty(content)) {
      setError("Please enter the post content.");
      return;
    }

    const form = new FormData();
    form.append("title", title);
    form.append("slug", slug);
    form.append("published_on", publishedOn);
    form.append("excerpt", excerpt);
    form.append("content", content);
    if (imageFile) form.append("image", imageFile);

    setSubmitting(true);
    try {
      if (editingId != null) {
        await updatePost(editingId, form);
        refresh();
        resetForm();
        setTab("listing");
        setSuccess("Post updated.");
      } else {
        const result = await createPost(form);
        refresh();
        resetForm();
        setTab("listing");
        if (result.scheduled) {
          setSuccess(
            `Post scheduled for ${result.scheduled_for}. It will go live automatically on that date and stays hidden until then.`,
          );
        } else {
          setSuccess(
            <>
              Post published.{" "}
              <Link href={`/blog/${result.slug}`} className="font-semibold text-primary hover:underline">
                View it →
              </Link>
            </>,
          );
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const doDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    try {
      await deletePost(target.id);
      refresh();
      if (editingId === target.id) resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the post.");
    }
  };

  const onLogout = async () => {
    await logout();
    navigate("/admin/login");
  };

  const filteredPosts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return posts ?? [];
    return (posts ?? []).filter((p) => p.title.toLowerCase().includes(query));
  }, [posts, search]);

  if (!authChecked) {
    return (
      <ThemedPageShell>
        <div className="flex min-h-screen items-center justify-center text-muted-foreground">
          Checking session…
        </div>
      </ThemedPageShell>
    );
  }

  const tabButton = (name: Tab, label: string, icon: React.ReactNode) => (
    <button
      type="button"
      onClick={() => setTab(name)}
      className={cn(
        "inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-colors",
        tab === name
          ? "border-transparent bg-primary text-primary-foreground shadow-lg"
          : "border-border bg-card text-foreground hover:border-primary/50 hover:text-primary",
      )}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <ThemedPageShell>
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/15 text-primary">
              <List className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Blog Admin</h1>
              <p className="text-sm text-muted-foreground">
                New posts appear on the{" "}
                <Link href="/blog" className="text-primary hover:underline">
                  blog page
                </Link>{" "}
                immediately after saving.
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={onLogout}>
            <LogOut className="mr-1.5 h-4 w-4" /> Log out
          </Button>
        </div>

        {error && (
          <p className="mb-5 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </p>
        )}
        {success && (
          <p className="mb-5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-500">
            {success}
          </p>
        )}

        <div className="mb-7 flex flex-wrap gap-3">
          {tabButton("listing", "Blog Listing", <List className="h-4 w-4" />)}
          <button
            type="button"
            onClick={startNew}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-colors",
              tab === "add"
                ? "border-transparent bg-primary text-primary-foreground shadow-lg"
                : "border-border bg-card text-foreground hover:border-primary/50 hover:text-primary",
            )}
          >
            <PlusCircle className="h-4 w-4" />
            Add Blog
          </button>
        </div>

        {tab === "listing" && (
          <ThemedPanel className="p-6 md:p-8">
            <h2 className="mb-1.5 text-xl font-semibold">All Blogs</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              These entries are visible on the public blog page (scheduled posts are marked).
            </p>

            {(posts?.length ?? 0) > 0 && (
              <div className="relative mb-4">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search blogs by title…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                  aria-label="Search blogs"
                />
              </div>
            )}

            {posts && posts.length === 0 && (
              <p className="text-sm text-muted-foreground">No posts yet.</p>
            )}
            {posts && posts.length > 0 && filteredPosts.length === 0 && (
              <p className="text-sm text-muted-foreground">No blogs match your search.</p>
            )}

            <div className="divide-y divide-border">
              {filteredPosts.map((post) => (
                <div key={post.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="flex min-w-0 items-center gap-3.5">
                    {post.image && (
                      <img
                        src={imageUrl(post.image)}
                        alt=""
                        className="h-12 w-12 shrink-0 rounded-lg object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="block truncate font-semibold hover:text-primary"
                      >
                        {post.title}
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {post.display_date}
                        {post.is_scheduled && (
                          <span className="ml-2 inline-block rounded-full border border-amber-400/50 bg-amber-400/15 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-amber-500">
                            Scheduled
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => startEdit(post)}>
                      Edit
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => setDeleteTarget(post)}>
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </ThemedPanel>
        )}

        {tab === "add" && (
          <ThemedPanel className="p-6 md:p-8">
            <h2 className="mb-2 text-xl font-semibold">
              {editingId != null ? "Edit Blog Post" : "New Blog Post"}
            </h2>
            <p className="mb-6 text-sm text-muted-foreground">
              Title and content are required. Leave the excerpt blank to generate one from the content.
            </p>

            <form onSubmit={onSubmit} className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" value={title} onChange={(e) => onTitleChange(e.target.value)} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="published_on">Publish date</Label>
                <Input
                  id="published_on"
                  type="date"
                  value={publishedOn}
                  onChange={(e) => setPublishedOn(e.target.value)}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="slug">
                  URL slug{" "}
                  <span className="font-normal text-muted-foreground">
                    (auto-filled from the title — edit to customize)
                  </span>
                </Label>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => onSlugChange(e.target.value)}
                  onBlur={onSlugBlur}
                  autoComplete="off"
                  placeholder="auto-generated-from-title"
                />
                <p className="text-sm text-muted-foreground">
                  Public URL: /blog/<span className="text-foreground">{slugify(slug)}</span>
                </p>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="excerpt">
                  Excerpt <span className="font-normal text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="excerpt"
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Short summary shown on the blog card"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="image">
                  Featured image{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional — JPG, PNG, GIF or WEBP, max 5 MB)
                  </span>
                </Label>
                <Input
                  ref={fileInputRef}
                  id="image"
                  type="file"
                  accept="image/png, image/jpeg, image/gif, image/webp"
                  onChange={onPickImage}
                />
                {(imagePreview || existingImage) && (
                  <>
                    <img
                      src={imagePreview ?? imageUrl(existingImage)}
                      alt="Selected image preview"
                      className="mt-2 max-h-48 rounded-lg object-cover"
                    />
                    {!imagePreview && existingImage && (
                      <p className="text-sm text-muted-foreground">
                        Current image — upload a new one to replace it.
                      </p>
                    )}
                  </>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label>Content</Label>
                <RichTextEditor
                  value={content}
                  resetSignal={editorSignal}
                  onChange={setContent}
                  onError={(message) => setError(message)}
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 md:col-span-2">
                <Button type="submit" disabled={submitting}>
                  {submitting
                    ? "Saving…"
                    : editingId != null
                      ? "Save changes"
                      : "Publish post"}
                </Button>
                {editingId != null && (
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setTab("listing");
                    }}
                    className="text-sm font-semibold text-muted-foreground hover:text-primary"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </ThemedPanel>
        )}
      </div>

      <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete post</AlertDialogTitle>
            <AlertDialogDescription>
              Delete “{deleteTarget?.title}”? This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={doDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ThemedPageShell>
  );
}
