export type SphereChapterId =
  | "top"
  | "work"
  | "awards"
  | "sticky-name"
  | "philosophy"
  | "featured"
  | "consult"
  | "journal"
  | "contact";

export type SphereChapterSpec = {
  id: SphereChapterId;
  index: number;
  codeFa: string;
  codeEn: string;
  labelFa: string;
  labelEn: string;
  /** Target world coordinates for the sphere at this section's focal anchor */
  spx: number;
  spy: number;
  spz: number;
  /** Target sphere radius scale (base = 5) */
  sz: number;
  /** Base slow orbital tilt offset in radians */
  rotY: number;
  rotX: number;
  /** Subtle camera vertical offset */
  camY: number;
  /** Particle formation scene index (wraps modulo active scenes length) */
  sceneIndex: number;
  /** Particle accent hex */
  accentHex: string;
  /** Backdrop gradient [top/primary, bottom/secondary] in Light theme */
  bgLight: [string, string];
  /** Backdrop gradient [top/primary, bottom/secondary] in Dark theme */
  bgDark: [string, string];
  /** Overall opacity of fixed sphere backdrop stage (0..1) */
  stageOpacity: number;
  /** Glass surface texture motif: 0=caustics, 1=ribbons, 2=honeycomb, 3=crystal lattice, 4=mosaic tiles */
  glassPattern: number;
};

export const SPHERE_CHAPTERS: SphereChapterSpec[] = [
  {
    id: "top",
    index: 0,
    codeFa: "۰۱",
    codeEn: "01",
    labelFa: "آغاز",
    labelEn: "Overview",
    spx: 0,
    spy: -2.45,
    spz: 0,
    sz: 5.1,
    rotY: 0,
    rotX: 0.05,
    camY: 0,
    sceneIndex: 0,
    accentHex: "#4c8694",
    bgLight: ["#f6e8dd", "#ffffff"],
    bgDark: ["#2b2c30", "#202124"],
    stageOpacity: 1,
    glassPattern: 0,
  },
  {
    id: "work",
    index: 1,
    codeFa: "۰۲",
    codeEn: "02",
    labelFa: "کاتالوگ دوره‌ها",
    labelEn: "Courses",
    spx: -3.75,
    spy: 1.05,
    spz: -0.55,
    sz: 4.5,
    rotY: 0.72,
    rotX: -0.1,
    camY: 0.22,
    sceneIndex: 1,
    accentHex: "#396cb0",
    bgLight: ["#f5ebe3", "#fbfaf8"],
    bgDark: ["#232833", "#1d1f24"],
    stageOpacity: 1,
    glassPattern: 1,
  },
  {
    id: "awards",
    index: 2,
    codeFa: "۰۳",
    codeEn: "03",
    labelFa: "سرفصل‌ها و سطح",
    labelEn: "Curriculum",
    spx: 3.9,
    spy: -0.35,
    spz: 0.28,
    sz: 4.75,
    rotY: 1.58,
    rotX: 0.12,
    camY: -0.14,
    sceneIndex: 2,
    accentHex: "#1c8799",
    bgLight: ["#edf3f6", "#ffffff"],
    bgDark: ["#1e2930", "#1b1e23"],
    stageOpacity: 1,
    glassPattern: 2,
  },
  {
    id: "sticky-name",
    index: 3,
    codeFa: "۰۴",
    codeEn: "04",
    labelFa: "هویت معماری",
    labelEn: "Manifesto",
    spx: 0,
    spy: 0.12,
    spz: 0.95,
    sz: 5.45,
    rotY: 2.52,
    rotX: -0.06,
    camY: 0,
    sceneIndex: 3,
    accentHex: "#6946e6",
    bgLight: ["#f4eef5", "#fcfbfd"],
    bgDark: ["#262333", "#1e1f24"],
    stageOpacity: 1,
    glassPattern: 3,
  },
  {
    id: "philosophy",
    index: 4,
    codeFa: "۰۵",
    codeEn: "05",
    labelFa: "فلسفه و زمان",
    labelEn: "Philosophy",
    spx: -3.15,
    spy: -0.32,
    spz: -0.8,
    sz: 4.3,
    rotY: 3.36,
    rotX: 0.14,
    camY: 0.12,
    sceneIndex: 0,
    accentHex: "#b3443b",
    bgLight: ["#f7ebe6", "#ffffff"],
    bgDark: ["#2a2326", "#202124"],
    stageOpacity: 1,
    glassPattern: 4,
  },
  {
    id: "featured",
    index: 5,
    codeFa: "۰۶",
    codeEn: "06",
    labelFa: "مسیرهای برگزیده",
    labelEn: "Featured",
    spx: 3.55,
    spy: 0.72,
    spz: -0.35,
    sz: 4.4,
    rotY: 4.28,
    rotX: -0.09,
    camY: -0.15,
    sceneIndex: 1,
    accentHex: "#3164b5",
    bgLight: ["#edf2f7", "#ffffff"],
    bgDark: ["#212731", "#1e2024"],
    stageOpacity: 1,
    glassPattern: 1,
  },
  {
    id: "consult",
    index: 6,
    codeFa: "۰۷",
    codeEn: "07",
    labelFa: "مشاوره تخصصی",
    labelEn: "Advising",
    spx: -3.35,
    spy: -0.18,
    spz: -0.65,
    sz: 4.15,
    rotY: 5.12,
    rotX: 0.08,
    camY: 0.08,
    sceneIndex: 2,
    accentHex: "#2c828f",
    bgLight: ["#f1f5f6", "#ffffff"],
    bgDark: ["#20282b", "#1e2022"],
    stageOpacity: 1,
    glassPattern: 2,
  },
  {
    id: "journal",
    index: 7,
    codeFa: "۰۸",
    codeEn: "08",
    labelFa: "مجله معماری",
    labelEn: "Journal",
    spx: 2.15,
    spy: 0.7,
    spz: -1.15,
    sz: 3.85,
    rotY: 5.9,
    rotX: -0.05,
    camY: 0.16,
    sceneIndex: 3,
    accentHex: "#9e3733",
    bgLight: ["#f6ece8", "#ffffff"],
    bgDark: ["#262326", "#202124"],
    stageOpacity: 0.92,
    glassPattern: 3,
  },
  {
    id: "contact",
    index: 8,
    codeFa: "۰۹",
    codeEn: "09",
    labelFa: "تماس با آکادمی",
    labelEn: "Contact",
    spx: 0,
    spy: -4.8,
    spz: -2.1,
    sz: 3.1,
    rotY: 6.45,
    rotX: 0,
    camY: 0.25,
    sceneIndex: 0,
    accentHex: "#4c8694",
    bgLight: ["#f6e8dd", "#ffffff"],
    bgDark: ["#2b2c30", "#202124"],
    stageOpacity: 0,
    glassPattern: 0,
  },
];

