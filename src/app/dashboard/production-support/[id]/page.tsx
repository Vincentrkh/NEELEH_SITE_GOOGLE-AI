import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n";
import { PERMISSIONS, hasPermission } from "@/lib/permissions";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import {
  RequestDetailWorkspace,
  type DetailRequest,
} from "@/components/dashboard/production-support/request-detail-workspace";

export const dynamic = "force-dynamic";

export default async function DashboardProductionSupportDetailPage({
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
  const isAdmin = Boolean(user?.roles.includes("ADMIN"));
  const canView =
    isAdmin || Boolean(user && hasPermission(user.permissions, PERMISSIONS.PRODUCTION_VIEW));
  const canManage =
    isAdmin || Boolean(user && hasPermission(user.permissions, PERMISSIONS.PRODUCTION_MANAGE));
  const canManageProposals =
    isAdmin ||
    Boolean(user && hasPermission(user.permissions, PERMISSIONS.PRODUCTION_PROPOSAL_MANAGE));

  if (!canView) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        {fa ? "دسترسی به این درخواست مجاز نیست." : "Access denied."}
      </div>
    );
  }

  let loaded;
  try {
    loaded = await withProductionSchema(() =>
      Promise.all([
        db.productionRequest.findUnique({
          where: { id },
          include: {
            lead: true,
            assignedTo: { select: { id: true, name: true, nameEn: true } },
            proposals: {
              orderBy: [{ version: "desc" }, { createdAt: "desc" }],
              include: { createdBy: { select: { id: true, name: true, nameEn: true } } },
            },
            activities: {
              orderBy: { createdAt: "desc" },
              include: { actor: { select: { id: true, name: true, nameEn: true } } },
            },
          },
        }),
        db.user.findMany({
          where: {
            userRoles: {
              some: { role: { name: { in: ["ADMIN", "EDITOR"] } } },
            },
          },
          select: { id: true, name: true, nameEn: true },
          orderBy: { name: "asc" },
        }),
      ]),
    );
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return (
        <div className="mx-auto max-w-2xl rounded-lg border border-amber-500/40 bg-amber-500/5 p-6 space-y-3">
          <h1 className="text-lg font-medium">
            {fa
              ? "جداول پشتیبانی تولید هنوز فعال نشده‌اند"
              : "Production Support tables are not initialized"}
          </h1>
          <pre
            dir="ltr"
            className="overflow-x-auto rounded-md border border-border bg-card px-3 py-2.5 text-[11px] font-mono text-foreground"
          >
            {`npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261219093000_add_production_support/migration.sql && npx prisma generate`}
          </pre>
          <Link
            href="/dashboard/production-support/"
            className="inline-block rounded-md border border-border bg-card px-3.5 py-1.5 text-xs font-medium"
          >
            {fa ? "بازگشت به CRM" : "Back to CRM"}
          </Link>
        </div>
      );
    }
    throw err;
  }

  const [request, staff] = loaded;

  if (!request) {
    notFound();
  }

  const serialized: DetailRequest = {
    id: request.id,
    referenceCode: request.referenceCode,
    serviceCategory: request.serviceCategory,
    softwareAndVersion: request.softwareAndVersion,
    projectCountry: request.projectCountry,
    projectStatus: request.projectStatus,
    expectedDeadline: request.expectedDeadline
      ? request.expectedDeadline.toISOString()
      : null,
    estimatedWorkScope: request.estimatedWorkScope,
    budgetRange: request.budgetRange,
    preferredTimezone: request.preferredTimezone,
    projectDescription: request.projectDescription,
    technicalRequirements: request.technicalRequirements,
    workflowStatus: request.workflowStatus,
    assignedToId: request.assignedToId,
    locale: request.locale,
    consentProcessingAt: request.consentProcessingAt.toISOString(),
    authorizedConfirmedAt: request.authorizedConfirmedAt.toISOString(),
    createdAt: request.createdAt.toISOString(),
    updatedAt: request.updatedAt.toISOString(),
    lead: {
      id: request.lead.id,
      contactName: request.lead.contactName,
      companyName: request.lead.companyName,
      businessEmail: request.lead.businessEmail,
      companyWebsite: request.lead.companyWebsite,
      companyCountry: request.lead.companyCountry,
      preferredContactMethod: request.lead.preferredContactMethod,
      source: request.lead.source,
      status: request.lead.status,
      notes: request.lead.notes,
    },
    assignedTo: request.assignedTo,
    proposals: request.proposals.map((p) => ({
      id: p.id,
      proposalNumber: p.proposalNumber,
      version: p.version,
      estimatedHours: p.estimatedHours,
      proposedPrice: p.proposedPrice,
      currency: p.currency,
      scope: p.scope,
      deliverables: p.deliverables,
      deadline: p.deadline ? p.deadline.toISOString() : null,
      status: p.status,
      sentAt: p.sentAt ? p.sentAt.toISOString() : null,
      respondedAt: p.respondedAt ? p.respondedAt.toISOString() : null,
      createdAt: p.createdAt.toISOString(),
      createdBy: p.createdBy,
    })),
    activities: request.activities.map((a) => ({
      id: a.id,
      kind: a.kind,
      message: a.message,
      fromStatus: a.fromStatus,
      toStatus: a.toStatus,
      createdAt: a.createdAt.toISOString(),
      actor: a.actor,
    })),
  };

  return (
    <RequestDetailWorkspace
      lang={fa ? "fa" : "en"}
      initialRequest={serialized}
      staff={staff}
      canManage={canManage}
      canManageProposals={canManageProposals}
    />
  );
}
