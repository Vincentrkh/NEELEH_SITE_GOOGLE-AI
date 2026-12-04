"use client";

import * as React from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/* ═══════════════════════════════════════════════════════════════════════════
   ParticleSphereCanvas — موتور WebGL صحنه «Particle Sphere 5» با رفلکس HDRI
   ───────────────────────────────────────────────────────────────────────────
   • رندر مستقیم بدون iframe با پشتیبانی کامل از تمام تنظیمات Particle Sphere 5
   • متریال شیشه واقع‌گرایانه با محیط HDRI استودیویی (فقط رفلکس روی شیشه،
     بدون نمایش HDRI در پس‌زمینه — پس‌زمینه شفاف با گوی‌های تعاملی)
   • ذرات کم‌پولی سه‌بعدی Instanced (نقطه / هشت‌وجهی / بیست‌وجهی) + هم‌محور کامل
     با کره (spx, spy, spz)
   • محصورسازی قطعی ذرات درون کره (r <= Ri) و تبعیت کامل نوشته و مدل از مکان کره
   ═══════════════════════════════════════════════════════════════════════════ */

export type SphereSettings = Record<string, string | number | boolean>;

export type SphereScrollPose = {
  spx: number;
  spy: number;
  spz: number;
  sz: number;
  rotY: number;
  rotX: number;
  camY: number;
  sceneIndex: number;
  accentHex?: string;
  bg1Hex?: string;
  bg2Hex?: string;
  stageOpacity?: number;
  scrollVelocity?: number;
  glassPatternA?: number;
  glassPatternB?: number;
  glassPatternMix?: number;
  scrollProgress?: number;
};

export type ParticleSphereHandle = {
  stepScene: (dir: number) => void;
  goScene: (index: number) => void;
  getSceneCount: () => number;
  setScrollPose: (pose: SphereScrollPose) => void;
};

type Props = {
  settings?: SphereSettings | null;
  fetchConfig?: boolean;
  interactiveScrollScenes?: boolean;
  scrollDrivenScenes?: boolean;
  heroZoomLayer?: boolean;
  globalClickShockwave?: boolean;
  onScenesCountChange?: (count: number) => void;
  onActiveSceneChange?: (index: number, label: string) => void;
  onBaseSettingsChange?: (settings: SphereSettings) => void;
  className?: string;
};

type CompiledModel = {
  t: Float32Array;
  cum: Float64Array;
  sum: number;
  nt: number;
};

type SceneItem = {
  t?: string;
  m?: CompiledModel;
  pts?: Float32Array;
  ptsDp?: number;
};

const DEFAULT_SETTINGS = {
  texts: "CAD\nBIM\nAI",
  showModel: true,
  modelDataUri: "",
  rm: 1,
  sp: 1.5,
  rk: 5.5,
  sr: 1.55,
  ss: 5.2,
  al: 0,
  ps: 0.75,
  dp: 0.25,
  pm: 1,
  sat: 1,
  ac: "#4c8694",
  gl: 0,
  fl: 0.85,
  df: 1,
  gr: 0.08,
  vg: 0,
  sk: true,
  ml: true,
  sz: 5,
  spx: 0,
  spy: -3.8,
  spz: 0,
  gpr: 2,
  gcm: true,
  gc1: "#ff9d7d",
  gc2: "#ffd6dc",
  ga: 0.05,
  gp: 3.4,
  gk: 0.55,
  gsp: 0,
  gsh: 40,
  gin: 1,
  ghd: 0.44,
  ghr: 25,
  gfr: 0,
  fs: 1.26,
  ms: 1,
  tpx: 0,
  tpy: 1.7,
  tpz: 0,
  mpx: 0,
  mpy: 2.75,
  mpz: 0,
  bm: 2,
  b1: "#c99673",
  b2: "#ffffff",
  ba: 165,
  fd: 1,
  fh: 43,
  fm: false,
  fc: "#ffffff",
  ob: 0.39,
  os: 44,
  olg: 3.4,
  obl: 0,
  oc1: "#ffffff",
  oc2: "#ffae00",
  bp: 1,
  au: true,
  ai: 6,
};

const R = 3;

let cachedGrainUri: string | null = null;
function getStaticGrainDataUri(): string {
  if (cachedGrainUri !== null) return cachedGrainUri;
  if (typeof document === "undefined") return "";
  try {
    const c = document.createElement("canvas");
    c.width = 96;
    c.height = 96;
    const ctx = c.getContext("2d");
    if (!ctx) return "";
    const img = ctx.createImageData(96, 96);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    cachedGrainUri = `url("${c.toDataURL("image/png")}")`;
  } catch {
    cachedGrainUri = "";
  }
  return cachedGrainUri;
}

/**
 * Generates an equirectangular procedural Studio HDRI texture in memory
 * (overhead softbox dome + tall key architectural window + rim strip + horizon bounce).
 * Alpha channel carries encoded HDR energy multiplier so softboxes shimmer realistically
 * on curved glass without showing any background image in the scene.
 */