export type ChapterMeasurement = {
  id: SphereChapterId;
  /** Scroll Y position where this chapter's sphere choreography should peak */
  anchorY: number;
};

export type ComputedSpherePose = {
  spx: number;
  spy: number;
  spz: number;
  sz: number;
  rotY: number;
  rotX: number;
  camY: number;
  sceneIndex: number;
  activeChapterId: SphereChapterId;
  activeChapterNumber: number;
  progress: number;
  accentHex: string;
  bg1Hex: string;
  bg2Hex: string;
  stageOpacity: number;
  glassPatternA: number;
  glassPatternB: number;
  glassPatternMix: number;
};

export type HeroBaselineOverrides = {
  spx?: number;
  spy?: number;
  spz?: number;
  sz?: number;
  ac?: string;
  b1?: string;
  b2?: string;
};

const CHAPTER_MAP = new Map<SphereChapterId, SphereChapterSpec>(
  SPHERE_CHAPTERS.map((c) => [c.id, c]),
);

export function getChapterSpec(id: SphereChapterId): SphereChapterSpec {
  return CHAPTER_MAP.get(id) ?? SPHERE_CHAPTERS[0];
}

export function clamp01(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return n < 0 ? 0 : n > 1 ? 1 : n;
}

export function smoothstep01(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, "");
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16) || 0,
      parseInt(clean[1] + clean[1], 16) || 0,
      parseInt(clean[2] + clean[2], 16) || 0,
    ];
  }
  if (clean.length >= 6) {
    return [
      parseInt(clean.slice(0, 2), 16) || 0,
      parseInt(clean.slice(2, 4), 16) || 0,
      parseInt(clean.slice(4, 6), 16) || 0,
    ];
  }
  return [128, 128, 128];
}

