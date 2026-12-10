"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/components/language-provider";
import { useToast } from "@/hooks/use-toast";
import { localeDateTime, localeNumber } from "@/lib/format";
import {
  AlertTriangle,
  Archive,
  BookOpenCheck,
  CheckCircle2,
  Copy,
  Database,
  Download,
  GitBranch,
  History,
  Loader2,
  RefreshCw,
  Rocket,
  RotateCcw,
  Save,
  ShieldCheck,
  Terminal,
  Trash2,
  XCircle,
} from "lucide-react";

export type UpdateStatusPayload = {
  config: {
    repoUrl: string;
    branch: string;
    authMethod: string;
    hasToken: boolean;
    tokenHint: string | null;
    hasWebhookSecret: boolean;
    webhookHint: string | null;
    autoCheckEnabled: boolean;
    autoApplyEnabled: boolean;
    checkIntervalMins: number;
    preserveDataPaths: string;
    currentCommit: string | null;
    remoteCommit: string | null;
    remoteCommitMessage: string | null;
    remoteCommitAuthor: string | null;
    remoteCommitDate: string | null;
    pendingUpdatesCount: number;
    lastCheckedAt: string | null;
    lastUpdatedAt: string | null;
    lastStatus: string | null;
    lastError: string | null;
    autoSyncSeedData?: boolean;
    catalogSyncMode?: string;
    lastCatalogSyncAt?: string | null;
    lastCatalogSyncSummary?: string | null;
  };
  environment: {
    hasGitDir: boolean;
    appVersion: string;
    dbEngine: string;
    runtimeMode?: "production" | "development";
    isCloudRun?: boolean;
    hasPm2?: boolean;
    hasSupervisor?: boolean;
    platform?: string;
    seedInSync?: boolean;
  };
  logs: Array<{
    id: string;
    trigger: string;
    status: string;
    fromCommit: string | null;
    toCommit: string | null;
    hasBackup: boolean;
    summary: string | null;
    errorMessage: string | null;
    durationMs: number;
    createdAt: string;
  }>;
  backups?: Array<{
    filename: string;
    source: "backups" | "temp";
    sizeBytes: number;
    createdAt: string;
    modifiedAt: string;
    trigger: string | null;
    commit: string | null;
  }>;
};

function formatArchiveBytes(bytes: number, fa: boolean): string {
  if (!Number.isFinite(bytes) || bytes < 0) return fa ? "۰ بایت" : "0 B";
  if (bytes < 1024) return `${localeNumber(fa ? "fa" : "en", bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(2)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

async function waitForHealthyAndReload(initialDelayMs = 1500) {
  await new Promise((r) => setTimeout(r, initialDelayMs));
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`/api/health/?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        window.location.reload();
        return;
      }
    } catch {
      // Server mid-handoff or worker swapping — retry shortly
    }
    await new Promise((r) => setTimeout(r, 600));
  }
  window.location.reload();
}

