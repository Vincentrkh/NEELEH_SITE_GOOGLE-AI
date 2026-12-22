"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Loader2, Plus, Search } from "lucide-react";
import {
  COMPANY_STATUS_LABELS,
  PRODUCTION_COMPANY_STATUSES,
  type ProductionCompanyStatus,
} from "@/lib/domain/production-support";

export type CompanyListRow = {
  id: string;
  name: string;
  companyDomain: string | null;
  country: string;
  industry: string | null;
  companySize: string | null;
  status: string;
  createdAt: string;
  contactsCount: number;
  leadsCount: number;
  requestsCount: number;
  projectsCount: number;
};

export function CompaniesManager({
  lang,
  initialCompanies,
  canManage,
}: {
  lang: "en" | "fa";
  initialCompanies: CompanyListRow[];
  canManage: boolean;
}) {
  const fa = lang === "fa";
  const router = useRouter();
  const [companies, setCompanies] = useState<CompanyListRow[]>(initialCompanies);
  const [q, setQ] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [website, setWebsite] = useState("");
  const [industry, setIndustry] = useState("");
  const [companySize, setCompanySize] = useState("");
  const [timezone, setTimezone] = useState("");
  const [status, setStatus] = useState<ProductionCompanyStatus>("ACTIVE");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  const filtered = companies.filter((c) => {
    const s = q.trim().toLowerCase();
    if (!s) return true;
    return (
      c.name.toLowerCase().includes(s) ||
      (c.companyDomain ?? "").toLowerCase().includes(s) ||
      c.country.toLowerCase().includes(s) ||
      (c.industry ?? "").toLowerCase().includes(s)
    );
  });

  async function handleCreate() {
    setSaving(true);
    setError(null);
    setWarning(null);
    try {
      const res = await fetch("/api/dashboard/production-support/companies/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          country: country.trim(),
          website: website.trim() || null,
          industry: industry.trim() || null,
          companySize: companySize.trim() || null,
          timezone: timezone.trim() || null,
          status,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        warning?: string | null;
        company?: {
          id: string;
          name: string;
          companyDomain: string | null;
          country: string;
          industry: string | null;
          companySize: string | null;
          status: string;
          createdAt: string;
        };
      } | null;
      if (!res.ok || !data?.ok || !data.company) {
        setError(data?.error || "Could not create company.");
        return;
      }
      setCompanies((prev) => [
        {
          id: data.company!.id,
          name: data.company!.name,
          companyDomain: data.company!.companyDomain,
          country: data.company!.country,
          industry: data.company!.industry,
          companySize: data.company!.companySize,
          status: data.company!.status,
          createdAt: data.company!.createdAt,
          contactsCount: 0,
          leadsCount: 0,
          requestsCount: 0,
          projectsCount: 0,
        },
        ...prev,
      ]);
      setWarning(data.warning ?? null);
      setName("");
      setCountry("");
      setWebsite("");
      setIndustry("");
      setCompanySize("");
      setTimezone("");
      setShowForm(false);
      router.refresh();
    } catch {
      setError("Network error while creating company.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="size-3.5 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={fa ? "جستجو نام، دامنه یا کشور..." : "Search name, domain, country..."}
            className="w-full rounded-md border border-border bg-card ps-8 pe-3 py-1.5 text-xs"
          />
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3.5 py-1.5 text-xs font-medium text-background hover:opacity-90"
          >
            <Plus className="size-3.5" />
            {fa ? "افزودن شرکت" : "New Company"}
          </button>
        )}
      </div>

      {warning && (
        <div className="rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
          {warning}
        </div>
      )}

      {showForm && canManage && (
        <div className="rounded-lg border border-border bg-card p-4 space-y-3">
          <div className="text-xs font-semibold flex items-center gap-1.5">
            <Building2 className="size-3.5 text-muted-foreground" />
            {fa ? "ثبت شرکت / استودیو جدید" : "Create B2B Company / Studio"}
          </div>
          {error && (
            <div className="rounded border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </div>
          )}
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={fa ? "نام شرکت *" : "Company name *"}
              className="rounded border border-border bg-background px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder={fa ? "کشور *" : "Country *"}
              className="rounded border border-border bg-background px-2.5 py-1.5 text-xs"
            />
            <input
              type="url"
              dir="ltr"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://studio.example"
              className="rounded border border-border bg-background px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder={fa ? "حوزه فعالیت (معماری، BIM...)" : "Industry"}
              className="rounded border border-border bg-background px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              value={companySize}
              onChange={(e) => setCompanySize(e.target.value)}
              placeholder={fa ? "اندازه تیم (مثلاً 10-50)" : "Company size (e.g. 10-50)"}
              className="rounded border border-border bg-background px-2.5 py-1.5 text-xs"
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ProductionCompanyStatus)}
              className="rounded border border-border bg-background px-2.5 py-1.5 text-xs"
            >
              {PRODUCTION_COMPANY_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {fa ? COMPANY_STATUS_LABELS[st].fa : COMPANY_STATUS_LABELS[st].en}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded border border-border px-3 py-1.5 text-xs"
            >
              {fa ? "انصراف" : "Cancel"}
            </button>
            <button
              type="button"
              disabled={saving || name.trim().length < 2 || country.trim().length < 2}
              onClick={handleCreate}
              className="inline-flex items-center gap-1 rounded bg-foreground px-3.5 py-1.5 text-xs font-medium text-background disabled:opacity-50"
            >
              {saving && <Loader2 className="size-3.5 animate-spin" />}
              {fa ? "ذخیره شرکت" : "Save Company"}
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-xs">
          <thead className="border-b border-border bg-muted/40 text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5 text-start font-medium">{fa ? "شرکت" : "Company"}</th>
              <th className="px-3 py-2.5 text-start font-medium">{fa ? "دامنه" : "Domain"}</th>
              <th className="px-3 py-2.5 text-start font-medium">{fa ? "کشور" : "Country"}</th>
              <th className="px-3 py-2.5 text-start font-medium">{fa ? "وضعیت" : "Status"}</th>
              <th className="px-3 py-2.5 text-center font-medium">{fa ? "مخاطب" : "Contacts"}</th>
              <th className="px-3 py-2.5 text-center font-medium">{fa ? "لید" : "Leads"}</th>
              <th className="px-3 py-2.5 text-center font-medium">{fa ? "درخواست" : "Requests"}</th>
              <th className="px-3 py-2.5 text-center font-medium">{fa ? "پروژه" : "Projects"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-3 py-8 text-center text-muted-foreground">
                  {fa ? "هیچ شرکتی ثبت نشده است." : "No companies found."}
                </td>
              </tr>
            ) : (
              filtered.map((c) => {
                const stMeta = COMPANY_STATUS_LABELS[c.status as ProductionCompanyStatus];
                return (
                  <tr key={c.id} className="hover:bg-muted/20">
                    <td className="px-3 py-2.5 font-medium">
                      <Link
                        href={`/dashboard/production-support/companies/${c.id}/`}
                        className="hover:underline"
                      >
                        {c.name}
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-muted-foreground" dir="ltr">
                      {c.companyDomain || "—"}
                    </td>
                    <td className="px-3 py-2.5">{c.country}</td>
                    <td className="px-3 py-2.5">
                      <span className="rounded border border-border px-1.5 py-0.5 text-[10px] font-medium">
                        {stMeta ? (fa ? stMeta.fa : stMeta.en) : c.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-center tabular-nums">{c.contactsCount}</td>
                    <td className="px-3 py-2.5 text-center tabular-nums">{c.leadsCount}</td>
                    <td className="px-3 py-2.5 text-center tabular-nums">{c.requestsCount}</td>
                    <td className="px-3 py-2.5 text-center tabular-nums">{c.projectsCount}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
