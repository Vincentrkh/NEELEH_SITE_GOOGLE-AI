"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  ClipboardList,
  Kanban,
  Search,
  Users,
  X,
} from "lucide-react";
import {
  CONTACT_METHOD_LABELS,
  LEAD_STATUS_LABELS,
  PRODUCTION_CONTACT_METHODS,
  PRODUCTION_LEAD_STATUSES,
  PRODUCTION_SERVICE_CATEGORIES,
  PRODUCTION_WORKFLOW_STATUSES,
  SERVICE_CATEGORY_LABELS,
  WORKFLOW_STATUS_LABELS,
  type ProductionContactMethod,
  type ProductionLeadStatus,
  type ProductionServiceCategory,
  type ProductionWorkflowStatus,
} from "@/lib/domain/production-support";

export type CrmRequestRow = {
  id: string;
  referenceCode: string;
  serviceCategory: string;
  softwareAndVersion: string;
  projectCountry: string;
  projectStatus: string;
  expectedDeadline: string | null;
  estimatedWorkScope: string;
  workflowStatus: string;
  locale: string;
  createdAt: string;
  lead: {
    id: string;
    contactName: string;
    companyName: string;
    businessEmail: string;
    companyCountry: string;
    preferredContactMethod: string;
    source: string;
    status: string;
  };
  assignedTo: { id: string; name: string; nameEn: string | null } | null;
  proposalCount: number;
  activityCount: number;
};

export type CrmLeadRow = {
  id: string;
  contactName: string;
  companyName: string;
  businessEmail: string;
  companyCountry: string;
  preferredContactMethod: string;
  source: string;
  locale: string;
  status: string;
  notes: string | null;
  createdAt: string;
  requestCount: number;
  latestRequestId: string | null;
  latestReferenceCode: string | null;
};

