import { ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ThemedPageShell } from "@/components/ThemedPageShell";
import { ThemedPanel } from "@/components/ThemedPanel";
import { useSeo } from "@/hooks/use-seo";

export function PrivacyPolicy() {
  useSeo({
    title: "Privacy Policy",
    description: "How Image Converter handles your data and protects your privacy.",
  });
  return (
    <ThemedPageShell>
      <div className="flex min-h-screen flex-col">
      <PageHeader title="Privacy Policy" icon={ShieldCheck} />
      <main className="flex-1 py-16 md:py-24">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="mb-12">
            <h1 className="mb-4 text-4xl font-bold tracking-tight">Privacy Policy</h1>
            <p className="text-lg text-muted-foreground">
              This is mock policy content for preview and layout purposes.
            </p>
          </div>

          <ThemedPanel className="space-y-8">
            <section className="space-y-3">
              <h2 className="text-2xl font-semibold">1. Information We Collect</h2>
              <p className="text-muted-foreground">
                We may collect basic account details, usage analytics, device information, and support
                messages to improve the QR Code Generator experience. This placeholder text is mock
                content and should be replaced with your approved legal policy.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl font-semibold">2. How We Use Information</h2>
              <p className="text-muted-foreground">
                Example uses include operating the service, preventing abuse, responding to user
                requests, and understanding feature usage. We may also use aggregated, non-identifying
                metrics to improve reliability and performance.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl font-semibold">3. Data Retention</h2>
              <p className="text-muted-foreground">
                We retain information only for as long as necessary to provide the service, comply with
                legal obligations, and resolve disputes. Retention periods in this draft are illustrative
                only and should be reviewed by your legal team.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl font-semibold">4. Contact</h2>
              <p className="text-muted-foreground">
                For privacy-related questions, users can contact your company through the support
                channels listed on your official website. Replace this section with your real contact
                details before publishing.
              </p>
            </section>
          </ThemedPanel>
        </div>
      </main>
      <SiteFooter />
      </div>
    </ThemedPageShell>
  );
}
