import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/auth";
import { isValidPhone, normalizePhone } from "@/lib/format";
import { apiMsg } from "@/lib/i18n";
import { checkSlidingRateLimit, extractClientIp } from "@/lib/security";
import {
  createSandboxSession,
  toSafeSandboxAccount,
} from "@/lib/sandbox-auth";

type LoginBody = {
  phone?: string;
  password?: string;
};

/**
 * POST /api/sandbox/login/
 * ورود دانشجوی آزمایشی و دریافت توکن Bearer با دسترسی محدود SANDBOX_STUDENT.
 */
export async function POST(req: NextRequest) {
  const ip = extractClientIp(req.headers);
  const ipLimit = checkSlidingRateLimit("sandbox-login-ip", ip, 25, 10 * 60 * 1000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      {
        error: await apiMsg(
          "تعداد تلاش‌های ورود آزمایشی زیاد است. دقایقی بعد تلاش کنید.",
          "Too many sandbox login attempts. Try again later.",
        ),
      },
      { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSec) } },
    );
  }

  let body: LoginBody;
  try {
    body = (await req.json()) as LoginBody;
  } catch {
    return NextResponse.json(
      { error: await apiMsg("بدنه JSON نامعتبر است", "Invalid JSON request body") },
      { status: 400 },
    );
  }

  const phone = normalizePhone(String(body.phone ?? ""));
  const password = String(body.password ?? "");

  if (!isValidPhone(phone)) {
    return NextResponse.json(
      { error: await apiMsg("شماره موبایل معتبر نیست", "Invalid mobile phone number") },
      { status: 400 },
    );
  }

  if (!password || password.length > 256) {
    return NextResponse.json(
      { error: await apiMsg("رمز عبور الزامی است", "Password is required") },
      { status: 400 },
    );
  }

  const phoneLimit = checkSlidingRateLimit(
    "sandbox-login-phone",
    phone,
    12,
    10 * 60 * 1000,
  );
  if (!phoneLimit.allowed) {
    return NextResponse.json(
      {
        error: await apiMsg(
          "تلاش‌های ناموفق برای این شماره محدود شد. چند دقیقه صبر کنید.",
          "Too many failed attempts for this phone number.",
        ),
      },
      { status: 429, headers: { "Retry-After": String(phoneLimit.retryAfterSec) } },
    );
  }

  const account = await db.sandboxAccount.findUnique({ where: { phone } });
  if (!account || !verifyPassword(password, account.password)) {
    return NextResponse.json(
      {
        error: await apiMsg(
          "شماره یا رمز عبور در محیط آزمایشی نادرست است",
          "Invalid sandbox phone number or password",
        ),
      },
      { status: 401 },
    );
  }

  const { sandboxToken, expiresAt } = await createSandboxSession(account.id);

  return NextResponse.json({
    ok: true,
    environment: "SANDBOX",
    account: toSafeSandboxAccount(account),
    sandboxToken,
    expiresAt: expiresAt.toISOString(),
  });
}
