"use client";

import { useState, useMemo, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/components/language-provider";
import { leadStatusLabel, localeNumber } from "@/lib/format";
import { parseLeadDivision, type SectionDivision } from "@/lib/skin-shared";
import {
  Search,
  Phone,
  Mail,
  Trash2,
  UserPlus,
  Loader2,
  Inbox,
  Building2,
  GraduationCap,
} from "lucide-react";

type Lead = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  status: "NEW" | "CONTACTED" | "CONVERTED";
  note: string | null;
  createdAt: string;
};

const STATUS_TEXT: Record<string, string> = {
  NEW: "text-amber-700 dark:text-amber-400",
  CONTACTED: "text-sky-700 dark:text-sky-400",
  CONVERTED: "text-emerald-700 dark:text-emerald-400",
};

export function LeadsTable({
  initialLeads,
  initialDivision = "",
  canUpdate,
  canDelete,
}: {
  initialLeads: Lead[];
  initialDivision?: "" | SectionDivision;
  canUpdate: boolean;
  canDelete: boolean;
}) {
  const { toast } = useToast();
  const { lang } = useLang();
  const fa = lang === "fa";
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [busy, setBusy] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [divisionFilter, setDivisionFilter] = useState<"" | SectionDivision>(initialDivision);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    setDivisionFilter(initialDivision);
  }, [initialDivision]);

  const filtered = useMemo(() => {
    return leads.filter((l) => {
      if (statusFilter && l.status !== statusFilter) return false;
      if (divisionFilter && parseLeadDivision(l.message) !== divisionFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          l.name.toLowerCase().includes(q) ||
          l.phone.includes(q) ||
          l.message.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [leads, search, statusFilter, divisionFilter]);

  async function updateStatus(id: string, status: string) {
    setBusy(id);
    try {
      const res = await fetch(`/api/dashboard/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        toast({ title: fa ? "خطا" : "Error", description: data.error, variant: "destructive" });
        return;
      }
      setLeads((list) => list.map((l) => (l.id === id ? { ...l, status: status as Lead["status"] } : l)));
      toast({ title: fa ? "به‌روزرسانی شد" : "Updated" });
    } finally {
      setBusy(null);
    }
  }

  async function deleteLead(id: string) {
    if (!confirm(fa ? "این لید حذف شود؟" : "Delete this inquiry?")) return;
    setBusy(id);
    try {
      const res = await fetch(`/api/dashboard/leads/${id}`, { method: "DELETE" });
      if (!res.ok) {
        toast({
          title: fa ? "خطا" : "Error",
          description: fa ? "حذف نشد" : "Could not delete",
          variant: "destructive",
        });
        return;
      }
      setLeads((list) => list.filter((l) => l.id !== id));
      toast({ title: fa ? "حذف شد" : "Deleted" });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="relative w-48 sm:w-56">
            <Search className="size-3.5 absolute top-1/2 -translate-y-1/2 start-2.5 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={fa ? "نام، موبایل یا پیام..." : "Name, phone, or message..."}
              className="w-full bg-card border border-border rounded-md py-1 ps-8 pe-2.5 text-xs outline-none focus:border-foreground transition-colors h-7 min-h-0"
            />
          </div>
          <select
            value={divisionFilter}
            onChange={(e) => setDivisionFilter(e.target.value as "" | SectionDivision)}
            className="bg-card border border-border rounded-md px-2 py-1 text-xs outline-none focus:border-foreground h-7 min-h-0"
          >
            <option value="">{fa ? "همه بخش‌ها" : "All divisions"}</option>
            <option value="office">{fa ? "دفتر نیله" : "Neeleh Office"}</option>
            <option value="academy">{fa ? "آکادمی نیله" : "Neeleh Academy"}</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-card border border-border rounded-md px-2 py-1 text-xs outline-none focus:border-foreground h-7 min-h-0"
          >
            <option value="">{fa ? "همه وضعیت‌ها" : "All statuses"}</option>
            <option value="NEW">{fa ? "جدید" : "New"}</option>
            <option value="CONTACTED">{fa ? "تماس گرفته شد" : "Contacted"}</option>
            <option value="CONVERTED">{fa ? "تبدیل شده" : "Converted"}</option>
          </select>
        </div>

        <span className="text-[11px] text-muted-foreground tabular-nums">
          {fa
            ? `${localeNumber("fa", filtered.length)} از ${localeNumber("fa", leads.length)} درخواست`
            : `${filtered.length} of ${leads.length} inquiries`}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-6 text-center">
          <Inbox className="size-5 mx-auto text-muted-foreground mb-1.5" />
          <p className="text-xs text-muted-foreground">
            {leads.length === 0
              ? fa ? "هنوز درخواستی ثبت نشده است." : "No inquiries yet."
              : fa ? "موردی یافت نشد." : "No matching inquiries found."}
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <ul className="divide-y divide-border">
            {filtered.map((l) => {
              const isExpanded = expanded === l.id;
              const division = parseLeadDivision(l.message);
              const isOffice = division === "office";
              return (
                <li key={l.id} className="px-3 py-2">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setExpanded(isExpanded ? null : l.id)}
                      className="flex items-start gap-2 text-start flex-1 min-w-0"
                    >
                      <span
                        className={`mt-0.5 grid size-6 place-items-center rounded shrink-0 ${
                          isOffice
                            ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                            : "bg-secondary text-foreground"
                        }`}
                      >
                        {isOffice ? <Building2 className="size-3" /> : <GraduationCap className="size-3" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap text-xs">
                          <span className="font-medium">{l.name}</span>
                          <span dir="ltr" className="text-[11px] text-muted-foreground tabular-nums">
                            {l.phone}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {isOffice ? (fa ? "دفتر" : "Office") : (fa ? "آکادمی" : "Academy")}
                          </span>
                          <span className={`text-[11px] font-medium ${STATUS_TEXT[l.status]}`}>
                            {leadStatusLabel(lang, l.status)}
                          </span>
                          <span className="text-[10px] text-muted-foreground tabular-nums">
                            {new Intl.DateTimeFormat(fa ? "fa-IR-u-ca-persian" : "en-US", {
                              month: "short",
                              day: "numeric",
                              timeZone: "Asia/Tehran",
                            }).format(new Date(l.createdAt))}
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                          {l.message || "—"}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      {busy === l.id && <Loader2 className="size-3.5 animate-spin text-muted-foreground" />}
                      {canUpdate && l.status !== "CONTACTED" && l.status !== "CONVERTED" && (
                        <button
                          type="button"
                          onClick={() => updateStatus(l.id, "CONTACTED")}
                          className="flex h-6 min-h-0 items-center gap-1 rounded border border-border px-2 text-[11px] hover:bg-secondary whitespace-nowrap"
                        >
                          <Phone className="size-3" />
                          {fa ? "تماس گرفتم" : "Mark contacted"}
                        </button>
                      )}
                      {canUpdate && l.status !== "CONVERTED" && (
                        <button
                          type="button"
                          onClick={() => updateStatus(l.id, "CONVERTED")}
                          className="flex h-6 min-h-0 items-center gap-1 rounded border border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40 px-2 text-[11px] text-emerald-800 dark:text-emerald-200 hover:opacity-90 whitespace-nowrap"
                        >
                          <UserPlus className="size-3" />
                          {isOffice
                            ? fa ? "تبدیل به پروژه" : "Convert to project"
                            : fa ? "تبدیل به هنرجو" : "Convert to student"}
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => deleteLead(l.id)}
                          aria-label={fa ? "حذف" : "Delete"}
                          className="flex h-6 min-h-0 items-center gap-1 rounded border border-border px-2 text-[11px] text-destructive hover:bg-destructive/5"
                        >
                          <Trash2 className="size-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-2 pt-2 border-t border-border grid sm:grid-cols-2 gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-3">
                        <a href={`tel:${l.phone}`} dir="ltr" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground">
                          <Phone className="size-3" />
                          {l.phone}
                        </a>
                        {l.email && (
                          <a href={`mailto:${l.email}`} dir="ltr" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground">
                            <Mail className="size-3" />
                            {l.email}
                          </a>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed whitespace-pre-line">{l.message || "—"}</p>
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
