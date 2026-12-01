import { NextRequest, NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { apiMsg } from "@/lib/i18n";
import { syncAllCoursesStatsAndStatus } from "@/lib/course-sync";

/**
 * POST /api/dashboard/courses/sync
 * همگام‌سازی خودکار وضعیت ظرفیت، تکمیل‌ظرفیت (OPEN/FULL) و آمار ثبت‌نام تمام دوره‌ها و سانس‌ها با جدول Registration
 */
export async function POST(req: NextRequest) {
  const user = await requirePermission("course.update");
  if (!user) {
    return NextResponse.json(
      { error: await apiMsg("دسترسی مجاز نیست", "Not authorized") },
      { status: 403 },
    );
  }

  let forceAutoStatus = false;
  try {
    const body = (await req.json()) as { forceAutoStatus?: boolean };
    forceAutoStatus = Boolean(body?.forceAutoStatus);
  } catch {
    forceAutoStatus = false;
  }

  const result = await syncAllCoursesStatsAndStatus({ forceAutoStatus });

  return NextResponse.json({
    ok: true,
    syncedCourses: result.syncedCourses,
    updatedStatuses: result.updatedStatuses,
    metrics: Object.fromEntries(result.metricsByCourseId),
  });
}
