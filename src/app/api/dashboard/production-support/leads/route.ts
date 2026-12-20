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
  const country = (sp.get("country") ?? "").trim();

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (country) where.companyCountry = country;
  if (q) {
    where.OR = [
      { contactName: { contains: q } },
      { companyName: { contains: q } },
      { businessEmail: { contains: q } },
      { companyCountry: { contains: q } },
    ];
  }

  try {
    const leads = await withProductionSchema(() =>
      db.productionLead.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: 200,
        include: {
          _count: { select: { requests: true } },
          requests: {
            select: {
              id: true,
              referenceCode: true,
              serviceCategory: true,
              workflowStatus: true,
            },
            orderBy: { createdAt: "desc" },
            take: 5,
          },
        },
      }),
    );

    return NextResponse.json({ ok: true, leads });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json(
        { ok: false, error: err.message, code: err.code },
        { status: 503 },
      );
    }
    console.error("[dashboard/production-support/leads GET]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
