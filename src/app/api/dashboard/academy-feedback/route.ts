import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { apiMsg } from "@/lib/i18n";
import {
  aggregateAcademyFeedback,
  isValidFeedbackStatus,
  safeParseStringArray,
} from "@/lib/academy-tour-feedback";

/**
 * GET /api/dashboard/academy-feedback
 * Protected Academy admin analytics + visitor test feedback list
 */
export async function GET(req: Request) {
  const user = await requirePermission("registration.view");
  if (!user) {
    return NextResponse.json(
      { error: await apiMsg("دسترسی مجاز نیست", "Not authorized") },
      { status: 403 },
    );
  }

  const url = new URL(req.url);
  const statusParam = url.searchParams.get("status");
  const q = url.searchParams.get("q")?.trim() || "";

  const allRows = await db.academyTestFeedback.findMany({
    orderBy: { createdAt: "desc" },
    take: 500,
  });

  const summary = aggregateAcademyFeedback(allRows);

  const filtered = allRows.filter((row) => {
    if (statusParam && isValidFeedbackStatus(statusParam) && row.status !== statusParam) {
      return false;
    }
    if (q) {
      const needle = q.toLowerCase();
      const hay = [
        row.testerName ?? "",
        row.contactInfo ?? "",
        row.mostConfusingStep ?? "",
        row.suggestions ?? "",
        row.adminNote ?? "",
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });

  const items = filtered.map((row) => ({
    id: row.id,
    testerName: row.testerName,
    testerRole: row.testerRole,
    contactInfo: row.contactInfo,
    completedChecklist: safeParseStringArray(row.completedChecklistJson),
    checklistTotal: row.checklistTotal,
    checklistCompleted: row.checklistCompleted,
    easeRating: row.easeRating,
    registrationClarity: row.registrationClarity,
    scheduleSelectionClarity: row.scheduleSelectionClarity,
    tourHelpful: row.tourHelpful,
    preferredPath: row.preferredPath,
    frictionPoints: safeParseStringArray(row.frictionPointsJson),
    mostConfusingStep: row.mostConfusingStep,
    suggestions: row.suggestions,
    testedDevice: row.testedDevice,
    lang: row.lang,
    pagePath: row.pagePath,
    status: row.status,
    adminNote: row.adminNote,
    createdAt: row.createdAt,
  }));

  return NextResponse.json({ summary, items });
}
