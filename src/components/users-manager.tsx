"use client";

import { useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { faNumber, faDate } from "@/lib/format";
import {
  Search,
  Loader2,
  Trash2,
  User,
  BookOpen,
  FileText,
  Newspaper,
} from "lucide-react";

type Role = { id: string; name: string; label: string; isSystem: boolean };
type UserRow = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  field: string | null;
  rolesArray: Role[];
  registrationCount: number;
  postCount: number;
  fileCount: number;
  createdAt: string;
  isSelf: boolean;
};

const ROLE_TEXT: Record<string, string> = {
  ADMIN: "text-rose-700 dark:text-rose-400 font-medium",
  EDITOR: "text-amber-700 dark:text-amber-400 font-medium",
  STUDENT: "text-sky-700 dark:text-sky-400 font-medium",
};

export function UsersManager({
  initialUsers,
  roles,
  canUpdate,
  canDelete,
}: {
  initialUsers: UserRow[];
  roles: Role[];
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const { toast } = useToast();
  const [users, setUsers] = useState<UserRow[]>(initialUsers);
  const [busy, setBusy] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        u.name.toLowerCase().includes(q) ||
        u.phone.includes(q) ||
        (u.email ?? "").toLowerCase().includes(q)
      );
    });
  }, [users, search]);

  async function toggleRole(userId: string, roleId: string, has: boolean) {
    setBusy(userId);
    try {
      const u = users.find((x) => x.id === userId);
      if (!u) return;
      const newRoleIds = has
        ? u.rolesArray.filter((r) => r.id !== roleId).map((r) => r.id)
        : [...u.rolesArray.map((r) => r.id), roleId];
      const res = await fetch(`/api/dashboard/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roleIds: newRoleIds }),
      });
      if (!res.ok) {
        toast({ title: "خطا", variant: "destructive" });
        return;
      }
      setUsers((list) =>
        list.map((x) =>
          x.id === userId
            ? {
                ...x,
                rolesArray: has
                  ? x.rolesArray.filter((r) => r.id !== roleId)
                  : [...x.rolesArray, roles.find((r) => r.id === roleId)!].filter(Boolean),
              }
            : x
        )
      );
      toast({ title: "به‌روزرسانی شد" });
    } finally {
      setBusy(null);
    }
  }

  async function deleteUser(id: string) {
    if (!confirm("این کاربر حذف شود؟ تمام ثبت‌نام‌ها و داده‌های مرتبط هم حذف می‌شوند.")) return;
    setBusy(id);
    try {
      const res = await fetch(`/api/dashboard/users/${id}`, { method: "DELETE" });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast({ title: "خطا", description: data.error, variant: "destructive" });
        return;
      }
      setUsers((list) => list.filter((u) => u.id !== id));
      toast({ title: "حذف شد" });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="relative w-60 sm:w-72">
          <Search className="size-3.5 absolute top-1/2 -translate-y-1/2 start-2.5 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو در نام، موبایل یا ایمیل..."
            className="w-full bg-card border border-border rounded-md py-1 ps-8 pe-2.5 text-xs outline-none focus:border-foreground transition-colors h-7 min-h-0"
          />
        </div>
        <div className="text-[11px] text-muted-foreground tabular-nums">
          {faNumber(filtered.length)} از {faNumber(users.length)} کاربر
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-6 text-center">
          <User className="size-5 mx-auto text-muted-foreground mb-1.5" />
          <p className="text-xs text-muted-foreground">کاربری یافت نشد.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="hidden md:grid grid-cols-12 gap-2 border-b border-border bg-secondary/40 px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            <div className="col-span-4">کاربر</div>
            <div className="col-span-3">نقش‌ها</div>
            <div className="col-span-3 text-center">آمار</div>
            <div className="col-span-2 text-end">تاریخ</div>
          </div>
          <ul className="divide-y divide-border">
            {filtered.map((u) => {
              const isExpanded = expanded === u.id;
              return (
                <li key={u.id} className="px-3 py-1.5 hover:bg-secondary/20 transition-colors">
                  <div className="grid grid-cols-12 gap-2 items-center">
                    <button
                      type="button"
                      onClick={() => setExpanded(isExpanded ? null : u.id)}
                      className="col-span-12 md:col-span-4 flex items-center gap-2 text-start min-w-0"
                    >
                      <div className="grid size-6 place-items-center rounded bg-foreground text-background text-[10px] font-bold shrink-0">
                        {u.name.charAt(0)}
                      </div>
                      <div className="min-w-0 flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-medium truncate">
                          {u.name}
                          {u.isSelf && (
                            <span className="ms-1 text-[10px] text-muted-foreground">(شما)</span>
                          )}
                        </span>
                        <span dir="ltr" className="text-[11px] text-muted-foreground truncate tabular-nums">
                          {u.phone}
                        </span>
                      </div>
                    </button>

                    <div className="col-span-6 md:col-span-3 flex flex-wrap gap-2 text-[11px]">
                      {u.rolesArray.map((r) => (
                        <span key={r.id} className={ROLE_TEXT[r.name] ?? "text-foreground"}>
                          {r.label}
                        </span>
                      ))}
                      {u.rolesArray.length === 0 && (
                        <span className="text-muted-foreground">بدون نقش</span>
                      )}
                    </div>

                    <div className="col-span-6 md:col-span-3 flex items-center justify-center gap-2.5 text-[11px] text-muted-foreground tabular-nums">
                      <span className="flex items-center gap-1" title="ثبت‌نام‌ها">
                        <BookOpen className="size-3" />
                        {faNumber(u.registrationCount)}
                      </span>
                      <span className="flex items-center gap-1" title="مقالات">
                        <Newspaper className="size-3" />
                        {faNumber(u.postCount)}
                      </span>
                      <span className="flex items-center gap-1" title="فایل‌ها">
                        <FileText className="size-3" />
                        {faNumber(u.fileCount)}
                      </span>
                    </div>

                    <div className="col-span-12 md:col-span-2 flex items-center justify-end gap-2">
                      <span className="text-[11px] text-muted-foreground tabular-nums">
                        {faDate(u.createdAt)}
                      </span>
                      {busy === u.id && <Loader2 className="size-3 animate-spin text-muted-foreground" />}
                    </div>
                  </div>

                  {isExpanded && canUpdate && (
                    <div className="mt-1.5 pt-1.5 border-t border-border flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {roles.map((r) => {
                          const has = u.rolesArray.some((ur) => ur.id === r.id);
                          return (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() => toggleRole(u.id, r.id, has)}
                              className={`flex h-6 min-h-0 items-center gap-1 px-2 rounded border text-[11px] transition-colors ${
                                has
                                  ? "border-foreground bg-secondary font-medium"
                                  : "border-border hover:bg-secondary/40"
                              }`}
                            >
                              {r.label}
                            </button>
                          );
                        })}
                      </div>
                      {canDelete && !u.isSelf && (
                        <button
                          type="button"
                          onClick={() => deleteUser(u.id)}
                          className="flex h-6 min-h-0 items-center gap-1 text-[11px] text-destructive hover:bg-destructive/5 rounded px-2 transition-colors"
                        >
                          <Trash2 className="size-3" />
                          حذف کاربر
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
