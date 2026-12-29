import { type ComponentType } from "react";
import { useTheme } from "next-themes";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

type PageHeaderProps = {
  title: string;
  icon: ComponentType<{ className?: string }>;
  /** False when the page has its own H1. */
  asTitle?: boolean;
};

export function PageHeader({ title, icon: Icon, asTitle = true }: PageHeaderProps) {
  const Title = asTitle ? "h1" : "p";
  const { theme } = useTheme();
  const isDarkTheme = theme !== "light";

  return (
    <header
      className={`border-b transition-colors ${
        isDarkTheme ? "border-white/10 bg-slate-950/70" : "border-slate-200 bg-white/90"
      }`}
    >
      <div className="container mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`shrink-0 rounded-2xl p-2.5 ${
              isDarkTheme ? "bg-violet-500/15 text-violet-300" : "bg-violet-500/10 text-violet-700"
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
          <Title className={`text-lg font-bold tracking-tight sm:text-xl ${isDarkTheme ? "text-white" : "text-slate-900"}`}>
            {title}
          </Title>
        </div>

        <Link href="/">
          <Button
            variant="outline"
            size="sm"
            className={`w-full sm:w-auto ${
              isDarkTheme
                ? "border-white/10 bg-slate-900/80 text-slate-100 hover:bg-slate-800"
                : "border-slate-200 bg-white text-slate-900 hover:bg-slate-50"
            }`}
          >
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Back to Home
          </Button>
        </Link>
      </div>
    </header>
  );
}
