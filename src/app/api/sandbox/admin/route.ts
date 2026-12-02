import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { apiMsg } from "@/lib/i18n";
import {
  extractSandboxBearerToken,
  requireSandboxStudent,
} from "@/lib/sandbox-auth";

export const dynamic = "force-dynamic";

function buildSyntheticMockAdminData(action?: string) {
  return {
    ok: true,
    environment: "SANDBOX",
    isSyntheticMock: true,
    noticeFa:
      "این خروجی تماماً ساختگی (Mock) است و هیچ داده‌ای از دیتابیس واقعی، فایل .env، کلیدهای امضا یا کاربران سایت در آن وجود ندارد.",
    noticeEn:
      "100% synthetic mock telemetry — zero real DB, environment, secret, or production admin data.",
    ...(action ? { executedMockAction: action } : {}),
    syntheticSummary: {
      fakeCohortCode: "SBX-MOCK-COHORT-2026",
      fakeActiveSeats: 18,
      fakePendingApprovals: 4,
      fakeRevenueToman: 45_000_000,
    },
    syntheticAuditFeed: [
      {
        id: "mock-evt-01",
        actor: "synthetic-admin-demo",
        action: "MOCK_CAPACITY_REVIEW",
        target: "SAMPLE-ARCH-101",
        timestamp: "2026-12-01T10:00:00.000Z",
      },
      {
        id: "mock-evt-02",
        actor: "synthetic-admin-demo",
        action: "MOCK_PAYOUT_SYNC",
        target: "SAMPLE-BIM-202",
        timestamp: "2026-12-01T11:30:00.000Z",
      },
    ],
  };
}

/**
 * GET / POST /api/sandbox/admin/
 * Endpoint مدیریتی آزمایشی با داده‌های کاملاً ساختگی برای تست رد دسترسی واقعی 403 دانشجو.
 * - با توکن دانشجوی آزمایشی (SANDBOX_STUDENT): همواره پاسخ واقعی 403 Forbidden برمی‌گرداند.
 * - بدون احراز هویت: 401 Unauthorized.
 * - با نشست غیرادمین سایت: 403 Forbidden.
 * - تنها برای ادمین واقعی بدون توکن دانشجوی سندباکس: پاسخ 200 با داده‌های تماماً ساختگی.
 */
async function handleSandboxAdminRequest(req: NextRequest, method: "GET" | "POST") {
  const rawSandboxToken = extractSandboxBearerToken(req);
  if (rawSandboxToken) {
    const student = await requireSandboxStudent(req);
    if (!student) {
      return NextResponse.json(
        {
          ok: false,
          environment: "SANDBOX",
          code: "INVALID_SANDBOX_TOKEN",
          error: await apiMsg(
            "توکن آزمایشی نامعتبر یا منقضی شده است.",
            "Invalid or expired sandbox token.",
          ),
        },
        { status: 401 },
      );
    }

    return NextResponse.json(
      {
        ok: false,
        environment: "SANDBOX",
        code: "SANDBOX_ADMIN_FORBIDDEN",
        requiredRole: "SANDBOX_ADMIN",
        actualRole: student.role,
        missingPermission: "sandbox:admin.manage",
        accountId: student.id,
        attemptedMethod: method,
        error: await apiMsg(
          "رد دسترسی واقعی (403): حساب دانشجوی آزمایشی (SANDBOX_STUDENT) مجوز دسترسی به Endpoint مدیریتی را ندارد.",
          "Forbidden (403): SANDBOX_STUDENT accounts do not have permission to access the sandbox admin endpoint.",
        ),
      },
      { status: 403 },
    );
  }

  // Reject invalid Bearer format explicitly instead of falling back silently
  const authHeader = (req.headers.get("authorization") ?? "").trim();
  const altHeader = (req.headers.get("x-sandbox-token") ?? "").trim();
  if (authHeader || altHeader) {
    return NextResponse.json(
      {
        ok: false,
        environment: "SANDBOX",
        code: "SANDBOX_AUTH_INVALID",
        error: await apiMsg(
          "توکن ارسال‌شده معتبر نیست.",
          "Provided authorization credential is not valid.",
        ),
      },
      { status: 401 },
    );
  }

  const portalUser = await getCurrentUser();
  if (!portalUser) {
    return NextResponse.json(
      {
        ok: false,
        environment: "SANDBOX",
        code: "AUTH_REQUIRED",
        error: await apiMsg(
          "برای دسترسی به این Endpoint احراز هویت الزامی است.",
          "Authentication required.",
        ),
      },
      { status: 401 },
    );
  }

  if (!portalUser.roles.includes("ADMIN")) {
    return NextResponse.json(
      {
        ok: false,
        environment: "SANDBOX",
        code: "ROLE_ADMIN_REQUIRED",
        requiredRole: "ADMIN",
        actualRoles: portalUser.roles,
        error: await apiMsg(
          "رد دسترسی واقعی (403): این حساب فاقد نقش مدیریتی است.",
          "Forbidden (403): Admin role is required for this endpoint.",
        ),
      },
      { status: 403 },
    );
  }

  let requestedAction: string | undefined;
  if (method === "POST") {
    try {
      const text = await req.text();
      if (text.trim()) {
        const parsed = JSON.parse(text) as { action?: unknown };
        if (typeof parsed.action === "string") {
          requestedAction = parsed.action.trim().slice(0, 64) || undefined;
        }
      }
    } catch {
      return NextResponse.json(
        { error: await apiMsg("بدنه JSON نامعتبر است", "Invalid JSON body") },
        { status: 400 },
      );
    }
  }

  return NextResponse.json(buildSyntheticMockAdminData(requestedAction));
}

export async function GET(req: NextRequest) {
  return handleSandboxAdminRequest(req, "GET");
}

export async function POST(req: NextRequest) {
  return handleSandboxAdminRequest(req, "POST");
}
