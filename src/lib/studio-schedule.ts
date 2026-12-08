import { Prisma, type PrismaClient } from "@prisma/client";
import { db } from "./db";
import {
  addDaysToTehranDateKey,
  buildDailyStudioAvailability,
  clampSessionDurationHrs,
  findNextAvailableStudioSlot,
  findSessionScheduleConflict,
  findStudentScheduleConflict,
  formatTehranDateHeader,
  formatTehranTimeRange,
  getTehranDateKey,
  getTehranTimeParts,
  resolveSessionInterval,
  type DailyStudioSlot,
  type ScheduledSessionLike,
  type SessionConflictMatch,
  type StudioDayView,
  type StudioMasterItem,
} from "./domain/schedule-conflict";

export type { StudioDayView, StudioMasterItem };

type DbClient = PrismaClient | Prisma.TransactionClient;

export async function loadOccupiedStudioSlots(
  client: DbClient = db,
): Promise<ScheduledSessionLike[]> {
  const [sessions, scheduledRegs] = await Promise.all([
    client.courseSession.findMany({
      where: {
        status: { notIn: ["CANCELLED", "COMPLETED"] },
      },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            titleEn: true,
            slug: true,
            sessionDurationHrs: true,
          },
        },
      },
      orderBy: [{ startAt: "asc" }, { date: "asc" }],
    }),
    client.registration.findMany({
      where: {
        status: { not: "CANCELLED" },
        sessionId: null,
        scheduleStartDate: { not: null },
      },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            titleEn: true,
            slug: true,
            sessionDurationHrs: true,
          },
        },
      },
    }),
  ]);

  const items: ScheduledSessionLike[] = sessions.map((s) => ({
    id: s.id,
    courseId: s.courseId,
    courseTitle: s.course.title,
    courseTitleEn: s.course.titleEn,
    courseSlug: s.course.slug,
    title: s.title,
    startAt: s.startAt,
    date: s.date,
    endAt: s.endAt,
    sessionDurationHrs: s.course.sessionDurationHrs,
    status: s.status,
    format: s.format,
  }));

  // Deduplicate un-sessioned confirmed/pending registrations by (courseId, startMs)
  const seenKeys = new Set<string>();
  for (const r of scheduledRegs) {
    if (!r.scheduleStartDate) continue;
    const parts = getTehranTimeParts(r.scheduleStartDate);
    // Ignore pure date-only midnight markers created without a clock slot
    if (parts.hour === 0 && parts.minute === 0) continue;
    const key = `${r.courseId}:${r.scheduleStartDate.getTime()}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    items.push({
      id: `reg-slot-${r.id}`,
      courseId: r.courseId,
      courseTitle: r.course.title,
      courseTitleEn: r.course.titleEn,
      courseSlug: r.course.slug,
      title: r.course.title,
      startAt: r.scheduleStartDate,
      date: r.scheduleStartDate,
      endAt: null,
      sessionDurationHrs: clampSessionDurationHrs(
        r.sessionHours ?? r.course.sessionDurationHrs,
      ),
      status: r.status === "CONFIRMED" ? "OPEN" : "SCHEDULED",
      format: "IN_PERSON",
    });
  }

  return items;
}

export function formatConflictMessages(match: SessionConflictMatch): {
  messageFa: string;
  messageEn: string;
} {
  const courseNameFa = match.conflict.courseTitle || "دوره دیگر";
  const courseNameEn = match.conflict.courseTitleEn || match.conflict.courseTitle || "another course";
  const partsFa = formatTehranTimeRange(match.conflictStart, match.conflictEnd, "fa");
  const partsEn = formatTehranTimeRange(match.conflictStart, match.conflictEnd, "en");
  const dateKey = getTehranDateKey(match.conflictStart);
  const dayFa = formatTehranDateHeader(dateKey, "fa");
  const dayEn = formatTehranDateHeader(dateKey, "en");

  return {
    messageFa: `تداخل زمانی در فضای آموزشی و برنامه مربی: دوره «${courseNameFa}» در تاریخ ${dayFa} (ساعت ${partsFa}) قبلاً رزرو شده است. به‌دلیل تک‌مربی و تک‌کلاس بودن آکادمی، امکان برگزاری هم‌زمان دو کلاس وجود ندارد.`,
    messageEn: `Studio schedule conflict: "${courseNameEn}" is already scheduled on ${dayEn} (${partsEn}). Only one class can run at a time with our single instructor and classroom.`,
  };
}

export async function checkSessionSlotConflict(params: {
  tx?: DbClient;
  courseId: string;
  startAt: Date;
  endAt: Date;
  excludeSessionId?: string;
  ignoreSameCourse?: boolean;
}): Promise<
  | { ok: true }
  | { ok: false; messageFa: string; messageEn: string; conflict: SessionConflictMatch }
> {
  const client = params.tx ?? db;
  const occupied = await loadOccupiedStudioSlots(client);
  const match = findSessionScheduleConflict(
    {
      courseId: params.courseId,
      startAt: params.startAt,
      endAt: params.endAt,
      sessionId: params.excludeSessionId,
    },
    occupied,
    {
      excludeSessionId: params.excludeSessionId,
      ignoreSameCourse: params.ignoreSameCourse ?? false,
    },
  );

  if (!match) return { ok: true };

  const { messageFa, messageEn } = formatConflictMessages(match);
  return { ok: false, messageFa, messageEn, conflict: match };
}

export async function checkStudentEnrollmentOverlap(params: {
  tx?: DbClient;
  studentId: string;
  courseId: string;
  candidateStart: Date;
  candidateEnd: Date;
}): Promise<
  | { ok: true }
  | { ok: false; messageFa: string; messageEn: string; conflict: SessionConflictMatch }
> {
  const client = params.tx ?? db;
  const regs = await client.registration.findMany({
    where: {
      studentId: params.studentId,
      status: { not: "CANCELLED" },
      courseId: { not: params.courseId },
    },
    include: {
      course: {
        select: {
          id: true,
          title: true,
          titleEn: true,
          sessionDurationHrs: true,
          sessions: {
            where: { status: { notIn: ["CANCELLED", "COMPLETED"] } },
          },
        },
      },
      session: true,
    },
  });

  const normalized = regs.map((r) => {
    const sessions: ScheduledSessionLike[] = [];
    if (r.session) {
      sessions.push({
        id: r.session.id,
        courseId: r.courseId,
        courseTitle: r.course.title,
        courseTitleEn: r.course.titleEn,
        title: r.session.title,
        startAt: r.session.startAt,
        date: r.session.date,
        endAt: r.session.endAt,
        sessionDurationHrs: r.sessionHours ?? r.course.sessionDurationHrs,
        status: r.session.status,
      });
    } else if (r.scheduleStartDate) {
      const p = getTehranTimeParts(r.scheduleStartDate);
      if (p.hour !== 0 || p.minute !== 0) {
        sessions.push({
          id: `reg-${r.id}`,
          courseId: r.courseId,
          courseTitle: r.course.title,
          courseTitleEn: r.course.titleEn,
          title: r.course.title,
          startAt: r.scheduleStartDate,
          date: r.scheduleStartDate,
          endAt: null,
          sessionDurationHrs: r.sessionHours ?? r.course.sessionDurationHrs,
          status: "OPEN",
        });
      }
    } else {
      for (const cs of r.course.sessions) {
        sessions.push({
          id: cs.id,
          courseId: r.courseId,
          courseTitle: r.course.title,
          courseTitleEn: r.course.titleEn,
          title: cs.title,
          startAt: cs.startAt,
          date: cs.date,
          endAt: cs.endAt,
          sessionDurationHrs: r.course.sessionDurationHrs,
          status: cs.status,
        });
      }
    }

    return {
      registrationId: r.id,
      courseId: r.courseId,
      courseTitle: r.course.title,
      courseTitleEn: r.course.titleEn,
      registrationStatus: r.status,
      sessions,
    };
  });

  const match = findStudentScheduleConflict(
    {
      courseId: params.courseId,
      startAt: params.candidateStart,
      endAt: params.candidateEnd,
    },
    normalized,
  );

  if (!match) return { ok: true };

  const courseFa = match.conflict.courseTitle || "دوره قبلی";
  const courseEn = match.conflict.courseTitleEn || match.conflict.courseTitle || "another course";
  const rangeFa = formatTehranTimeRange(match.conflictStart, match.conflictEnd, "fa");
  const rangeEn = formatTehranTimeRange(match.conflictStart, match.conflictEnd, "en");
  const dateKey = getTehranDateKey(match.conflictStart);
  const dayFa = formatTehranDateHeader(dateKey, "fa");
  const dayEn = formatTehranDateHeader(dateKey, "en");

  return {
    ok: false,
    messageFa: `شما هم‌اکنون در دوره «${courseFa}» در تاریخ ${dayFa} (ساعت ${rangeFa}) ثبت‌نام فعال دارید و نمی‌توانید هم‌زمان در دو کلاس شرکت کنید.`,
    messageEn: `You already have an active enrollment in "${courseEn}" on ${dayEn} (${rangeEn}), which overlaps this class time.`,
    conflict: match,
  };
}

export async function buildUpcomingStudioDays(params: {
  daysCount?: number;
  startDateKey?: string;
  durationHrs?: number | null;
  currentCourseId?: string | null;
}): Promise<StudioDayView[]> {
  const occupied = await loadOccupiedStudioSlots();
  const now = new Date();
  const baseKey = params.startDateKey ?? getTehranDateKey(now);
  const targetDays = Math.max(1, Math.min(28, params.daysCount ?? 14));

  const views: StudioDayView[] = [];
  for (let i = 0; i < 40 && views.length < targetDays; i++) {
    const key = addDaysToTehranDateKey(baseKey, i);
    const slots = buildDailyStudioAvailability({
      dateKey: key,
      durationHrs: params.durationHrs,
      currentCourseId: params.currentCourseId,
      occupiedSessions: occupied,
      now,
    });
    if (slots.length === 0) continue; // Skips Thu/Fri or days with no future slots left
    views.push({
      dateKey: key,
      dateLabelFa: formatTehranDateHeader(key, "fa"),
      dateLabelEn: formatTehranDateHeader(key, "en"),
      slots,
    });
  }
  return views;
}

export async function getStudioMasterTimetable(): Promise<StudioMasterItem[]> {
  const sessions = await db.courseSession.findMany({
    where: {
      status: { notIn: ["CANCELLED", "COMPLETED"] },
    },
    include: {
      course: {
        select: {
          id: true,
          title: true,
          titleEn: true,
          slug: true,
          capacity: true,
          sessionDurationHrs: true,
        },
      },
      _count: {
        select: {
          registrations: { where: { status: { not: "CANCELLED" } } },
        },
      },
    },
    orderBy: [{ startAt: "asc" }, { date: "asc" }],
  });

  const items: StudioMasterItem[] = [];
  for (const s of sessions) {
    const resolved = resolveSessionInterval({
      startAt: s.startAt,
      date: s.date,
      endAt: s.endAt,
      sessionDurationHrs: s.course.sessionDurationHrs,
      status: s.status,
    });
    if (!resolved) continue;
    const dateKey = getTehranDateKey(resolved.start);
    items.push({
      id: s.id,
      source: "SESSION",
      courseId: s.courseId,
      courseTitle: s.course.title,
      courseTitleEn: s.course.titleEn,
      courseSlug: s.course.slug,
      title: s.title,
      format: s.format ?? "IN_PERSON",
      status: s.status,
      startIso: resolved.start.toISOString(),
      endIso: resolved.end.toISOString(),
      dateKey,
      timeRangeFa: formatTehranTimeRange(resolved.start, resolved.end, "fa"),
      timeRangeEn: formatTehranTimeRange(resolved.start, resolved.end, "en"),
      dateLabelFa: formatTehranDateHeader(dateKey, "fa"),
      dateLabelEn: formatTehranDateHeader(dateKey, "en"),
      capacity: s.capacity ?? s.course.capacity,
      takenCount: s._count.registrations,
    });
  }

  return items.sort((a, b) => a.startIso.localeCompare(b.startIso));
}

export async function resolveNextNonConflictingStart(
  tx: DbClient,
  courseId: string,
  durationHrs?: number | null,
): Promise<{ startAt: Date; endAt: Date }> {
  const occupied = await loadOccupiedStudioSlots(tx);
  const slot = findNextAvailableStudioSlot({
    fromDate: new Date(),
    durationHrs,
    occupiedSessions: occupied,
    currentCourseId: courseId,
    maxDaysScan: 60,
  });
  if (slot) return slot;
  const fallbackStart = new Date();
  const durMs = clampSessionDurationHrs(durationHrs) * 3600_000;
  return {
    startAt: fallbackStart,
    endAt: new Date(fallbackStart.getTime() + durMs),
  };
}
