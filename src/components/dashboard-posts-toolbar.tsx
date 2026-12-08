"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Sparkles, X } from "lucide-react";
import { useLang } from "@/components/language-provider";
import { AiPostStudioPanel } from "@/components/ai-post-studio-panel";

export function DashboardPostsToolbar({
  canCreate,
  newLabel,
}: {
  canCreate: boolean;
  newLabel: string;
}) {
  const { lang } = useLang();
  const fa = lang === "fa";
  const router = useRouter();
  const [aiOpen, setAiOpen] = useState(false);

  if (!canCreate) return null;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setAiOpen((v) => !v)}
          className={`flex h-8 min-h-0 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors ${
            aiOpen
              ? "border-foreground bg-secondary text-foreground"
              : "border-border bg-card text-foreground hover:bg-secondary/70"
          }`}
        >
          {aiOpen ? (
            <X className="size-3.5" aria-hidden />
          ) : (
            <Sparkles className="size-3.5" aria-hidden />
          )}
          <span>{fa ? "ساخت مقاله با هوش مصنوعی" : "Draft article with AI"}</span>
        </button>

        <Link
          href="/dashboard/posts/new"
          className="flex h-8 min-h-0 items-center gap-1.5 bg-foreground text-background rounded-md px-3 text-xs font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="size-3.5" aria-hidden />
          {newLabel}
        </Link>
      </div>

      {aiOpen && (
        <AiPostStudioPanel
          mode="generate"
          allowAutoSave
          onSavedPost={(saved) => {
            setAiOpen(false);
            router.push(`/dashboard/posts/${saved.id}`);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
