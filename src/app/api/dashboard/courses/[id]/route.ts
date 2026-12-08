import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { apiMsg } from "@/lib/i18n";
import { sanitizeSafeMediaUrl } from "@/lib/security";
import {
  clampStudioClassCapacity,
  deriveCourseEnrollmentMetrics,
} from "@/lib/domain/course-stats";
import { clampSessionDurationHrs } from "@/lib/domain/schedule-conflict";
import { syncCourseStatsAndStatus } from "@/lib/course-sync";

/**
 * GET /api/dashboard/courses/[id] — جزئیات یک دوره + آمار زنده ثبت‌نام
 * PUT /api/dashboard/courses/[id] — ویرایش کامل دوره (با بازنویسی sections و همگام‌سازی خودکار ظرفیت)
 * DELETE /api/dashboard/courses/[id] — حذف دوره
 */

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requirePermission("course.view");
  if (!user) return NextResponse.json({ error: await apiMsg("دسترسی مجاز نیست", "Not authorized") }, { status: 403 });

  const { id } = await params;
  const course = await db.course.findUnique({
    where: { id },
    include: {
      sections: { orderBy: { order: "asc" } },
      resources: { orderBy: { createdAt: "desc" } },
      sessions: { orderBy: { order: "asc" } },
      registrations: {
        select: {
          status: true,
          paymentStatus: true,
          priceSnapshot: true,
        },
      },
    },
  });
  if (!course) return NextResponse.json({ error: await apiMsg("دوره یافت نشد", "Course not found") }, { status: 404 });

  const metrics = deriveCourseEnrollmentMetrics({
    capacity: course.capacity,
    currentRegStatus: course.regStatus,
    coursePrice: course.price,
    registrations: course.registrations,
  });

  return NextResponse.json({
    course: {
      ...course,
      registrations: undefined,
      tagsArray: course.tags ? course.tags.split(",").filter(Boolean) : [],
      outputsArray: course.outputs ? course.outputs.split("\n").filter(Boolean) : [],
      sections: course.sections.map((s) => ({
        ...s,
        itemsArray: s.items ? s.items.split("\n").filter(Boolean) : [],
      })),
      registrationCount: metrics.activeCount,
      metrics,
    },
  });
}

