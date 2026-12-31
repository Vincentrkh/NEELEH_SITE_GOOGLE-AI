import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  normalizeOfficeDiscipline,
  normalizeOfficeStatus,
  parseProjectMonograph,
  slugifyProjectTitle,
  splitDeliverables,
} from "./office-portfolio";
import { IBN_SINA_MONOGRAPH } from "./ibn-sina-monograph";
import { HOUSE_OF_SOFT_THRESHOLDS_MONOGRAPH } from "./house-of-soft-thresholds-monograph";
import { NOROUZI_MONOGRAPH } from "./norouzi-monograph";
import { LEMON_CAFE_MONOGRAPH } from "./lemon-cafe-monograph";
import { AUTO_CHERAGHIAN_MONOGRAPH } from "./auto-cheraghian-monograph";

describe("office portfolio helpers", () => {
  it("normalizes discipline and status safely with defaults", () => {
    assert.equal(normalizeOfficeDiscipline("PARAMETRIC"), "PARAMETRIC");
    assert.equal(normalizeOfficeDiscipline("AI_WORKFLOW"), "AI_WORKFLOW");
    assert.equal(normalizeOfficeDiscipline("UNKNOWN"), "BIM");

    assert.equal(normalizeOfficeStatus("IN_PROGRESS"), "IN_PROGRESS");
    assert.equal(normalizeOfficeStatus("CONCEPT"), "CONCEPT");
    assert.equal(normalizeOfficeStatus("INVALID"), "COMPLETED");
  });

  it("slugifies ASCII project titles cleanly and falls back for Persian-only text", () => {
    assert.equal(
      slugifyProjectTitle("Zaferanieh Mixed-Use Tower · BIM"),
      "zaferanieh-mixed-use-tower-bim",
    );
    const faOnly = slugifyProjectTitle("برج زعفرانیه");
    assert.ok(faOnly.startsWith("project-"));
  });

  it("splits newline or pipe-delimited deliverables cleanly", () => {
    assert.deepEqual(splitDeliverables("Line A\n\nLine B | Line C"), [
      "Line A",
      "Line B",
      "Line C",
    ]);
    assert.deepEqual(splitDeliverables(null), []);
  });

  it("parses project monograph payloads safely across empty, invalid, and full objects", () => {
    assert.equal(parseProjectMonograph(null).plates.length, 0);
    assert.equal(parseProjectMonograph("{invalid").plates.length, 0);
    assert.equal(parseProjectMonograph("[]").plates.length, 0);

    const parsed = parseProjectMonograph(JSON.stringify(IBN_SINA_MONOGRAPH));
    assert.equal(parsed.plates.length, 22);
    assert.equal(parsed.materials.length, 4);
    assert.equal(parsed.softwareTools.length, 6);
    assert.equal(parsed.specs.length, 7);
  });

  it("verifies all Ibn Sina monograph webp/svg files exist in public/ and stay <= 300KB", () => {
    const publicDir = path.join(process.cwd(), "public");
    const maxBytes = 300 * 1024;
    const coverRel = "assets/portfolio/ibn-sina/cover.webp";
    const coverPath = path.join(publicDir, coverRel);
    assert.ok(fs.existsSync(coverPath), "Missing cover.webp");
    assert.ok(fs.statSync(coverPath).size <= maxBytes, "cover.webp exceeds 300KB");

    for (const plate of IBN_SINA_MONOGRAPH.plates) {
      assert.ok(
        !plate.url.includes("/assets/aistudio/"),
        `Plate ${plate.id} must not reference gitignored /assets/aistudio/`,
      );
      const rel = plate.url.replace(/^\/+/, "");
      const fullPath = path.join(publicDir, rel);
      assert.ok(fs.existsSync(fullPath), `Missing plate asset: ${plate.url}`);
      const size = fs.statSync(fullPath).size;
      assert.ok(size <= maxBytes, `Asset ${plate.url} exceeds 300KB (${size} bytes)`);
      if (plate.category === "EXTERIOR" || plate.category === "INTERIOR") {
        assert.ok(plate.url.endsWith(".webp"), `Expected .webp render for ${plate.id}`);
      } else {
        assert.ok(plate.url.endsWith(".svg"), `Expected .svg B&W drawing for ${plate.id}`);
      }
    }
  });

  it("verifies House of Soft Thresholds monograph structure and all 14 webp assets <= 300KB", () => {
    const parsed = parseProjectMonograph(
      JSON.stringify(HOUSE_OF_SOFT_THRESHOLDS_MONOGRAPH),
    );
    assert.equal(parsed.plates.length, 14);
    assert.equal(parsed.materials.length, 4);
    assert.equal(parsed.softwareTools.length, 6);
    assert.equal(parsed.specs.length, 6);

    const publicDir = path.join(process.cwd(), "public");
    const maxBytes = 300 * 1024;
    const coverPath = path.join(publicDir, "assets/portfolio/house-of-soft-thresholds/cover.webp");
    assert.ok(fs.existsSync(coverPath), "Missing house-of-soft-thresholds cover.webp");
    assert.ok(fs.statSync(coverPath).size <= maxBytes, "cover.webp exceeds 300KB");

    for (const plate of HOUSE_OF_SOFT_THRESHOLDS_MONOGRAPH.plates) {
      assert.ok(
        !plate.url.includes("/assets/aistudio/"),
        `Plate ${plate.id} must not reference gitignored /assets/aistudio/`,
      );
      const rel = plate.url.replace(/^\/+/, "");
      const fullPath = path.join(publicDir, rel);
      assert.ok(fs.existsSync(fullPath), `Missing plate asset: ${plate.url}`);
      const size = fs.statSync(fullPath).size;
      assert.ok(size <= maxBytes, `Asset ${plate.url} exceeds 300KB (${size} bytes)`);
    }
  });

  it("verifies Norouzi commercial building monograph structure and all 37 webp assets <= 300KB", () => {
    const parsed = parseProjectMonograph(JSON.stringify(NOROUZI_MONOGRAPH));
    assert.equal(parsed.plates.length, 37);
    assert.equal(parsed.materials.length, 4);
    assert.equal(parsed.softwareTools.length, 6);
    assert.equal(parsed.specs.length, 6);

    const publicDir = path.join(process.cwd(), "public");
    const maxBytes = 300 * 1024;
    const coverPath = path.join(
      publicDir,
      "assets/portfolio/norouzi-commercial-building/cover.webp",
    );
    assert.ok(fs.existsSync(coverPath), "Missing norouzi-commercial-building cover.webp");
    assert.ok(fs.statSync(coverPath).size <= maxBytes, "cover.webp exceeds 300KB");

    for (const plate of NOROUZI_MONOGRAPH.plates) {
      assert.ok(
        !plate.url.includes("/assets/aistudio/"),
        `Plate ${plate.id} must not reference gitignored /assets/aistudio/`,
      );
      const rel = plate.url.replace(/^\/+/, "");
      const fullPath = path.join(publicDir, rel);
      assert.ok(fs.existsSync(fullPath), `Missing plate asset: ${plate.url}`);
      const size = fs.statSync(fullPath).size;
      assert.ok(size <= maxBytes, `Asset ${plate.url} exceeds 300KB (${size} bytes)`);
    }
  });

  it("verifies Lemon Cafe pavilion monograph structure and all 26 webp assets <= 300KB", () => {
    const parsed = parseProjectMonograph(JSON.stringify(LEMON_CAFE_MONOGRAPH));
    assert.equal(parsed.plates.length, 26);
    assert.equal(parsed.materials.length, 4);
    assert.equal(parsed.softwareTools.length, 6);
    assert.equal(parsed.specs.length, 6);

    const publicDir = path.join(process.cwd(), "public");
    const maxBytes = 300 * 1024;
    const coverPath = path.join(
      publicDir,
      "assets/portfolio/lemon-cafe-iranian-garden/cover.webp",
    );
    assert.ok(fs.existsSync(coverPath), "Missing lemon-cafe cover.webp");
    assert.ok(fs.statSync(coverPath).size <= maxBytes, "cover.webp exceeds 300KB");

    for (const plate of LEMON_CAFE_MONOGRAPH.plates) {
      assert.ok(
        !plate.url.includes("/assets/aistudio/"),
        `Plate ${plate.id} must not reference gitignored /assets/aistudio/`,
      );
      const rel = plate.url.replace(/^\/+/, "");
      const fullPath = path.join(publicDir, rel);
      assert.ok(fs.existsSync(fullPath), `Missing plate asset: ${plate.url}`);
      const size = fs.statSync(fullPath).size;
      assert.ok(size <= maxBytes, `Asset ${plate.url} exceeds 300KB (${size} bytes)`);
    }
  });

  it("verifies Auto Cheraghian showroom monograph structure, 6 built photos, and all 28 webp assets <= 300KB", () => {
    const parsed = parseProjectMonograph(JSON.stringify(AUTO_CHERAGHIAN_MONOGRAPH));
    assert.equal(parsed.plates.length, 28);
    assert.equal(parsed.materials.length, 4);
    assert.equal(parsed.softwareTools.length, 6);
    assert.equal(parsed.specs.length, 6);

    const builtPhotos = parsed.plates.filter((p) => p.id.startsWith("photo-"));
    assert.equal(builtPhotos.length, 6);

    const publicDir = path.join(process.cwd(), "public");
    const maxBytes = 300 * 1024;
    const coverPath = path.join(
      publicDir,
      "assets/portfolio/auto-cheraghian-showroom/cover.webp",
    );
    assert.ok(fs.existsSync(coverPath), "Missing auto-cheraghian-showroom cover.webp");
    assert.ok(fs.statSync(coverPath).size <= maxBytes, "cover.webp exceeds 300KB");

    for (const plate of AUTO_CHERAGHIAN_MONOGRAPH.plates) {
      assert.ok(
        !plate.url.includes("/assets/aistudio/"),
        `Plate ${plate.id} must not reference gitignored /assets/aistudio/`,
      );
      const rel = plate.url.replace(/^\/+/, "");
      const fullPath = path.join(publicDir, rel);
      assert.ok(fs.existsSync(fullPath), `Missing plate asset: ${plate.url}`);
      const size = fs.statSync(fullPath).size;
      assert.ok(size <= maxBytes, `Asset ${plate.url} exceeds 300KB (${size} bytes)`);
    }
  });
});
