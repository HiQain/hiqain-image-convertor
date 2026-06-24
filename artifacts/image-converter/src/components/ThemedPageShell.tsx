import type { ReactNode } from "react";
import { useTheme } from "next-themes";

export function ThemedPageShell({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  const isDarkTheme = theme !== "light";

  return (
    <div
      className={`min-h-screen transition-colors ${
        isDarkTheme
          ? "bg-[radial-gradient(circle_at_top,rgba(20,184,166,0.18),transparent_26%),linear-gradient(180deg,#030712_0%,#020617_100%)] text-slate-100"
          : "bg-[radial-gradient(circle_at_top,rgba(20,184,166,0.12),transparent_24%),linear-gradient(180deg,#f8fafc_0%,#e2e8f0_100%)] text-slate-900"
      }`}
    >
      {children}
    </div>
  );
}
