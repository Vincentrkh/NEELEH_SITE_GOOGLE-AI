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
import { checkSessionSlotConflict } from "@/lib/studio-schedule";
import { syncCourseStatsAndStatus } from "@/lib/course-sync";

const ALLOWED_FORMATS = ["IN_PERSON", "HYBRID", "ONLINE_COHORT"];
const ALLOWED_STATUSES = ["SCHEDULED", "OPEN", "FULL", "COMPLETED", "CANCELLED"];

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await requirePermission("course.update");
  if (!admin) {
    return NextResponse.json(
      { error: await apiMsg("دسترسی مجاز نیست", "Not authorized") },
      { status: 403 },
    );
  }

  const { id } = await params;
  const existing = await db.courseSession.findUnique({
    where: { id },
    include: { course: { select: { id: true, sessionDurationHrs: true } } },
  });
  if (!existing) {
    return NextResponse.json(
      { error: await apiMsg("جلسه یافت نشد", "Session not found") },
      { status: 404 },
    );
  }

  let body: {
    title?: string;
    startAt?: string;
    endAt?: string;
    format?: string;
    status?: string;
    capacity?: number | null;
    locationOrPlatform?: string | null;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: await apiMsg("درخواست نامعتبر است", "Invalid request body") },
      { status: 400 },
    );
  }

  const nextStart =
    body.startAt !== undefined
      ? toValidDate(body.startAt)
      : existing.startAt ?? existing.date;
  if (!nextStart) {
    return NextResponse.json(
      { error: await apiMsg("تاریخ شروع نامعتبر است", "Invalid start date") },
      { status: 400 },
    );
  }

  const defaultDurMs =
    clampSessionDurationHrs(existing.course.sessionDurationHrs) * 3600_000;
  let nextEnd: Date;
  if (body.endAt !== undefined) {
    const parsedEnd = toValidDate(body.endAt);
    if (!parsedEnd) {
      return NextResponse.json(
        { error: await apiMsg("ساعت پایان نامعتبر است", "Invalid end time") },
        { status: 400 },
      );
    }
    nextEnd = parsedEnd;
  } else if (existing.endAt && body.startAt === undefined) {
    nextEnd = existing.endAt;
  } else {
    nextEnd = new Date(nextStart.getTime() + defaultDurMs);
  }

  if (nextEnd.getTime() <= nextStart.getTime()) {
    return NextResponse.json(
      { error: await apiMsg("ساعت پایان باید بعد از ساعت شروع باشد", "End time must be after start time") },
      { status: 400 },
    );
  }

  const nextStatus =
    body.status && ALLOWED_STATUSES.includes(body.status.trim())
      ? body.status.trim()
      : existing.status;

  const nextFormat =
    body.format && ALLOWED_FORMATS.includes(body.format.trim())
      ? body.format.trim()
      : existing.format ?? "IN_PERSON";

  if (nextStatus !== "CANCELLED" && nextStatus !== "COMPLETED") {
    const windowCheck = validateStudioOperatingWindow(nextStart, nextEnd);
    if (!windowCheck.ok) {
      return NextResponse.json(
        { error: await apiMsg(windowCheck.messageFa, windowCheck.messageEn) },
        { status: 400 },
      );
    }
  }

  const txResult = await db.$transaction(async (tx) => {
    if (nextStatus !== "CANCELLED" && nextStatus !== "COMPLETED") {
      const check = await checkSessionSlotConflict({
        tx,
        courseId: existing.courseId,
        startAt: nextStart,
        endAt: nextEnd,
        excludeSessionId: existing.id,
        ignoreSameCourse: false,
      });
      if (!check.ok) {
        return { conflict: check } as const;
      }
    }

    const updated = await tx.courseSession.update({
      where: { id: existing.id },
      data: {
        ...(body.title !== undefined ? { title: body.title.trim().slice(0, 160) || existing.title } : {}),
        startAt: nextStart,
        date: nextStart,
        endAt: nextEnd,
        format: nextFormat,
        status: nextStatus,
        ...(body.capacity !== undefined
          ? {
              capacity:
                typeof body.capacity === "number" && body.capacity > 0
                  ? clampStudioClassCapacity(body.capacity)
                  : null,
            }
          : {}),
        ...(body.locationOrPlatform !== undefined
          ? { locationOrPlatform: body.locationOrPlatform?.trim().slice(0, 160) || null }
          : {}),
      },
    });
    await syncCourseStatsAndStatus(tx, existing.courseId);
    return { session: updated } as const;
  });

  if ("conflict" in txResult) {
    return NextResponse.json(
      { error: await apiMsg(txResult.conflict.messageFa, txResult.conflict.messageEn) },
      { status: 409 },
    );
  }

  return NextResponse.json({ ok: true, session: txResult.session });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await requirePermission("course.update");
  if (!admin) {
    return NextResponse.json(
      { error: await apiMsg("دسترسی مجاز نیست", "Not authorized") },
      { status: 403 },
    );
  }

  const { id } = await params;
  try {
    const existing = await db.courseSession.findUnique({
      where: { id },
      select: { id: true, courseId: true },
    });
    if (!existing) {
      return NextResponse.json(
        { error: await apiMsg("جلسه یافت نشد", "Session not found") },
        { status: 404 },
      );
    }
    await db.courseSession.delete({ where: { id } });
    await syncCourseStatsAndStatus(db, existing.courseId);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: await apiMsg("جلسه یافت نشد", "Session not found") },
      { status: 404 },
    );
  }
}