export function lerpHexColor(aHex: string, bHex: string, t: number): string {
  const k = clamp01(t);
  const [ar, ag, ab] = parseHexRgb(aHex);
  const [br, bg, bb] = parseHexRgb(bHex);
  const r = Math.round(lerp(ar, br, k));
  const g = Math.round(lerp(ag, bg, k));
  const b = Math.round(lerp(ab, bb, k));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

/**
 * Computes the continuous 3D sphere pose along measured DOM chapter anchors.
 * Produces smooth BlueYard-style orbital arcs (x sweep + subtle z curve),
 * responsive horizontal scaling on narrower viewports, and zero jumps when
 * intermediate chapters are conditionally hidden.
 */
export function computeSpherePoseAtScroll(params: {
  scrollY: number;
  viewportWidth: number;
  viewportHeight: number;
  measurements: ChapterMeasurement[];
  isDark?: boolean;
  isRTL?: boolean;
  baseline?: HeroBaselineOverrides;
}): ComputedSpherePose {
  const {
    scrollY,
    viewportWidth,
    viewportHeight,
    measurements,
    isDark = false,
    isRTL = false,
    baseline,
  } = params;

  const sorted = [...measurements]
    .filter((m) => CHAPTER_MAP.has(m.id) && Number.isFinite(m.anchorY))
    .sort((a, b) => a.anchorY - b.anchorY);

  const fallbackList: ChapterMeasurement[] =
    sorted.length >= 2
      ? sorted
      : SPHERE_CHAPTERS.map((ch, idx) => ({
          id: ch.id,
          anchorY: idx * Math.max(600, viewportHeight),
        }));

  const specs = fallbackList.map((m) => {
    const base = getChapterSpec(m.id);
    if (m.id !== "top" || !baseline) return { m, spec: base };
    return {
      m,
      spec: {
        ...base,
        spx: baseline.spx ?? base.spx,
        spy: baseline.spy ?? base.spy,
        spz: baseline.spz ?? base.spz,
        sz: baseline.sz ?? base.sz,
        accentHex: baseline.ac ?? base.accentHex,
        bgLight: [
          baseline.b1 ?? base.bgLight[0],
          baseline.b2 ?? base.bgLight[1],
        ] as [string, string],
      },
    };
  });

  const firstY = specs[0].m.anchorY;
  const lastY = Math.max(firstY + 1, specs[specs.length - 1].m.anchorY);
  const totalProgress = clamp01((scrollY - firstY) / (lastY - firstY));

  let leftIdx = 0;
  for (let i = 0; i < specs.length - 1; i++) {
    if (scrollY >= specs[i].m.anchorY) {
      leftIdx = i;
    } else {
      break;
    }
  }
  const rightIdx = Math.min(specs.length - 1, leftIdx + 1);
  const a = specs[leftIdx];
  const b = specs[rightIdx];

  const span = Math.max(1, b.m.anchorY - a.m.anchorY);
  const rawT = a === b ? 0 : clamp01((scrollY - a.m.anchorY) / span);
  const t = smoothstep01(rawT);

  // Subtle depth arc during cross-screen transitions so transitions feel orbital, not flat
  const lateralDelta = Math.abs(b.spec.spx - a.spec.spx);
  const zArc = Math.sin(rawT * Math.PI) * Math.min(1.1, lateralDelta * 0.14);

  // Responsive horizontal clamp so the sphere stays gracefully framed on phones & tablets
  const aspect = Math.max(0.45, viewportWidth / Math.max(1, viewportHeight));
  const xResponsiveScale = Math.min(1, Math.max(0.42, aspect / 1.32));
  const rtlSign = isRTL ? -1 : 1;

  // Preserve admin scale factor proportionally across all chapters if customized
  const baselineRatio = baseline?.sz && baseline.sz > 0 ? baseline.sz / 5.1 : 1;
  const scaleResponsive = Math.min(1.06, Math.max(0.74, aspect * 0.72 + 0.25)) * baselineRatio;

  const nearest = rawT >= 0.48 ? b : a;
  const nearestIdx = rawT >= 0.48 ? rightIdx : leftIdx;

  const bgA = isDark ? a.spec.bgDark : a.spec.bgLight;
  const bgB = isDark ? b.spec.bgDark : b.spec.bgLight;

  return {
    spx: lerp(a.spec.spx, b.spec.spx, t) * xResponsiveScale * rtlSign,
    spy: lerp(a.spec.spy, b.spec.spy, t) + Math.sin(rawT * Math.PI) * 0.22,
    spz: lerp(a.spec.spz, b.spec.spz, t) - zArc,
    sz: lerp(a.spec.sz, b.spec.sz, t) * scaleResponsive,
    rotY: lerp(a.spec.rotY, b.spec.rotY, t),
    rotX: lerp(a.spec.rotX, b.spec.rotX, t),
    camY: lerp(a.spec.camY, b.spec.camY, t),
    sceneIndex: nearest.spec.sceneIndex,
    activeChapterId: nearest.spec.id,
    activeChapterNumber: nearestIdx,
    progress: totalProgress,
    accentHex: lerpHexColor(a.spec.accentHex, b.spec.accentHex, t),
    bg1Hex: lerpHexColor(bgA[0], bgB[0], t),
    bg2Hex: lerpHexColor(bgA[1], bgB[1], t),
    stageOpacity: lerp(a.spec.stageOpacity, b.spec.stageOpacity, t),
    glassPatternA: a.spec.glassPattern,
    glassPatternB: b.spec.glassPattern,
    glassPatternMix: a === b ? 0 : t,
  };
}
