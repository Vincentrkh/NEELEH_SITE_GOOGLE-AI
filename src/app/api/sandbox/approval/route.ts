import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiMsg } from "@/lib/i18n";
import {
  buildCrossAccountForbiddenPayload,
  isOwnSandboxAccount,
  requireSandboxStudent,
} from "@/lib/sandbox-auth";
import { ensureSandboxProgressRows } from "@/lib/sandbox-service";

type ApprovalBody = {
  accountId?: string;
  enrollmentId?: string;
  courseSlug?: string;
  decision?: "CONFIRMED" | "CANCELLED" | "PENDING";
  markPaid?: boolean;
  note?: string;
};

/**
 * POST /api/sandbox/approval/
 * شبیه‌سازی تأیید ثبت‌نام در محیط سندباکس:
 * - تنها روی رکورد SandboxEnrollment متعلق به همین دانشجوی آزمایشی اعمال می‌شود.
 * - هیچ نیازی به توکن یا رمز ادمین ندارد و هیچ تغییری در ثبت‌نام‌های اصلی ایجاد نمی‌کند.
 */
export async function POST(req: NextRequest) {
  const student = await requireSandboxStudent(req);
  if (!student) {
    return NextResponse.json(
      {
        error: await apiMsg(
          "احراز هویت سندباکس انجام نشده است (Authorization: Bearer <sandboxToken>)",
          "Sandbox authentication required",
        ),
      },
      { status: 401 },
    );
  }

  let body: ApprovalBody;
  try {
    body = (await req.json()) as ApprovalBody;
  } catch {
    return NextResponse.json(
      { error: await apiMsg("بدنه JSON نامعتبر است", "Invalid JSON body") },
      { status: 400 },
    );
  }

  const requestedAccountId =
    typeof body.accountId === "string" ? body.accountId.trim() : "";
  if (!isOwnSandboxAccount(student.id, requestedAccountId)) {
    return NextResponse.json(
      buildCrossAccountForbiddenPayload("ثبت‌نام", "enrollment"),
      { status: 403 },
    );
  }

  const enrollmentId = String(body.enrollmentId ?? "").trim();
  const courseSlug = String(body.courseSlug ?? "").trim();
  const decision = body.decision ?? "CONFIRMED";

  if (!["CONFIRMED", "CANCELLED", "PENDING"].includes(decision)) {
    return NextResponse.json(
      { error: await apiMsg("وضعیت درخواستی معتبر نیست", "Invalid approval decision") },
      { status: 400 },
    );
  }

  if (enrollmentId) {
    const targetById = await db.sandboxEnrollment.findUnique({
      where: { id: enrollmentId },
      select: { accountId: true },
    });
    if (targetById && targetById.accountId !== student.id) {
      return NextResponse.json(
        buildCrossAccountForbiddenPayload("ثبت‌نام", "enrollment"),
        { status: 403 },
      );
    }
  }

  const enrollment = await db.sandboxEnrollment.findFirst({
    where: {
      accountId: student.id,
      ...(enrollmentId
        ? { id: enrollmentId }
        : courseSlug
          ? { course: { slug: courseSlug } }
          : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      course: {
        select: { id: true, slug: true, title: true },
      },
    },
  });

  if (!enrollment) {
    return NextResponse.json(
      {
        error: await apiMsg(
          "ثبت‌نام آزمایشی برای تأیید یافت نشد. ابتدا در یک دوره ثبت‌نام کنید.",
          "No matching sandbox enrollment found. Create an enrollment first.",
        ),
      },
      { status: 404 },
    );
  }

  const updated = await db.sandboxEnrollment.update({
    where: { id: enrollment.id },
    data: {
      status: decision,
      approvedVia: "SANDBOX_SELF_APPROVAL",
      confirmedAt: decision === "CONFIRMED" ? new Date() : null,
      ...(body.markPaid !== undefined
        ? { paymentStatus: body.markPaid ? "PAID" : "UNPAID" }
        : decision === "CONFIRMED"
          ? { paymentStatus: "PAID" }
          : {}),
      ...(body.note !== undefined
        ? { note: String(body.note).trim().slice(0, 500) || null }
        : {}),
    },
  });

  if (decision === "CONFIRMED") {
    await ensureSandboxProgressRows(updated.id, enrollment.course.id);
    await db.sandboxMessage.create({
      data: {
        accountId: student.id,
        courseId: enrollment.course.id,
        title: `تأیید آزمایشی ثبت‌نام: ${enrollment.course.title}`,
        body: `ثبت‌نام آزمایشی شما با کد پیگیری ${updated.trackingCode} تأیید شد. اکنون می‌توانید سرفصل‌ها و پیشرفت دوره را در مسیر Progress بررسی و ثبت کنید.`,
        category: "ENROLLMENT",
      },
    });
  } else if (decision === "CANCELLED") {
    await db.sandboxMessage.create({
      data: {
        accountId: student.id,
        courseId: enrollment.course.id,
        title: `لغو آزمایشی ثبت‌نام: ${enrollment.course.title}`,
        body: `وضعیت ثبت‌نام آزمایشی ${updated.trackingCode} به لغوشده تغییر یافت.`,
        category: "ENROLLMENT",
      },
    });
  }

  return NextResponse.json({
    ok: true,
    environment: "SANDBOX",
    enrollment: {
      id: updated.id,
      trackingCode: updated.trackingCode,
      courseSlug: enrollment.course.slug,
      courseTitle: enrollment.course.title,
      status: updated.status,
      paymentStatus: updated.paymentStatus,
      approvedVia: updated.approvedVia,
      confirmedAt: updated.confirmedAt ? updated.confirmedAt.toISOString() : null,
    },
  });
}
