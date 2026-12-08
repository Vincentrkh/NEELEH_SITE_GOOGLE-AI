"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, Sparkles, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/components/language-provider";
import { AiCourseStudioPanel } from "@/components/ai-course-studio-panel";

export function DashboardCoursesToolbar({
  canCreate,
  canEdit,
}: {
  canCreate: boolean;
  canEdit: boolean;
}) {
  const { lang } = useLang();
  const fa = lang === "fa";
  const router = useRouter();
  const { toast } = useToast();
  const [syncing, setSyncing] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  async function handleSyncAll() {
    setSyncing(true);
    try {
      const res = await fetch("/api/dashboard/courses/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ forceAutoStatus: false }),
      });
      const data = (await res.json()) as {
        error?: string;
        syncedCourses?: number;
        updatedStatuses?: number;
      };
      if (!res.ok) {
        toast({
          title: fa ? "خطا در همگام‌سازی" : "Sync failed",
          description: data.error ?? "",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: fa ? "آمار و ظرفیت دوره‌ها همگام شد" : "Courses synced with registrations",
        description: fa
          ? `${data.syncedCourses ?? 0} دوره بررسی و ${data.updatedStatuses ?? 0} وضعیت ظرفیت به‌روزرسانی شد.`
          : `Checked ${data.syncedCourses ?? 0} courses, updated ${data.updatedStatuses ?? 0} statuses.`,
      });
      router.refresh();
    } catch {
      toast({
        title: fa ? "خطا" : "Error",
        description: fa ? "ارتباط با سرور برقرار نشد" : "Connection failed",
        variant: "destructive",
      });
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-1.5">
        {canEdit && (
          <button
            type="button"
            onClick={handleSyncAll}
            disabled={syncing}
            className="inline-flex h-8 min-h-0 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-medium hover:bg-secondary transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`size-3.5 ${syncing ? "animate-spin" : ""}`} aria-hidden />
            <span>
              {fa ? "همگام‌سازی خودکار آمار با ثبت‌نام‌ها" : "Sync stats with registrations"}
            </span>
          </button>
        )}

        {canCreate && (
          <button
            type="button"
            onClick={() => setAiOpen((v) => !v)}
            className={`inline-flex h-8 min-h-0 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors ${
              aiOpen
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card hover:bg-secondary"
            }`}
          >
            {aiOpen ? (
              <X className="size-3.5" aria-hidden />
            ) : (
              <Sparkles className="size-3.5" aria-hidden />
            )}
            <span>
              {fa ? "ساخت دوره جدید با هوش مصنوعی" : "Create course with AI"}
            </span>
          </button>
        )}
      </div>

      {aiOpen && canCreate && (
        <AiCourseStudioPanel
          mode="generate"
          allowAutoSave
          onSavedCourse={(saved) => {
            setAiOpen(false);
            router.push(`/dashboard/courses/${saved.id}`);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
