import { Link } from "wouter";
import { ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ThemedPageShell } from "@/components/ThemedPageShell";
import { ThemedPanel } from "@/components/ThemedPanel";
import { useSeo } from "@/hooks/use-seo";

const SECTIONS = [
  {
    title: 'Your files',
    body: 'Images and PDFs you convert, compress, resize or edit are processed inside your own browser. The tools do not upload them to our servers.',
  },
  {
    title: 'Information you give us',
    body: 'If you contact us, we use the details you send only to answer you.',
  },
  {
    title: 'Browser storage and translation',
    body: 'We save your language choice in your browser. If you pick a language other than English, Google Translate is loaded to translate the page and may set its own cookies. Fonts are loaded from Google Fonts.',
  },
  {
    title: 'Server logs',
    body: 'Our web server and hosting provider may keep basic technical logs, such as the pages requested and the time, to keep the site running and prevent abuse.',
  },
  {
    title: 'Advertising and cookies',
    body: 'We may show ads through Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on your earlier visits to this and other websites. Google advertising cookies let Google and its partners serve ads to you based on those visits.',
  },
  {
    title: 'Changes',
    body: 'If this policy changes, we update this page and the date above.',
  },
];

export function PrivacyPolicy() {
  useSeo({ title: "Privacy Policy", description: "How Image Converter handles your files, cookies and advertising." });
  return (
    <ThemedPageShell>
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Privacy Policy" icon={ShieldCheck} />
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
              You can turn off personalised advertising in{" "}
              <a className="underline" href="https://adssettings.google.com" target="_blank" rel="noreferrer">Google Ads Settings</a>, or visit{" "}
              <a className="underline" href="https://www.aboutads.info" target="_blank" rel="noreferrer">aboutads.info</a>. See{" "}
              <a className="underline" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer">how Google uses data on partner sites</a>.
            </p>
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
