import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { normalizeSearchText } from "@/lib/domain/academy-rules";
import { syncQuickBankIfStale } from "@/lib/quick-bank-sync";

export const dynamic = "force-dynamic";

/**
 * GET /api/quick-bank
 * Returns curated reference sources + filtered Quick Bank items (Tools, Materials, Standards, Laws, Innovations).
 * Automatically queues background freshness sync when >12h stale.
 */
export async function GET(req: NextRequest) {
  await syncQuickBankIfStale();

  const url = new URL(req.url);
  const section = url.searchParams.get("section")?.trim().toUpperCase() || "";
  const pricing = url.searchParams.get("pricing")?.trim().toUpperCase() || "";
  const iran = url.searchParams.get("iran")?.trim().toUpperCase() || "";
  const standalone = url.searchParams.get("standalone");
  const q = normalizeSearchText(url.searchParams.get("q") || "");

  const [sources, allItems, lastSync] = await Promise.all([
    db.quickBankSource.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: { _count: { select: { items: { where: { published: true } } } } },
    }),
    db.quickBankItem.findMany({
      where: { published: true },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { lastVerifiedAt: "desc" }],
    }),
    db.quickBankSyncLog.findFirst({ orderBy: { createdAt: "desc" } }),
  ]);

  const filtered = allItems.filter((item) => {
    if (section && section !== "ALL" && item.section !== section) return false;
    if (pricing && pricing !== "ALL" && item.pricingModel !== pricing) return false;
    if (iran && iran !== "ALL" && item.availableInIran !== iran) return false;
    if (standalone === "true" && !item.isStandalone) return false;
    if (standalone === "false" && item.isStandalone) return false;
    if (q) {
      const haystack = normalizeSearchText(
        [
          item.titleFa,
          item.titleEn,
          item.summaryFa,
          item.summaryEn,
          item.categoryFa,
          item.categoryEn,
          item.relatedSoftware,
          item.relatedSoftwareEn,
          item.supplierNameFa ?? "",
          item.supplierCityFa ?? "",
          item.materialPropertiesFa ?? "",
          item.sourceName,
          item.tags,
        ].join(" "),
      );
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sectionCounts = {
    ALL: allItems.length,
    TOOLS: allItems.filter((i) => i.section === "TOOLS").length,
    MATERIALS: allItems.filter((i) => i.section === "MATERIALS").length,
    STANDARDS: allItems.filter((i) => i.section === "STANDARDS").length,
    LAWS: allItems.filter((i) => i.section === "LAWS").length,
    INNOVATIONS: allItems.filter((i) => i.section === "INNOVATIONS").length,
  };

  return NextResponse.json({
    sources,
    items: filtered,
    sectionCounts,
    lastSync,
  });
}
