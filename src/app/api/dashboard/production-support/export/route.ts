import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { neutralizeCsvCell } from "@/lib/domain/production-support";
import { recordAuditLogTx } from "@/lib/events/dispatcher";
import { PERMISSIONS } from "@/lib/permissions";
import { hasProductionAccess } from "@/lib/production-support-auth";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";

export const dynamic = "force-dynamic";

function toCsvRow(cells: unknown[]): string {
  return cells.map(neutralizeCsvCell).join(",");
}

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasProductionAccess(user, PERMISSIONS.PRODUCTION_EXPORT)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const entity = (req.nextUrl.searchParams.get("entity") ?? "requests").toLowerCase();

  try {
    const csv = await withProductionSchema(async () => {
      const lines: string[] = [];

      if (entity === "companies") {
        const rows = await db.productionCompany.findMany({
          where: { archivedAt: null },
          orderBy: { createdAt: "desc" },
          include: { _count: { select: { contacts: true, leads: true, requests: true, projects: true } } },
        });
        lines.push(toCsvRow(["ID", "Name", "Domain", "Country", "Industry", "Status", "Contacts", "Leads", "Requests", "Projects", "CreatedAt"]));
        for (const r of rows) {
          lines.push(toCsvRow([r.id, r.name, r.companyDomain ?? "", r.country, r.industry ?? "", r.status, r._count.contacts, r._count.leads, r._count.requests, r._count.projects, r.createdAt.toISOString()]));
        }
      } else if (entity === "leads") {
        const rows = await db.productionLead.findMany({
          where: { archivedAt: null },
          orderBy: { createdAt: "desc" },
          include: { owner: { select: { name: true } } },
        });
        lines.push(toCsvRow(["ID", "Company", "Contact", "Email", "Country", "Source", "Status", "SalesStage", "Score", "Qualification", "Owner", "NextFollowUpAt", "CreatedAt"]));
        for (const r of rows) {
          lines.push(toCsvRow([r.id, r.companyName, r.contactName, r.businessEmail, r.companyCountry, r.source, r.status, r.salesStage, r.leadScore, r.qualificationStatus, r.owner?.name ?? "", r.nextFollowUpAt?.toISOString() ?? "", r.createdAt.toISOString()]));
        }
      } else if (entity === "projects") {
        const rows = await db.productionProject.findMany({
          where: { archivedAt: null },
          orderBy: { createdAt: "desc" },
          include: {
            company: { select: { name: true } },
            manager: { select: { name: true } },
            acceptedProposal: { select: { proposalNumber: true } },
          },
        });
        lines.push(toCsvRow(["ProjectCode", "Title", "Company", "ProposalNumber", "Status", "Manager", "BudgetAmount", "Currency", "TargetDeliveryAt", "ActualDeliveryAt", "CreatedAt"]));
        for (const r of rows) {
          lines.push(toCsvRow([r.projectCode, r.title, r.company?.name ?? "", r.acceptedProposal.proposalNumber, r.status, r.manager?.name ?? "", r.budgetAmount, r.currency, r.targetDeliveryAt?.toISOString() ?? "", r.actualDeliveryAt?.toISOString() ?? "", r.createdAt.toISOString()]));
        }
      } else {
        const rows = await db.productionRequest.findMany({
          where: { archivedAt: null },
          orderBy: { createdAt: "desc" },
          include: {
            lead: { select: { companyName: true, contactName: true, businessEmail: true } },
            assignedTo: { select: { name: true } },
          },
        });
        lines.push(toCsvRow(["ReferenceCode", "Company", "Contact", "Email", "ServiceCategory", "Software", "Country", "WorkflowStatus", "Assignee", "Deadline", "CreatedAt"]));
        for (const r of rows) {
          lines.push(toCsvRow([r.referenceCode, r.lead.companyName, r.lead.contactName, r.lead.businessEmail, r.serviceCategory, r.softwareAndVersion, r.projectCountry, r.workflowStatus, r.assignedTo?.name ?? "", r.expectedDeadline?.toISOString() ?? "", r.createdAt.toISOString()]));
        }
      }

      await db.$transaction(async (tx) => {
        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.export.csv",
          entityType: "ProductionExport",
          entityId: entity,
          after: { entity, rows: Math.max(0, lines.length - 1) },
        });
      });

      return lines.join("\n");
    });

    const safeName = ["companies", "leads", "projects", "requests"].includes(entity)
      ? entity
      : "requests";

    return new NextResponse("\uFEFF" + csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="neeleh-production-${safeName}.csv"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/export GET]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
