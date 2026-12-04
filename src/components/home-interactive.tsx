"use client";

import * as React from "react";
import { GooDefs } from "@/components/goo-defs";
import { Preloader } from "@/components/preloader";
import { CustomCursor } from "@/components/custom-cursor";
import { SiteHeader } from "@/components/site-header";
import { AcademyParticleHero } from "@/components/academy-particle-hero";
import { WorkSection } from "@/components/work-section";
import { AwardsSection } from "@/components/awards-section";
import { StickyNameSection } from "@/components/sticky-name-section";
import { PhilosophySection } from "@/components/philosophy-section";
import { ContactSection } from "@/components/contact-section";
import { TmHeroScene } from "@/components/tm/tm-hero-scene";
import { SphereChapterNav } from "@/components/sphere-chapter-nav";
import { useLenis, scrollPageTo } from "@/hooks/use-lenis";
import { useLang } from "@/components/language-provider";
import type { PublicMenuItem } from "@/lib/menu-defaults";
import type { PortalRole } from "@/lib/auth";
import type { LiveCourseView } from "@/lib/public-courses";
import type {
  ParticleSphereHandle,
  SphereSettings,
} from "@/components/tm/particle-sphere-canvas";
import {
  SPHERE_CHAPTERS,
  computeSpherePoseAtScroll,
  getChapterSpec,
  type ChapterMeasurement,
  type HeroBaselineOverrides,
  type SphereChapterId,
  type SphereChapterSpec,
} from "@/lib/domain/sphere-scroll";

function extractBaseline(cfg: SphereSettings | null): HeroBaselineOverrides | undefined {
  if (!cfg) return undefined;
  const toNum = (v: unknown) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  };
  return {
    spx: toNum(cfg.spx ?? cfg.gx),
    spy: toNum(cfg.spy ?? cfg.gy),
    spz: toNum(cfg.spz ?? cfg.gz),
    sz: toNum(cfg.sz),
    ac: typeof cfg.ac === "string" ? cfg.ac : undefined,
    b1: typeof cfg.b1 === "string" ? cfg.b1 : undefined,
    b2: typeof cfg.b2 === "string" ? cfg.b2 : undefined,
  };
}

