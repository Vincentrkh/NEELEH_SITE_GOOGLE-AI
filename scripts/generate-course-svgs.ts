/**
 * Generates 27 unique, dual-theme animated architectural SVG covers in `/public/images/courses/<slug>.svg`.
 * Each course gets an original geometric/architectural composition tailored to its curriculum subject,
 * while courses that teach software render canonical, consistent tool logos from `software-logos.ts`.
 *
 * Run: bun scripts/generate-course-svgs.ts
 */
import fs from "node:fs";
import path from "node:path";
import {
  COURSE_SOFTWARE_MAP,
  renderCourseLogoDockSvg,
} from "../src/lib/illustration/software-logos";

const OUT_DIR = path.join(process.cwd(), "public", "images", "courses");

function wrapCourseSvg(slug: string, sceneBody: string, backdropVariant: number): string {
  const logos = COURSE_SOFTWARE_MAP[slug] ?? [];
  const logoDock = renderCourseLogoDockSvg(logos, 44, 566);

  const patterns = [
    `<pattern id="bgpat-${slug}" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.9" fill="var(--c-ink)" fill-opacity="0.16"/></pattern>`,
    `<pattern id="bgpat-${slug}" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="var(--c-ink)" stroke-opacity="0.08" stroke-width="0.9"/></pattern>`,
    `<pattern id="bgpat-${slug}" width="48" height="28" patternUnits="userSpaceOnUse"><path d="M0 14 L24 0 L48 14 L24 28 Z" fill="none" stroke="var(--c-ink)" stroke-opacity="0.07" stroke-width="0.8"/></pattern>`,
    `<pattern id="bgpat-${slug}" width="24" height="24" patternUnits="userSpaceOnUse"><line x1="0" y1="24" x2="24" y2="0" stroke="var(--c-ink)" stroke-opacity="0.07" stroke-width="0.7"/></pattern>`,
  ];
  const pat = patterns[backdropVariant % patterns.length];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 660" preserveAspectRatio="xMidYMid meet">
  <style>
    :root, svg.light {
      --c-bg1: #F6F4EF;
      --c-bg2: #ECE8DF;
      --c-panel: #FFFFFF;
      --c-panel2: #F0EDE5;
      --c-ink: #202124;
      --c-muted: #5F6368;
      --c-border: rgba(32, 33, 36, 0.2);
      --c-track: #DFDBD1;
      --c-accent: #D92B2B;
      --c-accent-text: #C81E1E;
      --c-cyan: #0284C7;
      --c-green: #059669;
      --c-amber: #D97706;
    }
    @media (prefers-color-scheme: dark) {
      svg:not(.light) {
        --c-bg1: #17191E;
        --c-bg2: #202124;
        --c-panel: #16181D;
        --c-panel2: #252830;
        --c-ink: #EAE7E0;
        --c-muted: #9AA0A6;
        --c-border: rgba(234, 231, 224, 0.22);
        --c-track: #2A2D35;
        --c-accent: #D92B2B;
        --c-accent-text: #FF8A8A;
        --c-cyan: #64D2FF;
        --c-green: #34D399;
        --c-amber: #FBBF24;
      }
    }
    svg.dark {
      --c-bg1: #17191E;
      --c-bg2: #202124;
      --c-panel: #16181D;
      --c-panel2: #252830;
      --c-ink: #EAE7E0;
      --c-muted: #9AA0A6;
      --c-border: rgba(234, 231, 224, 0.22);
      --c-track: #2A2D35;
      --c-accent: #D92B2B;
      --c-accent-text: #FF8A8A;
      --c-cyan: #64D2FF;
      --c-green: #34D399;
      --c-amber: #FBBF24;
    }
    .st-bg1 { stop-color: var(--c-bg1); }
    .st-bg2 { stop-color: var(--c-bg2); }
    @media (prefers-reduced-motion: reduce) {
      animate, animateTransform, animateMotion { display: none; }
    }
  </style>
  <defs>
    <linearGradient id="bg-${slug}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" class="st-bg1"/>
      <stop offset="100%" class="st-bg2"/>
    </linearGradient>
    ${pat}
  </defs>
  <rect width="1200" height="660" fill="url(#bg-${slug})"/>
  <rect width="1200" height="660" fill="url(#bgpat-${slug})"/>
  <g transform="translate(24, 24) scale(0.96)">
    ${sceneBody}
  </g>
  ${logoDock}
</svg>
`;
}

const SCENES: Record<string, { variant: number; body: string }> = {
  // C-01: Courtyard house + solar daylight cone + human living rhythm (no software lock-in)
  "architecture-for-life-studio": {
    variant: 0,
    body: `
    <g transform="translate(80, 56)">
      <!-- Sun azimuth arc & daylight cone -->
      <path d="M 110 155 A 210 210 0 0 1 510 155" fill="none" stroke="var(--c-amber)" stroke-width="1.6" stroke-dasharray="6 5"/>
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-18 310 280; 18 310 280; -18 310 280" dur="9s" repeatCount="indefinite"/>
        <circle cx="310" cy="70" r="14" fill="var(--c-amber)" fill-opacity="0.22" stroke="var(--c-amber)" stroke-width="2"/>
        <polygon points="310,84 220,310 400,310" fill="var(--c-amber)" fill-opacity="0.08"/>
      </g>
      <!-- Central Persian Courtyard House Section & Plan Fusion -->
      <polygon points="150,310 310,382 470,310 310,238" fill="var(--c-panel)" stroke="var(--c-ink)" stroke-width="1.8"/>
      <!-- Living wings around courtyard -->
      <polygon points="150,310 230,346 230,274 150,238" fill="var(--c-panel2)" stroke="var(--c-ink)" stroke-width="1.5"/>
      <polygon points="470,310 390,346 390,274 470,238" fill="var(--c-panel2)" stroke="var(--c-ink)" stroke-width="1.5"/>
      <polygon points="230,274 310,238 390,274 310,310" fill="var(--c-green)" fill-opacity="0.16" stroke="var(--c-green)" stroke-width="1.8"/>
      <!-- Courtyard fountain pool & breeze lines -->
      <ellipse cx="310" cy="312" rx="34" ry="16" fill="var(--c-cyan)" fill-opacity="0.24" stroke="var(--c-cyan)" stroke-width="1.5">
        <animate attributeName="rx" values="30;38;30" dur="4s" repeatCount="indefinite"/>
      </ellipse>
      <path d="M 110 285 Q 210 245 310 285 T 505 275" fill="none" stroke="var(--c-cyan)" stroke-width="2" stroke-dasharray="8 6">
        <animate attributeName="stroke-dashoffset" values="28;0" dur="2.6s" repeatCount="indefinite"/>
      </path>
    </g>
    <!-- Right Studio Manifesto / Spatial Matrix -->
    <g transform="translate(690, 82)">
      <rect width="435" height="392" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <rect width="435" height="46" rx="12" fill="var(--c-panel2)"/>
      <rect y="36" width="435" height="10" fill="var(--c-panel2)"/>
      <text x="24" y="29" fill="var(--c-ink)" font-family="monospace" font-size="12" font-weight="bold">STUDIO 01 · ARCHITECTURE FOR LIFE</text>
      <!-- 4 Living Circles diagram -->
      <g transform="translate(218, 210)">
        <circle r="110" fill="none" stroke="var(--c-border)" stroke-dasharray="4 4"/>
        <circle cx="-48" cy="-42" r="54" fill="var(--c-amber)" fill-opacity="0.1" stroke="var(--c-amber)" stroke-width="1.5"/>
        <circle cx="48" cy="-42" r="54" fill="var(--c-cyan)" fill-opacity="0.1" stroke="var(--c-cyan)" stroke-width="1.5"/>
        <circle cx="-48" cy="42" r="54" fill="var(--c-green)" fill-opacity="0.1" stroke="var(--c-green)" stroke-width="1.5"/>
        <circle cx="48" cy="42" r="54" fill="var(--c-accent)" fill-opacity="0.1" stroke="var(--c-accent)" stroke-width="1.5"/>
        <text x="-48" y="-44" text-anchor="middle" fill="var(--c-ink)" font-family="monospace" font-size="10" font-weight="bold">LIGHT</text>
        <text x="48" y="-44" text-anchor="middle" fill="var(--c-ink)" font-family="monospace" font-size="10" font-weight="bold">CONTEXT</text>
        <text x="-48" y="48" text-anchor="middle" fill="var(--c-ink)" font-family="monospace" font-size="10" font-weight="bold">CLIMATE</text>
        <text x="48" y="48" text-anchor="middle" fill="var(--c-ink)" font-family="monospace" font-size="10" font-weight="bold">RITUAL</text>
        <circle r="18" fill="var(--c-panel)" stroke="var(--c-ink)" stroke-width="1.6"/>
        <circle r="6" fill="var(--c-accent)">
          <animate attributeName="r" values="5;8;5" dur="2.4s" repeatCount="indefinite"/>
        </circle>
      </g>
      <text x="24" y="366" fill="var(--c-muted)" font-family="monospace" font-size="10">SITE BRIEF → MASSING → HUMAN EXPERIENCE</text>
    </g>`,
  },

  // C-02: AutoCAD Phase 2 orthographic floor plan + Dynamic door swing + crosshair + AutoCAD logo
  "autocad-phase2": {
    variant: 1,
    body: `
    <g transform="translate(52, 54)">
      <rect width="610" height="390" rx="10" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <rect width="610" height="36" rx="10" fill="var(--c-panel2)"/>
      <text x="20" y="23" fill="var(--c-ink)" font-family="monospace" font-size="11" font-weight="bold">MODELSPACE · A-PLAN-PH2.DWG [1:50]</text>
      <!-- Architectural walls plan -->
      <g stroke="var(--c-ink)" stroke-width="2.4" fill="var(--c-panel2)">
        <rect x="75" y="78" width="460" height="248" fill="none" stroke-width="3.2"/>
        <line x1="75" y1="202" x2="295" y2="202"/>
        <line x1="295" y1="78" x2="295" y2="170"/>
        <line x1="295" y1="226" x2="295" y2="326"/>
      </g>
      <!-- Dynamic Block Door Swing animated -->
      <g transform="translate(295, 170)">
        <line x1="0" y1="0" x2="54" y2="0" stroke="var(--c-accent)" stroke-width="2.5">
          <animateTransform attributeName="transform" type="rotate" values="0;90;0" dur="4.2s" repeatCount="indefinite"/>
        </line>
        <path d="M 54 0 A 54 54 0 0 1 0 54" fill="none" stroke="var(--c-accent)" stroke-width="1.3" stroke-dasharray="4 3"/>
      </g>
      <!-- CAD Crosshair sweeping -->
      <g stroke="var(--c-cyan)" stroke-width="1.1" stroke-dasharray="4 3">
        <animateTransform attributeName="transform" type="translate" values="0,0; 85,-26; 0,0" dur="6s" repeatCount="indefinite"/>
        <line x1="210" y1="54" x2="210" y2="354"/>
        <line x1="48" y1="184" x2="560" y2="184"/>
        <rect x="201" y="175" width="18" height="18" fill="none" stroke="var(--c-accent)" stroke-width="1.8" stroke-dasharray="none"/>
      </g>
      <!-- Dimension lines -->
      <g stroke="var(--c-muted)" stroke-width="1" font-family="monospace" font-size="10" fill="var(--c-muted)">
        <line x1="75" y1="354" x2="535" y2="354"/>
        <text x="275" y="348">9200 mm</text>
      </g>
    </g>
    <!-- Right Layer & Sheet Set Stack -->
    <g transform="translate(705, 76)">
      <rect width="445" height="390" rx="10" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <rect width="445" height="42" rx="10" fill="var(--c-panel2)"/>
      <text x="20" y="26" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">LAYERS · XREF · SHEET SET MANAGER</text>
      <g transform="translate(22, 66)" font-family="monospace" font-size="11">
        <rect width="400" height="44" rx="6" fill="var(--c-accent)" fill-opacity="0.1" stroke="var(--c-accent)" stroke-opacity="0.4"/>
        <text x="16" y="27" fill="var(--c-accent-text)" font-weight="bold">A-WALL-INTR · 0.35mm · CTB</text>
        <rect y="56" width="400" height="44" rx="6" fill="var(--c-cyan)" fill-opacity="0.09" stroke="var(--c-cyan)" stroke-opacity="0.38"/>
        <text x="16" y="83" fill="var(--c-cyan)" font-weight="bold">A-ANNO-DIMS · ANNOTATIVE</text>
        <rect y="112" width="400" height="44" rx="6" fill="var(--c-green)" fill-opacity="0.09" stroke="var(--c-green)" stroke-opacity="0.38"/>
        <text x="16" y="139" fill="var(--c-green)" font-weight="bold">S-GRID-XREF · OVERLAY SYNC</text>
        <rect y="168" width="400" height="44" rx="6" fill="var(--c-panel2)" stroke="var(--c-border)"/>
        <text x="16" y="195" fill="var(--c-ink)">BATCH SCRIPT · PURGE + PDF</text>
      </g>
      <rect x="22" y="316" width="400" height="10" rx="5" fill="var(--c-track)"/>
      <rect x="22" y="316" width="160" height="10" rx="5" fill="var(--c-accent)">
        <animate attributeName="width" values="100;380;100" dur="3.8s" repeatCount="indefinite"/>
      </rect>
      <text x="22" y="355" fill="var(--c-muted)" font-family="monospace" font-size="10">SHEET A-101..A-408 VERIFIED</text>
    </g>`,
  },

  // C-03: Phase 2 Working Drawings — Multi-layer wall/roof parapet section assembly
  "phase2-working-drawings": {
    variant: 1,
    body: `
    <g transform="translate(65, 58)">
      <rect width="585" height="425" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="12" font-weight="bold">SECTION DETAIL · W-04 PARAPET &amp; CURTAIN SILL [1:5]</text>
      <!-- Concrete slab & parapet -->
      <path d="M 85 110 L 175 110 L 175 215 L 495 215 L 495 275 L 175 275 L 175 375 L 85 375 Z" fill="var(--c-panel2)" stroke="var(--c-ink)" stroke-width="2.2"/>
      <!-- Thermal insulation wavy layer -->
      <path d="M 190 198 C 202 184, 214 212, 226 198 C 238 184, 250 212, 262 198 C 274 184, 286 212, 298 198 C 310 184, 322 212, 334 198 C 346 184, 358 212, 370 198 C 382 184, 394 212, 406 198" fill="none" stroke="var(--c-amber)" stroke-width="3"/>
      <!-- Waterproof membrane & flashing -->
      <polyline points="175,110 175,98 85,98 85,205" fill="none" stroke="var(--c-accent)" stroke-width="3"/>
      <polyline points="175,180 480,180" fill="none" stroke="var(--c-cyan)" stroke-width="2.6"/>
      <!-- Facade cladding brackets -->
      <rect x="52" y="135" width="18" height="230" fill="var(--c-cyan)" fill-opacity="0.2" stroke="var(--c-cyan)" stroke-width="1.8"/>
      <line x1="70" y1="185" x2="85" y2="185" stroke="var(--c-accent)" stroke-width="3"/>
      <line x1="70" y1="315" x2="85" y2="315" stroke="var(--c-accent)" stroke-width="3"/>
      <!-- Animated leader callouts -->
      <g stroke="var(--c-accent)" stroke-width="1.4" fill="var(--c-accent-text)" font-family="monospace" font-size="10.5">
        <circle cx="175" cy="98" r="5" fill="var(--c-accent)"><animate attributeName="r" values="4;7;4" dur="2.2s" repeatCount="indefinite"/></circle>
        <line x1="175" y1="98" x2="290" y2="72"/>
        <text x="298" y="76">GALV. COPING + DRIP EDGE</text>
        <circle cx="300" cy="198" r="5" fill="var(--c-amber)"/>
        <line x1="300" y1="198" x2="360" y2="132"/>
        <text x="366" y="136">XPS INSULATION 80mm</text>
        <circle cx="175" cy="245" r="5" fill="var(--c-cyan)"/>
        <line x1="175" y1="245" x2="280" y2="342"/>
        <text x="288" y="346">RC SLAB 200mm + SCREED</text>
      </g>
    </g>
    <!-- Right Execution QA Matrix -->
    <g transform="translate(690, 80)">
      <rect width="445" height="385" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="12" font-weight="bold">PHASE-2 EXECUTION QA CHECKLIST</text>
      <g transform="translate(24, 62)" font-family="monospace" font-size="11">
        <rect width="396" height="54" rx="8" fill="var(--c-green)" fill-opacity="0.1" stroke="var(--c-green)" stroke-opacity="0.4"/>
        <text x="16" y="24" fill="var(--c-green)" font-weight="bold">[OK] WATERPROOFING + VAPOR SEAL</text>
        <text x="16" y="42" fill="var(--c-muted)" font-size="9.5">Parapet flashing &amp; wet-zone overlap 15cm</text>
        <rect y="68" width="396" height="54" rx="8" fill="var(--c-cyan)" fill-opacity="0.1" stroke="var(--c-cyan)" stroke-opacity="0.4"/>
        <text x="16" y="92" fill="var(--c-cyan)" font-weight="bold">[OK] ARCH / STRUCT / MEP SHAFTS</text>
        <text x="16" y="110" fill="var(--c-muted)" font-size="9.5">Suspended ceiling clearance 450mm verified</text>
        <rect y="136" width="396" height="54" rx="8" fill="var(--c-amber)" fill-opacity="0.1" stroke="var(--c-amber)" stroke-opacity="0.4"/>
        <text x="16" y="160" fill="var(--c-amber)" font-weight="bold">[OK] STAIR RISER / TREAD &amp; HANDRAIL</text>
        <text x="16" y="178" fill="var(--c-muted)" font-size="9.5">175/295mm · Code fire egress compliance</text>
        <rect y="204" width="396" height="54" rx="8" fill="var(--c-panel2)" stroke="var(--c-border)"/>
        <text x="16" y="228" fill="var(--c-ink)" font-weight="bold">SCHEDULES · DOORS · FINISHES</text>
        <text x="16" y="246" fill="var(--c-muted)" font-size="9.5">Site tender archive ready for issue</text>
      </g>
    </g>`,
  },

  // C-04: Revit Architecture — Multi-level BIM model + MEP + Schedules
  "revit-bim": {
    variant: 0,
    body: `
    <g transform="translate(36, 18)">
      <g stroke="var(--c-ink)" stroke-opacity="0.32" stroke-width="1" stroke-dasharray="5 4" font-family="monospace" font-size="10" fill="var(--c-muted)">
        <line x1="60" y1="128" x2="540" y2="128"/><text x="64" y="121">LEVEL 03 · +9.60</text>
        <line x1="60" y1="242" x2="540" y2="242"/><text x="64" y="235">LEVEL 02 · +6.40</text>
        <line x1="60" y1="358" x2="540" y2="358"/><text x="64" y="351">LEVEL 01 · +0.00</text>
      </g>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,0; 0,-5; 0,0" dur="5.2s" repeatCount="indefinite"/>
        <polygon points="180,358 330,420 480,358 330,296" fill="var(--c-panel2)" stroke="var(--c-ink)" stroke-width="1.5"/>
        <g stroke="var(--c-cyan)" stroke-width="2.4">
          <line x1="215" y1="344" x2="215" y2="152"/>
          <line x1="330" y1="392" x2="330" y2="200"/>
          <line x1="445" y1="344" x2="445" y2="152"/>
          <line x1="330" y1="310" x2="330" y2="118"/>
        </g>
        <polygon points="330,276 445,228 445,326 330,374" fill="var(--c-accent)" fill-opacity="0.2" stroke="var(--c-accent)" stroke-width="2">
          <animate attributeName="fill-opacity" values="0.1;0.32;0.1" dur="2.8s" repeatCount="indefinite"/>
        </polygon>
        <polygon points="180,242 330,304 480,242 330,180" fill="var(--c-panel)" fill-opacity="0.9" stroke="var(--c-ink)" stroke-width="1.5"/>
        <path d="M 225 224 L 330 268 L 435 224" fill="none" stroke="var(--c-green)" stroke-width="3" stroke-dasharray="10 6">
          <animate attributeName="stroke-dashoffset" values="32;0" dur="2.1s" repeatCount="indefinite"/>
        </path>
        <polygon points="200,136 330,190 460,136 330,82" fill="var(--c-accent)" fill-opacity="0.12" stroke="var(--c-ink)" stroke-width="1.7"/>
      </g>
    </g>
    <g transform="translate(658, 76)">
      <rect width="456" height="368" rx="8" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.4"/>
      <rect width="456" height="44" rx="8" fill="var(--c-panel2)"/>
      <text x="24" y="27" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">REVIT BIM · PARAMETRIC SCHEDULES</text>
      <g transform="translate(18, 76)" font-family="monospace" font-size="11.5">
        <rect width="420" height="54" rx="5" fill="var(--c-accent)" fill-opacity="0.1" stroke="var(--c-accent)" stroke-opacity="0.45"/>
        <text x="14" y="32" fill="var(--c-accent-text)" font-weight="bold">CurtainWall_Louver · LOD 350 · 248 m²</text>
        <rect y="70" width="420" height="54" rx="5" fill="var(--c-cyan)" fill-opacity="0.08" stroke="var(--c-cyan)" stroke-opacity="0.38"/>
        <text x="14" y="102" fill="var(--c-cyan)" font-weight="bold">RC_Column_450x450 · ALL · 36 pcs</text>
        <rect y="140" width="420" height="54" rx="5" fill="var(--c-green)" fill-opacity="0.08" stroke="var(--c-green)" stroke-opacity="0.38"/>
        <text x="14" y="172" fill="var(--c-green)" font-weight="bold">Workset_MEP_Coord · 0 CLASH</text>
      </g>
      <text x="22" y="328" fill="var(--c-muted)" font-family="monospace" font-size="10">WORKSHARING · FAMILIES · IFC 4.3</text>
    </g>`,
  },

  // C-05: OpenBIM QA Control — IFC 4.3 hierarchy tree + IDS 1.0 audit rules + BCF issue pin
  "openbim-qa-control": {
    variant: 2,
    body: `
    <g transform="translate(56, 62)">
      <!-- Left: Federated IFC 4.3 Schema Hierarchy -->
      <rect width="480" height="380" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="12" font-weight="bold">OPENBIM · IFC 4.3 SCHEMA TREE</text>
      <g transform="translate(36, 72)" font-family="monospace" font-size="11">
        <rect x="0" y="0" width="170" height="36" rx="6" fill="var(--c-cyan)" fill-opacity="0.14" stroke="var(--c-cyan)"/>
        <text x="14" y="22" fill="var(--c-cyan)" font-weight="bold">IfcProject</text>
        <path d="M 35 36 L 35 76 L 68 76" fill="none" stroke="var(--c-muted)" stroke-width="1.5"/>
        <rect x="68" y="58" width="180" height="34" rx="6" fill="var(--c-panel2)" stroke="var(--c-border)"/>
        <text x="82" y="79" fill="var(--c-ink)">IfcSite → IfcBuilding</text>
        <path d="M 105 92 L 105 148 L 138 148 M 105 148 L 105 204 L 138 204 M 105 204 L 105 260 L 138 260" fill="none" stroke="var(--c-muted)" stroke-width="1.5"/>
        <rect x="138" y="130" width="260" height="36" rx="6" fill="var(--c-green)" fill-opacity="0.12" stroke="var(--c-green)"/>
        <text x="152" y="152" fill="var(--c-green)" font-weight="bold">IfcWall · Pset_WallCommon [PASS]</text>
        <rect x="138" y="186" width="260" height="36" rx="6" fill="var(--c-green)" fill-opacity="0.12" stroke="var(--c-green)"/>
        <text x="152" y="208" fill="var(--c-green)" font-weight="bold">IfcDoor · FireRating [PASS]</text>
        <rect x="138" y="242" width="260" height="36" rx="6" fill="var(--c-accent)" fill-opacity="0.14" stroke="var(--c-accent)">
          <animate attributeName="fill-opacity" values="0.08;0.26;0.08" dur="2.1s" repeatCount="indefinite"/>
        </rect>
        <text x="152" y="264" fill="var(--c-accent-text)" font-weight="bold">IfcDuct · IDS Rule #07 [BCF ISSUE]</text>
      </g>
    </g>
    <!-- Live data flow from IFC to IDS/BCF -->
    <g stroke="var(--c-cyan)" stroke-width="2" stroke-dasharray="6 4" fill="none">
      <line x1="536" y1="224" x2="625" y2="224">
        <animate attributeName="stroke-dashoffset" values="20;0" dur="1.5s" repeatCount="indefinite"/>
      </line>
    </g>
    <!-- Right: IDS 1.0 & BCF Coordination Matrix -->
    <g transform="translate(625, 62)">
      <rect width="510" height="380" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="12" font-weight="bold">IDS 1.0 CHECKER &amp; BCF ISSUE TRACKER</text>
      <g transform="translate(24, 62)">
        <rect width="462" height="118" rx="8" fill="var(--c-panel2)" stroke="var(--c-border)"/>
        <text x="18" y="28" fill="var(--c-muted)" font-family="monospace" font-size="10">MACHINE-READABLE INFORMATION DELIVERY SPEC</text>
        <text x="18" y="58" fill="var(--c-green)" font-family="monospace" font-size="28" font-weight="bold">94.8%</text>
        <text x="132" y="56" fill="var(--c-ink)" font-family="monospace" font-size="12">COMPLIANCE SCORE (ISO 19650)</text>
        <rect x="18" y="78" width="424" height="10" rx="5" fill="var(--c-track)"/>
        <rect x="18" y="78" width="380" height="10" rx="5" fill="var(--c-green)">
          <animate attributeName="width" values="350;404;350" dur="4s" repeatCount="indefinite"/>
        </rect>
      </g>
      <g transform="translate(24, 202)" font-family="monospace" font-size="11">
        <rect width="462" height="68" rx="8" fill="var(--c-accent)" fill-opacity="0.09" stroke="var(--c-accent)" stroke-opacity="0.45"/>
        <text x="16" y="28" fill="var(--c-accent-text)" font-weight="bold">BCF-104 · MEP Slab Penetration Clash</text>
        <text x="16" y="48" fill="var(--c-muted)">Topic Status: Open · Assigned: Structural Lead</text>
        <rect y="82" width="462" height="68" rx="8" fill="var(--c-cyan)" fill-opacity="0.09" stroke="var(--c-cyan)" stroke-opacity="0.45"/>
        <text x="16" y="110" fill="var(--c-cyan)" font-weight="bold">BCF-105 · Missing AcousticRating Pset</text>
        <text x="16" y="130" fill="var(--c-muted)">Auto-clustered via openCDE · Verified by QA</text>
      </g>
    </g>`,
  },

  // C-06: Revit Structure — Portal frame + rebar stirrup section + bending diagram
  "revit-structure": {
    variant: 1,
    body: `
    <g transform="translate(65, 58)">
      <!-- Structural Isometric Bay & Rebar Detail -->
      <rect width="545" height="390" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="32" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">STRUCTURAL FRAMING &amp; REBAR SHOP SECTION</text>
      <!-- RC Beam Cross Section with Rebar -->
      <rect x="65" y="74" width="180" height="250" rx="6" fill="var(--c-panel2)" stroke="var(--c-ink)" stroke-width="2.2"/>
      <rect x="82" y="92" width="146" height="214" rx="10" fill="none" stroke="var(--c-green)" stroke-width="3.2"/>
      <!-- Longitudinal Rebar Circles -->
      <g fill="var(--c-accent)">
        <circle cx="94" cy="104" r="7"/><circle cx="155" cy="104" r="7"/><circle cx="216" cy="104" r="7"/>
        <circle cx="94" cy="294" r="8"/><circle cx="134" cy="294" r="8"/><circle cx="176" cy="294" r="8"/><circle cx="216" cy="294" r="8"/>
      </g>
      <!-- Animated Bending Moment Diagram next to it -->
      <g transform="translate(278, 86)">
        <line x1="0" y1="70" x2="230" y2="70" stroke="var(--c-ink)" stroke-width="2"/>
        <rect x="0" y="70" width="16" height="165" fill="var(--c-cyan)" fill-opacity="0.2" stroke="var(--c-cyan)"/>
        <rect x="214" y="70" width="16" height="165" fill="var(--c-cyan)" fill-opacity="0.2" stroke="var(--c-cyan)"/>
        <path d="M 8 70 Q 115 210 222 70" fill="var(--c-accent)" fill-opacity="0.16" stroke="var(--c-accent)" stroke-width="2.4">
          <animate attributeName="d" values="M 8 70 Q 115 200 222 70; M 8 70 Q 115 225 222 70; M 8 70 Q 115 200 222 70" dur="3.6s" repeatCount="indefinite"/>
        </path>
        <text x="58" y="185" fill="var(--c-accent-text)" font-family="monospace" font-size="10.5" font-weight="bold">Mmax · AS = 4Ø20</text>
      </g>
    </g>
    <g transform="translate(650, 74)">
      <rect width="485" height="374" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="12" font-weight="bold">REBAR &amp; STRUCTURAL SCHEDULE</text>
      <g transform="translate(24, 62)" font-family="monospace" font-size="11">
        <rect width="436" height="52" rx="6" fill="var(--c-green)" fill-opacity="0.1" stroke="var(--c-green)" stroke-opacity="0.4"/>
        <text x="16" y="31" fill="var(--c-green)" font-weight="bold">C-01 · 500x500 · 12Ø22 + Ø10@150</text>
        <rect y="66" width="436" height="52" rx="6" fill="var(--c-cyan)" fill-opacity="0.1" stroke="var(--c-cyan)" stroke-opacity="0.4"/>
        <text x="16" y="97" fill="var(--c-cyan)" font-weight="bold">B-14 · 400x600 · T/B Rebar Sets</text>
        <rect y="132" width="436" height="52" rx="6" fill="var(--c-accent)" fill-opacity="0.1" stroke="var(--c-accent)" stroke-opacity="0.4"/>
        <text x="16" y="163" fill="var(--c-accent-text)" font-weight="bold">COPY/MONITOR ARCH GRIDS · 0 DRIFT</text>
        <rect y="198" width="436" height="52" rx="6" fill="var(--c-panel2)" stroke="var(--c-border)"/>
        <text x="16" y="229" fill="var(--c-ink)">SHOP DRAWINGS &amp; BAR BENDING PDF</text>
      </g>
    </g>`,
  },

  // C-07: Dynamo for Revit — Visual scripting nodes + Python API + Excel sync
  "dynamo-revit": {
    variant: 3,
    body: `
    <g transform="translate(54, 52)">
      <!-- Left-to-right Visual Node Graph -->
      <g fill="none" stroke-width="2.2">
        <path d="M 248 118 C 320 118 320 185 385 185" stroke="var(--c-cyan)" stroke-dasharray="6 4">
          <animate attributeName="stroke-dashoffset" values="20;0" dur="1.4s" repeatCount="indefinite"/>
        </path>
        <path d="M 248 278 C 320 278 320 210 385 210" stroke="var(--c-accent)" stroke-dasharray="6 4">
          <animate attributeName="stroke-dashoffset" values="20;0" dur="1.6s" repeatCount="indefinite"/>
        </path>
        <path d="M 655 198 C 720 198 720 128 785 128" stroke="var(--c-green)" stroke-dasharray="6 4">
          <animate attributeName="stroke-dashoffset" values="20;0" dur="1.5s" repeatCount="indefinite"/>
        </path>
        <path d="M 655 220 C 720 220 720 296 785 296" stroke="var(--c-amber)" stroke-dasharray="6 4">
          <animate attributeName="stroke-dashoffset" values="20;0" dur="1.7s" repeatCount="indefinite"/>
        </path>
      </g>
      <!-- Input Node 1 -->
      <rect x="20" y="64" width="228" height="106" rx="8" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <rect x="20" y="64" width="228" height="30" rx="8" fill="var(--c-cyan)" fill-opacity="0.22"/>
      <text x="34" y="84" fill="var(--c-cyan)" font-family="monospace" font-size="11" font-weight="bold">All Elements of Category</text>
      <text x="34" y="122" fill="var(--c-ink)" font-family="monospace" font-size="10.5">Category: OST_Rooms</text>
      <text x="34" y="144" fill="var(--c-muted)" font-family="monospace" font-size="10">Count: 148 items</text>
      <!-- Input Node 2 -->
      <rect x="20" y="222" width="228" height="106" rx="8" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <rect x="20" y="222" width="228" height="30" rx="8" fill="var(--c-accent)" fill-opacity="0.2"/>
      <text x="34" y="242" fill="var(--c-accent-text)" font-family="monospace" font-size="11" font-weight="bold">Excel / CSV Data.Import</text>
      <text x="34" y="280" fill="var(--c-ink)" font-family="monospace" font-size="10.5">Sheet: Finish_Spec_v3</text>
      <text x="34" y="302" fill="var(--c-muted)" font-family="monospace" font-size="10">Bi-directional Sync ON</text>
      <!-- Center Python API Node -->
      <rect x="385" y="124" width="270" height="150" rx="10" fill="var(--c-panel)" stroke="var(--c-ink)" stroke-width="1.8"/>
      <rect x="385" y="124" width="270" height="34" rx="10" fill="var(--c-panel2)"/>
      <text x="402" y="146" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">Python Script · Revit API</text>
      <text x="402" y="182" fill="var(--c-green)" font-family="monospace" font-size="10.5">TransactionManager.EnsureInTransaction()</text>
      <text x="402" y="204" fill="var(--c-ink)" font-family="monospace" font-size="10.5">for elem in UnwrapElement(IN[0]):</text>
      <text x="414" y="224" fill="var(--c-cyan)" font-family="monospace" font-size="10.5">elem.LookupParameter("Code").Set(...)</text>
      <text x="402" y="252" fill="var(--c-muted)" font-family="monospace" font-size="9.5">QA/QC Batch Execution: 0.42s</text>
      <!-- Outputs -->
      <rect x="785" y="76" width="290" height="96" rx="8" fill="var(--c-panel)" stroke="var(--c-green)" stroke-width="1.6"/>
      <text x="802" y="106" fill="var(--c-green)" font-family="monospace" font-size="11.5" font-weight="bold">Auto View &amp; Sheet Creator</text>
      <text x="802" y="132" fill="var(--c-ink)" font-family="monospace" font-size="10.5">32 Sheets Generated + Tagged</text>
      <rect x="785" y="242" width="290" height="96" rx="8" fill="var(--c-panel)" stroke="var(--c-amber)" stroke-width="1.6"/>
      <text x="802" y="272" fill="var(--c-amber)" font-family="monospace" font-size="11.5" font-weight="bold">QA Parameter Audit Log</text>
      <text x="802" y="298" fill="var(--c-ink)" font-family="monospace" font-size="10.5">Naming Standard: 100% Verified</text>
    </g>`,
  },

  // C-08: Archicad BIM — Complex Profile layered assembly + Story Navigator
  "archicad-bim": {
    variant: 0,
    body: `
    <g transform="translate(65, 58)">
      <!-- Layered Complex Profile Exploded View -->
      <rect width="540" height="390" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">ARCHICAD · COMPLEX PROFILE WALL ASSEMBLY</text>
      <g transform="translate(80, 88)">
        <animateTransform attributeName="transform" type="translate" values="80,88; 80,82; 80,88" dur="4.8s" repeatCount="indefinite"/>
        <!-- Core brick/concrete -->
        <polygon points="0,120 120,60 120,240 0,300" fill="var(--c-panel2)" stroke="var(--c-ink)" stroke-width="1.8"/>
        <!-- Insulation skin shifted -->
        <polygon points="150,48 210,18 210,198 150,228" fill="var(--c-amber)" fill-opacity="0.22" stroke="var(--c-amber)" stroke-width="1.8"/>
        <!-- Exterior stone/cladding -->
        <polygon points="240,12 285,-10 285,170 240,192" fill="var(--c-cyan)" fill-opacity="0.2" stroke="var(--c-cyan)" stroke-width="2"/>
        <!-- Connector pins -->
        <line x1="120" y1="150" x2="240" y2="90" stroke="var(--c-accent)" stroke-width="2" stroke-dasharray="4 3"/>
      </g>
    </g>
    <!-- Right: Teamwork & Interactive Schedule -->
    <g transform="translate(645, 58)">
      <rect width="490" height="390" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">BIMCLOUD TEAMWORK · PUBLISHER SET</text>
      <g transform="translate(24, 62)" font-family="monospace" font-size="11">
        <rect width="442" height="60" rx="8" fill="var(--c-cyan)" fill-opacity="0.1" stroke="var(--c-cyan)" stroke-opacity="0.45"/>
        <text x="16" y="25" fill="var(--c-cyan)" font-weight="bold">INTERACTIVE SCHEDULE · DOORS/WINDOWS</text>
        <text x="16" y="45" fill="var(--c-ink)">Auto-preview 2D/3D cells + Graphic Overrides</text>
        <rect y="78" width="442" height="60" rx="8" fill="var(--c-green)" fill-opacity="0.1" stroke="var(--c-green)" stroke-opacity="0.45"/>
        <text x="16" y="103" fill="var(--c-green)" font-weight="bold">HOTLINK MODULES &amp; STORIES SYNC</text>
        <text x="16" y="123" fill="var(--c-ink)">Multi-unit repeating typologies linked cleanly</text>
        <rect y="156" width="442" height="60" rx="8" fill="var(--c-panel2)" stroke="var(--c-border)"/>
        <text x="16" y="181" fill="var(--c-ink)" font-weight="bold">IFC / BCF TRANSLATOR FOR REVIT TEAMS</text>
        <text x="16" y="201" fill="var(--c-muted)">Zero data loss across OpenBIM handoff</text>
      </g>
    </g>`,
  },

  // C-09: Interior Design — Isometric living room bay + ergonomic swing + lighting cones + swatches
  "interior-design": {
    variant: 2,
    body: `
    <g transform="translate(65, 52)">
      <!-- Isometric Cutaway Room -->
      <polygon points="100,290 320,395 540,290 320,185" fill="var(--c-panel2)" stroke="var(--c-ink)" stroke-width="1.8"/>
      <polygon points="100,290 100,110 320,215 320,395" fill="var(--c-panel)" fill-opacity="0.88" stroke="var(--c-ink)" stroke-width="1.8"/>
      <polygon points="540,290 540,110 320,215 320,395" fill="var(--c-panel)" fill-opacity="0.72" stroke="var(--c-ink)" stroke-width="1.8"/>
      <!-- Warm Lighting Cone from Ceiling Pendant -->
      <line x1="320" y1="85" x2="320" y2="150" stroke="var(--c-ink)" stroke-width="2"/>
      <polygon points="320,150 220,340 420,340" fill="var(--c-amber)" fill-opacity="0.14">
        <animate attributeName="fill-opacity" values="0.08;0.22;0.08" dur="3.4s" repeatCount="indefinite"/>
      </polygon>
      <ellipse cx="320" cy="150" rx="18" ry="8" fill="var(--c-amber)"/>
      <!-- Sofa & Ergonomic Circulation Arc -->
      <polygon points="220,290 350,228 400,252 270,314" fill="var(--c-cyan)" fill-opacity="0.22" stroke="var(--c-cyan)" stroke-width="1.6"/>
      <path d="M 185 265 Q 250 365 445 275" fill="none" stroke="var(--c-accent)" stroke-width="2" stroke-dasharray="6 4">
        <animate attributeName="stroke-dashoffset" values="20;0" dur="2.5s" repeatCount="indefinite"/>
      </path>
    </g>
    <!-- Right Material Board & Lighting Scenario Cards -->
    <g transform="translate(680, 66)">
      <rect width="450" height="415" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="12" font-weight="bold">INTERIOR ARCHITECTURE · ERGONOMICS &amp; MILLWORK</text>
      <!-- Material Swatch Palette -->
      <g transform="translate(24, 58)">
        <rect x="0" y="0" width="90" height="90" rx="8" fill="#C4A484" stroke="var(--c-border)"/>
        <rect x="104" y="0" width="90" height="90" rx="8" fill="#8C9A9E" stroke="var(--c-border)"/>
        <rect x="208" y="0" width="90" height="90" rx="8" fill="#D9D3C7" stroke="var(--c-border)"/>
        <rect x="312" y="0" width="90" height="90" rx="8" fill="#5A6B5C" stroke="var(--c-border)"/>
        <text x="0" y="108" fill="var(--c-muted)" font-family="monospace" font-size="9.5">OAK MILLWORK · TRAVERTINE · LINEN · SAGE</text>
      </g>
      <g transform="translate(24, 194)" font-family="monospace" font-size="11">
        <rect width="402" height="52" rx="8" fill="var(--c-amber)" fill-opacity="0.1" stroke="var(--c-amber)" stroke-opacity="0.4"/>
        <text x="16" y="31" fill="var(--c-amber)" font-weight="bold">LAYERED LIGHTING: AMBIENT + TASK + ACCENT</text>
        <rect y="64" width="402" height="52" rx="8" fill="var(--c-cyan)" fill-opacity="0.1" stroke="var(--c-cyan)" stroke-opacity="0.4"/>
        <text x="16" y="95" fill="var(--c-cyan)" font-weight="bold">900mm CLEARANCE · KITCHEN WORK TRIANGLE</text>
        <rect y="128" width="402" height="52" rx="8" fill="var(--c-panel2)" stroke="var(--c-border)"/>
        <text x="16" y="159" fill="var(--c-ink)">SHOP DRAWINGS · CABINETRY &amp; BOQ SPEC</text>
      </g>
    </g>`,
  },

  // C-10: Climate, Comfort & Sustainable Design — Solar path + wind stack + comfort band
  "climate-comfort-sustainable-design": {
    variant: 1,
    body: `
    <g transform="translate(65, 58)">
      <!-- Passive Bioclimatic Building Section -->
      <rect width="580" height="420" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="12" font-weight="bold">BIOCLIMATIC SECTION · SHADING &amp; STACK VENTILATION</text>
      <!-- Building Section Shell with Overhang -->
      <polyline points="110,330 110,165 440,125 495,125 440,145 440,330 110,330" fill="var(--c-panel2)" stroke="var(--c-ink)" stroke-width="2.2"/>
      <!-- Solar Angles (Summer Blocked vs Winter Entering) -->
      <line x1="530" y1="68" x2="438" y2="128" stroke="var(--c-accent)" stroke-width="2.4" stroke-dasharray="5 3"/>
      <text x="456" y="75" fill="var(--c-accent-text)" font-family="monospace" font-size="10">SUMMER 76° (BLOCKED)</text>
      <line x1="540" y1="185" x2="210" y2="330" stroke="var(--c-amber)" stroke-width="2.2"/>
      <text x="360" y="210" fill="var(--c-amber)" font-family="monospace" font-size="10">WINTER 31° GAIN</text>
      <!-- Thermal Buoyancy Airflow Stream -->
      <path d="M 70 295 C 190 295 245 265 290 155 L 290 78" fill="none" stroke="var(--c-cyan)" stroke-width="3" stroke-dasharray="10 6">
        <animate attributeName="stroke-dashoffset" values="32;0" dur="2s" repeatCount="indefinite"/>
      </path>
      <path d="M 110 265 C 215 265 265 240 315 150 L 315 78" fill="none" stroke="var(--c-green)" stroke-width="2.4" stroke-dasharray="8 6">
        <animate attributeName="stroke-dashoffset" values="28;0" dur="2.3s" repeatCount="indefinite"/>
      </path>
    </g>
    <!-- Right Psychrometric Comfort Chart -->
    <g transform="translate(680, 74)">
      <rect width="465" height="388" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">PSYCHROMETRIC COMFORT ENVELOPE</text>
      <!-- Psychrometric curve -->
      <path d="M 48 310 Q 240 285 405 95 L 405 310 Z" fill="var(--c-cyan)" fill-opacity="0.08" stroke="var(--c-cyan)" stroke-width="1.8"/>
      <!-- Comfort polygon -->
      <polygon points="165,245 255,220 268,285 165,295" fill="var(--c-green)" fill-opacity="0.28" stroke="var(--c-green)" stroke-width="2">
        <animate attributeName="fill-opacity" values="0.18;0.38;0.18" dur="3.2s" repeatCount="indefinite"/>
      </polygon>
      <text x="172" y="268" fill="var(--c-green)" font-family="monospace" font-size="10.5" font-weight="bold">COMFORT ZONE</text>
      <text x="48" y="352" fill="var(--c-muted)" font-family="monospace" font-size="10">THERMAL MASS · EVAPORATIVE COOLING · ENVELOPE</text>
    </g>`,
  },

  // C-11: Landscape & Outdoor Design — Contour terrain, stormwater bioswale, tree canopy shade
  "landscape-outdoor-design": {
    variant: 2,
    body: `
    <g transform="translate(65, 52)">
      <rect width="585" height="430" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="12" font-weight="bold">LANDSCAPE TOPOGRAPHY · BIOSWALE &amp; PLANTING</text>
      <!-- Organic Contour Lines -->
      <g fill="none" stroke="var(--c-green)" stroke-opacity="0.48" stroke-width="1.4">
        <path d="M 40 160 Q 200 100 340 185 T 540 150"/>
        <path d="M 40 215 Q 195 165 335 235 T 540 205"/>
        <path d="M 40 270 Q 190 230 330 285 T 540 265"/>
        <path d="M 40 325 Q 195 295 325 340 T 540 325"/>
      </g>
      <!-- Winding Stepping Path -->
      <path d="M 75 375 C 165 320 215 245 310 245 C 395 245 435 165 520 115" fill="none" stroke="var(--c-ink)" stroke-width="26" stroke-linecap="round" stroke-opacity="0.16"/>
      <path d="M 75 375 C 165 320 215 245 310 245 C 395 245 435 165 520 115" fill="none" stroke="var(--c-amber)" stroke-width="2.5" stroke-dasharray="12 10">
        <animate attributeName="stroke-dashoffset" values="44;0" dur="3.4s" repeatCount="indefinite"/>
      </path>
      <!-- Tree Canopies -->
      <circle cx="170" cy="175" r="46" fill="var(--c-green)" fill-opacity="0.22" stroke="var(--c-green)" stroke-width="1.8">
        <animate attributeName="r" values="44;48;44" dur="5s" repeatCount="indefinite"/>
      </circle>
      <circle cx="425" cy="295" r="54" fill="var(--c-green)" fill-opacity="0.22" stroke="var(--c-green)" stroke-width="1.8"/>
      <circle cx="315" cy="128" r="34" fill="var(--c-cyan)" fill-opacity="0.22" stroke="var(--c-cyan)" stroke-width="1.8"/>
      <text x="275" y="132" fill="var(--c-cyan)" font-family="monospace" font-size="9.5" font-weight="bold">BIOSWALE</text>
    </g>
    <g transform="translate(685, 76)">
      <rect width="450" height="385" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">MICROCLIMATE &amp; ECOLOGICAL MATRIX</text>
      <g transform="translate(24, 66)" font-family="monospace" font-size="11">
        <rect width="402" height="58" rx="8" fill="var(--c-green)" fill-opacity="0.12" stroke="var(--c-green)" stroke-opacity="0.45"/>
        <text x="16" y="25" fill="var(--c-green)" font-weight="bold">NATIVE XERIC PLANTING ZONES</text>
        <text x="16" y="45" fill="var(--c-muted)">62% irrigation reduction via drought species</text>
        <rect y="74" width="402" height="58" rx="8" fill="var(--c-cyan)" fill-opacity="0.12" stroke="var(--c-cyan)" stroke-opacity="0.45"/>
        <text x="16" y="99" fill="var(--c-cyan)" font-weight="bold">STORMWATER RETENTION + PERMEABILITY</text>
        <text x="16" y="119" fill="var(--c-muted)">Runoff harvested into courtyard swales</text>
        <rect y="148" width="402" height="58" rx="8" fill="var(--c-amber)" fill-opacity="0.12" stroke="var(--c-amber)" stroke-opacity="0.45"/>
        <text x="16" y="173" fill="var(--c-amber)" font-weight="bold">CANOPY SHADE &amp; HUMAN PAUSE NODES</text>
        <text x="16" y="193" fill="var(--c-muted)">-4.8°C surface heat island mitigation</text>
      </g>
    </g>`,
  },

  // C-12: Urban Design & Public Spaces — Plaza plan + pedestrian desire lines + street section
  "urban-design-public-spaces": {
    variant: 1,
    body: `
    <g transform="translate(60, 56)">
      <rect width="595" height="425" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="12" font-weight="bold">URBAN PUBLIC SPACE · PEDESTRIAN DESIRE LINES</text>
      <!-- City Blocks -->
      <rect x="52" y="75" width="145" height="120" rx="6" fill="var(--c-panel2)" stroke="var(--c-ink)" stroke-width="1.6"/>
      <rect x="398" y="75" width="145" height="120" rx="6" fill="var(--c-panel2)" stroke="var(--c-ink)" stroke-width="1.6"/>
      <rect x="52" y="265" width="145" height="120" rx="6" fill="var(--c-panel2)" stroke="var(--c-ink)" stroke-width="1.6"/>
      <rect x="398" y="265" width="145" height="120" rx="6" fill="var(--c-panel2)" stroke="var(--c-ink)" stroke-width="1.6"/>
      <!-- Central Civic Plaza Circle -->
      <circle cx="298" cy="230" r="78" fill="var(--c-cyan)" fill-opacity="0.12" stroke="var(--c-cyan)" stroke-width="2"/>
      <!-- Animated Pedestrian Desire Paths -->
      <path d="M 40 230 C 160 220 220 230 298 230 C 375 230 435 238 555 230" fill="none" stroke="var(--c-accent)" stroke-width="2.6" stroke-dasharray="9 6">
        <animate attributeName="stroke-dashoffset" values="30;0" dur="2.1s" repeatCount="indefinite"/>
      </path>
      <path d="M 298 62 C 292 140 298 200 298 398" fill="none" stroke="var(--c-green)" stroke-width="2.4" stroke-dasharray="8 6">
        <animate attributeName="stroke-dashoffset" values="28;0" dur="2.6s" repeatCount="indefinite"/>
      </path>
      <path d="M 197 195 Q 298 230 398 265" fill="none" stroke="var(--c-amber)" stroke-width="1.8" stroke-dasharray="5 5"/>
      <circle cx="298" cy="230" r="14" fill="var(--c-accent)" fill-opacity="0.28" stroke="var(--c-accent)" stroke-width="2">
        <animate attributeName="r" values="12;19;12" dur="2.8s" repeatCount="indefinite"/>
      </circle>
    </g>
    <g transform="translate(690, 74)">
      <rect width="445" height="390" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">PUBLIC REALM QUALITY INDICATORS</text>
      <g transform="translate(24, 68)" font-family="monospace" font-size="11">
        <text x="0" y="16" fill="var(--c-ink)">UNIVERSAL ACCESSIBILITY (1:12 MAX)</text>
        <rect y="26" width="396" height="10" rx="5" fill="var(--c-track)"/><rect y="26" width="368" height="10" rx="5" fill="var(--c-green)"/>
        <text x="0" y="72" fill="var(--c-ink)">SHADE &amp; SEATING CONTINUITY</text>
        <rect y="82" width="396" height="10" rx="5" fill="var(--c-track)"/><rect y="82" width="330" height="10" rx="5" fill="var(--c-cyan)"/>
        <text x="0" y="128" fill="var(--c-ink)">NIGHT VISIBILITY &amp; SOCIAL SAFETY</text>
        <rect y="138" width="396" height="10" rx="5" fill="var(--c-track)"/><rect y="138" width="352" height="10" rx="5" fill="var(--c-amber)"/>
        <text x="0" y="184" fill="var(--c-ink)">MIXED-AGE ACTIVE FRONTAGE</text>
        <rect y="194" width="396" height="10" rx="5" fill="var(--c-track)"/><rect y="194" width="376" height="10" rx="5" fill="var(--c-accent)"/>
      </g>
    </g>`,
  },

  // C-13: Heritage & Adaptive Reuse — Historic arch/vault + laser point-cloud + reversible steel insertion
  "heritage-adaptive-reuse": {
    variant: 0,
    body: `
    <g transform="translate(65, 56)">
      <rect width="585" height="425" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="12" font-weight="bold">HERITAGE CONSERVATION · ARCH DOCUMENTATION</text>
      <!-- Historic Pointed Arch Masonry -->
      <path d="M 105 365 L 105 215 Q 105 110 292 85 Q 480 110 480 215 L 480 365 L 420 365 L 420 225 Q 420 148 292 128 Q 165 148 165 225 L 165 365 Z" fill="var(--c-amber)" fill-opacity="0.16" stroke="var(--c-ink)" stroke-width="2"/>
      <!-- Reversible Lightweight Steel Mezzanine Intervention -->
      <g stroke="var(--c-cyan)" stroke-width="2.4">
        <line x1="175" y1="268" x2="410" y2="268"/>
        <line x1="210" y1="268" x2="210" y2="365"/>
        <line x1="375" y1="268" x2="375" y2="365"/>
        <line x1="210" y1="242" x2="375" y2="242" stroke-width="1.5"/>
      </g>
      <!-- Animated Laser Scan Sweep over Arch -->
      <line x1="90" y1="160" x2="495" y2="160" stroke="var(--c-accent)" stroke-width="1.8" stroke-dasharray="6 4">
        <animate attributeName="y1" values="95;360;95" dur="5.5s" repeatCount="indefinite"/>
        <animate attributeName="y2" values="95;360;95" dur="5.5s" repeatCount="indefinite"/>
      </line>
      <text x="195" y="396" fill="var(--c-cyan)" font-family="monospace" font-size="10.5" font-weight="bold">REVERSIBLE STEEL MEZZANINE · VENICE CHARTER</text>
    </g>
    <g transform="translate(685, 76)">
      <rect width="450" height="385" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">PATHOLOGY &amp; REUSE MATRIX</text>
      <g transform="translate(24, 66)" font-family="monospace" font-size="11">
        <rect width="402" height="58" rx="8" fill="var(--c-amber)" fill-opacity="0.12" stroke="var(--c-amber)" stroke-opacity="0.45"/>
        <text x="16" y="25" fill="var(--c-amber)" font-weight="bold">01 · HERITAGE VALUE ASSESSMENT</text>
        <text x="16" y="45" fill="var(--c-muted)">Historic fabric · Spatial authenticity</text>
        <rect y="74" width="402" height="58" rx="8" fill="var(--c-accent)" fill-opacity="0.1" stroke="var(--c-accent)" stroke-opacity="0.45"/>
        <text x="16" y="99" fill="var(--c-accent-text)" font-weight="bold">02 · MOISTURE &amp; STRUCTURAL MAPPING</text>
        <text x="16" y="119" fill="var(--c-muted)">Crack monitoring &amp; compatible lime mortar</text>
        <rect y="148" width="402" height="58" rx="8" fill="var(--c-cyan)" fill-opacity="0.12" stroke="var(--c-cyan)" stroke-opacity="0.45"/>
        <text x="16" y="173" fill="var(--c-cyan)" font-weight="bold">03 · REVERSIBLE ADAPTIVE INTERVENTION</text>
        <text x="16" y="193" fill="var(--c-muted)">Cultural/community program integration</text>
      </g>
    </g>`,
  },

  // C-14: SketchUp Architecture — Push/Pull stepped massing + RGB axis triad + LayOut + SketchUp Logo
  "sketchup-modeling": {
    variant: 1,
    body: `
    <g transform="translate(65, 52)">
      <!-- Isometric 3D Axis Triad -->
      <line x1="280" y1="245" x2="495" y2="355" stroke="var(--c-accent)" stroke-width="1.6" stroke-dasharray="5 3"/>
      <line x1="280" y1="245" x2="65" y2="355" stroke="var(--c-green)" stroke-width="1.6" stroke-dasharray="5 3"/>
      <line x1="280" y1="245" x2="280" y2="48" stroke="var(--c-cyan)" stroke-width="1.6" stroke-dasharray="5 3"/>
      <!-- Stepped Villa Push/Pull Mass -->
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,0; 0,-6; 0,0" dur="4.6s" repeatCount="indefinite"/>
        <polygon points="150,275 280,340 410,275 280,210" fill="var(--c-panel2)" stroke="var(--c-ink)" stroke-width="1.8"/>
        <polygon points="150,275 150,185 280,250 280,340" fill="var(--c-panel)" stroke="var(--c-ink)" stroke-width="1.8"/>
        <polygon points="410,275 410,185 280,250 280,340" fill="var(--c-panel2)" stroke="var(--c-ink)" stroke-width="1.8"/>
        <!-- Upper extruded terrace block -->
        <polygon points="210,190 280,225 350,190 280,155" fill="var(--c-accent)" fill-opacity="0.18" stroke="var(--c-accent)" stroke-width="2">
          <animate attributeName="fill-opacity" values="0.1;0.3;0.1" dur="2.5s" repeatCount="indefinite"/>
        </polygon>
        <polygon points="210,190 210,122 280,157 280,225" fill="var(--c-panel)" stroke="var(--c-accent)" stroke-width="1.6"/>
        <polygon points="350,190 350,122 280,157 280,225" fill="var(--c-panel2)" stroke="var(--c-accent)" stroke-width="1.6"/>
        <polygon points="210,122 280,157 350,122 280,87" fill="var(--c-cyan)" fill-opacity="0.2" stroke="var(--c-ink)" stroke-width="1.7"/>
      </g>
    </g>
    <!-- Right Outliner + LayOut Sheet Card -->
    <g transform="translate(650, 70)">
      <rect width="485" height="370" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">OUTLINER · COMPONENTS · LAYOUT SHEETS</text>
      <g transform="translate(24, 62)" font-family="monospace" font-size="11">
        <rect width="436" height="50" rx="7" fill="var(--c-accent)" fill-opacity="0.1" stroke="var(--c-accent)" stroke-opacity="0.45"/>
        <text x="16" y="30" fill="var(--c-accent-text)" font-weight="bold">DWG_Import_Clean → 3D Shells</text>
        <rect y="64" width="436" height="50" rx="7" fill="var(--c-green)" fill-opacity="0.1" stroke="var(--c-green)" stroke-opacity="0.45"/>
        <text x="16" y="94" fill="var(--c-green)" font-weight="bold">Sandbox_Terrain &amp; Contours</text>
        <rect y="128" width="436" height="50" rx="7" fill="var(--c-cyan)" fill-opacity="0.1" stroke="var(--c-cyan)" stroke-opacity="0.45"/>
        <text x="16" y="158" fill="var(--c-cyan)" font-weight="bold">Scenes + Proxy Asset Optimization</text>
        <rect y="192" width="436" height="50" rx="7" fill="var(--c-panel2)" stroke="var(--c-border)"/>
        <text x="16" y="222" fill="var(--c-ink)">LayOut 2D Plans &amp; Vector Sections</text>
      </g>
    </g>`,
  },

  // C-15: Blender for Architecture & Spatial Design — 3D Viewport + Geometry Nodes + Cycles/EEVEE + Bonsai
  "blender-architecture": {
    variant: 3,
    body: `
    <g transform="translate(54, 48)">
      <!-- Left: Blender 3D Architectural Viewport -->
      <rect width="580" height="392" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <rect width="580" height="36" rx="12" fill="var(--c-panel2)"/>
      <text x="20" y="23" fill="var(--c-ink)" font-family="monospace" font-size="11" font-weight="bold">BLENDER 5.2 LTS · CYCLES / GEOMETRY NODES</text>
      <!-- Architectural Pavilion Shell Wire/Shaded -->
      <g transform="translate(65, 58)">
        <polygon points="55,255 225,315 395,255 225,195" fill="var(--c-panel2)" stroke="var(--c-ink)" stroke-width="1.6"/>
        <!-- Procedural Louver Ribs generated by Geometry Nodes -->
        <g stroke="#EA580C" stroke-width="2.4">
          <line x1="115" y1="242" x2="115" y2="112"/>
          <line x1="150" y1="255" x2="150" y2="96"/>
          <line x1="185" y1="268" x2="185" y2="82"/>
          <line x1="220" y1="280" x2="220" y2="75"/>
          <line x1="255" y1="268" x2="255" y2="88"/>
          <line x1="290" y1="255" x2="290" y2="104"/>
          <line x1="325" y1="242" x2="325" y2="122"/>
        </g>
        <!-- Parametric Canopy Roof -->
        <path d="M 95 112 Q 220 48 345 122" fill="none" stroke="var(--c-cyan)" stroke-width="3">
          <animate attributeName="d" values="M 95 112 Q 220 48 345 122; M 95 112 Q 220 32 345 122; M 95 112 Q 220 48 345 122" dur="4s" repeatCount="indefinite"/>
        </path>
        <!-- Viewport Gizmo -->
        <g transform="translate(390, 48)">
          <circle r="24" fill="var(--c-panel2)" stroke="var(--c-border)"/>
          <line x1="0" y1="0" x2="16" y2="6" stroke="var(--c-accent)" stroke-width="2.4"/>
          <line x1="0" y1="0" x2="-12" y2="10" stroke="var(--c-green)" stroke-width="2.4"/>
          <line x1="0" y1="0" x2="0" y2="-16" stroke="var(--c-cyan)" stroke-width="2.4"/>
        </g>
      </g>
    </g>
    <!-- Right: Geometry Nodes + PBR Compositor Pipeline -->
    <g transform="translate(668, 56)">
      <rect width="480" height="384" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">GEOMETRY NODES · CYCLES · BONSAI · BPY</text>
      <g transform="translate(24, 62)" font-family="monospace" font-size="11">
        <rect width="205" height="68" rx="8" fill="#EA580C" fill-opacity="0.12" stroke="#EA580C"/>
        <text x="14" y="28" fill="#EA580C" font-weight="bold">Mesh Line + Curve</text>
        <text x="14" y="48" fill="var(--c-muted)">Parametric Array</text>
        <rect x="230" y="0" width="205" height="68" rx="8" fill="var(--c-cyan)" fill-opacity="0.12" stroke="var(--c-cyan)"/>
        <text x="244" y="28" fill="var(--c-cyan)" font-weight="bold">Cycles / EEVEE</text>
        <text x="244" y="48" fill="var(--c-muted)">AGX + PBR Shader</text>
        <path d="M 102 68 L 102 106 L 218 106" fill="none" stroke="var(--c-ink)" stroke-dasharray="4 3"/>
        <rect x="0" y="106" width="435" height="68" rx="8" fill="var(--c-green)" fill-opacity="0.12" stroke="var(--c-green)"/>
        <text x="16" y="134" fill="var(--c-green)" font-weight="bold">Bonsai IfcOpenShell Bridge</text>
        <text x="16" y="154" fill="var(--c-ink)">Native IFC 4.3 classes + OpenBIM properties</text>
        <rect x="0" y="196" width="435" height="68" rx="8" fill="var(--c-panel2)" stroke="var(--c-border)"/>
        <text x="16" y="224" fill="var(--c-ink)" font-weight="bold">Compositor + Python (bpy) + ComfyUI</text>
        <text x="16" y="244" fill="var(--c-muted)">12-Module Flagship Spatial Pipeline</text>
      </g>
    </g>`,
  },

  // C-16: 3ds Max + V-Ray to Blender Migration Workshop — Split Shader Ball Translation Bridge
  "max-vray-to-blender-workshop": {
    variant: 3,
    body: `
    <g transform="translate(54, 62)">
      <!-- Left Source Panel: Legacy 3ds Max + V-Ray Scene -->
      <rect width="465" height="365" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-muted)" font-family="monospace" font-size="11.5" font-weight="bold">SOURCE · 3DS MAX + V-RAY (.MAX)</text>
      <circle cx="232" cy="185" r="82" fill="var(--c-cyan)" fill-opacity="0.14" stroke="#0D9488" stroke-width="2.2"/>
      <ellipse cx="232" cy="185" rx="82" ry="26" fill="none" stroke="#0D9488" stroke-dasharray="4 4"/>
      <text x="148" y="315" fill="var(--c-ink)" font-family="monospace" font-size="11">VRayMtl · IES · VRaySun</text>
    </g>
    <!-- Animated Migration Bridge Arrow -->
    <g>
      <line x1="519" y1="244" x2="675" y2="244" stroke="#EA580C" stroke-width="3.2" stroke-dasharray="8 6">
        <animate attributeName="stroke-dashoffset" values="28;0" dur="1.2s" repeatCount="indefinite"/>
      </line>
      <polygon points="672,232 694,244 672,256" fill="#EA580C"/>
      <rect x="556" y="196" width="102" height="28" rx="6" fill="var(--c-panel)" stroke="#EA580C"/>
      <text x="607" y="214" text-anchor="middle" fill="#EA580C" font-family="monospace" font-size="10" font-weight="bold">FBX / USD</text>
    </g>
    <!-- Right Target Panel: Blender Cycles Principled BSDF -->
    <g transform="translate(694, 62)">
      <rect width="450" height="365" rx="12" fill="var(--c-panel)" stroke="#EA580C" stroke-width="1.8"/>
      <text x="24" y="34" fill="#EA580C" font-family="monospace" font-size="11.5" font-weight="bold">TARGET · BLENDER CYCLES (.BLEND)</text>
      <circle cx="225" cy="185" r="82" fill="#EA580C" fill-opacity="0.16" stroke="#EA580C" stroke-width="2.5">
        <animate attributeName="r" values="80;86;80" dur="3.6s" repeatCount="indefinite"/>
      </circle>
      <circle cx="202" cy="160" r="22" fill="#FFFFFF" fill-opacity="0.35"/>
      <text x="115" y="315" fill="var(--c-ink)" font-family="monospace" font-size="11">Principled BSDF · Nishita Sky · Denoiser</text>
    </g>`,
  },

  // C-17: Building Performance Simulation — Radiation facade heatmap + illuminance grid + carbon bar
  "building-performance-simulation": {
    variant: 1,
    body: `
    <g transform="translate(60, 56)">
      <rect width="585" height="395" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">LADYBUG &amp; HONEYBEE · SOLAR RADIATION MESH</text>
      <!-- Facade Thermal Heatmap Grid (5x4 colored analysis cells) -->
      <g transform="translate(54, 64)">
        <rect x="0" y="0" width="90" height="62" fill="#DC2626" fill-opacity="0.65" stroke="var(--c-panel)" stroke-width="2"/>
        <rect x="92" y="0" width="90" height="62" fill="#EA580C" fill-opacity="0.65" stroke="var(--c-panel)" stroke-width="2"/>
        <rect x="184" y="0" width="90" height="62" fill="#F59E0B" fill-opacity="0.65" stroke="var(--c-panel)" stroke-width="2"/>
        <rect x="276" y="0" width="90" height="62" fill="#FBBF24" fill-opacity="0.55" stroke="var(--c-panel)" stroke-width="2"/>
        <rect x="368" y="0" width="90" height="62" fill="#10B981" fill-opacity="0.55" stroke="var(--c-panel)" stroke-width="2"/>

        <rect x="0" y="64" width="90" height="62" fill="#EA580C" fill-opacity="0.6" stroke="var(--c-panel)" stroke-width="2"/>
        <rect x="92" y="64" width="90" height="62" fill="#F59E0B" fill-opacity="0.6" stroke="var(--c-panel)" stroke-width="2"/>
        <rect x="184" y="64" width="90" height="62" fill="#FBBF24" fill-opacity="0.55" stroke="var(--c-panel)" stroke-width="2"/>
        <rect x="276" y="64" width="90" height="62" fill="#10B981" fill-opacity="0.55" stroke="var(--c-panel)" stroke-width="2"/>
        <rect x="368" y="64" width="90" height="62" fill="#0284C7" fill-opacity="0.55" stroke="var(--c-panel)" stroke-width="2"/>

        <rect x="0" y="128" width="90" height="62" fill="#F59E0B" fill-opacity="0.55" stroke="var(--c-panel)" stroke-width="2"/>
        <rect x="92" y="128" width="90" height="62" fill="#10B981" fill-opacity="0.55" stroke="var(--c-panel)" stroke-width="2"/>
        <rect x="184" y="128" width="90" height="62" fill="#0284C7" fill-opacity="0.55" stroke="var(--c-panel)" stroke-width="2"/>
        <rect x="276" y="128" width="90" height="62" fill="#0284C7" fill-opacity="0.68" stroke="var(--c-panel)" stroke-width="2"/>
        <rect x="368" y="128" width="90" height="62" fill="#1D4ED8" fill-opacity="0.55" stroke="var(--c-panel)" stroke-width="2"/>
        <!-- Animated scan line -->
        <line x1="0" y1="0" x2="0" y2="190" stroke="var(--c-ink)" stroke-width="2.5">
          <animate attributeName="x1" values="0;458;0" dur="5s" repeatCount="indefinite"/>
          <animate attributeName="x2" values="0;458;0" dur="5s" repeatCount="indefinite"/>
        </line>
      </g>
      <text x="54" y="302" fill="var(--c-muted)" font-family="monospace" font-size="10.5">EPW WEATHER · RADIANCE sDA / ASE · ENERGYPLUS kWh/m²·yr</text>
    </g>
    <g transform="translate(680, 62)">
      <rect width="460" height="388" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">SCENARIO A vs B PERFORMANCE DELTA</text>
      <g transform="translate(30, 82)" font-family="monospace" font-size="11">
        <text x="0" y="0" fill="var(--c-muted)">BASELINE EUI: 142 kWh/m²</text>
        <rect y="12" width="380" height="26" rx="5" fill="var(--c-accent)" fill-opacity="0.72"/>
        <text x="0" y="70" fill="var(--c-green)" font-weight="bold">OPTIMIZED SHADING + WWR: 74 kWh/m² (-48%)</text>
        <rect y="82" width="198" height="26" rx="5" fill="var(--c-green)">
          <animate attributeName="width" values="180;210;180" dur="3.5s" repeatCount="indefinite"/>
        </rect>
        <text x="0" y="150" fill="var(--c-ink)">DAYLIGHT AUTONOMY (EN 17037 sDA): 78%</text>
        <rect y="162" width="396" height="14" rx="7" fill="var(--c-track)"/><rect y="162" width="310" height="14" rx="7" fill="var(--c-cyan)"/>
        <text x="0" y="218" fill="var(--c-ink)">EMBODIED + OPERATIONAL CARBON REPORT</text>
      </g>
    </g>`,
  },

  // C-18: AI Concept Studio — Brief-to-ComfyUI ControlNet conditioning -> 3D massing & human QA
  "ai-concept-studio": {
    variant: 3,
    body: `
    <g transform="translate(54, 54)">
      <rect width="585" height="392" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">AI CONCEPT STUDIO · CONTROLLED WORKFLOW</text>
      <!-- Sketch/Depth ControlNet Box -->
      <rect x="28" y="64" width="225" height="195" rx="8" fill="var(--c-panel2)" stroke="var(--c-cyan)" stroke-width="1.5"/>
      <polygon points="65,210 140,115 215,210" fill="none" stroke="var(--c-cyan)" stroke-width="2"/>
      <line x1="90" y1="210" x2="90" y2="165" stroke="var(--c-ink)" stroke-width="1.5"/>
      <text x="42" y="246" fill="var(--c-cyan)" font-family="monospace" font-size="10">CONTROLNET · DEPTH / EDGE</text>
      <!-- Arrow -->
      <line x1="253" y1="162" x2="318" y2="162" stroke="var(--c-accent)" stroke-width="2.4" stroke-dasharray="5 4">
        <animate attributeName="stroke-dashoffset" values="18;0" dur="1.4s" repeatCount="indefinite"/>
      </line>
      <!-- Rendered Concept Option B -->
      <rect x="318" y="64" width="238" height="195" rx="8" fill="var(--c-amber)" fill-opacity="0.12" stroke="var(--c-accent)" stroke-width="1.8"/>
      <polygon points="355,210 437,112 518,210" fill="var(--c-accent)" fill-opacity="0.22" stroke="var(--c-accent)" stroke-width="2"/>
      <circle cx="485" cy="108" r="14" fill="var(--c-amber)" fill-opacity="0.6">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2.6s" repeatCount="indefinite"/>
      </circle>
      <text x="332" y="246" fill="var(--c-accent-text)" font-family="monospace" font-size="10">COMFYUI VERSIONED VARIANT</text>
      <!-- Bottom Human QA warning bar -->
      <rect x="28" y="282" width="528" height="58" rx="8" fill="var(--c-green)" fill-opacity="0.1" stroke="var(--c-green)"/>
      <text x="44" y="308" fill="var(--c-green)" font-family="monospace" font-size="10.5" font-weight="bold">RETURN TO EDITABLE 3D MODEL (SKETCHUP / BLENDER / REVIT)</text>
      <text x="44" y="326" fill="var(--c-muted)" font-family="monospace" font-size="9.5">Scale · Daylight · Circulation verified before presentation</text>
    </g>
    <g transform="translate(675, 70)">
      <rect width="465" height="370" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">CONCEPT DECISION MATRIX (3 OPTIONS)</text>
      <g transform="translate(24, 64)" font-family="monospace" font-size="11">
        <rect width="416" height="62" rx="8" fill="var(--c-panel2)" stroke="var(--c-border)"/>
        <text x="16" y="26" fill="var(--c-ink)" font-weight="bold">OPTION A · COURTYARD MASSING</text>
        <text x="16" y="46" fill="var(--c-muted)">Context Fit: 8.5 · Prompt Seed #41902</text>
        <rect y="78" width="416" height="62" rx="8" fill="var(--c-green)" fill-opacity="0.12" stroke="var(--c-green)"/>
        <text x="16" y="104" fill="var(--c-green)" font-weight="bold">OPTION B · STEPPED TERRACE [SELECTED]</text>
        <text x="16" y="124" fill="var(--c-ink)">Daylight + Program + Buildability Verified</text>
        <rect y="156" width="416" height="62" rx="8" fill="var(--c-panel2)" stroke="var(--c-border)"/>
        <text x="16" y="182" fill="var(--c-ink)" font-weight="bold">OPTION C · CANTILEVER PAVILION</text>
        <text x="16" y="202" fill="var(--c-muted)">Cost Risk: High · Structural Span Flagged</text>
      </g>
    </g>`,
  },

  // C-19: Lumion — Landscape Villa + Camera Frustum + Golden Hour Sun + Sky Clouds
  "lumion-rendering": {
    variant: 0,
    body: `
    <g transform="translate(56, 52)">
      <rect width="600" height="392" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">LUMION REAL-TIME · EXTERIOR &amp; LANDSCAPE CAMERA</text>
      <!-- Golden sky sun + drifting cloud -->
      <circle cx="485" cy="112" r="28" fill="var(--c-amber)" fill-opacity="0.32" stroke="var(--c-amber)" stroke-width="2">
        <animate attributeName="r" values="25;32;25" dur="4s" repeatCount="indefinite"/>
      </circle>
      <path d="M 110 105 Q 140 82 175 102 Q 205 90 220 112 Z" fill="var(--c-cyan)" fill-opacity="0.2">
        <animateTransform attributeName="transform" type="translate" values="0,0; 65,0; 0,0" dur="8s" repeatCount="indefinite"/>
      </path>
      <!-- Modern Glass Villa + Reflecting Pool -->
      <rect x="135" y="175" width="290" height="92" fill="var(--c-panel2)" stroke="var(--c-ink)" stroke-width="2"/>
      <rect x="175" y="192" width="160" height="62" fill="var(--c-cyan)" fill-opacity="0.28" stroke="var(--c-cyan)"/>
      <rect x="115" y="168" width="330" height="12" fill="var(--c-ink)"/>
      <!-- Reflection Water Pool -->
      <polygon points="105,270 465,270 520,342 50,342" fill="var(--c-cyan)" fill-opacity="0.18" stroke="var(--c-cyan)" stroke-width="1.5"/>
      <!-- Trees -->
      <circle cx="92" cy="215" r="36" fill="var(--c-green)" fill-opacity="0.25" stroke="var(--c-green)" stroke-width="1.6"/>
      <circle cx="475" cy="215" r="40" fill="var(--c-green)" fill-opacity="0.25" stroke="var(--c-green)" stroke-width="1.6"/>
      <!-- Camera Frustum Cone -->
      <polygon points="82,340 220,210 220,280" fill="var(--c-accent)" fill-opacity="0.15" stroke="var(--c-accent)" stroke-dasharray="4 3"/>
      <circle cx="82" cy="340" r="7" fill="var(--c-accent)"/>
    </g>
    <g transform="translate(690, 74)">
      <rect width="450" height="368" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">EFFECTS STACK · CAMERA PATH · 360 VR</text>
      <g transform="translate(24, 62)" font-family="monospace" font-size="11">
        <rect width="402" height="52" rx="7" fill="var(--c-amber)" fill-opacity="0.12" stroke="var(--c-amber)"/>
        <text x="16" y="31" fill="var(--c-amber)" font-weight="bold">REAL SKIES + VOLUMETRIC SUNLIGHT</text>
        <rect y="66" width="402" height="52" rx="7" fill="var(--c-green)" fill-opacity="0.12" stroke="var(--c-green)"/>
        <text x="16" y="97" fill="var(--c-green)" font-weight="bold">MASS PLACEMENT · NATURE &amp; WATER</text>
        <rect y="132" width="402" height="52" rx="7" fill="var(--c-cyan)" fill-opacity="0.12" stroke="var(--c-cyan)"/>
        <text x="16" y="163" fill="var(--c-cyan)" font-weight="bold">WALKTHROUGH KEYFRAMES + 4K MP4</text>
      </g>
    </g>`,
  },

  // C-20: AI Architectural Cinema — Storyboard Strip + Timeline Playhead + Camera Dolly Trajectory
  "ai-architectural-cinema": {
    variant: 3,
    body: `
    <g transform="translate(56, 52)">
      <rect width="1088" height="390" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="12" font-weight="bold">AI ARCHITECTURAL CINEMA · STORYBOARD · TIMELINE · SHOT CONTINUITY</text>
      <!-- 4 Sequential Storyboard Frames -->
      <g transform="translate(26, 56)">
        <rect x="0" y="0" width="240" height="145" rx="8" fill="var(--c-panel2)" stroke="var(--c-cyan)" stroke-width="1.6"/>
        <text x="14" y="24" fill="var(--c-cyan)" font-family="monospace" font-size="10.5" font-weight="bold">SHOT 01 · AERIAL APPROACH</text>
        <polygon points="65,120 120,62 175,120" fill="none" stroke="var(--c-ink)" stroke-width="1.8"/>

        <rect x="264" y="0" width="240" height="145" rx="8" fill="var(--c-panel2)" stroke="var(--c-amber)" stroke-width="1.6"/>
        <text x="278" y="24" fill="var(--c-amber)" font-family="monospace" font-size="10.5" font-weight="bold">SHOT 02 · COURTYARD THRESHOLD</text>
        <rect x="330" y="54" width="110" height="68" fill="none" stroke="var(--c-ink)" stroke-width="1.8"/>

        <rect x="528" y="0" width="240" height="145" rx="8" fill="var(--c-panel2)" stroke="var(--c-green)" stroke-width="1.6"/>
        <text x="542" y="24" fill="var(--c-green)" font-family="monospace" font-size="10.5" font-weight="bold">SHOT 03 · INTERIOR DOLLY</text>
        <line x1="560" y1="120" x2="648" y2="62" stroke="var(--c-ink)" stroke-width="1.6"/>
        <line x1="736" y1="120" x2="648" y2="62" stroke="var(--c-ink)" stroke-width="1.6"/>

        <rect x="792" y="0" width="240" height="145" rx="8" fill="var(--c-panel2)" stroke="var(--c-accent)" stroke-width="1.6"/>
        <text x="806" y="24" fill="var(--c-accent-text)" font-family="monospace" font-size="10.5" font-weight="bold">SHOT 04 · DUSK REVEAL</text>
        <circle cx="912" cy="86" r="24" fill="var(--c-accent)" fill-opacity="0.22" stroke="var(--c-accent)"/>
      </g>
      <!-- Multi-track NLE Timeline + Moving Playhead -->
      <g transform="translate(26, 232)">
        <rect width="1032" height="118" rx="8" fill="var(--c-panel2)" stroke="var(--c-border)"/>
        <rect x="16" y="18" width="240" height="24" rx="4" fill="var(--c-cyan)" fill-opacity="0.35" stroke="var(--c-cyan)"/>
        <rect x="266" y="18" width="250" height="24" rx="4" fill="var(--c-amber)" fill-opacity="0.35" stroke="var(--c-amber)"/>
        <rect x="526" y="18" width="240" height="24" rx="4" fill="var(--c-green)" fill-opacity="0.35" stroke="var(--c-green)"/>
        <rect x="776" y="18" width="240" height="24" rx="4" fill="var(--c-accent)" fill-opacity="0.35" stroke="var(--c-accent)"/>
        <rect x="16" y="54" width="1000" height="20" rx="4" fill="var(--c-ink)" fill-opacity="0.14"/>
        <text x="24" y="96" fill="var(--c-muted)" font-family="monospace" font-size="10">BLENDER VSE + IMAGE-TO-VIDEO KEYFRAMES · CONSISTENCY QA · 45s NARRATIVE</text>
        <!-- Playhead -->
        <line x1="120" y1="6" x2="120" y2="112" stroke="var(--c-accent)" stroke-width="2.6">
          <animate attributeName="x1" values="40;980;40" dur="6.5s" repeatCount="indefinite"/>
          <animate attributeName="x2" values="40;980;40" dur="6.5s" repeatCount="indefinite"/>
        </line>
      </g>
    </g>`,
  },

  // C-21: Photoshop for Architecture — Non-destructive Layer Stack + Tone Curve + Board Layout
  "photoshop-architecture": {
    variant: 1,
    body: `
    <g transform="translate(56, 52)">
      <!-- Stacked Layered Presentation Canvas -->
      <g transform="translate(36, 22)">
        <rect x="0" y="34" width="380" height="310" rx="10" fill="var(--c-panel2)" stroke="var(--c-border)" stroke-width="1.5"/>
        <rect x="38" y="18" width="380" height="310" rx="10" fill="var(--c-cyan)" fill-opacity="0.12" stroke="var(--c-cyan)" stroke-width="1.5"/>
        <rect x="76" y="0" width="380" height="310" rx="10" fill="var(--c-panel)" stroke="var(--c-ink)" stroke-width="1.8"/>
        <text x="98" y="32" fill="var(--c-ink)" font-family="monospace" font-size="11" font-weight="bold">COMPETITION SHEET · SMART OBJECT</text>
        <!-- Plan + Perspective vignette inside top sheet -->
        <rect x="98" y="52" width="160" height="115" rx="6" fill="var(--c-amber)" fill-opacity="0.14" stroke="var(--c-amber)"/>
        <rect x="274" y="52" width="160" height="115" rx="6" fill="var(--c-green)" fill-opacity="0.14" stroke="var(--c-green)"/>
        <rect x="98" y="182" width="336" height="104" rx="6" fill="var(--c-panel2)" stroke="var(--c-border)"/>
        <polygon points="145,270 250,202 365,270" fill="var(--c-accent)" fill-opacity="0.2" stroke="var(--c-accent)" stroke-width="1.8"/>
      </g>
    </g>
    <!-- Right Curves Adjustment & Layer Stack -->
    <g transform="translate(650, 56)">
      <rect width="485" height="388" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">NON-DESTRUCTIVE CURVES &amp; MASK STACK</text>
      <!-- Animated S-Curve Histogram -->
      <rect x="28" y="54" width="428" height="136" rx="8" fill="var(--c-panel2)" stroke="var(--c-border)"/>
      <line x1="28" y1="190" x2="456" y2="54" stroke="var(--c-muted)" stroke-dasharray="4 4"/>
      <path d="M 28 190 C 160 175 310 75 456 54" fill="none" stroke="var(--c-cyan)" stroke-width="2.8">
        <animate attributeName="d" values="M 28 190 C 160 175 310 75 456 54; M 28 190 C 190 160 280 95 456 54; M 28 190 C 160 175 310 75 456 54" dur="3.8s" repeatCount="indefinite"/>
      </path>
      <g transform="translate(28, 210)" font-family="monospace" font-size="11">
        <rect width="428" height="40" rx="6" fill="var(--c-cyan)" fill-opacity="0.12" stroke="var(--c-cyan)"/>
        <text x="14" y="25" fill="var(--c-cyan)" font-weight="bold">[ADJ] Curves + Color Grading LUT</text>
        <rect y="50" width="428" height="40" rx="6" fill="var(--c-green)" fill-opacity="0.12" stroke="var(--c-green)"/>
        <text x="14" y="75" fill="var(--c-green)" font-weight="bold">[MASK] Entourage Trees &amp; Sky Blend</text>
        <rect y="100" width="428" height="40" rx="6" fill="var(--c-panel2)" stroke="var(--c-border)"/>
        <text x="14" y="125" fill="var(--c-ink)">[BASE] Raw Render + Plan Hatch Overlay</text>
      </g>
    </g>`,
  },

  // C-22: Rhino NURBS & VisualARQ — Doubly-curved shell + UV isocurves + VisualARQ IFC + Unroll
  "rhino-nurbs": {
    variant: 2,
    body: `
    <g transform="translate(54, 54)">
      <rect width="585" height="390" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">RHINO NURBS &amp; SUBD · G2 CONTINUITY SURFACE</text>
      <!-- Doubly curved NURBS roof shell + UV curves -->
      <path d="M 65 295 C 120 115 245 78 320 155 C 395 230 475 135 520 265 C 405 320 185 335 65 295 Z" fill="var(--c-cyan)" fill-opacity="0.14" stroke="var(--c-ink)" stroke-width="2.2"/>
      <!-- Animated Isocurves -->
      <path d="M 105 268 C 195 140 355 155 482 252" fill="none" stroke="var(--c-cyan)" stroke-width="1.6"/>
      <path d="M 145 288 C 225 180 345 190 448 272" fill="none" stroke="var(--c-cyan)" stroke-width="1.6"/>
      <path d="M 205 122 Q 250 225 225 312" fill="none" stroke="var(--c-accent)" stroke-width="1.6"/>
      <path d="M 320 155 Q 345 245 335 308" fill="none" stroke="var(--c-accent)" stroke-width="1.6"/>
      <!-- Control Polygon Points -->
      <polyline points="65,295 195,88 395,120 520,265" fill="none" stroke="var(--c-accent)" stroke-width="1.2" stroke-dasharray="4 3"/>
      <circle cx="195" cy="88" r="5" fill="var(--c-accent)"><animate attributeName="r" values="4;7;4" dur="2.2s" repeatCount="indefinite"/></circle>
      <circle cx="395" cy="120" r="5" fill="var(--c-accent)"><animate attributeName="r" values="7;4;7" dur="2.2s" repeatCount="indefinite"/></circle>
    </g>
    <g transform="translate(675, 64)">
      <rect width="465" height="378" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">MAKE2D · VISUALARQ BIM · UNROLL &amp; NESTING</text>
      <!-- Flattened Unrolled Panels -->
      <g transform="translate(28, 62)" stroke="var(--c-ink)" stroke-width="1.5">
        <polygon points="10,10 95,10 112,76 22,76" fill="var(--c-green)" fill-opacity="0.16"/>
        <polygon points="128,10 218,10 232,76 142,76" fill="var(--c-cyan)" fill-opacity="0.16"/>
        <polygon points="248,10 340,10 356,76 264,76" fill="var(--c-amber)" fill-opacity="0.16"/>
        <text x="10" y="100" fill="var(--c-muted)" stroke="none" font-family="monospace" font-size="10">UNROLLED DEVELOPABLE FABRICATION STRIPS</text>
      </g>
      <g transform="translate(28, 194)" font-family="monospace" font-size="11">
        <rect width="408" height="48" rx="7" fill="var(--c-panel2)" stroke="var(--c-border)"/>
        <text x="16" y="29" fill="var(--c-ink)" font-weight="bold">ZEBRA / GAUSSIAN CURVATURE CHECK</text>
        <rect y="62" width="408" height="48" rx="7" fill="var(--c-green)" fill-opacity="0.12" stroke="var(--c-green)"/>
        <text x="16" y="91" fill="var(--c-green)" font-weight="bold">VISUALARQ BIM OBJECTS → IFC 4 EXPORT</text>
      </g>
    </g>`,
  },

  // C-23: Grasshopper Parametric — Kinetic Louver Grid + Attractor Wave + Data Tree
  "grasshopper-parametric": {
    variant: 3,
    body: `
    <g transform="translate(56, 52)">
      <!-- Left: Parametric Kinetic Facade Grid reacting to Solar Attractor -->
      <rect width="580" height="390" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">GRASSHOPPER · KINETIC ATTRACTOR FACADE</text>
      <g transform="translate(48, 66)">
        <!-- Dynamic apertures across rows/cols -->
        ${[0, 1, 2, 3, 4, 5].map((col) =>
          [0, 1, 2, 3].map((row) => {
            const cx = 36 + col * 82;
            const cy = 36 + row * 68;
            const r = 10 + ((col + row) % 3) * 6;
            return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--c-green)" fill-opacity="0.16" stroke="var(--c-green)" stroke-width="1.8">
              <animate attributeName="r" values="${r - 4};${r + 6};${r - 4}" dur="${2.6 + (col * 0.25)}s" repeatCount="indefinite"/>
            </circle>`;
          }).join("")
        ).join("")}
        <!-- Sweeping Attractor Curve -->
        <path d="M 10 215 Q 240 40 470 190" fill="none" stroke="var(--c-accent)" stroke-width="2.2" stroke-dasharray="6 4">
          <animate attributeName="stroke-dashoffset" values="20;0" dur="1.8s" repeatCount="indefinite"/>
        </path>
      </g>
    </g>
    <!-- Right: Data Tree + Cluster -->
    <g transform="translate(672, 64)">
      <rect width="470" height="378" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">DATA TREES · OPTIMIZATION · CLUSTERS</text>
      <g transform="translate(24, 68)" font-family="monospace" font-size="11">
        <rect width="160" height="46" rx="8" fill="var(--c-panel2)" stroke="var(--c-green)" stroke-width="1.6"/>
        <text x="16" y="28" fill="var(--c-green)" font-weight="bold">{0;0} PanelGrid</text>
        <path d="M 160 23 C 220 23 220 82 260 82" fill="none" stroke="var(--c-green)" stroke-width="2"/>
        <rect x="260" y="54" width="162" height="58" rx="8" fill="var(--c-green)" fill-opacity="0.14" stroke="var(--c-green)" stroke-width="1.8"/>
        <text x="274" y="79" fill="var(--c-ink)" font-weight="bold">Cluster: Louver</text>
        <text x="274" y="99" fill="var(--c-green)">Solar + Fab Ready</text>
        <rect y="148" width="422" height="52" rx="8" fill="var(--c-cyan)" fill-opacity="0.1" stroke="var(--c-cyan)"/>
        <text x="16" y="179" fill="var(--c-cyan)" font-weight="bold">PARAMETRIC PANEL SCHEDULE &amp; LASER NEST</text>
        <rect y="214" width="422" height="52" rx="8" fill="var(--c-amber)" fill-opacity="0.1" stroke="var(--c-amber)"/>
        <text x="16" y="245" fill="var(--c-amber)" font-weight="bold">DAYLIGHT vs THERMAL PARETO TRADE-OFF</text>
      </g>
    </g>`,
  },

  // C-24: AI for Architects — Bounded Agent Router + Tool/API Permissions + Human Sign-Off Gate
  "ai-architecture": {
    variant: 3,
    body: `
    <g transform="translate(56, 56)">
      <rect width="1088" height="388" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="12" font-weight="bold">AI FOR ARCHITECTS · BOUNDED AGENT · TOOL USE · HUMAN VERIFICATION GATE</text>
      <!-- Stage 1: Studio Brief & Research -->
      <rect x="34" y="78" width="215" height="230" rx="10" fill="var(--c-panel2)" stroke="var(--c-cyan)" stroke-width="1.8"/>
      <text x="52" y="108" fill="var(--c-cyan)" font-family="monospace" font-size="11" font-weight="bold">01 · CONTEXT + BRIEF</text>
      <text x="52" y="144" fill="var(--c-ink)" font-family="monospace" font-size="10.5">• Client Program</text>
      <text x="52" y="168" fill="var(--c-ink)" font-family="monospace" font-size="10.5">• Building Codes</text>
      <text x="52" y="192" fill="var(--c-ink)" font-family="monospace" font-size="10.5">• Privacy Redaction</text>
      <text x="52" y="236" fill="var(--c-muted)" font-family="monospace" font-size="9.5">Source Citations Locked</text>

      <!-- Animated Flow 1->2 -->
      <line x1="249" y1="192" x2="318" y2="192" stroke="var(--c-cyan)" stroke-width="2.6" stroke-dasharray="6 4">
        <animate attributeName="stroke-dashoffset" values="20;0" dur="1.4s" repeatCount="indefinite"/>
      </line>

      <!-- Stage 2: Constrained Tool-Use Agent -->
      <rect x="318" y="78" width="235" height="230" rx="10" fill="var(--c-amber)" fill-opacity="0.1" stroke="var(--c-amber)" stroke-width="1.8"/>
      <text x="336" y="108" fill="var(--c-amber)" font-family="monospace" font-size="11" font-weight="bold">02 · BOUNDED AGENT</text>
      <text x="336" y="144" fill="var(--c-ink)" font-family="monospace" font-size="10.5">• API / MCP Tool Scope</text>
      <text x="336" y="168" fill="var(--c-ink)" font-family="monospace" font-size="10.5">• ComfyUI / Python QA</text>
      <text x="336" y="192" fill="var(--c-ink)" font-family="monospace" font-size="10.5">• Read-Only File Index</text>
      <circle cx="435" cy="255" r="22" fill="none" stroke="var(--c-amber)" stroke-width="2" stroke-dasharray="5 3">
        <animateTransform attributeName="transform" type="rotate" values="0 435 255;360 435 255" dur="8s" repeatCount="indefinite"/>
      </circle>

      <!-- Animated Flow 2->3 -->
      <line x1="553" y1="192" x2="622" y2="192" stroke="var(--c-accent)" stroke-width="2.6" stroke-dasharray="6 4">
        <animate attributeName="stroke-dashoffset" values="20;0" dur="1.4s" repeatCount="indefinite"/>
      </line>

      <!-- Stage 3: Mandatory Human Architect Gate -->
      <rect x="622" y="78" width="205" height="230" rx="10" fill="var(--c-accent)" fill-opacity="0.12" stroke="var(--c-accent)" stroke-width="2">
        <animate attributeName="fill-opacity" values="0.08;0.22;0.08" dur="2.6s" repeatCount="indefinite"/>
      </rect>
      <text x="640" y="108" fill="var(--c-accent-text)" font-family="monospace" font-size="11" font-weight="bold">03 · HUMAN GATE</text>
      <text x="640" y="146" fill="var(--c-ink)" font-family="monospace" font-size="10.5">Architect Sign-Off</text>
      <text x="640" y="172" fill="var(--c-ink)" font-family="monospace" font-size="10.5">Hallucination Check</text>
      <text x="640" y="198" fill="var(--c-ink)" font-family="monospace" font-size="10.5">IP &amp; License Audit</text>

      <!-- Flow 3->4 -->
      <line x1="827" y1="192" x2="880" y2="192" stroke="var(--c-green)" stroke-width="2.6"/>

      <!-- Stage 4: Audited Deliverable -->
      <rect x="880" y="78" width="175" height="230" rx="10" fill="var(--c-green)" fill-opacity="0.12" stroke="var(--c-green)" stroke-width="1.8"/>
      <text x="896" y="108" fill="var(--c-green)" font-family="monospace" font-size="11" font-weight="bold">04 · DELIVERABLE</text>
      <text x="896" y="148" fill="var(--c-ink)" font-family="monospace" font-size="10.5">• Brief Summary</text>
      <text x="896" y="174" fill="var(--c-ink)" font-family="monospace" font-size="10.5">• QA Checklist</text>
      <text x="896" y="200" fill="var(--c-ink)" font-family="monospace" font-size="10.5">• Verified Output</text>
    </g>`,
  },

  // C-25: Architecture Office Management — Project Gantt Timeline + Scope/Fee Governance
  "architecture-office-management": {
    variant: 1,
    body: `
    <g transform="translate(56, 56)">
      <rect width="635" height="420" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="12" font-weight="bold">ARCHITECTURE PRACTICE · DELIVERY GANTT &amp; SCOPE</text>
      <!-- Gantt Phase Bars -->
      <g transform="translate(28, 72)" font-family="monospace" font-size="10.5">
        <text x="0" y="20" fill="var(--c-ink)">01 BRIEF &amp; FEE PROPOSAL</text>
        <rect x="195" y="4" width="120" height="24" rx="5" fill="var(--c-cyan)"/>
        <text x="0" y="68" fill="var(--c-ink)">02 CONCEPT &amp; SCHEMATIC</text>
        <rect x="255" y="52" width="150" height="24" rx="5" fill="var(--c-green)"/>
        <text x="0" y="116" fill="var(--c-ink)">03 DEVELOPED &amp; BIM COORD</text>
        <rect x="335" y="100" width="165" height="24" rx="5" fill="var(--c-amber)"/>
        <text x="0" y="164" fill="var(--c-ink)">04 PHASE-2 TENDER PACK</text>
        <rect x="425" y="148" width="145" height="24" rx="5" fill="var(--c-accent)"/>
        <text x="0" y="212" fill="var(--c-ink)">05 SITE SUPERVISION &amp; QA</text>
        <rect x="470" y="196" width="110" height="24" rx="5" fill="var(--c-ink)" fill-opacity="0.72"/>
        <!-- Animated Milestone Cursor -->
        <line x1="390" y1="0" x2="390" y2="245" stroke="var(--c-accent)" stroke-width="2" stroke-dasharray="5 3">
          <animate attributeName="x1" values="280;480;280" dur="6s" repeatCount="indefinite"/>
          <animate attributeName="x2" values="280;480;280" dur="6s" repeatCount="indefinite"/>
        </line>
      </g>
      <text x="28" y="376" fill="var(--c-muted)" font-family="monospace" font-size="10">RIBA STAGES · CHANGE ORDERS · CLIENT SIGN-OFF</text>
    </g>
    <g transform="translate(725, 74)">
      <rect width="415" height="384" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">STUDIO RESOURCE &amp; MARGIN RING</text>
      <!-- Animated Donut Ring -->
      <circle cx="207" cy="182" r="78" fill="none" stroke="var(--c-track)" stroke-width="22"/>
      <circle cx="207" cy="182" r="78" fill="none" stroke="var(--c-green)" stroke-width="22" stroke-dasharray="285 490">
        <animate attributeName="stroke-dasharray" values="250 490;320 490;250 490" dur="4.2s" repeatCount="indefinite"/>
      </circle>
      <circle cx="207" cy="182" r="78" fill="none" stroke="var(--c-cyan)" stroke-width="22" stroke-dasharray="120 490" stroke-dashoffset="-295"/>
      <text x="207" y="178" text-anchor="middle" fill="var(--c-ink)" font-family="monospace" font-size="22" font-weight="bold">92%</text>
      <text x="207" y="198" text-anchor="middle" fill="var(--c-muted)" font-family="monospace" font-size="10">ON-TIME HANDOFF</text>
      <text x="24" y="336" fill="var(--c-muted)" font-family="monospace" font-size="10">CONTRACT SCOPE · STUDIO KPI · ARCHIVE</text>
    </g>`,
  },

  // Companion #26: Excel Smart Takeoff
  "excel-smart-takeoff": {
    variant: 1,
    body: `
    <g transform="translate(56, 56)">
      <rect width="600" height="388" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">SMART BOQ WORKBOOK · =SUMIFS(REVIT_QTY)</text>
      <g transform="translate(24, 58)" stroke="var(--c-border)" stroke-width="1" font-family="monospace" font-size="10.5">
        <rect width="552" height="34" fill="var(--c-panel2)"/>
        <text x="14" y="21" fill="var(--c-muted)">ITEM</text><text x="180" y="21" fill="var(--c-muted)">UNIT</text><text x="275" y="21" fill="var(--c-muted)">QTY</text><text x="395" y="21" fill="var(--c-muted)">SUBTOTAL</text>
        <rect y="36" width="552" height="44" fill="var(--c-green)" fill-opacity="0.08"/>
        <text x="14" y="63" fill="var(--c-ink)">Concrete C30</text><text x="180" y="63" fill="var(--c-ink)">m³</text><text x="275" y="63" fill="var(--c-green)" font-weight="bold">412.5</text><text x="395" y="63" fill="var(--c-ink)">AUTO-LINK</text>
        <rect y="82" width="552" height="44" fill="none"/>
        <text x="14" y="109" fill="var(--c-ink)">Rebar Steel</text><text x="180" y="109" fill="var(--c-ink)">kg</text><text x="275" y="109" fill="var(--c-cyan)" font-weight="bold">48,920</text><text x="395" y="109" fill="var(--c-ink)">XLOOKUP</text>
        <rect y="128" width="552" height="44" fill="none"/>
        <text x="14" y="155" fill="var(--c-ink)">Facade Glazing</text><text x="180" y="155" fill="var(--c-ink)">m²</text><text x="275" y="155" fill="var(--c-amber)" font-weight="bold">635.0</text><text x="395" y="155" fill="var(--c-ink)">PIVOT SYNC</text>
        <!-- Active gliding selector box -->
        <rect x="260" y="36" width="110" height="44" fill="none" stroke="var(--c-green)" stroke-width="2.4">
          <animate attributeName="y" values="36;82;128;36" dur="4.8s" repeatCount="indefinite"/>
        </rect>
      </g>
    </g>
    <g transform="translate(690, 74)">
      <rect width="450" height="368" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="11.5" font-weight="bold">COST BREAKDOWN · BIM TO BOQ</text>
      <g transform="translate(36, 90)">
        <rect x="0" y="90" width="68" height="145" rx="6" fill="var(--c-green)" fill-opacity="0.75"/>
        <rect x="96" y="45" width="68" height="190" rx="6" fill="var(--c-cyan)" fill-opacity="0.75">
          <animate attributeName="height" values="175;200;175" dur="3.4s" repeatCount="indefinite"/>
        </rect>
        <rect x="192" y="120" width="68" height="115" rx="6" fill="var(--c-amber)" fill-opacity="0.75"/>
        <rect x="288" y="75" width="68" height="160" rx="6" fill="var(--c-accent)" fill-opacity="0.75"/>
        <line x1="-10" y1="236" x2="375" y2="236" stroke="var(--c-ink)" stroke-width="1.6"/>
      </g>
    </g>`,
  },

  // Companion #27: B2B Automation — Multi-station Office Standardization Hub
  "b2b-automation": {
    variant: 3,
    body: `
    <g transform="translate(56, 56)">
      <rect width="1088" height="388" rx="12" fill="var(--c-panel)" stroke="var(--c-border)" stroke-width="1.5"/>
      <text x="24" y="34" fill="var(--c-ink)" font-family="monospace" font-size="12" font-weight="bold">B2B OFFICE PIPELINE · STANDARDS · TEMPLATES · AUTOMATED QA</text>
      <!-- Central Hub -->
      <circle cx="544" cy="205" r="74" fill="var(--c-cyan)" fill-opacity="0.12" stroke="var(--c-cyan)" stroke-width="2.4"/>
      <circle cx="544" cy="205" r="46" fill="none" stroke="var(--c-accent)" stroke-width="2" stroke-dasharray="6 4">
        <animateTransform attributeName="transform" type="rotate" values="0 544 205;360 544 205" dur="10s" repeatCount="indefinite"/>
      </circle>
      <text x="544" y="201" text-anchor="middle" fill="var(--c-ink)" font-family="monospace" font-size="11" font-weight="bold">OFFICE</text>
      <text x="544" y="218" text-anchor="middle" fill="var(--c-cyan)" font-family="monospace" font-size="10">CORE HUB</text>
      <!-- Four Studio Satellites -->
      <line x1="255" y1="125" x2="470" y2="188" stroke="var(--c-ink)" stroke-dasharray="5 4"/>
      <line x1="255" y1="295" x2="470" y2="222" stroke="var(--c-ink)" stroke-dasharray="5 4"/>
      <line x1="835" y1="125" x2="618" y2="188" stroke="var(--c-ink)" stroke-dasharray="5 4"/>
      <line x1="835" y1="295" x2="618" y2="222" stroke="var(--c-ink)" stroke-dasharray="5 4"/>

      <rect x="44" y="84" width="212" height="78" rx="8" fill="var(--c-panel2)" stroke="var(--c-border)"/>
      <text x="60" y="114" fill="var(--c-accent-text)" font-family="monospace" font-size="11" font-weight="bold">CAD DWT &amp; SHEET SET</text>
      <text x="60" y="136" fill="var(--c-muted)" font-family="monospace" font-size="9.5">Standard Layers &amp; Scripts</text>

      <rect x="44" y="254" width="212" height="78" rx="8" fill="var(--c-panel2)" stroke="var(--c-border)"/>
      <text x="60" y="284" fill="var(--c-cyan)" font-family="monospace" font-size="11" font-weight="bold">REVIT SHARED PARAMS</text>
      <text x="60" y="306" fill="var(--c-muted)" font-family="monospace" font-size="9.5">Office Template &amp; Families</text>

      <rect x="835" y="84" width="212" height="78" rx="8" fill="var(--c-panel2)" stroke="var(--c-border)"/>
      <text x="851" y="114" fill="var(--c-green)" font-family="monospace" font-size="11" font-weight="bold">DYNAMO BATCH QA/QC</text>
      <text x="851" y="136" fill="var(--c-muted)" font-family="monospace" font-size="9.5">Automated Model Audits</text>

      <rect x="835" y="254" width="212" height="78" rx="8" fill="var(--c-panel2)" stroke="var(--c-border)"/>
      <text x="851" y="284" fill="var(--c-amber)" font-family="monospace" font-size="11" font-weight="bold">GOVERNED AI PROMPTS</text>
      <text x="851" y="306" fill="var(--c-muted)" font-family="monospace" font-size="9.5">B2B Documentation SOP</text>
    </g>`,
  },
};

fs.mkdirSync(OUT_DIR, { recursive: true });
let count = 0;
for (const [slug, cfg] of Object.entries(SCENES)) {
  const svg = wrapCourseSvg(slug, cfg.body, cfg.variant);
  fs.writeFileSync(path.join(OUT_DIR, `${slug}.svg`), svg, "utf8");
  count++;
}
console.log(`✅ Generated ${count} unique animated course SVGs in ${OUT_DIR}`);
