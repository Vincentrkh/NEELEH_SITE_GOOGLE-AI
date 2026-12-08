/**
 * Pure domain scheduling & single-classroom / single-instructor conflict rules.
 * Free of Prisma/Next server imports so it can execute cleanly under `node --test`.
 */

export const TEHRAN_TZ = "Asia/Tehran";
const TEHRAN_UTC_OFFSET_MS = 210 * 60_000; // Asia/Tehran is permanently UTC+03:30

export type StudioSlotWindow = {
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
};

export const DEFAULT_STUDIO_HOURS = {
  openHour: 8,
  openMinute: 30,
  closeHour: 13,
  closeMinute: 30,
  openMinuteOfDay: 8 * 60 + 30,
  closeMinuteOfDay: 13 * 60 + 30,
  closedWeekdays: [4, 5] as readonly number[], // Thursday & Friday closed (Sat–Wed active)
} as const;

export type ScheduledSessionLike = {
  id: string;
  courseId: string;
  courseTitle?: string | null;
  courseTitleEn?: string | null;
  courseSlug?: string | null;
  title?: string | null;
  startAt?: Date | string | null;
  date?: Date | string | null;
  endAt?: Date | string | null;
  sessionDurationHrs?: number | null;
  status?: string | null;
  format?: string | null;
};

export type ResolvedInterval = {
  start: Date;
  end: Date;
  isOccupying: boolean;
};

export type SessionConflictMatch = {
  candidateStart: Date;
  candidateEnd: Date;
  conflict: ScheduledSessionLike;
  conflictStart: Date;
  conflictEnd: Date;
};

export type DaySlotStatus = "AVAILABLE" | "SAME_COURSE_OPEN" | "BUSY_OTHER_COURSE";

export type DailyStudioSlot = {
  startIso: string;
  endIso: string;
  startTimeEn: string;
  endTimeEn: string;
  startTimeFa: string;
  endTimeFa: string;
  status: DaySlotStatus;
  existingSessionId?: string;
  occupiedByCourseId?: string;
  occupiedByCourseTitle?: string | null;
  occupiedByCourseTitleEn?: string | null;
  occupiedBySessionTitle?: string | null;
};

export type StudioDayView = {
  dateKey: string;
  dateLabelFa: string;
  dateLabelEn: string;
  slots: DailyStudioSlot[];
};

export type StudioMasterItem = {
  id: string;
  source: "SESSION" | "REGISTRATION";
  courseId: string;
  courseTitle: string;
  courseTitleEn: string | null;
  courseSlug: string;
  title: string;
  format: string;
  status: string;
  startIso: string;
  endIso: string;
  dateKey: string;
  timeRangeFa: string;
  timeRangeEn: string;
  dateLabelFa: string;
  dateLabelEn: string;
  capacity: number;
  takenCount: number;
};

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toPersianDigits(val: string | number): string {
  return String(val).replace(/\d/g, (d) => FA_DIGITS[Number(d)] ?? d);
}

