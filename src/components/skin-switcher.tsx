"use client";

import { usePathname } from "next/navigation";
import { useSkin } from "@/components/skin-provider";
import { useLang } from "@/components/language-provider";

type SkinSwitcherProps = {
  variant?: "floating" | "header";
  className?: string;
};

export function SkinSwitcher({ variant = "floating", className = "" }: SkinSwitcherProps) {
  const pathname = usePathname();
  const { skin, setSkin } = useSkin();
  const { lang } = useLang();
  const fa = lang === "fa";

  if (pathname.startsWith("/dashboard") || pathname.startsWith("/certificates")) {
    return null;
  }

  if (variant === "header") {
    const isOffice = skin === "tresmares";
    return (
      <div
        className={`inline-flex items-center gap-0.5 whitespace-nowrap rounded-xl border p-0.5 text-[10.5px] font-medium shrink-0 ${
          isOffice
            ? "border-[var(--tm-hairline)] bg-[var(--tm-lighter)]/90 text-[var(--tm-darkest)]"
            : "border-border/80 bg-secondary/75 text-foreground"
        } ${className}`}
        role="group"
        aria-label={fa ? "تغییر بخش آکادمی و دفتر" : "Switch between Neeleh Academy and Neeleh Office"}
      >
        <button
          type="button"
          onClick={() => setSkin("neeleh")}
          aria-pressed={skin === "neeleh"}
          className={`min-h-[32px] px-2 py-1 rounded-[9px] active:scale-95 transition-all ${
            skin === "neeleh"
              ? "bg-foreground text-background font-semibold shadow-2xs"
              : "opacity-75 hover:opacity-100"
          }`}
        >
          {fa ? "آکادمی" : "Academy"}
        </button>
        <button
          type="button"
          onClick={() => setSkin("tresmares")}
          aria-pressed={skin === "tresmares"}
          className={`min-h-[32px] px-2 py-1 rounded-[9px] active:scale-95 transition-all ${
            skin === "tresmares"
              ? "bg-[#e41613] text-white font-semibold shadow-2xs"
              : "opacity-75 hover:opacity-100"
          }`}
        >
          {fa ? "دفتر" : "Office"}
        </button>
      </div>
    );
  }

  return (
    <div
      className={`skin-switcher print:hidden hidden md:flex fixed bottom-3 left-1/2 -translate-x-1/2 z-[95] items-center gap-0.5 whitespace-nowrap rounded-md border border-border bg-background/92 backdrop-blur-md p-1 text-[11px] font-medium shadow-sm ${className}`}
      role="group"
      aria-label={fa ? "تغییر بخش آکادمی و دفتر" : "Switch between Neeleh Academy and Neeleh Office"}
    >
      <button
        type="button"
        onClick={() => setSkin("neeleh")}
        aria-pressed={skin === "neeleh"}
        className={`px-3 py-1.5 rounded-[4px] transition-colors ${
          skin === "neeleh"
            ? "bg-foreground text-background font-semibold"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        {fa ? "آکادمی نیله" : "Neeleh Academy"}
      </button>
      <button
        type="button"
        onClick={() => setSkin("tresmares")}
        aria-pressed={skin === "tresmares"}
        className={`px-3 py-1.5 rounded-[4px] transition-colors ${
          skin === "tresmares"
            ? "bg-[#e41613] text-white font-semibold"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        {fa ? "دفتر نیله" : "Neeleh Office"}
      </button>
    </div>
  );
}
