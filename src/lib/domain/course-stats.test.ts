import { describe, expect, test } from "bun:test";
import {
  deriveCourseEnrollmentMetrics,
  deriveSessionRegStatus,
} from "@/lib/domain/course-stats";
import {
  extractJsonObject,
  sanitizeAiCourseDraft,
} from "@/lib/domain/ai-course-schema";

describe("deriveCourseEnrollmentMetrics", () => {
  test("computes active, confirmed, pending, cancelled, revenue and auto FULL status", () => {
    const metrics = deriveCourseEnrollmentMetrics({
      capacity: 3,
      currentRegStatus: "OPEN",
      coursePrice: 4_500_000,
      registrations: [
        { status: "CONFIRMED", paymentStatus: "PAID", priceSnapshot: 4_500_000 },
        { status: "CONFIRMED", paymentStatus: "PAID", priceSnapshot: null },
        { status: "PENDING", paymentStatus: "UNPAID", priceSnapshot: 4_500_000 },
        { status: "CANCELLED", paymentStatus: "PAID", priceSnapshot: 4_500_000 },
      ],
    });

    expect(metrics.confirmedCount).toBe(2);
    expect(metrics.pendingCount).toBe(1);
    expect(metrics.cancelledCount).toBe(1);
    expect(metrics.activeCount).toBe(3);
    expect(metrics.paidCount).toBe(2);
    expect(metrics.paidRevenue).toBe(9_000_000);
    expect(metrics.remainingSeats).toBe(0);
    expect(metrics.occupancyPercent).toBe(100);
    expect(metrics.isFull).toBe(true);
    expect(metrics.derivedRegStatus).toBe("FULL");
  });

  test("automatically reopens FULL course to OPEN when cancellation or capacity increase frees seats", () => {
    const reopenedByCancel = deriveCourseEnrollmentMetrics({
      capacity: 4,
      currentRegStatus: "FULL",
      coursePrice: 3_000_000,
      registrations: [
        { status: "CONFIRMED", paymentStatus: "PAID", priceSnapshot: 3_000_000 },
        { status: "CONFIRMED", paymentStatus: "UNPAID", priceSnapshot: 3_000_000 },
        { status: "CANCELLED", paymentStatus: "UNPAID", priceSnapshot: 3_000_000 },
      ],
    });
    expect(reopenedByCancel.activeCount).toBe(2);
    expect(reopenedByCancel.remainingSeats).toBe(2);
    expect(reopenedByCancel.isFull).toBe(false);
    expect(reopenedByCancel.derivedRegStatus).toBe("OPEN");
  });

  test("preserves manual CLOSED status unless forceAutoStatus is true", () => {
    const keptClosed = deriveCourseEnrollmentMetrics({
      capacity: 10,
      currentRegStatus: "CLOSED",
      registrations: [{ status: "CONFIRMED", paymentStatus: "PAID" }],
    });
    expect(keptClosed.derivedRegStatus).toBe("CLOSED");

    const forcedAuto = deriveCourseEnrollmentMetrics({
      capacity: 10,
      currentRegStatus: "CLOSED",
      registrations: [{ status: "CONFIRMED", paymentStatus: "PAID" }],
      forceAutoStatus: true,
    });
    expect(forcedAuto.derivedRegStatus).toBe("OPEN");
  });
});

describe("deriveSessionRegStatus", () => {
  test("flips session between OPEN and FULL without touching COMPLETED/CANCELLED", () => {
    expect(
      deriveSessionRegStatus({
        currentStatus: "OPEN",
        sessionCapacity: 5,
        courseCapacity: 12,
        activeCount: 5,
      }),
    ).toBe("FULL");

    expect(
      deriveSessionRegStatus({
        currentStatus: "FULL",
        sessionCapacity: null,
        courseCapacity: 12,
        activeCount: 8,
      }),
    ).toBe("OPEN");

    expect(
      deriveSessionRegStatus({
        currentStatus: "COMPLETED",
        sessionCapacity: 5,
        courseCapacity: 12,
        activeCount: 5,
      }),
    ).toBe("COMPLETED");
  });
});

describe("AI course draft sanitization", () => {
  test("extracts JSON from fenced markdown and sanitizes unsafe/out-of-bounds values", () => {
    const raw = extractJsonObject(
      "```json\n" +
        JSON.stringify({
          title: "طراحی پارامتریک نما با Grasshopper",
          titleEn: "Parametric Facade Design with Grasshopper",
          tier: "pro",
          category: "طراحی محاسباتی",
          categoryEn: "Computational Design",
          description: "یادگیری الگوریتم‌های نما",
          durationHrs: 9999,
          sessionDurationHrs: 3,
          sessionsPerWeek: 10,
          price: -100,
          capacity: 0,
          bannerUrl: "javascript:alert(1)",
          tags: ["پارامتریک", "راینو", ""],
          outputs: ["مدل الگوریتمی نما"],
          sections: [
            { title: "فصل اول: مبانی لیست و درخت داده", items: ["Data Tree", "Attractor"] },
            { title: "", items: ["ignored"] },
          ],
        }) +
        "\n```",
    );

    expect(raw).not.toBeNull();
    const draft = sanitizeAiCourseDraft(raw!);
    expect(draft.tier).toBe("PRO");
    expect(draft.durationHrs).toBe(600);
    expect(draft.sessionsPerWeek).toBe(5);
    expect(draft.price).toBe(0);
    expect(draft.capacity).toBe(1);
    expect(sanitizeAiCourseDraft({ capacity: 14 }).capacity).toBe(6);
    expect(draft.bannerUrl).toBe("/images/courses/grasshopper-parametric.svg");
    expect(draft.sections).toHaveLength(1);
    expect(draft.tags).toEqual(["پارامتریک", "راینو"]);
  });
});
