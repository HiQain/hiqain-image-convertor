import { Newspaper } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ThemedPanel } from "@/components/ThemedPanel";
import { ThemedPageShell } from "@/components/ThemedPageShell";

type BlogPost = {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  publishedAt: string;
  imageDataUrl?: string;
};

const BLOG_POSTS: BlogPost[] = [
  {
    id: "1",
    title: "How to Convert Images Without Losing Momentum",
    excerpt: "A quick walkthrough for batch-converting assets while keeping quality under control.",
    content:
      "Use the Image Converter when you need flexible output types, then switch to Resize or Compress for delivery-specific tweaks. Keeping those steps separate makes it easier to produce web-ready exports without redoing your whole workflow.",
    publishedAt: "2026-04-18T00:00:00.000Z",
  },
  {
    id: "2",
    title: "When Stretch Resize Is the Right Call",
    excerpt: "Some banners, placeholders, and marketplace assets need exact dimensions, even if that changes the aspect ratio.",
    content:
      "Exact-size resizing is useful when a destination requires a fixed frame like 1600 by 800. In those cases, matching the target dimensions matters more than preserving the original ratio, so a stretch mode is often the most practical option.",
    publishedAt: "2026-04-10T00:00:00.000Z",
  },
  {
    id: "3",
    title: "Choosing Between PNG, JPEG, and WEBP",
    excerpt: "A simple rule of thumb for picking the right export format for product, content, and social images.",
    content:
      "PNG works well for graphics and crisp edges, JPEG is strong for photographs, and WEBP is a solid default when you want smaller files with modern browser support. The best format depends on whether you care most about transparency, detail, or download size.",
    publishedAt: "2026-03-29T00:00:00.000Z",
  },
];

function formatBlogDate(publishedAt: string): string {
  return new Date(publishedAt).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function Blog() {
  return (
    <ThemedPageShell>
      <div className="flex min-h-screen flex-col">
      <PageHeader title="Blog" icon={Newspaper} />
      <main className="flex-1 py-16 md:py-24">
        <div className="container mx-auto max-w-5xl px-4">
          <div className="mb-12">
            <h1 className="mb-4 text-4xl font-bold tracking-tight">Blog</h1>
            <p className="max-w-2xl text-lg text-muted-foreground">
              Mock blog content for layout and navigation preview. Replace these entries with your real
              articles whenever you're ready.
            </p>
          </div>

          <div className="grid gap-6">
            {BLOG_POSTS.map((post) => (
              <ThemedPanel key={post.id} className="p-6 md:p-8">
                {post.imageDataUrl && (
                  <img
                    src={post.imageDataUrl}
                    alt={post.title}
                    className="mb-5 h-56 w-full rounded-xl object-cover"
                  />
                )}
                <p className="mb-3 text-sm text-muted-foreground">{formatBlogDate(post.publishedAt)}</p>
                <h2 className="mb-3 text-2xl font-semibold">{post.title}</h2>
                <p className="text-muted-foreground">{post.excerpt}</p>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">{post.content}</p>
              </ThemedPanel>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
      </div>
    </ThemedPageShell>
  );
}
