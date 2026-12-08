import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAnalyticsReport, type AnalyticsTimeframe } from "@/lib/analytics";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const canView = user.roles.some((r) => ["ADMIN", "EDITOR"].includes(r));
  if (!canView) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const sp = req.nextUrl.searchParams;
  const rawDays = Number.parseInt(sp.get("days") ?? "7", 10);
  const days: AnalyticsTimeframe =
    rawDays === 1 || rawDays === 7 || rawDays === 30 || rawDays === 0 ? rawDays : 7;

  const pathFilter = (sp.get("path") ?? "").slice(0, 120);
  const fromFilter = (sp.get("from") ?? "").slice(0, 120);

  const report = await getAnalyticsReport({ days, pathFilter, fromFilter });
  return NextResponse.json(report);
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const sp = req.nextUrl.searchParams;
  const scope = sp.get("scope") ?? "older30";

  let deletedCount = 0;
  if (scope === "all") {
    const res = await db.pageVisit.deleteMany({});
    deletedCount = res.count;
  } else {
    const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const res = await db.pageVisit.deleteMany({
      where: { createdAt: { lt: cutoff } },
    });
    deletedCount = res.count;
  }

  await db.auditLog
    .create({
      data: {
        actorId: admin.id,
        action: "ANALYTICS_PRUNE",
        entityType: "PageVisit",
        entityId: scope,
        afterJson: JSON.stringify({ deletedCount, scope }),
      },
    })
    .catch(() => {});

  return NextResponse.json({ ok: true, deletedCount });
}
