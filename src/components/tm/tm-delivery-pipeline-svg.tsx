"use client";

import * as React from "react";
import { useSafeReducedMotion } from "@/hooks/use-safe-reduced-motion";

/* ═══════════════════════════════════════════════════════════════════════════
   TmDeliveryPipelineSvg — Pure SVG 3D Isometric Digital Automation Pipeline
   ───────────────────────────────────────────────────────────────────────────
   Zero Three.js — uses true 30° isometric projection, extruded 3D prism faces,
   native SVG <animateMotion> telemetry packets, CSS GPU float/scan keyframes,
   and theme-adaptive CSS variables (light & dark compatible).
   ═══════════════════════════════════════════════════════════════════════════ */

export type PipelineNodeId = 0 | 1 | 2 | 3 | 4;

type Props = {
  activeStep: PipelineNodeId;
  onSelectStep: (idx: PipelineNodeId) => void;
  fa: boolean;
  labels: readonly {
    num: string;
    short: string;
  }[];
};

const NODE_COORDS: readonly { x: number; y: number }[] = [
  { x: 145, y: 318 },
  { x: 382, y: 260 },
  { x: 620, y: 214 },
  { x: 858, y: 260 },
  { x: 1095, y: 318 },
];

/** Helper returning 3 isometric faces for an extruded 3D box centered horizontally at (cx, topY) */
function isoBoxPaths(cx: number, topY: number, rx: number, ry: number, h: number) {
  const top = `M ${cx} ${topY - ry} L ${cx + rx} ${topY} L ${cx} ${topY + ry} L ${cx - rx} ${topY} Z`;
  const left = `M ${cx - rx} ${topY} L ${cx} ${topY + ry} L ${cx} ${topY + ry + h} L ${cx - rx} ${topY + h} Z`;
  const right = `M ${cx} ${topY + ry} L ${cx + rx} ${topY} L ${cx + rx} ${topY + h} L ${cx} ${topY + ry + h} Z`;
  return { top, left, right };
}

