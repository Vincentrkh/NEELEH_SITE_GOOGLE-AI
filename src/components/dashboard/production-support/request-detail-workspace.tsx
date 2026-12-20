"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  Loader2,
  MessageSquarePlus,
  Plus,
  Trash2,
} from "lucide-react";
import {
  ACTIVITY_KIND_LABELS,
  BUDGET_RANGE_LABELS,
  CONTACT_METHOD_LABELS,
  PRODUCTION_ALLOWED_TRANSITIONS,
  PRODUCTION_CURRENCIES,
  PRODUCTION_PROPOSAL_STATUSES,
  PROJECT_STATUS_LABELS,
  PROPOSAL_STATUS_LABELS,
  SERVICE_CATEGORY_LABELS,
  WORKFLOW_STATUS_LABELS,
  type ProductionActivityKind,
  type ProductionBudgetRange,
  type ProductionContactMethod,
  type ProductionCurrency,
  type ProductionProjectStatus,
  type ProductionProposalStatus,
  type ProductionServiceCategory,
  type ProductionWorkflowStatus,
} from "@/lib/domain/production-support";

export type DetailStaffUser = {
  id: string;
  name: string;
  nameEn: string | null;
};

export type DetailProposal = {
  id: string;
  proposalNumber: string;
  version: number;
  estimatedHours: number;
  proposedPrice: number;
  currency: string;
  scope: string;
  deliverables: string;
  deadline: string | null;
  status: string;
  sentAt: string | null;
  respondedAt: string | null;
  createdAt: string;
  createdBy: DetailStaffUser | null;
};

export type DetailActivity = {
  id: string;
  kind: string;
  message: string;
  fromStatus: string | null;
  toStatus: string | null;
  createdAt: string;
  actor: DetailStaffUser | null;
};

export type DetailRequest = {
  id: string;
  referenceCode: string;
  serviceCategory: string;
  softwareAndVersion: string;
  projectCountry: string;
  projectStatus: string;
  expectedDeadline: string | null;
  estimatedWorkScope: string;
  budgetRange: string | null;
  preferredTimezone: string | null;
  projectDescription: string;
  technicalRequirements: string | null;
  workflowStatus: string;
  assignedToId: string | null;
  locale: string;
  consentProcessingAt: string;
  authorizedConfirmedAt: string;
  createdAt: string;
  updatedAt: string;
  lead: {
    id: string;
    contactName: string;
    companyName: string;
    businessEmail: string;
    companyWebsite: string | null;
    companyCountry: string;
    preferredContactMethod: string;
    source: string;
    status: string;
    notes: string | null;
  };
  assignedTo: DetailStaffUser | null;
  proposals: DetailProposal[];
  activities: DetailActivity[];
};

