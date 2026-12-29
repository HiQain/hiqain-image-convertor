import { Newspaper } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/PageHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ThemedPanel } from "@/components/ThemedPanel";
import { ThemedPageShell } from "@/components/ThemedPageShell";
import { fetchPosts, imageUrl, type BlogPost } from "@/lib/blog-api";
import { useSeo } from "@/hooks/use-seo";

export function Blog() {
  useSeo({
    title: "Blog",
    description:
      "Practical notes from the Image Converter team on image and PDF workflows, format choices, " +
      "and getting cleaner exports.",
  });

  const { data: posts, isLoading, isError } = useQuery<BlogPost[]>({
    queryKey: ["/api/posts"],
    queryFn: fetchPosts,
  });

  return (
    <ThemedPageShell>
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Blog" icon={Newspaper} asTitle={false} />
        <main className="min-h-screen flex-1 py-16 md:py-24">
          <div className="container mx-auto max-w-5xl px-4">
            <div className="mb-12">
              <h1 className="mb-4 text-4xl font-bold tracking-tight">Blog</h1>
              <p className="max-w-2xl text-lg text-muted-foreground">
                Practical notes from the Image Converter team on image and PDF workflows, format
                choices, and getting cleaner exports.
              </p>
            </div>

            {isLoading && <p className="text-muted-foreground">Loading articles…</p>}
            {isError && (
              <p className="text-muted-foreground">
                Couldn’t load articles right now. Please try again later.
              </p>
            )}
            {!isLoading && !isError && posts && posts.length === 0 && (
              <p className="text-muted-foreground">No articles have been published yet.</p>
            )}

            <div className="grid gap-6">
              {posts?.map((post, index) => (
                <Link key={post.id} href={`/blog/${post.slug}`} className="block">
                  <ThemedPanel className="p-6 transition-transform hover:-translate-y-0.5 md:p-8">
                    {post.image && (
                      <img
                        src={imageUrl(post.image)}
                        loading={index === 0 ? "eager" : "lazy"}
                        alt={post.title}
                        className="mb-5 h-56 w-full rounded-xl object-cover"
                      />
                    )}
                    <p className="mb-3 text-sm text-muted-foreground">{post.display_date}</p>
                    <h2 className="mb-3 text-2xl font-semibold">{post.title}</h2>
                    <p className="text-muted-foreground">{post.excerpt}</p>
                  </ThemedPanel>
                </Link>
              ))}
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    </ThemedPageShell>
  );
}
