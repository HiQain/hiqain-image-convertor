import { useState, type FormEvent } from "react";
import { MessageSquare, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/PageHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ThemedPageShell } from "@/components/ThemedPageShell";
import { ThemedPanel } from "@/components/ThemedPanel";
import { CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSeo } from "@/hooks/use-seo";

type FormState = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

// Set VITE_CONTACT_EMAIL at build time to the inbox that should receive messages.
const CONTACT_EMAIL: string = import.meta.env.VITE_CONTACT_EMAIL?.trim() ?? "";

const INITIAL_FORM: FormState = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export default function ContactPage() {
  useSeo({
    title: "Contact Us",
    description: "Get in touch with the Image Converter team with questions or feedback.",
  });
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [submitted, setSubmitted] = useState(false);

  function updateField<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setSubmitted(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (!CONTACT_EMAIL) return;
    const body = `${form.message}\n\nFrom: ${form.name} (${form.email})`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <ThemedPageShell>
      <div className="min-h-screen w-full flex flex-col">
      <PageHeader title="Contact Us" icon={PhoneCall} />

      <main className="container mx-auto flex-1 max-w-3xl px-4 py-8">
        <div className="grid gap-6">
          <ThemedPanel>
            <CardHeader>
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                <CardTitle>Contact form</CardTitle>
              </div>
              <CardDescription>
                {CONTACT_EMAIL
                  ? "Fill out the form below and submit your message."
                  : "Images Converter is an Enzosoft application."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {submitted ? (
                <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                  {CONTACT_EMAIL
                    ? `Your email app should open with the message. Press send there, or write to ${CONTACT_EMAIL}.`
                    : "This form is not connected yet, so your message was not sent."}
                </div>
              ) : null}

              {!CONTACT_EMAIL ? (
                <p className="text-sm leading-6">
                  For questions, feedback or problem reports about this tool, contact our team through{" "}
                  <a href="https://enzosoft.com/" target="_blank" rel="noreferrer" className="font-medium text-primary underline">
                    enzosoft.com
                  </a>
                  . Please include the name of the tool you were using.
                </p>
              ) : (
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full name</Label>
                    <Input
                      id="name"
                      value={form.name}
                      onChange={(event) => updateField("name", event.target.value)}
                      placeholder="Enter your name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(event) => updateField("email", event.target.value)}
                      placeholder="name@example.com"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    value={form.subject}
                    onChange={(event) => updateField("subject", event.target.value)}
                    placeholder="What do you need help with?"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    value={form.message}
                    onChange={(event) => updateField("message", event.target.value)}
                    placeholder="Write your message here"
                    className="min-h-36"
                    required
                  />
                </div>

                <Button type="submit" className="w-full sm:w-auto">
                  Send message
                </Button>
              </form>
              )}
            </CardContent>
          </ThemedPanel>
        </div>
      </main>
      <SiteFooter/>
      </div>
    </ThemedPageShell>
  );
}
