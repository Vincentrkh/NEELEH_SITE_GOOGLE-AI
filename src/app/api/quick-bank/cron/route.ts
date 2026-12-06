import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { syncQuickBankSources } from "@/lib/quick-bank-sync";

export const dynamic = "force-dynamic";

/**
 * POST /api/quick-bank/cron
 * Scheduled external cron endpoint secured with Bearer CRON_SECRET.
 */
export async function POST(req: NextRequest) {
  const expected = process.env.CRON_SECRET?.trim() || "";
  if (!expected) {
    return NextResponse.json(
      { error: "CRON_SECRET is not configured on server." },
      { status: 503 },
    );
  }

  const auth = req.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (
    !token ||
    token.length !== expected.length ||
    !timingSafeEqual(Buffer.from(token), Buffer.from(expected))
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sync = await syncQuickBankSources("CRON", true);
  return NextResponse.json({ sync }, { status: sync.ok ? 200 : 207 });
}
