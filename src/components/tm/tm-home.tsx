import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { db } from "@/lib/db";
import { TmHeader, TmFooter } from "@/components/tm/tm-chrome";
import { MobileStickyCta } from "@/components/mobile-sticky-cta";
import { TmSmoothScroll, TmCursor } from "@/components/tm/tm-effects";
import { TmCityWheel } from "@/components/tm/tm-motion";
import { TmStrategyStage } from "@/components/tm/tm-morph-mark";
import {
  TmHero,
  TmTextBlock,
  TmGridNumbers,
  TmTeam,
  TmScrollProgress,
  type TmData,
} from "@/components/tm/tm-sections";
import { TMX_STRATEGIES, TMX_CITIES } from "@/config/tm-theme";
import { getServerLang } from "@/lib/i18n";
import { getMenu } from "@/lib/menu";
import { getCurrentUser, getPortalRole } from "@/lib/auth";
import { localizeSectionAddress } from "@/lib/skin-shared";
import { ensureOfficePortfolioSeeded } from "@/lib/office-portfolio-seed";
import { TmFeaturedPortfolio } from "@/components/tm/tm-featured-portfolio";
import { buildHeroMediaPools } from "@/lib/hero-media";
import type { OfficeProjectDTO } from "@/lib/office-portfolio";

export const dynamic = "force-dynamic";

/**
 * TmHome — Exact 8-Band Structure Matching https://www.tresmarescapital.com/en/
 *
 *   1. TmHero            (Cloudsea SVG landscape + stepped display H1 + bottom-right CTA)
 *   2. TmTextBlock       ("About Neeleh" centered scroll-fill statement)
 *   3. TmGridNumbers     (Sticky intro + 6 tall staggered KPI cards)
 *   4. TmTextBlock       ("Educational Architecture" centered scroll-fill intro)
 *   5. TmStrategyStage   (Pinned #D5D5D5 3600px stage + Red Morphing Mark + 4 slides)
 *   6. TmCityWheel       ("Our expansion" convex arch wheel + halftone map + 3 hubs)
 *   7. TmTeam            (#F7F7F7 statement + edge-to-edge monochrome portrait strip)
 *   8. TmFooter          (#F2F2F2 unified footer: CTA + horizontal 5-plate SVG strip + legal bar)
 */
