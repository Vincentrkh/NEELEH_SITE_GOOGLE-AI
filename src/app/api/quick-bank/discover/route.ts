import { NextRequest, NextResponse } from "next/server";
import { checkSlidingRateLimit, extractClientIp } from "@/lib/security";
import { discoverGlobalEcosystemTools } from "@/lib/quick-bank-sync";

export const dynamic = "force-dynamic";

const ALLOWED_ECOSYSTEMS = new Set(["ALL", "DYNAMO", "BLENDER", "NPM", "GITHUB", "HUGGINGFACE"]);

/**
 * GET /api/quick-bank/discover?q=...&ecosystem=ALL
 * Live federated search across DynamoPackages (3,100+ Revit packages),
 * Blender Extensions, npm WebBIM packages, HuggingFace AI Spaces, and GitHub Repositories.
 */
export async function GET(req: NextRequest) {
  const ip = extractClientIp(req.headers);
  const limit = checkSlidingRateLimit("quickbank-discover", ip, 12, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many discovery requests. Please wait a moment.", retryAfterSec: limit.retryAfterSec },
      { status: 429 },
    );
  }

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim().slice(0, 64);
  const ecoRaw = (searchParams.get("ecosystem") ?? "ALL").trim().toUpperCase();
  const ecosystem = ALLOWED_ECOSYSTEMS.has(ecoRaw) ? ecoRaw : "ALL";

  if (q.length < 2) {
    return NextResponse.json({
      query: q,
      ecosystem,
      checkedPlatforms: [],
      results: [],
    });
  }

  const data = await discoverGlobalEcosystemTools(q, ecosystem);
  return NextResponse.json({
    query: q,
    ecosystem,
    ...data,
  });
}
