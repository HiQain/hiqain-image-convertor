import { Link } from "wouter";
import { useTheme } from "next-themes";
import { LanguageBar } from "@/components/LanguageBar";

const FOOTER_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact Us" },
  { href: "/disclaimer", label: "Disclaimer" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-of-service", label: "Terms of Service" },
];

export function SiteFooter() {
  const { theme } = useTheme();
  const isDarkTheme = theme !== "light";

  return (
    <footer
      className={`mt-16 border-t transition-colors ${
        isDarkTheme
          ? "border-white/10 bg-[linear-gradient(180deg,rgba(15,23,42,0.96)_0%,rgba(2,6,23,0.98)_100%)]"
          : "border-slate-200 bg-[linear-gradient(180deg,rgba(255,255,255,0.96)_0%,rgba(241,245,249,0.98)_100%)]"
      }`}
    >
      <div className={`container mx-auto max-w-6xl px-4 py-8 text-sm ${isDarkTheme ? "text-slate-300" : "text-slate-600"}`}>
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-start">
          <div className="space-y-3 text-center md:text-left">
            <p className={`text-base font-semibold ${isDarkTheme ? "text-white" : "text-slate-900"}`}>Image Converter</p>
            <p className={`max-w-80 leading-6 ${isDarkTheme ? "text-slate-400" : "text-slate-500"}`}>
              Browser-based image and PDF tools with a workspace that matches the rest of the site.
            </p>
          </div>

          <nav aria-label="Footer" className="space-y-3 text-center md:text-left">
            <p className={`text-xs font-semibold uppercase tracking-[0.24em] ${isDarkTheme ? "text-teal-300/70" : "text-teal-700/80"}`}>
              Quick Links
            </p>
            <div className="flex flex-col gap-2">
              {FOOTER_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`inline-flex w-fit transition-all duration-200 hover:translate-x-1 ${
                    isDarkTheme ? "text-slate-400 hover:text-teal-300" : "text-slate-600 hover:text-teal-700"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </nav>
        </div>
      </div>

      <LanguageBar />

      <div className={`container mx-auto max-w-6xl px-4 pb-5 text-sm ${isDarkTheme ? "text-slate-400" : "text-slate-500"}`}>
        <div
          className={`flex flex-col items-center justify-between gap-3 border-t pt-4 text-center text-xs leading-6 md:flex-row ${
            isDarkTheme ? "border-white/10" : "border-slate-200"
          }`}
        >
          <p>Copyright © 2026 Image Converter. All rights reserved.</p>
          <div className="md:text-right">
            <a
              href="https://hiqain.com/"
              target="_blank"
              rel="noreferrer"
              className={`inline-flex font-medium transition-colors ${
                isDarkTheme ? "text-slate-200 hover:text-teal-300" : "text-slate-700 hover:text-teal-700"
              }`}
            >
              Powered by Hiqain
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
