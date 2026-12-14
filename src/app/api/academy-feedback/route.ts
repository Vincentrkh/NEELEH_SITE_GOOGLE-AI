import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerLang } from "@/lib/i18n";
import {
  aggregateAcademyFeedback,
  validateAndNormalizeFeedbackPayload,
} from "@/lib/academy-tour-feedback";

function getTehranDateKey(d = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/**
 * GET /api/academy-feedback
 * Public aggregate-only non-PII stats (participation count & average scores)
 */
export async function GET() {
  try {
    const rows = await db.academyTestFeedback.findMany({
      orderBy: { createdAt: "desc" },
      take: 300,
      select: {
        id: true,
        testerName: true,
        testerRole: true,
        contactInfo: true,
        completedChecklistJson: true,
        checklistTotal: true,
        checklistCompleted: true,
        easeRating: true,
        registrationClarity: true,
        scheduleSelectionClarity: true,
        tourHelpful: true,
        preferredPath: true,
        frictionPointsJson: true,
        mostConfusingStep: true,
        suggestions: true,
        testedDevice: true,
        lang: true,
        status: true,
        adminNote: true,
        createdAt: true,
      },
    });

    const summary = aggregateAcademyFeedback(rows);
    return NextResponse.json({
      totalCount: summary.totalCount,
      avgChecklistPercent: summary.avgChecklistPercent,
      avgRegistrationClarity: summary.avgRegistrationClarity,
      avgEaseRating: summary.avgEaseRating,
    });
  } catch {
    return NextResponse.json(
      { totalCount: 0, avgChecklistPercent: 0, avgRegistrationClarity: 0, avgEaseRating: 0 },
      { status: 200 },
    );
  }
}

/**
 * POST /api/academy-feedback
 * Stores validated visitor QA checklist + registration optimization survey
 */
export async function POST(req: NextRequest) {
  const lang = await getServerLang();
  const fa = lang === "fa";

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: fa ? "ساختار درخواست نامعتبر است." : "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const parsed = validateAndNormalizeFeedbackPayload(rawBody);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: fa ? parsed.errorFa : parsed.errorEn },
      { status: 400 },
    );
  }

  const d = parsed.data;

  try {
    const created = await db.academyTestFeedback.create({
      data: {
        sessionKey: d.sessionKey,
        testerName: d.testerName,
        testerRole: d.testerRole,
        contactInfo: d.contactInfo,
        completedChecklistJson: JSON.stringify(d.completedChecklist),
        checklistTotal: d.checklistTotal,
        checklistCompleted: d.checklistCompleted,
        easeRating: d.easeRating,
        registrationClarity: d.registrationClarity,
        scheduleSelectionClarity: d.scheduleSelectionClarity,
        tourHelpful: d.tourHelpful,
        preferredPath: d.preferredPath,
        frictionPointsJson: JSON.stringify(d.frictionPoints),
        mostConfusingStep: d.mostConfusingStep,
        suggestions: d.suggestions,
        testedDevice: d.testedDevice,
        lang: d.lang,
        pagePath: d.pagePath,
      },
      select: {
        id: true,
        checklistCompleted: true,
        checklistTotal: true,
        createdAt: true,
      },
    });

    await db.analyticsEvent
      .create({
        data: {
          eventName: "academy_test_feedback",
          label: d.preferredPath,
          path: d.pagePath,
          meta: JSON.stringify({
            checklistCompleted: d.checklistCompleted,
            registrationClarity: d.registrationClarity,
            frictionCount: d.frictionPoints.length,
          }),
          sessionKey: d.sessionKey,
          deviceType: d.testedDevice,
          lang: d.lang,
          dateKey: getTehranDateKey(),
        },
      })
      .catch(() => {});

    return NextResponse.json(
      {
        ok: true,
        id: created.id,
        checklistCompleted: created.checklistCompleted,
        checklistTotal: created.checklistTotal,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: fa ? "خطا در ذخیره بازخورد. لطفاً دوباره تلاش کنید." : "Failed to save feedback." },
      { status: 500 },
    );
  }
}
