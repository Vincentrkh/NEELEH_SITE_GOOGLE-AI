import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildDailyStudioAvailability,
  buildTehranDateTime,
  findNextAvailableStudioSlot,
  findSessionScheduleConflict,
  findStudentScheduleConflict,
  getTehranTimeParts,
  intervalsOverlap,
  type ScheduledSessionLike,
} from "./schedule-conflict.ts";

describe("Single-instructor / single-classroom schedule-conflict domain rules", () => {
  it("builds Tehran UTC+03:30 wall-clock datetimes accurately", () => {
    const dt = buildTehranDateTime("2026-12-06", 14, 30);
    assert.ok(dt);
    const parts = getTehranTimeParts(dt);
    assert.equal(parts.dateKey, "2026-12-06");
    assert.equal(parts.hour, 14);
    assert.equal(parts.minute, 30);
  });

  it("allows adjacent back-to-back sessions and rejects overlapping intervals", () => {
    const s1Start = buildTehranDateTime("2026-12-06", 14, 0)!;
    const s1End = buildTehranDateTime("2026-12-06", 16, 0)!;
    const s2AdjacentStart = buildTehranDateTime("2026-12-06", 16, 0)!;
    const s2AdjacentEnd = buildTehranDateTime("2026-12-06", 18, 0)!;
    const s3OverlapStart = buildTehranDateTime("2026-12-06", 15, 30)!;
    const s3OverlapEnd = buildTehranDateTime("2026-12-06", 17, 30)!;

    assert.equal(intervalsOverlap(s1Start, s1End, s2AdjacentStart, s2AdjacentEnd), false);
    assert.equal(intervalsOverlap(s1Start, s1End, s3OverlapStart, s3OverlapEnd), true);
  });

  it("blocks two different courses from occupying the same hour in the single studio", () => {
    const existing: ScheduledSessionLike[] = [
      {
        id: "sess-autocad-1",
        courseId: "course-autocad",
        courseTitle: "اتوکد فاز ۲",
        title: "جلسه ۱",
        startAt: buildTehranDateTime("2026-12-06", 14, 0),
        endAt: buildTehranDateTime("2026-12-06", 16, 0),
        status: "OPEN",
      },
    ];

    // Overlapping revit class at 15:00-17:00
    const conflict = findSessionScheduleConflict(
      {
        courseId: "course-revit",
        startAt: buildTehranDateTime("2026-12-06", 15, 0)!,
        endAt: buildTehranDateTime("2026-12-06", 17, 0)!,
      },
      existing,
    );
    assert.ok(conflict);
    assert.equal(conflict.conflict.id, "sess-autocad-1");

    // Adjacent revit class at 16:00-18:00 passes
    const noConflict = findSessionScheduleConflict(
      {
        courseId: "course-revit",
        startAt: buildTehranDateTime("2026-12-06", 16, 0)!,
        endAt: buildTehranDateTime("2026-12-06", 18, 0)!,
      },
      existing,
    );
    assert.equal(noConflict, null);
  });

  it("derives default endAt from sessionDurationHrs and ignores CANCELLED/COMPLETED sessions", () => {
    const existing: ScheduledSessionLike[] = [
      {
        id: "sess-cancelled",
        courseId: "course-a",
        title: "لغوشده",
        date: buildTehranDateTime("2026-12-06", 14, 0),
        sessionDurationHrs: 2,
        status: "CANCELLED",
      },
      {
        id: "sess-active-noduration",
        courseId: "course-b",
        title: "فعال بدون endAt",
        date: buildTehranDateTime("2026-12-06", 16, 0),
        sessionDurationHrs: 3, // 16:00 -> 19:00
        status: "OPEN",
      },
    ];

    // 14:00-16:00 is free because sess-cancelled is CANCELLED
    const c1 = findSessionScheduleConflict(
      {
        courseId: "course-c",
        startAt: buildTehranDateTime("2026-12-06", 14, 0)!,
        endAt: buildTehranDateTime("2026-12-06", 16, 0)!,
      },
      existing,
    );
    assert.equal(c1, null);

    // 18:00-20:00 conflicts with sess-active-noduration (16:00-19:00)
    const c2 = findSessionScheduleConflict(
      {
        courseId: "course-c",
        startAt: buildTehranDateTime("2026-12-06", 18, 0)!,
        endAt: buildTehranDateTime("2026-12-06", 20, 0)!,
      },
      existing,
    );
    assert.ok(c2);
    assert.equal(c2.conflict.id, "sess-active-noduration");
  });

  it("detects student self-overlap across two active registrations", () => {
    const studentRegs = [
      {
        registrationId: "reg-1",
        courseId: "course-autocad",
        courseTitle: "اتوکد فاز ۲",
        registrationStatus: "PENDING",
        sessions: [
          {
            id: "sess-1",
            courseId: "course-autocad",
            title: "گروه عصر",
            startAt: buildTehranDateTime("2026-12-06", 16, 0),
            endAt: buildTehranDateTime("2026-12-06", 18, 0),
            status: "OPEN",
          },
        ],
      },
    ];

    const overlap = findStudentScheduleConflict(
      {
        courseId: "course-revit",
        startAt: buildTehranDateTime("2026-12-06", 17, 0)!,
        endAt: buildTehranDateTime("2026-12-06", 19, 0)!,
      },
      studentRegs,
    );
    assert.ok(overlap);
    assert.equal(overlap.conflict.courseTitle, "اتوکد فاز ۲");
  });

  it("builds daily studio availability and skips Friday & busy slots", () => {
    // 2026-12-04 is Friday; 2026-12-05 is Saturday
    const existing: ScheduledSessionLike[] = [
      {
        id: "sess-sat-1",
        courseId: "course-autocad",
        courseTitle: "اتوکد",
        startAt: buildTehranDateTime("2026-12-05", 9, 0),
        endAt: buildTehranDateTime("2026-12-05", 11, 0),
        status: "OPEN",
      },
    ];

    const fridaySlots = buildDailyStudioAvailability({
      dateKey: "2026-12-04",
      durationHrs: 2,
      currentCourseId: "course-revit",
      occupiedSessions: existing,
      now: buildTehranDateTime("2026-12-01", 8, 0)!,
    });
    assert.equal(fridaySlots.length, 0);

    const satSlots = buildDailyStudioAvailability({
      dateKey: "2026-12-05",
      durationHrs: 2,
      currentCourseId: "course-revit",
      occupiedSessions: existing,
      now: buildTehranDateTime("2026-12-05", 7, 0)!,
    });
    assert.equal(satSlots[0].startTimeEn, "09:00");
    assert.equal(satSlots[0].status, "BUSY_OTHER_COURSE");
    assert.equal(satSlots[1].startTimeEn, "11:00");
    assert.equal(satSlots[1].status, "AVAILABLE");

    const nextFree = findNextAvailableStudioSlot({
      fromDate: buildTehranDateTime("2026-12-05", 7, 0)!,
      durationHrs: 2,
      occupiedSessions: existing,
      currentCourseId: "course-revit",
    });
    assert.ok(nextFree);
    assert.equal(getTehranTimeParts(nextFree.startAt).hour, 11);
  });
});
