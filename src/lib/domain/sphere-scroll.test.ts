import { describe, expect, it } from "bun:test";
import {
  SPHERE_CHAPTERS,
  computeSpherePoseAtScroll,
  lerpHexColor,
  smoothstep01,
  type ChapterMeasurement,
} from "./sphere-scroll";

const SAMPLE_MEASUREMENTS: ChapterMeasurement[] = SPHERE_CHAPTERS.map((ch, idx) => ({
  id: ch.id,
  anchorY: idx * 900,
}));

describe("sphere-scroll choreography", () => {
  it("clamps smoothly at top and bottom of scroll range", () => {
    const topPose = computeSpherePoseAtScroll({
      scrollY: -120,
      viewportWidth: 1440,
      viewportHeight: 900,
      measurements: SAMPLE_MEASUREMENTS,
    });
    expect(topPose.activeChapterId).toBe("top");
    expect(topPose.progress).toBe(0);
    expect(topPose.stageOpacity).toBe(1);
    expect(topPose.spx).toBeCloseTo(0, 4);

    const endPose = computeSpherePoseAtScroll({
      scrollY: 12000,
      viewportWidth: 1440,
      viewportHeight: 900,
      measurements: SAMPLE_MEASUREMENTS,
    });
    expect(endPose.activeChapterId).toBe("contact");
    expect(endPose.progress).toBe(1);
    expect(endPose.stageOpacity).toBe(0);
  });

  it("sweeps horizontally and morphs scenes between work and awards chapters", () => {
    const workPose = computeSpherePoseAtScroll({
      scrollY: 900,
      viewportWidth: 1440,
      viewportHeight: 900,
      measurements: SAMPLE_MEASUREMENTS,
    });
    const awardsPose = computeSpherePoseAtScroll({
      scrollY: 1800,
      viewportWidth: 1440,
      viewportHeight: 900,
      measurements: SAMPLE_MEASUREMENTS,
    });
    const midPose = computeSpherePoseAtScroll({
      scrollY: 1350,
      viewportWidth: 1440,
      viewportHeight: 900,
      measurements: SAMPLE_MEASUREMENTS,
    });

    expect(workPose.activeChapterId).toBe("work");
    expect(workPose.spx).toBeLessThan(-2);
    expect(awardsPose.activeChapterId).toBe("awards");
    expect(awardsPose.spx).toBeGreaterThan(2);
    expect(midPose.spz).toBeLessThan(Math.min(workPose.spz, awardsPose.spz));
    expect(workPose.sceneIndex).not.toBe(awardsPose.sceneIndex);
  });

  it("mirrors lateral framing cleanly for RTL layouts and shrinks lateral reach on narrow mobile screens", () => {
    const desktopLtr = computeSpherePoseAtScroll({
      scrollY: 900,
      viewportWidth: 1440,
      viewportHeight: 900,
      measurements: SAMPLE_MEASUREMENTS,
      isRTL: false,
    });
    const desktopRtl = computeSpherePoseAtScroll({
      scrollY: 900,
      viewportWidth: 1440,
      viewportHeight: 900,
      measurements: SAMPLE_MEASUREMENTS,
      isRTL: true,
    });
    const mobileRtl = computeSpherePoseAtScroll({
      scrollY: 900,
      viewportWidth: 390,
      viewportHeight: 844,
      measurements: SAMPLE_MEASUREMENTS,
      isRTL: true,
    });

    expect(desktopRtl.spx).toBeCloseTo(-desktopLtr.spx, 4);
    expect(Math.abs(mobileRtl.spx)).toBeLessThan(Math.abs(desktopRtl.spx));
    expect(mobileRtl.sz).toBeLessThan(desktopRtl.sz);
  });

  it("handles missing optional sections gracefully without breaking chapter indexing", () => {
    const subset: ChapterMeasurement[] = [
      { id: "top", anchorY: 0 },
      { id: "work", anchorY: 900 },
      { id: "philosophy", anchorY: 1800 },
      { id: "contact", anchorY: 2700 },
    ];
    const pose = computeSpherePoseAtScroll({
      scrollY: 1800,
      viewportWidth: 1280,
      viewportHeight: 800,
      measurements: subset,
    });
    expect(pose.activeChapterId).toBe("philosophy");
    expect(pose.activeChapterNumber).toBe(2);
    expect(pose.progress).toBeCloseTo(2 / 3, 2);
  });

  it("smoothstep and hex color interpolation produce valid bounded outputs", () => {
    expect(smoothstep01(-1)).toBe(0);
    expect(smoothstep01(0.5)).toBe(0.5);
    expect(smoothstep01(2)).toBe(1);
    expect(lerpHexColor("#000000", "#ffffff", 0)).toBe("#000000");
    expect(lerpHexColor("#000000", "#ffffff", 1)).toBe("#ffffff");
    expect(lerpHexColor("#000000", "#ffffff", 0.5)).toMatch(/^#[0-9a-f]{6}$/);
  });

  it("morphs glass surface pattern smoothly across scroll chapters", () => {
    const startPose = computeSpherePoseAtScroll({
      scrollY: 0,
      viewportWidth: 1440,
      viewportHeight: 900,
      measurements: SAMPLE_MEASUREMENTS,
    });
    const midWorkToAwards = computeSpherePoseAtScroll({
      scrollY: 1350,
      viewportWidth: 1440,
      viewportHeight: 900,
      measurements: SAMPLE_MEASUREMENTS,
    });
    const manifestoPose = computeSpherePoseAtScroll({
      scrollY: 2700,
      viewportWidth: 1440,
      viewportHeight: 900,
      measurements: SAMPLE_MEASUREMENTS,
    });
    const philosophyPose = computeSpherePoseAtScroll({
      scrollY: 3600,
      viewportWidth: 1440,
      viewportHeight: 900,
      measurements: SAMPLE_MEASUREMENTS,
    });

    expect(startPose.glassPatternA).toBe(0);
    expect(midWorkToAwards.glassPatternA).toBe(1);
    expect(midWorkToAwards.glassPatternB).toBe(2);
    expect(midWorkToAwards.glassPatternMix).toBeGreaterThan(0.1);
    expect(midWorkToAwards.glassPatternMix).toBeLessThan(0.9);
    expect(manifestoPose.glassPatternA).toBe(3);
    expect(philosophyPose.glassPatternA).toBe(4);
  });
});
