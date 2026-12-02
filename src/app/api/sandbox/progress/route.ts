import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiMsg } from "@/lib/i18n";
import {
  buildCrossAccountForbiddenPayload,
  isOwnSandboxAccount,
  requireSandboxStudent,
} from "@/lib/sandbox-auth";
import {
  ensureSandboxProgressRows,
  summarizeSandboxProgress,
} from "@/lib/sandbox-service";

export const dynamic = "force-dynamic";

/**
 * GET /api/sandbox/progress/ — مشاهده پیشرفت سرفصل‌های دوره‌های دانشجو در سندباکس
 * POST /api/sandbox/progress/ — ثبت تکمیل یا لغو تکمیل یک سرفصل برای ثبت‌نام تاییدشده
 */
export async function GET(req: NextRequest) {
  const student = await requireSandboxStudent(req);
  if (!student) {
    return NextResponse.json(
      { error: await apiMsg("احراز هویت سندباکس انجام نشده است", "Sandbox authentication required") },
      { status: 401 },
    );
  }

  const url = new URL(req.url);
  const requestedAccountId = url.searchParams.get("accountId")?.trim();
  if (!isOwnSandboxAccount(student.id, requestedAccountId)) {
    return NextResponse.json(
      buildCrossAccountForbiddenPayload("پیشرفت دوره", "course progress"),
      { status: 403 },
    );
  }

  const enrollmentId = url.searchParams.get("enrollmentId")?.trim();
  const courseSlug = url.searchParams.get("courseSlug")?.trim();

  if (enrollmentId) {
    const ownerCheck = await db.sandboxEnrollment.findUnique({
      where: { id: enrollmentId },
      select: { accountId: true },
    });
    if (ownerCheck && ownerCheck.accountId !== student.id) {
      return NextResponse.json(
        buildCrossAccountForbiddenPayload("پیشرفت دوره", "course progress"),
        { status: 403 },
      );
    }
  }

  const enrollments = await db.sandboxEnrollment.findMany({
    where: {
      accountId: student.id,
      status: { not: "CANCELLED" },
      ...(enrollmentId ? { id: enrollmentId } : {}),
      ...(courseSlug ? { course: { slug: courseSlug } } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      course: {
        select: {
          id: true,
          slug: true,
          title: true,
          titleEn: true,
          durationHrs: true,
        },
      },
    },
  });

  const coursesProgress = await Promise.all(
    enrollments.map(async (enr) => {
      const rows = await ensureSandboxProgressRows(enr.id, enr.course.id);
      const summary = summarizeSandboxProgress(rows);
      return {
        enrollmentId: enr.id,
        trackingCode: enr.trackingCode,
        enrollmentStatus: enr.status,
        course: enr.course,
        ...summary,
        examEligible: enr.status === "CONFIRMED" && summary.examEligible,
      };
    }),
  );

  return NextResponse.json({
    ok: true,
    environment: "SANDBOX",
    total: coursesProgress.length,
    courses: coursesProgress,
  });
}

type UpdateProgressBody = {
  accountId?: string;
  enrollmentId?: string;
  courseSlug?: string;
  moduleKey?: string;
  completed?: boolean;
};

export async function POST(req: NextRequest) {
  const student = await requireSandboxStudent(req);
  if (!student) {
    return NextResponse.json(
      { error: await apiMsg("احراز هویت سندباکس انجام نشده است", "Sandbox authentication required") },
      { status: 401 },
    );
  }

  let body: UpdateProgressBody;
  try {
    body = (await req.json()) as UpdateProgressBody;
  } catch {
    return NextResponse.json(
      { error: await apiMsg("بدنه JSON نامعتبر است", "Invalid JSON body") },
      { status: 400 },
    );
  }

  const requestedAccountId =
    typeof body.accountId === "string" ? body.accountId.trim() : "";
  if (!isOwnSandboxAccount(student.id, requestedAccountId)) {
    return NextResponse.json(
      buildCrossAccountForbiddenPayload("پیشرفت دوره", "course progress"),
      { status: 403 },
    );
  }

  const enrollmentId = String(body.enrollmentId ?? "").trim();
  const courseSlug = String(body.courseSlug ?? "").trim();
  const moduleKey = String(body.moduleKey ?? "").trim();
  const completed = body.completed !== false;

  if (enrollmentId) {
    const ownerCheck = await db.sandboxEnrollment.findUnique({
      where: { id: enrollmentId },
      select: { accountId: true },
    });
    if (ownerCheck && ownerCheck.accountId !== student.id) {
      return NextResponse.json(
        buildCrossAccountForbiddenPayload("پیشرفت دوره", "course progress"),
        { status: 403 },
      );
    }
  }

  const enrollment = await db.sandboxEnrollment.findFirst({
    where: {
      accountId: student.id,
      ...(enrollmentId
        ? { id: enrollmentId }
        : courseSlug
          ? { course: { slug: courseSlug } }
          : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      course: { select: { id: true, slug: true, title: true } },
    },
  });

  if (!enrollment) {
    return NextResponse.json(
      { error: await apiMsg("ثبت‌نام آزمایشی یافت نشد", "Sandbox enrollment not found") },
      { status: 404 },
    );
  }

  if (enrollment.status !== "CONFIRMED") {
    return NextResponse.json(
      {
        error: await apiMsg(
          "برای ثبت پیشرفت، ابتدا ثبت‌نام آزمایشی باید از مسیر Approval تایید شود.",
          "Enrollment must be CONFIRMED via Approval before recording progress.",
        ),
      },
      { status: 403 },
    );
  }

  const rows = await ensureSandboxProgressRows(enrollment.id, enrollment.course.id);
  const target =
    (moduleKey ? rows.find((r) => r.moduleKey === moduleKey) : undefined) ??
    rows.find((r) => r.completed !== completed) ??
    rows[0];

  if (!target) {
    return NextResponse.json(
      { error: await apiMsg("سرفصل موردنظر یافت نشد", "Target progress module not found") },
      { status: 404 },
    );
  }

  await db.sandboxProgress.update({
    where: { id: target.id },
    data: {
      completed,
      completedAt: completed ? new Date() : null,
    },
  });

  const freshRows = await db.sandboxProgress.findMany({
    where: { enrollmentId: enrollment.id },
    orderBy: { order: "asc" },
  });
  const summary = summarizeSandboxProgress(freshRows);

  if (completed && summary.progressPercent === 100) {
    await db.sandboxMessage.create({
      data: {
        accountId: student.id,
        courseId: enrollment.course.id,
        title: `تکمیل ۱۰۰٪ دوره ${enrollment.course.title}`,
        body: "تبریک! تمام سرفصل‌های آزمایشی این دوره تکمیل شد و شرط شرکت در آزمون آزمایشی فعال است.",
        category: "PROGRESS",
      },
    });
  }

  return NextResponse.json({
    ok: true,
    environment: "SANDBOX",
    enrollmentId: enrollment.id,
    course: enrollment.course,
    updatedModuleKey: target.moduleKey,
    ...summary,
    examEligible: summary.examEligible,
  });
}