export function SystemUpdaterPanel({
  initialData,
}: {
  initialData: UpdateStatusPayload;
}) {
  const { lang } = useLang();
  const fa = lang === "fa";
  const { toast } = useToast();

  const router = useRouter();
  const [data, setData] = useState<UpdateStatusPayload>(initialData);

  const [repoUrl, setRepoUrl] = useState(initialData.config.repoUrl);
  const [branch, setBranch] = useState(initialData.config.branch);
  const [authMethod, setAuthMethod] = useState<"PUBLIC" | "PAT">(
    initialData.config.authMethod === "PAT" ? "PAT" : "PUBLIC",
  );
  const [gitToken, setGitToken] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [autoCheckEnabled, setAutoCheckEnabled] = useState(
    initialData.config.autoCheckEnabled,
  );
  const [autoApplyEnabled, setAutoApplyEnabled] = useState(
    initialData.config.autoApplyEnabled,
  );
  const [checkIntervalMins, setCheckIntervalMins] = useState(
    initialData.config.checkIntervalMins,
  );
  const [autoSyncSeedData, setAutoSyncSeedData] = useState(
    initialData.config.autoSyncSeedData ?? true,
  );
  const [catalogSyncMode, setCatalogSyncMode] = useState<"FULL_CATALOG" | "ADDITIVE_ONLY" | "NONE">(
    initialData.config.catalogSyncMode === "ADDITIVE_ONLY"
      ? "ADDITIVE_ONLY"
      : initialData.config.catalogSyncMode === "NONE"
        ? "NONE"
        : "FULL_CATALOG",
  );

  const [activeTab, setActiveTab] = useState<"config" | "backups" | "logs" | "scripts">("config");
  const [saving, setSaving] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [isPolling, setIsPolling] = useState<boolean>(
    () =>
      initialData.config.lastStatus === "UPDATING" ||
      initialData.logs.some((l) => l.status === "UPDATING"),
  );
  const [reconnecting, setReconnecting] = useState(false);
  const activeLogIdRef = useRef<string | null>(
    initialData.logs.find((l) => l.status === "UPDATING")?.id ?? null,
  );
  const transientErrorsRef = useRef(0);
  const [confirmRestoreFile, setConfirmRestoreFile] = useState<string | null>(null);
  const [confirmDeleteFile, setConfirmDeleteFile] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "warning" | "error";
    text: string;
    detail?: string;
  } | null>(null);

  const isUpdating = busyAction === "apply" || isPolling;

  useEffect(() => {
    if (!isPolling) return;
    let cancelled = false;

    const pollOnce = async () => {
      try {
        const res = await fetch("/api/dashboard/updates/", { cache: "no-store" });
        if (cancelled) return;
        if (!res.ok) {
          if (res.status >= 500 && transientErrorsRef.current < 24) {
            transientErrorsRef.current += 1;
            setReconnecting(true);
            return;
          }
          setIsPolling(false);
          setReconnecting(false);
          setFeedback({
            kind: "error",
            text: fa ? "خطا در دریافت وضعیت بروزرسانی" : "Failed to poll update status",
            detail: `HTTP ${res.status}`,
          });
          return;
        }

        const json = (await res.json()) as UpdateStatusPayload;
        if (cancelled) return;
        transientErrorsRef.current = 0;
        setReconnecting(false);

        if (json.config && json.logs) {
          setData({
            config: json.config,
            environment: json.environment,
            logs: json.logs,
            backups: json.backups ?? [],
          });
        }

        const trackedLog =
          (activeLogIdRef.current
            ? json.logs.find((l) => l.id === activeLogIdRef.current)
            : undefined) ?? json.logs[0];

        const stillRunning =
          json.config.lastStatus === "UPDATING" || trackedLog?.status === "UPDATING";

        if (stillRunning) {
          setFeedback({
            kind: "success",
            text: fa
              ? "در حال انجام بروزرسانی خودکار و بدون قطعی..."
              : "Zero-downtime update in progress...",
            detail: trackedLog?.summary || undefined,
          });
          return;
        }

        setIsPolling(false);
        activeLogIdRef.current = null;

        if (trackedLog?.status === "FAILED" || json.config.lastStatus === "ERROR") {
          const errMsg =
            trackedLog?.errorMessage ||
            json.config.lastError ||
            trackedLog?.summary ||
            (fa ? "بروزرسانی با خطا متوقف شد" : "Update failed");
          setFeedback({
            kind: "error",
            text: fa ? "بروزرسانی متوقف شد" : "Update failed",
            detail: errMsg,
          });
          toast({
            title: fa ? "بروزرسانی متوقف شد" : "Update failed",
            description: errMsg,
            variant: "destructive",
          });
          return;
        }

        if (
          trackedLog?.status === "RESTART_REQUIRED" ||
          json.config.lastStatus === "RESTART_REQUIRED"
        ) {
          const warnMsg = trackedLog?.summary || (fa ? "نیاز به ریلود سرور" : "Restart required");
          setFeedback({
            kind: "warning",
            text: fa
              ? `تغییرات دریافت و بیلد شد (${trackedLog?.toCommit ?? json.config.currentCommit ?? ""})`
              : "Built — server reload required",
            detail: warnMsg,
          });
          toast({
            title: fa ? "نیاز به ریلود نهایی" : "Reload required",
            description: warnMsg,
          });
          return;
        }

        const doneTitle = fa
          ? `بروزرسانی با موفقیت اعمال شد (${trackedLog?.toCommit ?? json.config.currentCommit ?? ""})`
          : `Update applied (${trackedLog?.toCommit ?? json.config.currentCommit ?? ""})`;
        setFeedback({
          kind: "success",
          text: doneTitle,
          detail: trackedLog?.summary || undefined,
        });
        toast({
          title: doneTitle,
          description: fa
            ? "صفحه پس از آماده‌شدن سرور به‌طور خودکار ریلود می‌شود..."
            : "Reloading once the updated server worker is ready...",
        });
        void waitForHealthyAndReload(1500);
      } catch {
        if (cancelled) return;
        if (transientErrorsRef.current < 24) {
          transientErrorsRef.current += 1;
          setReconnecting(true);
          return;
        }
        setIsPolling(false);
        setReconnecting(false);
        setFeedback({
          kind: "error",
          text: fa ? "ارتباط با سرور قطع شد" : "Lost connection to server",
          detail: fa
            ? "لطفاً صفحه را رفرش کنید و وضعیت جدول تاریخچه را بررسی نمایید."
            : "Please refresh the page and check the update log table.",
        });
      }
    };

    const timer = setInterval(() => {
      void pollOnce();
    }, 1500);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [isPolling, fa, toast]);

  const hasUnsavedConfig =
    repoUrl.trim() !== data.config.repoUrl ||
    branch.trim() !== data.config.branch ||
    authMethod !== (data.config.authMethod === "PAT" ? "PAT" : "PUBLIC") ||
    Boolean(gitToken.trim()) ||
    Boolean(webhookSecret.trim()) ||
    autoCheckEnabled !== data.config.autoCheckEnabled ||
    autoApplyEnabled !== data.config.autoApplyEnabled ||
    checkIntervalMins !== data.config.checkIntervalMins ||
    autoSyncSeedData !== (data.config.autoSyncSeedData ?? true) ||
    catalogSyncMode !==
      (data.config.catalogSyncMode === "ADDITIVE_ONLY"
        ? "ADDITIVE_ONLY"
        : data.config.catalogSyncMode === "NONE"
          ? "NONE"
          : "FULL_CATALOG");

  async function persistConfig(): Promise<boolean> {
    const res = await fetch("/api/dashboard/updates/", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        repoUrl,
        branch,
        authMethod,
        gitToken: authMethod === "PAT" ? gitToken.trim() || undefined : undefined,
        clearToken: authMethod === "PUBLIC",
        webhookSecret: webhookSecret.trim() || undefined,
        autoCheckEnabled,
        autoApplyEnabled,
        checkIntervalMins,
        autoSyncSeedData,
        catalogSyncMode,
      }),
    });
    const rawText = await res.text();
    let json: (UpdateStatusPayload & { error?: string }) | null = null;
    try {
      json = JSON.parse(rawText);
    } catch {
      const preview = rawText.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 180);
      const errText = fa
        ? `پاسخ نامعتبر هنگام ذخیره تنظیمات (کد ${res.status})`
        : `Unexpected response saving config (HTTP ${res.status})`;
      setFeedback({ kind: "error", text: errText, detail: preview || undefined });
      toast({ title: errText, description: preview || undefined, variant: "destructive" });
      return false;
    }
    if (!res.ok || !json) {
      const errText =
        json?.error ||
        (fa ? "خطا در ذخیره تنظیمات مخزن" : "Failed to save repository config");
      setFeedback({ kind: "error", text: errText });
      toast({
        title: fa ? "خطا در ذخیره تنظیمات مخزن" : "Failed to save repository config",
        description: json?.error,
        variant: "destructive",
      });
      return false;
    }
    setData(json);
    setGitToken("");
    setWebhookSecret("");
    return true;
  }

  async function saveConfig(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const ok = await persistConfig();
      if (ok) {
        const msg = fa ? "تنظیمات مخزن و بروزرسانی ذخیره شد" : "Update settings saved";
        setFeedback({ kind: "success", text: msg });
        toast({ title: msg });
      }
    } catch (err) {
      const errText =
        err instanceof Error
          ? err.message
          : fa
            ? "خطا در ذخیره تنظیمات"
            : "Failed to save settings";
      setFeedback({ kind: "error", text: errText });
      toast({ title: errText, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  async function runAction(
    action:
      | "check"
      | "apply"
      | "sync_content"
      | "snapshot"
      | "rollback"
      | "restore_file"
      | "delete_backup",
    logIdOrFilename?: string,
  ) {
    const key = logIdOrFilename ? `${action}:${logIdOrFilename}` : action;
    setBusyAction(key);
    setFeedback(null);
    try {
      if ((action === "check" || action === "apply" || action === "sync_content") && hasUnsavedConfig) {
        const savedOk = await persistConfig();
        if (!savedOk) return;
      }

      const payload =
        action === "restore_file" || action === "delete_backup"
          ? { action, filename: logIdOrFilename }
          : { action, logId: logIdOrFilename };

      const res = await fetch("/api/dashboard/updates/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const rawText = await res.text();
      let json: (UpdateStatusPayload & {
        ok?: boolean;
        started?: boolean;
        logId?: string;
        message?: string;
        error?: string;
        updateAvailable?: boolean;
        remoteCommit?: string;
        toCommit?: string;
        changedFilesCount?: number;
        changedFilesSample?: string[];
        needsRestart?: boolean;
        reloaded?: boolean;
        reloadMethod?: string;
      }) | null = null;

      try {
        json = JSON.parse(rawText);
      } catch {
        const preview = rawText.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 180);
        const errText = fa
          ? `پاسخ نامعتبر از سرور (کد ${res.status})`
          : `Unexpected server response (HTTP ${res.status})`;
        setFeedback({ kind: "error", text: errText, detail: preview || undefined });
        toast({ title: errText, description: preview || undefined, variant: "destructive" });
        return;
      }

      if (json?.config && json?.logs) {
        setData({
          config: json.config,
          environment: json.environment,
          logs: json.logs,
          backups: json.backups ?? [],
        });
      }
      if (!res.ok || !json) {
        const errText =
          json?.error ||
          json?.message ||
          (fa ? "عملیات انجام نشد" : "Action failed");
        setFeedback({ kind: "error", text: errText });
        toast({
          title: fa ? "عملیات انجام نشد" : "Action failed",
          description: errText,
          variant: "destructive",
        });
        return;
      }

      if (action === "apply" && json.started) {
        activeLogIdRef.current =
          json.logId ?? json.logs?.find((l) => l.status === "UPDATING")?.id ?? null;
        transientErrorsRef.current = 0;
        setReconnecting(false);
        setIsPolling(true);
        const startText = fa
          ? "بروزرسانی خودکار آغاز شد..."
          : "Background update started...";
        setFeedback({
          kind: "success",
          text: startText,
          detail: json.message,
        });
        toast({
          title: startText,
          description: json.message,
        });
        return;
      }

      const isWarning =
        action === "apply" &&
        (Boolean(json.needsRestart) || json.changedFilesCount === 0);

      const successTitle =
        action === "check"
          ? json.updateAvailable
            ? fa
              ? `بروزرسانی جدید یافت شد (${json.remoteCommit ?? ""})`
              : `Update available (${json.remoteCommit ?? ""})`
            : fa
              ? `بررسی انجام شد — سیستم با مخزن همگام است (${json.remoteCommit ?? ""})`
              : "Checked — repository is up to date"
          : action === "apply"
            ? json.needsRestart
              ? fa
                ? `تغییرات دریافت و بیلد شد اما نیاز به ری‌استارت سرویس است (${json.toCommit ?? ""})`
                : `Built (${json.toCommit ?? ""}) — restart required for live process`
              : fa
                ? `بروزرسانی امن انجام شد (${json.toCommit ?? ""})`
                : "Zero-downtime update applied"
            : action === "sync_content"
              ? fa
                ? "محتوا، دوره‌ها و مقالات همگام‌سازی شدند"
                : "Catalog & content synced"
              : action === "snapshot"
                ? fa
                  ? "نسخه پشتیبان فوری ایجاد شد"
                  : "Instant snapshot created"
                : action === "delete_backup"
                  ? fa
                    ? "فایل بکاپ حذف شد"
                    : "Backup archive deleted"
                  : fa
                    ? "بکاپ با موفقیت بازگردانی شد"
                    : "Backup restored successfully";

      const detailParts: string[] = [];
      if (json.message) detailParts.push(json.message);
      if (json.changedFilesSample && json.changedFilesSample.length > 0) {
        detailParts.push(
          `${fa ? "فایل‌های تغییریافته:" : "Changed files:"} ${json.changedFilesSample.join(", ")}`,
        );
      }

      setFeedback({
        kind: isWarning ? "warning" : "success",
        text: successTitle,
        detail: detailParts.join(" — ") || undefined,
      });
      toast({
        title: successTitle,
        description: json.message,
      });
      setConfirmRestoreFile(null);
      setConfirmDeleteFile(null);
      if (action === "rollback" || action === "restore_file" || action === "sync_content") {
        router.refresh();
      } else if (action === "apply" && !json.needsRestart) {
        void waitForHealthyAndReload(1500);
      }
    } catch (err) {
      const errText =
        err instanceof Error
          ? err.message
          : fa
            ? "خطا در برقراری ارتباط با سرور"
            : "Network error communicating with server";
      setFeedback({ kind: "error", text: errText });
      toast({
        title: fa ? "خطا در اجرای عملیات" : "Action failed",
        description: errText,
        variant: "destructive",
      });
    } finally {
      setBusyAction(null);
    }
  }

  function copyText(text: string, label: string) {
    void navigator.clipboard.writeText(text);
    toast({ title: `${label} ${fa ? "کپی شد" : "copied"}` });
  }

  const webhookPath = "/api/system/git-webhook";
  const cfg = data.config;

  return (
    <div className="space-y-2.5">
      {/* Compact Status Overview Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <div className="rounded-lg border border-border bg-card px-2.5 py-2">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>{fa ? "نسخه فعلی" : "Revision"}</span>
            <GitBranch className="size-3" />
          </div>
          <div className="text-sm font-medium font-mono truncate mt-0.5" dir="ltr">
            {cfg.currentCommit || `v${data.environment.appVersion}`}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card px-2.5 py-2">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>{fa ? "مخزن ریموت" : "Remote Head"}</span>
            <RefreshCw className="size-3" />
          </div>
          <div className="text-sm font-medium font-mono truncate mt-0.5" dir="ltr">
            {cfg.remoteCommit || (fa ? "بررسی نشده" : "Not checked")}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card px-2.5 py-2">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>{fa ? "بروزرسانی در انتظار" : "Pending"}</span>
            <Rocket className="size-3" />
          </div>
          <div className="text-sm font-medium tabular-nums mt-0.5">
            {localeNumber(lang, cfg.pendingUpdatesCount)}{" "}
            <span className="text-[11px] text-muted-foreground font-normal">
              {cfg.pendingUpdatesCount > 0
                ? fa
                  ? "آماده اعمال"
                  : "ready"
                : fa
                  ? "بروز"
                  : "up to date"}
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card px-2.5 py-2">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>{fa ? "وضعیت سیستم" : "Health"}</span>
            <Database className="size-3" />
          </div>
          <div
            className={`text-xs font-semibold flex items-center gap-1 mt-1 truncate ${
              cfg.lastStatus === "FAILED" || cfg.lastStatus === "ERROR"
                ? "text-rose-700 dark:text-rose-400"
                : cfg.lastStatus === "UPDATING"
                  ? "text-sky-700 dark:text-sky-400"
                  : cfg.lastStatus === "RESTART_REQUIRED"
                    ? "text-amber-700 dark:text-amber-400"
                    : "text-emerald-700 dark:text-emerald-400"
            }`}
          >
            {cfg.lastStatus === "FAILED" || cfg.lastStatus === "ERROR" ? (
              <XCircle className="size-3.5 shrink-0" />
            ) : cfg.lastStatus === "UPDATING" ? (
              <Loader2 className="size-3.5 animate-spin shrink-0" />
            ) : cfg.lastStatus === "RESTART_REQUIRED" ? (
              <AlertTriangle className="size-3.5 shrink-0" />
            ) : (
              <CheckCircle2 className="size-3.5 shrink-0" />
            )}
            <span className="truncate">{cfg.lastStatus || (fa ? "آماده" : "Ready")}</span>
          </div>
        </div>
      </div>

      {/* Primary Action Bar + Workspace Tabs */}
      <div className="rounded-lg border border-border bg-card p-2.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex flex-wrap rounded-md border border-border p-0.5 bg-background">
            <button
              type="button"
              onClick={() => setActiveTab("config")}
              className={`h-7 px-2.5 text-xs rounded whitespace-nowrap transition-colors ${
                activeTab === "config"
                  ? "bg-foreground text-background font-medium"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {fa ? "مخزن و زمان‌بندی" : "Repository"}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("backups")}
              className={`h-7 px-2.5 text-xs rounded whitespace-nowrap transition-colors ${
                activeTab === "backups"
                  ? "bg-foreground text-background font-medium"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {fa ? "فایل‌های بکاپ" : "Backups"} ({localeNumber(lang, (data.backups ?? []).length)})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("logs")}
              className={`h-7 px-2.5 text-xs rounded whitespace-nowrap transition-colors ${
                activeTab === "logs"
                  ? "bg-foreground text-background font-medium"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {fa ? "تاریخچه بروزرسانی" : "History"} ({localeNumber(lang, data.logs.length)})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("scripts")}
              className={`h-7 px-2.5 text-xs rounded whitespace-nowrap transition-colors ${
                activeTab === "scripts"
                  ? "bg-foreground text-background font-medium"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {fa ? "تضمین داده‌ها و سرور" : "Safety & Scripts"}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={Boolean(busyAction) || isPolling}
              onClick={() => void runAction("check")}
              className="inline-flex h-7 min-h-0 items-center gap-1 rounded border border-border bg-background px-2.5 text-xs font-medium hover:bg-secondary disabled:opacity-50 whitespace-nowrap"
            >
              {busyAction === "check" ? <Loader2 className="size-3 animate-spin" /> : <RefreshCw className="size-3" />}
              <span>{fa ? "بررسی مخزن" : "Check"}</span>
            </button>

            <button
              type="button"
              disabled={Boolean(busyAction) || isPolling}
              onClick={() => void runAction("apply")}
              className="inline-flex h-7 min-h-0 items-center gap-1 rounded bg-foreground text-background px-2.5 text-xs font-medium hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
            >
              {isUpdating ? <Loader2 className="size-3 animate-spin" /> : <Rocket className="size-3" />}
              <span>{fa ? "بروزرسانی امن" : "Apply Update"}</span>
            </button>

            <button
              type="button"
              disabled={Boolean(busyAction) || isPolling}
              onClick={() => void runAction("sync_content")}
              className={`inline-flex h-7 min-h-0 items-center gap-1 rounded border px-2.5 text-xs font-medium disabled:opacity-50 whitespace-nowrap ${
                data.environment.seedInSync === false
                  ? "border-amber-400 bg-amber-50/70 text-amber-900 hover:bg-amber-100/80 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200"
                  : "border-border bg-background hover:bg-secondary"
              }`}
            >
              {busyAction === "sync_content" ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <BookOpenCheck className="size-3" />
              )}
              <span>{fa ? "همگام‌سازی محتوا" : "Sync Catalog"}</span>
            </button>

            <button
              type="button"
              disabled={Boolean(busyAction) || isPolling}
              onClick={() => void runAction("snapshot")}
              className="inline-flex h-7 min-h-0 items-center gap-1 rounded border border-border bg-background px-2.5 text-xs font-medium hover:bg-secondary disabled:opacity-50 whitespace-nowrap"
            >
              {busyAction === "snapshot" ? <Loader2 className="size-3 animate-spin" /> : <Archive className="size-3" />}
              <span>{fa ? "بکاپ فوری" : "Snapshot"}</span>
            </button>
          </div>
        </div>

        {/* Contextual Alerts */}
        {!repoUrl.trim() && (
          <div className="rounded border border-amber-300 dark:border-amber-800 bg-secondary/40 px-2.5 py-1.5 text-[11px] text-amber-800 dark:text-amber-300 flex items-center gap-2">
            <AlertTriangle className="size-3.5 shrink-0" />
            <span>
              {fa
                ? "آدرس HTTPS مخزن گیت خود را در فرم زیر تنظیم و ذخیره کنید."
                : "Enter and save your HTTPS repository URL below before checking updates."}
            </span>
          </div>
        )}

        {data.environment.seedInSync === false && (
          <div className="rounded border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 px-2.5 py-1.5 text-[11px] text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-3.5 shrink-0" />
              <span>
                {fa
                  ? "داده‌های دوره‌ها، ترجمه‌ها یا مقالات در کد مخزن تغییر کرده‌اند و هنوز به دیتابیس سایت منتقل نشده‌اند (بدون پاک شدن کاربران و ثبت‌نام‌ها)."
                  : "Course catalog or seed articles in code have changed and await database sync (preserving users & enrollments)."}
              </span>
            </div>
            <button
              type="button"
              disabled={Boolean(busyAction) || isPolling}
              onClick={() => void runAction("sync_content")}
              className="inline-flex h-6 min-h-0 items-center gap-1 rounded bg-foreground text-background px-2.5 text-[11px] font-medium hover:opacity-90 disabled:opacity-50"
            >
              {busyAction === "sync_content" ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <BookOpenCheck className="size-3" />
              )}
              <span>{fa ? "بروزرسانی اطلاعات سایت" : "Sync Now"}</span>
            </button>
          </div>
        )}

        {feedback && (
          <div
            className={`rounded border px-2.5 py-1.5 text-xs flex items-start gap-2 ${
              feedback.kind === "error"
                ? "border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200"
                : feedback.kind === "warning"
                  ? "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200"
                  : "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200"
            }`}
          >
            <div className="min-w-0">
              <span className="font-semibold">{feedback.text}</span>
              {feedback.detail && <span className="ms-1.5 opacity-90">{feedback.detail}</span>}
            </div>
          </div>
        )}

        {isPolling && (
          <div className="rounded border border-sky-300 bg-sky-50/70 dark:border-sky-800 dark:bg-sky-950/30 px-2.5 py-1.5 text-xs text-sky-900 dark:text-sky-200 flex items-center gap-2">
            <Loader2 className="size-3.5 animate-spin shrink-0" />
            <span className="truncate">
              {reconnecting
                ? fa ? "در حال ریلود سرور..." : "Reloading server..."
                : data.logs.find((l) => l.status === "UPDATING")?.summary ||
                  (fa ? "بروزرسانی خودکار در حال اجراست..." : "Update running...")}
            </span>
          </div>
        )}
      </div>

      {/* TAB 1: REPO & SCHEDULE */}
      {activeTab === "config" && (
        <form
          onSubmit={saveConfig}
          className="rounded-lg border border-border bg-card p-3 space-y-2.5"
        >
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2">
            <div className="sm:col-span-2 grid gap-1">
              <label className="text-[11px] text-muted-foreground">
                {fa ? "آدرس HTTPS مخزن گیت" : "HTTPS Git Repository URL"}
              </label>
              <input
                dir="ltr"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/your-org/neeleh-academy"
                className="h-7 min-h-0 rounded border border-border bg-background px-2 text-xs font-mono outline-none focus:border-foreground"
              />
            </div>

            <div className="grid gap-1">
              <label className="text-[11px] text-muted-foreground">{fa ? "شاخه (Branch)" : "Branch"}</label>
              <input
                dir="ltr"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder="main"
                className="h-7 min-h-0 rounded border border-border bg-background px-2 text-xs font-mono outline-none focus:border-foreground"
              />
            </div>

            <div className="grid gap-1">
              <label className="text-[11px] text-muted-foreground">{fa ? "دسترسی" : "Access"}</label>
              <select
                value={authMethod}
                onChange={(e) => setAuthMethod(e.target.value as "PUBLIC" | "PAT")}
                className="h-7 min-h-0 rounded border border-border bg-background px-2 text-xs outline-none focus:border-foreground"
              >
                <option value="PUBLIC">{fa ? "عمومی (Public)" : "Public HTTPS"}</option>
                <option value="PAT">{fa ? "خصوصی (PAT)" : "Private Token"}</option>
              </select>
            </div>

            <div className="grid gap-1">
              <label className="text-[11px] text-muted-foreground">{fa ? "بازه بررسی" : "Check Interval"}</label>
              <select
                value={checkIntervalMins}
                onChange={(e) => setCheckIntervalMins(Number(e.target.value))}
                className="h-7 min-h-0 rounded border border-border bg-background px-2 text-xs outline-none focus:border-foreground"
              >
                <option value={15}>{fa ? "هر ۱۵ دقیقه" : "15 mins"}</option>
                <option value={30}>{fa ? "هر ۳۰ دقیقه" : "30 mins"}</option>
                <option value={60}>{fa ? "هر ۱ ساعت" : "Hourly"}</option>
                <option value={360}>{fa ? "هر ۶ ساعت" : "6 hours"}</option>
                <option value={1440}>{fa ? "روزانه" : "Daily"}</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-2 pt-1">
            <div className="grid gap-1">
              <label className="text-[11px] text-muted-foreground">
                {fa
                  ? `توکن PAT${authMethod === "PAT" && cfg.hasToken ? ` (${cfg.tokenHint || "ذخیره‌شده"})` : ""}`
                  : `Git PAT${authMethod === "PAT" && cfg.hasToken ? ` (${cfg.tokenHint || "Saved"})` : ""}`}
              </label>
              <input
                type="password"
                name="neeleh_git_pat"
                dir="ltr"
                autoComplete="off"
                disabled={authMethod === "PUBLIC"}
                value={authMethod === "PUBLIC" ? "" : gitToken}
                onChange={(e) => setGitToken(e.target.value)}
                placeholder={
                  authMethod === "PUBLIC"
                    ? fa ? "نیازی نیست" : "Not needed"
                    : cfg.hasToken ? "••••••••" : "ghp_..."
                }
                className="h-7 min-h-0 rounded border border-border bg-background px-2 text-xs outline-none focus:border-foreground disabled:opacity-55 disabled:bg-secondary/30"
              />
            </div>

            <div className="grid gap-1">
              <label className="text-[11px] text-muted-foreground">
                {fa
                  ? `کلید Webhook${cfg.hasWebhookSecret ? ` (${cfg.webhookHint || "ذخیره‌شده"})` : ""}`
                  : `Webhook Secret${cfg.hasWebhookSecret ? ` (${cfg.webhookHint || "Saved"})` : ""}`}
              </label>
              <input
                type="password"
                dir="ltr"
                autoComplete="new-password"
                value={webhookSecret}
                onChange={(e) => setWebhookSecret(e.target.value)}
                placeholder={cfg.hasWebhookSecret ? "••••••••" : "whsec_..."}
                className="h-7 min-h-0 rounded border border-border bg-background px-2 text-xs outline-none focus:border-foreground"
              />
            </div>

            <div className="grid gap-1">
              <label className="text-[11px] text-muted-foreground">
                {fa ? "آدرس Webhook" : "Webhook Endpoint"}
              </label>
              <div className="flex items-center gap-1">
                <code
                  dir="ltr"
                  className="flex-1 h-7 min-h-0 flex items-center rounded border border-border bg-secondary/40 px-2 text-[11px] font-mono truncate"
                >
                  {webhookPath}
                </code>
                <button
                  type="button"
                  onClick={() =>
                    copyText(`${window.location.origin}${webhookPath}`, fa ? "آدرس Webhook" : "Webhook URL")
                  }
                  className="inline-flex h-7 min-h-0 items-center gap-1 rounded border border-border px-2 text-[11px] hover:bg-secondary"
                >
                  <Copy className="size-3" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoCheckEnabled}
                  onChange={(e) => setAutoCheckEnabled(e.target.checked)}
                  className="size-3.5 accent-foreground"
                />
                <span>{fa ? "بررسی دوره‌ای خودکار" : "Auto-check periodically"}</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoApplyEnabled}
                  onChange={(e) => setAutoApplyEnabled(e.target.checked)}
                  className="size-3.5 accent-foreground"
                />
                <span>{fa ? "اعمال خودکار پس از Push" : "Auto-apply on push"}</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoSyncSeedData}
                  onChange={(e) => setAutoSyncSeedData(e.target.checked)}
                  className="size-3.5 accent-foreground"
                />
                <span>{fa ? "بروزرسانی خودکار دوره‌ها و محتوا" : "Auto-sync courses & content"}</span>
              </label>

              <div className="inline-flex items-center gap-1.5">
                <span className="text-[11px] text-muted-foreground">
                  {fa ? "حالت همگام‌سازی:" : "Catalog mode:"}
                </span>
                <select
                  value={catalogSyncMode}
                  onChange={(e) =>
                    setCatalogSyncMode(e.target.value as "FULL_CATALOG" | "ADDITIVE_ONLY" | "NONE")
                  }
                  className="h-6 min-h-0 rounded border border-border bg-background px-1.5 text-[11px] outline-none focus:border-foreground"
                >
                  <option value="FULL_CATALOG">
                    {fa ? "کاتالوگ کامل (آپدیت دوره‌ها و مقالات)" : "Full Catalog"}
                  </option>
                  <option value="ADDITIVE_ONLY">
                    {fa ? "فقط افزودنی (بدون تغییر دوره‌های موجود)" : "Additive Only"}
                  </option>
                  <option value="NONE">{fa ? "غیرفعال" : "Disabled"}</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-7 min-h-0 items-center gap-1.5 rounded bg-foreground text-background px-3.5 text-xs font-medium hover:opacity-90 disabled:opacity-50"
            >
              {saving ? <Loader2 className="size-3 animate-spin" /> : <Save className="size-3" />}
              <span>{fa ? "ذخیره تنظیمات" : "Save Config"}</span>
            </button>
          </div>

          {cfg.lastCatalogSyncSummary && (
            <div className="rounded bg-secondary/40 border border-border px-2.5 py-1.5 text-[11px] text-muted-foreground flex flex-wrap items-center justify-between gap-2">
              <span className="truncate">{cfg.lastCatalogSyncSummary}</span>
              {cfg.lastCatalogSyncAt && (
                <span className="tabular-nums shrink-0">{localeDateTime(lang, cfg.lastCatalogSyncAt)}</span>
              )}
            </div>
          )}
        </form>
      )}

      {/* TAB 2: BACKUP ARCHIVES */}
      {activeTab === "backups" && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] text-muted-foreground">
              {fa
                ? "پیش از بازگردانی، یک بکاپ ایمنی گرفته می‌شود (.env دست‌نخورده می‌ماند)."
                : "A safety snapshot is taken before any restore while .env remains untouched."}
            </p>
            <a
              href="/api/dashboard/backup"
              className="inline-flex h-7 min-h-0 items-center gap-1 rounded border border-border bg-card px-2.5 text-xs font-medium hover:bg-secondary whitespace-nowrap"
            >
              <Download className="size-3" />
              <span>{fa ? "دانلود بکاپ کامل ZIP" : "Download Full ZIP"}</span>
            </a>
          </div>

          <div className="overflow-x-auto rounded-lg border border-border bg-card max-h-[440px] overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="border-b border-border bg-secondary/30 text-muted-foreground sticky top-0">
                <tr>
                  <th className="py-1.5 px-2.5 text-start font-medium">{fa ? "نام فایل" : "Filename"}</th>
                  <th className="py-1.5 px-2.5 text-start font-medium">{fa ? "منبع" : "Origin"}</th>
                  <th className="py-1.5 px-2.5 text-start font-medium">{fa ? "حجم" : "Size"}</th>
                  <th className="py-1.5 px-2.5 text-start font-medium">{fa ? "تاریخ" : "Date"}</th>
                  <th className="py-1.5 px-2.5 text-end font-medium">{fa ? "عملیات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(data.backups ?? []).length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-muted-foreground">
                      {fa ? "هنوز آرشیو بکاپ ذخیره‌شده‌ای وجود ندارد." : "No backup archives stored yet."}
                    </td>
                  </tr>
                ) : (
                  (data.backups ?? []).map((b) => {
                    const isRestoring = busyAction === `restore_file:${b.filename}`;
                    const isDeleting = busyAction === `delete_backup:${b.filename}`;
                    const askingRestore = confirmRestoreFile === b.filename;
                    const askingDelete = confirmDeleteFile === b.filename;
                    return (
                      <tr key={b.filename}>
                        <td className="py-1.5 px-2.5 font-mono" dir="ltr">
                          {b.filename}
                        </td>
                        <td className="py-1.5 px-2.5 text-muted-foreground">
                          {b.trigger ? `${b.trigger} · ` : ""}
                          {b.source === "backups" ? "backups/" : "tmp/"}
                        </td>
                        <td className="py-1.5 px-2.5 tabular-nums" dir="ltr">
                          {formatArchiveBytes(b.sizeBytes, fa)}
                        </td>
                        <td className="py-1.5 px-2.5 text-muted-foreground tabular-nums">
                          {localeDateTime(lang, b.modifiedAt)}
                        </td>
                        <td className="py-1.5 px-2.5">
                          <div className="flex items-center justify-end gap-1">
                            <a
                              href={`/api/dashboard/updates/?download=${encodeURIComponent(b.filename)}`}
                              download={b.filename}
                              className="inline-flex h-6 min-h-0 items-center gap-1 rounded border border-border px-2 text-[11px] hover:bg-secondary whitespace-nowrap"
                            >
                              <Download className="size-3" />
                              <span>{fa ? "دانلود" : "DL"}</span>
                            </a>

                            {askingRestore ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={Boolean(busyAction) || isPolling}
                                  onClick={() => void runAction("restore_file", b.filename)}
                                  className="inline-flex h-6 min-h-0 items-center gap-1 rounded bg-foreground text-background px-2 text-[11px] font-medium hover:opacity-90"
                                >
                                  {isRestoring && <Loader2 className="size-3 animate-spin" />}
                                  <span>{fa ? "تأیید" : "Confirm"}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmRestoreFile(null)}
                                  className="inline-flex h-6 min-h-0 items-center rounded border border-border px-1.5 text-[11px]"
                                >
                                  {fa ? "لغو" : "No"}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={Boolean(busyAction) || isPolling}
                                onClick={() => {
                                  setConfirmDeleteFile(null);
                                  setConfirmRestoreFile(b.filename);
                                }}
                                className="inline-flex h-6 min-h-0 items-center gap-1 rounded border border-border px-2 text-[11px] hover:bg-secondary disabled:opacity-50 whitespace-nowrap"
                              >
                                <RotateCcw className="size-3" />
                                <span>{fa ? "ریستور" : "Restore"}</span>
                              </button>
                            )}

                            {askingDelete ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={Boolean(busyAction) || isPolling}
                                  onClick={() => void runAction("delete_backup", b.filename)}
                                  className="inline-flex h-6 min-h-0 items-center gap-1 rounded bg-destructive text-white px-2 text-[11px] font-medium"
                                >
                                  {isDeleting && <Loader2 className="size-3 animate-spin" />}
                                  <span>{fa ? "حذف" : "Yes"}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteFile(null)}
                                  className="inline-flex h-6 min-h-0 items-center rounded border border-border px-1.5 text-[11px]"
                                >
                                  {fa ? "لغو" : "No"}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={Boolean(busyAction) || isPolling}
                                onClick={() => {
                                  setConfirmRestoreFile(null);
                                  setConfirmDeleteFile(b.filename);
                                }}
                                aria-label={fa ? `حذف بکاپ ${b.filename}` : `Delete ${b.filename}`}
                                className="inline-flex h-6 min-h-0 items-center justify-center rounded border border-border px-1.5 text-muted-foreground hover:text-destructive"
                              >
                                <Trash2 className="size-3" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: UPDATE LOGS */}
      {activeTab === "logs" && (
        <div className="overflow-x-auto rounded-lg border border-border bg-card max-h-[460px] overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="border-b border-border bg-secondary/30 text-muted-foreground sticky top-0">
              <tr>
                <th className="py-1.5 px-2.5 text-start font-medium">{fa ? "منبع" : "Trigger"}</th>
                <th className="py-1.5 px-2.5 text-start font-medium">{fa ? "وضعیت" : "Status"}</th>
                <th className="py-1.5 px-2.5 text-start font-medium">{fa ? "خلاصه تغییرات" : "Summary"}</th>
                <th className="py-1.5 px-2.5 text-start font-medium">{fa ? "کامیت" : "Revision"}</th>
                <th className="py-1.5 px-2.5 text-start font-medium">{fa ? "زمان" : "Date"}</th>
                <th className="py-1.5 px-2.5 text-end font-medium">{fa ? "بازگردانی" : "Rollback"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-muted-foreground">
                    {fa ? "هنوز رویدادی ثبت نشده است." : "No update events recorded yet."}
                  </td>
                </tr>
              ) : (
                data.logs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-1.5 px-2.5 font-mono">{log.trigger}</td>
                    <td
                      className={`py-1.5 px-2.5 font-medium ${
                        log.status === "SUCCESS" || log.status === "UP_TO_DATE"
                          ? "text-emerald-700 dark:text-emerald-400"
                          : log.status === "FAILED"
                            ? "text-rose-700 dark:text-rose-400"
                            : log.status === "UPDATING"
                              ? "text-sky-700 dark:text-sky-400"
                              : "text-amber-700 dark:text-amber-400"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        {log.status === "UPDATING" && <Loader2 className="size-3 animate-spin" />}
                        <span>{log.status}</span>
                      </span>
                    </td>
                    <td className="py-1.5 px-2.5 max-w-sm">
                      <div className="truncate">{log.summary || "—"}</div>
                      {log.errorMessage && (
                        <div className="text-rose-700 dark:text-rose-400 truncate">{log.errorMessage}</div>
                      )}
                    </td>
                    <td className="py-1.5 px-2.5 font-mono" dir="ltr">
                      {log.toCommit || log.fromCommit || "—"}
                    </td>
                    <td className="py-1.5 px-2.5 text-muted-foreground tabular-nums">
                      {localeDateTime(lang, log.createdAt)}
                    </td>
                    <td className="py-1.5 px-2.5 text-end">
                      {log.hasBackup ? (
                        <button
                          type="button"
                          disabled={Boolean(busyAction) || isPolling}
                          onClick={() => void runAction("rollback", log.id)}
                          className="inline-flex h-6 min-h-0 items-center gap-1 rounded border border-border px-2 text-[11px] font-medium hover:bg-secondary disabled:opacity-50"
                        >
                          {busyAction === `rollback:${log.id}` ? (
                            <Loader2 className="size-3 animate-spin" />
                          ) : (
                            <RotateCcw className="size-3" />
                          )}
                          <span>{fa ? "ریستور" : "Restore"}</span>
                        </button>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: DATA SAFETY & ROLLOUT SCRIPTS */}
      {activeTab === "scripts" && (
        <div className="grid lg:grid-cols-2 gap-2.5">
          <div className="rounded-lg border border-border bg-card p-3 space-y-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="size-4 shrink-0" />
              <span>
                {fa
                  ? "تضمین حفظ ۱۰۰٪ داده‌ها و بدون قطعی"
                  : "100% Data Preservation & Zero-Downtime"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {fa
                ? "پیش از هر بروزرسانی، یک بکاپ فوری در سرور گرفته می‌شود و فایل‌های دیتابیس (db/custom.db)، کاربران، ثبت‌نام‌ها، تنظیمات ظاهر، فایل‌های آپلودشده کاربران (public/uploads/) و .env دست‌نخورده می‌مانند؛ در حالی‌که دوره‌ها، سرفصل‌ها، ترجمه‌ها و مقالات جدید به‌طور خودکار با دیتابیس همگام می‌شوند."
                : "Before every update, an automatic snapshot is saved while users, enrollments, theme settings, public/uploads/, and .env remain untouched—while updated course catalogs, syllabi, translations, and articles sync safely into db/custom.db."}
            </p>
            <div
              className="rounded bg-secondary/50 border border-border px-2.5 py-1.5 font-mono text-[11px] text-foreground break-all"
              dir="ltr"
            >
              Protected: {cfg.preserveDataPaths} · Catalog Sync: {cfg.catalogSyncMode || "FULL_CATALOG"}
            </div>
            {data.environment.runtimeMode === "production" && data.environment.isCloudRun && (
              <div className="rounded border border-amber-300 dark:border-amber-800 bg-secondary/40 px-2.5 py-1.5 text-[11px] text-amber-800 dark:text-amber-300">
                {fa
                  ? "در محیط Shared App (Cloud Run) پس از بیلد محلی، برای انتشار ترافیک زنده دکمه Publish را بزنید."
                  : "In Cloud Run preview mode, re-publish after syncing to route live traffic."}
              </div>
            )}
          </div>

          <div className="rounded-lg border border-border bg-card p-3 space-y-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
              <Terminal className="size-4 text-muted-foreground" />
              <span>{fa ? "اسکریپت‌های سرور (ویندوز و لینوکس)" : "Server Rollout Scripts"}</span>
            </div>
            <pre
              dir="ltr"
              className="rounded bg-secondary/50 border border-border px-2.5 py-1.5 text-[11px] font-mono overflow-x-auto whitespace-pre-wrap"
            >
              {"# Windows PowerShell:\nnpm run start\npowershell -ExecutionPolicy Bypass -File scripts\\zero-downtime-update.ps1"}
            </pre>
            <pre
              dir="ltr"
              className="rounded bg-secondary/50 border border-border px-2.5 py-1.5 text-[11px] font-mono overflow-x-auto whitespace-pre-wrap"
            >
              {"# Linux Cron (15 mins):\n*/15 * * * * bash /var/www/neeleh/scripts/zero-downtime-update.sh >> /var/log/neeleh-update.log 2>&1"}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
