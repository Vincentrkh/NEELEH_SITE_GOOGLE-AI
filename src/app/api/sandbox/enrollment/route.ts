import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiMsg } from "@/lib/i18n";
import { generateTrackingCode } from "@/lib/domain/academy-rules";
import {
  buildCrossAccountForbiddenPayload,
  isOwnSandboxAccount,
  requireSandboxStudent,
} from "@/lib/sandbox-auth";
import {
  ensureSandboxProgressRows,
  summarizeSandboxProgress,
} from "@/lib/sandbox-service";

/**
 * GET /api/sandbox/enrollment/ — بررسی وضعیت ثبت‌نام‌های آزمایشی دانشجو
 * POST /api/sandbox/enrollment/ — ثبت درخواست ثبت‌نام آزمایشی در یک دوره
 * DELETE /api/sandbox/enrollment/ — لغو ثبت‌نام آزمایشی توسط خود دانشجو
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
      buildCrossAccountForbiddenPayload("ثبت‌نام‌ها", "enrollments"),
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
        buildCrossAccountForbiddenPayload("ثبت‌نام", "enrollment"),
        { status: 403 },
      );
    }
  }

  const where: {
    accountId: string;
    id?: string;
    course?: { slug: string };
  } = { accountId: student.id };

  if (enrollmentId) where.id = enrollmentId;
  if (courseSlug) where.course = { slug: courseSlug };

  const enrollments = await db.sandboxEnrollment.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      course: {
        select: {
          id: true,
          slug: true,
          title: true,
          titleEn: true,
          tier: true,
          category: true,
          durationHrs: true,
          price: true,
        },
      },
      progress: {
        orderBy: { order: "asc" },
      },
    },
  });

  return NextResponse.json({
    ok: true,
    environment: "SANDBOX",
    total: enrollments.length,
    enrollments: enrollments.map((e) => {
      const progressSummary = summarizeSandboxProgress(e.progress);
      return {
        id: e.id,
        trackingCode: e.trackingCode,
        status: e.status,
        paymentStatus: e.paymentStatus,
        priceSnapshot: e.priceSnapshot,
        note: e.note,
        approvedVia: e.approvedVia,
        confirmedAt: e.confirmedAt ? e.confirmedAt.toISOString() : null,
        createdAt: e.createdAt.toISOString(),
        course: e.course,
        progressPercent: progressSummary.progressPercent,
        completedModules: progressSummary.completedModules,
        totalModules: progressSummary.totalModules,
      };
    }),
  });
}

type EnrollBody = {
  accountId?: string;
  courseSlug?: string;
  note?: string;
};

export async function POST(req: NextRequest) {
  const student = await requireSandboxStudent(req);
  if (!student) {
    return NextResponse.json(
      { error: await apiMsg("احراز هویت سندباکس انجام نشده است", "Sandbox authentication required") },
      { status: 401 },
    );
  }

  let body: EnrollBody;
  try {
    body = (await req.json()) as EnrollBody;
  } catch {
    return NextResponse.json(
      { error: await apiMsg("بدنه JSON نامعتبر است", "Invalid JSON body") },
      { status: 400 },
    );
  }

  if (!isOwnSandboxAccount(student.id, typeof body.accountId === "string" ? body.accountId : "")) {
    return NextResponse.json(
      buildCrossAccountForbiddenPayload("ثبت‌نام", "enrollment"),
      { status: 403 },
    );
  }

  const courseSlug = String(body.courseSlug ?? "").trim();
  const note = String(body.note ?? "").trim().slice(0, 500);
  if (!courseSlug) {
    return NextResponse.json(
      { error: await apiMsg("شناسه دوره (courseSlug) الزامی است", "courseSlug is required") },
      { status: 400 },
    );
  }

  const course = await db.course.findFirst({
    where: { slug: courseSlug, published: true },
    select: { id: true, slug: true, title: true, price: true },
  });
  if (!course) {
    return NextResponse.json(
      { error: await apiMsg("دوره موردنظر یافت نشد", "Published course not found") },
      { status: 404 },
    );
  }

  const existing = await db.sandboxEnrollment.findUnique({
    where: {
      accountId_courseId: { accountId: student.id, courseId: course.id },
    },
  });

  if (existing && existing.status !== "CANCELLED") {
    return NextResponse.json(
      {
        error: await apiMsg(
          "قبلاً برای این دوره در سندباکس ثبت‌نام کرده‌اید",
          "You already have an active sandbox enrollment for this course",
        ),
        enrollmentId: existing.id,
        status: existing.status,
      },
      { status: 409 },
    );
  }

  const trackingCode = generateTrackingCode("SBX", course.slug);
  const enrollment = existing
    ? await db.sandboxEnrollment.update({
        where: { id: existing.id },
        data: {
          status: "PENDING",
          paymentStatus: "UNPAID",
          priceSnapshot: course.price,
          note: note || null,
          approvedVia: null,
          confirmedAt: null,
        },
      })
    : await db.sandboxEnrollment.create({
        data: {
          accountId: student.id,
          courseId: course.id,
          trackingCode,
          status: "PENDING",
          paymentStatus: "UNPAID",
          priceSnapshot: course.price,
          note: note || null,
        },
      });

  await ensureSandboxProgressRows(enrollment.id, course.id);

  await db.sandboxMessage.create({
    data: {
      accountId: student.id,
      courseId: course.id,
      title: `درخواست ثبت‌نام در ${course.title}`,
      body: `ثبت‌نام آزمایشی شما با کد پیگیری ${enrollment.trackingCode} ثبت شد و در وضعیت در انتظار تأیید قرار دارد.`,
      category: "ENROLLMENT",
    },
  });

  return NextResponse.json(
    {
      ok: true,
      environment: "SANDBOX",
      enrollment: {
        id: enrollment.id,
        courseSlug: course.slug,
        courseTitle: course.title,
        trackingCode: enrollment.trackingCode,
        status: enrollment.status,
        paymentStatus: enrollment.paymentStatus,
        priceSnapshot: enrollment.priceSnapshot,
      },
    },
    { status: 201 },
  );
}

export async function DELETE(req: NextRequest) {
  const student = await requireSandboxStudent(req);
  if (!student) {
    return NextResponse.json(
      { error: await apiMsg("احراز هویت سندباکس انجام نشده است", "Sandbox authentication required") },
      { status: 401 },
    );
  }

  const url = new URL(req.url);
  let enrollmentId = url.searchParams.get("enrollmentId")?.trim() ?? "";
  let requestedAccountId = url.searchParams.get("accountId")?.trim() ?? "";

  if (!enrollmentId || !requestedAccountId) {
    try {
      const body = (await req.json()) as { enrollmentId?: string; accountId?: string };
      if (!enrollmentId) enrollmentId = String(body.enrollmentId ?? "").trim();
      if (!requestedAccountId) requestedAccountId = String(body.accountId ?? "").trim();
    } catch {
      // ignore empty body
    }
  }

  if (!isOwnSandboxAccount(student.id, requestedAccountId)) {
    return NextResponse.json(
      buildCrossAccountForbiddenPayload("ثبت‌نام", "enrollment"),
      { status: 403 },
    );
  }

  if (!enrollmentId) {
    return NextResponse.json(
      { error: await apiMsg("شناسه ثبت‌نام (enrollmentId) الزامی است", "enrollmentId is required") },
      { status: 400 },
    );
  }

  const existing = await db.sandboxEnrollment.findUnique({
    where: { id: enrollmentId },
  });
  if (!existing) {
    return NextResponse.json(
      { error: await apiMsg("ثبت‌نام آزمایشی یافت نشد", "Sandbox enrollment not found") },
      { status: 404 },
    );
  }
  if (existing.accountId !== student.id) {
    return NextResponse.json(
      buildCrossAccountForbiddenPayload("ثبت‌نام", "enrollment"),
      { status: 403 },
    );
  }

  const updated = await db.sandboxEnrollment.update({
    where: { id: existing.id },
    data: { status: "CANCELLED" },
  });

  return NextResponse.json({
    ok: true,
    environment: "SANDBOX",
    enrollmentId: updated.id,
    status: updated.status,
  });
}
