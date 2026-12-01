import { db } from "@/lib/db";
import {
  deriveCourseEnrollmentMetrics,
  deriveSessionRegStatus,
  type CourseEnrollmentMetrics,
} from "@/lib/domain/course-stats";

type PrismaLike = Pick<typeof db, "course" | "courseSession" | "registration">;

/**
 * Synchronizes a single course's `regStatus` (`OPEN` <-> `FULL`) and its active
 * `CourseSession.status` values directly from actual `Registration` records.
 */
export async function syncCourseStatsAndStatus(
  client: PrismaLike,
  courseId: string,
  options?: { forceAutoStatus?: boolean },
): Promise<CourseEnrollmentMetrics | null> {
  const course = await client.course.findUnique({
    where: { id: courseId },
    select: {
      id: true,
      capacity: true,
      price: true,
      regStatus: true,
      registrations: {
        select: {
          status: true,
          paymentStatus: true,
          priceSnapshot: true,
          sessionId: true,
        },
      },
      sessions: {
        select: {
          id: true,
          status: true,
          capacity: true,
        },
      },
    },
  });

  if (!course) return null;

  const metrics = deriveCourseEnrollmentMetrics({
    capacity: course.capacity,
    currentRegStatus: course.regStatus,
    coursePrice: course.price,
    registrations: course.registrations,
    forceAutoStatus: options?.forceAutoStatus,
  });

  if (metrics.derivedRegStatus !== course.regStatus) {
    await client.course.update({
      where: { id: course.id },
      data: { regStatus: metrics.derivedRegStatus },
    });
  }

  // Reconcile per-session capacities as well
  const sessionCounts = new Map<string, number>();
  for (const r of course.registrations) {
    if (r.status === "CANCELLED" || !r.sessionId) continue;
    sessionCounts.set(r.sessionId, (sessionCounts.get(r.sessionId) ?? 0) + 1);
  }

  for (const sess of course.sessions) {
    const activeInSession = sessionCounts.get(sess.id) ?? 0;
    const nextSessionStatus = deriveSessionRegStatus({
      currentStatus: sess.status,
      sessionCapacity: sess.capacity,
      courseCapacity: course.capacity,
      activeCount: activeInSession,
    });
    if (nextSessionStatus !== sess.status) {
      await client.courseSession.update({
        where: { id: sess.id },
        data: { status: nextSessionStatus },
      });
    }
  }

  return metrics;
}

/**
 * Reconciles all courses and sessions in the database with real `Registration` counts.
 */
export async function syncAllCoursesStatsAndStatus(options?: {
  forceAutoStatus?: boolean;
}): Promise<{
  syncedCourses: number;
  updatedStatuses: number;
  metricsByCourseId: Map<string, CourseEnrollmentMetrics>;
}> {
  const courses = await db.course.findMany({
    select: {
      id: true,
      capacity: true,
      price: true,
      regStatus: true,
      registrations: {
        select: {
          status: true,
          paymentStatus: true,
          priceSnapshot: true,
          sessionId: true,
        },
      },
      sessions: {
        select: {
          id: true,
          status: true,
          capacity: true,
        },
      },
    },
  });

  const metricsByCourseId = new Map<string, CourseEnrollmentMetrics>();
  let updatedStatuses = 0;

  for (const course of courses) {
    const metrics = deriveCourseEnrollmentMetrics({
      capacity: course.capacity,
      currentRegStatus: course.regStatus,
      coursePrice: course.price,
      registrations: course.registrations,
      forceAutoStatus: options?.forceAutoStatus,
    });
    metricsByCourseId.set(course.id, metrics);

    if (metrics.derivedRegStatus !== course.regStatus) {
      await db.course.update({
        where: { id: course.id },
        data: { regStatus: metrics.derivedRegStatus },
      });
      updatedStatuses += 1;
    }

    const sessionCounts = new Map<string, number>();
    for (const r of course.registrations) {
      if (r.status === "CANCELLED" || !r.sessionId) continue;
      sessionCounts.set(r.sessionId, (sessionCounts.get(r.sessionId) ?? 0) + 1);
    }

    for (const sess of course.sessions) {
      const activeInSession = sessionCounts.get(sess.id) ?? 0;
      const nextSessionStatus = deriveSessionRegStatus({
        currentStatus: sess.status,
        sessionCapacity: sess.capacity,
        courseCapacity: course.capacity,
        activeCount: activeInSession,
      });
      if (nextSessionStatus !== sess.status) {
        await db.courseSession.update({
          where: { id: sess.id },
          data: { status: nextSessionStatus },
        });
      }
    }
  }

  return {
    syncedCourses: courses.length,
    updatedStatuses,
    metricsByCourseId,
  };
}

/**
 * Computes live course metrics directly from Registration rows for a set of courses
 * (or all courses) without mutating DB state on read.
 */
export async function getCourseMetricsMap(
  courseIds?: string[],
): Promise<Map<string, CourseEnrollmentMetrics>> {
  const courses = await db.course.findMany({
    ...(courseIds?.length ? { where: { id: { in: courseIds } } } : {}),
    select: {
      id: true,
      capacity: true,
      price: true,
      regStatus: true,
      registrations: {
        select: {
          status: true,
          paymentStatus: true,
          priceSnapshot: true,
        },
      },
    },
  });

  const map = new Map<string, CourseEnrollmentMetrics>();
  for (const c of courses) {
    map.set(
      c.id,
      deriveCourseEnrollmentMetrics({
        capacity: c.capacity,
        currentRegStatus: c.regStatus,
        coursePrice: c.price,
        registrations: c.registrations,
      }),
    );
  }
  return map;
}
