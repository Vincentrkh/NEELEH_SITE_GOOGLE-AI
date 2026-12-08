/**
 * Pure domain helpers for computing live course enrollment metrics
 * and deriving automatic capacity/registration status from real registrations.
 * Intentionally free of Prisma/Next server imports for unit testing.
 */

export type CourseRegStatus = "OPEN" | "FULL" | "CLOSED";

export type RegistrationSnapshot = {
  status: string;
  paymentStatus: string;
  priceSnapshot?: number | null;
};

export type CourseSessionMetricsSnapshot = {
  id: string;
  status: string;
  capacity?: number | null;
  activeCount: number;
};

export type CourseEnrollmentMetrics = {
  capacity: number;
  activeCount: number;
  confirmedCount: number;
  pendingCount: number;
  cancelledCount: number;
  paidCount: number;
  paidRevenue: number;
  remainingSeats: number;
  occupancyPercent: number;
  isFull: boolean;
  derivedRegStatus: CourseRegStatus;
};

export const STUDIO_MIN_CLASS_CAPACITY = 5;
export const STUDIO_MAX_CLASS_CAPACITY = 6;

export function normalizeCourseCapacity(capacity: number | null | undefined): number {
  if (typeof capacity !== "number" || !Number.isFinite(capacity)) return STUDIO_MAX_CLASS_CAPACITY;
  return Math.max(0, Math.min(5000, Math.floor(capacity)));
}

export function clampStudioClassCapacity(
  capacity: number | null | undefined,
  fallback: number = STUDIO_MAX_CLASS_CAPACITY,
): number {
  if (typeof capacity !== "number" || !Number.isFinite(capacity)) return fallback;
  return Math.max(1, Math.min(STUDIO_MAX_CLASS_CAPACITY, Math.floor(capacity)));
}

export function normalizeCourseRegStatus(status: string | null | undefined): CourseRegStatus {
  if (status === "FULL" || status === "CLOSED") return status;
  return "OPEN";
}

/**
 * Computes exact live enrollment counts and derives the course's automatic
 * registration status (`OPEN` <-> `FULL`) while respecting manual `CLOSED`
 * unless `forceAutoStatus` is explicitly requested.
 */
export function deriveCourseEnrollmentMetrics(params: {
  capacity: number;
  currentRegStatus?: string | null;
  coursePrice?: number | null;
  registrations: RegistrationSnapshot[];
  forceAutoStatus?: boolean;
}): CourseEnrollmentMetrics {
  const capacity = normalizeCourseCapacity(params.capacity);
  const currentStatus = normalizeCourseRegStatus(params.currentRegStatus);
  const fallbackPrice =
    typeof params.coursePrice === "number" && Number.isFinite(params.coursePrice)
      ? Math.max(0, Math.round(params.coursePrice))
      : 0;

  let confirmedCount = 0;
  let pendingCount = 0;
  let cancelledCount = 0;
  let paidCount = 0;
  let paidRevenue = 0;

  for (const reg of params.registrations) {
    if (reg.status === "CANCELLED") {
      cancelledCount += 1;
      continue;
    }
    if (reg.status === "CONFIRMED") {
      confirmedCount += 1;
    } else {
      pendingCount += 1;
    }
    if (reg.paymentStatus === "PAID") {
      paidCount += 1;
      const snapshot =
        typeof reg.priceSnapshot === "number" && Number.isFinite(reg.priceSnapshot)
          ? Math.max(0, Math.round(reg.priceSnapshot))
          : fallbackPrice;
      paidRevenue += snapshot;
    }
  }

  const activeCount = confirmedCount + pendingCount;
  const remainingSeats = Math.max(0, capacity - activeCount);
  const occupancyPercent =
    capacity > 0 ? Math.min(100, Math.round((activeCount / capacity) * 100)) : 0;
  const isFull = capacity > 0 && remainingSeats === 0;

  let derivedRegStatus: CourseRegStatus;
  if (currentStatus === "CLOSED" && !params.forceAutoStatus) {
    derivedRegStatus = "CLOSED";
  } else {
    derivedRegStatus = isFull ? "FULL" : "OPEN";
  }

  return {
    capacity,
    activeCount,
    confirmedCount,
    pendingCount,
    cancelledCount,
    paidCount,
    paidRevenue,
    remainingSeats,
    occupancyPercent,
    isFull,
    derivedRegStatus,
  };
}

/**
 * Automatically flips active cohort session status between `OPEN` and `FULL`
 * based on actual non-cancelled registrations assigned to that session.
 */
export function deriveSessionRegStatus(params: {
  currentStatus: string;
  sessionCapacity?: number | null;
  courseCapacity: number;
  activeCount: number;
}): string {
  if (params.currentStatus === "CANCELLED" || params.currentStatus === "COMPLETED") {
    return params.currentStatus;
  }
  if (params.currentStatus !== "OPEN" && params.currentStatus !== "FULL") {
    return params.currentStatus;
  }
  const effectiveCap =
    typeof params.sessionCapacity === "number" &&
    Number.isFinite(params.sessionCapacity) &&
    params.sessionCapacity > 0
      ? Math.floor(params.sessionCapacity)
      : normalizeCourseCapacity(params.courseCapacity);

  if (effectiveCap <= 0) return params.currentStatus;
  return params.activeCount >= effectiveCap ? "FULL" : "OPEN";
}
