"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Loader2, Plus } from "lucide-react";
import {
  CONTACT_METHOD_LABELS,
  OPS_PROJECT_STATUS_LABELS,
  PRODUCTION_CONTACT_METHODS,
  SALES_STAGE_LABELS,
  WORKFLOW_STATUS_LABELS,
  type ProductionContactMethod,
  type ProductionOpsProjectStatus,
  type ProductionSalesStage,
  type ProductionWorkflowStatus,
} from "@/lib/domain/production-support";
import { ProductionCrmNav } from "./production-crm-nav";

export type Company360Data = {
  id: string;
  name: string;
  companyDomain: string | null;
  country: string;
  website: string | null;
  industry: string | null;
  companySize: string | null;
  timezone: string | null;
  status: string;
  notes: string | null;
  contacts: Array<{
    id: string;
    fullName: string;
    businessEmail: string;
    phone: string | null;
    roleTitle: string | null;
    preferredContactMethod: string;
    isPrimary: boolean;
  }>;
  leads: Array<{
    id: string;
    contactName: string;
    businessEmail: string;
    salesStage: string;
    leadScore: number;
    ownerName: string | null;
    createdAt: string;
  }>;
  requests: Array<{
    id: string;
    referenceCode: string;
    serviceCategory: string;
    workflowStatus: string;
    createdAt: string;
  }>;
  projects: Array<{
    id: string;
    projectCode: string;
    title: string;
    status: string;
    budgetAmount: number;
    currency: string;
  }>;
  activities: Array<{
    id: string;
    kind: string;
    message: string;
    actorName: string | null;
    createdAt: string;
  }>;
};

