import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildHeroMediaPools,
  isAllowedHeroImageUrl,
  isPhotoOrRenderPlate,
  parseLatestProjectYear,
  type HeroProjectSource,
} from "./hero-media";
import { IBN_SINA_MONOGRAPH } from "./ibn-sina-monograph";
import { HOUSE_OF_SOFT_THRESHOLDS_MONOGRAPH } from "./house-of-soft-thresholds-monograph";
import { NOROUZI_MONOGRAPH } from "./norouzi-monograph";

describe("hero media filtering", () => {
  it("parses latest 4-digit project year across Persian and Gregorian strings", () => {
    assert.equal(parseLatestProjectYear("۱۴۰۱–۱۴۰۳"), 1403);
    assert.equal(parseLatestProjectYear("۱۳۹۹"), 1399);
    assert.equal(parseLatestProjectYear("2024–2025"), 2025);
    assert.equal(parseLatestProjectYear(""), 0);
  });

  it("blocks drawings, plans, sections, SVGs, and gitignored paths while allowing photo/render filenames", () => {
    assert.equal(isAllowedHeroImageUrl("/assets/portfolio/ibn-sina/drawings/plan-ground.svg"), false);
    assert.equal(isAllowedHeroImageUrl("/assets/portfolio/x/plans/floor-1.webp"), false);
    assert.equal(isAllowedHeroImageUrl("/assets/portfolio/x/sections/sec-a.webp"), false);
    assert.equal(isAllowedHeroImageUrl("/assets/portfolio/x/details/roof.webp"), false);
    assert.equal(isAllowedHeroImageUrl("/assets/aistudio/temp.jpg"), false);
    assert.equal(
      isAllowedHeroImageUrl("/assets/portfolio/x/cover-site-map.webp", { strictCoverFilename: true }),
      false,
    );

    // Valid photoreal renders/photos whose filenames contain descriptive words like "detail" or "elevation"
    assert.equal(isAllowedHeroImageUrl("/assets/portfolio/ibn-sina/renders/02-facade-detail.webp"), true);
    assert.equal(isAllowedHeroImageUrl("/assets/portfolio/ibn-sina/photos/02-built-arch-gate-detail.webp"), true);
    assert.equal(
      isAllowedHeroImageUrl("/assets/portfolio/norouzi-commercial-building/renders/03-exterior-day-elevation.webp"),
      true,
    );
  });

  it("strictly excludes all technical drawings/plans/elevations/details from real project monographs", () => {
    const sources: HeroProjectSource[] = [
      {
        slug: "norouzi-commercial-building",
        titleFa: "ساختمان تجاری نوروزی",
        titleEn: "Norouzi Commercial Building",
        year: "۱۳۹۹",
        sortOrder: 2,
        createdAt: "2026-12-25T10:07:45.226Z",
        coverImageUrl: "/assets/portfolio/norouzi-commercial-building/cover.webp",
        galleryJson: JSON.stringify(NOROUZI_MONOGRAPH),
      },
      {
        slug: "ibn-sina-clinic-damghan",
        titleFa: "درمانگاه ابن سینا",
        titleEn: "Ibn Sina Clinic",
        year: "۱۴۰۱–۱۴۰۳",
        sortOrder: 0,
        createdAt: "2026-12-25T10:07:45.150Z",
        coverImageUrl: "/assets/portfolio/ibn-sina/cover.webp",
        galleryJson: JSON.stringify(IBN_SINA_MONOGRAPH),
      },
      {
        slug: "house-of-soft-thresholds",
        titleFa: "خانه آستانه‌های نرم",
        titleEn: "House of Soft Thresholds",
        year: "۱۴۰۱",
        sortOrder: 1,
        createdAt: "2026-12-25T10:07:45.195Z",
        coverImageUrl: "/assets/portfolio/house-of-soft-thresholds/cover.webp",
        galleryJson: JSON.stringify(HOUSE_OF_SOFT_THRESHOLDS_MONOGRAPH),
      },
    ];

    const pools = buildHeroMediaPools(sources, { maxCovers: 6, lang: "fa" });
    assert.deepEqual(
      pools.backgroundCovers.map((c) => c.projectSlug),
      ["ibn-sina-clinic-damghan", "house-of-soft-thresholds", "norouzi-commercial-building"],
    );

    const allUrls = [...pools.backgroundCovers, ...pools.floatingImages].map((i) => i.src);
    assert.ok(allUrls.length > 30);
    for (const url of allUrls) {
      assert.ok(!url.includes("/drawings/"), `Unexpected drawing URL: ${url}`);
      assert.ok(!url.endsWith(".svg"), `Unexpected SVG URL: ${url}`);
      assert.ok(!url.includes("/assets/aistudio/"), `Unexpected aistudio URL: ${url}`);
    }

    // All 35 photo/render plates across the 3 monographs pass structured filter
    const rawCount = [IBN_SINA_MONOGRAPH, HOUSE_OF_SOFT_THRESHOLDS_MONOGRAPH, NOROUZI_MONOGRAPH]
      .flatMap((m) => m.plates)
      .filter(isPhotoOrRenderPlate).length;
    assert.equal(rawCount, 35);
    assert.equal(pools.floatingImages.length, 35);

    // First 3 floating images come from 3 distinct projects (round-robin interleaved)
    assert.deepEqual(
      pools.floatingImages.slice(0, 3).map((i) => i.projectSlug),
      ["ibn-sina-clinic-damghan", "house-of-soft-thresholds", "norouzi-commercial-building"],
    );
  });

  it("caps background covers to the latest 6 projects with valid photographic covers", () => {
    const many: HeroProjectSource[] = Array.from({ length: 8 }, (_, idx) => ({
      slug: `proj-${idx + 1}`,
      titleFa: `پروژه ${idx + 1}`,
      titleEn: `Project ${idx + 1}`,
      year: String(1397 + idx),
      sortOrder: idx,
      createdAt: `2026-01-0${idx + 1}T00:00:00.000Z`,
      coverImageUrl: `/assets/portfolio/proj-${idx + 1}/cover.webp`,
      galleryJson: null,
    }));

    // Add a newer project whose cover is erroneously an SVG plan — must be skipped.
    many.push({
      slug: "proj-svg-plan",
      titleFa: "نقشه",
      titleEn: "Plan",
      year: "1405",
      sortOrder: 0,
      createdAt: "2026-12-01T00:00:00.000Z",
      coverImageUrl: "/assets/portfolio/proj-svg-plan/drawings/plan.svg",
      galleryJson: null,
    });

    const pools = buildHeroMediaPools(many, { maxCovers: 6 });
    assert.equal(pools.backgroundCovers.length, 6);
    assert.equal(pools.backgroundCovers[0]?.projectSlug, "proj-8");
    assert.equal(pools.backgroundCovers[5]?.projectSlug, "proj-3");
    assert.ok(!pools.backgroundCovers.some((c) => c.projectSlug === "proj-svg-plan"));
  });

  it("excludes byte-identical render copies of cover images when content fingerprint is provided", () => {
    const sources: HeroProjectSource[] = [
      {
        slug: "p1",
        titleFa: "پ۱",
        titleEn: "P1",
        year: "1403",
        sortOrder: 0,
        createdAt: "2026-01-01T00:00:00.000Z",
        coverImageUrl: "/assets/p1/cover.webp",
        galleryJson: JSON.stringify({
          plates: [
            {
              id: "r1",
              category: "EXTERIOR",
              url: "/assets/p1/renders/01-same.webp",
              titleFa: "۱",
              titleEn: "1",
              captionFa: "",
              captionEn: "",
              surfaceTone: "photo",
            },
            {
              id: "r2",
              category: "EXTERIOR",
              url: "/assets/p1/renders/02-other.webp",
              titleFa: "۲",
              titleEn: "2",
              captionFa: "",
              captionEn: "",
              surfaceTone: "photo",
            },
          ],
        }),
      },
    ];
    const pools = buildHeroMediaPools(sources, {
      getContentFingerprint: (url) =>
        url.includes("cover.webp") || url.includes("01-same.webp") ? "SAME_HASH" : url,
    });
    assert.deepEqual(
      pools.backgroundCovers.map((c) => c.src),
      ["/assets/p1/cover.webp"],
    );
    assert.deepEqual(
      pools.floatingImages.map((i) => i.src),
      ["/assets/p1/renders/02-other.webp"],
    );
  });
});