export function HomeInteractive({
  menu,
  initialPortalRole,
  courses = [],
  children,
}: {
  menu?: PublicMenuItem[];
  initialPortalRole?: PortalRole;
  courses?: LiveCourseView[];
  children?: React.ReactNode;
}) {
  useLenis();
  const { isRTL } = useLang();

  const mainRef = React.useRef<HTMLElement>(null);
  const sphereRef = React.useRef<ParticleSphereHandle>(null);
  const measurementsRef = React.useRef<ChapterMeasurement[]>([]);
  const baselineRef = React.useRef<HeroBaselineOverrides | undefined>(undefined);
  const lastScrollRef = React.useRef({ y: 0, ts: 0 });
  const manualSceneLockUntilRef = React.useRef(0);
  const lastActiveChapterRef = React.useRef<SphereChapterId>("top");
  const activeSceneRef = React.useRef(0);

  const [sceneCount, setSceneCount] = React.useState(4);
  const [activeScene, setActiveScene] = React.useState(0);
  const [presentChapters, setPresentChapters] = React.useState<SphereChapterSpec[]>(
    SPHERE_CHAPTERS,
  );
  const [navState, setNavState] = React.useState<{
    activeId: SphereChapterId;
    progress: number;
    visible: boolean;
  }>({
    activeId: "top",
    progress: 0,
    visible: false,
  });

  const syncScrollChoreography = React.useCallback(
    (forceVelZero = false) => {
      const measurements = measurementsRef.current;
      if (measurements.length === 0) return;

      const now = performance.now();
      const scrollY = window.scrollY;
      const dtMs = Math.max(8, now - lastScrollRef.current.ts);
      const rawVel =
        forceVelZero || lastScrollRef.current.ts === 0
          ? 0
          : ((scrollY - lastScrollRef.current.y) / dtMs) * 1000;
      lastScrollRef.current = { y: scrollY, ts: now };

      const isDark = document.documentElement.classList.contains("dark");
      const pose = computeSpherePoseAtScroll({
        scrollY,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        measurements,
        isDark,
        isRTL,
        baseline: baselineRef.current,
      });

      const respectManualScene = now < manualSceneLockUntilRef.current;
      sphereRef.current?.setScrollPose({
        spx: pose.spx,
        spy: pose.spy,
        spz: pose.spz,
        sz: pose.sz,
        rotY: pose.rotY,
        rotX: pose.rotX,
        camY: pose.camY,
        sceneIndex: respectManualScene ? activeSceneRef.current : pose.sceneIndex,
        accentHex: pose.accentHex,
        bg1Hex: pose.bg1Hex,
        bg2Hex: pose.bg2Hex,
        stageOpacity: pose.stageOpacity,
        scrollVelocity: rawVel,
        glassPatternA: pose.glassPatternA,
        glassPatternB: pose.glassPatternB,
        glassPatternMix: pose.glassPatternMix,
        scrollProgress: pose.progress,
      });

      const showNav = scrollY > 120 && pose.stageOpacity > 0.08;
      if (lastActiveChapterRef.current !== pose.activeChapterId) {
        lastActiveChapterRef.current = pose.activeChapterId;
      }

      setNavState((prev) => {
        if (
          prev.activeId === pose.activeChapterId &&
          prev.visible === showNav &&
          Math.abs(prev.progress - pose.progress) < 0.015
        ) {
          return prev;
        }
        return {
          activeId: pose.activeChapterId,
          progress: pose.progress,
          visible: showNav,
        };
      });
    },
    [isRTL],
  );

  React.useEffect(() => {
    const mainEl = mainRef.current;
    if (!mainEl) return;

    const measureChapters = () => {
      const nodes = Array.from(
        mainEl.querySelectorAll<HTMLElement>("[data-sphere-chapter]"),
      );
      const vh = window.innerHeight || 800;
      const list: ChapterMeasurement[] = [];
      const specs: SphereChapterSpec[] = [];

      let prevAnchor = -1000;
      for (const el of nodes) {
        const id = el.dataset.sphereChapter as SphereChapterId | undefined;
        if (!id) continue;
        const spec = getChapterSpec(id);
        const top = el.getBoundingClientRect().top + window.scrollY;
        let anchorY =
          id === "top"
            ? 0
            : id === "contact"
              ? Math.max(0, top - vh * 0.65)
              : Math.max(0, top - vh * 0.28);
        if (list.length > 0 && anchorY < prevAnchor + 160) {
          anchorY = prevAnchor + 160;
        }
        prevAnchor = anchorY;
        list.push({ id, anchorY });
        specs.push(spec);
      }

      if (list.length > 0) {
        measurementsRef.current = list;
        setPresentChapters(specs);
      }
      syncScrollChoreography(true);
    };

    let rafId = 0;
    const scheduleMeasure = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(measureChapters);
    };

    let scrollRaf = 0;
    const onScroll = () => {
      if (!scrollRaf) {
        scrollRaf = requestAnimationFrame(() => {
          scrollRaf = 0;
          syncScrollChoreography(false);
        });
      }
    };

    measureChapters();
    const ro = new ResizeObserver(scheduleMeasure);
    ro.observe(mainEl);
    const darkObserver = new MutationObserver(() => syncScrollChoreography(true));
    darkObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", scheduleMeasure, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      ro.disconnect();
      darkObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", scheduleMeasure);
    };
  }, [syncScrollChoreography]);

  const handleScenesCountChange = React.useCallback((count: number) => {
    setSceneCount(Math.max(1, count));
  }, []);

  const handleActiveSceneChange = React.useCallback((index: number) => {
    activeSceneRef.current = index;
    setActiveScene(index);
  }, []);

  const handleBaseSettingsChange = React.useCallback(
    (cfg: SphereSettings) => {
      baselineRef.current = extractBaseline(cfg);
      syncScrollChoreography(true);
    },
    [syncScrollChoreography],
  );

  const handleHeroSelectScene = React.useCallback((idx: number) => {
    manualSceneLockUntilRef.current = performance.now() + 2500;
    activeSceneRef.current = idx;
    setActiveScene(idx);
    sphereRef.current?.goScene(idx);
  }, []);

  const handleNavigateChapter = React.useCallback((id: SphereChapterId) => {
    if (id === "top") {
      scrollPageTo(0);
      return;
    }
    const target = mainRef.current?.querySelector<HTMLElement>(
      `[data-sphere-chapter="${id}"]`,
    );
    if (target) {
      scrollPageTo(target, -48);
    }
  }, []);

  return (
    <div className="relative min-h-screen flex flex-col grain">
      <GooDefs />
      <Preloader />
      <CustomCursor />

      {/* Persistent viewport-fixed 3D WebGL crystal sphere stage that travels cleanly across all scroll chapters */}
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        <TmHeroScene
          sphereRef={sphereRef}
          persistentStage
          onScenesCountChange={handleScenesCountChange}
          onActiveSceneChange={handleActiveSceneChange}
          onBaseSettingsChange={handleBaseSettingsChange}
          className="h-full w-full"
        />
      </div>

      <SiteHeader menu={menu} initialPortalRole={initialPortalRole} />

      <main ref={mainRef} className="flex-1 relative z-10">
        <AcademyParticleHero
          sceneCount={sceneCount}
          activeScene={activeScene}
          onSelectScene={handleHeroSelectScene}
          courseCount={courses.length || 21}
        />
        <WorkSection courses={courses} />
        <AwardsSection courses={courses} />
        <StickyNameSection />
        <PhilosophySection />
        {children}
        <ContactSection />
      </main>

      <SphereChapterNav
        chapters={presentChapters}
        activeId={navState.activeId}
        progress={navState.progress}
        visible={navState.visible}
        onNavigate={handleNavigateChapter}
      />
    </div>
  );
}