export function TmDeliveryPipelineSvg({ activeStep, onSelectStep, fa, labels }: Props) {
  const reduced = useSafeReducedMotion();

  const circuitPathMain =
    "M 145 318 L 264 289 L 382 260 L 501 237 L 620 214 L 739 237 L 858 260 L 976 289 L 1095 318";
  const circuitPathAuxA =
    "M 145 334 L 264 305 L 382 276 L 501 253 L 620 230 L 739 253 L 858 276 L 976 305 L 1095 334";

  return (
    <svg
      viewBox="0 0 1240 480"
      className="tm-pipeline-svg"
      role="img"
      aria-label={
        fa
          ? "مسیر سه‌بعدی اتوماسیون دیجیتال خدمات دفتر نیله از درخواست تا تحویل"
          : "3D isometric digital automation pipeline from request intake to final delivery"
      }
    >
      <defs>
        <pattern id="tm-iso-grid" width="60" height="34.64" patternUnits="userSpaceOnUse">
          <path
            d="M 30 0 L 60 17.32 L 30 34.64 L 0 17.32 Z"
            fill="none"
            stroke="var(--tm-hairline)"
            strokeWidth="0.7"
          />
        </pattern>
        <radialGradient id="tm-node-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--tm-main)" stopOpacity="0.28" />
          <stop offset="65%" stopColor="var(--tm-main)" stopOpacity="0.06" />
          <stop offset="100%" stopColor="var(--tm-main)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tm-beam-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--tm-dark)" stopOpacity="0.25" />
          <stop offset="50%" stopColor="var(--tm-main)" stopOpacity="0.95" />
          <stop offset="100%" stopColor="var(--tm-dark)" stopOpacity="0.25" />
        </linearGradient>
      </defs>

      {/* 1. First rect directly matches section > div > div > svg > rect theme surface */}
      <rect width="1240" height="480" fill="var(--tm-white)" />
      <rect width="1240" height="480" fill="url(#tm-iso-grid)" opacity="0.65" />

      {/* Ground Horizon Datum Lines */}
      <g stroke="var(--tm-hairline)" strokeWidth="1" fill="none">
        <line x1="36" y1="422" x2="1204" y2="422" />
        <path d="M 80 398 L 620 112 L 1160 398" strokeDasharray="4 6" opacity="0.55" />
      </g>

      {/* 2. Raised 3D Isometric Circuit Rails & Telemetry Packets */}
      <g fill="none">
        {/* Shadow / depth channel underneath main bus */}
        <path
          d={circuitPathAuxA}
          stroke="var(--tm-border-strong)"
          strokeWidth="2"
          opacity="0.45"
        />
        <path
          d={circuitPathMain}
          stroke="var(--tm-light)"
          strokeWidth="12"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d={circuitPathMain}
          stroke="var(--tm-dark)"
          strokeOpacity="0.38"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d={circuitPathMain}
          className={!reduced ? "tm-svg-dash-slow" : undefined}
          stroke="url(#tm-beam-grad)"
          strokeWidth="2.4"
          strokeDasharray="10 14"
          strokeLinejoin="round"
        />

        {/* Vertical Bus Anchors under midpoint waypoints */}
        {[264, 501, 739, 976].map((mx, k) => {
          const my = k === 0 || k === 3 ? 289 : 237;
          return (
            <line
              key={mx}
              x1={mx}
              y1={my}
              x2={mx}
              y2={my + 26}
              stroke="var(--tm-hairline)"
              strokeWidth="1.2"
              strokeDasharray="2 3"
            />
          );
        })}

        {/* Continuous 3D Telemetry Cubes gliding along the bus */}
        {!reduced && (
          <>
            <g>
              <animateMotion dur="5.8s" repeatCount="indefinite" path={circuitPathMain} />
              <polygon points="0,-7 8,-3 0,1 -8,-3" fill="var(--tm-main)" />
              <polygon points="-8,-3 0,1 0,7 -8,3" fill="var(--tm-main-dark)" />
              <polygon points="0,1 8,-3 8,3 0,7" fill="var(--tm-darkest)" />
            </g>
            <g>
              <animateMotion dur="5.8s" begin="-2.9s" repeatCount="indefinite" path={circuitPathMain} />
              <polygon points="0,-6 7,-2 0,2 -7,-2" fill="var(--tm-darkest)" />
              <polygon points="-7,-2 0,2 0,7 -7,3" fill="var(--tm-dark)" />
              <polygon points="0,2 7,-2 7,3 0,7" fill="var(--tm-main)" />
            </g>
          </>
        )}
      </g>

      {/* 3. Active Stage Volumetric Spotlight */}
      <ellipse
        cx={NODE_COORDS[activeStep].x}
        cy={NODE_COORDS[activeStep].y + 18}
        rx="98"
        ry="52"
        fill="url(#tm-node-glow)"
        style={{ transition: "cx 0.45s ease, cy 0.45s ease" }}
      />

      {/* ═══════════════ NODE 01: REQUEST INTAKE ═══════════════ */}
      <g
        className="tm-pipeline-node"
        onClick={() => onSelectStep(0)}
        role="button"
        tabIndex={0}
        aria-label={labels[0]?.short}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelectStep(0);
          }
        }}
      >
        {(() => {
          const cx = 145;
          const cy = 318;
          const isActive = activeStep === 0;
          const base = isoBoxPaths(cx, cy, 58, 30, 18);
          const tablet = isoBoxPaths(cx, cy - 38, 36, 19, 8);
          return (
            <>
              {/* Plinth */}
              <path d={base.left} fill="var(--tm-lighter)" stroke="var(--tm-darkest)" strokeWidth="1.2" />
              <path d={base.right} fill="var(--tm-light)" stroke="var(--tm-darkest)" strokeWidth="1.2" />
              <path
                d={base.top}
                fill="var(--tm-card-surface)"
                stroke={isActive ? "var(--tm-main)" : "var(--tm-darkest)"}
                strokeWidth={isActive ? "2" : "1.2"}
              />
              {/* Floating Isometric Brief Slab */}
              <g className={!reduced ? "tm-svg-float-slow" : undefined}>
                <path d={tablet.left} fill="var(--tm-lighter)" stroke="var(--tm-darkest)" strokeWidth="1.15" />
                <path d={tablet.right} fill="var(--tm-light)" stroke="var(--tm-darkest)" strokeWidth="1.15" />
                <path d={tablet.top} fill="var(--tm-white)" stroke="var(--tm-darkest)" strokeWidth="1.25" />
                {/* Architectural intake glyph lines on tablet top */}
                <line x1={cx - 18} y1={cy - 40} x2={cx + 6} y2={cy - 52} stroke="var(--tm-main)" strokeWidth="2" />
                <line x1={cx - 10} y1={cy - 34} x2={cx + 18} y2={cy - 48} stroke="var(--tm-dark)" strokeWidth="1.3" />
                <line x1={cx - 2} y1={cy - 28} x2={cx + 16} y2={cy - 37} stroke="var(--tm-dark)" strokeWidth="1.3" />
              </g>
              {/* Beacon Signal Ring */}
              <ellipse
                cx={cx}
                cy={cy - 76}
                rx="16"
                ry="8.5"
                fill="none"
                stroke="var(--tm-main)"
                strokeWidth="1.5"
                className={!reduced ? "tm-svg-beacon-ring" : undefined}
                style={{ transformOrigin: `${cx}px ${cy - 76}px` }}
              />
              <circle cx={cx} cy={cy - 76} r="4.5" fill="var(--tm-main)" />
            </>
          );
        })()}
      </g>

      {/* ═══════════════ NODE 02: SMART SCOPE & CODE AUDIT ═══════════════ */}
      <g
        className="tm-pipeline-node"
        onClick={() => onSelectStep(1)}
        role="button"
        tabIndex={0}
        aria-label={labels[1]?.short}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelectStep(1);
          }
        }}
      >
        {(() => {
          const cx = 382;
          const cy = 260;
          const isActive = activeStep === 1;
          const base = isoBoxPaths(cx, cy, 58, 30, 18);
          const colL = isoBoxPaths(cx - 34, cy - 64, 9, 5, 62);
          const colR = isoBoxPaths(cx + 34, cy - 64, 9, 5, 62);
          const lintel = isoBoxPaths(cx, cy - 72, 46, 22, 10);
          return (
            <>
              <path d={base.left} fill="var(--tm-lighter)" stroke="var(--tm-darkest)" strokeWidth="1.2" />
              <path d={base.right} fill="var(--tm-light)" stroke="var(--tm-darkest)" strokeWidth="1.2" />
              <path
                d={base.top}
                fill="var(--tm-card-surface)"
                stroke={isActive ? "var(--tm-main)" : "var(--tm-darkest)"}
                strokeWidth={isActive ? "2" : "1.2"}
              />
              {/* Floorplan CAD matrix inside scanner portal */}
              <polygon
                points={`${cx},${cy - 18} ${cx + 30},${cy - 2} ${cx},${cy + 14} ${cx - 30},${cy - 2}`}
                fill="var(--tm-white)"
                stroke="var(--tm-dark)"
                strokeWidth="1"
              />
              {/* Left & Right Portal Columns */}
              <path d={colL.left} fill="var(--tm-lighter)" stroke="var(--tm-darkest)" strokeWidth="1.1" />
              <path d={colL.right} fill="var(--tm-light)" stroke="var(--tm-darkest)" strokeWidth="1.1" />
              <path d={colR.left} fill="var(--tm-lighter)" stroke="var(--tm-darkest)" strokeWidth="1.1" />
              <path d={colR.right} fill="var(--tm-light)" stroke="var(--tm-darkest)" strokeWidth="1.1" />
              {/* Moving Laser Audit Plane */}
              <g className={!reduced ? "tm-svg-float-reverse" : undefined}>
                <polygon
                  points={`${cx},${cy - 48} ${cx + 30},${cy - 33} ${cx},${cy - 18} ${cx - 30},${cy - 33}`}
                  fill="var(--tm-main)"
                  fillOpacity="0.18"
                  stroke="var(--tm-main)"
                  strokeWidth="1.6"
                />
              </g>
              {/* Overhead Scanner Lintel */}
              <path d={lintel.left} fill="var(--tm-lighter)" stroke="var(--tm-darkest)" strokeWidth="1.2" />
              <path d={lintel.right} fill="var(--tm-light)" stroke="var(--tm-darkest)" strokeWidth="1.2" />
              <path d={lintel.top} fill="var(--tm-card-surface)" stroke="var(--tm-darkest)" strokeWidth="1.2" />
              <circle cx={cx} cy={cy - 72} r="3.8" fill="var(--tm-main)" />
            </>
          );
        })()}
      </g>

      {/* ═══════════════ NODE 03: BIM & PARAMETRIC ENGINE (CENTERPIECE) ═══════════════ */}
      <g
        className="tm-pipeline-node"
        onClick={() => onSelectStep(2)}
        role="button"
        tabIndex={0}
        aria-label={labels[2]?.short}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelectStep(2);
          }
        }}
      >
        {(() => {
          const cx = 620;
          const cy = 214;
          const isActive = activeStep === 2;
          const base = isoBoxPaths(cx, cy, 66, 34, 20);
          const slab1 = isoBoxPaths(cx, cy - 30, 44, 23, 11);
          const slab2 = isoBoxPaths(cx, cy - 66, 40, 21, 11);
          const crown = isoBoxPaths(cx, cy - 104, 34, 18, 9);
          return (
            <>
              {/* Base Plinth */}
              <path d={base.left} fill="var(--tm-lighter)" stroke="var(--tm-darkest)" strokeWidth="1.3" />
              <path d={base.right} fill="var(--tm-light)" stroke="var(--tm-darkest)" strokeWidth="1.3" />
              <path
                d={base.top}
                fill="var(--tm-card-surface)"
                stroke={isActive ? "var(--tm-main)" : "var(--tm-darkest)"}
                strokeWidth={isActive ? "2.2" : "1.3"}
              />

              {/* Exploded Vertical Structural Axis Guides */}
              <g stroke="var(--tm-main)" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 3">
                <line x1={cx - 34} y1={cy} x2={cx - 34} y2={cy - 104} />
                <line x1={cx + 34} y1={cy} x2={cx + 34} y2={cy - 104} />
                <line x1={cx} y1={cy + 18} x2={cx} y2={cy - 122} />
              </g>

              {/* Layer 1: Structural Base Slab */}
              <path d={slab1.left} fill="var(--tm-lighter)" stroke="var(--tm-darkest)" strokeWidth="1.2" />
              <path d={slab1.right} fill="var(--tm-light)" stroke="var(--tm-darkest)" strokeWidth="1.2" />
              <path d={slab1.top} fill="var(--tm-white)" stroke="var(--tm-darkest)" strokeWidth="1.2" />

              {/* Layer 2: Floating Federated BIM Core */}
              <g className={!reduced ? "tm-svg-float-slow" : undefined}>
                <path d={slab2.left} fill="var(--tm-lighter)" stroke="var(--tm-darkest)" strokeWidth="1.2" />
                <path d={slab2.right} fill="var(--tm-light)" stroke="var(--tm-darkest)" strokeWidth="1.2" />
                <path d={slab2.top} fill="var(--tm-card-surface)" stroke="var(--tm-main)" strokeWidth="1.6" />
              </g>

              {/* Layer 3: Parametric Canopy & Spinning Datum Ring */}
              <g className={!reduced ? "tm-svg-float-reverse" : undefined}>
                <path d={crown.left} fill="var(--tm-lighter)" stroke="var(--tm-darkest)" strokeWidth="1.2" />
                <path d={crown.right} fill="var(--tm-light)" stroke="var(--tm-darkest)" strokeWidth="1.2" />
                <path d={crown.top} fill="var(--tm-white)" stroke="var(--tm-darkest)" strokeWidth="1.3" />
                <ellipse
                  cx={cx}
                  cy={cy - 128}
                  rx="24"
                  ry="12"
                  fill="none"
                  stroke="var(--tm-main)"
                  strokeWidth="1.5"
                  strokeDasharray="6 4"
                  className={!reduced ? "tm-svg-dash-slow" : undefined}
                />
                <circle cx={cx} cy={cy - 128} r="4.5" fill="var(--tm-main)" />
              </g>
            </>
          );
        })()}
      </g>

      {/* ═══════════════ NODE 04: CLASH QC & AI VERIFICATION ═══════════════ */}
      <g
        className="tm-pipeline-node"
        onClick={() => onSelectStep(3)}
        role="button"
        tabIndex={0}
        aria-label={labels[3]?.short}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelectStep(3);
          }
        }}
      >
        {(() => {
          const cx = 858;
          const cy = 260;
          const isActive = activeStep === 3;
          const base = isoBoxPaths(cx, cy, 58, 30, 18);
          const prism = isoBoxPaths(cx, cy - 48, 28, 15, 30);
          return (
            <>
              <path d={base.left} fill="var(--tm-lighter)" stroke="var(--tm-darkest)" strokeWidth="1.2" />
              <path d={base.right} fill="var(--tm-light)" stroke="var(--tm-darkest)" strokeWidth="1.2" />
              <path
                d={base.top}
                fill="var(--tm-card-surface)"
                stroke={isActive ? "var(--tm-main)" : "var(--tm-darkest)"}
                strokeWidth={isActive ? "2" : "1.2"}
              />

              {/* Dual Intersecting MEP / Structural Axis Vectors */}
              <line x1={cx - 46} y1={cy - 38} x2={cx + 46} y2={cy - 12} stroke="var(--tm-dark)" strokeWidth="2.2" />
              <line x1={cx - 46} y1={cy - 12} x2={cx + 46} y2={cy - 38} stroke="var(--tm-main)" strokeWidth="2.2" />

              {/* Verification Prism */}
              <g className={!reduced ? "tm-svg-float-slow" : undefined}>
                <path
                  d={prism.left}
                  fill="var(--tm-white)"
                  fillOpacity="0.88"
                  stroke="var(--tm-darkest)"
                  strokeWidth="1.3"
                />
                <path
                  d={prism.right}
                  fill="var(--tm-lighter)"
                  fillOpacity="0.92"
                  stroke="var(--tm-darkest)"
                  strokeWidth="1.3"
                />
                <path
                  d={prism.top}
                  fill="var(--tm-card-surface)"
                  stroke="var(--tm-main)"
                  strokeWidth="1.8"
                />
                {/* Checkmark Vector inside Verification Top Face */}
                <path
                  d={`M ${cx - 10} ${cy - 48} L ${cx - 3} ${cy - 43} L ${cx + 12} ${cy - 53}`}
                  fill="none"
                  stroke="var(--tm-main)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            </>
          );
        })()}
      </g>

      {/* ═══════════════ NODE 05: SHOP DOCS & FINAL HANDOVER ═══════════════ */}
      <g
        className="tm-pipeline-node"
        onClick={() => onSelectStep(4)}
        role="button"
        tabIndex={0}
        aria-label={labels[4]?.short}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelectStep(4);
          }
        }}
      >
        {(() => {
          const cx = 1095;
          const cy = 318;
          const isActive = activeStep === 4;
          const base = isoBoxPaths(cx, cy, 58, 30, 18);
          const sheet1 = isoBoxPaths(cx, cy - 16, 40, 21, 5);
          const sheet2 = isoBoxPaths(cx, cy - 26, 38, 20, 5);
          const monolith = isoBoxPaths(cx, cy - 72, 22, 12, 42);
          return (
            <>
              <path d={base.left} fill="var(--tm-lighter)" stroke="var(--tm-darkest)" strokeWidth="1.2" />
              <path d={base.right} fill="var(--tm-light)" stroke="var(--tm-darkest)" strokeWidth="1.2" />
              <path
                d={base.top}
                fill="var(--tm-card-surface)"
                stroke={isActive ? "var(--tm-main)" : "var(--tm-darkest)"}
                strokeWidth={isActive ? "2" : "1.2"}
              />

              {/* Stacked Blueprint Documentation Folios */}
              <path d={sheet1.left} fill="var(--tm-lighter)" stroke="var(--tm-darkest)" strokeWidth="1" />
              <path d={sheet1.right} fill="var(--tm-light)" stroke="var(--tm-darkest)" strokeWidth="1" />
              <path d={sheet1.top} fill="var(--tm-white)" stroke="var(--tm-darkest)" strokeWidth="1" />
              <path d={sheet2.left} fill="var(--tm-lighter)" stroke="var(--tm-darkest)" strokeWidth="1" />
              <path d={sheet2.right} fill="var(--tm-light)" stroke="var(--tm-darkest)" strokeWidth="1" />
              <path d={sheet2.top} fill="var(--tm-white)" stroke="var(--tm-darkest)" strokeWidth="1" />

              {/* Delivered Architectural Monolith */}
              <g className={!reduced ? "tm-svg-float-reverse" : undefined}>
                <path d={monolith.left} fill="var(--tm-white)" stroke="var(--tm-darkest)" strokeWidth="1.3" />
                <path d={monolith.right} fill="var(--tm-light)" stroke="var(--tm-darkest)" strokeWidth="1.3" />
                <path d={monolith.top} fill="var(--tm-main)" stroke="var(--tm-darkest)" strokeWidth="1.3" />
                <line x1={cx - 12} y1={cy - 54} x2={cx - 12} y2={cy - 26} stroke="var(--tm-hairline)" strokeWidth="1.2" />
                <line x1={cx + 12} y1={cy - 54} x2={cx + 12} y2={cy - 26} stroke="var(--tm-hairline)" strokeWidth="1.2" />
              </g>
            </>
          );
        })()}
      </g>

      {/* 4. Calibrated Station Anchors Below Each 3D Plinth */}
      {NODE_COORDS.map((pos, idx) => {
        const nodeIdx = idx as PipelineNodeId;
        const active = activeStep === nodeIdx;
        const lbl = labels[nodeIdx];
        return (
          <g
            key={pos.x}
            className="tm-pipeline-node"
            onClick={() => onSelectStep(nodeIdx)}
          >
            <line
              x1={pos.x}
              y1={pos.y + 52}
              x2={pos.x}
              y2={394}
              stroke={active ? "var(--tm-main)" : "var(--tm-hairline)"}
              strokeWidth={active ? "1.6" : "1"}
              strokeDasharray={active ? undefined : "3 3"}
            />
            <circle
              cx={pos.x}
              cy={398}
              r={active ? "5" : "3.2"}
              fill={active ? "var(--tm-main)" : "var(--tm-dark)"}
            />
            <text
              x={pos.x}
              y={416}
              textAnchor="middle"
              fill={active ? "var(--tm-main)" : "var(--tm-muted)"}
              fontSize="11"
              fontWeight="600"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {lbl?.num}
            </text>
            <text
              x={pos.x}
              y={442}
              textAnchor="middle"
              fill={active ? "var(--tm-darkest)" : "var(--tm-dark)"}
              fontSize="12.5"
              fontWeight={active ? "600" : "500"}
            >
              {lbl?.short}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
