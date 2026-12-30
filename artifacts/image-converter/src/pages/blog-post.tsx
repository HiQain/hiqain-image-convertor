import { Newspaper, ArrowLeft, ArrowRight } from "lucide-react";
import { Link, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/PageHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ThemedPanel } from "@/components/ThemedPanel";
import { ThemedPageShell } from "@/components/ThemedPageShell";
import { fetchPost, fetchPosts, imageUrl, type PostDetail } from "@/lib/blog-api";
import { useSeo } from "@/hooks/use-seo";

export function BlogPost() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug ?? "";

  const { data, isLoading, isError } = useQuery<PostDetail>({
    queryKey: ["/api/posts", slug],
    queryFn: () => fetchPost(slug),
    enabled: Boolean(slug),
  });

  const { data: allPosts } = useQuery({
    queryKey: ["/api/posts"],
    queryFn: fetchPosts,
  });
  const recent = (allPosts ?? []).filter((p) => p.slug !== slug).slice(0, 5);

  useSeo({
    title: data?.post.title ?? "Blog",
    description: data?.post.excerpt,
    image: data?.post.image ? imageUrl(data.post.image) : undefined,
    type: "article",
  });

  return (
    <ThemedPageShell>
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Blog" icon={Newspaper} asTitle={false} />
        <main className="min-h-screen flex-1 py-16 md:py-24">
          <div className="container mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="min-w-0">
            <Link href="/blog" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
              <ArrowLeft className="h-4 w-4" /> Back to Blog
            </Link>

            {isLoading && <p className="text-muted-foreground">Loading article…</p>}

            {(isError || (!isLoading && !data)) && (
              <ThemedPanel className="mt-4">
                <h1 className="mb-3 text-2xl font-semibold">Post not found</h1>
                <p className="text-muted-foreground">
                  This article may have been moved or is not published yet.{" "}
                  <Link href="/blog" className="text-primary hover:underline">
                    Return to the blog
                  </Link>
                  .
                </p>
              </ThemedPanel>
            )}

            {data && (
              <>
                <div className="mb-8">
                  <h1 className="mb-3 text-4xl font-bold tracking-tight">{data.post.title}</h1>
                  <p className="text-sm text-muted-foreground">{data.post.display_date}</p>
                </div>

                {data.post.image && (
                  <img
                    src={imageUrl(data.post.image)}
                    alt={data.post.title}
                    className="mb-8 max-h-[400px] w-full rounded-2xl object-cover"
                  />
                )}

                <ThemedPanel>
                  <article className="prose prose-lg dark:prose-invert max-w-none prose-img:rounded-xl prose-a:text-primary [&_[style*='color']]:text-inherit! [&_[style*='background']]:bg-transparent!">
                    {data.is_html ? (
                      <div dangerouslySetInnerHTML={{ __html: data.post.content }} />
                    ) : (
                      data.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
                    )}
                  </article>
                </ThemedPanel>

                {(data.newer_post || data.older_post) && (
                  <nav className="mt-8 flex flex-wrap gap-4" aria-label="Blog post navigation">
                    {data.newer_post ? (
                      <Link
                        href={`/blog/${data.newer_post.slug}`}
                        className="group flex flex-1 basis-60 flex-col gap-1.5 rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/50"
                      >
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                          <ArrowLeft className="h-4 w-4" /> Previous
                        </span>
                        <span className="line-clamp-2 font-semibold">{data.newer_post.title}</span>
                      </Link>
                    ) : (
                      <span className="hidden flex-1 basis-60 sm:block" aria-hidden="true" />
                    )}

                    {data.older_post && (
                      <Link
                        href={`/blog/${data.older_post.slug}`}
                        className="group flex flex-1 basis-60 flex-col items-end gap-1.5 rounded-xl border border-border bg-card p-5 text-right transition-all hover:-translate-y-0.5 hover:border-primary/50"
                      >
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                          Next <ArrowRight className="h-4 w-4" />
                        </span>
                        <span className="line-clamp-2 font-semibold">{data.older_post.title}</span>
                      </Link>
                    )}
                  </nav>
                )}
              </>
            )}
            </div>

            {recent.length > 0 && (
              <aside className="h-fit rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-24" aria-label="Recent blogs">
                <h2 className="mb-4 text-lg font-semibold">Recent Blogs</h2>
                <ul className="space-y-4">
                  {recent.map((post) => (
                    <li key={post.slug}>
                      <Link href={`/blog/${post.slug}`} className="group flex items-start gap-3">
                        {post.image && (
                          <img src={imageUrl(post.image)} alt="" loading="lazy" className="h-14 w-20 shrink-0 rounded-lg object-cover" />
                        )}
                        <span className="min-w-0">
                          <span className="line-clamp-2 text-sm font-medium group-hover:text-primary">{post.title}</span>
                          <span className="mt-1 block text-xs text-muted-foreground">{post.display_date}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </aside>
            )}
          </div>
        </main>
        <SiteFooter />
      </div>
    </ThemedPageShell>
  );
}