type UpdateBody = {
  title?: string;
  titleEn?: string;
  tier?: "BEGINNER" | "INTERMEDIATE" | "PRO";
  category?: string;
  categoryEn?: string;
  description?: string;
  descriptionEn?: string;
  about?: string;
  aboutEn?: string;
  tags?: string[];
  tagsEn?: string[];
  outputs?: string[];
  outputsEn?: string[];
  prereqs?: string;
  prereqsEn?: string;
  tools?: string;
  durationHrs?: number;
  sessionDurationHrs?: number;
  sessionsPerWeek?: number;
  price?: number;
  capacity?: number;
  regStatus?: "OPEN" | "FULL" | "CLOSED";
  featured?: boolean;
  published?: boolean;
  bannerUrl?: string;
  blogPostSlug?: string;
  sortOrder?: number;
  sections?: { id?: string; title: string; items: string[] }[];
};

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requirePermission("course.update");
  if (!user) return NextResponse.json({ error: await apiMsg("دسترسی مجاز نیست", "Not authorized") }, { status: 403 });

  const { id } = await params;
  try {
    const body = (await req.json()) as UpdateBody;

    const existing = await db.course.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: await apiMsg("دوره یافت نشد", "Course not found") }, { status: 404 });

    let slug = existing.slug;
    if (body.title && body.title.trim() !== existing.title && !existing.slug) {
      const newSlug = slugify(body.titleEn?.trim() || body.title);
      if (newSlug) {
        const conflict = await db.course.findFirst({
          where: { slug: newSlug, NOT: { id } },
        });
        slug = conflict ? `${newSlug}-${Date.now().toString(36)}` : newSlug;
      }
    }

    if (body.sections !== undefined) {
      await db.courseSection.deleteMany({ where: { courseId: id } });
      if (body.sections.length > 0) {
        await db.courseSection.createMany({
          data: body.sections.map((s, i) => ({
            courseId: id,
            title: s.title,
            items: (s.items || []).join("\n"),
            order: i,
          })),
        });
      }
    }

    const course = await db.course.update({
      where: { id },
      data: {
        ...(body.title !== undefined ? { title: body.title.trim() } : {}),
        ...(body.titleEn !== undefined ? { titleEn: body.titleEn.trim() || null } : {}),
        ...(slug !== existing.slug ? { slug } : {}),
        ...(body.tier && ["BEGINNER", "INTERMEDIATE", "PRO"].includes(body.tier)
          ? { tier: body.tier }
          : {}),
        ...(body.category !== undefined ? { category: body.category.trim() } : {}),
        ...(body.categoryEn !== undefined ? { categoryEn: body.categoryEn.trim() || null } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.descriptionEn !== undefined ? { descriptionEn: body.descriptionEn } : {}),
        ...(body.about !== undefined ? { about: body.about } : {}),
        ...(body.aboutEn !== undefined ? { aboutEn: body.aboutEn } : {}),
        ...(body.tags !== undefined ? { tags: body.tags.join(",") } : {}),
        ...(body.tagsEn !== undefined ? { tagsEn: body.tagsEn.join(",") } : {}),
        ...(body.outputs !== undefined ? { outputs: body.outputs.join("\n") } : {}),
        ...(body.outputsEn !== undefined ? { outputsEn: body.outputsEn.join("\n") } : {}),
        ...(body.prereqs !== undefined ? { prereqs: body.prereqs } : {}),
        ...(body.prereqsEn !== undefined ? { prereqsEn: body.prereqsEn } : {}),
        ...(body.tools !== undefined ? { tools: body.tools.trim() || null } : {}),
        ...(body.durationHrs !== undefined
          ? { durationHrs: Math.max(0, Math.round(Number(body.durationHrs) || 0)) }
          : {}),
        ...(body.sessionDurationHrs !== undefined
          ? { sessionDurationHrs: clampSessionDurationHrs(Number(body.sessionDurationHrs) || 2) }
          : {}),
        ...(body.sessionsPerWeek !== undefined
          ? { sessionsPerWeek: Math.max(1, Math.min(5, Math.round(Number(body.sessionsPerWeek) || 2))) }
          : {}),
        ...(body.price !== undefined
          ? { price: Math.max(0, Math.round(Number(body.price) || 0)) }
          : {}),
        ...(body.capacity !== undefined
          ? { capacity: clampStudioClassCapacity(Number(body.capacity)) }
          : {}),
        ...(body.regStatus && ["OPEN", "FULL", "CLOSED"].includes(body.regStatus)
          ? { regStatus: body.regStatus }
          : {}),
        ...(body.featured !== undefined ? { featured: Boolean(body.featured) } : {}),
        ...(body.published !== undefined ? { published: Boolean(body.published) } : {}),
        ...(body.bannerUrl !== undefined ? { bannerUrl: body.bannerUrl ? sanitizeSafeMediaUrl(body.bannerUrl) || null : null } : {}),
        ...(body.blogPostSlug !== undefined ? { blogPostSlug: body.blogPostSlug?.trim() || null } : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
      },
      include: { sections: { orderBy: { order: "asc" } } },
    });

    const metrics = await syncCourseStatsAndStatus(db, id, {
      forceAutoStatus: body.regStatus !== undefined && body.regStatus !== "CLOSED",
    });

    return NextResponse.json({
      course: {
        ...course,
        regStatus: metrics?.derivedRegStatus ?? course.regStatus,
        tagsArray: course.tags ? course.tags.split(",").filter(Boolean) : [],
        outputsArray: course.outputs ? course.outputs.split("\n").filter(Boolean) : [],
        sections: course.sections.map((s) => ({
          ...s,
          itemsArray: s.items ? s.items.split("\n").filter(Boolean) : [],
        })),
        metrics,
      },
    });
  } catch (e) {
    console.error("course update error", e);
    return NextResponse.json({ error: await apiMsg("خطا در ویرایش دوره", "Course update failed") }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requirePermission("course.delete");
  if (!user) return NextResponse.json({ error: await apiMsg("دسترسی مجاز نیست", "Not authorized") }, { status: 403 });

  const { id } = await params;
  try {
    await db.course.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: await apiMsg("دوره یافت نشد", "Course not found") }, { status: 404 });
  }
}
