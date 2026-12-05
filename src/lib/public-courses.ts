import { db } from "@/lib/db";
import { localizedCourse } from "@/lib/content";
import { deriveCourseEnrollmentMetrics } from "@/lib/domain/course-stats";
import { resolveCourseCoverUrl } from "@/lib/course-cover";
import type { Lang } from "@/lib/i18n";

export type LiveCourseView = {
  id: string;
  slug: string;
  tier: string;
  tierNumber: 1 | 2 | 3;
  title: string;
  category: string;
  description: string;
  about: string;
  tags: string[];
  outputs: string[];
  prereqs: string[];
  tools: string | null;
  durationHrs: number;
  sessionDurationHrs: number;
  sessionsPerWeek: number;
  price: number;
  capacity: number;
  activeCount: number;
  confirmedCount: number;
  pendingCount: number;
  remainingSeats: number;
  occupancyPercent: number;
  isFull: boolean;
  regStatus: "OPEN" | "FULL" | "CLOSED";
  featured: boolean;
  bannerUrl: string;
  blogPostSlug: string | null;
  sortOrder: number;
  sections: { id: string; title: string; items: string[] }[];
};

function tierToNumber(tier: string): 1 | 2 | 3 {
  if (tier === "PRO") return 3;
  if (tier === "INTERMEDIATE") return 2;
  return 1;
}

/**
 * Loads all published courses directly from Prisma with live registration metrics
 * (`activeCount`, `confirmedCount`, `pendingCount`, `remainingSeats`, `regStatus`),
 * so homepage cards, editorial rows, catalog cards, and APIs always stay 100% synced.
 */
export async function listLivePublishedCourses(lang: Lang): Promise<LiveCourseView[]> {
  try {
    const courses = await db.course.findMany({
      where: { published: true },
      orderBy: [{ tier: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
      include: {
        sections: { orderBy: { order: "asc" } },
        registrations: {
          select: {
            status: true,
            paymentStatus: true,
            priceSnapshot: true,
          },
        },
      },
    });

    return courses.map((c) => {
      const lc = localizedCourse(lang, c);
      const metrics = deriveCourseEnrollmentMetrics({
        capacity: c.capacity,
        currentRegStatus: c.regStatus,
        coursePrice: c.price,
        registrations: c.registrations,
      });
      return {
        id: c.id,
        slug: c.slug,
        tier: c.tier,
        tierNumber: tierToNumber(c.tier),
        title: lc.title,
        category: lc.category,
        description: lc.description,
        about: lc.about,
        tags: lc.tags,
        outputs: lc.outputs,
        prereqs: lc.prereqs,
        tools: c.tools,
        durationHrs: c.durationHrs,
        sessionDurationHrs: c.sessionDurationHrs,
        sessionsPerWeek: c.sessionsPerWeek,
        price: c.price,
        capacity: metrics.capacity,
        activeCount: metrics.activeCount,
        confirmedCount: metrics.confirmedCount,
        pendingCount: metrics.pendingCount,
        remainingSeats: metrics.remainingSeats,
        occupancyPercent: metrics.occupancyPercent,
        isFull: metrics.isFull,
        regStatus: metrics.derivedRegStatus,
        featured: c.featured,
        bannerUrl: resolveCourseCoverUrl(c),
        blogPostSlug: c.blogPostSlug ?? null,
        sortOrder: c.sortOrder,
        sections: c.sections.map((s) => ({
          id: s.id,
          title: s.title,
          items: s.items ? s.items.split("\n").map((x) => x.trim()).filter(Boolean) : [],
        })),
      };
    });
  } catch {
    return [];
  }
}
