"use client";

import * as React from "react";
import {
  ClipboardCheck,
  GripHorizontal,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
} from "lucide-react";
import { useLang } from "@/components/language-provider";
import { AcademySurveyForm } from "@/components/academy-survey-form";
import { ACADEMY_TEST_CHECKLIST_ITEMS } from "@/lib/academy-tour-feedback";
import {
  closeAcademySurvey,
  setAcademySurveyMinimized,
  setAcademySurveyPosition,
  type AcademyTourClientState,
  type PopupPosition,
} from "@/lib/academy-tour-client";
import { localeNumber } from "@/lib/format";

type Props = {
  state: AcademyTourClientState;
};

const VIEWPORT_PADDING = 12;

function clampPosition(
  pos: PopupPosition,
  width: number,
  height: number,
): PopupPosition {
  if (typeof window === "undefined") return pos;
  const maxX = Math.max(VIEWPORT_PADDING, window.innerWidth - width - VIEWPORT_PADDING);
  const maxY = Math.max(VIEWPORT_PADDING, window.innerHeight - height - VIEWPORT_PADDING);
  return {
    x: Math.round(Math.max(VIEWPORT_PADDING, Math.min(maxX, pos.x))),
    y: Math.round(Math.max(VIEWPORT_PADDING, Math.min(maxY, pos.y))),
  };
}

function getDefaultPosition(width: number, height: number, isRTL: boolean): PopupPosition {
  if (typeof window === "undefined") return { x: 24, y: 80 };
  const preferredX = isRTL
    ? VIEWPORT_PADDING + 8
    : Math.max(VIEWPORT_PADDING, window.innerWidth - width - VIEWPORT_PADDING - 8);
  const bottomOffset = window.innerWidth < 768 ? 72 : 24;
  const preferredY = Math.max(VIEWPORT_PADDING + 56, window.innerHeight - height - bottomOffset);
  return clampPosition({ x: preferredX, y: preferredY }, width, height);
}

export function AcademySurveyPopup({ state }: Props) {
  const { lang, isRTL } = useLang();
  const fa = lang === "fa";

  const popupRef = React.useRef<HTMLDivElement>(null);
  const dragOriginRef = React.useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const [dragging, setDragging] = React.useState(false);
  const [livePos, setLivePos] = React.useState<PopupPosition | null>(state.surveyPos);

  React.useEffect(() => {
    setLivePos(state.surveyPos);
  }, [state.surveyPos]);

  // Ensure initial position sits cleanly within viewport & clamps on resize
  React.useEffect(() => {
    if (!state.surveyOpen) return;

    const syncClamp = () => {
      const el = popupRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const width = rect.width || Math.min(430, window.innerWidth - 24);
      const height = rect.height || (state.surveyMinimized ? 48 : 520);

      setLivePos((prev) => {
        const base = prev ?? getDefaultPosition(width, height, isRTL);
        return clampPosition(base, width, height);
      });
    };

    const raf = requestAnimationFrame(syncClamp);
    window.addEventListener("resize", syncClamp);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", syncClamp);
    };
  }, [state.surveyOpen, state.surveyMinimized, isRTL]);

  if (!state.surveyOpen) {
    return null;
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    // Ignore drags triggered on header action buttons
    if ((e.target as HTMLElement).closest("button")) return;

    const el = popupRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    dragOriginRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.left,
      origY: rect.top,
    };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragOriginRef.current;
    const el = popupRef.current;
    if (!drag || drag.pointerId !== e.pointerId || !el) return;

    const rect = el.getBoundingClientRect();
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    const clamped = clampPosition(
      { x: drag.origX + dx, y: drag.origY + dy },
      rect.width,
      rect.height,
    );
    setLivePos(clamped);
  }

  function finishDrag(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragOriginRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    dragOriginRef.current = null;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if capture already released
    }
    if (livePos) {
      setAcademySurveyPosition(livePos);
    }
  }

  function handleResetPosition() {
    const el = popupRef.current;
    const width = el?.offsetWidth || Math.min(430, window.innerWidth - 24);
    const height = el?.offsetHeight || (state.surveyMinimized ? 48 : 520);
    const reset = getDefaultPosition(width, height, isRTL);
    setLivePos(reset);
    setAcademySurveyPosition(reset);
  }

  const totalChecklist = ACADEMY_TEST_CHECKLIST_ITEMS.length;
  const checkedCount = state.checkedChecklistIds.length;

  return (
    <div
      ref={popupRef}
      role="dialog"
      aria-modal="false"
      aria-label={fa ? "پنجره شناور نظرسنجی دوره تست" : "Draggable Test Survey Popup"}
      style={
        livePos
          ? { left: `${livePos.x}px`, top: `${livePos.y}px` }
          : { right: "16px", bottom: "76px" }
      }
      className={`fixed z-50 w-[min(430px,calc(100vw-24px))] rounded-lg border border-border bg-card/98 backdrop-blur-md shadow-2xl flex flex-col overflow-hidden ${
        dragging ? "select-none ring-2 ring-foreground/25" : ""
      }`}
    >
      {/* Draggable Title Handle Bar */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className={`flex items-center justify-between gap-2 border-b border-border bg-secondary/45 px-3 py-2.5 touch-none ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripHorizontal className="size-4 text-muted-foreground shrink-0" aria-hidden />
          <ClipboardCheck className="size-3.5 text-foreground shrink-0" aria-hidden />
          <span className="text-xs font-medium text-foreground truncate">
            {fa ? "نظرسنجی و چک‌لیست تست" : "Test Checklist & Survey"}
          </span>
          <span aria-hidden className="text-muted-foreground text-xs">·</span>
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums shrink-0">
            {localeNumber(lang, checkedCount)}/{localeNumber(lang, totalChecklist)}
          </span>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={handleResetPosition}
            title={fa ? "بازگشت به جایگاه پیش‌فرض" : "Reset position"}
            aria-label={fa ? "بازگشت به جایگاه پیش‌فرض" : "Reset position"}
            className="grid size-7 place-items-center rounded text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            <RotateCcw className="size-3.5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setAcademySurveyMinimized(!state.surveyMinimized)}
            title={
              state.surveyMinimized
                ? fa
                  ? "باز کردن پنجره"
                  : "Expand"
                : fa
                  ? "کوچک کردن پنجره"
                  : "Minimize"
            }
            aria-label={
              state.surveyMinimized
                ? fa
                  ? "باز کردن پنجره"
                  : "Expand"
                : fa
                  ? "کوچک کردن پنجره"
                  : "Minimize"
            }
            className="grid size-7 place-items-center rounded text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            {state.surveyMinimized ? (
              <Maximize2 className="size-3.5" aria-hidden />
            ) : (
              <Minimize2 className="size-3.5" aria-hidden />
            )}
          </button>
          <button
            type="button"
            onClick={() => closeAcademySurvey()}
            title={fa ? "بستن" : "Close"}
            aria-label={fa ? "بستن پنجره نظرسنجی" : "Close survey popup"}
            className="grid size-7 place-items-center rounded text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        </div>
      </div>

      {/* Scrollable Popup Body */}
      {!state.surveyMinimized && (
        <div className="max-h-[min(70vh,540px)] overflow-y-auto p-3.5 sm:p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <span>
              {fa
                ? "نوار بالا را بکشید تا پنجره را جابه‌جا کنید."
                : "Drag the top bar to reposition this popup."}
            </span>
          </div>
          <AcademySurveyForm compact />
        </div>
      )}
    </div>
  );
}
