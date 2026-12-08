import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { localeNumber, localePrice } from "@/lib/format";
import { localizedCourse } from "@/lib/content";
import { dict, getServerLang } from "@/lib/i18n";
import { deriveCourseEnrollmentMetrics } from "@/lib/domain/course-stats";
import { DashboardCoursesToolbar } from "@/components/dashboard-courses-toolbar";
import { DashboardCoursesTabs } from "@/components/dashboard-courses-tabs";
import { Plus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardCoursesPage() {
  const user = await getCurrentUser();
  const lang = await getServerLang();
  const fa = lang === "fa";
  const isAdmin = !!user?.roles.includes("ADMIN");
  if (!isAdmin && !user?.permissions.includes("course.view")) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        {fa ? "دسترسی مجاز نیست" : "Access denied"}
      </div>
    );
  }
  const canCreate = isAdmin || !!user?.permissions.includes("course.create");
  const canEdit = isAdmin || !!user?.permissions.includes("course.update");
  const t = dict[lang].dashboard;

  const rawCourses = await db.course.findMany({
    orderBy: [{ tier: "asc" }, { sortOrder: "asc" }],
    include: {
      sections: { select: { id: true } },
      registrations: {
        select: {
          status: true,
          paymentStatus: true,
          priceSnapshot: true,
        },
      },
    },
  });

  const courses = rawCourses.map((c) => {
    const metrics = deriveCourseEnrollmentMetrics({
      capacity: c.capacity,
      currentRegStatus: c.regStatus,
      coursePrice: c.price,
      registrations: c.registrations,
    });
    return { ...c, metrics };
  });

  const totalActiveRegs = courses.reduce((sum, c) => sum + c.metrics.activeCount, 0);
  const totalConfirmedRegs = courses.reduce((sum, c) => sum + c.metrics.confirmedCount, 0);
  const totalPendingRegs = courses.reduce((sum, c) => sum + c.metrics.pendingCount, 0);
  const totalFullCourses = courses.filter((c) => c.metrics.derivedRegStatus === "FULL").length;
  const totalRevenue = courses.reduce((sum, c) => sum + c.metrics.paidRevenue, 0);

  const tabRows = courses.map((c) => {
    const lc = localizedCourse(lang, c);
    return {
      id: c.id,
      slug: c.slug,
      tier: c.tier as "BEGINNER" | "INTERMEDIATE" | "PRO",
      title: lc.title,
      category: lc.category,
      price: c.price,
      capacity: c.capacity,
      published: c.published,
      metrics: {
        activeCount: c.metrics.activeCount,
        confirmedCount: c.metrics.confirmedCount,
        pendingCount: c.metrics.pendingCount,
        occupancyPercent: c.metrics.occupancyPercent,
        derivedRegStatus: c.metrics.derivedRegStatus,
      },
    };
  });

  return (
    <div className="space-y-2.5">
      {/* Compact Header + Toolbar */}
      <div className="flex items-center justify-between gap-2 flex-wrap border-b border-border pb-2">
        <div>
          <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            {t.coursesEyebrow}
          </p>
          <div className="flex flex-wrap items-baseline gap-2">
            <h1 className="text-base sm:text-lg font-medium tracking-[-0.02em]">
              {t.coursesTitle}
            </h1>
            <span className="text-[11px] text-muted-foreground">
              {t.coursesSummary
                .replace("{count}", localeNumber(lang, courses.length))
                .replace("{published}", localeNumber(lang, courses.filter((c) => c.published).length))}
            </span>
          </div>
        </div>
        {canCreate && (
          <Link
            href="/dashboard/courses/new"
            className="flex h-7 min-h-0 items-center gap-1.5 bg-foreground text-background rounded-md px-2.5 text-xs font-medium hover:opacity-90 transition-opacity"
          >
            <Plus className="size-3.5" aria-hidden />
            {t.coursesNew}
          </Link>
        )}
      </div>

      {/* Compact Live KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <div className="rounded-lg border border-border bg-card px-2.5 py-2 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] text-muted-foreground truncate">
              {fa ? "ثبت‌نام فعال" : "Active regs"}
            </div>
            <div className="text-[10px] text-muted-foreground tabular-nums truncate">
              {fa
                ? `${localeNumber(lang, totalConfirmedRegs)} تایید · ${localeNumber(lang, totalPendingRegs)} انتظار`
                : `${totalConfirmedRegs} conf · ${totalPendingRegs} pend`}
            </div>
          </div>
          <div className="text-base sm:text-lg font-medium tabular-nums shrink-0">
            {localeNumber(lang, totalActiveRegs)}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card px-2.5 py-2 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] text-muted-foreground truncate">
              {fa ? "تکمیل‌ظرفیت" : "Full cohorts"}
            </div>
            <div className="text-[10px] text-muted-foreground truncate">
              {fa ? "همگام با ثبت‌نام‌ها" : "Auto-synced"}
            </div>
          </div>
          <div className="text-base sm:text-lg font-medium tabular-nums shrink-0">
            {localeNumber(lang, totalFullCourses)}/{localeNumber(lang, courses.length)}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card px-2.5 py-2 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] text-muted-foreground truncate">
              {fa ? "ظرفیت کل صندلی" : "Total capacity"}
            </div>
            <div className="text-[10px] text-muted-foreground tabular-nums truncate">
              {fa
                ? `${localeNumber(
                    lang,
                    courses.reduce((sum, c) => sum + c.metrics.remainingSeats, 0),
                  )} باقیمانده`
                : `${courses.reduce((sum, c) => sum + c.metrics.remainingSeats, 0)} remaining`}
            </div>
          </div>
          <div className="text-base sm:text-lg font-medium tabular-nums shrink-0">
            {localeNumber(lang, courses.reduce((sum, c) => sum + c.capacity, 0))}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card px-2.5 py-2 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] text-muted-foreground truncate">
              {fa ? "درآمد پرداخت‌شده" : "Paid revenue"}
            </div>
            <div className="text-[10px] text-muted-foreground truncate">
              {fa ? "وصولی ثبت‌شده" : "Verified"}
            </div>
          </div>
          <div className="text-xs sm:text-sm font-medium tabular-nums shrink-0">
            {totalRevenue > 0 ? localePrice(lang, totalRevenue) : fa ? "۰ تومان" : "0"}
          </div>
        </div>
      </div>

      {/* Sync & AI Course Creation Toolbar */}
      <DashboardCoursesToolbar canCreate={canCreate} canEdit={canEdit} />

      {/* Compact Single-Table Tier-Tabbed View */}
      <DashboardCoursesTabs courses={tabRows} canCreate={canCreate} canEdit={canEdit} />
    </div>
  );
}
