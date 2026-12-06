import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { checkSlidingRateLimit, extractClientIp } from "@/lib/security";
import { getQuickBankSnapshot, syncQuickBankSources } from "@/lib/quick-bank-sync";

export const dynamic = "force-dynamic";

/**
 * POST /api/quick-bank/refresh
 * Allows visitors (rate-limited + cooldown) or staff/admin to trigger live GitHub/RSS sync
 * across already-registered sources and return fresh Quick Bank data.
 */
export async function POST(req: NextRequest) {
  const user = await getCurrentUser().catch(() => null);
  const isStaff = Boolean(
    user && (user.roles.includes("ADMIN") || user.roles.includes("EDITOR")),
  );

  if (!isStaff) {
    const ip = extractClientIp(req.headers);
    const limit = checkSlidingRateLimit("quickbank-refresh", ip, 4, 180_000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: "Too many refresh requests. Please wait a moment.",
          retryAfterSec: limit.retryAfterSec,
        },
        { status: 429 },
      );
    }
  }

  const result = await syncQuickBankSources(isStaff ? "ADMIN" : "MANUAL", isStaff);
  const snapshot = await getQuickBankSnapshot();

  return NextResponse.json({
    sync: result,
    ...snapshot,
  });
}
