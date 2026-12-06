import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { isSafeExternalHttpUrl, syncQuickBankSources } from "@/lib/quick-bank-sync";

export const dynamic = "force-dynamic";

async function requireStaff() {
  const user = await getCurrentUser();
  if (!user) return null;
  if (user.roles.includes("ADMIN") || user.roles.includes("EDITOR")) return user;
  return null;
}

const DOMAIN_ENUM = z.enum(["TOOLS", "MATERIALS", "STANDARDS", "LAWS", "INNOVATIONS"]);
const SOURCE_KIND_ENUM = z.enum([
  "GITHUB",
  "GITHUB_TOPIC",
  "RSS",
  "DYNAMO_PKG",
  "BLENDER_EXT",
  "NPM_REGISTRY",
  "PYPI_JSON",
  "HF_SPACES",
  "PORTAL",
  "IR_REGISTRY",
]);
const ECOSYSTEM_ENUM = z.enum([
  "PLUGIN_HUB",
  "CODE_AND_PACKAGES",
  "AI_DIRECTORY",
  "MATERIAL_DATABASE",
  "CODES_AND_IR",
]);
const PRICING_ENUM = z.enum(["FREE", "OPEN_SOURCE", "FREEMIUM", "PAID", "OFFICIAL"]);
const IRAN_STATUS_ENUM = z.enum(["AVAILABLE", "LIMITED_IMPORT", "NOT_IN_IRAN", "NA"]);

const sourceInputSchema = z.object({
  id: z.string().optional(),
  slug: z.string().min(2).max(90).regex(/^[a-z0-9-]+$/),
  nameFa: z.string().min(2).max(160),
  nameEn: z.string().min(2).max(160),
  url: z.string().url().refine((u) => isSafeExternalHttpUrl(u), "Unsafe URL"),
  feedUrl: z.string().optional().nullable(),
  apiEndpoint: z.string().optional().nullable(),
  githubRepo: z.string().optional().nullable(),
  kind: SOURCE_KIND_ENUM.default("PORTAL"),
  domain: DOMAIN_ENUM.default("TOOLS"),
  ecosystemGroup: ECOSYSTEM_ENUM.default("CODE_AND_PACKAGES"),
  catalogScaleFa: z.string().max(160).optional().nullable(),
  catalogScaleEn: z.string().max(160).optional().nullable(),
  descriptionFa: z.string().max(600).default(""),
  descriptionEn: z.string().max(600).default(""),
  cadenceFa: z.string().max(120).default("هفتگی / خودکار"),
  cadenceEn: z.string().max(120).default("Weekly / Auto"),
  syncEnabled: z.boolean().default(true),
  isActive: z.boolean().default(true),
});

const itemInputSchema = z.object({
  id: z.string().optional(),
  slug: z.string().min(2).max(90).regex(/^[a-z0-9-]+$/),
  section: DOMAIN_ENUM,
  categoryFa: z.string().min(2).max(120),
  categoryEn: z.string().min(2).max(120),
  titleFa: z.string().min(2).max(200),
  titleEn: z.string().min(2).max(200),
  summaryFa: z.string().max(2000).default(""),
  summaryEn: z.string().max(2000).default(""),
  relatedSoftware: z.string().max(180).default("مستقل / Standalone"),
  relatedSoftwareEn: z.string().max(180).default("Standalone"),
  isStandalone: z.boolean().default(false),
  pricingModel: PRICING_ENUM.default("FREE"),
  priceNoteFa: z.string().max(240).optional().nullable(),
  priceNoteEn: z.string().max(240).optional().nullable(),
  versionOrRelease: z.string().max(120).optional().nullable(),
  sourceName: z.string().min(2).max(160),
  sourceUrl: z.string().url().refine((u) => isSafeExternalHttpUrl(u), "Unsafe URL"),
  developerSite: z.string().optional().nullable(),
  sourceId: z.string().optional().nullable(),
  materialPropertiesFa: z.string().max(1200).optional().nullable(),
  materialPropertiesEn: z.string().max(1200).optional().nullable(),
  availableInIran: IRAN_STATUS_ENUM.default("NA"),
  iranMarketNoteFa: z.string().max(1000).optional().nullable(),
  iranMarketNoteEn: z.string().max(1000).optional().nullable(),
  supplierNameFa: z.string().max(240).optional().nullable(),
  supplierNameEn: z.string().max(240).optional().nullable(),
  supplierCityFa: z.string().max(160).optional().nullable(),
  supplierCityEn: z.string().max(160).optional().nullable(),
  supplierPhone: z.string().max(160).optional().nullable(),
  supplierEmail: z.string().max(160).optional().nullable(),
  supplierWebsite: z.string().optional().nullable(),
  supplierAddressFa: z.string().max(400).optional().nullable(),
  supplierAddressEn: z.string().max(400).optional().nullable(),
  highlightsFa: z.string().max(1500).optional().nullable(),
  highlightsEn: z.string().max(1500).optional().nullable(),
  tags: z.string().max(400).default(""),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
});