export function toValidDate(input?: Date | string | null): Date | null {
  if (!input) return null;
  const dt = input instanceof Date ? new Date(input.getTime()) : new Date(input);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

export function clampSessionDurationHrs(hrs?: number | null): number {
  const n = Number(hrs);
  if (!Number.isFinite(n) || n <= 0) return 2;
  return Math.max(0.5, Math.min(12, Math.round(n * 2) / 2));
}

export function getTehranDateKey(date: Date = new Date()): string {
  const shifted = new Date(date.getTime() + TEHRAN_UTC_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTehranTimeParts(date: Date): {
  dateKey: string;
  hour: number;
  minute: number;
  weekdayIndex: number; // 0=Sun..6=Sat
} {
  const shifted = new Date(date.getTime() + TEHRAN_UTC_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  return {
    dateKey: `${y}-${m}-${d}`,
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    weekdayIndex: shifted.getUTCDay(),
  };
}

export function addDaysToTehranDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days, 12, 0, 0));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

/** 0 = Sunday .. 6 = Saturday (4 = Thursday, 5 = Friday) */
export function getTehranWeekdayIndex(dateKey: string): number {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();
}

export function isStudioClosedWeekday(weekdayIndex: number): boolean {
  return weekdayIndex === 4 || weekdayIndex === 5;
}

export function validateStudioOperatingWindow(
  startAt: Date,
  endAt: Date,
):
  | { ok: true }
  | {
      ok: false;
      reason: "INVALID_RANGE" | "MULTI_DAY" | "CLOSED_DAY" | "OUTSIDE_HOURS";
      messageFa: string;
      messageEn: string;
    } {
  if (endAt.getTime() <= startAt.getTime()) {
    return {
      ok: false,
      reason: "INVALID_RANGE",
      messageFa: "ساعت پایان باید بعد از ساعت شروع باشد.",
      messageEn: "End time must be after start time.",
    };
  }
  const s = getTehranTimeParts(startAt);
  const e = getTehranTimeParts(endAt);
  if (s.dateKey !== e.dateKey) {
    return {
      ok: false,
      reason: "MULTI_DAY",
      messageFa: "هر جلسه باید در همان روز و در بازه ۰۸:۳۰ تا ۱۳:۳۰ پایان یابد.",
      messageEn: "Each class session must finish on the same day within 08:30–13:30.",
    };
  }
  if (isStudioClosedWeekday(s.weekdayIndex)) {
    return {
      ok: false,
      reason: "CLOSED_DAY",
      messageFa:
        "روزهای پنج‌شنبه و جمعه کلاس برگزار نمی‌شود (ایام فعالیت: شنبه تا چهارشنبه).",
      messageEn:
        "Classes are not held on Thursdays or Fridays (operating days: Saturday–Wednesday).",
    };
  }
  const startMin = s.hour * 60 + s.minute;
  const endMin = e.hour * 60 + e.minute;
  if (
    startMin < DEFAULT_STUDIO_HOURS.openMinuteOfDay ||
    endMin > DEFAULT_STUDIO_HOURS.closeMinuteOfDay
  ) {
    return {
      ok: false,
      reason: "OUTSIDE_HOURS",
      messageFa: "ساعت کلاس باید در بازه کاری استودیو (۰۸:۳۰ تا ۱۳:۳۰) باشد.",
      messageEn: "Class hours must fall within studio operating hours (08:30–13:30).",
    };
  }
  return { ok: true };
}

export function isValidTehranDateKey(dateKey: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return false;
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

/**
 * Converts a Tehran wall-clock dateKey (`YYYY-MM-DD`) and time (`HH:MM`) to exact UTC Date.
 */
export function buildTehranDateTime(
  dateKey: string,
  hour: number,
  minute: number = 0,
): Date | null {
  if (!isValidTehranDateKey(dateKey)) return null;
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) return null;
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) return null;
  const [y, m, d] = dateKey.split("-").map(Number);
  const tehranAsUtcMs = Date.UTC(y, m - 1, d, hour, minute, 0, 0);
  return new Date(tehranAsUtcMs - TEHRAN_UTC_OFFSET_MS);
}

export function isSessionOccupyingStatus(status?: string | null): boolean {
  const s = (status ?? "OPEN").toUpperCase();
  return s !== "CANCELLED" && s !== "COMPLETED";
}

export function resolveSessionInterval(
  session: Pick<ScheduledSessionLike, "startAt" | "date" | "endAt" | "sessionDurationHrs" | "status">,
): ResolvedInterval | null {
  const start = toValidDate(session.startAt) ?? toValidDate(session.date);
  if (!start) return null;

  const explicitEnd = toValidDate(session.endAt);
  const durationMs = clampSessionDurationHrs(session.sessionDurationHrs) * 3600_000;
  const end =
    explicitEnd && explicitEnd.getTime() > start.getTime()
      ? explicitEnd
      : new Date(start.getTime() + durationMs);

  return {
    start,
    end,
    isOccupying: isSessionOccupyingStatus(session.status),
  };
}

/**
 * Half-open interval overlap `[aStart, aEnd) ∩ [bStart, bEnd) !== ∅`.
 * Back-to-back sessions (`14:00–16:00` and `16:00–18:00`) do NOT overlap.
 */
export function intervalsOverlap(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date,
): boolean {
  return aStart.getTime() < bEnd.getTime() && bStart.getTime() < aEnd.getTime();
}

/**
 * Checks whether `[candidateStart, candidateEnd)` overlaps any active class in the single room / instructor calendar.
 * - For Admin creating/editing a session: `ignoreSameCourse` is `false` (no two sessions can overlap at all).
 * - For Student enrolling in a course/cohort: `ignoreSameCourse` is `true` (multiple students share the same course cohort,
 *   but CANNOT overlap a different course).
 */
export function findSessionScheduleConflict(
  candidate: {
    startAt: Date;
    endAt: Date;
    courseId: string;
    sessionId?: string;
  },
  existingSessions: ScheduledSessionLike[],
  options?: {
    excludeSessionId?: string;
    ignoreSameCourse?: boolean;
  },
): SessionConflictMatch | null {
  if (candidate.endAt.getTime() <= candidate.startAt.getTime()) return null;

  for (const item of existingSessions) {
    if (options?.excludeSessionId && item.id === options.excludeSessionId) continue;
    if (candidate.sessionId && item.id === candidate.sessionId) continue;
    if (options?.ignoreSameCourse && item.courseId === candidate.courseId) continue;

    const resolved = resolveSessionInterval(item);
    if (!resolved || !resolved.isOccupying) continue;

    if (intervalsOverlap(candidate.startAt, candidate.endAt, resolved.start, resolved.end)) {
      return {
        candidateStart: candidate.startAt,
        candidateEnd: candidate.endAt,
        conflict: item,
        conflictStart: resolved.start,
        conflictEnd: resolved.end,
      };
    }
  }

  return null;
}

/**
 * Checks whether a single student is already enrolled in another active course
 * whose session window overlaps `[candidateStart, candidateEnd)`.
 */
export function findStudentScheduleConflict(
  candidate: {
    courseId: string;
    startAt: Date;
    endAt: Date;
  },
  studentRegistrations: Array<{
    registrationId: string;
    courseId: string;
    courseTitle?: string | null;
    courseTitleEn?: string | null;
    registrationStatus: string;
    sessions: ScheduledSessionLike[];
  }>,
): SessionConflictMatch | null {
  if (candidate.endAt.getTime() <= candidate.startAt.getTime()) return null;

  for (const reg of studentRegistrations) {
    if (reg.registrationStatus === "CANCELLED") continue;
    if (reg.courseId === candidate.courseId) continue;

    for (const sess of reg.sessions) {
      const resolved = resolveSessionInterval(sess);
      if (!resolved || !resolved.isOccupying) continue;
      if (intervalsOverlap(candidate.startAt, candidate.endAt, resolved.start, resolved.end)) {
        return {
          candidateStart: candidate.startAt,
          candidateEnd: candidate.endAt,
          conflict: {
            ...sess,
            courseTitle: sess.courseTitle ?? reg.courseTitle,
            courseTitleEn: sess.courseTitleEn ?? reg.courseTitleEn,
          },
          conflictStart: resolved.start,
          conflictEnd: resolved.end,
        };
      }
    }
  }

  return null;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function formatTehranTimeRange(
  start: Date,
  end: Date,
  lang: "fa" | "en",
): string {
  const s = getTehranTimeParts(start);
  const e = getTehranTimeParts(end);
  const rawStart = `${pad2(s.hour)}:${pad2(s.minute)}`;
  const rawEnd = `${pad2(e.hour)}:${pad2(e.minute)}`;
  if (lang === "fa") {
    return `${toPersianDigits(rawStart)} تا ${toPersianDigits(rawEnd)}`;
  }
  return `${rawStart}–${rawEnd}`;
}

export function formatTehranDateHeader(
  dateKey: string,
  lang: "fa" | "en",
): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat(lang === "fa" ? "fa-IR-u-ca-persian" : "en-US", {
    timeZone: "UTC",
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(dt);
}

/**
 * Generates clean studio time blocks for a given Tehran date (`08:30`..`13:30`, Sat–Wed),
 * marking each block as AVAILABLE, SAME_COURSE_OPEN (existing open slot of the same course),
 * or BUSY_OTHER_COURSE (locked because single room + single instructor is occupied).
 */
export function buildDailyStudioAvailability(params: {
  dateKey: string;
  durationHrs?: number | null;
  currentCourseId?: string | null;
  occupiedSessions: ScheduledSessionLike[];
  now?: Date;
}): DailyStudioSlot[] {
  const { dateKey, currentCourseId, occupiedSessions } = params;
  if (!isValidTehranDateKey(dateKey)) return [];
  if (isStudioClosedWeekday(getTehranWeekdayIndex(dateKey))) return []; // Thursday & Friday closed

  const dur = clampSessionDurationHrs(params.durationHrs);
  const durMinutes = Math.round(dur * 60);
  const nowMs = (params.now ?? new Date()).getTime();

  // Single-instructor / single-classroom daily morning window: 08:30 to 13:30 (Sat–Wed)
  const candidateStarts = [8 * 60 + 30, 11 * 60];
  const slots: DailyStudioSlot[] = [];

  for (const startMin of candidateStarts) {
    const endMin = startMin + durMinutes;
    if (endMin > DEFAULT_STUDIO_HOURS.closeMinuteOfDay) continue; // Studio closes at 13:30

    const sh = Math.floor(startMin / 60);
    const sm = startMin % 60;
    const eh = Math.floor(endMin / 60);
    const em = endMin % 60;

    const startDt = buildTehranDateTime(dateKey, sh, sm);
    const endDt = buildTehranDateTime(dateKey, eh, em);
    if (!startDt || !endDt) continue;
    if (startDt.getTime() <= nowMs) continue;

    // Check if this exact course already has an active open session in this slot
    const exactSameCourse = currentCourseId
      ? occupiedSessions.find((s) => {
          if (s.courseId !== currentCourseId) return false;
          const r = resolveSessionInterval(s);
          if (!r || !r.isOccupying) return false;
          return r.start.getTime() === startDt.getTime() && r.end.getTime() === endDt.getTime();
        })
      : undefined;

    const otherConflict = findSessionScheduleConflict(
      {
        startAt: startDt,
        endAt: endDt,
        courseId: currentCourseId ?? "__new__",
      },
      occupiedSessions,
      { ignoreSameCourse: Boolean(currentCourseId) },
    );

    // Also check if another session of THIS SAME course overlaps without matching exactly
    const sameCoursePartialConflict =
      !exactSameCourse && currentCourseId
        ? occupiedSessions.find((s) => {
            if (s.courseId !== currentCourseId) return false;
            const r = resolveSessionInterval(s);
            if (!r || !r.isOccupying) return false;
            return intervalsOverlap(startDt, endDt, r.start, r.end);
          })
        : undefined;

    let status: DaySlotStatus = "AVAILABLE";
    let conflictRef: ScheduledSessionLike | undefined;

    if (otherConflict) {
      status = "BUSY_OTHER_COURSE";
      conflictRef = otherConflict.conflict;
    } else if (exactSameCourse) {
      status = "SAME_COURSE_OPEN";
      conflictRef = exactSameCourse;
    } else if (sameCoursePartialConflict) {
      status = "BUSY_OTHER_COURSE";
      conflictRef = sameCoursePartialConflict;
    }

    const startTimeEn = `${pad2(sh)}:${pad2(sm)}`;
    const endTimeEn = `${pad2(eh)}:${pad2(em)}`;

    slots.push({
      startIso: startDt.toISOString(),
      endIso: endDt.toISOString(),
      startTimeEn,
      endTimeEn,
      startTimeFa: toPersianDigits(startTimeEn),
      endTimeFa: toPersianDigits(endTimeEn),
      status,
      existingSessionId: exactSameCourse?.id,
      occupiedByCourseId: conflictRef?.courseId,
      occupiedByCourseTitle: conflictRef?.courseTitle,
      occupiedByCourseTitleEn: conflictRef?.courseTitleEn,
      occupiedBySessionTitle: conflictRef?.title,
    });
  }

  return slots;
}

/**
 * Finds the nearest available non-overlapping studio slot starting from `fromDate`
 * (skipping Fridays and skipping occupied windows).
 */
export function findNextAvailableStudioSlot(params: {
  fromDate?: Date;
  durationHrs?: number | null;
  occupiedSessions: ScheduledSessionLike[];
  currentCourseId?: string | null;
  maxDaysScan?: number;
}): { startAt: Date; endAt: Date } | null {
  const from = params.fromDate ?? new Date();
  const baseKey = getTehranDateKey(from);
  const maxDays = Math.max(1, Math.min(90, params.maxDaysScan ?? 30));

  for (let i = 0; i <= maxDays; i++) {
    const key = addDaysToTehranDateKey(baseKey, i);
    const daySlots = buildDailyStudioAvailability({
      dateKey: key,
      durationHrs: params.durationHrs,
      currentCourseId: params.currentCourseId,
      occupiedSessions: params.occupiedSessions,
      now: from,
    });
    const free = daySlots.find((s) => s.status === "AVAILABLE");
    if (free) {
      return {
        startAt: new Date(free.startIso),
        endAt: new Date(free.endIso),
      };
    }
  }

  return null;
}
