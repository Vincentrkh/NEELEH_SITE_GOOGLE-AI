"use client";

import { useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { faDateTime, COMMENT_STATUS_LABEL } from "@/lib/format";
import {
  Check,
  X,
  Trash2,
  Loader2,
  MessageSquare,
  Search,
} from "lucide-react";
import Link from "next/link";

type Comment = {
  id: string;
  name: string;
  email: string | null;
  content: string;
  status: "PENDING" | "APPROVED" | "SPAM" | "REJECTED";
  createdAt: string;
  post: { id: string; title: string; slug: string };
};

const STATUS_TEXT: Record<string, string> = {
  PENDING: "text-amber-700 dark:text-amber-400",
  APPROVED: "text-emerald-700 dark:text-emerald-400",
  SPAM: "text-rose-700 dark:text-rose-400",
  REJECTED: "text-muted-foreground",
};

export function CommentsModerator({
  initialComments,
}: {
  initialComments: Comment[];
}) {
  const { toast } = useToast();
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [busy, setBusy] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return comments.filter((c) => {
      if (statusFilter && c.status !== statusFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.content.toLowerCase().includes(q) ||
          c.post.title.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [comments, statusFilter, search]);

  async function updateStatus(id: string, status: string) {
    setBusy(id);
    try {
      const res = await fetch(`/api/dashboard/comments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        toast({ title: "خطا", variant: "destructive" });
        return;
      }
      setComments((list) =>
        list.map((c) => (c.id === id ? { ...c, status: status as Comment["status"] } : c))
      );
      toast({ title: "به‌روزرسانی شد" });
    } finally {
      setBusy(null);
    }
  }

  async function deleteComment(id: string) {
    if (!confirm("این نظر حذف شود؟")) return;
    setBusy(id);
    try {
      const res = await fetch(`/api/dashboard/comments/${id}`, { method: "DELETE" });
      if (!res.ok) {
        toast({ title: "خطا", variant: "destructive" });
        return;
      }
      setComments((list) => list.filter((c) => c.id !== id));
      toast({ title: "حذف شد" });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-md border border-border p-0.5 bg-card">
          {[
            { value: "PENDING", label: "در انتظار" },
            { value: "APPROVED", label: "تأیید شده" },
            { value: "SPAM", label: "اسپم" },
            { value: "", label: "همه" },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setStatusFilter(opt.value)}
              className={`h-7 px-2.5 text-xs rounded whitespace-nowrap transition-colors ${
                statusFilter === opt.value
                  ? "bg-foreground text-background font-medium"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-52 sm:w-64">
            <Search className="size-3.5 absolute top-1/2 -translate-y-1/2 start-2.5 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو..."
              className="w-full bg-card border border-border rounded-md py-1 ps-8 pe-2.5 text-xs outline-none focus:border-foreground transition-colors h-7 min-h-0"
            />
          </div>
          <span className="text-[11px] text-muted-foreground tabular-nums whitespace-nowrap">
            {filtered.length} مورد
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-6 text-center">
          <MessageSquare className="size-5 mx-auto text-muted-foreground mb-1.5" />
          <p className="text-xs text-muted-foreground">
            {comments.length === 0 ? "هنوز نظری ثبت نشده است." : "موردی یافت نشد."}
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <ul className="divide-y divide-border">
            {filtered.map((c) => (
              <li key={c.id} className="px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap text-xs">
                    <span className="font-medium">{c.name}</span>
                    <span className={`text-[11px] font-medium ${STATUS_TEXT[c.status]}`}>
                      {COMMENT_STATUS_LABEL[c.status]}
                    </span>
                    <span className="text-[11px] text-muted-foreground">·</span>
                    <Link
                      href={`/blog/${c.post.slug}`}
                      className="text-[11px] text-muted-foreground hover:text-foreground truncate max-w-[200px]"
                    >
                      {c.post.title}
                    </Link>
                    <span className="text-[11px] text-muted-foreground tabular-nums">
                      {faDateTime(c.createdAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{c.content}</p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {busy === c.id && <Loader2 className="size-3.5 animate-spin text-muted-foreground" />}
                  {c.status !== "APPROVED" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(c.id, "APPROVED")}
                      className="flex h-6 min-h-0 items-center gap-1 rounded border border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40 px-2 text-[11px] text-emerald-800 dark:text-emerald-200 hover:opacity-90"
                    >
                      <Check className="size-3" />
                      تأیید
                    </button>
                  )}
                  {c.status !== "SPAM" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(c.id, "SPAM")}
                      className="flex h-6 min-h-0 items-center gap-1 rounded border border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40 px-2 text-[11px] text-rose-800 dark:text-rose-200 hover:opacity-90"
                    >
                      <X className="size-3" />
                      اسپم
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteComment(c.id)}
                    className="flex h-6 min-h-0 items-center gap-1 rounded border border-border px-2 text-[11px] text-destructive hover:bg-destructive/5"
                  >
                    <Trash2 className="size-3" />
                    حذف
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