function createStudioHdriTexture(): THREE.DataTexture {
  const W = 512;
  const H = 256;
  const data = new Uint8Array(W * H * 4);

  const smoothstep = (e0: number, e1: number, x: number) => {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };

  for (let y = 0; y < H; y++) {
    const v = (y + 0.5) / H; // 0 = bottom, 1 = zenith
    const lat = (v - 0.5) * Math.PI;
    const up = Math.sin(lat);

    for (let x = 0; x < W; x++) {
      const u = (x + 0.5) / W;

      // Deep dark studio cyclorama between softboxes so reflections have high-contrast optical clarity
      const horizonBounce = smoothstep(-0.28, 0.05, up) * (1 - smoothstep(0.05, 0.42, up));
      let r = 0.025 + 0.14 * horizonBounce;
      let g = 0.028 + 0.15 * horizonBounce;
      let b = 0.036 + 0.18 * horizonBounce;
      let hdrBoost = 0.04 + 0.14 * horizonBounce;

      // Overhead crisp studio ceiling diffuser arc (azimuth-isotropic near zenith pole to avoid equirectangular pinch)
      const poleFade = 1 - smoothstep(0.82, 0.96, up);
      const azBias = 1 + (0.38 + 0.62 * Math.max(0, Math.cos((u - 0.34) * Math.PI * 2)) - 1) * poleFade;
      const overheadArc = smoothstep(0.56, 0.78, up) * azBias;
      const ov = Math.max(0, overheadArc);
      r += ov * 0.96;
      g += ov * 0.95;
      b += ov * 0.92;
      hdrBoost += ov * 0.85;

      // Key architectural softbox window (left) with sharp crisp edges & interior mullion divider
      const duKey = Math.abs(((u - 0.21 + 1.5) % 1) - 0.5);
      const keyRect =
        (1 - smoothstep(0.062, 0.078, duKey)) *
        smoothstep(-0.12, -0.02, up) *
        (1 - smoothstep(0.52, 0.62, up));
      if (keyRect > 0.001) {
        const mullionH = Math.exp(-Math.pow((up - 0.24) * 30, 2)) * 0.82;
        const mullionV = Math.exp(-Math.pow(duKey * 120, 2)) * 0.55;
        const pane = keyRect * (1 - Math.max(mullionH, mullionV));
        r += pane * 1.0;
        g += pane * 0.99;
        b += pane * 0.98;
        hdrBoost += pane * 1.0;
      }

      // Cool right architectural rim strip
      const duRim = Math.abs(((u - 0.74 + 1.5) % 1) - 0.5);
      const rimRect =
        (1 - smoothstep(0.026, 0.042, duRim)) *
        smoothstep(-0.22, -0.08, up) *
        (1 - smoothstep(0.42, 0.56, up));
      r += rimRect * 0.86;
      g += rimRect * 0.93;
      b += rimRect * 1.0;
      hdrBoost += rimRect * 0.92;

      // Crisp small back kicker specular strip
      const duBack = Math.abs(((u - 0.52 + 1.5) % 1) - 0.5);
      const backSpot =
        (1 - smoothstep(0.018, 0.036, duBack)) *
        smoothstep(0.32, 0.44, up) *
        (1 - smoothstep(0.6, 0.72, up));
      r += backSpot * 0.98;
      g += backSpot * 0.92;
      b += backSpot * 0.88;
      hdrBoost += backSpot * 0.78;

      const idx = (y * W + x) * 4;
      data[idx] = Math.min(255, Math.max(0, Math.round(r * 255)));
      data[idx + 1] = Math.min(255, Math.max(0, Math.round(g * 255)));
      data[idx + 2] = Math.min(255, Math.max(0, Math.round(b * 255)));
      data[idx + 3] = Math.min(255, Math.max(0, Math.round(Math.min(1, hdrBoost) * 255)));
    }
  }

  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

export const ParticleSphereCanvas = React.forwardRef<ParticleSphereHandle, Props>(
  function ParticleSphereCanvas(
    {
      settings,
      fetchConfig = false,
      interactiveScrollScenes = false,
      scrollDrivenScenes = false,
      heroZoomLayer = false,
      globalClickShockwave = false,
      onScenesCountChange,
      onActiveSceneChange,
      onBaseSettingsChange,
      className = "",
    },
    ref
  ) {
    const containerRef = React.useRef<HTMLDivElement>(null);
    const canvasRef = React.useRef<HTMLCanvasElement>(null);
    const ob1Ref = React.useRef<HTMLDivElement>(null);
    const ob2Ref = React.useRef<HTMLDivElement>(null);
    const fadeRef = React.useRef<HTMLDivElement>(null);
    const vigRef = React.useRef<HTMLDivElement>(null);
    const grainRef = React.useRef<HTMLDivElement>(null);

    const onScenesCountChangeRef = React.useRef(onScenesCountChange);
    onScenesCountChangeRef.current = onScenesCountChange;
    const onActiveSceneChangeRef = React.useRef(onActiveSceneChange);
    onActiveSceneChangeRef.current = onActiveSceneChange;
    const onBaseSettingsChangeRef = React.useRef(onBaseSettingsChange);
    onBaseSettingsChangeRef.current = onBaseSettingsChange;

    const apiRef = React.useRef<{
      applyExternal: (cfg: SphereSettings, isLive: boolean) => void;
      step: (dir: number) => void;
      go: (idx: number, fast?: number) => void;
      getCount: () => number;
      setScrollPose: (pose: SphereScrollPose) => void;
    } | null>(null);

    const initialSettingsRef = React.useRef(settings);
    const hasLiveOverrideRef = React.useRef(Boolean(settings));

    React.useImperativeHandle(
      ref,
      () => ({
        stepScene: (dir: number) => apiRef.current?.step(dir),
        goScene: (index: number) => apiRef.current?.go(index),
        getSceneCount: () => apiRef.current?.getCount() ?? 4,
        setScrollPose: (pose: SphereScrollPose) => apiRef.current?.setScrollPose(pose),
      }),
      []
    );

    React.useEffect(() => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      THREE.ColorManagement.enabled = false;

      const isCoarse =
        typeof window !== "undefined" &&
        window.matchMedia("(pointer:coarse)").matches;

      const o = {
        ...DEFAULT_SETTINGS,
        ...(initialSettingsRef.current ?? {}),
      };
      // Handle legacy gx/gy/gz if passed directly
      if (initialSettingsRef.current) {
        if ("gx" in initialSettingsRef.current && !("spx" in initialSettingsRef.current)) {
          o.spx = Number(initialSettingsRef.current.gx) || 0;
        }
        if ("gy" in initialSettingsRef.current && !("spy" in initialSettingsRef.current)) {
          o.spy = Number(initialSettingsRef.current.gy) || 0;
        }
        if ("gz" in initialSettingsRef.current && !("spz" in initialSettingsRef.current)) {
          o.spz = Number(initialSettingsRef.current.gz) || 0;
        }
      }

      const toNum = (v: unknown, fb: number) => {
        const n = Number(v);
        return Number.isFinite(n) ? n : fb;
      };
      const toBoolNum = (v: unknown) => (v === true || v === 1 || v === "1" ? 1 : 0);

      let txText = String(o.texts || "CAD\nBIM\nAI");
      let showModel = Boolean(o.showModel);
      let currentModelUri = "";

      let rd: THREE.WebGLRenderer | null = null;
      let isSoftwareGl = false;
      try {
        rd = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
      } catch {
        try {
          rd = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
        } catch {
          rd = null;
        }
      }

      if (rd) {
        rd.setClearColor(0x000000, 0);
        try {
          const gl = rd.getContext();
          const dbg = gl?.getExtension("WEBGL_debug_renderer_info");
          const rendererName = dbg ? gl?.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "";
          if (
            /SwiftShader|llvmpipe|Software Rasterizer|Microsoft Basic Render/i.test(
              String(rendererName)
            )
          ) {
            isSoftwareGl = true;
          }
        } catch {
          // Ignore renderer probe error
        }
      }

      // Sized cleanly so RAM and per-frame physics drop >55% with matched optical density
      const N = isSoftwareGl ? 3200 : isCoarse ? 5800 : 10500;
      const pointScaleGain = isSoftwareGl ? 1.28 : isCoarse ? 1.2 : 1.15;

      let cachedW = Math.max(container.clientWidth, 1);
      let cachedH = Math.max(container.clientHeight, 1);

      const updateOrbSizes = () => {
        const r = (toNum(o.os, 24) * Math.min(cachedW, cachedH)) / 200;
        if (ob1Ref.current) {
          ob1Ref.current.style.width = `${2 * r}px`;
          ob1Ref.current.style.height = `${2 * r}px`;
        }
        if (ob2Ref.current) {
          ob2Ref.current.style.width = `${3.4 * r}px`;
          ob2Ref.current.style.height = `${3.4 * r}px`;
        }
        return r;
      };

      const applyVisualLayers = () => {
        if (vigRef.current) vigRef.current.style.opacity = String(toNum(o.vg, 0.73));
        if (grainRef.current) {
          grainRef.current.style.opacity = String(toNum(o.gr, 0.41));
          const tile = getStaticGrainDataUri();
          if (tile && grainRef.current.style.backgroundImage !== tile) {
            grainRef.current.style.backgroundImage = tile;
          }
        }

        const isDark =
          typeof document !== "undefined" &&
          document.documentElement.classList.contains("dark");
        const m = toNum(o.bm, 0);
        const b1 = String(o.b1 || "#c6c6c6");
        const b2 = String(o.b2 || "#7a7a7a");
        const ba = toNum(o.ba, 165);
        const bot = m === 1 ? b1 : m === 2 ? b2 : "#7a7a7a";

        if (isDark) {
          container.style.backgroundImage = `linear-gradient(${ba}deg, #2b2c30, #202124)`;
          container.style.backgroundColor = "#202124";
        } else {
          container.style.backgroundImage =
            m === 1
              ? "none"
              : m === 2
                ? `linear-gradient(${ba}deg, ${b1}, ${b2})`
                : "linear-gradient(165deg, #c6c6c6, #7a7a7a)";
          container.style.backgroundColor = m === 1 ? b1 : "";
        }
        container.style.backgroundSize = "130% 130%";
        container.style.backgroundRepeat = "no-repeat";

        if (fadeRef.current) {
          fadeRef.current.style.height = `${toNum(o.fh, 28)}%`;
          fadeRef.current.style.opacity = String(toNum(o.fd, 0.45));
          const fc = isDark
            ? "#202124"
            : toBoolNum(o.fm)
              ? bot
              : String(o.fc || "#ffffff");
          fadeRef.current.style.background = `linear-gradient(to top, ${fc}, transparent)`;
        }

        // Smooth multi-stop radial gradients reproduce Gaussian softboxes without CSS filter:blur compositing overhead
        const oc1 = String(o.oc1 || "#ffffff");
        const oc2 = String(o.oc2 || "#9db4ff");
        if (ob1Ref.current) {
          ob1Ref.current.style.background = `radial-gradient(circle, ${oc1} 0%, color-mix(in srgb, ${oc1} 50%, transparent) 24%, color-mix(in srgb, ${oc1} 14%, transparent) 48%, transparent 72%)`;
        }
        if (ob2Ref.current) {
          ob2Ref.current.style.background = `radial-gradient(circle, ${oc2} 0%, color-mix(in srgb, ${oc2} 44%, transparent) 26%, color-mix(in srgb, ${oc2} 12%, transparent) 50%, transparent 72%)`;
        }
        updateOrbSizes();
        glassMat.uniforms.uIsDark.value = isDark ? 1 : 0;
        logoLinesMat.uniforms.uIsDark.value = isDark ? 1 : 0;
      };

      // 2D Canvas fallback only if WebGL completely fails
      if (!rd) {
        const ctx = canvas.getContext("2d");
        let rafId = 0;
        const drawFallback = (ts: number) => {
          const w = Math.max(container.clientWidth, 1);
          const h = Math.max(container.clientHeight, 1);
          if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
          }
          if (ctx) {
            ctx.clearRect(0, 0, w, h);
            const rad = Math.min(w, h) * 0.34;
            const cx = w / 2;
            const cy = h / 2;
            const grad = ctx.createRadialGradient(cx - rad * 0.3, cy - rad * 0.35, rad * 0.08, cx, cy, rad);
            grad.addColorStop(0, "rgba(255,255,255,0.45)");
            grad.addColorStop(0.55, "rgba(200,210,225,0.12)");
            grad.addColorStop(0.92, "rgba(255,255,255,0.48)");
            grad.addColorStop(1, "rgba(255,255,255,0)");
            ctx.beginPath();
            ctx.arc(cx, cy, rad, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = "rgba(255,255,255,0.6)";
            ctx.stroke();

            const firstLine = txText.split("\n").map((s) => s.trim()).filter(Boolean)[0] || "CAD";
            ctx.fillStyle = `rgba(36, 56, 128, ${0.8 + 0.15 * Math.sin(ts * 0.002)})`;
            ctx.font = `800 ${Math.round(rad * 0.42)}px Tahoma, system-ui, sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(firstLine, cx, cy);
          }
          rafId = requestAnimationFrame(drawFallback);
        };
        rafId = requestAnimationFrame(drawFallback);
        return () => cancelAnimationFrame(rafId);
      }

      const sc = new THREE.Scene();
      sc.background = null; // Studio HDRI is NEVER shown in background

      const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
      const U = {
        uS: { value: toNum(o.ps, 0.35) * pointScaleGain },
        uK: { value: 1 },
        uT: { value: 0 },
        uGl: { value: toNum(o.gl, 0.46) },
        uFl: { value: toNum(o.fl, 0.85) },
        uDf: { value: toNum(o.df, 0) },
        uF: { value: 14 },
        uPx: { value: 0.001 },
      };

      const studioHdri = createStudioHdriTexture();

      // Master group positioned at (spx, spy, spz) so sphere, halo, particles, text & 3D model move together
      const sphereGroup = new THREE.Group();
      sc.add(sphereGroup);

      // Inner camera-parallel group holds BOTH flat points (pts) and 3D instanced low-poly balls (bm)
      const innerGroup = new THREE.Group();
      sphereGroup.add(innerGroup);

      // Outer rotating constellation group moves/spins with the glass shell on scroll
      const constellationGroup = new THREE.Group();
      sphereGroup.add(constellationGroup);

      // Realistic optical glass sphere with procedural studio HDRI reflections (zero background skybox leak)
      const glassGeo = new THREE.SphereGeometry(R, 56, 40);
      const glassMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uC: { value: new THREE.Color("#d9dde3") },
          uR: { value: new THREE.Color("#ffffff") },
          uA: { value: 0.28 },
          uL: { value: new THREE.Vector3(-0.5, 0.7, 0.6) },
          uW: { value: new THREE.Vector4() },
          uP: { value: 2.2 },
          uK2: { value: 0.6 },
          uSp: { value: 1.0 },
          uSh: { value: 48.0 },
          uIn: { value: 1.0 },
          uFr: { value: 0.0 },
          uEnv: { value: studioHdri },
          uHdri: { value: 1.15 },
          uHdriRot: { value: THREE.MathUtils.degToRad(25) },
          uTexA: { value: 0 },
          uTexB: { value: 0 },
          uTexMix: { value: 0 },
          uTime: { value: 0 },
          uScrollPhase: { value: 0 },
          uIsDark: { value: 0 },
        },
        vertexShader: `
          varying vec3 vNormalView, vViewDir, vWorldNormal, vWorldPos, vLocalPos;
          void main() {
            vLocalPos = position;
            vNormalView = normalize(normalMatrix * normal);
            vWorldNormal = normalize(mat3(modelMatrix) * normal);
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vWorldPos = worldPos.xyz;
            vec4 mvPos = viewMatrix * worldPos;
            vViewDir = -mvPos.xyz;
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          #define PI 3.14159265359
          uniform vec3 uC, uR, uL;
          uniform vec4 uW;
          uniform float uA, uP, uK2, uSp, uSh, uIn, uFr, uHdri, uHdriRot;
          uniform float uTexA, uTexB, uTexMix, uTime, uScrollPhase, uIsDark;
          uniform sampler2D uEnv;
          varying vec3 vNormalView, vViewDir, vWorldNormal, vWorldPos, vLocalPos;

          float hash21(vec2 p) {
            p = fract(p * vec2(123.34, 456.21));
            p += dot(p, p + 45.32);
            return fract(p.x * p.y);
          }

          vec3 rotY(vec3 d, float ang) {
            float c = cos(ang), s = sin(ang);
            return vec3(d.x * c - d.z * s, d.y, d.x * s + d.z * c);
          }

          float hexCellDist(vec2 uv) {
            vec2 r = vec2(1.0, 1.7320508);
            vec2 h = r * 0.5;
            vec2 a = mod(uv, r) - h;
            vec2 b = mod(uv - h, r) - h;
            vec2 gv = dot(a, a) < dot(b, b) ? a : b;
            return max(abs(gv.x), dot(abs(gv), vec2(0.5, 0.8660254)));
          }

          float triplanarHex(vec3 p, vec3 w, float freq) {
            return hexCellDist(p.yz * freq) * w.x
                 + hexCellDist(p.xz * freq) * w.y
                 + hexCellDist(p.xy * freq) * w.z;
          }

          void samplePattern(
            float patId,
            vec3 p,
            float phase,
            out vec2 nOff,
            out vec3 tintMod,
            out float frostAdd,
            out float reflAdd,
            out float edgeGlow
          ) {
            nOff = vec2(0.0);
            tintMod = vec3(1.0);
            frostAdd = 0.0;
            reflAdd = 0.0;
            edgeGlow = 0.0;

            vec3 pr = rotY(p, phase * 0.18 + uTime * 0.04);

            if (patId < 0.5) {
              // 0: Smooth optical liquid caustics
              float w1 = sin(pr.x * 5.2 + pr.z * 3.8 + phase * 0.85 + uTime * 0.3);
              float w2 = cos(pr.y * 5.6 - pr.x * 3.4 - phase * 0.65 + uTime * 0.24);
              nOff = vec2(w1, w2) * 0.032;
              edgeGlow = 0.07 * smoothstep(0.35, 0.96, w1 * w2);
              reflAdd = 0.04;
            } else if (patId < 1.5) {
              // 1: Flowing curvilinear streamline ribbon tracks
              vec3 wp = pr + 0.36 * vec3(
                sin(pr.y * 3.4 + phase * 0.45),
                sin(pr.z * 3.1 - phase * 0.35),
                cos(pr.x * 3.2 + phase * 0.25)
              );
              float sc = wp.y * 2.15 + wp.x * 0.95 + sin(wp.z * 4.1 + wp.x * 2.7) * 0.52;
              float env = smoothstep(0.18, 0.78, sin(sc * 2.3 + wp.z * 1.85) * 0.5 + 0.5);
              float bandWave = sin(sc * 25.0 + uTime * 0.35);
              float ridge = smoothstep(0.70, 0.95, abs(bandWave)) * env;
              float dSlope = cos(sc * 25.0 + uTime * 0.35) * env;
              nOff = vec2(dSlope * 0.24, ridge * 0.16);
              frostAdd = ridge * 0.32;
              reflAdd = ridge * 0.28;
              edgeGlow = ridge * 0.42;
              tintMod = mix(vec3(1.0), vec3(0.86, 0.90, 1.0), ridge);
            } else if (patId < 2.5) {
              // 2: Seamless triplanar hexagonal honeycomb lattice
              vec3 w = pow(abs(pr), vec3(6.0));
              w /= (w.x + w.y + w.z + 1e-4);
              float freq = 7.4;
              float d = triplanarHex(pr, w, freq);
              float dx = triplanarHex(normalize(pr + vec3(0.015, 0.0, 0.0)), w, freq);
              float dy = triplanarHex(normalize(pr + vec3(0.0, 0.015, 0.0)), w, freq);
              float wall = smoothstep(0.405, 0.492, d);
              float innerRim = smoothstep(0.32, 0.43, d) * (1.0 - wall);
              nOff = vec2(dx - d, dy - d) * 14.0 * (0.35 + wall);
              frostAdd = wall * 0.32 + 0.06;
              reflAdd = wall * 0.35 + innerRim * 0.14;
              edgeGlow = wall * 0.58 + innerRim * 0.16;
              tintMod = mix(vec3(0.88, 0.98, 1.0), vec3(0.62, 0.95, 1.0), wall);
            } else if (patId < 3.5) {
              // 3: Crystalline shard membrane & constellation refraction
              float s1 = abs(sin((pr.x * 6.8 + pr.y * 5.2) * 1.45 + phase * 0.25));
              float s2 = abs(cos((pr.y * 6.4 - pr.z * 5.8) * 1.45 - phase * 0.2));
              float s3 = abs(sin((pr.z * 7.2 - pr.x * 4.6) * 1.35 + phase * 0.18));
              float ridge = smoothstep(0.84, 0.985, max(max(s1, s2), s3));
              float cellFrost = smoothstep(0.75, 0.98, s1 * s2 + s3 * 0.25);
              nOff = vec2(s1 - s2, s3 - s1) * 0.22;
              frostAdd = 0.12 + ridge * 0.24;
              reflAdd = ridge * 0.32 + cellFrost * 0.16;
              edgeGlow = ridge * 0.38 + cellFrost * 0.18;
              tintMod = mix(vec3(0.95, 0.92, 1.0), vec3(0.82, 0.88, 1.0), ridge);
            } else {
              // 4: Spherical mirror mosaic / architectural disco facets
              float lat = asin(clamp(pr.y, -0.999, 0.999));
              float lon = atan(pr.z, pr.x);
              float rows = 18.0;
              float rowIdx = floor((lat / PI + 0.5) * rows);
              float rowLat = ((rowIdx + 0.5) / rows - 0.5) * PI;
              float cols = max(6.0, floor(rows * 2.0 * cos(rowLat) + 0.5));
              vec2 tCoord = vec2((lon / (2.0 * PI) + 0.5) * cols, (lat / PI + 0.5) * rows);
              vec2 tId = floor(tCoord);
              vec2 tUv = fract(tCoord) - 0.5;
              float tileFace = 1.0 - smoothstep(0.39, 0.48, max(abs(tUv.x), abs(tUv.y)));
              float h1 = hash21(tId + vec2(11.3, 5.7)) - 0.5;
              float h2 = hash21(tId + vec2(37.9, 19.1)) - 0.5;
              float h3 = hash21(tId + vec2(71.1, 43.3));
              vec2 bevelTilt = tUv * (1.0 - tileFace) * 1.6;
              nOff = vec2(h1, h2) * 0.52 * tileFace + bevelTilt;
              frostAdd = (1.0 - tileFace) * 0.28 + 0.04;
              reflAdd = tileFace * 0.62;
              edgeGlow = tileFace * 0.34 + (1.0 - tileFace) * 0.12;
              vec3 irid = 0.74 + 0.26 * cos(6.2831 * (h3 + vec3(0.0, 0.22, 0.48) + phase * 0.06));
              tintMod = mix(vec3(0.82), irid, tileFace);
            }
          }

          vec3 sampleStudio(vec3 dir) {
            vec3 d = normalize(rotY(dir, uHdriRot));
            float u = atan(d.z, d.x) / (2.0 * PI) + 0.5;
            float v = asin(clamp(d.y, -1.0, 1.0)) / PI + 0.5;
            vec4 tex = texture2D(uEnv, vec2(u, v));
            // Decode HDR energy encoded in alpha channel
            return tex.rgb * (0.55 + tex.a * 2.65);
          }

          void main() {
            vec3 Nv = normalize(vNormalView);
            vec3 Vv = normalize(vViewDir);
            vec3 Nw = normalize(vWorldNormal);
            vec3 Vw = normalize(cameraPosition - vWorldPos);
            vec3 localDir = normalize(vLocalPos);

            float pmix = clamp(uTexMix, 0.0, 1.0);
            vec2 nOff;
            vec3 patTint;
            float patFrost, patRefl, patGlow;
            if (pmix <= 0.004) {
              samplePattern(uTexA, localDir, uScrollPhase, nOff, patTint, patFrost, patRefl, patGlow);
            } else if (pmix >= 0.996) {
              samplePattern(uTexB, localDir, uScrollPhase, nOff, patTint, patFrost, patRefl, patGlow);
            } else {
              vec2 nOffA, nOffB;
              vec3 tintA, tintB;
              float frostA, frostB, reflA, reflB, glowA, glowB;
              samplePattern(uTexA, localDir, uScrollPhase, nOffA, tintA, frostA, reflA, glowA);
              samplePattern(uTexB, localDir, uScrollPhase, nOffB, tintB, frostB, reflB, glowB);
              nOff = mix(nOffA, nOffB, pmix);
              patTint = mix(tintA, tintB, pmix);
              patFrost = mix(frostA, frostB, pmix);
              patRefl = mix(reflA, reflB, pmix);
              patGlow = mix(glowA, glowB, pmix);
            }

            // Micro-roughness normal perturbation when frost > 0 + pattern relief perturbation
            float effFrost = clamp(uFr + patFrost * 0.45, 0.0, 1.0);
            float grain = effFrost > 0.01 ? (hash21(floor(gl_FragCoord.xy * 0.75)) - 0.5) : 0.0;

            vec3 rightW = normalize(cross(vec3(0.0, 1.0, 0.001), Nw));
            vec3 upW = normalize(cross(Nw, rightW));
            vec3 rightV = normalize(cross(vec3(0.0, 1.0, 0.001), Nv));
            vec3 upV = normalize(cross(Nv, rightV));

            vec3 Np = normalize(Nv + rightV * nOff.x + upV * nOff.y + vec3(grain, -grain, grain * 0.4) * effFrost * 0.22);
            vec3 Nwp = normalize(Nw + rightW * nOff.x + upW * nOff.y + vec3(grain, -grain, grain * 0.4) * effFrost * 0.22);

            float ndv = clamp(abs(dot(Np, Vv)), 0.0, 1.0);
            float f = pow(1.0 - ndv, max(0.35, uP));
            // Physical dielectric optical glass Schlick Fresnel (F0 = 0.04)
            float schlick = 0.04 + 0.96 * pow(1.0 - ndv, max(1.0, uP * 1.6));

            // Studio HDRI primary reflection + curved back-wall refraction near grazing edge
            vec3 Rdir = reflect(-Vw, Nwp);
            vec3 Tdir = refract(-Vw, -Nwp, 0.92);
            vec3 envSharp = sampleStudio(Rdir);
            vec3 envRefract = sampleStudio(Tdir);
            float softWeight = clamp(uFr * 0.95 + patFrost * 0.28 + 0.04, 0.0, 1.0);
            vec3 envCol = envSharp;
            if (softWeight > 0.08) {
              vec3 envSoft = (
                sampleStudio(Rdir + vec3(0.055, 0.038, 0.0)) +
                sampleStudio(Rdir + vec3(-0.055, -0.038, 0.04))
              ) * 0.5;
              envCol = mix(envSharp, envSoft, softWeight);
            }
            envCol = mix(envCol, envRefract, (1.0 - ndv) * 0.28);

            // Chromatic grazing dispersion on curved glass rim (skipped near center facing camera)
            if (1.0 - ndv > 0.08) {
              float disp = (1.0 - ndv) * 0.028;
              vec3 envChromatic = vec3(
                sampleStudio(Rdir + vec3(disp, 0.0, 0.0)).r,
                envCol.g,
                sampleStudio(Rdir - vec3(disp, 0.0, 0.0)).b
              );
              envCol = mix(envCol, envChromatic, 0.62);
            }
            envCol *= (uHdri + patRefl * 0.68);

            // Directional studio key & rim glints
            float shin = mix(max(8.0, uSh * 1.15), 14.0, effFrost * 0.85);
            float s = pow(max(dot(reflect(-normalize(uL), Np), Vv), 0.0), shin) * (uSp + patRefl * 0.45);
            float s2 = pow(max(dot(reflect(-normalize(vec3(0.62, -0.42, 0.55)), Np), Vv), 0.0), shin * 0.55) * (uSp + patRefl * 0.35) * 0.34;

            // Internal glass volume tint & grazing depth modulated by scroll texture tint
            float h = smoothstep(-0.2, 1.0, Np.y * 0.5 - Np.x * 0.3 + 0.5);
            vec3 body = (uC * patTint) * (1.0 - 0.22 * uIn + 0.34 * uIn * h);
            body = mix(body, mix(uC, vec3(0.96), 0.42), effFrost * (0.35 + 0.32 * (1.0 - ndv)));

            // Shockwave ring centered on local sphere coordinates
            float q = (length(vLocalPos.xy - uW.xy) - uW.z * 7.0) * 3.0;
            float rg = exp(-q * q) * max(0.0, 1.0 - uW.z * 1.1) * uW.w;

            // Keep center crystal-clear optical glass while etched ribbons, hex lattice & mosaic facets shimmer
            vec3 glassTint = mix(body, uR * patTint, f);
            float envLuma = dot(envCol, vec3(0.299, 0.587, 0.114));
            float reflWeight = 0.22 + schlick * 0.98 + patRefl * 0.48;
            vec3 grooveHighlight = mix(uR, vec3(1.0), 0.45) * patTint * patGlow * (uIsDark > 0.5 ? 0.88 : 0.64);
            vec3 finalRgb =
              glassTint * (0.55 + 0.45 * f) +
              envCol * reflWeight +
              grooveHighlight +
              vec3(s * 0.78 + s2) +
              uR * rg * 0.55;

            float centerAlpha = uA * (0.045 + effFrost * 0.36);
            float reflAlpha = schlick * (0.28 + envLuma * 0.38 * uHdri) + envLuma * (0.14 + 0.22 * uA);
            float rimAlpha = f * max(0.18, uK2) * 0.88;
            float texAlpha = patGlow * (0.22 + 0.16 * (1.0 - ndv)) + patRefl * 0.22;
            float alpha = clamp(centerAlpha + reflAlpha + rimAlpha + texAlpha + (s + s2) * 0.56 + rg * 0.45, 0.0, 0.96);

            gl_FragColor = vec4(finalRgb, alpha);
          }
        `,
      });
      const glass = new THREE.Mesh(glassGeo, glassMat);
      glass.renderOrder = 2;
      sphereGroup.add(glass);

      // Particle buffers
      const P = new Float32Array(N * 3);
      const V = new Float32Array(N * 3);
      const T = new Float32Array(N * 3);
      const T2 = new Float32Array(N * 3);
      const ph = new Float32Array(N * 3);
      const col = new Float32Array(N * 3);
      const sd = new Float32Array(N);
      const tw = new Float32Array(N);
      const cl = new Uint8Array(N);
      const dl = new Float32Array(N);
      const pd = new Uint8Array(N);
      const ac = new Uint8Array(N);
      const VL = new Float32Array(N);
      const AX = new Float32Array(N * 3);
      const tg = new Uint8Array(N);
      const SCa = new Float32Array(2);
      const OFa = new Float32Array(6);

      const cs = Math.cos(0.8);
      const sn = Math.sin(0.8);
      const initR = Math.max(0.5, toNum(o.sz, 3)) * 0.92;
      // Spawn ALL initial particles inside sphere radius so none are ever outside the glass
      for (let i = 0; i < N; i++) {
        const r = Math.random();
        const c = r < 0.4 ? 0 : r < 0.7 ? 1 : r < 0.9 ? 2 : 3;
        cl[i] = c;
        tw[i] = c === 2 ? 1 : 0;
        sd[i] = Math.random();
        for (let k = 0; k < 3; k++) ph[i * 3 + k] = Math.random() * 6.283;
        const rr = (0.18 + Math.pow(Math.random(), 0.75) * 0.74) * initR;
        const a = Math.random() * 6.283 + rr * 0.6;
        const w = 0.5477;
        const x = rr * Math.cos(a);
        const y = (Math.random() - 0.5) * rr * 0.28;
        const z = rr * Math.sin(a);
        const vx = -w * z;
        const vz = w * x;
        P.set([x, y * cs - z * sn, y * sn + z * cs], i * 3);
        V.set([vx, -vz * sn, vz * cs], i * 3);
        ac[i] = 2; // immediately trapped inside sphere
      }

      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage));
      g.setAttribute("col", new THREE.BufferAttribute(col, 3));
      g.setAttribute("sd", new THREE.BufferAttribute(sd, 1));
      g.setAttribute("tw", new THREE.BufferAttribute(tw, 1));
      g.setAttribute("vl", new THREE.BufferAttribute(VL, 1).setUsage(THREE.DynamicDrawUsage));

      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: U,
        vertexShader: `
          attribute vec3 col;
          attribute float sd, tw, vl;
          uniform float uS, uK, uT, uGl, uFl, uDf, uF;
          varying vec3 c;
          varying float a, b, gg;
          void main() {
            float f = min(vl * uFl * 0.3, 1.5);
            a = (tw > 0.5 ? 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uT * (1.5 + sd * 4.0) + sd * 60.0), 2.0) : 1.0) * (1.0 + f * 0.4);
            c = mix(col, vec3(1.0), min(f, 1.0) * 0.6);
            vec4 m = modelViewMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * m;
            b = uDf * abs(-m.z - uF) * 0.45;
            gg = tw * uGl;
            gl_PointSize = uS * uK * (0.75 + sd * sd * 1.6) * (1.0 + f * 1.1) * (1.0 + gg * 3.5) * (1.0 + b * 1.6) * 14.0 / -m.z;
          }
        `,
        fragmentShader: `
          varying vec3 c;
          varying float a, b, gg;
          void main() {
            vec2 p = abs(gl_PointCoord - 0.5);
            float d = max(p.x, p.y), r = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            float sq = 1.0 - smoothstep(0.36, 0.5, d);
            float so = exp(-r * r * 16.0) * (1.0 - smoothstep(0.42, 0.5, r));
            gl_FragColor = vec4(c, a * mix(sq, so, clamp(gg + b, 0.0, 1.0)) * 0.96 / (1.0 + b * 1.2));
          }
        `,
      });
      const pts = new THREE.Points(g, mat);
      pts.frustumCulled = false;
      pts.renderOrder = 1;

      // Instanced 3D low-poly ball particles (6 or 12 shared vertices per ball, lit per vertex)
      const ib = (a: Float32Array, n: number) => new THREE.InstancedBufferAttribute(a, n);
      const iaO = ib(P, 3).setUsage(THREE.DynamicDrawUsage);
      const iaV = ib(VL, 1).setUsage(THREE.DynamicDrawUsage);
      const iaC = ib(col, 3);
      const iaS = ib(sd, 1);
      const iaT = ib(tw, 1);

      const mkLowPoly = (v: number[][], f: number[][]) => {
        const b = new THREE.BufferGeometry();
        const a = new Float32Array(v.length * 3);
        v.forEach((p, idx) => {
          const l = Math.hypot(p[0], p[1], p[2]);
          a.set([p[0] / l, p[1] / l, p[2] / l], idx * 3);
        });
        b.setAttribute("position", new THREE.BufferAttribute(a, 3));
        b.setIndex(f.flat());
        const ig = new THREE.InstancedBufferGeometry();
        ig.index = b.index;
        ig.setAttribute("position", b.attributes.position);
        ig.setAttribute("off", iaO);
        ig.setAttribute("col", iaC);
        ig.setAttribute("sd", iaS);
        ig.setAttribute("tw", iaT);
        ig.setAttribute("vl", iaV);
        ig.instanceCount = N;
        return ig;
      };

      const phi = (1 + Math.sqrt(5)) / 2;
      const gI = mkLowPoly(
        [
          [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
          [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
          [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
        ],
        [
          [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
          [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
          [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
          [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
        ]
      );
      const gO = mkLowPoly(
        [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]],
        [
          [0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4],
          [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5],
        ]
      );

      const bmMat = new THREE.ShaderMaterial({
        uniforms: U,
        side: THREE.DoubleSide,
        vertexShader: `
          attribute vec3 off, col;
          attribute float sd, tw, vl;
          uniform float uS, uT, uFl, uPx;
          varying vec3 c;
          void main() {
            float f = min(vl * uFl * 0.3, 1.5);
            vec4 m = modelViewMatrix * vec4(off, 1.0);
            float r = max(uS * 0.0136 * (0.7 + sd * sd * 1.6) * (1.0 + f * 1.1), 0.75 * uPx * (-m.z));
            float lam = 0.5 + 0.5 * dot(position, normalize(vec3(-0.4, 0.6, 0.7)));
            float pu = tw > 0.5 ? 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uT * (1.5 + sd * 4.0) + sd * 60.0), 2.0) : 1.0;
            c = mix(col, vec3(1.0), min(f, 1.0) * 0.6) * (0.52 + 0.72 * lam) * pu;
            m.xyz += position * r;
            gl_Position = projectionMatrix * m;
          }
        `,
        fragmentShader: `
          varying vec3 c;
          void main() {
            gl_FragColor = vec4(c, 1.0);
          }
        `,
      });
      const bm = new THREE.Mesh(gI, bmMat);
      bm.frustumCulled = false;
      bm.renderOrder = 1;

      // Both particle representations share innerGroup rotation + sphereGroup (spx, spy, spz)
      innerGroup.add(pts, bm);

      // Halo sparkles outside sphere rim
      const M = isSoftwareGl ? 900 : isCoarse ? 1350 : 2100;
      const H = new Float32Array(M * 3);
      const hs = new Float32Array(M);
      const tf: [number, number][] = [];
      for (let t = 0; t < 70; t++) tf.push([Math.random() * 6.283, 0.1 + Math.random() * 0.22]);
      const gs = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
      for (let i = 0; i < M; i++) {
        let a: number;
        let h: number;
        if (i < M * 0.85) {
          const f = tf[i % 70];
          const t = Math.pow(Math.random(), 1.7);
          a = f[0] + gs() * (0.015 + 0.1 * t);
          h = 0.04 + t * f[1];
        } else {
          a = Math.random() * 6.283;
          h = 0.04 + Math.pow(Math.random(), 2) * 0.38;
        }
        const r = R * (1 + h);
        H[i * 3] = r * Math.cos(a);
        H[i * 3 + 1] = r * Math.sin(a);
        H[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
        hs[i] = Math.random();
      }
      const hg = new THREE.BufferGeometry();
      hg.setAttribute("position", new THREE.BufferAttribute(H, 3));
      hg.setAttribute("sd", new THREE.BufferAttribute(hs, 1));
      const hm = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uK: U.uK, uT: U.uT, uE: { value: 0 }, uM: { value: new THREE.Vector3() } },
        vertexShader: `
          attribute float sd;
          uniform float uT, uK, uE;
          uniform vec3 uM;
          varying float a;
          void main() {
            vec3 p = position;
            float w = sd * 50.0;
            p += normalize(p) * sin(uT * 0.7 + w) * 0.06 + vec3(sin(uT * 0.9 + w * 1.3), cos(uT * 0.8 + w * 0.7), sin(uT * 0.6 + w)) * 0.05;
            vec2 q = p.xy - uM.xy;
            p.xy += normalize(q + 1e-4) * smoothstep(1.4, 0.0, length(q)) * uE * 1.2;
            a = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(uT * (2.0 + sd * 5.0) + sd * 90.0), 2.0);
            vec4 m = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * m;
            gl_PointSize = uK * (0.56 + sd * sd * 1.2) * 14.0 / -m.z;
          }
        `,
        fragmentShader: `
          varying float a;
          void main() {
            vec2 p = abs(gl_PointCoord - 0.5);
            float d = max(p.x, p.y);
            if (d > 0.5) discard;
            gl_FragColor = vec4(1.0, 1.0, 1.0, a * 0.9 * (1.0 - smoothstep(0.36, 0.5, d)));
          }
        `,
      });
      const halo = new THREE.Points(hg, hm);
      halo.frustumCulled = false;
      sphereGroup.add(halo);

      // Luminous outer constellation network that gently weaves outer points together at the logo stage
      const outerCount = isSoftwareGl ? 72 : isCoarse ? 92 : 120;
      const outerPts: THREE.Vector3[] = [];
      const outerOrders = new Float32Array(outerCount);
      const outerSeeds = new Float32Array(outerCount);
      for (let i = 0; i < outerCount; i++) {
        const yUnit = 1 - (2 * (i + 0.5)) / outerCount;
        const rSlice = Math.sqrt(Math.max(0, 1 - yUnit * yUnit));
        const theta = i * 2.39996323;
        const jitterRad = R * (0.88 + 0.095 * ((Math.sin(i * 17.13) * 0.5 + 0.5)));
        outerPts.push(
          new THREE.Vector3(
            Math.cos(theta) * rSlice * jitterRad,
            yUnit * jitterRad,
            Math.sin(theta) * rSlice * jitterRad,
          ),
        );
        outerOrders[i] = 0.04 + 0.74 * (i / outerCount);
        outerSeeds[i] = (Math.sin(i * 43.7) * 0.5 + 0.5);
      }

      const segPairs: [number, number][] = [];
      const edgeSeen = new Set<string>();
      for (let i = 0; i < outerCount; i++) {
        const candidates: { idx: number; d: number }[] = [];
        for (let j = 0; j < outerCount; j++) {
          if (i === j) continue;
          const d = outerPts[i].distanceTo(outerPts[j]);
          if (d >= R * 0.24 && d <= R * 0.82) {
            candidates.push({ idx: j, d });
          }
        }
        candidates.sort((a, b) => a.d - b.d);
        const take = Math.min(3, candidates.length);
        for (let k = 0; k < take; k++) {
          const j = candidates[k].idx;
          const a = Math.min(i, j);
          const b = Math.max(i, j);
          const key = `${a}_${b}`;
          if (!edgeSeen.has(key)) {
            edgeSeen.add(key);
            segPairs.push([i, j]);
          }
        }
      }

      const segPos = new Float32Array(segPairs.length * 6);
      const segSeed = new Float32Array(segPairs.length * 2);
      const segOrder = new Float32Array(segPairs.length * 2);
      const segT = new Float32Array(segPairs.length * 2);
      segPairs.forEach(([ia, ib], sIdx) => {
        const va = outerPts[ia];
        const vb = outerPts[ib];
        const oBase = Math.min(0.82, ((ia + ib) / (2 * outerCount)) * 0.72 + ((sIdx % 7) * 0.018));
        segPos.set([va.x, va.y, va.z, vb.x, vb.y, vb.z], sIdx * 6);
        segSeed[sIdx * 2] = outerSeeds[ia];
        segSeed[sIdx * 2 + 1] = outerSeeds[ib];
        segOrder[sIdx * 2] = oBase;
        segOrder[sIdx * 2 + 1] = oBase;
        segT[sIdx * 2] = 0;
        segT[sIdx * 2 + 1] = 1;
      });

      const logoLinesGeo = new THREE.BufferGeometry();
      logoLinesGeo.setAttribute("position", new THREE.BufferAttribute(segPos, 3));
      logoLinesGeo.setAttribute("aSeed", new THREE.BufferAttribute(segSeed, 1));
      logoLinesGeo.setAttribute("aOrder", new THREE.BufferAttribute(segOrder, 1));
      logoLinesGeo.setAttribute("aEdgeT", new THREE.BufferAttribute(segT, 1));

      const logoLinesMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uT: U.uT,
          uAlpha: { value: 0 },
          uAccent: { value: new THREE.Color(String(o.ac || "#6946e6")) },
          uIsDark: { value: 0 },
          uMl: { value: new THREE.Vector3() },
          uMe: { value: 0 },
        },
        vertexShader: `
          attribute float aSeed, aOrder, aEdgeT;
          uniform float uT, uMe;
          uniform vec3 uMl;
          varying float vOrder, vEdgeT, vDepthFade;
          void main() {
            vec3 p = position;
            p += normalize(p) * sin(uT * 0.85 + aSeed * 18.0) * 0.042;
            vec2 q = p.xy - uMl.xy;
            p.xy += normalize(q + 1e-4) * smoothstep(1.6, 0.0, length(q)) * uMe * 0.24;
            vOrder = aOrder;
            vEdgeT = aEdgeT;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            vDepthFade = clamp(smoothstep(-16.0, -3.5, mv.z), 0.38, 1.0);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform float uT, uAlpha, uIsDark;
          uniform vec3 uAccent;
          varying float vOrder, vEdgeT, vDepthFade;
          void main() {
            if (uAlpha <= 0.004) discard;
            float stage = smoothstep(vOrder, vOrder + 0.22, uAlpha * 1.04);
            float trace = 1.0 - smoothstep(max(0.0, stage - 0.16), stage + 0.02, vEdgeT);
            float pulse = 0.72 + 0.28 * sin(vEdgeT * 6.2831 - uT * 2.1 + vOrder * 14.0);
            float endBoost = 1.0 - 0.28 * sin(vEdgeT * 3.14159);
            vec3 glowCore = mix(uAccent * 1.15 + 0.32, vec3(1.0), 0.72 * pulse);
            if (uIsDark < 0.5) {
              glowCore = mix(uAccent * 0.92 + 0.24, vec3(1.0), 0.62 * pulse);
            }
            float a = stage * trace * endBoost * vDepthFade * (0.58 + 0.34 * pulse) * min(1.0, uAlpha * 1.25);
            if (a <= 0.005) discard;
            gl_FragColor = vec4(glowCore, a);
          }
        `,
      });

      const logoLines = new THREE.LineSegments(logoLinesGeo, logoLinesMat);
      logoLines.frustumCulled = false;
      logoLines.renderOrder = 3;
      logoLines.visible = false;
      constellationGroup.add(logoLines);

      const nodePos = new Float32Array(outerCount * 3);
      outerPts.forEach((pt, idx) => {
        nodePos.set([pt.x, pt.y, pt.z], idx * 3);
      });
      const logoNodesGeo = new THREE.BufferGeometry();
      logoNodesGeo.setAttribute("position", new THREE.BufferAttribute(nodePos, 3));
      logoNodesGeo.setAttribute("aSeed", new THREE.BufferAttribute(outerSeeds, 1));
      logoNodesGeo.setAttribute("aOrder", new THREE.BufferAttribute(outerOrders, 1));

      const logoNodesMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uT: U.uT,
          uK: U.uK,
          uAlpha: { value: 0 },
          uAccent: { value: new THREE.Color(String(o.ac || "#6946e6")) },
          uMl: { value: new THREE.Vector3() },
          uMe: { value: 0 },
        },
        vertexShader: `
          attribute float aSeed, aOrder;
          uniform float uT, uK, uAlpha, uMe;
          uniform vec3 uMl;
          varying float vVis, vPulse;
          void main() {
            vec3 p = position;
            p += normalize(p) * sin(uT * 0.85 + aSeed * 18.0) * 0.042;
            vec2 q = p.xy - uMl.xy;
            p.xy += normalize(q + 1e-4) * smoothstep(1.6, 0.0, length(q)) * uMe * 0.24;
            vVis = smoothstep(aOrder * 0.72, aOrder * 0.72 + 0.18, uAlpha);
            vPulse = 0.65 + 0.35 * sin(uT * (2.2 + aSeed * 2.4) + aSeed * 31.0);
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = uK * (1.25 + aSeed * 0.9) * (0.6 + 0.4 * vVis) * 26.0 / max(1.0, -mv.z);
          }
        `,
        fragmentShader: `
          uniform float uAlpha;
          uniform vec3 uAccent;
          varying float vVis, vPulse;
          void main() {
            if (uAlpha <= 0.004 || vVis <= 0.005) discard;
            float r = length(gl_PointCoord - 0.5);
            if (r > 0.5) discard;
            float glow = exp(-r * r * 14.0) * (1.0 - smoothstep(0.36, 0.5, r));
            vec3 col = mix(uAccent + 0.3, vec3(1.0), 0.75 * vPulse);
            gl_FragColor = vec4(col, glow * vVis * vPulse * min(1.0, uAlpha * 1.2));
          }
        `,
      });

      const logoNodes = new THREE.Points(logoNodesGeo, logoNodesMat);
      logoNodes.frustumCulled = false;
      logoNodes.renderOrder = 3;
      logoNodes.visible = false;
      constellationGroup.add(logoNodes);

      let colDirtyPts = true;
      let colDirtyBm = true;
      const _tmpAccent = new THREE.Color();

      const paint = () => {
        const gv = [0.08, 0.28, 1, 0.52];
        const k = glass.material.uniforms;
        const sat = toNum(o.sat, 1);
        _tmpAccent.set(String(o.ac || "#3d6eff"));
        for (let i = 0; i < N; i++) {
          const v = gv[cl[i]];
          const q = cl[i] === 2 ? 0 : sat;
          const t = 0.35 + 0.65 * v;
          const j = i * 3;
          col[j] = v * (1 - q) + q * _tmpAccent.r * t;
          col[j + 1] = v * (1 - q) + q * _tmpAccent.g * t;
          col[j + 2] = v * (1 - q) + q * _tmpAccent.b * t;
        }
        colDirtyPts = true;
        colDirtyBm = true;
        if (pts.visible) {
          g.attributes.col.needsUpdate = true;
          colDirtyPts = false;
        } else {
          iaC.needsUpdate = true;
          colDirtyBm = false;
        }

        const ga = toNum(o.ga, 1);
        if (toBoolNum(o.gcm)) {
          k.uC.value.set(String(o.gc1 || "#d9dde3"));
          k.uR.value.set(String(o.gc2 || "#ffffff"));
        } else {
          k.uC.value.setScalar(0.66);
          k.uR.value.setScalar(0.98);
        }
        k.uA.value = ga <= 0.005 ? 0 : 0.28 * (0.35 + ga * 1.3);
        k.uP.value = toNum(o.gp, 2.2);
        k.uK2.value = toNum(o.gk, 0.6);
        k.uSp.value = toNum(o.gsp, 1);
        k.uSh.value = toNum(o.gsh, 48);
        k.uIn.value = toNum(o.gin, 1);
        k.uFr.value = toNum(o.gfr, 0);
        k.uHdri.value = toNum(o.ghd, 1.15);
        k.uHdriRot.value = THREE.MathUtils.degToRad(toNum(o.ghr, 25));
      };

      const setAxes = () => {
        const m = toNum(o.rm, 1);
        for (let i = 0; i < N; i++) {
          let x = 0;
          let y = 0;
          let z = 0;
          if (m === 1) z = 1;
          else if (m === 2) {
            y = cs;
            z = sn;
          } else if (m === 3) {
            z = 1 - (2 * (i + 0.5)) / N;
            const r = Math.sqrt(1 - z * z);
            const t = i * 2.399963;
            x = r * Math.cos(t);
            y = r * Math.sin(t);
          }
          AX[i * 3] = x;
          AX[i * 3 + 1] = y;
          AX[i * 3 + 2] = z;
        }
      };

      paint();
      setAxes();

      // Shared offscreen canvas for fast text rasterization without DOM allocations per chapter
      let sharedTextCanvas: HTMLCanvasElement | null = null;
      const tText = (s: string, d: number) => {
        const W = 1120;
        const H = 336;
        if (!sharedTextCanvas) {
          sharedTextCanvas = document.createElement("canvas");
          sharedTextCanvas.width = W;
          sharedTextCanvas.height = H;
        }
        const x = sharedTextCanvas.getContext("2d", { willReadFrequently: true });
        if (!x) return new Float32Array(N * 3);
        x.clearRect(0, 0, W, H);
        const F = '800 240px Tahoma,"Segoe UI",system-ui,sans-serif';
        x.font = F;
        const fs = 240 * Math.min(1, (W - 72) / Math.max(1, x.measureText(s).width));
        x.font = F.replace("240", fs.toFixed(0));
        x.fillStyle = "#000000";
        x.textAlign = "center";
        x.textBaseline = "middle";
        x.fillText(s, W / 2, H / 2);
        const D = x.getImageData(0, 0, W, H).data;
        const a: number[] = [];
        let x0 = W;
        let x1 = 0;
        let y0 = H;
        let y1 = 0;
        for (let p = 0; p < W * H; p++) {
          if (D[p * 4 + 3] > 128) {
            a.push(p);
            const px = p % W;
            const py = (p / W) | 0;
            if (px < x0) x0 = px;
            if (px > x1) x1 = px;
            if (py < y0) y0 = py;
            if (py > y1) y1 = py;
          }
        }
        if (!a.length) {
          a.push(0);
          x1 = 1;
          y1 = 1;
        }
        const u = Math.min((R * 1.48) / (x1 - x0 + 1), (R * 0.78) / (y1 - y0 + 1));
        const cx = (x0 + x1) / 2;
        const cy = (y0 + y1) / 2;
        const r = new Float32Array(N * 3);
        for (let i = 0; i < N; i++) {
          const p = a[(Math.random() * a.length) | 0];
          r[i * 3] = (p % W - cx + Math.random() - 0.5) * u;
          r[i * 3 + 1] = -(((p / W) | 0) - cy + Math.random() - 0.5) * u;
          r[i * 3 + 2] =
            Math.random() < 0.55
              ? Math.random() < 0.5
                ? -d / 2
                : d / 2
              : (Math.random() - 0.5) * d;
        }
        return r;
      };

      const mkModel = (obj: THREE.Object3D): CompiledModel => {
        obj.updateMatrixWorld(true);
        const a: number[] = [];
        const v = new THREE.Vector3();
        obj.traverse((m) => {
          const mesh = m as THREE.Mesh;
          if (!mesh.isMesh || !mesh.geometry?.attributes?.position) return;
          const p = mesh.geometry.attributes.position;
          const ix = mesh.geometry.index;
          const n = ix ? ix.count : p.count;
          for (let i = 0; i < n; i++) {
            v.fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(mesh.matrixWorld);
            a.push(v.x, v.y, v.z);
          }
        });
        if (!a.length) {
          const fallbackGeo = new THREE.TorusKnotGeometry(1, 0.32, 220, 24);
          const out = mkModel(new THREE.Mesh(fallbackGeo));
          fallbackGeo.dispose();
          return out;
        }
        const t = new Float32Array(a);
        const mn = [1e9, 1e9, 1e9];
        const mx = [-1e9, -1e9, -1e9];
        for (let i = 0; i < t.length; i++) {
          const k = i % 3;
          mn[k] = Math.min(mn[k], t[i]);
          mx[k] = Math.max(mx[k], t[i]);
        }
        const c = mn.map((q, k) => (q + mx[k]) / 2);
        let rad = 1e-6;
        for (let i = 0; i < t.length; i += 3) {
          rad = Math.max(rad, Math.hypot(t[i] - c[0], t[i + 1] - c[1], t[i + 2] - c[2]));
        }
        const s = (R * 0.62) / rad;
        for (let i = 0; i < t.length; i++) t[i] = (t[i] - c[i % 3]) * s;
        const ntCount = Math.floor(t.length / 9);
        const cum = new Float64Array(ntCount);
        let sum = 0;
        for (let i = 0; i < ntCount; i++) {
          const b = i * 9;
          const ux = t[b + 3] - t[b];
          const uy = t[b + 4] - t[b + 1];
          const uz = t[b + 5] - t[b + 2];
          const wx = t[b + 6] - t[b];
          const wy = t[b + 7] - t[b + 1];
          const wz = t[b + 8] - t[b + 2];
          sum += Math.hypot(
            uy * wz - uz * wy,
            uz * wx - ux * wz,
            ux * wy - uy * wx
          );
          cum[i] = sum;
        }
        return { t, cum, sum, nt: ntCount };
      };

      const tModel = (m: CompiledModel) => {
        const r = new Float32Array(N * 3);
        for (let i = 0; i < N; i++) {
          const u = Math.random() * m.sum;
          let lo = 0;
          let hi = m.nt - 1;
          while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (m.cum[mid] < u) lo = mid + 1;
            else hi = mid;
          }
          let a = Math.random();
          let b = Math.random();
          if (a + b > 1) {
            a = 1 - a;
            b = 1 - b;
          }
          const q = lo * 9;
          const t = m.t;
          for (let k = 0; k < 3; k++) {
            r[i * 3 + k] =
              t[q + k] +
              (t[q + 3 + k] - t[q + k]) * a +
              (t[q + 6 + k] - t[q + k]) * b +
              (Math.random() - 0.5) * 0.03;
          }
        }
        return r;
      };

      const defaultKnotGeo = new THREE.TorusKnotGeometry(1, 0.32, 220, 24);
      const defaultMd = mkModel(new THREE.Mesh(defaultKnotGeo));
      defaultKnotGeo.dispose();

      let md: CompiledModel = defaultMd;
      let scenes: SceneItem[] = [];
      let cur = -1;
      let first = true;
      let clock = 0;
      let sw = 0;
      let spin = 0;
      let mE = 0;
      let nt = 0;
      let at = 0;
      let bst = 0;
      let logoLinesAlpha = 0;
      let standalonePattern = 0;

      const notifyActiveScene = () => {
        if (!scenes.length || cur < 0) return;
        const S = scenes[cur];
        onActiveSceneChangeRef.current?.(cur, S?.t ?? "3D Model");
      };

      const go = (i: number, f?: number) => {
        if (!scenes.length) return;
        const clamped = Math.max(0, Math.min(scenes.length - 1, i));
        if (clamped === cur && !f) return;
        cur = clamped;
        const S = scenes[cur];
        nt = S.t != null ? 0 : 1;
        const dpVal = toNum(o.dp, 0.25);
        if (!S.pts || (S.t != null && S.ptsDp !== dpVal)) {
          S.pts = S.t != null ? tText(S.t, dpVal) : tModel(S.m!);
          S.ptsDp = dpVal;
        }
        T2.set(S.pts);
        for (let k = 0; k < N; k++) {
          pd[k] = 1;
          dl[k] =
            clock +
            (first
              ? 0.02 + Math.random() * 0.35
              : Math.random() * (f ? 0.2 : scrollDrivenScenes ? 0.16 : 0.55));
        }
        sw = first ? 0.35 : f ? 0.35 : scrollDrivenScenes ? 0.85 : 2.0;
        first = false;
        notifyActiveScene();
      };

      const build = () => {
        const lines = txText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
        scenes = lines.map((t) => ({ t }));
        if (showModel && md) scenes.push({ m: md });
        if (!scenes.length) scenes.push({ t: "✦" });
        onScenesCountChangeRef.current?.(scenes.length);
        go(Math.min(Math.max(cur, 0), scenes.length - 1), 1);
      };

      const step = (d: number) => {
        const n = scenes.length;
        at = 0;
        if (n > 1) go((cur + d + n) % n);
      };

      const gltfLoader = new GLTFLoader();
      const loadModelFromUri = async (uri: string) => {
        if (!uri) {
          if (currentModelUri !== "") {
            currentModelUri = "";
            md = defaultMd;
            build();
          }
          return;
        }
        if (uri === currentModelUri) return;
        currentModelUri = uri;
        try {
          const res = await fetch(uri);
          const buf = await res.arrayBuffer();
          gltfLoader.parse(
            buf,
            "",
            (gl) => {
              md = mkModel(gl.scene);
              build();
            },
            () => {
              md = defaultMd;
              build();
            }
          );
        } catch {
          md = defaultMd;
          build();
        }
      };

      const applyExternal = (cfg: SphereSettings, isLive: boolean) => {
        if (!cfg || typeof cfg !== "object") return;
        const prevTexts = txText;
        const prevShowModel = showModel;
        const prevDp = toNum(o.dp, 0.25);
        const prevRm = toNum(o.rm, 1);

        const nextCfg: Record<string, unknown> = { ...cfg };
        if ("gx" in nextCfg && !("spx" in nextCfg)) nextCfg.spx = nextCfg.gx;
        if ("gy" in nextCfg && !("spy" in nextCfg)) nextCfg.spy = nextCfg.gy;
        if ("gz" in nextCfg && !("spz" in nextCfg)) nextCfg.spz = nextCfg.gz;
        if ("gc" in nextCfg && !("gc1" in nextCfg)) nextCfg.gc1 = nextCfg.gc;
        if ("grc" in nextCfg && !("gc2" in nextCfg)) nextCfg.gc2 = nextCfg.grc;
        if ("gfp" in nextCfg && !("gp" in nextCfg)) nextCfg.gp = nextCfg.gfp;

        for (const [k, val] of Object.entries(nextCfg)) {
          if (k === "texts" && typeof val === "string") {
            txText = val;
          } else if (k === "showModel") {
            showModel = Boolean(val);
          } else if (k === "modelDataUri" && typeof val === "string") {
            void loadModelFromUri(val);
          } else if (k in o) {
            (o as Record<string, string | number | boolean>)[k] =
              typeof (o as Record<string, unknown>)[k] === "string"
                ? String(val)
                : typeof val === "boolean"
                  ? val
                  : Number(val);
          }
        }

        U.uS.value = toNum(o.ps, 0.35) * pointScaleGain;
        paint();
        if (toNum(o.rm, 1) !== prevRm) setAxes();
        applyVisualLayers();

        if (txText !== prevTexts || showModel !== prevShowModel) {
          build();
        } else if (isLive && toNum(o.dp, 0.25) !== prevDp) {
          go(cur, 1);
        }
      };

      const scrollDrive = {
        enabled: false,
        initialized: false,
        targetSpx: toNum(o.spx, 0),
        targetSpy: toNum(o.spy, -2.45),
        targetSpz: toNum(o.spz, 0),
        targetSz: Math.max(0.5, toNum(o.sz, 5)),
        targetRotY: 0,
        targetRotX: 0,
        targetCamY: 0,
        targetOpacity: 1,
        curSpx: toNum(o.spx, 0),
        curSpy: toNum(o.spy, -2.45),
        curSpz: toNum(o.spz, 0),
        curSz: Math.max(0.5, toNum(o.sz, 5)),
        curRotY: 0,
        curRotX: 0,
        curCamY: 0,
        curOpacity: 1,
        velocitySpin: 0,
        targetBg1: "",
        targetBg2: "",
        lastBgKey: "",
        lastBgPos: "",
        lastOpacityStr: "",
        lastAccentPaintAt: 0,
        lastAccentHex: String(o.ac || "#4c8694"),
        texA: 0,
        texB: 0,
        texMix: 0,
        targetTexMix: 0,
        scrollProgress: 0,
        targetScrollProgress: 0,
      };

      const paintParticlesAccent = (hex: string) => {
        const gv = [0.08, 0.28, 1, 0.52];
        const sat = toNum(o.sat, 1);
        _tmpAccent.set(hex);
        for (let i = 0; i < N; i++) {
          const v = gv[cl[i]];
          const q = cl[i] === 2 ? 0 : sat;
          const t = 0.35 + 0.65 * v;
          const j = i * 3;
          col[j] = v * (1 - q) + q * _tmpAccent.r * t;
          col[j + 1] = v * (1 - q) + q * _tmpAccent.g * t;
          col[j + 2] = v * (1 - q) + q * _tmpAccent.b * t;
        }
        colDirtyPts = true;
        colDirtyBm = true;
        if (pts.visible) {
          g.attributes.col.needsUpdate = true;
          colDirtyPts = false;
        } else {
          iaC.needsUpdate = true;
          colDirtyBm = false;
        }
      };

      let wakeLoopFn: (() => void) | null = null;

      const setScrollPose = (pose: SphereScrollPose) => {
        scrollDrive.enabled = true;
        scrollDrive.targetSpx = pose.spx;
        scrollDrive.targetSpy = pose.spy;
        scrollDrive.targetSpz = pose.spz;
        scrollDrive.targetSz = Math.max(0.5, pose.sz);
        scrollDrive.targetRotY = pose.rotY;
        scrollDrive.targetRotX = pose.rotX;
        scrollDrive.targetCamY = pose.camY;
        scrollDrive.targetOpacity =
          pose.stageOpacity === undefined ? 1 : Math.max(0, Math.min(1, pose.stageOpacity));

        if (typeof pose.glassPatternA === "number" && typeof pose.glassPatternB === "number") {
          scrollDrive.texA = pose.glassPatternA;
          scrollDrive.texB = pose.glassPatternB;
          scrollDrive.targetTexMix = pose.glassPatternMix ?? 0;
        }
        if (typeof pose.scrollProgress === "number") {
          scrollDrive.targetScrollProgress = pose.scrollProgress;
        }

        if (!scrollDrive.initialized) {
          scrollDrive.initialized = true;
          scrollDrive.curSpx = scrollDrive.targetSpx;
          scrollDrive.curSpy = scrollDrive.targetSpy;
          scrollDrive.curSpz = scrollDrive.targetSpz;
          scrollDrive.curSz = scrollDrive.targetSz;
          scrollDrive.curRotY = scrollDrive.targetRotY;
          scrollDrive.curRotX = scrollDrive.targetRotX;
          scrollDrive.curCamY = scrollDrive.targetCamY;
          scrollDrive.curOpacity = scrollDrive.targetOpacity;
          scrollDrive.texMix = scrollDrive.targetTexMix;
          scrollDrive.scrollProgress = scrollDrive.targetScrollProgress;
        }

        if (pose.bg1Hex && pose.bg2Hex) {
          scrollDrive.targetBg1 = pose.bg1Hex;
          scrollDrive.targetBg2 = pose.bg2Hex;
        }

        if (pose.accentHex && pose.accentHex !== scrollDrive.lastAccentHex) {
          const now = performance.now();
          if (now - scrollDrive.lastAccentPaintAt > 140) {
            scrollDrive.lastAccentPaintAt = now;
            scrollDrive.lastAccentHex = pose.accentHex;
            paintParticlesAccent(pose.accentHex);
          }
        }

        const vel = pose.scrollVelocity ?? 0;
        if (Math.abs(vel) > 1) {
          scrollDrive.velocitySpin = Math.max(-1.8, Math.min(1.8, vel * 0.00075));
          sw = Math.min(1.5, sw + Math.min(0.32, Math.abs(vel) * 0.00035));
        }

        if (scenes.length > 0 && Number.isFinite(pose.sceneIndex)) {
          const wrappedIdx =
            ((Math.round(pose.sceneIndex) % scenes.length) + scenes.length) % scenes.length;
          if (wrappedIdx !== cur) {
            go(wrappedIdx);
          }
        }

        if (scrollDrive.targetOpacity > 0.004 || scrollDrive.curOpacity > 0.004) {
          wakeLoopFn?.();
        }
      };

      apiRef.current = {
        applyExternal,
        step,
        go,
        getCount: () => scenes.length,
        setScrollPose,
      };

      let cachedLeft = 0;
      let cachedTop = 0;

      const resize = () => {
        if (!rd) return;
        const rect = container.getBoundingClientRect();
        const w = Math.max(container.clientWidth || Math.round(rect.width), 1);
        const h = Math.max(container.clientHeight || Math.round(rect.height), 1);
        cachedLeft = rect.left;
        cachedTop = rect.top;
        cachedW = w;
        cachedH = h;
        const pr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
        rd.setPixelRatio(pr);
        rd.setSize(w, h, false);
        cam.aspect = w / h;
        cam.position.z =
          (R * 1.32) /
          (Math.tan(THREE.MathUtils.degToRad(17.5)) * Math.min(1, w / h));
        cam.updateProjectionMatrix();
        U.uK.value = (pr * h) / 650 * 2;
        U.uF.value = cam.position.z;
        U.uPx.value = (2 * Math.tan(THREE.MathUtils.degToRad(17.5))) / (h * pr);
        updateOrbSizes();
      };

      const ro = new ResizeObserver(resize);
      ro.observe(container);

      const LT = new THREE.Vector3();
      const _vHalo = new THREE.Vector3();
      const _vShock = new THREE.Vector3();
      const _vLineMl = new THREE.Vector3();
      const _textQuat = new THREE.Quaternion();
      const _quatOffset = new THREE.Quaternion();
      const _eulerOffset = new THREE.Euler();
      const mw = new THREE.Vector3();
      const ml = new THREE.Vector3();
      const ray = new THREE.Vector3();
      const mn = { x: 0, y: 0 };
      const lm = { s: 0, x: 0, y: 0 };
      const ob1State = {
        x: Math.max(cachedW, 1) * 0.6,
        y: Math.max(cachedH, 1) * 0.5,
        v: 0,
      };
      const ob2State = {
        x: Math.max(cachedW, 1) * 0.6,
        y: Math.max(cachedH, 1) * 0.5,
      };
      let bpx = 0;
      let bpy = 0;

      const updatePointer = (clientX: number, clientY: number) => {
        const w = cachedW;
        const h = cachedH;
        const lx = clientX - cachedLeft;
        const ly = clientY - cachedTop;
        const nx = (lx / w) * 2 - 1;
        const ny = 1 - (ly / h) * 2;
        if (lm.s) mE = Math.min(1, mE + Math.hypot(lx - lm.x, ly - lm.y) / 70);
        lm.s = 1;
        lm.x = lx;
        lm.y = ly;
        mn.x = nx;
        mn.y = ny;
        ray.set(nx, ny, 0.5).unproject(cam).sub(cam.position).normalize();
        const denom = Math.abs(ray.z) < 1e-4 ? (ray.z >= 0 ? 1e-4 : -1e-4) : ray.z;
        const spz = toNum(o.spz, 0);
        const tHit = (spz - cam.position.z) / denom;
        mw.copy(cam.position).addScaledVector(ray, tHit);
      };

      const onPointerMove = (e: PointerEvent) => {
        updatePointer(e.clientX, e.clientY);
      };
      const onPointerDown = (e: PointerEvent) => {
        updatePointer(e.clientX, e.clientY);
        if (toBoolNum(o.sk)) {
          bst = 1;
          _vShock.copy(mw);
          glass.worldToLocal(_vShock);
          glass.material.uniforms.uW.value.set(_vShock.x, _vShock.y, 0, 1);
        }
      };

      let wl = 0;
      let ty = 0;
      const onWheel = (e: WheelEvent) => {
        if (!interactiveScrollScenes) return;
        e.preventDefault();
        const t = performance.now();
        const idle = t > wl;
        wl = t + 450;
        if (idle && Math.abs(e.deltaY) > 2) step(e.deltaY > 0 ? 1 : -1);
      };
      const onTouchStart = (e: TouchEvent) => {
        ty = e.touches[0]?.clientY ?? 0;
      };
      const onTouchEnd = (e: TouchEvent) => {
        if (!interactiveScrollScenes) return;
        const dy = ty - (e.changedTouches[0]?.clientY ?? 0);
        if (Math.abs(dy) > 40) step(dy > 0 ? 1 : -1);
      };

      const onWindowPointerDown = (e: PointerEvent) => {
        const target = e.target as HTMLElement | null;
        if (
          target?.closest(
            'a, button, input, textarea, select, label, [role="button"], [data-live-inspector-ui], [data-chapter-nav]',
          )
        ) {
          return;
        }
        onPointerDown(e);
      };

      if (interactiveScrollScenes) {
        container.addEventListener("pointermove", onPointerMove, { passive: true });
        container.addEventListener("pointerdown", onPointerDown);
        container.addEventListener("wheel", onWheel, { passive: false });
        container.addEventListener("touchstart", onTouchStart, { passive: true });
        container.addEventListener("touchend", onTouchEnd, { passive: true });
      } else {
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        if (globalClickShockwave) {
          window.addEventListener("pointerdown", onWindowPointerDown, { passive: true });
        } else {
          container.addEventListener("pointerdown", onPointerDown);
        }
      }

      let disposed = false;
      let rafId = 0;
      let timerId: ReturnType<typeof setTimeout> | null = null;
      let last = 0;

      const scheduleNext = () => {
        if (disposed) return;
        const offStage =
          scrollDrive.enabled &&
          scrollDrive.curOpacity <= 0.004 &&
          scrollDrive.targetOpacity <= 0.004;
        if (document.hidden || offStage) {
          rafId = 0;
          last = 0;
          return;
        }
        if (isSoftwareGl) {
          timerId = setTimeout(() => {
            if (!disposed) rafId = requestAnimationFrame(tick);
          }, 32);
        } else {
          rafId = requestAnimationFrame(tick);
        }
      };

      const wakeLoop = () => {
        if (disposed || !rd || document.hidden) return;
        if (!rafId && !timerId) {
          last = 0;
          rafId = requestAnimationFrame(tick);
        }
      };
      wakeLoopFn = wakeLoop;

      const stepPhysics = (dt: number, uploadAttrs: boolean) => {
        clock += dt;

        if (scrollDrive.enabled) {
          scrollDrive.curSpx = THREE.MathUtils.damp(scrollDrive.curSpx, scrollDrive.targetSpx, 7.2, dt);
          scrollDrive.curSpy = THREE.MathUtils.damp(scrollDrive.curSpy, scrollDrive.targetSpy, 7.2, dt);
          scrollDrive.curSpz = THREE.MathUtils.damp(scrollDrive.curSpz, scrollDrive.targetSpz, 7.2, dt);
          scrollDrive.curSz = THREE.MathUtils.damp(scrollDrive.curSz, scrollDrive.targetSz, 7.2, dt);
          scrollDrive.curRotY = THREE.MathUtils.damp(scrollDrive.curRotY, scrollDrive.targetRotY, 6.2, dt);
          scrollDrive.curRotX = THREE.MathUtils.damp(scrollDrive.curRotX, scrollDrive.targetRotX, 6.2, dt);
          scrollDrive.curCamY = THREE.MathUtils.damp(scrollDrive.curCamY, scrollDrive.targetCamY, 6.5, dt);
          scrollDrive.curOpacity = THREE.MathUtils.damp(
            scrollDrive.curOpacity,
            scrollDrive.targetOpacity,
            9.5,
            dt,
          );
          scrollDrive.texMix = scrollDrive.targetTexMix;
          scrollDrive.scrollProgress = THREE.MathUtils.damp(
            scrollDrive.scrollProgress,
            scrollDrive.targetScrollProgress,
            7.2,
            dt,
          );
          scrollDrive.velocitySpin *= Math.exp(-3.4 * dt);
        }

        const sz = scrollDrive.enabled ? scrollDrive.curSz : Math.max(0.5, toNum(o.sz, 3));
        const spx = scrollDrive.enabled ? scrollDrive.curSpx : toNum(o.spx, 0);
        const spy = scrollDrive.enabled ? scrollDrive.curSpy : toNum(o.spy, 0);
        const spz = scrollDrive.enabled ? scrollDrive.curSpz : toNum(o.spz, 0);
        // Safe interior wall inside the glass sphere so low-poly particles never poke through the outer shell
        const Ri = sz * 0.94;
        const fitFactor = Math.min(1, Ri / 2.75);

        sphereGroup.position.set(spx, spy, spz);
        glass.scale.setScalar(sz / R);
        halo.scale.setScalar(sz / R);
        logoLines.scale.setScalar(sz / R);
        logoNodes.scale.setScalar(sz / R);
        if (scrollDrive.enabled) {
          cam.position.x = spx * 0.14;
          cam.position.y = scrollDrive.curCamY;
          cam.lookAt(spx * 0.08, spy * 0.04, 0);
        }

        const pmd = Math.round(toNum(o.pm, 2));
        pts.visible = pmd === 0;
        bm.visible = pmd !== 0;
        if (pmd !== 0) {
          const targetGeo = pmd === 1 ? gO : gI;
          if (bm.geometry !== targetGeo) bm.geometry = targetGeo;
        }

        // Update interactive background orbs, chapter backdrop gradient & parallax without layout thrashing
        if (uploadAttrs) {
          if (scrollDrive.enabled) {
            const nextKey = `${scrollDrive.targetBg1}|${scrollDrive.targetBg2}`;
            if (scrollDrive.targetBg1 && scrollDrive.targetBg2 && nextKey !== scrollDrive.lastBgKey) {
              scrollDrive.lastBgKey = nextKey;
              const ba = toNum(o.ba, 165);
              container.style.backgroundImage = `linear-gradient(${ba}deg, ${scrollDrive.targetBg1}, ${scrollDrive.targetBg2})`;
            }
            const nextOp = scrollDrive.curOpacity.toFixed(2);
            if (scrollDrive.lastOpacityStr !== nextOp) {
              scrollDrive.lastOpacityStr = nextOp;
              container.style.opacity = nextOp;
            }
          }
          const obAlpha = toNum(o.ob, 0.7);
          if (obAlpha > 0.01 && scrollDrive.curOpacity > 0.02) {
            const cw = cachedW;
            const ch = cachedH;
            const k5 = 1 - Math.exp(-4 * dt);
            const tx = lm.s ? lm.x : cw * 0.6;
            const tz = lm.s ? lm.y : ch * 0.5;
            const olg = toNum(o.olg, 2.2);
            const a1 = 1 - Math.exp(-dt * olg);
            const a2 = 1 - Math.exp(-dt * olg * 0.45);
            const px = ob1State.x;
            const py = ob1State.y;
            ob1State.x += (tx - ob1State.x) * a1;
            ob1State.y += (tz - ob1State.y) * a1;
            ob2State.x += (tx - ob2State.x) * a2;
            ob2State.y += (tz - ob2State.y) * a2;
            const vxOrb = (ob1State.x - px) / dt;
            const vyOrb = (ob1State.y - py) / dt;
            const spOrb = Math.hypot(vxOrb, vyOrb);
            const rOrb = (toNum(o.os, 24) * Math.min(cw, ch)) / 200;
            const stOrb = Math.min(0.9, spOrb / 900);
            ob1State.v += (Math.min(1, spOrb / 500) - ob1State.v) * (1 - Math.exp(-dt * 3));
            if (ob1Ref.current) {
              ob1Ref.current.style.transform = `translate3d(${(ob1State.x - rOrb).toFixed(1)}px, ${(ob1State.y - rOrb).toFixed(1)}px, 0) rotate(${Math.atan2(vyOrb, vxOrb).toFixed(3)}rad) scale(${(1 + stOrb).toFixed(3)}, ${(1 - stOrb * 0.35).toFixed(3)})`;
              ob1Ref.current.style.opacity = (obAlpha * (0.3 + 0.7 * ob1State.v)).toFixed(2);
            }
            if (ob2Ref.current) {
              ob2Ref.current.style.transform = `translate3d(${(ob2State.x - 1.7 * rOrb).toFixed(1)}px, ${(ob2State.y - 1.7 * rOrb).toFixed(1)}px, 0)`;
              ob2Ref.current.style.opacity = (obAlpha * 0.55 * (0.5 + 0.5 * ob1State.v)).toFixed(2);
            }
          }
          const bp = toNum(o.bp, 0.5);
          if (bp > 0.01) {
            const k5 = 1 - Math.exp(-4 * dt);
            bpx += (mn.x - bpx) * k5;
            bpy += (mn.y - bpy) * k5;
            const nextBgPos = `${(50 + bpx * bp * 8).toFixed(1)}% ${(50 - bpy * bp * 8).toFixed(1)}%`;
            if (scrollDrive.lastBgPos !== nextBgPos) {
              scrollDrive.lastBgPos = nextBgPos;
              container.style.backgroundPosition = nextBgPos;
            }
          }
        }

        const isM = Boolean(scenes[cur] && scenes[cur].m);
        logoLinesAlpha = THREE.MathUtils.damp(
          logoLinesAlpha,
          isM ? 1 : 0,
          isM ? 1.45 : 3.2,
          dt,
        );
        const showLogoConstellation = logoLinesAlpha > 0.004;
        logoLines.visible = showLogoConstellation;
        logoNodes.visible = showLogoConstellation;
        if (showLogoConstellation) {
          const activeAccHex = scrollDrive.lastAccentHex || String(o.ac || "#6946e6");
          logoLinesMat.uniforms.uAlpha.value = logoLinesAlpha;
          logoLinesMat.uniforms.uAccent.value.set(activeAccHex);
          logoLinesMat.uniforms.uMe.value = mE;
          logoNodesMat.uniforms.uAlpha.value = logoLinesAlpha;
          logoNodesMat.uniforms.uAccent.value.set(activeAccHex);
          logoNodesMat.uniforms.uMe.value = mE;
        }

        spin +=
          ((isM ? spin + dt * 0.25 : Math.round(spin / 6.2832) * 6.2832) - spin) *
          (isM ? 1 : 1 - Math.exp(-3 * dt));
        const k4 = 1 - Math.exp(-4 * dt);
        const scrollRotY = scrollDrive.enabled ? scrollDrive.curRotY * 0.65 + scrollDrive.velocitySpin : 0;
        const scrollRotX = scrollDrive.enabled ? scrollDrive.curRotX : 0;
        const shellTargetY = mn.x * 0.28 + spin + (scrollDrive.enabled ? scrollRotY : clock * 0.12);
        const shellTargetX = -mn.y * 0.2 + scrollRotX;
        glass.rotation.y += (shellTargetY - glass.rotation.y) * k4;
        glass.rotation.x += (shellTargetX - glass.rotation.x) * k4;
        constellationGroup.rotation.copy(glass.rotation);

        // Keep writings/logo facing the camera & parallel to the screen regardless of sphere travel/spin
        const textYawBias = isM ? Math.sin(clock * 0.55) * 0.14 + mn.x * 0.1 : mn.x * 0.06;
        const textPitchBias = isM ? -mn.y * 0.07 : -mn.y * 0.045;
        _eulerOffset.set(textPitchBias, textYawBias, 0);
        _quatOffset.setFromEuler(_eulerOffset);
        _textQuat.copy(cam.quaternion).multiply(_quatOffset);
        innerGroup.quaternion.slerp(_textQuat, 1 - Math.exp(-10 * dt));

        if (scrollDrive.enabled) {
          glass.material.uniforms.uHdriRot.value =
            THREE.MathUtils.degToRad(toNum(o.ghr, 25)) + scrollDrive.curRotY * 0.35;
        }

        sphereGroup.updateMatrixWorld();
        ml.copy(mw);
        innerGroup.worldToLocal(ml);
        _vLineMl.copy(mw);
        constellationGroup.worldToLocal(_vLineMl);
        logoLinesMat.uniforms.uMl.value.copy(_vLineMl);
        logoNodesMat.uniforms.uMl.value.copy(_vLineMl);

        U.uT.value = clock;
        hm.uniforms.uE.value = mE;
        _vHalo.copy(mw);
        halo.worldToLocal(_vHalo);
        hm.uniforms.uM.value.copy(_vHalo);

        U.uGl.value = toNum(o.gl, 0.46);
        U.uFl.value = toNum(o.fl, 0.85);
        U.uDf.value = toNum(o.df, 0);

        const gu = glass.material.uniforms;
        gu.uTime.value = clock;
        if (scrollDrive.enabled) {
          gu.uTexA.value = scrollDrive.texA;
          gu.uTexB.value = scrollDrive.texB;
          gu.uTexMix.value = scrollDrive.texMix;
          gu.uScrollPhase.value = scrollDrive.scrollProgress * 7.5 + scrollDrive.curRotY * 0.45;
        } else {
          const targetPat = cur >= 0 ? cur % 5 : 0;
          standalonePattern = THREE.MathUtils.damp(standalonePattern, targetPat, 3.2, dt);
          const patA = Math.floor(standalonePattern);
          gu.uTexA.value = patA;
          gu.uTexB.value = Math.min(4, patA + 1);
          gu.uTexMix.value = standalonePattern - patA;
          gu.uScrollPhase.value = clock * 0.22;
        }
        const wv = gu.uW.value;
        if (wv.w) {
          wv.z += dt;
          if (wv.z > 1.2) wv.w = 0;
        }
        gu.uL.value.lerp(
          LT.set(
            toBoolNum(o.ml) ? (mw.x - spx) / sz : -0.5,
            toBoolNum(o.ml) ? (mw.y - spy) / sz : 0.7,
            toBoolNum(o.ml) ? 1.1 : 0.6
          ),
          0.1
        );

        // Auto-advance only when NOT externally scroll-driven on Hero
        if (uploadAttrs && !scrollDrivenScenes && toBoolNum(o.au) && (at += dt) > toNum(o.ai, 15)) {
          at = 0;
          step(1);
        }

        const rm = toNum(o.rm, 1);
        const kk = toNum(o.rk, 4.5) * (scrollDrivenScenes ? 1.55 : 1);
        const gm = rm ? Math.max(2.6, 1.9 * Math.sqrt(kk)) : Math.max(2.2, 1.55 * Math.sqrt(kk));
        const dm = Math.exp(-gm * dt);
        const cc0 = rm ? toNum(o.sp, 1.5) * 0.36 * 2.6 * Math.sqrt(kk) : 0;
        const amp = toNum(o.al, 0) * 0.22;
        const hasAmp = amp > 1e-4;
        const a4 = amp * 0.25;
        const c055 = clock * 0.55;
        const c047 = clock * 0.47 + 1.3;
        const c050 = clock * 0.5 + 2.1;
        const sr = toNum(o.sr, 1.55);
        const ss = toNum(o.ss, 5.2);
        const r2 = sr * sr;
        const imp = ss * dt * 55;
        const sk = sw * dt * 2;
        const Q = Ri * Ri;
        const maxTargetR = Ri * 0.91;
        const maxTargetQ = maxTargetR * maxTargetR;
        const rb = sr * 2.4;
        const rb2 = rb * rb;
        const bi = bst * ss * dt * 165;
        const hasPointerForce = mE > 0.02;
        const hasBurstForce = bst > 0.02;

        sw *= Math.exp(-1.1 * dt);
        mE *= Math.exp(-3.5 * dt);
        bst *= Math.exp(-8 * dt);
        SCa[0] = toNum(o.fs, 1);
        SCa[1] = toNum(o.ms, 1);
        OFa.set([
          toNum(o.tpx, 0),
          toNum(o.tpy, 0),
          toNum(o.tpz, 0),
          toNum(o.mpx, 0),
          toNum(o.mpy, 0),
          toNum(o.mpz, 0),
        ]);

        const kkDt = kk * dt;
        const ccDt = cc0 * dt;

        for (let i = 0, j = 0; i < N; i++, j += 3) {
          if (pd[i] && clock >= dl[i]) {
            pd[i] = 0;
            tg[i] = nt;
            ac[i] = 2;
            T[j] = T2[j];
            T[j + 1] = T2[j + 1];
            T[j + 2] = T2[j + 2];
          }
          let x = P[j];
          let y = P[j + 1];
          let z = P[j + 2];
          let vx = V[j];
          let vy = V[j + 1];
          let vz = V[j + 2];

          const tq = tg[i];
          const sl = SCa[tq] * fitFactor;
          const ox = OFa[tq * 3];
          const oy = OFa[tq * 3 + 1];
          const oz = OFa[tq * 3 + 2];

          let txP = T[j] * sl + ox;
          let tyP = T[j + 1] * sl + oy;
          let tzP = T[j + 2] * sl + oz;

          if (hasAmp) {
            const e = clock * (0.6 + sd[i] * 1.2);
            txP += Math.sin(T[j + 1] * 1.9 + c055) * amp + Math.sin(e + ph[j]) * a4;
            tyP += Math.sin(T[j + 2] * 1.7 + c047) * amp + Math.sin(e * 1.3 + ph[j + 1]) * a4;
            tzP += Math.sin(T[j] * 1.5 + c050) * amp + Math.sin(e * 0.8 + ph[j + 2]) * a4;
          }

          // Keep target point strictly inside the glass sphere even with large fs/ms/tpx/mpx
          const tq2 = txP * txP + tyP * tyP + tzP * tzP;
          if (tq2 > maxTargetQ) {
            const invR = maxTargetR / Math.sqrt(tq2);
            txP *= invR;
            tyP *= invR;
            tzP *= invR;
          }

          const ex = txP - x;
          const ey = tyP - y;
          const ez = tzP - z;

          vx += ex * kkDt - z * sk;
          vy += ey * kkDt;
          vz += ez * kkDt + x * sk;

          if (cc0) {
            let ccDtLocal = ccDt;
            if (rm === 2) {
              ccDtLocal *= 0.45 + 0.55 / (1 + Math.sqrt(ex * ex + ey * ey + ez * ez) * 0.5);
            }
            const ax = AX[j];
            const ay = AX[j + 1];
            const az = AX[j + 2];
            vx += (ay * ez - az * ey) * ccDtLocal;
            vy += (az * ex - ax * ez) * ccDtLocal;
            vz += (ax * ey - ay * ex) * ccDtLocal;
          }
          if (hasPointerForce) {
            const dx = x - ml.x;
            const dy = y - ml.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < r2) {
              const d = Math.sqrt(d2) + 1e-4;
              const w = 1 - d / sr;
              const f = w * w * imp * mE * (0.5 + sd[i]);
              vx += (dx / d) * f;
              vy += (dy / d) * f;
              vz += (ph[j + 2] - 3.14) * 0.32 * f;
            }
          }
          if (hasBurstForce) {
            const dx = x - ml.x;
            const dy = y - ml.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < rb2) {
              const d = Math.sqrt(d2) + 1e-4;
              const w = 1 - d / rb;
              const f = w * w * bi * (0.5 + sd[i]);
              vx += (dx / d) * f;
              vy += (dy / d) * f;
              vz += (ph[j + 2] - 3.14) * 0.32 * f;
            }
          }
          vx *= dm;
          vy *= dm;
          vz *= dm;

          x += vx * dt;
          y += vy * dt;
          z += vz * dt;

          // Unconditional spherical confinement: zero particles ever escape outside Ri
          const q = x * x + y * y + z * z;
          if (q > Q) {
            const r = Math.sqrt(q);
            const nx = x / r;
            const ny = y / r;
            const nz = z / r;
            const vn = vx * nx + vy * ny + vz * nz;
            x = nx * Ri;
            y = ny * Ri;
            z = nz * Ri;
            if (vn > 0) {
              vx -= 1.6 * vn * nx;
              vy -= 1.6 * vn * ny;
              vz -= 1.6 * vn * nz;
            }
          }
          P[j] = x;
          P[j + 1] = y;
          P[j + 2] = z;
          V[j] = vx;
          V[j + 1] = vy;
          V[j + 2] = vz;
          VL[i] = Math.sqrt(vx * vx + vy * vy + vz * vz);
        }

        if (uploadAttrs) {
          if (pts.visible) {
            g.attributes.position.needsUpdate = true;
            g.attributes.vl.needsUpdate = true;
            if (colDirtyPts) {
              g.attributes.col.needsUpdate = true;
              colDirtyPts = false;
            }
          } else {
            iaO.needsUpdate = true;
            iaV.needsUpdate = true;
            if (colDirtyBm) {
              iaC.needsUpdate = true;
              colDirtyBm = false;
            }
          }
        }
      };

      const tick = (ts: number) => {
        if (timerId) timerId = null;
        rafId = 0;
        if (disposed || !rd) return;
        const offStage =
          scrollDrive.enabled &&
          scrollDrive.curOpacity <= 0.004 &&
          scrollDrive.targetOpacity <= 0.004;
        if (document.hidden || offStage) {
          last = 0;
          return;
        }
        const rawDt = last ? Math.max(0.001, (ts - last) / 1000) : 0.016;
        last = ts;
        if (rawDt > 0.036) {
          const subDt = Math.min(0.022, rawDt * 0.5);
          stepPhysics(subDt, false);
          stepPhysics(subDt, true);
        } else {
          stepPhysics(Math.min(0.032, rawDt), true);
        }
        rd.render(sc, cam);
        scheduleNext();
      };

      // Boot immediately without blocking on network or CPU pre-roll loop
      applyVisualLayers();
      resize();
      build();
      if (o.modelDataUri) {
        void loadModelFromUri(String(o.modelDataUri));
      }
      // Instant settled initial state around scene 0 with brief natural swirl (eliminates 320-step startup stall)
      const initRScale = (Math.max(0.5, toNum(o.sz, 3)) * 0.94);
      const initFit = Math.min(1, initRScale / 2.75);
      const fs0 = (nt === 1 ? toNum(o.ms, 1) : toNum(o.fs, 1)) * initFit;
      const opx0 = nt === 1 ? toNum(o.mpx, 0) : toNum(o.tpx, 0);
      const opy0 = nt === 1 ? toNum(o.mpy, 0) : toNum(o.tpy, 0);
      const opz0 = nt === 1 ? toNum(o.mpz, 0) : toNum(o.tpz, 0);
      for (let i = 0, j = 0; i < N; i++, j += 3) {
        pd[i] = 0;
        tg[i] = nt;
        ac[i] = 2;
        T[j] = T2[j];
        T[j + 1] = T2[j + 1];
        T[j + 2] = T2[j + 2];
        P[j] = T2[j] * fs0 + opx0 + (Math.random() - 0.5) * 0.04;
        P[j + 1] = T2[j + 1] * fs0 + opy0 + (Math.random() - 0.5) * 0.04;
        P[j + 2] = T2[j + 2] * fs0 + opz0 + (Math.random() - 0.5) * 0.04;
        V[j] = 0;
        V[j + 1] = 0;
        V[j + 2] = 0;
      }
      for (let warm = 0; warm < 14; warm++) {
        stepPhysics(0.024, warm === 13);
      }
      rd.render(sc, cam);
      rafId = requestAnimationFrame(tick);

      const onVisibilityChange = () => {
        if (!document.hidden) wakeLoop();
      };
      document.addEventListener("visibilitychange", onVisibilityChange);

      if (fetchConfig) {
        fetch("/api/tm/globe-config/", { cache: "no-store" })
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (!disposed && data?.settings && !hasLiveOverrideRef.current) {
              applyExternal(data.settings as SphereSettings, false);
              onBaseSettingsChangeRef.current?.(data.settings as SphereSettings);
            }
          })
          .catch(() => {});
      }

      const onGlobeUpdated = (ev: Event) => {
        const detail = (ev as CustomEvent<SphereSettings>).detail;
        if (!disposed && detail && typeof detail === "object") {
          hasLiveOverrideRef.current = true;
          applyExternal(detail, false);
          onBaseSettingsChangeRef.current?.(detail);
        }
      };
      window.addEventListener("neeleh-globe-updated", onGlobeUpdated);
      const darkObserver = new MutationObserver(() => {
        applyVisualLayers();
        if (scrollDrive.enabled && scrollDrive.targetBg1 && scrollDrive.targetBg2) {
          scrollDrive.lastBgKey = "";
        }
      });
      darkObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });

      return () => {
        disposed = true;
        wakeLoopFn = null;
        document.removeEventListener("visibilitychange", onVisibilityChange);
        darkObserver.disconnect();
        window.removeEventListener("neeleh-globe-updated", onGlobeUpdated);
        if (rafId) cancelAnimationFrame(rafId);
        if (timerId) clearTimeout(timerId);
        ro.disconnect();
        if (interactiveScrollScenes) {
          container.removeEventListener("pointermove", onPointerMove);
          container.removeEventListener("pointerdown", onPointerDown);
          container.removeEventListener("wheel", onWheel);
          container.removeEventListener("touchstart", onTouchStart);
          container.removeEventListener("touchend", onTouchEnd);
        } else {
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("pointerdown", onWindowPointerDown);
          container.removeEventListener("pointerdown", onPointerDown);
        }
        glassGeo.dispose();
        glassMat.dispose();
        studioHdri.dispose();
        g.dispose();
        mat.dispose();
        gI.dispose();
        gO.dispose();
        bmMat.dispose();
        hg.dispose();
        hm.dispose();
        logoLinesGeo.dispose();
        logoLinesMat.dispose();
        logoNodesGeo.dispose();
        logoNodesMat.dispose();
        rd?.dispose();
        apiRef.current = null;
      };
    }, [fetchConfig, globalClickShockwave, interactiveScrollScenes, scrollDrivenScenes]);

    // Sync live settings updates in admin preview without recreating WebGL context
    React.useEffect(() => {
      if (!settings) return;
      hasLiveOverrideRef.current = true;
      apiRef.current?.applyExternal(settings, true);
    }, [settings]);

    return (
      <div
        ref={containerRef}
        className={`relative overflow-hidden select-none [contain:layout_style_paint] ${
          heroZoomLayer ? "tm-hero-backdrop" : ""
        } ${className}`}
        style={{ background: "linear-gradient(165deg, #c6c6c6, #7a7a7a)" }}
      >
        {/* Interactive background glow orbs behind WebGL canvas */}
        <div
          ref={ob1Ref}
          className="pointer-events-none absolute left-0 top-0 z-0 rounded-full will-change-transform"
        />
        <div
          ref={ob2Ref}
          className="pointer-events-none absolute left-0 top-0 z-0 rounded-full will-change-transform"
        />
        <div className={heroZoomLayer ? "tm-hero-sphere-layer" : "relative z-[1] h-full w-full"}>
          <div className={heroZoomLayer ? "tm-hero-scene__enter" : "h-full w-full"}>
            <canvas
              ref={canvasRef}
              className="relative z-[1] block h-full w-full touch-none"
            />
          </div>
        </div>
        <div
          ref={fadeRef}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2]"
        />
        <div
          ref={vigRef}
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            background: "radial-gradient(ellipse at center, transparent 45%, #000 135%)",
            opacity: 0.73,
          }}
        />
        <div
          ref={grainRef}
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            opacity: 0.08,
          }}
        />
      </div>
    );
  }
);
