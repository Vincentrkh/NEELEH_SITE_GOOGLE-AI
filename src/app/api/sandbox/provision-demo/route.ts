import { NextRequest, NextResponse } from "next/server";
import { apiMsg } from "@/lib/i18n";
import { checkSlidingRateLimit, extractClientIp } from "@/lib/security";
import { provisionSandboxDemoStudent } from "@/lib/sandbox-service";

type Body = {
  slot?: "A" | "B";
  phone?: string;
  password?: string;
  name?: string;
  alsoCreateLimitedPortalStudent?: boolean;
};

/**
 * POST /api/sandbox/provision-demo/
 * ساخت یا بازنشانی حساب دانشجوی آزمایشی با دسترسی محدود (کاملاً ایزوله از ادمین و تنظیمات حساس).
 * پشتیبانی از دو حساب هم‌زمان با slot: "A" | "B" برای تست ایزوله‌سازی بین دو دانشجو.
 */
export async function POST(req: NextRequest) {
  const ip = extractClientIp(req.headers);
  const rl = checkSlidingRateLimit("sandbox-provision-ip", ip, 40, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: await apiMsg(
          "تعداد درخواست‌های ساخت حساب آزمایشی بیش از حد مجاز است.",
          "Too many sandbox provision requests. Please try again shortly.",
        ),
      },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
    );
  }

  let body: Body = {};
  try {
    const text = await req.text();
    if (text.trim()) body = JSON.parse(text) as Body;
  } catch {
    return NextResponse.json(
      { error: await apiMsg("بدنه JSON نامعتبر است", "Invalid JSON body") },
      { status: 400 },
    );
  }

  let slot: "A" | "B" = "A";
  if (body.slot !== undefined) {
    const normalizedSlot = String(body.slot).trim().toUpperCase();
    if (normalizedSlot !== "A" && normalizedSlot !== "B") {
      return NextResponse.json(
        {
          error: await apiMsg(
            "مقدار slot فقط می‌تواند A یا B باشد.",
            "slot must be either 'A' or 'B'.",
          ),
        },
        { status: 400 },
      );
    }
    slot = normalizedSlot;
  }

  if (
    body.password !== undefined &&
    (typeof body.password !== "string" ||
      (body.password.length > 0 &&
        (body.password.length < 6 || body.password.length > 128)))
  ) {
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

  try {
    const result = await provisionSandboxDemoStudent({
      slot,
      phone: typeof body.phone === "string" ? body.phone : undefined,
      password:
        typeof body.password === "string" && body.password.length >= 6
          ? body.password
          : undefined,
      name: typeof body.name === "string" ? body.name : undefined,
      alsoCreateLimitedPortalStudent: Boolean(
        body.alsoCreateLimitedPortalStudent,
      ),
    });

    return NextResponse.json({
      ok: true,
      environment: "SANDBOX",
      ...result,
    });
  } catch (e) {
    if (e instanceof Error && e.message === "CUSTOM_SANDBOX_ACCOUNT_EXISTS") {
      return NextResponse.json(
        {
          error: await apiMsg(
            "این شماره متعلق به یک حساب ثبت‌نام‌شده در سندباکس است. از مسیر Login وارد شوید یا شماره دیگری انتخاب کنید.",
            "This phone belongs to a custom registered sandbox student. Use Login or choose another demo phone.",
          ),
        },
        { status: 409 },
      );
    }
    console.error("sandbox provision-demo error", e);
    return NextResponse.json(
      {
        error: await apiMsg(
          "خطا در آماده‌سازی حساب دانشجوی آزمایشی",
          "Failed to provision sandbox demo student",
        ),
      },
      { status: 500 },
    );
  }
}
