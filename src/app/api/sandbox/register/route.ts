import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { isValidPhone, normalizePhone } from "@/lib/format";
import { apiMsg } from "@/lib/i18n";
import { generateTrackingCode } from "@/lib/domain/academy-rules";
import { checkSlidingRateLimit, extractClientIp } from "@/lib/security";
import { normalizeSocialsInput } from "@/lib/socials";
import {
  createSandboxSession,
  toSafeSandboxAccount,
} from "@/lib/sandbox-auth";
import { ensureSandboxProgressRows } from "@/lib/sandbox-service";

type RegisterBody = {
  name?: string;
  nameEn?: string;
  phone?: string;
  password?: string;
  email?: string;
  field?: string;
  education?: string;
  courseSlug?: string;
  note?: string;
  telegram?: string;
  whatsapp?: string;
  eitaa?: string;
  bale?: string;
  instagram?: string;
  linkedin?: string;
};

/**
 * POST /api/sandbox/register/
 * ثبت‌نام دانشجوی جدید در محیط آزمایشی سندباکس (کاملاً ایزوله و با نقش محدود SANDBOX_STUDENT).
 */
export async function POST(req: NextRequest) {
  const ip = extractClientIp(req.headers);
  const rl = checkSlidingRateLimit("sandbox-register-ip", ip, 20, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: await apiMsg(
          "تعداد درخواست‌های ثبت‌نام آزمایشی بیش از حد مجاز است.",
          "Too many sandbox registration requests.",
        ),
      },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
    );
  }

  let body: RegisterBody;
  try {
    body = (await req.json()) as RegisterBody;
  } catch {
    return NextResponse.json(
      { error: await apiMsg("بدنه JSON نامعتبر است", "Invalid JSON request body") },
      { status: 400 },
    );
  }

  const name = String(body.name ?? "").trim().slice(0, 80);
  const nameEn = body.nameEn ? String(body.nameEn).trim().slice(0, 80) : null;
  const phone = normalizePhone(String(body.phone ?? ""));
  const password = String(body.password ?? "");
  const email = body.email ? String(body.email).trim().slice(0, 120) : null;
  const field = body.field ? String(body.field).trim().slice(0, 120) : null;
  const education = body.education
    ? String(body.education).trim().slice(0, 120)
    : null;
  const courseSlug = String(body.courseSlug ?? "").trim();
  const note = String(body.note ?? "").trim().slice(0, 500);

  if (name.length < 3) {
    return NextResponse.json(
      { error: await apiMsg("نام کامل باید حداقل ۳ کاراکتر باشد", "Name must be at least 3 characters") },
      { status: 400 },
    );
  }

  if (!isValidPhone(phone)) {
    return NextResponse.json(
      {
        error: await apiMsg(
          "شماره موبایل معتبر نیست (مثال: 09121234567)",
          "Invalid mobile phone number (e.g. 09121234567)",
        ),
      },
      { status: 400 },
    );
  }

  if (password.length < 6 || password.length > 128) {
    return NextResponse.json(
      {
        error: await apiMsg(
          "رمز عبور باید بین ۶ تا ۱۲۸ کاراکتر باشد",
          "Password must be between 6 and 128 characters",
        ),
      },
      { status: 400 },
    );
  }

  const existing = await db.sandboxAccount.findUnique({ where: { phone } });
  if (existing) {
    return NextResponse.json(
      {
        error: await apiMsg(
          "این شماره قبلاً در محیط آزمایشی ثبت شده است. از مسیر Login وارد شوید.",
          "This phone number is already registered in the sandbox. Use Login instead.",
        ),
      },
      { status: 409 },
    );
  }

  let course: { id: string; slug: string; title: string; price: number } | null =
    null;
  if (courseSlug) {
    course = await db.course.findFirst({
      where: { slug: courseSlug, published: true },
      select: { id: true, slug: true, title: true, price: true },
    });
    if (!course) {
      return NextResponse.json(
        { error: await apiMsg("دوره انتخاب‌شده یافت نشد", "Requested course not found") },
        { status: 404 },
      );
    }
  }

  const socials = normalizeSocialsInput({
    telegram: body.telegram,
    whatsapp: body.whatsapp,
    eitaa: body.eitaa,
    bale: body.bale,
    instagram: body.instagram,
    linkedin: body.linkedin,
  });

  const account = await db.sandboxAccount.create({
    data: {
      phone,
      name,
      nameEn,
      email,
      password: hashPassword(password),
      field,
      education,
      telegram: socials.telegram,
      whatsapp: socials.whatsapp,
      eitaa: socials.eitaa,
      bale: socials.bale,
      instagram: socials.instagram,
      linkedin: socials.linkedin,
      role: "SANDBOX_STUDENT",
      isDemo: false,
    },
  });

  let enrollment = null;
  if (course) {
    enrollment = await db.sandboxEnrollment.create({
      data: {
        accountId: account.id,
        courseId: course.id,
        trackingCode: generateTrackingCode("SBX", course.slug),
        status: "PENDING",
        paymentStatus: "UNPAID",
        priceSnapshot: course.price,
        note: note || null,
      },
    });
    await ensureSandboxProgressRows(enrollment.id, course.id);
  }

  await db.sandboxMessage.create({
    data: {
      accountId: account.id,
      courseId: course?.id ?? null,
      title: "حساب دانشجوی آزمایشی ایجاد شد",
      body: course
        ? `ثبت‌نام آزمایشی شما در دوره «${course.title}» با وضعیت در انتظار تأیید ثبت شد.`
        : "ثبت‌نام شما در محیط آزمایشی با دسترسی محدود دانشجویی با موفقیت انجام شد.",
      category: course ? "ENROLLMENT" : "SYSTEM",
    },
  });

  const { sandboxToken, expiresAt } = await createSandboxSession(account.id);

  return NextResponse.json(
    {
      ok: true,
      environment: "SANDBOX",
      account: toSafeSandboxAccount(account),
      sandboxToken,
      expiresAt: expiresAt.toISOString(),
      enrollment: enrollment
        ? {
            id: enrollment.id,
            courseSlug: course!.slug,
            courseTitle: course!.title,
            trackingCode: enrollment.trackingCode,
            status: enrollment.status,
            paymentStatus: enrollment.paymentStatus,
          }
        : null,
    },
    { status: 201 },
  );
}
