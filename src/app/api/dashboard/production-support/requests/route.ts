import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { PERMISSIONS, hasPermission } from "@/lib/permissions";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const canView =
    user.roles.includes("ADMIN") ||
    hasPermission(user.permissions, PERMISSIONS.PRODUCTION_VIEW);
  if (!canView) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const sp = req.nextUrl.searchParams;
  const q = (sp.get("q") ?? "").trim();
  const status = (sp.get("status") ?? "").trim();
  const service = (sp.get("service") ?? "").trim();
  const country = (sp.get("country") ?? "").trim();

  const where: Record<string, unknown> = { archivedAt: null };
  if (status) where.workflowStatus = status;
  if (service) where.serviceCategory = service;
  if (country) where.projectCountry = country;
  if (q) {
    where.OR = [
      { referenceCode: { contains: q } },
      { softwareAndVersion: { contains: q } },
      { projectDescription: { contains: q } },
      { lead: { companyName: { contains: q } } },
      { lead: { contactName: { contains: q } } },
      { lead: { businessEmail: { contains: q } } },
    ];
  }

  try {
    const requests = await withProductionSchema(() =>
      db.productionRequest.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: 200,
        include: {
          lead: {
            select: {
              id: true,
              contactName: true,
              companyName: true,
              businessEmail: true,
              companyCountry: true,
              preferredContactMethod: true,
              source: true,
              status: true,
            },
          },
          assignedTo: { select: { id: true, name: true, nameEn: true } },
          _count: {
            select: {
              proposals: { where: { archivedAt: null } },
              activities: true,
            },
          },
        },
      }),
    );

    return NextResponse.json({ ok: true, requests });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json(
        { ok: false, error: err.message, code: err.code },
        { status: 503 },
      );
    }
    console.error("[dashboard/production-support/requests GET]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