export function ProductionCrmOverview({
  lang,
  initialRequests,
  initialLeads,
  canManage,
}: {
  lang: "en" | "fa";
  initialRequests: CrmRequestRow[];
  initialLeads: CrmLeadRow[];
  canManage: boolean;
}) {
  const fa = lang === "fa";
  const router = useRouter();
  const [tab, setTab] = useState<"requests" | "leads" | "workflow">("requests");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [serviceFilter, setServiceFilter] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [leads, setLeads] = useState<CrmLeadRow[]>(initialLeads);
  const [editingLead, setEditingLead] = useState<CrmLeadRow | null>(null);
  const [leadStatus, setLeadStatus] = useState<ProductionLeadStatus>("NEW");
  const [leadMethod, setLeadMethod] = useState<ProductionContactMethod>("EMAIL");
  const [leadNotes, setLeadNotes] = useState("");
  const [savingLead, setSavingLead] = useState(false);
  const [leadError, setLeadError] = useState<string | null>(null);

  const countries = useMemo(() => {
    const set = new Set<string>();
    for (const r of initialRequests) {
      if (r.projectCountry) set.add(r.projectCountry);
      if (r.lead.companyCountry) set.add(r.lead.companyCountry);
    }
    for (const l of leads) {
      if (l.companyCountry) set.add(l.companyCountry);
    }
    return Array.from(set).sort();
  }, [initialRequests, leads]);

  const filteredRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialRequests.filter((r) => {
      if (statusFilter && r.workflowStatus !== statusFilter) return false;
      if (serviceFilter && r.serviceCategory !== serviceFilter) return false;
      if (
        countryFilter &&
        r.projectCountry !== countryFilter &&
        r.lead.companyCountry !== countryFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        r.referenceCode.toLowerCase().includes(q) ||
        r.lead.companyName.toLowerCase().includes(q) ||
        r.lead.contactName.toLowerCase().includes(q) ||
        r.lead.businessEmail.toLowerCase().includes(q) ||
        r.softwareAndVersion.toLowerCase().includes(q)
      );
    });
  }, [initialRequests, search, statusFilter, serviceFilter, countryFilter]);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter && l.status !== statusFilter) return false;
      if (countryFilter && l.companyCountry !== countryFilter) return false;
      if (!q) return true;
      return (
        l.companyName.toLowerCase().includes(q) ||
        l.contactName.toLowerCase().includes(q) ||
        l.businessEmail.toLowerCase().includes(q) ||
        l.companyCountry.toLowerCase().includes(q) ||
        l.source.toLowerCase().includes(q)
      );
    });
  }, [leads, search, statusFilter, countryFilter]);

  function openLeadEditor(lead: CrmLeadRow) {
    setEditingLead(lead);
    setLeadStatus((lead.status as ProductionLeadStatus) || "NEW");
    setLeadMethod((lead.preferredContactMethod as ProductionContactMethod) || "EMAIL");
    setLeadNotes(lead.notes ?? "");
    setLeadError(null);
  }

  async function saveLeadChanges() {
    if (!editingLead) return;
    setSavingLead(true);
    setLeadError(null);
    try {
      const res = await fetch(`/api/dashboard/production-support/leads/${editingLead.id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: leadStatus,
          preferredContactMethod: leadMethod,
          notes: leadNotes,
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !data?.ok) {
        setLeadError(data?.error || "Failed to update lead.");
        return;
      }
      setLeads((prev) =>
        prev.map((l) =>
          l.id === editingLead.id
            ? { ...l, status: leadStatus, preferredContactMethod: leadMethod, notes: leadNotes }
            : l,
        ),
      );
      setEditingLead(null);
      router.refresh();
    } catch {
      setLeadError("Network error while saving lead.");
    } finally {
      setSavingLead(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTab("requests");
              setStatusFilter("");
            }}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === "requests"
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            <ClipboardList className="size-3.5" />
            {fa ? "درخواست‌های پروژه" : "Project Requests"} ({initialRequests.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("leads");
              setStatusFilter("");
              setServiceFilter("");
            }}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === "leads"
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            <Users className="size-3.5" />
            {fa ? "لیدها و شرکت‌ها" : "Leads"} ({leads.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("workflow");
              setStatusFilter("");
            }}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === "workflow"
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            <Kanban className="size-3.5" />
            {fa ? "نمای پایپ‌لاین" : "Workflow Board"}
          </button>
        </div>

        <Link
          href={fa ? "/fa/office/production-support/" : "/en/office/production-support/"}
          className="text-xs font-medium text-muted-foreground hover:text-foreground underline underline-offset-4"
        >
          {fa ? "مشاهده صفحه عمومی" : "View public page"}
        </Link>
      </div>

      {/* Filters */}
      {tab !== "workflow" && (
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="size-3.5 text-muted-foreground absolute top-1/2 -translate-y-1/2 start-2.5" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                fa ? "جستجو نام، شرکت، ایمیل یا کد..." : "Search code, company, contact, email..."
              }
              className="w-full rounded-md border border-border bg-card ps-8 pe-3 py-1.5 text-xs focus:outline-none focus:border-foreground"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-border bg-card px-2.5 py-1.5 text-xs"
          >
            <option value="">{fa ? "همه وضعیت‌ها" : "All statuses"}</option>
            {tab === "requests"
              ? PRODUCTION_WORKFLOW_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {fa ? WORKFLOW_STATUS_LABELS[st].fa : WORKFLOW_STATUS_LABELS[st].en}
                  </option>
                ))
              : PRODUCTION_LEAD_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {fa ? LEAD_STATUS_LABELS[st].fa : LEAD_STATUS_LABELS[st].en}
                  </option>
                ))}
          </select>

          {tab === "requests" && (
            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="rounded-md border border-border bg-card px-2.5 py-1.5 text-xs"
            >
              <option value="">{fa ? "همه خدمات" : "All services"}</option>
              {PRODUCTION_SERVICE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {fa ? SERVICE_CATEGORY_LABELS[cat].fa : SERVICE_CATEGORY_LABELS[cat].en}
                </option>
              ))}
            </select>
          )}

          {countries.length > 0 && (
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="rounded-md border border-border bg-card px-2.5 py-1.5 text-xs"
            >
              <option value="">{fa ? "همه کشورها" : "All countries"}</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* Requests Table */}
      {tab === "requests" && (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full text-xs">
            <thead className="border-b border-border bg-muted/40 text-muted-foreground">
              <tr>
                <th className="px-3 py-2.5 text-start font-medium">{fa ? "کد" : "Ref"}</th>
                <th className="px-3 py-2.5 text-start font-medium">{fa ? "شرکت / مخاطب" : "Studio / Contact"}</th>
                <th className="px-3 py-2.5 text-start font-medium">{fa ? "خدمت" : "Service"}</th>
                <th className="px-3 py-2.5 text-start font-medium">{fa ? "ددلاین" : "Deadline"}</th>
                <th className="px-3 py-2.5 text-start font-medium">{fa ? "وضعیت" : "Workflow Status"}</th>
                <th className="px-3 py-2.5 text-start font-medium">{fa ? "مسئول" : "Assignee"}</th>
                <th className="px-3 py-2.5 text-start font-medium">{fa ? "پروپوزال" : "Proposals"}</th>
                <th className="px-3 py-2.5 text-end font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">
                    {fa ? "درخواستی مطابق فیلترها پیدا نشد." : "No production requests match your filters."}
                  </td>
                </tr>
              ) : (
                filteredRequests.map((r) => {
                  const statusMeta =
                    WORKFLOW_STATUS_LABELS[r.workflowStatus as ProductionWorkflowStatus];
                  const serviceMeta =
                    SERVICE_CATEGORY_LABELS[r.serviceCategory as ProductionServiceCategory];
                  return (
                    <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-3 py-2.5 font-mono text-[11px] font-medium whitespace-nowrap" dir="ltr">
                        {r.referenceCode}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="font-medium text-foreground">{r.lead.companyName}</div>
                        <div className="text-[11px] text-muted-foreground">
                          {r.lead.contactName} · {r.lead.companyCountry}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {serviceMeta ? (fa ? serviceMeta.fa : serviceMeta.en) : r.serviceCategory}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap tabular-nums" dir="ltr">
                        {r.expectedDeadline
                          ? new Date(r.expectedDeadline).toISOString().slice(0, 10)
                          : "—"}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium ${
                            statusMeta?.tone ?? "border-border text-foreground"
                          }`}
                        >
                          {statusMeta ? (fa ? statusMeta.fa : statusMeta.en) : r.workflowStatus}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-muted-foreground whitespace-nowrap">
                        {r.assignedTo ? (fa ? r.assignedTo.name : r.assignedTo.nameEn || r.assignedTo.name) : "—"}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums text-muted-foreground">
                        {r.proposalCount}
                      </td>
                      <td className="px-3 py-2.5 text-end whitespace-nowrap">
                        <Link
                          href={`/dashboard/production-support/${r.id}/`}
                          className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-[11px] font-medium hover:bg-foreground hover:text-background transition-colors"
                        >
                          {fa ? "باز کردن" : "Open"}
                          <ArrowRight className="size-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Leads Table */}
      {tab === "leads" && (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full text-xs">
            <thead className="border-b border-border bg-muted/40 text-muted-foreground">
              <tr>
                <th className="px-3 py-2.5 text-start font-medium">{fa ? "شرکت" : "Company"}</th>
                <th className="px-3 py-2.5 text-start font-medium">{fa ? "مخاطب / ایمیل" : "Contact / Email"}</th>
                <th className="px-3 py-2.5 text-start font-medium">{fa ? "کشور" : "Country"}</th>
                <th className="px-3 py-2.5 text-start font-medium">{fa ? "روش تماس" : "Preferred"}</th>
                <th className="px-3 py-2.5 text-start font-medium">{fa ? "منبع" : "Source"}</th>
                <th className="px-3 py-2.5 text-start font-medium">{fa ? "وضعیت" : "Status"}</th>
                <th className="px-3 py-2.5 text-start font-medium">{fa ? "درخواست‌ها" : "Requests"}</th>
                <th className="px-3 py-2.5 text-end font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">
                    {fa ? "لیدی پیدا نشد." : "No production leads found."}
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => {
                  const statusMeta = LEAD_STATUS_LABELS[lead.status as ProductionLeadStatus];
                  const methodMeta =
                    CONTACT_METHOD_LABELS[lead.preferredContactMethod as ProductionContactMethod];
                  return (
                    <tr key={lead.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-3 py-2.5 font-medium text-foreground">
                        <div className="flex items-center gap-1.5">
                          <Building2 className="size-3.5 text-muted-foreground shrink-0" />
                          {lead.companyName}
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <div>{lead.contactName}</div>
                        <div className="text-[11px] text-muted-foreground font-mono" dir="ltr">
                          {lead.businessEmail}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">{lead.companyCountry}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-muted-foreground">
                        {methodMeta ? (fa ? methodMeta.fa : methodMeta.en) : lead.preferredContactMethod}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap font-mono text-[11px] text-muted-foreground" dir="ltr">
                        {lead.source}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <span className="inline-flex rounded border border-border px-2 py-0.5 text-[11px] font-medium">
                          {statusMeta ? (fa ? statusMeta.fa : statusMeta.en) : lead.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {lead.latestRequestId ? (
                          <Link
                            href={`/dashboard/production-support/${lead.latestRequestId}/`}
                            className="font-mono text-[11px] underline underline-offset-2 hover:text-foreground"
                            dir="ltr"
                          >
                            {lead.latestReferenceCode} ({lead.requestCount})
                          </Link>
                        ) : (
                          lead.requestCount
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-end whitespace-nowrap">
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => openLeadEditor(lead)}
                            className="rounded border border-border px-2.5 py-1 text-[11px] font-medium hover:bg-muted transition-colors"
                          >
                            {fa ? "ویرایش" : "Edit"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 11-Stage Workflow Board */}
      {tab === "workflow" && (
        <div className="overflow-x-auto pb-2">
          <div className="flex gap-3 min-w-max">
            {PRODUCTION_WORKFLOW_STATUSES.map((stage) => {
              const items = initialRequests.filter((r) => r.workflowStatus === stage);
              const meta = WORKFLOW_STATUS_LABELS[stage];
              return (
                <div
                  key={stage}
                  className="w-[240px] shrink-0 rounded-lg border border-border bg-muted/20 p-2.5 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2 px-1 pb-1.5 border-b border-border">
                    <span className="text-[11px] font-semibold truncate">
                      {fa ? meta.fa : meta.en}
                    </span>
                    <span className="text-[11px] font-mono text-muted-foreground tabular-nums">
                      {items.length}
                    </span>
                  </div>
                  <div className="space-y-2 max-h-[520px] overflow-y-auto">
                    {items.length === 0 ? (
                      <div className="py-4 text-center text-[11px] text-muted-foreground">
                        {fa ? "خالی" : "Empty"}
                      </div>
                    ) : (
                      items.map((r) => (
                        <Link
                          key={r.id}
                          href={`/dashboard/production-support/${r.id}/`}
                          className="block rounded-md border border-border bg-card p-2.5 hover:border-foreground transition-colors"
                        >
                          <div className="text-[10px] font-mono text-muted-foreground" dir="ltr">
                            {r.referenceCode}
                          </div>
                          <div className="mt-0.5 text-xs font-medium text-foreground truncate">
                            {r.lead.companyName}
                          </div>
                          <div className="mt-1 text-[11px] text-muted-foreground truncate">
                            {r.softwareAndVersion}
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Lead Edit Modal */}
      {editingLead && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Edit Lead"
        >
          <div className="w-full max-w-md rounded-lg border border-border bg-card p-5 space-y-4 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                {editingLead.companyName} — {editingLead.contactName}
              </h3>
              <button
                type="button"
                onClick={() => setEditingLead(null)}
                className="text-muted-foreground hover:text-foreground"
                aria-label="Close"
              >
                <X className="size-4" />
              </button>
            </div>

            {leadError && (
              <div className="rounded border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {leadError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">
                  {fa ? "وضعیت لید" : "Lead Status"}
                </label>
                <select
                  value={leadStatus}
                  onChange={(e) => setLeadStatus(e.target.value as ProductionLeadStatus)}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                >
                  {PRODUCTION_LEAD_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {fa ? LEAD_STATUS_LABELS[st].fa : LEAD_STATUS_LABELS[st].en}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  {fa ? "روش تماس ترجیحی" : "Preferred Contact Method"}
                </label>
                <select
                  value={leadMethod}
                  onChange={(e) => setLeadMethod(e.target.value as ProductionContactMethod)}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                >
                  {PRODUCTION_CONTACT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {fa ? CONTACT_METHOD_LABELS[m].fa : CONTACT_METHOD_LABELS[m].en}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  {fa ? "یادداشت داخلی" : "Internal Notes"}
                </label>
                <textarea
                  rows={4}
                  value={leadNotes}
                  onChange={(e) => setLeadNotes(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingLead(null)}
                className="rounded-md border border-border px-3 py-1.5 text-xs"
              >
                {fa ? "انصراف" : "Cancel"}
              </button>
              <button
                type="button"
                disabled={savingLead}
                onClick={saveLeadChanges}
                className="rounded-md bg-foreground px-3.5 py-1.5 text-xs font-medium text-background disabled:opacity-60"
              >
                {savingLead ? (fa ? "در حال ذخیره..." : "Saving...") : fa ? "ذخیره" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
