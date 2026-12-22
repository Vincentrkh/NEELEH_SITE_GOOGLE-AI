"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Lock, Plus, ShieldAlert } from "lucide-react";
import {
  DELIVERABLE_QC_LABELS,
  OPS_PROJECT_STATUS_ALLOWED_SAFE,
  OPS_PROJECT_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PRODUCTION_CURRENCIES,
  PRODUCTION_OPS_PROJECT_STATUSES,
  PRODUCTION_PAYMENT_METHODS,
  PRODUCTION_PAYMENT_STATUSES,
  PRODUCTION_TASK_PRIORITIES,
  PRODUCTION_TASK_STATUSES,
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  formatCurrencyTotals,
  sumAmountsByCurrency,
  type ProductionCurrency,
  type ProductionDeliverableQcStatus,
  type ProductionOpsProjectStatus,
  type ProductionPaymentMethod,
  type ProductionPaymentStatus,
  type ProductionTaskPriority,
  type ProductionTaskStatus,
} from "./project-ops-helpers";
import { ProductionCrmNav } from "./production-crm-nav";

export type ProjectDetailData = {
  id: string;
  projectCode: string;
  title: string;
  status: string;
  budgetAmount: number;
  currency: string;
  targetDeliveryAt: string | null;
  actualDeliveryAt: string | null;
  internalNotes: string | null;
  managerId: string | null;
  company: { id: string; name: string } | null;
  sourceRequest: { id: string; referenceCode: string };
  acceptedProposal: { id: string; proposalNumber: string };
  acceptedRevisionNumber: number | null;
  tasks: Array<{
    id: string;
    title: string;
    priority: string;
    status: string;
    estimatedHours: number;
    actualHours: number;
    assigneeName: string | null;
  }>;
  deliverables: Array<{
    id: string;
    title: string;
    fileFormat: string;
    revisionLabel: string;
    required: boolean;
    qcStatus: string;
    reviewNotes: string | null;
  }>;
  qcReviews: Array<{
    id: string;
    decision: string;
    notes: string | null;
    reviewerName: string | null;
    deliverableTitle: string | null;
    taskTitle: string | null;
    createdAt: string;
  }>;
  paymentRecords: Array<{
    id: string;
    amount: number;
    currency: string;
    method: string;
    referenceNumber: string | null;
    status: string;
    paidAt: string | null;
    notes: string | null;
  }>;
};