export async function GET() {
  const user = await requireStaff();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  const [sources, items, syncLogs] = await Promise.all([
    db.quickBankSource.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
    db.quickBankItem.findMany({ orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }] }),
    db.quickBankSyncLog.findMany({ orderBy: { createdAt: "desc" }, take: 12 }),
  ]);

  return NextResponse.json({ sources, items, syncLogs });
}

export async function POST(req: NextRequest) {
  const user = await requireStaff();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  const body = (await req.json().catch(() => null)) as
    | { action?: string; kind?: string; payload?: unknown }
    | null;
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });

  if (body.action === "sync") {
    const sync = await syncQuickBankSources("ADMIN", true);
    return NextResponse.json({ ok: sync.ok, sync });
  }

  if (body.kind === "source") {
    const parsed = sourceInputSchema.safeParse(body.payload);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid source" }, { status: 400 });
    }
    const d = parsed.data;
    const feedUrl = d.feedUrl?.trim() ? d.feedUrl.trim() : null;
    if (feedUrl && !isSafeExternalHttpUrl(feedUrl)) {
      return NextResponse.json({ error: "Invalid feedUrl" }, { status: 400 });
    }
    const apiEndpoint = d.apiEndpoint?.trim() ? d.apiEndpoint.trim() : null;
    if (apiEndpoint && !isSafeExternalHttpUrl(apiEndpoint)) {
      return NextResponse.json({ error: "Invalid apiEndpoint" }, { status: 400 });
    }
    const githubRepo = d.githubRepo?.trim() ? d.githubRepo.trim() : null;
    if (
      githubRepo &&
      (githubRepo.includes("..") || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(githubRepo))
    ) {
      return NextResponse.json({ error: "githubRepo must match owner/repo" }, { status: 400 });
    }

    const { id: sourceId, ...sourceFields } = d;
    const cleanSourceData = {
      ...sourceFields,
      feedUrl,
      apiEndpoint,
      githubRepo,
      catalogScaleFa: d.catalogScaleFa?.trim() || null,
      catalogScaleEn: d.catalogScaleEn?.trim() || null,
    };
    const created = sourceId
      ? await db.quickBankSource.update({
          where: { id: sourceId },
          data: cleanSourceData,
        })
      : await db.quickBankSource.upsert({
          where: { slug: d.slug },
          update: cleanSourceData,
          create: cleanSourceData,
        });

    await db.auditLog.create({
      data: {
        actorId: user.id,
        action: d.id ? "QUICK_BANK_SOURCE_UPDATE" : "QUICK_BANK_SOURCE_CREATE",
        entityType: "QuickBankSource",
        entityId: created.id,
        afterJson: JSON.stringify({ slug: created.slug, url: created.url }),
      },
    });
    return NextResponse.json({ source: created });
  }

  if (body.kind === "item") {
    const parsed = itemInputSchema.safeParse(body.payload);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid item" }, { status: 400 });
    }
    const d = parsed.data;
    const developerSite = d.developerSite?.trim() ? d.developerSite.trim() : null;
    if (developerSite && !isSafeExternalHttpUrl(developerSite)) {
      return NextResponse.json({ error: "Invalid developerSite" }, { status: 400 });
    }
    const supplierWebsite = d.supplierWebsite?.trim() ? d.supplierWebsite.trim() : null;
    if (supplierWebsite && !isSafeExternalHttpUrl(supplierWebsite)) {
      return NextResponse.json({ error: "Invalid supplierWebsite" }, { status: 400 });
    }

    const data = {
      slug: d.slug,
      section: d.section,
      categoryFa: d.categoryFa,
      categoryEn: d.categoryEn,
      titleFa: d.titleFa,
      titleEn: d.titleEn,
      summaryFa: d.summaryFa,
      summaryEn: d.summaryEn,
      relatedSoftware: d.relatedSoftware,
      relatedSoftwareEn: d.relatedSoftwareEn,
      isStandalone: d.isStandalone,
      pricingModel: d.pricingModel,
      priceNoteFa: d.priceNoteFa ?? null,
      priceNoteEn: d.priceNoteEn ?? null,
      versionOrRelease: d.versionOrRelease ?? null,
      sourceName: d.sourceName,
      sourceUrl: d.sourceUrl,
      developerSite,
      sourceId: d.sourceId || null,
      originType: "ADMIN",
      materialPropertiesFa: d.materialPropertiesFa ?? null,
      materialPropertiesEn: d.materialPropertiesEn ?? null,
      availableInIran: d.availableInIran,
      iranMarketNoteFa: d.iranMarketNoteFa ?? null,
      iranMarketNoteEn: d.iranMarketNoteEn ?? null,
      supplierNameFa: d.supplierNameFa ?? null,
      supplierNameEn: d.supplierNameEn ?? null,
      supplierCityFa: d.supplierCityFa ?? null,
      supplierCityEn: d.supplierCityEn ?? null,
      supplierPhone: d.supplierPhone ?? null,
      supplierEmail: d.supplierEmail ?? null,
      supplierWebsite,
      supplierAddressFa: d.supplierAddressFa ?? null,
      supplierAddressEn: d.supplierAddressEn ?? null,
      highlightsFa: d.highlightsFa ?? null,
      highlightsEn: d.highlightsEn ?? null,
      tags: d.tags,
      featured: d.featured,
      published: d.published,
      lastVerifiedAt: new Date(),
    };

    const saved = d.id
      ? await db.quickBankItem.update({ where: { id: d.id }, data })
      : await db.quickBankItem.upsert({ where: { slug: d.slug }, update: data, create: data });

    await db.auditLog.create({
      data: {
        actorId: user.id,
        action: d.id ? "QUICK_BANK_ITEM_UPDATE" : "QUICK_BANK_ITEM_CREATE",
        entityType: "QuickBankItem",
        entityId: saved.id,
        afterJson: JSON.stringify({ slug: saved.slug, section: saved.section }),
      },
    });
    return NextResponse.json({ item: saved });
  }

  return NextResponse.json({ error: "Unsupported operation" }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const user = await requireStaff();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  const url = new URL(req.url);
  const kind = url.searchParams.get("kind");
  const id = url.searchParams.get("id");
  if (!id || !kind) return NextResponse.json({ error: "Missing kind or id" }, { status: 400 });

  if (kind === "source") {
    await db.quickBankSource.delete({ where: { id } });
  } else if (kind === "item") {
    await db.quickBankItem.delete({ where: { id } });
  } else {
    return NextResponse.json({ error: "Invalid kind" }, { status: 400 });
  }

  await db.auditLog.create({
    data: {
      actorId: user.id,
      action: kind === "source" ? "QUICK_BANK_SOURCE_DELETE" : "QUICK_BANK_ITEM_DELETE",
      entityType: kind === "source" ? "QuickBankSource" : "QuickBankItem",
      entityId: id,
    },
  });

  return NextResponse.json({ ok: true });
}
