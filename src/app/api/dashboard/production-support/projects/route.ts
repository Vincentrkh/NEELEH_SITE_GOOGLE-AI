import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { PERMISSIONS } from "@/lib/permissions";
import { hasProductionAccess } from "@/lib/production-support-auth";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasProductionAccess(user, PERMISSIONS.PRODUCTION_VIEW)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const sp = req.nextUrl.searchParams;
  const q = (sp.get("q") ?? "").trim();
  const status = (sp.get("status") ?? "").trim();
  const managerId = (sp.get("managerId") ?? "").trim();

  const where: Record<string, unknown> = { archivedAt: null };
  if (status) where.status = status;
  if (managerId) where.managerId = managerId;
  if (q) {
    where.OR = [
      { projectCode: { contains: q } },
      { title: { contains: q } },
      { company: { name: { contains: q } } },
    ];
  }

  try {
    const projects = await withProductionSchema(() =>
      db.productionProject.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: 250,
        include: {
          company: { select: { id: true, name: true, country: true } },
          manager: { select: { id: true, name: true, nameEn: true } },
          sourceRequest: { select: { id: true, referenceCode: true } },
          acceptedProposal: { select: { id: true, proposalNumber: true } },
          _count: {
            select: {
              tasks: { where: { archivedAt: null } },
              deliverables: { where: { archivedAt: null } },
              qcReviews: true,
              paymentRecords: true,
            },
          },
        },
      }),
    );

    return NextResponse.json({ ok: true, projects });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/projects GET]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
