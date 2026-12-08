import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { apiMsg } from "@/lib/i18n";
import {
  clampSessionDurationHrs,
  toValidDate,
  validateStudioOperatingWindow,
} from "@/lib/domain/schedule-conflict";
import { clampStudioClassCapacity } from "@/lib/domain/course-stats";
import {
  checkSessionSlotConflict,
  getStudioMasterTimetable,
} from "@/lib/studio-schedule";
import { syncCourseStatsAndStatus } from "@/lib/course-sync";

const ALLOWED_FORMATS = ["IN_PERSON", "HYBRID", "ONLINE_COHORT"];
const ALLOWED_STATUSES = ["SCHEDULED", "OPEN", "FULL", "COMPLETED", "CANCELLED"];

/** لیست سانس‌ها و تقویم یکپارچه فضای آموزشی (ادمین) */
export async function GET(req: NextRequest) {
  const user = await requirePermission("course.view");
  if (!user) {
    return NextResponse.json(
      { error: await apiMsg("دسترسی مجاز نیست", "Not authorized") },
      { status: 403 },
    );
  }

  const courseId = new URL(req.url).searchParams.get("courseId")?.trim() || undefined;
  const [courseSessions, studioTimetable] = await Promise.all([
    courseId
      ? db.courseSession.findMany({
          where: { courseId },
          orderBy: [{ startAt: "asc" }, { date: "asc" }, { order: "asc" }],
          include: {
            _count: {
              select: {
                registrations: { where: { status: { not: "CANCELLED" } } },
              },
            },
          },
        })
      : Promise.resolve([]),
    getStudioMasterTimetable(),
  ]);

  return NextResponse.json({
    sessions: courseSessions,
    studioTimetable,
  });
}

/** افزودن جلسه یا نوبت به دوره با قفل تداخل تک‌مربی و تک‌فضای آموزشی (ادمین) */
export async function POST(req: NextRequest) {
  const admin = await requirePermission("course.update");
  if (!admin) {
    return NextResponse.json(
      { error: await apiMsg("دسترسی مجاز نیست", "Not authorized") },
      { status: 403 },
    );
  }

  let body: {
    courseId?: string;
    title?: string;
    date?: string;
    format?: string;
    startAt?: string;
    endAt?: string;
    capacity?: number | null;
    priceAmount?: number | null;
    locationOrPlatform?: string;
    status?: string;
    registrationDeadline?: string;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: await apiMsg("درخواست نامعتبر است", "Invalid request body") },
      { status: 400 },
    );
  }

  const title = (body.title ?? "").trim().slice(0, 160);
  if (!body.courseId || !title) {
    return NextResponse.json(
      { error: await apiMsg("دوره و عنوان جلسه الزامی است", "Course and session title are required") },
      { status: 400 },
    );
  }

  const course = await db.course.findUnique({
    where: { id: body.courseId },
    select: { id: true, sessionDurationHrs: true },
  });
  if (!course) {
    return NextResponse.json(
      { error: await apiMsg("دوره یافت نشد", "Course not found") },
      { status: 404 },
    );
  }

  const startAt = toValidDate(body.startAt) ?? toValidDate(body.date);
  if (!startAt) {
    return NextResponse.json(
      { error: await apiMsg("تاریخ و ساعت شروع جلسه الزامی است", "Start date and time are required") },
      { status: 400 },
    );
  }

  const defaultDurMs = clampSessionDurationHrs(course.sessionDurationHrs) * 3600_000;
  const parsedEndAt = body.endAt ? toValidDate(body.endAt) : null;
  if (body.endAt && !parsedEndAt) {
    return NextResponse.json(
      { error: await apiMsg("ساعت پایان نامعتبر است", "Invalid end time") },
      { status: 400 },
    );
  }
  const endAt = parsedEndAt ?? new Date(startAt.getTime() + defaultDurMs);

  if (endAt.getTime() <= startAt.getTime()) {
    return NextResponse.json(
      { error: await apiMsg("ساعت پایان باید بعد از ساعت شروع باشد", "End time must be after start time") },
      { status: 400 },
    );
  }

  const format = ALLOWED_FORMATS.includes((body.format ?? "").trim())
    ? body.format!.trim()
    : "IN_PERSON";
  const status = ALLOWED_STATUSES.includes((body.status ?? "").trim())
    ? body.status!.trim()
    : "OPEN";
  const registrationDeadline = body.registrationDeadline
    ? toValidDate(body.registrationDeadline)
    : null;

  if (status !== "CANCELLED" && status !== "COMPLETED") {
    const windowCheck = validateStudioOperatingWindow(startAt, endAt);
    if (!windowCheck.ok) {
      return NextResponse.json(
        { error: await apiMsg(windowCheck.messageFa, windowCheck.messageEn) },
        { status: 400 },
      );
    }
  }

  const txResult = await db.$transaction(async (tx) => {
    if (status !== "CANCELLED" && status !== "COMPLETED") {
      const check = await checkSessionSlotConflict({
        tx,
        courseId: course.id,
        startAt,
        endAt,
        ignoreSameCourse: false,
      });
      if (!check.ok) {
        return { conflict: check } as const;
      }
    }

    const count = await tx.courseSession.count({ where: { courseId: course.id } });
    const session = await tx.courseSession.create({
      data: {
        courseId: course.id,
        title,
        date: startAt,
        format,
        startAt,
        endAt,
        capacity:
          typeof body.capacity === "number" && body.capacity > 0
            ? clampStudioClassCapacity(body.capacity)
            : null,
        priceAmount:
          typeof body.priceAmount === "number" && body.priceAmount >= 0
            ? Math.floor(body.priceAmount)
            : null,
        locationOrPlatform: body.locationOrPlatform?.trim().slice(0, 160) || null,
        status,
        registrationDeadline,
        order: count,
      },
    });
    await syncCourseStatsAndStatus(tx, course.id);
    return { session } as const;
  });

  if ("conflict" in txResult) {
    return NextResponse.json(
      {
        error: await apiMsg(txResult.conflict.messageFa, txResult.conflict.messageEn),
        conflict: {
          courseId: txResult.conflict.conflict.conflict.courseId,
          courseTitle: txResult.conflict.conflict.conflict.courseTitle,
          sessionId: txResult.conflict.conflict.conflict.id,
          startAt: txResult.conflict.conflict.conflictStart.toISOString(),
          endAt: txResult.conflict.conflict.conflictEnd.toISOString(),
        },
      },
      { status: 409 },
    );
  }

  return NextResponse.json({ ok: true, session: txResult.session });
}