export function CompanyDetailClient({
  lang,
  initialCompany,
  canManage,
}: {
  lang: "en" | "fa";
  initialCompany: Company360Data;
  canManage: boolean;
}) {
  const fa = lang === "fa";
  const router = useRouter();
  const BackArrow = fa ? ArrowRight : ArrowLeft;
  const [company, setCompany] = useState<Company360Data>(initialCompany);
  const [showContactForm, setShowContactForm] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [method, setMethod] = useState<ProductionContactMethod>("EMAIL");
  const [isPrimary, setIsPrimary] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAddContact() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/dashboard/production-support/contacts/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyId: company.id,
          fullName: fullName.trim(),
          businessEmail: email.trim(),
          phone: phone.trim() || null,
          roleTitle: roleTitle.trim() || null,
          preferredContactMethod: method,
          isPrimary,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        contact?: {
          id: string;
          fullName: string;
          businessEmail: string;
          phone: string | null;
          roleTitle: string | null;
          preferredContactMethod: string;
          isPrimary: boolean;
        };
      } | null;
      if (!res.ok || !data?.ok || !data.contact) {
        setError(data?.error || "Could not add contact.");
        return;
      }
      setCompany((prev) => ({
        ...prev,
        contacts: [
          data.contact!,
          ...prev.contacts.map((c) => (isPrimary ? { ...c, isPrimary: false } : c)),
        ],
      }));
      setFullName("");
      setEmail("");
      setPhone("");
      setRoleTitle("");
      setIsPrimary(false);
      setShowContactForm(false);
      router.refresh();
    } catch {
      setError("Network error.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <ProductionCrmNav lang={lang} />

      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-3">
        <div>
          <Link
            href="/dashboard/production-support/companies/"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-1"
          >
            <BackArrow className="size-3.5" />
            {fa ? "بازگشت به لیست شرکت‌ها" : "Back to Companies"}
          </Link>
          <h1 className="text-lg sm:text-xl font-medium tracking-[-0.02em]">
            {company.name}
          </h1>
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-1">
            <span>{company.country}</span>
            {company.companyDomain && (
              <span className="font-mono" dir="ltr">
                {company.companyDomain}
              </span>
            )}
            {company.industry && <span>{company.industry}</span>}
            {company.companySize && <span>{company.companySize}</span>}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <section className="rounded-lg border border-border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">
              {fa ? `مخاطبان (${company.contacts.length})` : `Contacts (${company.contacts.length})`}
            </h2>
            {canManage && (
              <button
                type="button"
                onClick={() => setShowContactForm((v) => !v)}
                className="inline-flex items-center gap-1 rounded bg-foreground px-2.5 py-1 text-[11px] font-medium text-background"
              >
                <Plus className="size-3" />
                {fa ? "مخاطب جدید" : "Add Contact"}
              </button>
            )}
          </div>

          {showContactForm && canManage && (
            <div className="rounded border border-border bg-muted/30 p-3 space-y-2.5 text-xs">
              {error && (
                <div className="rounded border border-destructive/40 bg-destructive/10 px-2.5 py-1.5 text-destructive">
                  {error}
                </div>
              )}
              <div className="grid sm:grid-cols-2 gap-2">
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={fa ? "نام کامل *" : "Full name *"}
                  className="rounded border border-border bg-background px-2.5 py-1.5"
                />
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com *"
                  className="rounded border border-border bg-background px-2.5 py-1.5"
                />
                <input
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  placeholder={fa ? "سمت" : "Role / Title"}
                  className="rounded border border-border bg-background px-2.5 py-1.5"
                />
                <input
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={fa ? "تلفن" : "Phone"}
                  className="rounded border border-border bg-background px-2.5 py-1.5"
                />
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value as ProductionContactMethod)}
                  className="rounded border border-border bg-background px-2.5 py-1.5"
                >
                  {PRODUCTION_CONTACT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {fa ? CONTACT_METHOD_LABELS[m].fa : CONTACT_METHOD_LABELS[m].en}
                    </option>
                  ))}
                </select>
                <label className="inline-flex items-center gap-1.5 px-1">
                  <input
                    type="checkbox"
                    checked={isPrimary}
                    onChange={(e) => setIsPrimary(e.target.checked)}
                  />
                  {fa ? "مخاطب اصلی" : "Primary contact"}
                </label>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowContactForm(false)}
                  className="rounded border border-border px-2.5 py-1"
                >
                  {fa ? "انصراف" : "Cancel"}
                </button>
                <button
                  type="button"
                  disabled={saving || fullName.trim().length < 2 || !email.includes("@")}
                  onClick={handleAddContact}
                  className="inline-flex items-center gap-1 rounded bg-foreground px-3 py-1 text-background disabled:opacity-50"
                >
                  {saving && <Loader2 className="size-3 animate-spin" />}
                  {fa ? "ذخیره" : "Save"}
                </button>
              </div>
            </div>
          )}

          {company.contacts.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              {fa ? "مخاطبی ثبت نشده است." : "No contacts linked yet."}
            </p>
          ) : (
            <ul className="divide-y divide-border text-xs">
              {company.contacts.map((ct) => (
                <li key={ct.id} className="py-2 flex items-start justify-between gap-2">
                  <div>
                    <div className="font-medium">
                      {ct.fullName}{" "}
                      {ct.isPrimary && (
                        <span className="ms-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] text-emerald-700">
                          {fa ? "اصلی" : "Primary"}
                        </span>
                      )}
                    </div>
                    <div className="text-muted-foreground font-mono text-[11px]" dir="ltr">
                      {ct.businessEmail}
                    </div>
                  </div>
                  <div className="text-end text-muted-foreground text-[11px]">
                    <div>{ct.roleTitle || "—"}</div>
                    {ct.phone && <div dir="ltr">{ct.phone}</div>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-lg border border-border bg-card p-4 space-y-3">
          <h2 className="text-sm font-semibold">
            {fa ? `پروژه‌های اجرایی (${company.projects.length})` : `Operational Projects (${company.projects.length})`}
          </h2>
          {company.projects.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              {fa ? "هنوز پروژه‌ای ایجاد نشده است." : "No operational projects yet."}
            </p>
          ) : (
            <ul className="divide-y divide-border text-xs">
              {company.projects.map((p) => {
                const meta = OPS_PROJECT_STATUS_LABELS[p.status as ProductionOpsProjectStatus];
                return (
                  <li key={p.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <Link
                        href={`/dashboard/production-support/projects/${p.id}/`}
                        className="font-medium hover:underline"
                      >
                        {p.title}
                      </Link>
                      <div className="font-mono text-[11px] text-muted-foreground" dir="ltr">
                        {p.projectCode}
                      </div>
                    </div>
                    <div className="text-end">
                      <span className={`inline-flex rounded border px-1.5 py-0.5 text-[10px] ${meta?.tone ?? ""}`}>
                        {meta ? (fa ? meta.fa : meta.en) : p.status}
                      </span>
                      <div className="text-[11px] tabular-nums text-muted-foreground mt-0.5" dir="ltr">
                        {p.budgetAmount.toLocaleString()} {p.currency}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-lg border border-border bg-card p-4 space-y-3">
          <h2 className="text-sm font-semibold">
            {fa ? `لیدها (${company.leads.length})` : `Leads (${company.leads.length})`}
          </h2>
          {company.leads.length === 0 ? (
            <p className="text-xs text-muted-foreground">{fa ? "لیدی ثبت نشده است." : "No leads linked."}</p>
          ) : (
            <ul className="divide-y divide-border text-xs">
              {company.leads.map((l) => {
                const meta = SALES_STAGE_LABELS[l.salesStage as ProductionSalesStage];
                return (
                  <li key={l.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <Link href={`/dashboard/production-support/leads/${l.id}/`} className="font-medium hover:underline">
                        {l.contactName}
                      </Link>
                      <div className="font-mono text-[11px] text-muted-foreground" dir="ltr">{l.businessEmail}</div>
                    </div>
                    <span className={`rounded border px-1.5 py-0.5 text-[10px] ${meta?.tone ?? ""}`}>
                      {meta ? (fa ? meta.fa : meta.en) : l.salesStage}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-lg border border-border bg-card p-4 space-y-3">
          <h2 className="text-sm font-semibold">
            {fa ? `درخواست‌ها (${company.requests.length})` : `Project Requests (${company.requests.length})`}
          </h2>
          {company.requests.length === 0 ? (
            <p className="text-xs text-muted-foreground">{fa ? "درخواستی ثبت نشده است." : "No requests linked."}</p>
          ) : (
            <ul className="divide-y divide-border text-xs">
              {company.requests.map((r) => {
                const meta = WORKFLOW_STATUS_LABELS[r.workflowStatus as ProductionWorkflowStatus];
                return (
                  <li key={r.id} className="py-2 flex items-center justify-between gap-2">
                    <Link href={`/dashboard/production-support/${r.id}/`} className="font-mono font-medium hover:underline" dir="ltr">
                      {r.referenceCode}
                    </Link>
                    <span className={`rounded border px-1.5 py-0.5 text-[10px] ${meta?.tone ?? ""}`}>
                      {meta ? (fa ? meta.fa : meta.en) : r.workflowStatus}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
