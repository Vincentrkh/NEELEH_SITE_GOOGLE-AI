import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n";
import { isSmtpConfigured } from "@/lib/messaging";
import { PERMISSIONS } from "@/lib/permissions";
import {
  hasProductionAccess,
  listEligibleProductionAssignees,
} from "@/lib/production-support-auth";
import { withProductionSchema } from "@/lib/production-support-schema";
import {
  LeadDetailClient,
  type Lead360Data,
} from "@/components/dashboard/production-support/lead-detail-client";

export const dynamic = "force-dynamic";

export default async function ProductionSupportLeadDetailPage({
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

  const canManage = hasProductionAccess(user, [
    PERMISSIONS.PRODUCTION_LEAD_MANAGE,
    PERMISSIONS.PRODUCTION_MANAGE,
  ]);

  const [lead, staff] = await withProductionSchema(() =>
    Promise.all([
      db.productionLead.findUnique({
        where: { id },
        include: {
          requests: {
            where: { archivedAt: null },
            select: { id: true, referenceCode: true, workflowStatus: true },
            orderBy: { createdAt: "desc" },
          },
          comms: {
            orderBy: { createdAt: "desc" },
            take: 30,
          },
        },
      }),
      listEligibleProductionAssignees(db),
    ]),
  );

  if (!lead) notFound();

  const serialized: Lead360Data = {
    id: lead.id,
    contactName: lead.contactName,
    companyName: lead.companyName,
    businessEmail: lead.businessEmail,
    companyCountry: lead.companyCountry,
    companyWebsite: lead.companyWebsite,
    companyId: lead.companyId,
    ownerId: lead.ownerId,
    source: lead.source,
    locale: lead.locale,
    status: lead.status,
    salesStage: lead.salesStage,
    leadScore: lead.leadScore,
    qualificationStatus: lead.qualificationStatus,
    nextFollowUpAt: lead.nextFollowUpAt ? lead.nextFollowUpAt.toISOString() : null,
    lastContactedAt: lead.lastContactedAt ? lead.lastContactedAt.toISOString() : null,
    lostReason: lead.lostReason,
    notes: lead.notes,
    requests: lead.requests,
    comms: lead.comms.map((c) => ({
      id: c.id,
      channel: c.channel,
      subject: c.subject,
      deliveryStatus: c.deliveryStatus,
      createdAt: c.createdAt.toISOString(),
    })),
  };

  return (
    <LeadDetailClient
      lang={fa ? "fa" : "en"}
      initialLead={serialized}
      staff={staff}
      smtpConfigured={isSmtpConfigured()}
      canManage={canManage}
    />
  );
}
