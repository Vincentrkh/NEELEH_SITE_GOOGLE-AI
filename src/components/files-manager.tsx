"use client";

import { useState, useRef, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/components/language-provider";
import { localeDateTime, localeFileSize, localeNumber } from "@/lib/format";
import {
  Upload,
  File as FileIcon,
  Image as ImageIcon,
  FileText,
  FileArchive,
  Film,
  Music,
  Trash2,
  Loader2,
  Copy,
  Check,
} from "lucide-react";

type FileAsset = {
  id: string;
  filename: string;
  storedName: string;
  mimeType: string;
  size: number;
  url: string;
  createdAt: string;
  uploaderName: string | null;
  usedCount: number;
};

function iconForMime(mime: string) {
  if (mime.startsWith("image/")) return ImageIcon;
  if (mime.startsWith("video/")) return Film;
  if (mime.startsWith("audio/")) return Music;
  if (mime === "application/pdf") return FileText;
  if (mime.includes("zip") || mime.includes("rar") || mime.includes("compressed")) return FileArchive;
  if (mime.includes("word") || mime.includes("document")) return FileText;
  if (mime.includes("sheet") || mime.includes("excel")) return FileText;
  return FileIcon;
}

export function FilesManager({
  initialFiles,
  canDelete,
}: {
  initialFiles: FileAsset[];
  canDelete: boolean;
}) {
  const { toast } = useToast();
  const { lang } = useLang();
  const fa = lang === "fa";
  const [files, setFiles] = useState<FileAsset[]>(initialFiles);
  const [busy, setBusy] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadFile = useCallback(
    async (file: File) => {
      setBusy(true);
      try {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/dashboard/files/", { method: "POST", body: fd });
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          file?: FileAsset;
        };
        if (!res.ok) {
          toast({
            title: fa ? "آپلود نشد" : "Upload failed",
            description: data.error || `HTTP ${res.status}`,
            variant: "destructive",
          });
          return;
        }
        if (data.file) {
          setFiles((list) => [
            { ...data.file!, uploaderName: null, usedCount: 0 },
            ...list,
          ]);
          toast({ title: fa ? "فایل آپلود شد" : "File uploaded", description: file.name });
        }
      } catch {
        toast({
          title: fa ? "خطا" : "Error",
          description: fa ? "ارتباط برقرار نشد" : "Connection failed",
          variant: "destructive",
        });
      } finally {
        setBusy(false);
      }
    },
    [toast, fa]
  );

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    files.forEach(uploadFile);
    e.target.value = "";
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    files.forEach(uploadFile);
  };

  const onPaste = (e: React.ClipboardEvent) => {
    const items = Array.from(e.clipboardData.items);
    items.forEach((item) => {
      if (item.kind === "file") {
        const file = item.getAsFile();
        if (file) uploadFile(file);
      }
    });
  };

  async function deleteFile(id: string) {
    if (!confirm(fa ? "این فایل حذف شود؟" : "Delete this file?")) return;
    setDeleteBusy(id);
    try {
      const res = await fetch(`/api/dashboard/files/${id}/`, { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast({ title: fa ? "حذف نشد" : "Delete failed", description: data.error, variant: "destructive" });
        return;
      }
      setFiles((list) => list.filter((f) => f.id !== id));
      toast({ title: fa ? "حذف شد" : "Deleted" });
    } finally {
      setDeleteBusy(null);
    }
  }

  async function copyUrl(url: string, id: string) {
    const fullUrl = `${window.location.origin}${url}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast({ title: fa ? "کپی نشد" : "Copy failed", variant: "destructive" });
    }
  }

  const totalSize = files.reduce((sum, f) => sum + f.size, 0);

  return (
    <div className="space-y-2.5" onPaste={onPaste} tabIndex={0}>
      {/* Compact Upload & Stats Bar */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`rounded-lg border border-dashed px-3 py-2.5 cursor-pointer transition-colors flex flex-wrap items-center justify-between gap-2 ${
          dragOver
            ? "border-foreground bg-secondary"
            : "border-border hover:border-foreground/50 hover:bg-secondary/30"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          onChange={onInputChange}
          className="hidden"
        />
        <div className="flex flex-wrap items-center gap-2">
          {busy ? (
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
          ) : (
            <Upload className="size-4 text-muted-foreground" />
          )}
          <span className="text-xs font-medium">
            {busy
              ? fa ? "در حال آپلود..." : "Uploading..."
              : fa
                ? "فایل‌ها را اینجا رها کنید، کلیک کنید یا Ctrl+V بزنید"
                : "Drop files here, click to browse, or press Ctrl+V"}
          </span>
          <span className="text-[11px] text-muted-foreground hidden sm:inline">
            {fa ? "(حداکثر ۵۰ مگابایت)" : "(Max 50 MB)"}
          </span>
        </div>
        <div className="text-[11px] text-muted-foreground tabular-nums">
          {fa ? `${localeNumber("fa", files.length)} فایل` : `${files.length} files`} · {localeFileSize(lang, totalSize)}
        </div>
      </div>

      {/* Files grid */}
      {files.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-5 text-center">
          <FileIcon className="size-5 mx-auto text-muted-foreground mb-1.5" />
          <p className="text-xs text-muted-foreground">
            {fa ? "هنوز فایلی آپلود نشده است." : "No files uploaded yet."}
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-2">
          {files.map((f) => {
            const Icon = iconForMime(f.mimeType);
            const isImage = f.mimeType.startsWith("image/");
            return (
              <div
                key={f.id}
                className="rounded-lg border border-border bg-card overflow-hidden hover:border-foreground/30 transition-colors"
              >
                <div className="h-16 bg-secondary/40 relative overflow-hidden">
                  {isImage ? (
                    <img
                      src={f.url}
                      alt={f.filename}
                      className="absolute inset-0 size-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Icon className="size-5 text-muted-foreground" />
                    </div>
                  )}
                  {f.usedCount > 0 && (
                    <span className="absolute top-1 end-1 text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950/90 dark:text-emerald-200 px-1.5 py-0.5 rounded tabular-nums">
                      {fa ? `${localeNumber("fa", f.usedCount)} استفاده` : `${f.usedCount} used`}
                    </span>
                  )}
                </div>

                <div className="p-2">
                  <div className="text-xs font-medium truncate" title={f.filename}>
                    {f.filename}
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5 flex items-center justify-between tabular-nums">
                    <span>{localeFileSize(lang, f.size)}</span>
                    <span>{localeDateTime(lang, f.createdAt)}</span>
                  </div>

                  <div className="mt-1.5 flex items-center gap-1">
                    <a
                      href={f.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-6 flex-1 items-center justify-center gap-1 rounded border border-border text-[11px] hover:bg-secondary transition-colors"
                    >
                      <FileIcon className="size-3" />
                      {fa ? "باز کردن" : "Open"}
                    </a>
                    <button
                      type="button"
                      onClick={() => copyUrl(f.url, f.id)}
                      className="flex size-6 items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
                      aria-label={fa ? "کپی URL" : "Copy URL"}
                    >
                      {copiedId === f.id ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => deleteFile(f.id)}
                        disabled={deleteBusy === f.id}
                        className="flex size-6 items-center justify-center text-destructive hover:bg-destructive/5 rounded transition-colors disabled:opacity-50"
                        aria-label={fa ? "حذف فایل" : "Delete file"}
                      >
                        {deleteBusy === f.id ? (
                          <Loader2 className="size-3 animate-spin" />
                        ) : (
                          <Trash2 className="size-3" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
