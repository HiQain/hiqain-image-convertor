import type { HTMLAttributes } from "react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

export function ThemedPanel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  const { theme } = useTheme();
  const isDarkTheme = theme !== "light";

  return (
    <div
      className={cn(
        "rounded-[32px] border p-6 shadow-2xl transition-colors md:p-8",
        isDarkTheme
          ? "border-white/10 bg-slate-900/70 shadow-black/30"
          : "border-slate-200 bg-white/95 shadow-slate-300/35",
        className,
      )}
      {...props}
    />
  );
}