export async function TmHome() {
  await ensureOfficePortfolioSeeded().catch(() => 0);
  const [lang, data, officeHeaderMenu, officeFooterMenu, currentUser, allPublishedProjects] =
    await Promise.all([
      getServerLang(),
      loadTmData(),
      getMenu("office_header"),
      getMenu("office_footer"),
      getCurrentUser().catch(() => null),
      db.officeProject
        .findMany({
          where: { published: true },
          orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
        })
        .catch(() => []),
    ]);
  const initialPortalRole = getPortalRole(currentUser);
  const serializedFeatured: OfficeProjectDTO[] = allPublishedProjects
    .slice(0, 3)
    .map((p) => ({
      ...p,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    }));

  const publicDir = path.join(process.cwd(), "public");
  const fpCache = new Map<string, string | null>();
  const getContentFingerprint = (url: string): string | null => {
    if (fpCache.has(url)) return fpCache.get(url) ?? null;
    let hash: string | null = null;
    if (url.startsWith("/")) {
      const fullPath = path.resolve(publicDir, url.replace(/^\/+/, ""));
      if (fullPath.startsWith(publicDir + path.sep) && fs.existsSync(fullPath)) {
        try {
          hash = crypto
            .createHash("sha256")
            .update(fs.readFileSync(fullPath))
            .digest("hex");
        } catch {
          hash = null;
        }
      }
    }
    fpCache.set(url, hash);
    return hash;
  };

  const heroMedia = buildHeroMediaPools(allPublishedProjects, {
    maxCovers: 6,
    lang,
    getContentFingerprint,
  });

  return (
    <main className="tm-root">
      <TmSmoothScroll />
      <TmCursor />
      <TmScrollProgress />
      <TmHeader menu={officeHeaderMenu} initialPortalRole={initialPortalRole} />

      {/* Band 1 */}
      <TmHero heroMedia={heroMedia} />

      {/* Band 2 */}
      <TmTextBlock
        id="about-intro"
        eyebrow={{ fa: "درباره دفتر معماری نیله", en: "About Neeleh Office" }}
        text={{
          fa: "دفتر تخصصی معماری و سیستم‌های هوشمند BIM — از طراحی مفهومی و ترسیم فاز دوم تا مدیریت اجرا و معماری افزوده با هوش مصنوعی.",
          en: "An architecture & BIM engineering practice delivering Phase-2 documentation, design systems, and AI-augmented workflows.",
        }}
      />

      {/* Band 3 */}
      <TmGridNumbers stats={data.stats} />

      {/* Band 4 */}
      <TmTextBlock
        id="strategy-intro"
        eyebrow={{ fa: "رویکرد حرفه‌ای دفتر", en: "Practice methodology" }}
        text={{
          fa: "چهار رکن اصلی دفتر نیله بر پایه تجربه ساخت‌و‌ساز واقعی بنا شده‌اند؛ از اسکیس تا جزئیات اجرایی و اتوماسیون هوشمند.",
          en: "Our four studio pillars bridge real-world construction craft, BIM governance, and computational intelligence.",
        }}
      />

      {/* Band 5 */}
      <TmStrategyStage strategies={TMX_STRATEGIES} />

      {/* Band 6 */}
      <TmCityWheel
        cities={TMX_CITIES}
        address={data.address}
        phone={data.phone}
        email={data.email}
        hours={data.hours}
      />

      {/* Selected Office Portfolio Showcase */}
      <TmFeaturedPortfolio projects={serializedFeatured} />

      {/* Band 7 */}
      <TmTeam instructors={data.instructors} />

      {/* Band 8 */}
      <TmFooter menu={officeFooterMenu} />
      <MobileStickyCta initialPortalRole={initialPortalRole} />
    </main>
  );
}

/** Load live settings & published instructors with safe fallbacks */
async function loadTmData(): Promise<TmData> {
  const lang = await getServerLang();
  const fa = lang === "fa";
  const fallback: TmData = {
    stats: { years: "+26", courses: "9", graduates: "+300" },
    address: fa
      ? "دامغان — دفتر مرکزی معماری نیله (همراه با همکاری آنلاین سراسری)"
      : "Damghan — Neeleh Office Main Studio (plus nationwide collaboration)",
    phone: "023-35230050 · 09120738211",
    email: "hello@neeleh.academy",
    hours: fa ? "شنبه تا چهارشنبه، ۰۸:۳۰ تا ۱۳:۳۰" : "Sat–Wed, 08:30–13:30",
    instructors: [],
  };

  try {
    const [settings, instructors] = await Promise.all([
      db.setting.findMany(),
      db.user.findMany({
        where: { coursesTaught: { some: { published: true } } },
        select: {
          id: true,
          name: true,
          nameEn: true,
          field: true,
          avatarUrl: true,
          _count: { select: { coursesTaught: { where: { published: true } } } },
        },
        take: 8,
        orderBy: { name: "asc" },
      }),
    ]);

    const map = new Map(settings.map((s) => [s.key, s.value] as const));
    const rawAddress = fa
      ? (map.get("contact.address") ?? fallback.address)
      : (map.get("contact.addressEn") || fallback.address);

    return {
      stats: {
        years: map.get("stats.years") ?? fallback.stats.years,
        courses: map.get("stats.courses") ?? fallback.stats.courses,
        graduates: map.get("stats.graduates") ?? fallback.stats.graduates,
      },
      address: localizeSectionAddress(rawAddress, "tresmares", lang),
      phone: map.get("contact.phone") ?? fallback.phone,
      email: map.get("contact.email") ?? fallback.email,
      hours: fa
        ? (map.get("contact.hours") ?? fallback.hours)
        : (map.get("contact.hoursEn") || fallback.hours),
      instructors: instructors.map((u) => ({
        id: u.id,
        name: fa ? u.name : (u.nameEn || u.name),
        field: u.field,
        avatarUrl: u.avatarUrl,
      })),
    };
  } catch {
    return fallback;
  }
}
