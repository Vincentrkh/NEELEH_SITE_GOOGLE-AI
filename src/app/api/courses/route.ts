import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { deriveCourseEnrollmentMetrics } from "@/lib/domain/course-stats";

/**
 * GET /api/courses — کاتالوگ دوره‌های منتشر شده همراه با آمار زنده ثبت‌نام
 * فیلتر با query: ?tier=BEGINNER | ?category=... | ?featured=true
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const tier = url.searchParams.get("tier");
  const category = url.searchParams.get("category");
  const featured = url.searchParams.get("featured");

  const where: { [k: string]: unknown } = { published: true };
  if (tier) where.tier = tier;
  if (category) where.category = category;
  if (featured === "true") where.featured = true;

  const courses = await db.course.findMany({
    where,
    orderBy: [{ tier: "asc" }, { sortOrder: "asc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      titleEn: true,
      tier: true,
      category: true,
      categoryEn: true,
      tags: true,
      description: true,
      descriptionEn: true,
      about: true,
      durationHrs: true,
      price: true,
      capacity: true,
      regStatus: true,
      featured: true,
      bannerUrl: true,
      blogPostSlug: true,
      sortOrder: true,
      registrations: {
        select: {
          status: true,
          paymentStatus: true,
          priceSnapshot: true,
        },
      },
    },
  });

  return NextResponse.json({
    courses: courses.map((c) => {
      const metrics = deriveCourseEnrollmentMetrics({
        capacity: c.capacity,
        currentRegStatus: c.regStatus,
        coursePrice: c.price,
        registrations: c.registrations,
      });
      return {
        ...c,
        registrations: undefined,
        regStatus: metrics.derivedRegStatus,
        tagsArray: c.tags ? c.tags.split(",").filter(Boolean) : [],
        takenCount: metrics.activeCount,
        confirmedCount: metrics.confirmedCount,
        pendingCount: metrics.pendingCount,
        remainingSeats: metrics.remainingSeats,
        occupancyPercent: metrics.occupancyPercent,
        isFull: metrics.isFull,
      };
    }),
  });
}
