"use client";

import { useState, useRef, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { faDateTime, formatFileSize } from "@/lib/format";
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
  X,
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
        const res = await fetch("/api/dashboard/files", { method: "POST", body: fd });
        const data = (await res.json()) as { error?: string; file?: FileAsset };
        if (!res.ok) {
          toast({ title: "آپلود نشد", description: data.error, variant: "destructive" });
          return;
        }
        if (data.file) {
          setFiles((list) => [
            { ...data.file!, uploaderName: null, usedCount: 0 },
            ...list,
          ]);
          toast({ title: "فایل آپلود شد", description: file.name });
        }
      } catch {
        toast({ title: "خطا", description: "ارتباط برقرار نشد", variant: "destructive" });
      } finally {
        setBusy(false);
      }
    },
    [toast]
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
    if (!confirm("این فایل حذف شود؟")) return;
    setDeleteBusy(id);
    try {
      const res = await fetch(`/api/dashboard/files/${id}`, { method: "DELETE" });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast({ title: "حذف نشد", description: data.error, variant: "destructive" });
        return;
      }
      setFiles((list) => list.filter((f) => f.id !== id));
      toast({ title: "حذف شد" });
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
      toast({ title: "کپی نشد", variant: "destructive" });
    }
  }

  const totalSize = files.reduce((sum, f) => sum + f.size, 0);

  return (
    <div className="space-y-3" onPaste={onPaste} tabIndex={0}>
      {/* Upload zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`rounded-lg border border-dashed p-3.5 sm:p-4 text-center cursor-pointer transition-colors ${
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
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {busy ? (
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
          ) : (
            <Upload className="size-4 text-muted-foreground" />
          )}
          <span className="text-xs font-medium">
            {busy ? "در حال آپلود..." : "فایل‌ها را اینجا رها کنید یا کلیک کنید"}
          </span>
          <span className="text-[11px] text-muted-foreground">
            (حداکثر ۵۰ مگابایت · تصویر، PDF، ZIP، ویدیو، اسناد · Ctrl+V)
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span>{files.length} فایل</span>
        <span>مجموع حجم: {formatFileSize(totalSize)}</span>
      </div>

      {/* Files grid */}
      {files.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-6 text-center">
          <FileIcon className="size-6 mx-auto text-muted-foreground mb-2" />
          <p className="text-xs text-muted-foreground">
            هنوز فایلی آپلود نشده است.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
          {files.map((f) => {
            const Icon = iconForMime(f.mimeType);
            const isImage = f.mimeType.startsWith("image/");
            return (
              <div
                key={f.id}
                className="rounded-lg border border-border bg-card overflow-hidden hover:border-foreground/30 transition-colors"
              >
                {/* Preview */}
                <div className="h-24 bg-secondary/40 relative overflow-hidden">
                  {isImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={f.url}
                      alt={f.filename}
                      className="absolute inset-0 size-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Icon className="size-7 text-muted-foreground" />
                    </div>
                  )}
                  {f.usedCount > 0 && (
                    <span className="absolute top-1.5 end-1.5 text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                      {f.usedCount} استفاده
                    </span>
                  )}
                </div>

                {/* Info */}
                <div className="p-2.5">
                  <div className="text-xs font-medium truncate" title={f.filename}>
                    {f.filename}
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5 flex items-center justify-between">
                    <span>{formatFileSize(f.size)}</span>
                    <span>{faDateTime(f.createdAt)}</span>
                  </div>

                  {/* Actions */}
                  <div className="mt-2 flex items-center gap-1">
                    <a
                      href={f.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-7 flex-1 items-center justify-center gap-1 rounded border border-border text-[11px] hover:bg-secondary transition-colors"
                    >
                      <FileIcon className="size-3" />
                      باز کردن
                    </a>
                    <button
                      type="button"
                      onClick={() => copyUrl(f.url, f.id)}
                      className="flex size-7 items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
                      aria-label="کپی URL"
                    >
                      {copiedId === f.id ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => deleteFile(f.id)}
                        disabled={deleteBusy === f.id}
                        className="flex size-7 items-center justify-center text-destructive hover:bg-destructive/5 rounded transition-colors disabled:opacity-50"
                        aria-label="حذف فایل"
                      >
                        {deleteBusy === f.id ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="size-3.5" />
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
