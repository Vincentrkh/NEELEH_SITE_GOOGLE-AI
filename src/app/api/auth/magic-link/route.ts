import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createMagicLoginToken } from "@/lib/auth";
import { isValidPhone, normalizePhone } from "@/lib/format";
import { apiMsg, getServerLang } from "@/lib/i18n";
import { dispatchEmailNotification, isSmtpConfigured } from "@/lib/messaging";
import { checkSlidingRateLimit, extractClientIp } from "@/lib/security";
import { getSiteBaseUrl } from "@/lib/seo";
import { buildMagicLinkSchema } from "@/lib/validation/schemas";

/**
 * POST /api/auth/magic-link/
 * ارسال لینک یک‌بارمصرف امن ورود (HMAC با انقضای ۱۵ دقیقه) از طریق SMTP.
 */
export async function POST(req: NextRequest) {
  try {
    const ip = extractClientIp(req.headers);
    const rlIp = checkSlidingRateLimit("magic-link-ip", ip, 5, 60 * 1000);
    if (!rlIp.allowed) {
      return NextResponse.json(
        {
          error: await apiMsg(
            "تعداد درخواست‌ها بیش از حد مجاز است. لطفاً کمی صبر کنید.",
            "Too many requests. Please wait a minute.",
          ),
        },
        { status: 429, headers: { "Retry-After": String(rlIp.retryAfterSec) } },
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return NextResponse.json(
        { error: await apiMsg("بدنه درخواست نامعتبر است.", "Invalid JSON payload.") },
        { status: 400 },
      );
    }

    const lang = await getServerLang();
    const parsed = buildMagicLinkSchema(lang).safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            (await apiMsg("ایمیل یا شماره موبایل معتبر وارد کنید.", "Enter a valid email or mobile number.")),
        },
        { status: 400 },
      );
    }

    const identifier = parsed.data.identifier.trim();
    const normalizedId = identifier.toLowerCase();
    const rlTarget = checkSlidingRateLimit("magic-link-id", normalizedId, 3, 10 * 60 * 1000);
    if (!rlTarget.allowed) {
      return NextResponse.json(
        {
          error: await apiMsg(
            "لینک ورود به‌تازگی برای این حساب ارسال شده است. لطفاً چند دقیقه صبر کنید.",
            "A sign-in link was recently requested. Please wait a few minutes.",
          ),
        },
        { status: 429, headers: { "Retry-After": String(rlTarget.retryAfterSec) } },
      );
    }

    const smtpReady = isSmtpConfigured();

    let user: { id: string; name: string; email: string | null } | null = null;
    if (identifier.includes("@")) {
      user = await db.user.findFirst({
        where: { email: normalizedId },
        select: { id: true, name: true, email: true },
      });
    } else {
      const phone = normalizePhone(identifier);
      if (isValidPhone(phone)) {
        user = await db.user.findUnique({
          where: { phone },
          select: { id: true, name: true, email: true },
        });
      }
    }

    if (user && user.email && smtpReady) {
      const token = createMagicLoginToken(user.id);
      const baseUrl = getSiteBaseUrl();
      const verifyUrl = `${baseUrl}/auth/verify/?token=${encodeURIComponent(token)}`;
      await dispatchEmailNotification({
        to: user.email,
        studentName: user.name,
        subject:
          lang === "fa"
            ? "لینک یک‌بارمصرف ورود به آکادمی نیله"
            : "Your one-time sign-in link — Neeleh Academy",
        text:
          lang === "fa"
            ? `برای ورود مستقیم به پنل خود، طی ۱۵ دقیقه آینده روی لینک زیر کلیک کنید:\n\n${verifyUrl}\n\nاگر شما این درخواست را نداده‌اید، این ایمیل را نادیده بگیرید.`
            : `Click the one-time link below within 15 minutes to sign in to your portal:\n\n${verifyUrl}\n\nIf you did not request this, you can safely ignore this email.`,
      }).catch(() => {});
    }

    // پاسخ یکسان بدون افشای وجود یا عدم وجود حساب کاربری
    return NextResponse.json({
      ok: true,
      smtpConfigured: smtpReady,
      message: smtpReady
        ? await apiMsg(
            "اگر حساب کاربری و ایمیل معتبری با این مشخصات ثبت شده باشد، لینک ورود یک‌بارمصرف تا لحظاتی دیگر ارسال می‌شود.",
            "If an account with a valid email matches those details, a one-time sign-in link has been sent.",
          )
        : await apiMsg(
            "در حال حاضر سرویس ارسال ایمیل (SMTP) فعال نیست؛ لطفاً با شماره موبایل و رمز عبور وارد شوید یا با پشتیبانی تماس بگیرید.",
            "Email delivery (SMTP) is not currently configured; please sign in with your mobile number and password.",
          ),
    });
  } catch (e) {
    console.error("magic link error", e);
    return NextResponse.json(
      { error: await apiMsg("خطا در پردازش درخواست", "Failed to process sign-in request") },
      { status: 500 },
    );
  }
}
