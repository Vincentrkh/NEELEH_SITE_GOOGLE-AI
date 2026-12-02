import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiMsg } from "@/lib/i18n";
import {
  buildCrossAccountForbiddenPayload,
  isOwnSandboxAccount,
  requireSandboxStudent,
} from "@/lib/sandbox-auth";
import { summarizeSandboxProgress } from "@/lib/sandbox-service";

export const dynamic = "force-dynamic";

/**
 * GET /api/sandbox/dashboard/
 * دریافت خلاصه اطلاعات پنل دانشجوی آزمایشی (محدود به حساب جاری).
 */
export async function GET(req: NextRequest) {
  const student = await requireSandboxStudent(req);
  if (!student) {
    return NextResponse.json(
      { error: await apiMsg("احراز هویت سندباکس انجام نشده است", "Sandbox authentication required") },
      { status: 401 },
    );
  }

  const requestedAccountId = new URL(req.url).searchParams.get("accountId")?.trim();
  if (!isOwnSandboxAccount(student.id, requestedAccountId)) {
    return NextResponse.json(
      buildCrossAccountForbiddenPayload("پنل دانشجو", "dashboard"),
      { status: 403 },
    );
  }

  const [enrollments, messages, publishedCoursesCount] = await Promise.all([
    db.sandboxEnrollment.findMany({
      where: { accountId: student.id },
      orderBy: { createdAt: "desc" },
      include: {
        course: {
          select: {
            id: true,
            slug: true,
            title: true,
            titleEn: true,
            tier: true,
            durationHrs: true,
          },
        },
        progress: { orderBy: { order: "asc" } },
      },
    }),
    db.sandboxMessage.findMany({
      where: { accountId: student.id },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    db.course.count({ where: { published: true } }),
  ]);

  const enrichedEnrollments = enrollments.map((e) => {
    const stats = summarizeSandboxProgress(e.progress);
    return {
      id: e.id,
      trackingCode: e.trackingCode,
      status: e.status,
      paymentStatus: e.paymentStatus,
      priceSnapshot: e.priceSnapshot,
      confirmedAt: e.confirmedAt ? e.confirmedAt.toISOString() : null,
      createdAt: e.createdAt.toISOString(),
      course: e.course,
      progressPercent: stats.progressPercent,
      completedModules: stats.completedModules,
      totalModules: stats.totalModules,
      examEligible: e.status === "CONFIRMED" && stats.examEligible,
    };
  });

  const confirmedEnrollments = enrichedEnrollments.filter(
    (e) => e.status === "CONFIRMED",
  );
  const overallProgressPercent =
    confirmedEnrollments.length > 0
      ? Math.round(
          confirmedEnrollments.reduce((acc, item) => acc + item.progressPercent, 0) /
            confirmedEnrollments.length,
        )
      : 0;

  const unreadMessages = messages.filter((m) => !m.readAt).length;

  return NextResponse.json({
    ok: true,
    environment: "SANDBOX",
    account: {
      id: student.id,
      name: student.name,
      phone: student.phone,
      role: student.role,
      isAdmin: false,
      permissions: student.permissions,
    },
    summary: {
      totalEnrollments: enrichedEnrollments.length,
      pendingCount: enrichedEnrollments.filter((e) => e.status === "PENDING").length,
      confirmedCount: confirmedEnrollments.length,
      cancelledCount: enrichedEnrollments.filter((e) => e.status === "CANCELLED").length,
      unreadMessages,
      overallProgressPercent,
      publishedCoursesCount,
    },
    enrollments: enrichedEnrollments,
    recentMessages: messages.slice(0, 5).map((m) => ({
      id: m.id,
      title: m.title,
      body: m.body,
      category: m.category,
      readAt: m.readAt ? m.readAt.toISOString() : null,
      createdAt: m.createdAt.toISOString(),
    })),
  });
}