export function RequestDetailWorkspace({
  lang,
  initialRequest,
  staff,
  canManage,
  canManageProposals,
}: {
  lang: "en" | "fa";
  initialRequest: DetailRequest;
  staff: DetailStaffUser[];
  canManage: boolean;
  canManageProposals: boolean;
}) {
  const fa = lang === "fa";
  const router = useRouter();
  const BackArrow = fa ? ArrowRight : ArrowLeft;

  const [reqData, setReqData] = useState<DetailRequest>(initialRequest);
  const [nextStatus, setNextStatus] = useState<string>(initialRequest.workflowStatus);
  const [assigneeId, setAssigneeId] = useState<string>(initialRequest.assignedToId ?? "");
  const [techReq, setTechReq] = useState<string>(initialRequest.technicalRequirements ?? "");
  const [scopeText, setScopeText] = useState<string>(initialRequest.estimatedWorkScope);
  const [deadlineText, setDeadlineText] = useState<string>(
    initialRequest.expectedDeadline ? initialRequest.expectedDeadline.slice(0, 10) : "",
  );
  const [statusNote, setStatusNote] = useState("");
  const [savingRequest, setSavingRequest] = useState(false);
  const [requestMsg, setRequestMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [noteMessage, setNoteMessage] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const [showProposalForm, setShowProposalForm] = useState(false);
  const [editingProposalId, setEditingProposalId] = useState<string | null>(null);
  const [propHours, setPropHours] = useState("40");
  const [propPrice, setPropPrice] = useState("0");
  const [propCurrency, setPropCurrency] = useState<ProductionCurrency>("USD");
  const [propScope, setPropScope] = useState("");
  const [propDeliverables, setPropDeliverables] = useState("");
  const [propDeadline, setPropDeadline] = useState("");
  const [propStatus, setPropStatus] = useState<ProductionProposalStatus>("DRAFT");
  const [savingProposal, setSavingProposal] = useState(false);
  const [proposalError, setProposalError] = useState<string | null>(null);

  const currentStatus = reqData.workflowStatus as ProductionWorkflowStatus;
  const allowedNext = Array.from(
    new Set([currentStatus, ...(PRODUCTION_ALLOWED_TRANSITIONS[currentStatus] ?? [])]),
  );

  async function refreshDetail() {
    const res = await fetch(`/api/dashboard/production-support/requests/${reqData.id}/`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = (await res.json()) as { ok?: boolean; request?: DetailRequest };
      if (data.ok && data.request) {
        setReqData(data.request);
        setNextStatus(data.request.workflowStatus);
        setAssigneeId(data.request.assignedToId ?? "");
        setTechReq(data.request.technicalRequirements ?? "");
        setScopeText(data.request.estimatedWorkScope);
        setDeadlineText(
          data.request.expectedDeadline ? data.request.expectedDeadline.slice(0, 10) : "",
        );
      }
    }
    router.refresh();
  }

  async function handleSaveRequest() {
    setSavingRequest(true);
    setRequestMsg(null);
    try {
      const res = await fetch(`/api/dashboard/production-support/requests/${reqData.id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workflowStatus: nextStatus,
          assignedToId: assigneeId || null,
          technicalRequirements: techReq,
          estimatedWorkScope: scopeText,
          expectedDeadline: deadlineText || null,
          note: statusNote.trim() || undefined,
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !data?.ok) {
        setRequestMsg({ type: "err", text: data?.error || "Could not save request updates." });
        return;
      }
      setStatusNote("");
      setRequestMsg({ type: "ok", text: fa ? "تغییرات ذخیره شد." : "Changes saved." });
      await refreshDetail();
    } catch {
      setRequestMsg({ type: "err", text: "Network error." });
    } finally {
      setSavingRequest(false);
    }
  }

  async function handleAddNote() {
    if (noteMessage.trim().length < 2) return;
    setSavingNote(true);
    try {
      const res = await fetch(`/api/dashboard/production-support/requests/${reqData.id}/notes/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: noteMessage.trim() }),
      });
      if (res.ok) {
        setNoteMessage("");
        await refreshDetail();
      }
    } finally {
      setSavingNote(false);
    }
  }

  function openNewProposal() {
    setEditingProposalId(null);
    setPropHours("40");
    setPropPrice("0");
    setPropCurrency("USD");
    setPropScope(reqData.estimatedWorkScope);
    setPropDeliverables("");
    setPropDeadline(reqData.expectedDeadline ? reqData.expectedDeadline.slice(0, 10) : "");
    setPropStatus("DRAFT");
    setProposalError(null);
    setShowProposalForm(true);
  }

  function openEditProposal(p: DetailProposal) {
    setEditingProposalId(p.id);
    setPropHours(String(p.estimatedHours));
    setPropPrice(String(p.proposedPrice));
    setPropCurrency((p.currency as ProductionCurrency) || "USD");
    setPropScope(p.scope);
    setPropDeliverables(p.deliverables);
    setPropDeadline(p.deadline ? p.deadline.slice(0, 10) : "");
    setPropStatus((p.status as ProductionProposalStatus) || "DRAFT");
    setProposalError(null);
    setShowProposalForm(true);
  }

  async function handleSaveProposal() {
    setSavingProposal(true);
    setProposalError(null);
    try {
      const url = editingProposalId
        ? `/api/dashboard/production-support/proposals/${editingProposalId}/`
        : `/api/dashboard/production-support/requests/${reqData.id}/proposals/`;
      const method = editingProposalId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          estimatedHours: Number(propHours),
          proposedPrice: Number(propPrice),
          currency: propCurrency,
          scope: propScope.trim(),
          deliverables: propDeliverables.trim(),
          deadline: propDeadline || null,
          status: propStatus,
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !data?.ok) {
        setProposalError(data?.error || "Failed to save proposal.");
        return;
      }
      setShowProposalForm(false);
      await refreshDetail();
    } catch {
      setProposalError("Network error while saving proposal.");
    } finally {
      setSavingProposal(false);
    }
  }

  async function handleDeleteProposal(id: string) {
    const res = await fetch(`/api/dashboard/production-support/proposals/${id}/`, {
      method: "DELETE",
    });
    if (res.ok) {
      await refreshDetail();
    }
  }

  const statusMeta = WORKFLOW_STATUS_LABELS[currentStatus];
  const serviceMeta =
    SERVICE_CATEGORY_LABELS[reqData.serviceCategory as ProductionServiceCategory];
  const projectStatusMeta =
    PROJECT_STATUS_LABELS[reqData.projectStatus as ProductionProjectStatus];
  const contactMethodMeta =
    CONTACT_METHOD_LABELS[reqData.lead.preferredContactMethod as ProductionContactMethod];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-border">
        <div>
          <Link
            href="/dashboard/production-support/"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-1.5"
          >
            <BackArrow className="size-3.5" />
            {fa ? "بازگشت به CRM پشتیبانی تولید" : "Back to Production Support CRM"}
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-lg sm:text-xl font-medium tracking-[-0.02em]">
              {reqData.lead.companyName}
            </h1>
            <span className="font-mono text-xs text-muted-foreground" dir="ltr">
              {reqData.referenceCode}
            </span>
            <span
              className={`inline-flex rounded border px-2 py-0.5 text-[11px] font-medium ${
                statusMeta?.tone ?? "border-border"
              }`}
            >
              {statusMeta ? (fa ? statusMeta.fa : statusMeta.en) : reqData.workflowStatus}
            </span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.35fr_0.65fr] gap-5 items-start">
        {/* Left column: Brief, Proposals, Activity Timeline */}
        <div className="space-y-5">
          {/* Request Brief & Technical Requirements */}
          <section className="rounded-lg border border-border bg-card p-5 space-y-4">
            <h2 className="text-sm font-semibold">
              {fa ? "جزئیات فنی درخواست" : "Project Request Details"}
            </h2>
            <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-3 text-xs">
              <div>
                <dt className="text-muted-foreground">{fa ? "نوع خدمت" : "Requested Service"}</dt>
                <dd className="font-medium mt-0.5">
                  {serviceMeta ? (fa ? serviceMeta.fa : serviceMeta.en) : reqData.serviceCategory}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{fa ? "وضعیت فعلی پروژه" : "Project Status"}</dt>
                <dd className="font-medium mt-0.5">
                  {projectStatusMeta
                    ? fa
                      ? projectStatusMeta.fa
                      : projectStatusMeta.en
                    : reqData.projectStatus}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{fa ? "نرم‌افزار و نسخه" : "Software & Version"}</dt>
                <dd className="font-medium mt-0.5" dir="ltr">
                  {reqData.softwareAndVersion}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{fa ? "کشور پروژه" : "Project Country"}</dt>
                <dd className="font-medium mt-0.5">{reqData.projectCountry}</dd>
              </div>
              {reqData.budgetRange && (
                <div>
                  <dt className="text-muted-foreground">{fa ? "بازه بودجه تقریبی" : "Estimated Budget"}</dt>
                  <dd className="font-medium mt-0.5">
                    {BUDGET_RANGE_LABELS[reqData.budgetRange as ProductionBudgetRange]
                      ? fa
                        ? BUDGET_RANGE_LABELS[reqData.budgetRange as ProductionBudgetRange].fa
                        : BUDGET_RANGE_LABELS[reqData.budgetRange as ProductionBudgetRange].en
                      : reqData.budgetRange}
                  </dd>
                </div>
              )}
              {reqData.preferredTimezone && (
                <div>
                  <dt className="text-muted-foreground">{fa ? "منطقه زمانی ترجیحی" : "Preferred Timezone"}</dt>
                  <dd className="font-medium mt-0.5" dir="ltr">
                    {reqData.preferredTimezone}
                  </dd>
                </div>
              )}
            </dl>

            <div className="pt-3 border-t border-border">
              <div className="text-xs text-muted-foreground mb-1">
                {fa ? "شرح ارسال‌شده توسط متقاضی" : "Submitted Description"}
              </div>
              <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap text-foreground">
                {reqData.projectDescription}
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-border">
              <div>
                <label className="block text-xs font-medium mb-1">
                  {fa ? "برآورد حجم کار" : "Estimated Work Scope"}
                </label>
                <input
                  type="text"
                  disabled={!canManage}
                  value={scopeText}
                  onChange={(e) => setScopeText(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-3 py-1.5 text-xs disabled:opacity-60"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  {fa ? "ددلاین مورد انتظار" : "Expected Deadline"}
                </label>
                <input
                  type="date"
                  dir="ltr"
                  disabled={!canManage}
                  value={deadlineText}
                  onChange={(e) => setDeadlineText(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-3 py-1.5 text-xs disabled:opacity-60"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">
                {fa ? "الزامات فنی داخلی" : "Internal Technical Requirements"}
              </label>
              <textarea
                rows={3}
                disabled={!canManage}
                value={techReq}
                onChange={(e) => setTechReq(e.target.value)}
                placeholder={
                  fa
                    ? "استاندارد نام‌گذاری، LOD، تمپلیت‌ها، فرمت خروجی و نکات کنترل کیفیت..."
                    : "Naming standards, LOD target, templates, deliverable formats, QC gates..."
                }
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs disabled:opacity-60"
              />
            </div>
          </section>

          {/* Proposal Management */}
          <section className="rounded-lg border border-border bg-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold flex items-center gap-1.5">
                  <FileText className="size-4 text-muted-foreground" />
                  {fa ? "مدیریت پروپوزال‌ها" : "Proposal Management"}
                </h2>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {fa
                    ? "فقط ثبت و پیگیری پیشنهاد مکتوب — هیچ پرداخت خودکاری در فاز ۱ فعال نیست."
                    : "Offline proposal tracking only — no automatic payment collection in Phase 1."}
                </p>
              </div>
              {canManageProposals && (
                <button
                  type="button"
                  onClick={openNewProposal}
                  className="inline-flex items-center gap-1 rounded-md bg-foreground px-3 py-1.5 text-xs font-medium text-background hover:opacity-90"
                >
                  <Plus className="size-3.5" />
                  {fa ? "پروپوزال جدید" : "New Proposal"}
                </button>
              )}
            </div>

            {showProposalForm && canManageProposals && (
              <div className="rounded-md border border-border bg-muted/30 p-4 space-y-3">
                <div className="text-xs font-semibold">
                  {editingProposalId
                    ? fa
                      ? "ویرایش پروپوزال"
                      : "Edit Proposal"
                    : fa
                      ? "ایجاد پروپوزال جدید"
                      : "Create Proposal"}
                </div>
                {proposalError && (
                  <div className="rounded border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    {proposalError}
                  </div>
                )}
                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium mb-1">
                      {fa ? "ساعات تخمینی" : "Estimated Hours"}
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="0.5"
                      dir="ltr"
                      value={propHours}
                      onChange={(e) => setPropHours(e.target.value)}
                      className="w-full rounded border border-border bg-background px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium mb-1">
                      {fa ? "قیمت پیشنهادی" : "Proposed Price"}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      dir="ltr"
                      value={propPrice}
                      onChange={(e) => setPropPrice(e.target.value)}
                      className="w-full rounded border border-border bg-background px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium mb-1">
                      {fa ? "ارز" : "Currency"}
                    </label>
                    <select
                      value={propCurrency}
                      onChange={(e) => setPropCurrency(e.target.value as ProductionCurrency)}
                      className="w-full rounded border border-border bg-background px-2.5 py-1.5 text-xs"
                    >
                      {PRODUCTION_CURRENCIES.map((cur) => (
                        <option key={cur} value={cur}>
                          {cur}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium mb-1">
                      {fa ? "ددلاین تحویل" : "Proposal Deadline"}
                    </label>
                    <input
                      type="date"
                      dir="ltr"
                      value={propDeadline}
                      onChange={(e) => setPropDeadline(e.target.value)}
                      className="w-full rounded border border-border bg-background px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium mb-1">
                      {fa ? "وضعیت پروپوزال" : "Proposal Status"}
                    </label>
                    <select
                      value={propStatus}
                      onChange={(e) => setPropStatus(e.target.value as ProductionProposalStatus)}
                      className="w-full rounded border border-border bg-background px-2.5 py-1.5 text-xs"
                    >
                      {PRODUCTION_PROPOSAL_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {fa ? PROPOSAL_STATUS_LABELS[st].fa : PROPOSAL_STATUS_LABELS[st].en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium mb-1">
                    {fa ? "محدوده کار (Scope)" : "Scope"}
                  </label>
                  <textarea
                    rows={2}
                    value={propScope}
                    onChange={(e) => setPropScope(e.target.value)}
                    className="w-full rounded border border-border bg-background px-2.5 py-1.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium mb-1">
                    {fa ? "خروجی‌ها (Deliverables)" : "Deliverables"}
                  </label>
                  <textarea
                    rows={2}
                    value={propDeliverables}
                    onChange={(e) => setPropDeliverables(e.target.value)}
                    className="w-full rounded border border-border bg-background px-2.5 py-1.5 text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowProposalForm(false)}
                    className="rounded border border-border px-3 py-1.5 text-xs"
                  >
                    {fa ? "انصراف" : "Cancel"}
                  </button>
                  <button
                    type="button"
                    disabled={savingProposal}
                    onClick={handleSaveProposal}
                    className="inline-flex items-center gap-1 rounded bg-foreground px-3.5 py-1.5 text-xs font-medium text-background disabled:opacity-60"
                  >
                    {savingProposal && <Loader2 className="size-3.5 animate-spin" />}
                    {fa ? "ذخیره پروپوزال" : "Save Proposal"}
                  </button>
                </div>
              </div>
            )}

            {reqData.proposals.length === 0 ? (
              <div className="rounded border border-dashed border-border py-6 text-center text-xs text-muted-foreground">
                {fa ? "هنوز پروپوزالی ثبت نشده است." : "No proposals drafted yet."}
              </div>
            ) : (
              <div className="space-y-3">
                {reqData.proposals.map((p) => {
                  const pMeta = PROPOSAL_STATUS_LABELS[p.status as ProductionProposalStatus];
                  return (
                    <div key={p.id} className="rounded-md border border-border p-4 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold" dir="ltr">
                            {p.proposalNumber}
                          </span>
                          <span className="text-muted-foreground">v{p.version}</span>
                          <span className="rounded border border-border px-2 py-0.5 text-[11px] font-medium">
                            {pMeta ? (fa ? pMeta.fa : pMeta.en) : p.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold tabular-nums" dir="ltr">
                            {p.estimatedHours} hrs · {p.proposedPrice.toLocaleString()} {p.currency}
                          </span>
                          {canManageProposals && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditProposal(p)}
                                className="rounded border border-border px-2 py-0.5 text-[11px] hover:bg-muted"
                              >
                                {fa ? "ویرایش" : "Edit"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProposal(p.id)}
                                className="rounded border border-border p-1 text-muted-foreground hover:text-destructive"
                                aria-label="Delete proposal"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      <p className="text-muted-foreground">
                        <strong className="text-foreground">{fa ? "محدوده: " : "Scope: "}</strong>
                        {p.scope}
                      </p>
                      <p className="text-muted-foreground">
                        <strong className="text-foreground">{fa ? "خروجی‌ها: " : "Deliverables: "}</strong>
                        {p.deliverables}
                      </p>
                      <div className="flex flex-wrap gap-4 text-[11px] text-muted-foreground pt-1">
                        {p.deadline && (
                          <span dir="ltr">Deadline: {p.deadline.slice(0, 10)}</span>
                        )}
                        {p.sentAt && <span dir="ltr">Sent: {p.sentAt.slice(0, 10)}</span>}
                        {p.respondedAt && (
                          <span dir="ltr">Responded: {p.respondedAt.slice(0, 10)}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Internal Notes & Activity Timeline */}
          <section className="rounded-lg border border-border bg-card p-5 space-y-4">
            <h2 className="text-sm font-semibold">
              {fa ? "یادداشت‌های داخلی و تاریخچه" : "Internal Notes & Activity Timeline"}
            </h2>

            {canManage && (
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={noteMessage}
                  onChange={(e) => setNoteMessage(e.target.value)}
                  placeholder={fa ? "ثبت یادداشت داخلی جدید..." : "Add an internal note..."}
                  className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  disabled={savingNote || noteMessage.trim().length < 2}
                  onClick={handleAddNote}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md bg-foreground px-4 py-2 text-xs font-medium text-background disabled:opacity-50"
                >
                  <MessageSquarePlus className="size-3.5" />
                  {fa ? "افزودن یادداشت" : "Add Note"}
                </button>
              </div>
            )}

            <ol className="divide-y divide-border">
              {reqData.activities.map((act) => {
                const kindMeta = ACTIVITY_KIND_LABELS[act.kind as ProductionActivityKind];
                return (
                  <li key={act.id} className="py-3 text-xs space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-foreground">
                        {kindMeta ? (fa ? kindMeta.fa : kindMeta.en) : act.kind}
                      </span>
                      <span className="text-[11px] text-muted-foreground tabular-nums" dir="ltr">
                        {new Date(act.createdAt).toISOString().replace("T", " ").slice(0, 16)} UTC
                      </span>
                    </div>
                    <p className="text-muted-foreground whitespace-pre-wrap">{act.message}</p>
                    <div className="text-[11px] text-muted-foreground">
                      {fa ? "ثبت‌کننده: " : "By: "}
                      {act.actor ? act.actor.name : fa ? "فرم عمومی" : "Public intake form"}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        {/* Right column: Workflow Controls + Contact Card */}
        <aside className="space-y-4">
          <section className="rounded-lg border border-border bg-card p-5 space-y-4">
            <h2 className="text-sm font-semibold">
              {fa ? "کنترل گردش‌کار و ارجاع" : "Workflow & Assignment"}
            </h2>

            {requestMsg && (
              <div
                className={`rounded border px-3 py-2 text-xs ${
                  requestMsg.type === "ok"
                    ? "border-emerald-600/30 bg-emerald-500/10 text-emerald-700"
                    : "border-destructive/40 bg-destructive/10 text-destructive"
                }`}
              >
                {requestMsg.text}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">
                  {fa ? "وضعیت فعلی / بعدی" : "Workflow Status"}
                </label>
                <select
                  disabled={!canManage}
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs disabled:opacity-60"
                >
                  {allowedNext.map((st) => (
                    <option key={st} value={st}>
                      {fa
                        ? WORKFLOW_STATUS_LABELS[st].fa
                        : WORKFLOW_STATUS_LABELS[st].en}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  {fa ? "مسئول پیگیری" : "Responsible Person"}
                </label>
                <select
                  disabled={!canManage}
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs disabled:opacity-60"
                >
                  <option value="">{fa ? "تعیین نشده" : "Unassigned"}</option>
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {fa ? s.name : s.nameEn || s.name}
                    </option>
                  ))}
                </select>
              </div>

              {canManage && (
                <div>
                  <label className="block text-xs font-medium mb-1">
                    {fa ? "یادداشت تغییر وضعیت (اختیاری)" : "Status Change Note (optional)"}
                  </label>
                  <textarea
                    rows={2}
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    className="w-full rounded-md border border-border bg-background px-3 py-1.5 text-xs"
                  />
                </div>
              )}

              {canManage && (
                <button
                  type="button"
                  disabled={savingRequest}
                  onClick={handleSaveRequest}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-foreground px-4 py-2 text-xs font-medium text-background disabled:opacity-60"
                >
                  {savingRequest && <Loader2 className="size-3.5 animate-spin" />}
                  {fa ? "ذخیره تغییرات درخواست" : "Save Request Updates"}
                </button>
              )}
            </div>
          </section>

          <section className="rounded-lg border border-border bg-card p-5 space-y-3 text-xs">
            <h2 className="text-sm font-semibold">
              {fa ? "اطلاعات تماس و لید" : "Contact & Lead Details"}
            </h2>
            <dl className="space-y-2.5">
              <div>
                <dt className="text-muted-foreground">{fa ? "نام مخاطب" : "Contact Name"}</dt>
                <dd className="font-medium">{reqData.lead.contactName}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{fa ? "شرکت" : "Company"}</dt>
                <dd className="font-medium">{reqData.lead.companyName}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{fa ? "ایمیل کاری" : "Business Email"}</dt>
                <dd className="font-mono" dir="ltr">
                  {reqData.lead.businessEmail}
                </dd>
              </div>
              {reqData.lead.companyWebsite &&
                /^https?:\/\//i.test(reqData.lead.companyWebsite) && (
                  <div>
                    <dt className="text-muted-foreground">{fa ? "وب‌سایت / LinkedIn" : "Website / LinkedIn"}</dt>
                    <dd className="truncate" dir="ltr">
                      <a
                        href={reqData.lead.companyWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:opacity-75"
                      >
                        {reqData.lead.companyWebsite}
                      </a>
                    </dd>
                  </div>
                )}
              <div>
                <dt className="text-muted-foreground">{fa ? "کشور شرکت" : "Company Country"}</dt>
                <dd>{reqData.lead.companyCountry}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{fa ? "روش تماس ترجیحی" : "Preferred Method"}</dt>
                <dd>
                  {contactMethodMeta
                    ? fa
                      ? contactMethodMeta.fa
                      : contactMethodMeta.en
                    : reqData.lead.preferredContactMethod}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{fa ? "منبع لید" : "Lead Source"}</dt>
                <dd className="font-mono text-[11px]" dir="ltr">
                  {reqData.lead.source}
                </dd>
              </div>
              <div className="pt-2 border-t border-border text-[11px] text-muted-foreground space-y-1">
                <div dir="ltr">
                  Consent recorded: {reqData.consentProcessingAt.slice(0, 10)}
                </div>
                <div dir="ltr">
                  Authorization confirmed: {reqData.authorizedConfirmedAt.slice(0, 10)}
                </div>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
