import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { deriveCourseEnrollmentMetrics } from "@/lib/domain/course-stats";
import { matchesNormalizedQuery } from "@/lib/domain/academy-rules";

export const dynamic = "force-dynamic";

/**
 * GET /api/sandbox/courses/
 * دریافت فهرست دوره‌های منتشرشده آکادمی به همراه آمار ظرفیت زنده (فقط خواندنی).
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const tier = url.searchParams.get("tier")?.trim().toUpperCase();
  const slug = url.searchParams.get("slug")?.trim();
  const search = url.searchParams.get("search")?.trim() ?? "";

  const where: Record<string, unknown> = { published: true };
  if (tier && ["BEGINNER", "INTERMEDIATE", "PRO"].includes(tier)) {
    where.tier = tier;
  }
  if (slug) {
    where.slug = slug;
  }

  const courses = await db.course.findMany({
    where,
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      titleEn: true,
      tier: true,
      category: true,
      categoryEn: true,
      description: true,
      descriptionEn: true,
      durationHrs: true,
      sessionDurationHrs: true,
      sessionsPerWeek: true,
      price: true,
      capacity: true,
      regStatus: true,
      featured: true,
      tools: true,
      sections: {
        orderBy: { order: "asc" },
        select: { id: true, title: true, order: true },
      },
      registrations: {
        select: {
          status: true,
          paymentStatus: true,
          priceSnapshot: true,
        },
      },
    },
  });

  const filtered = search
    ? courses.filter((c) =>
        matchesNormalizedQuery(
          [c.title, c.titleEn ?? "", c.category, c.categoryEn ?? "", c.slug, c.tools ?? ""].join(" "),
          search,
        ),
      )
    : courses;

  return NextResponse.json({
    ok: true,
    environment: "SANDBOX",
    total: filtered.length,
    courses: filtered.map((c) => {
      const metrics = deriveCourseEnrollmentMetrics({
        capacity: c.capacity,
        currentRegStatus: c.regStatus,
        coursePrice: c.price,
        registrations: c.registrations,
      });

      return {
        id: c.id,
        slug: c.slug,
        title: c.title,
        titleEn: c.titleEn,
        tier: c.tier,
        category: c.category,
        categoryEn: c.categoryEn,
        description: c.description,
        descriptionEn: c.descriptionEn,
        durationHrs: c.durationHrs,
        sessionDurationHrs: c.sessionDurationHrs,
        sessionsPerWeek: c.sessionsPerWeek,
        price: c.price,
        capacity: c.capacity,
        regStatus: metrics.derivedRegStatus,
        takenCount: metrics.activeCount,
        remainingSeats: metrics.remainingSeats,
        occupancyPercent: metrics.occupancyPercent,
        isFull: metrics.isFull,
        featured: c.featured,
        tools: c.tools,
        sectionsCount: c.sections.length,
        sections: c.sections,
      };
    }),
  });
}
