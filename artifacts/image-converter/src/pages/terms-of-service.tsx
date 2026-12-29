import { Link } from "wouter";
import { FileText } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ThemedPageShell } from "@/components/ThemedPageShell";
import { ThemedPanel } from "@/components/ThemedPanel";
import { useSeo } from "@/hooks/use-seo";

const SECTIONS = [
  {
    title: 'Using the tools',
    body: 'Image Converter is a free set of image and PDF tools. By using the site you agree to these terms.',
  },
  {
    title: 'Your content',
    body: 'Your files stay yours. Only process files you have the right to use.',
  },
  {
    title: 'Acceptable use',
    body: 'Do not use the site for anything unlawful, do not try to get unauthorised access, and do not disrupt the service.',
  },
  {
    title: 'No warranty',
    body: 'The tools are provided as they are. Results can differ by file type and browser, so keep a copy of your original file and check the output before you rely on it.',
  },
  {
    title: 'Liability',
    body: 'To the extent the law allows, we are not liable for loss or damage that results from using the site.',
  },
  {
    title: 'Changes',
    body: 'We may change the tools or these terms. Changes are posted on this page.',
  },
];

export function TermsOfService() {
  useSeo({ title: "Terms of Service", description: "The terms for using Image Converter." });
  return (
    <ThemedPageShell>
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Terms of Service" icon={FileText} />
        <main className="container mx-auto max-w-4xl flex-1 px-4 py-10">
          <p className="mb-8 text-lg text-muted-foreground">Last updated: December 29, 2026</p>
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