export function ProjectDetailClient({
  lang,
  initialProject,
  staff,
  canManageProject,
  canAssignTasks,
  canReviewQc,
}: {
  lang: "en" | "fa";
  initialProject: ProjectDetailData;
  staff: Array<{ id: string; name: string; nameEn: string | null }>;
  canManageProject: boolean;
  canAssignTasks: boolean;
  canReviewQc: boolean;
}) {
  const fa = lang === "fa";
  const router = useRouter();
  const BackArrow = fa ? ArrowRight : ArrowLeft;
  const [project, setProject] = useState<ProjectDetailData>(initialProject);
  const [nextStatus, setNextStatus] = useState<string>(initialProject.status);
  const [managerId, setManagerId] = useState<string>(initialProject.managerId ?? "");
  const [statusError, setStatusError] = useState<string | null>(null);
  const [savingStatus, setSavingStatus] = useState(false);

  // Task form
  const [taskTitle, setTaskTitle] = useState("");
  const [taskPriority, setTaskPriority] = useState<ProductionTaskPriority>("MEDIUM");
  const [taskAssignee, setTaskAssignee] = useState("");
  const [taskHours, setTaskHours] = useState("8");
  const [savingTask, setSavingTask] = useState(false);

  // Deliverable form
  const [delTitle, setDelTitle] = useState("");
  const [delFormat, setDelFormat] = useState("RVT / PDF");
  const [delRequired, setDelRequired] = useState(true);
  const [savingDel, setSavingDel] = useState(false);

  // QC review form
  const [qcDeliverableId, setQcDeliverableId] = useState("");
  const [qcTaskId, setQcTaskId] = useState("");
  const [qcDecision, setQcDecision] = useState<"APPROVED" | "CHANGES_REQUESTED">("APPROVED");
  const [qcNotes, setQcNotes] = useState("");
  const [savingQc, setSavingQc] = useState(false);
  const [qcError, setQcError] = useState<string | null>(null);

  // Offline Payment form
  const [payAmount, setPayAmount] = useState("");
  const [payCurrency, setPayCurrency] = useState<ProductionCurrency>(
    (PRODUCTION_CURRENCIES.includes(initialProject.currency as ProductionCurrency)
      ? initialProject.currency
      : "USD") as ProductionCurrency,
  );
  const [payMethod, setPayMethod] = useState<ProductionPaymentMethod>("BANK_TRANSFER");
  const [payStatus, setPayStatus] = useState<ProductionPaymentStatus>("RECEIVED");
  const [payRef, setPayRef] = useState("");
  const [savingPay, setSavingPay] = useState(false);

  const allowedStatuses = OPS_PROJECT_STATUS_ALLOWED_SAFE(project.status);
  const receivedTotals = sumAmountsByCurrency(
    project.paymentRecords
      .filter((p) => p.status === "RECEIVED")
      .map((p) => ({ amount: p.amount, currency: p.currency })),
  );

  async function refresh() {
    router.refresh();
    const res = await fetch(`/api/dashboard/production-support/projects/${project.id}/`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = (await res.json()) as {
        ok?: boolean;
        project?: {
          id: string;
          projectCode: string;
          title: string;
          status: string;
          budgetAmount: number;
          currency: string;
          targetDeliveryAt: string | null;
          actualDeliveryAt: string | null;
          internalNotes: string | null;
          managerId: string | null;
          company: { id: string; name: string } | null;
          sourceRequest: { id: string; referenceCode: string };
          acceptedProposal: { id: string; proposalNumber: string };
          acceptedRevision: { revisionNumber: number } | null;
          tasks: Array<{
            id: string;
            title: string;
            priority: string;
            status: string;
            estimatedHours: number;
            actualHours: number;
            assignee: { name: string } | null;
          }>;
          deliverables: Array<{
            id: string;
            title: string;
            fileFormat: string;
            revisionLabel: string;
            required: boolean;
            qcStatus: string;
            reviewNotes: string | null;
          }>;
          qcReviews: Array<{
            id: string;
            decision: string;
            notes: string | null;
            reviewer: { name: string } | null;
            deliverable: { title: string } | null;
            task: { title: string } | null;
            createdAt: string;
          }>;
          paymentRecords: Array<{
            id: string;
            amount: number;
            currency: string;
            method: string;
            referenceNumber: string | null;
            status: string;
            paidAt: string | null;
            notes: string | null;
          }>;
        };
      };
      if (data.ok && data.project) {
        const p = data.project;
        setProject({
          id: p.id,
          projectCode: p.projectCode,
          title: p.title,
          status: p.status,
          budgetAmount: p.budgetAmount,
          currency: p.currency,
          targetDeliveryAt: p.targetDeliveryAt,
          actualDeliveryAt: p.actualDeliveryAt,
          internalNotes: p.internalNotes,
          managerId: p.managerId,
          company: p.company,
          sourceRequest: p.sourceRequest,
          acceptedProposal: p.acceptedProposal,
          acceptedRevisionNumber: p.acceptedRevision?.revisionNumber ?? null,
          tasks: p.tasks.map((t) => ({
            id: t.id,
            title: t.title,
            priority: t.priority,
            status: t.status,
            estimatedHours: t.estimatedHours,
            actualHours: t.actualHours,
            assigneeName: t.assignee?.name ?? null,
          })),
          deliverables: p.deliverables,
          qcReviews: p.qcReviews.map((q) => ({
            id: q.id,
            decision: q.decision,
            notes: q.notes,
            reviewerName: q.reviewer?.name ?? null,
            deliverableTitle: q.deliverable?.title ?? null,
            taskTitle: q.task?.title ?? null,
            createdAt: q.createdAt,
          })),
          paymentRecords: p.paymentRecords,
        });
        setNextStatus(p.status);
      }
    }
  }

  async function saveProjectMeta() {
    setSavingStatus(true);
    setStatusError(null);
    try {
      const res = await fetch(`/api/dashboard/production-support/projects/${project.id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, managerId: managerId || null }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !data?.ok) {
        setStatusError(data?.error || "Could not update project.");
        return;
      }
      await refresh();
    } finally {
      setSavingStatus(false);
    }
  }

  async function addTask() {
    if (taskTitle.trim().length < 2) return;
    setSavingTask(true);
    try {
      const res = await fetch(`/api/dashboard/production-support/projects/${project.id}/tasks/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: taskTitle.trim(),
          priority: taskPriority,
          assigneeId: taskAssignee || null,
          estimatedHours: Number(taskHours) || 0,
        }),
      });
      if (res.ok) {
        setTaskTitle("");
        await refresh();
      }
    } finally {
      setSavingTask(false);
    }
  }

  async function updateTaskStatus(taskId: string, status: ProductionTaskStatus) {
    await fetch(`/api/dashboard/production-support/projects/${project.id}/tasks/${taskId}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await refresh();
  }

  async function addDeliverable() {
    if (delTitle.trim().length < 2) return;
    setSavingDel(true);
    try {
      const res = await fetch(`/api/dashboard/production-support/projects/${project.id}/deliverables/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: delTitle.trim(),
          fileFormat: delFormat.trim() || "PDF",
          required: delRequired,
        }),
      });
      if (res.ok) {
        setDelTitle("");
        await refresh();
      }
    } finally {
      setSavingDel(false);
    }
  }

  async function submitQcReview() {
    setSavingQc(true);
    setQcError(null);
    try {
      const res = await fetch(`/api/dashboard/production-support/projects/${project.id}/qc-reviews/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deliverableId: qcDeliverableId || null,
          taskId: qcTaskId || null,
          decision: qcDecision,
          notes: qcNotes.trim() || null,
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !data?.ok) {
        setQcError(data?.error || "Could not submit QC review.");
        return;
      }
      setQcNotes("");
      await refresh();
    } finally {
      setSavingQc(false);
    }
  }

  async function logPayment() {
    const amount = Number(payAmount);
    if (!Number.isFinite(amount) || amount <= 0) return;
    setSavingPay(true);
    try {
      const res = await fetch(`/api/dashboard/production-support/projects/${project.id}/payments/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          currency: payCurrency,
          method: payMethod,
          status: payStatus,
          referenceNumber: payRef.trim() || null,
        }),
      });
      if (res.ok) {
        setPayAmount("");
        setPayRef("");
        await refresh();
      }
    } finally {
      setSavingPay(false);
    }
  }

  const stMeta = OPS_PROJECT_STATUS_LABELS[project.status as ProductionOpsProjectStatus];

  return (
    <div className="space-y-4">
      <ProductionCrmNav lang={lang} />

      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-3">
        <div>
          <Link
            href="/dashboard/production-support/projects/"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-1"
          >
            <BackArrow className="size-3.5" />
            {fa ? "بازگشت به پروژه‌ها" : "Back to Projects"}
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg sm:text-xl font-medium tracking-[-0.02em]">{project.title}</h1>
            <span className="font-mono text-xs text-muted-foreground" dir="ltr">{project.projectCode}</span>
            <span className={`rounded border px-2 py-0.5 text-[11px] font-medium ${stMeta?.tone ?? ""}`}>
              {stMeta ? (fa ? stMeta.fa : stMeta.en) : project.status}
            </span>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-1">
            <Link href={`/dashboard/production-support/${project.sourceRequest.id}/`} className="underline">
              {project.sourceRequest.referenceCode}
            </Link>
            <span className="font-mono" dir="ltr">
              {project.acceptedProposal.proposalNumber}
              {project.acceptedRevisionNumber ? ` (rev #${project.acceptedRevisionNumber})` : ""}
            </span>
            <a
              href={`/api/dashboard/production-support/proposals/${project.acceptedProposal.id}/document?type=delivery`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              {fa ? "برگه تحویل / PDF" : "Delivery Summary PDF"}
            </a>
          </div>
        </div>
        <div className="text-end text-xs">
          <div className="text-base font-semibold tabular-nums" dir="ltr">
            {project.budgetAmount.toLocaleString()} {project.currency}
          </div>
          <div className="text-muted-foreground">
            {fa ? "دریافت‌شده: " : "Received: "}
            <span dir="ltr">{formatCurrencyTotals(receivedTotals)}</span>
          </div>
        </div>
      </div>

      {/* Stage & Manager Controls */}
      <section className="rounded-lg border border-border bg-card p-4 space-y-3 text-xs">
        {statusError && (
          <div className="flex items-start gap-2 rounded border border-destructive/40 bg-destructive/10 px-3 py-2 text-destructive">
            <ShieldAlert className="size-4 shrink-0 mt-0.5" />
            <span>{statusError}</span>
          </div>
        )}
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block mb-1 text-muted-foreground">{fa ? "مرحله پروژه" : "Project Stage"}</label>
            <select
              disabled={!canManageProject}
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
              className="rounded border border-border bg-background px-2.5 py-1.5"
            >
              {allowedStatuses.map((s) => (
                <option key={s} value={s}>
                  {fa ? OPS_PROJECT_STATUS_LABELS[s].fa : OPS_PROJECT_STATUS_LABELS[s].en}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block mb-1 text-muted-foreground">{fa ? "مدیر پروژه" : "Manager"}</label>
            <select
              disabled={!canManageProject}
              value={managerId}
              onChange={(e) => setManagerId(e.target.value)}
              className="rounded border border-border bg-background px-2.5 py-1.5"
            >
              <option value="">{fa ? "تعیین نشده" : "Unassigned"}</option>
              {staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {fa ? s.name : s.nameEn || s.name}
                </option>
              ))}
            </select>
          </div>
          {canManageProject && (
            <button
              type="button"
              disabled={savingStatus}
              onClick={saveProjectMeta}
              className="inline-flex items-center gap-1 rounded bg-foreground px-3.5 py-1.5 font-medium text-background disabled:opacity-50"
            >
              {savingStatus && <Loader2 className="size-3.5 animate-spin" />}
              {fa ? "بروزرسانی وضعیت" : "Update Stage"}
            </button>
          )}
          <div className="ms-auto inline-flex items-center gap-1.5 rounded border border-border bg-muted/40 px-2.5 py-1.5 text-[11px] text-muted-foreground">
            <Lock className="size-3" />
            {fa
              ? "آپلود فایل محرمانه غیرفعال (DISABLED_INTERIM_TRANSFER)"
              : "Confidential uploads disabled (interim transfer only)"}
          </div>
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-4 items-start">
        {/* Tasks */}
        <section className="rounded-lg border border-border bg-card p-4 space-y-3 text-xs">
          <h2 className="text-sm font-semibold">
            {fa ? `تسک‌های تولید (${project.tasks.length})` : `Production Tasks (${project.tasks.length})`}
          </h2>
          {canAssignTasks && (
            <div className="grid sm:grid-cols-4 gap-2">
              <input
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder={fa ? "عنوان تسک..." : "Task title..."}
                className="sm:col-span-2 rounded border border-border bg-background px-2.5 py-1.5"
              />
              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value as ProductionTaskPriority)}
                className="rounded border border-border bg-background px-2 py-1.5"
              >
                {PRODUCTION_TASK_PRIORITIES.map((pr) => (
                  <option key={pr} value={pr}>
                    {fa ? TASK_PRIORITY_LABELS[pr].fa : TASK_PRIORITY_LABELS[pr].en}
                  </option>
                ))}
              </select>
              <input
                type="number"
                value={taskHours}
                onChange={(e) => setTaskHours(e.target.value)}
                placeholder="Hrs"
                dir="ltr"
                className="rounded border border-border bg-background px-2 py-1.5"
              />
              <select
                value={taskAssignee}
                onChange={(e) => setTaskAssignee(e.target.value)}
                className="sm:col-span-3 rounded border border-border bg-background px-2 py-1.5"
              >
                <option value="">{fa ? "ارجاع به (اختیاری)" : "Assign to (optional)"}</option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {fa ? s.name : s.nameEn || s.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={savingTask || taskTitle.trim().length < 2}
                onClick={addTask}
                className="inline-flex items-center justify-center gap-1 rounded bg-foreground px-3 py-1.5 font-medium text-background disabled:opacity-50"
              >
                <Plus className="size-3.5" />
                {fa ? "افزودن" : "Add"}
              </button>
            </div>
          )}
          <ul className="divide-y divide-border">
            {project.tasks.length === 0 ? (
              <li className="py-4 text-center text-muted-foreground">{fa ? "تسکی ثبت نشده است." : "No tasks yet."}</li>
            ) : (
              project.tasks.map((t) => {
                const tMeta = TASK_STATUS_LABELS[t.status as ProductionTaskStatus];
                return (
                  <li key={t.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-medium">{t.title}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {t.assigneeName || "Unassigned"} · {t.estimatedHours}h · {t.priority}
                      </div>
                    </div>
                    {canAssignTasks ? (
                      <select
                        value={t.status}
                        onChange={(e) => updateTaskStatus(t.id, e.target.value as ProductionTaskStatus)}
                        className="rounded border border-border bg-background px-1.5 py-1 text-[10px]"
                      >
                        {PRODUCTION_TASK_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {fa ? TASK_STATUS_LABELS[st].fa : TASK_STATUS_LABELS[st].en}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className={`rounded border px-1.5 py-0.5 text-[10px] ${tMeta?.tone ?? ""}`}>
                        {tMeta ? (fa ? tMeta.fa : tMeta.en) : t.status}
                      </span>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </section>

        {/* Deliverables */}
        <section className="rounded-lg border border-border bg-card p-4 space-y-3 text-xs">
          <h2 className="text-sm font-semibold">
            {fa ? `خروجی‌های پروژه (${project.deliverables.length})` : `Deliverables (${project.deliverables.length})`}
          </h2>
          {canManageProject && (
            <div className="grid sm:grid-cols-4 gap-2">
              <input
                value={delTitle}
                onChange={(e) => setDelTitle(e.target.value)}
                placeholder={fa ? "عنوان خروجی..." : "Deliverable title..."}
                className="sm:col-span-2 rounded border border-border bg-background px-2.5 py-1.5"
              />
              <input
                value={delFormat}
                onChange={(e) => setDelFormat(e.target.value)}
                placeholder="RVT / PDF"
                dir="ltr"
                className="rounded border border-border bg-background px-2 py-1.5"
              />
              <button
                type="button"
                disabled={savingDel || delTitle.trim().length < 2}
                onClick={addDeliverable}
                className="inline-flex items-center justify-center gap-1 rounded bg-foreground px-3 py-1.5 font-medium text-background disabled:opacity-50"
              >
                <Plus className="size-3.5" />
                {fa ? "افزودن" : "Add"}
              </button>
              <label className="sm:col-span-4 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <input
                  type="checkbox"
                  checked={delRequired}
                  onChange={(e) => setDelRequired(e.target.checked)}
                />
                {fa ? "الزامی برای تأیید تحویل نهایی (QC Gate)" : "Required for delivery (blocks DELIVERED/CLOSED until QC APPROVED)"}
              </label>
            </div>
          )}
          <ul className="divide-y divide-border">
            {project.deliverables.length === 0 ? (
              <li className="py-4 text-center text-muted-foreground">{fa ? "خروجی‌ای ثبت نشده است." : "No deliverables yet."}</li>
            ) : (
              project.deliverables.map((d) => {
                const dMeta = DELIVERABLE_QC_LABELS[d.qcStatus as ProductionDeliverableQcStatus];
                return (
                  <li key={d.id} className="py-2 flex items-start justify-between gap-2">
                    <div>
                      <div className="font-medium">
                        {d.title}{" "}
                        {d.required && (
                          <span className="text-[10px] text-amber-700 font-normal">(Required)</span>
                        )}
                      </div>
                      <div className="text-[11px] text-muted-foreground" dir="ltr">
                        {d.fileFormat} · {d.revisionLabel}
                      </div>
                      {d.reviewNotes && (
                        <div className="text-[11px] text-muted-foreground mt-0.5">{d.reviewNotes}</div>
                      )}
                    </div>
                    <span className={`rounded border px-1.5 py-0.5 text-[10px] ${dMeta?.tone ?? ""}`}>
                      {dMeta ? (fa ? dMeta.fa : dMeta.en) : d.qcStatus}
                    </span>
                  </li>
                );
              })
            )}
          </ul>
        </section>

        {/* QC Reviews */}
        <section className="rounded-lg border border-border bg-card p-4 space-y-3 text-xs">
          <h2 className="text-sm font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="size-4 text-muted-foreground" />
            {fa ? "بازبینی کنترل کیفیت (QC)" : "Quality Control Reviews (Immutable)"}
          </h2>
          {canReviewQc && (
            <div className="space-y-2 rounded border border-border bg-muted/20 p-3">
              {qcError && (
                <div className="rounded border border-destructive/40 bg-destructive/10 px-2.5 py-1.5 text-destructive">
                  {qcError}
                </div>
              )}
              <div className="grid sm:grid-cols-3 gap-2">
                <select
                  value={qcDeliverableId}
                  onChange={(e) => setQcDeliverableId(e.target.value)}
                  className="rounded border border-border bg-background px-2 py-1.5"
                >
                  <option value="">{fa ? "خروجی (اختیاری)" : "Deliverable (optional)"}</option>
                  {project.deliverables.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.title}
                    </option>
                  ))}
                </select>
                <select
                  value={qcTaskId}
                  onChange={(e) => setQcTaskId(e.target.value)}
                  className="rounded border border-border bg-background px-2 py-1.5"
                >
                  <option value="">{fa ? "تسک (اختیاری)" : "Task (optional)"}</option>
                  {project.tasks.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
                <select
                  value={qcDecision}
                  onChange={(e) => setQcDecision(e.target.value as "APPROVED" | "CHANGES_REQUESTED")}
                  className="rounded border border-border bg-background px-2 py-1.5"
                >
                  <option value="APPROVED">APPROVED</option>
                  <option value="CHANGES_REQUESTED">CHANGES_REQUESTED (Rework)</option>
                </select>
              </div>
              <textarea
                rows={2}
                value={qcNotes}
                onChange={(e) => setQcNotes(e.target.value)}
                placeholder={fa ? "یادداشت بازبینی QC..." : "QC checklist / rework notes..."}
                className="w-full rounded border border-border bg-background px-2.5 py-1.5"
              />
              <button
                type="button"
                disabled={savingQc || (!qcDeliverableId && !qcTaskId)}
                onClick={submitQcReview}
                className="rounded bg-foreground px-3.5 py-1.5 font-medium text-background disabled:opacity-50"
              >
                {fa ? "ثبت بازبینی QC" : "Record QC Review"}
              </button>
            </div>
          )}
          <ul className="divide-y divide-border">
            {project.qcReviews.length === 0 ? (
              <li className="py-3 text-center text-muted-foreground">{fa ? "بازبینی QC ثبت نشده." : "No QC reviews yet."}</li>
            ) : (
              project.qcReviews.map((q) => (
                <li key={q.id} className="py-2 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{q.decision}</span>
                    <span className="text-[10px] text-muted-foreground" dir="ltr">
                      {q.createdAt.slice(0, 16).replace("T", " ")} UTC
                    </span>
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {q.deliverableTitle ? `Deliverable: ${q.deliverableTitle}` : ""}
                    {q.taskTitle ? ` · Task: ${q.taskTitle}` : ""}
                  </div>
                  {q.notes && <p className="text-[11px]">{q.notes}</p>}
                </li>
              ))
            )}
          </ul>
        </section>

        {/* Manual Offline Payments */}
        <section className="rounded-lg border border-border bg-card p-4 space-y-3 text-xs">
          <h2 className="text-sm font-semibold">
            {fa ? "سوابق پرداخت آفلاین (دستی)" : "Manual Offline Payment Records"}
          </h2>
          <p className="text-[11px] text-muted-foreground">
            {fa
              ? "بدون درگاه پرداخت آنلاین — تنها برای ثبت دستی حواله یا پرداخت آفلاین با تفکیک ارز."
              : "No online payment gateway. Currency-isolated manual logging only."}
          </p>
          {canManageProject && (
            <div className="grid sm:grid-cols-3 gap-2">
              <input
                type="number"
                min="0"
                step="0.01"
                dir="ltr"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                placeholder="Amount"
                className="rounded border border-border bg-background px-2.5 py-1.5"
              />
              <select
                value={payCurrency}
                onChange={(e) => setPayCurrency(e.target.value as ProductionCurrency)}
                className="rounded border border-border bg-background px-2 py-1.5"
              >
                {PRODUCTION_CURRENCIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as ProductionPaymentMethod)}
                className="rounded border border-border bg-background px-2 py-1.5"
              >
                {PRODUCTION_PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>{fa ? PAYMENT_METHOD_LABELS[m].fa : PAYMENT_METHOD_LABELS[m].en}</option>
                ))}
              </select>
              <select
                value={payStatus}
                onChange={(e) => setPayStatus(e.target.value as ProductionPaymentStatus)}
                className="rounded border border-border bg-background px-2 py-1.5"
              >
                {PRODUCTION_PAYMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <input
                value={payRef}
                onChange={(e) => setPayRef(e.target.value)}
                placeholder={fa ? "شماره پیگیری" : "Reference #"}
                dir="ltr"
                className="rounded border border-border bg-background px-2 py-1.5"
              />
              <button
                type="button"
                disabled={savingPay || !Number(payAmount)}
                onClick={logPayment}
                className="rounded bg-foreground px-3 py-1.5 font-medium text-background disabled:opacity-50"
              >
                {fa ? "ثبت پرداخت" : "Log Payment"}
              </button>
            </div>
          )}
          <ul className="divide-y divide-border">
            {project.paymentRecords.length === 0 ? (
              <li className="py-3 text-center text-muted-foreground">{fa ? "پرداختی ثبت نشده." : "No payment records logged."}</li>
            ) : (
              project.paymentRecords.map((pay) => (
                <li key={pay.id} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-medium tabular-nums" dir="ltr">
                      {pay.amount.toLocaleString()} {pay.currency}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {pay.method} {pay.referenceNumber ? `· ${pay.referenceNumber}` : ""}
                    </div>
                  </div>
                  <span className="rounded border border-border px-1.5 py-0.5 text-[10px]">
                    {pay.status}
                  </span>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
