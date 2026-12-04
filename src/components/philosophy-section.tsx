"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { SplitText } from "./split-text";
import { useLang } from "./language-provider";
import { toFaDigits } from "@/lib/i18n";
import { useSafeReducedMotion } from "@/hooks/use-safe-reduced-motion";

export function PhilosophySection() {
  const { lang, t, isRTL } = useLang();
  const ref = useRef<HTMLElement>(null);
  const reduced = useSafeReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [32, -32]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.55, 1, 1, 0.55]);

  return (
    <section
      id="philosophy"
      data-sphere-chapter="philosophy"
      ref={ref}
      className="relative py-24 sm:py-36 overflow-hidden border-t border-border/60 bg-transparent"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 relative z-10">
        {/* Clean editorial section label */}
        <div className="mb-12 sm:mb-16 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-mono tabular-nums">{lang === "fa" ? "۰۳" : "03"}</span>
          <span aria-hidden>·</span>
          <span>{t.philosophy.label}</span>
        </div>

        {/* Architectural manifesto + live Tehran studio time */}
        <motion.div
          style={reduced ? undefined : { y, opacity }}
          className="max-w-4xl mx-auto text-center"
        >
          {t.philosophy.linesA.map((line, i) => (
            <QuoteLine key={`a-${i}`} text={line} />
          ))}

          {/* Parenthesized live studio clock flanking analog second-hand clock */}
          <div dir="ltr" className="my-6 sm:my-10 flex items-center justify-center gap-3 sm:gap-6">
            <ParenPart text="(" />
            <div className="flex items-center gap-3 sm:gap-5">
              <LiveHour fa={lang === "fa"} />
              <div className="text-3xl sm:text-5xl md:text-6xl font-medium text-muted-foreground">
                :
              </div>
              <div
                className="relative w-16 sm:w-22 h-20 sm:h-28 rounded border border-border bg-foreground text-background flex items-center justify-center overflow-hidden"
                aria-hidden
              >
                <AnalogTehranClock reduced={reduced} />
              </div>
              <div className="text-3xl sm:text-5xl md:text-6xl font-medium text-muted-foreground">
                :
              </div>
              <LiveMinute fa={lang === "fa"} />
            </div>
            <ParenPart text=")" />
          </div>

          {t.philosophy.linesB.map((line, i) => (
            <QuoteLine
              key={`b-${i}`}
              text={line}
              muted={i < t.philosophy.linesB.length - 1}
            />
          ))}

          <p className="mt-8 text-xs text-muted-foreground">
            {isRTL ? "ساعت ایران · طراحی محاسباتی و آموزش معماری" : "Iran Standard Time · Architectural Education & Computation"}
          </p>
        </motion.div>
      </div>
    </section>
  );
}

function getTehranClockParts(now: Date): { h: number; m: number; s: number; ms: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tehran",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hour12: false,
  }).formatToParts(now);

  const lookup = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);

  return {
    h: lookup("hour") % 24,
    m: lookup("minute") % 60,
    s: lookup("second") % 60,
    ms: now.getMilliseconds(),
  };
}

