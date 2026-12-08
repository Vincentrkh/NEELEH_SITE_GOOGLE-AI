import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowRight, ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n";
import { CourseEditor, type CourseData } from "@/components/course-editor";
import { deriveCourseEnrollmentMetrics } from "@/lib/domain/course-stats";

export const dynamic = "force-dynamic";

export default async function EditCoursePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user?.permissions.includes("course.update")) {
    redirect("/dashboard/courses");
  }
  const lang = await getServerLang();

  const { id } = await params;
  const course = await db.course.findUnique({
    where: { id },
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
  if (!course) notFound();

  const metrics = deriveCourseEnrollmentMetrics({
    capacity: course.capacity,
    currentRegStatus: course.regStatus,
    coursePrice: course.price,
    registrations: course.registrations,
  });

  const initial: CourseData = {
    id: course.id,
    title: course.title,
    titleEn: course.titleEn ?? "",
    tier: course.tier as "BEGINNER" | "INTERMEDIATE" | "PRO",
    category: course.category,
    categoryEn: course.categoryEn ?? "",
    description: course.description,
    descriptionEn: course.descriptionEn,
    about: course.about,
    aboutEn: course.aboutEn,
    tags: course.tags ? course.tags.split(",").filter(Boolean) : [],
    tagsEn: course.tagsEn ? course.tagsEn.split(",").filter(Boolean) : [],
    outputs: course.outputs ? course.outputs.split("\n").filter(Boolean) : [],
    outputsEn: course.outputsEn ? course.outputsEn.split("\n").filter(Boolean) : [],
    prereqs: course.prereqs,
    prereqsEn: course.prereqsEn,
    tools: course.tools ?? "",
    durationHrs: course.durationHrs,
    sessionDurationHrs: course.sessionDurationHrs,
    sessionsPerWeek: course.sessionsPerWeek,
    price: course.price,
    capacity: course.capacity,
    regStatus: metrics.derivedRegStatus,
    featured: course.featured,
    published: course.published,
    bannerUrl: course.bannerUrl ?? "",
    sortOrder: course.sortOrder,
    sections: course.sections.map((s) => ({
      id: s.id,
      title: s.title,
      items: s.items ? s.items.split("\n").filter(Boolean) : [],
    })),
    metrics,
  };

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <Link
            href="/dashboard/courses"
            className="inline-flex h-7 min-h-0 items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors mb-1"
          >
            <ArrowRight className="size-3 rtl:-scale-x-100" />
            {lang === "fa" ? "بازگشت به دوره‌ها" : "Back to courses"}
          </Link>
          <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-0.5">
            [{lang === "fa" ? " ویرایش دوره " : " Edit course "}]
          </p>
          <h1 className="text-lg sm:text-xl font-medium tracking-[-0.025em] line-clamp-2">
            {course.title}
          </h1>
        </div>
        <a
          href={`/courses/${course.slug}`}
          target="_blank"
          className="flex h-8 min-h-0 items-center gap-1.5 border border-border rounded-md px-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-secondary/40 transition-colors"
        >
          <ExternalLink className="size-3.5" />
          {lang === "fa" ? "مشاهده در سایت" : "View on site"}
        </a>
      </div>

      <CourseEditor initial={initial} />
    </div>
  );
}
