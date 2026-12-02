import { NextRequest, NextResponse } from "next/server";
import { apiMsg } from "@/lib/i18n";
import { requireSandboxStudent } from "@/lib/sandbox-auth";
import { resetSandboxAccountData } from "@/lib/sandbox-service";

/**
 * POST /api/sandbox/reset/
 * بازنشانی داده‌های آزمایشی حساب دانشجوی جاری بدون تاثیر روی داده‌های اصلی سایت.
 */
export async function POST(req: NextRequest) {
  const student = await requireSandboxStudent(req);
  if (!student) {
    return NextResponse.json(
      {
        error: await apiMsg(
          "توکن آزمایشی معتبر در هدر Authorization: Bearer ارسال نشده است.",
          "Valid Sandbox Bearer token is required.",
        ),
      },
      { status: 401 },
    );
  }

  const seeded = await resetSandboxAccountData(student.id);
  return NextResponse.json({
    ok: true,
    environment: "SANDBOX",
    accountId: student.id,
    ...seeded,
  });
}
