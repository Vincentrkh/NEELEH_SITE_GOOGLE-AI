import { NextRequest, NextResponse } from "next/server";
import { apiMsg } from "@/lib/i18n";
import { requireSandboxStudent } from "@/lib/sandbox-auth";
import {
  buildSandboxCourseContentPayload,
  verifySandboxCourseContentAccess,
} from "@/lib/sandbox-content";

export const dynamic = "force-dynamic";

/**
 * GET /api/sandbox/content/
 * دریافت محتوای آزمایشی دوره (درس متنی، راهنمای PDF و ویدئوی نمونه MP4).
 * دسترسی تنها زمانی برقرار است که ثبت‌نام دانشجوی جاری در وضعیت CONFIRMED و PAID باشد.
 */
export async function GET(req: NextRequest) {
  const student = await requireSandboxStudent(req);
  if (!student) {
    return NextResponse.json(
      {
        ok: false,
        environment: "SANDBOX",
        error: await apiMsg(
          "احراز هویت سندباکس انجام نشده است (Authorization: Bearer <sandboxToken>)",
          "Sandbox authentication required",
        ),
      },
      { status: 401 },
    );
  }

  const url = new URL(req.url);
  const requestedAccountId = url.searchParams.get("accountId")?.trim();
  const enrollmentId = url.searchParams.get("enrollmentId")?.trim();
  const courseSlug = url.searchParams.get("courseSlug")?.trim();

  const access = await verifySandboxCourseContentAccess(student.id, {
    requestedAccountId,
    enrollmentId,
    courseSlug,
  });

  if (!access.allowed) {
    return NextResponse.json(
      {
        ok: false,
        environment: "SANDBOX",
        code: access.code,
        error: await apiMsg(access.messageFa, access.messageEn),
        ...(access.enrollmentStatus
          ? { enrollmentStatus: access.enrollmentStatus }
          : {}),
        ...(access.paymentStatus ? { paymentStatus: access.paymentStatus } : {}),
      },
      { status: access.status },
    );
  }

  const rawItems = await buildSandboxCourseContentPayload(access.course);
  const encodedEnr = encodeURIComponent(access.enrollment.id);
  const items = rawItems.map((item) =>
    item.downloadUrl
      ? {
          ...item,
          downloadUrl: `${item.downloadUrl}&enrollmentId=${encodedEnr}`,
        }
      : item,
  );

  return NextResponse.json({
    ok: true,
    environment: "SANDBOX",
    accountId: student.id,
    enrollment: {
      id: access.enrollment.id,
      trackingCode: access.enrollment.trackingCode,
      status: access.enrollment.status,
      paymentStatus: access.enrollment.paymentStatus,
      confirmedAt: access.enrollment.confirmedAt
        ? access.enrollment.confirmedAt.toISOString()
        : null,
    },
    course: access.course,
    items,
  });
}