function AnalogTehranClock({ reduced }: { reduced: boolean }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const hourRef = useRef<SVGLineElement>(null);
  const minuteRef = useRef<SVGLineElement>(null);
  const secondRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    let rafId = 0;
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let visible = true;

    const update = () => {
      const { h, m, s, ms } = getTehranClockParts(new Date());
      const smoothSec = reduced ? s : s + ms / 1000;
      const minute = (m + smoothSec / 60) * 6;
      const hour = ((h % 12) + m / 60 + s / 3600) * 30;
      const second = smoothSec * 6;
      hourRef.current?.setAttribute("transform", `rotate(${hour.toFixed(2)} 40 55)`);
      minuteRef.current?.setAttribute("transform", `rotate(${minute.toFixed(2)} 40 55)`);
      secondRef.current?.setAttribute("transform", `rotate(${second.toFixed(2)} 40 55)`);
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };

    const startLoop = () => {
      stopLoop();
      update();
      if (!visible || document.hidden) return;
      if (reduced) {
        intervalId = setInterval(update, 1000);
      } else {
        const loop = () => {
          if (!visible || document.hidden) {
            rafId = 0;
            return;
          }
          update();
          rafId = requestAnimationFrame(loop);
        };
        rafId = requestAnimationFrame(loop);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 },
    );
    io.observe(svgEl);

    const onVis = () => {
      if (!document.hidden && visible) startLoop();
      else stopLoop();
    };
    document.addEventListener("visibilitychange", onVis);

    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [reduced]);

  return (
    <svg ref={svgRef} viewBox="0 0 80 110" className="w-full h-full">
      {/* Architectural coordinate hairlines */}
      <g stroke="currentColor" strokeOpacity="0.18" strokeWidth="0.7">
        <line x1="40" y1="6" x2="40" y2="104" />
        <line x1="6" y1="55" x2="74" y2="55" />
      </g>

      {/* Outer rotating calibration ring */}
      <motion.circle
        cx="40"
        cy="55"
        r="32"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.32"
        strokeWidth="0.9"
        strokeDasharray="3 4"
        animate={reduced ? undefined : { rotate: 360 }}
        transition={reduced ? undefined : { duration: 60, repeat: Infinity, ease: "linear" }}
        style={{ transformOrigin: "40px 55px" }}
      />

      {/* Main watch dial bezel */}
      <circle
        cx="40"
        cy="55"
        r="27"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.75"
        strokeWidth="1.25"
      />

      {/* 12 hour & 4 cardinal markers */}
      {Array.from({ length: 12 }).map((_, i) => {
        const deg = i * 30;
        const major = i % 3 === 0;
        return (
          <line
            key={i}
            x1="40"
            y1={major ? "30" : "31.5"}
            x2="40"
            y2="34.5"
            stroke={major ? "#D92B2B" : "currentColor"}
            strokeOpacity={major ? 0.95 : 0.6}
            strokeWidth={major ? "1.5" : "0.95"}
            strokeLinecap="round"
            transform={`rotate(${deg} 40 55)`}
          />
        );
      })}

      {/* Hour hand */}
      <line
        ref={hourRef}
        x1="40"
        y1="57"
        x2="40"
        y2="41"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />

      {/* Minute hand */}
      <line
        ref={minuteRef}
        x1="40"
        y1="58"
        x2="40"
        y2="33"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Live Second hand (ثانیه‌شمار) */}
      <g ref={secondRef}>
        <line
          x1="40"
          y1="63"
          x2="40"
          y2="29.5"
          stroke="#D92B2B"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="40" cy="63" r="1.4" fill="#D92B2B" />
      </g>

      {/* Center pivot pin */}
      <circle cx="40" cy="55" r="2.3" fill="#D92B2B" />
      <circle cx="40" cy="55" r="0.9" fill="currentColor" />
    </svg>
  );
}

function QuoteLine({
  text,
  muted,
}: {
  text: string;
  muted?: boolean;
}) {
  const { isRTL } = useLang();

  return (
    <div className="mask-reveal py-1">
      <SplitText
        as="h2"
        text={text}
        mode="chars"
        stagger={0.03}
        duration={0.65}
        className={`${isRTL ? "fa-serif" : "font-serif-display"} text-3xl sm:text-5xl md:text-6xl leading-[1.12] tracking-tight text-balance ${
          muted ? `text-muted-foreground ${isRTL ? "" : "italic"}` : "text-foreground"
        }`}
      />
    </div>
  );
}

function ParenPart({ text }: { text: string }) {
  return (
    <div className="mask-reveal inline-block">
      <SplitText
        as="span"
        text={text}
        mode="chars"
        stagger={0.06}
        duration={0.65}
        className="text-3xl sm:text-5xl md:text-6xl font-medium text-muted-foreground"
      />
    </div>
  );
}

function LiveHour({ fa }: { fa?: boolean }) {
  const [h, setH] = useState("--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      hour12: false,
      timeZone: "Asia/Tehran",
    });
    const tick = () => setH(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="text-3xl sm:text-5xl md:text-6xl font-medium tabular-nums">
      {fa ? toFaDigits(h) : h}
    </span>
  );
}

function LiveMinute({ fa }: { fa?: boolean }) {
  const [m, setM] = useState("--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Tehran",
    });
    const tick = () => setM(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="text-3xl sm:text-5xl md:text-6xl font-medium tabular-nums">
      {fa ? toFaDigits(m) : m}
    </span>
  );
}
