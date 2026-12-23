import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n";
import { PERMISSIONS } from "@/lib/permissions";
import {
  hasProductionAccess,
  listEligibleProductionAssignees,
} from "@/lib/production-support-auth";
import { withProductionSchema } from "@/lib/production-support-schema";
import {
  ProjectDetailClient,
  type ProjectDetailData,
} from "@/components/dashboard/production-support/project-detail-client";

export const dynamic = "force-dynamic";

export default async function ProductionSupportProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, user, lang] = await Promise.all([
    params,
    getCurrentUser(),
    getServerLang(),
  ]);
  const fa = lang === "fa";

  if (!hasProductionAccess(user, PERMISSIONS.PRODUCTION_VIEW)) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        {fa ? "دسترسی مجاز نیست." : "Access denied."}
      </div>
    );
  }

  const [project, staff] = await withProductionSchema(() =>
    Promise.all([
      db.productionProject.findUnique({
        where: { id },
        include: {
          company: { select: { id: true, name: true } },
          sourceRequest: { select: { id: true, referenceCode: true } },
          acceptedProposal: { select: { id: true, proposalNumber: true } },
          acceptedRevision: { select: { revisionNumber: true } },
          tasks: {
            where: { archivedAt: null },
            orderBy: { createdAt: "asc" },
            include: { assignee: { select: { name: true } } },
          },
          deliverables: {
            where: { archivedAt: null },
            orderBy: { createdAt: "asc" },
          },
          qcReviews: {
            orderBy: { createdAt: "desc" },
            include: {
              reviewer: { select: { name: true } },
              deliverable: { select: { title: true } },
              task: { select: { title: true } },
            },
          },
          paymentRecords: {
            orderBy: { createdAt: "desc" },
          },
        },
      }),
      listEligibleProductionAssignees(db),
    ]),
  );

  if (!project) notFound();

  const serialized: ProjectDetailData = {
    id: project.id,
    projectCode: project.projectCode,
    title: project.title,
    status: project.status,
    budgetAmount: project.budgetAmount,
    currency: project.currency,
    targetDeliveryAt: project.targetDeliveryAt ? project.targetDeliveryAt.toISOString() : null,
    actualDeliveryAt: project.actualDeliveryAt ? project.actualDeliveryAt.toISOString() : null,
    internalNotes: project.internalNotes,
    managerId: project.managerId,
    company: project.company,
    sourceRequest: project.sourceRequest,
    acceptedProposal: project.acceptedProposal,
    acceptedRevisionNumber: project.acceptedRevision?.revisionNumber ?? null,
    tasks: project.tasks.map((t) => ({
      id: t.id,
      title: t.title,
      priority: t.priority,
      status: t.status,
      estimatedHours: t.estimatedHours,
      actualHours: t.actualHours,
      assigneeName: t.assignee?.name ?? null,
    })),
    deliverables: project.deliverables.map((d) => ({
      id: d.id,
      title: d.title,
      fileFormat: d.fileFormat,
      revisionLabel: d.revisionLabel,
      required: d.required,
      qcStatus: d.qcStatus,
      reviewNotes: d.reviewNotes,
    })),
    qcReviews: project.qcReviews.map((q) => ({
      id: q.id,
      decision: q.decision,
      notes: q.notes,
      reviewerName: q.reviewer?.name ?? null,
      deliverableTitle: q.deliverable?.title ?? null,
      taskTitle: q.task?.title ?? null,
      createdAt: q.createdAt.toISOString(),
    })),
    paymentRecords: project.paymentRecords.map((p) => ({
      id: p.id,
      amount: p.amount,
      currency: p.currency,
      method: p.method,
      referenceNumber: p.referenceNumber,
      status: p.status,
      paidAt: p.paidAt ? p.paidAt.toISOString() : null,
      notes: p.notes,
    })),
  };

  return (
    <ProjectDetailClient
      lang={fa ? "fa" : "en"}
      initialProject={serialized}
      staff={staff}
      canManageProject={hasProductionAccess(user, [
        PERMISSIONS.PRODUCTION_PROJECT_MANAGE,
        PERMISSIONS.PRODUCTION_MANAGE,
      ])}
      canAssignTasks={hasProductionAccess(user, [
        PERMISSIONS.PRODUCTION_TASK_ASSIGN,
        PERMISSIONS.PRODUCTION_PROJECT_MANAGE,
        PERMISSIONS.PRODUCTION_MANAGE,
      ])}
      canReviewQc={hasProductionAccess(user, [
        PERMISSIONS.PRODUCTION_QC_REVIEW,
        PERMISSIONS.PRODUCTION_MANAGE,
      ])}
    />
  );
}
