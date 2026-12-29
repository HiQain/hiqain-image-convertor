import { Link } from "wouter";
import { Info } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ThemedPageShell } from "@/components/ThemedPageShell";
import { ThemedPanel } from "@/components/ThemedPanel";
import { useSeo } from "@/hooks/use-seo";

const SECTIONS = [
  {
    title: 'What you can do',
    body: 'Convert, compress, resize and edit images, and work with PDF files, without installing software.',
  },
  {
    title: 'How it works',
    body: 'Processing happens in your browser, so your files are not uploaded to our servers.',
  },
  {
    title: 'Who runs it',
    body: 'Image Converter is built and maintained by Hiqain.',
  },
];

export function AboutPage() {
  useSeo({ title: "About Us", description: "What Image Converter is and how it works." });
  return (
    <ThemedPageShell>
      <div className="flex min-h-screen flex-col">
        <PageHeader title="About Us" icon={Info} />
        <main className="container mx-auto max-w-4xl flex-1 px-4 py-10">
          <p className="mb-8 text-lg text-muted-foreground">Image Converter is a free toolkit for everyday image and PDF jobs.</p>
          <ThemedPanel className="space-y-8">
            {SECTIONS.map((section) => (
              <section key={section.title} className="space-y-3">
                <h2 className="text-2xl font-semibold">{section.title}</h2>
                <p className="text-muted-foreground">{section.body}</p>
              </section>
            ))}

            <p className="text-muted-foreground">
              Questions? Reach us through the{" "}
              <Link href="/contact" className="underline">Contact page</Link>.
            </p>
          </ThemedPanel>
        </main>
        <SiteFooter />
      </div>
    </ThemedPageShell>
  );
}
