"use client";

import { useEffect, useMemo, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/components/language-provider";
import {
  buildDailyStudioAvailability,
  buildTehranDateTime,
  formatTehranDateHeader,
  formatTehranTimeRange,
  getTehranDateKey,
  toPersianDigits,
  type ScheduledSessionLike,
  type StudioMasterItem,
} from "@/lib/domain/schedule-conflict";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  Plus,
  Trash2,
} from "lucide-react";

type CourseSessionRow = {
  id: string;
  courseId: string;
  title: string;
  date: string | null;
  startAt: string | null;
  endAt: string | null;
  format: string | null;
  capacity: number | null;
  locationOrPlatform: string | null;
  status: string;
  _count?: { registrations: number };
};

export function StudioSessionManager({
  courseId,
  sessionDurationHrs = 2,
}: {
  courseId: string;
  sessionDurationHrs?: number;
}) {
  const { lang } = useLang();
  const fa = lang === "fa";
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [sessions, setSessions] = useState<CourseSessionRow[]>([]);
  const [timetable, setTimetable] = useState<StudioMasterItem[]>([]);
  const [showMaster, setShowMaster] = useState(false);

  // Add-session form state
  const [title, setTitle] = useState("");
  const [dateKey, setDateKey] = useState(() => getTehranDateKey());
  const [startTime, setStartTime] = useState("14:00");
  const [endTime, setEndTime] = useState("16:00");
  const [format, setFormat] = useState("IN_PERSON");
  const [locationOrPlatform, setLocationOrPlatform] = useState("");
  const [capacityInput, setCapacityInput] = useState("");

  async function loadSchedule() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/sessions?courseId=${encodeURIComponent(courseId)}`);
      if (!res.ok) return;
      const data = (await res.json()) as {
        sessions?: CourseSessionRow[];
        studioTimetable?: StudioMasterItem[];
      };
      setSessions(data.sessions ?? []);
      setTimetable(data.studioTimetable ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/sessions?courseId=${encodeURIComponent(courseId)}`);
        if (!res.ok || !active) return;
        const data = (await res.json()) as {
          sessions?: CourseSessionRow[];
          studioTimetable?: StudioMasterItem[];
        };
        if (!active) return;
        setSessions(data.sessions ?? []);
        setTimetable(data.studioTimetable ?? []);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [courseId]);

  const occupiedAsScheduled: ScheduledSessionLike[] = useMemo(
    () =>
      timetable.map((item) => ({
        id: item.id,
        courseId: item.courseId,
        courseTitle: item.courseTitle,
        courseTitleEn: item.courseTitleEn,
        title: item.title,
        startAt: item.startIso,
        endAt: item.endIso,
        status: item.status,
      })),
    [timetable],
  );

  const daySlots = useMemo(
    () =>
      buildDailyStudioAvailability({
        dateKey,
        durationHrs: sessionDurationHrs,
        currentCourseId: null, // In admin view, NO two sessions can overlap even on the same course
        occupiedSessions: occupiedAsScheduled,
        now: new Date(0), // Allow planning/inspecting any hour of selected date
      }),
    [dateKey, sessionDurationHrs, occupiedAsScheduled],
  );

  // Live conflict check on selected custom [dateKey, startTime, endTime]
  const liveConflict = useMemo(() => {
    const [sh, sm] = startTime.split(":").map(Number);
    const [eh, em] = endTime.split(":").map(Number);
    const s = buildTehranDateTime(dateKey, sh, sm);
    const e = buildTehranDateTime(dateKey, eh, em);
    if (!s || !e || e.getTime() <= s.getTime()) return null;

    return timetable.find((item) => {
      if (item.status === "CANCELLED" || item.status === "COMPLETED") return false;
      const is = new Date(item.startIso).getTime();
      const ie = new Date(item.endIso).getTime();
      return s.getTime() < ie && is < e.getTime();
    });
  }, [dateKey, startTime, endTime, timetable]);

  async function addSession() {
    if (!title.trim()) {
      toast({
        title: fa ? "خطا" : "Error",
        description: fa ? "عنوان جلسه یا نوبت را وارد کنید" : "Session title is required",
        variant: "destructive",
      });
      return;
    }
    const [sh, sm] = startTime.split(":").map(Number);
    const [eh, em] = endTime.split(":").map(Number);
    const startDt = buildTehranDateTime(dateKey, sh, sm);
    const endDt = buildTehranDateTime(dateKey, eh, em);
    if (!startDt || !endDt || endDt.getTime() <= startDt.getTime()) {
      toast({
        title: fa ? "خطا" : "Error",
        description: fa ? "تاریخ یا بازه ساعت معتبر نیست" : "Invalid date or time window",
        variant: "destructive",
      });
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/admin/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          title: title.trim(),
          startAt: startDt.toISOString(),
          endAt: endDt.toISOString(),
          format,
          locationOrPlatform: locationOrPlatform.trim() || undefined,
          capacity: capacityInput ? Number(capacityInput) : null,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast({
          title: fa ? "تداخل زمانی / خطا" : "Schedule conflict / error",
          description: json.error ?? (fa ? "ذخیره نشد" : "Failed to create session"),
          variant: "destructive",
        });
        return;
      }
      setTitle("");
      toast({ title: fa ? "سانس بدون تداخل ثبت شد" : "Session scheduled" });
      await loadSchedule();
    } finally {
      setBusy(false);
    }
  }

  async function toggleStatus(sess: CourseSessionRow, nextStatus: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/sessions/${sess.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast({
          title: fa ? "تداخل زمانی" : "Schedule conflict",
          description: json.error,
          variant: "destructive",
        });
        return;
      }
      toast({ title: fa ? "وضعیت جلسه تغییر کرد" : "Session status updated" });
      await loadSchedule();
    } finally {
      setBusy(false);
    }
  }

  async function removeSession(sessId: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/sessions/${sessId}`, { method: "DELETE" });
      if (res.ok) {
        toast({ title: fa ? "جلسه حذف شد" : "Session deleted" });
        await loadSchedule();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <fieldset className="space-y-3 rounded-lg border border-border bg-card p-3 sm:p-3.5">
      <legend className="px-2 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        {fa
          ? "برنامه زمانی و سانس‌های کلاس (ظرفیت یک کلاس و یک مربی)"
          : "Class Schedule & Studio Slots (Single Room / Instructor Lock)"}
      </legend>

      <div className="rounded-md border border-border bg-secondary/30 px-3 py-2 text-xs text-muted-foreground flex flex-wrap items-center justify-between gap-2">
        <span>
          {fa
            ? "سیستم به‌صورت خودکار مانع ثبت دو کلاس هم‌زمان در کل آکادمی می‌شود. ساعت‌های قرمز توسط دوره‌های دیگر اشغال شده‌اند."
            : "The scheduler globally locks active classroom hours so no two classes can overlap at the same time."}
        </span>
        <button
          type="button"
          onClick={() => setShowMaster((v) => !v)}
          className="text-foreground font-medium underline underline-offset-4 whitespace-nowrap"
        >
          {showMaster
            ? fa ? "بستن برنامه کل استودیو" : "Hide studio calendar"
            : fa ? `مشاهده کل کلاس‌های فعال (${toPersianDigits(timetable.length)})` : `View all active studio classes (${timetable.length})`}
        </button>
      </div>

      {showMaster && (
        <div className="rounded-md border border-border bg-background/70 p-3 space-y-1.5 max-h-56 overflow-y-auto">
          <div className="text-xs font-medium text-foreground mb-2">
            {fa ? "کلاس‌های فعال ثبت‌شده در فضای آموزشی واحد:" : "Active sessions across all courses:"}
          </div>
          {timetable.length === 0 ? (
            <div className="text-xs text-muted-foreground">
              {fa ? "هنوز هیچ کلاسی زمان‌بندی نشده است." : "No active classes scheduled yet."}
            </div>
          ) : (
            <div className="divide-y divide-border">
              {timetable.map((item) => (
                <div
                  key={item.id}
                  className="py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-medium text-foreground">{item.courseTitle}</span>
                    <span className="text-muted-foreground mx-1.5">·</span>
                    <span className="text-muted-foreground">{item.title}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground tabular-nums">
                    <span>{fa ? item.dateLabelFa : item.dateLabelEn}</span>
                    <span className="px-2 py-0.5 rounded bg-secondary text-foreground font-medium">
                      {fa ? item.timeRangeFa : item.timeRangeEn}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Existing sessions of this course */}
      {loading ? (
        <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
          <Loader2 className="size-3.5 animate-spin" />
          <span>{fa ? "در حال بارگذاری سانس‌ها..." : "Loading sessions..."}</span>
        </div>
      ) : sessions.length > 0 ? (
        <div className="divide-y divide-border rounded-md border border-border bg-background/60">
          {sessions.map((s) => {
            const startDt = s.startAt ? new Date(s.startAt) : s.date ? new Date(s.date) : null;
            const endDt = s.endAt
              ? new Date(s.endAt)
              : startDt
                ? new Date(startDt.getTime() + sessionDurationHrs * 3600_000)
                : null;
            const dateStr = startDt
              ? formatTehranDateHeader(getTehranDateKey(startDt), lang)
              : "—";
            const rangeStr =
              startDt && endDt ? formatTehranTimeRange(startDt, endDt, lang) : "—";
            const isCancelled = s.status === "CANCELLED";

            return (
              <div
                key={s.id}
                className="p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="font-medium text-xs sm:text-sm text-foreground flex items-center gap-2 flex-wrap">
                    <span>{s.title}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                        isCancelled
                          ? "bg-muted text-muted-foreground"
                          : "bg-emerald-500/15 text-emerald-700"
                      }`}
                    >
                      {s.status}
                    </span>
                  </div>
                  <div className="text-muted-foreground flex flex-wrap items-center gap-1.5 tabular-nums text-[11px]">
                    <CalendarDays className="size-3" aria-hidden />
                    <span>{dateStr}</span>
                    <span aria-hidden>·</span>
                    <Clock className="size-3" aria-hidden />
                    <span>{rangeStr}</span>
                    {s._count && (
                      <>
                        <span aria-hidden>·</span>
                        <span>
                          {fa
                            ? `${toPersianDigits(s._count.registrations)} ثبت‌نام فعال`
                            : `${s._count.registrations} enrolled`}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => toggleStatus(s, isCancelled ? "OPEN" : "CANCELLED")}
                    className="h-7 min-h-0 rounded border border-border px-2 text-xs hover:bg-secondary transition-colors"
                  >
                    {isCancelled
                      ? fa ? "بازگشایی" : "Reopen"
                      : fa ? "لغو سانس" : "Cancel"}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => removeSession(s.id)}
                    className="size-7 min-h-0 inline-flex items-center justify-center rounded border border-border text-muted-foreground hover:text-destructive transition-colors"
                    aria-label={fa ? "حذف سانس" : "Delete session"}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-xs text-muted-foreground rounded-md border border-dashed border-border p-3">
          {fa
            ? "هنوز سانس مشخصی برای این دوره ثبت نشده است؛ از کادر زیر اولین سانس را بدون تداخل اضافه کنید."
            : "No sessions scheduled for this course yet."}
        </div>
      )}

      {/* Add new non-overlapping session */}
      <div className="rounded-md border border-border bg-background/50 p-3 space-y-2.5">
        <div className="text-xs font-semibold text-foreground">
          {fa ? "افزودن جلسه یا نوبت جدید" : "Schedule new session / cohort"}
        </div>

        <div className="flex flex-wrap items-end gap-2.5">
          <div className="min-w-[200px] flex-1 max-w-xs">
            <label className="block text-[10px] text-muted-foreground mb-1">
              {fa ? "عنوان جلسه / گروه *" : "Session / Cohort title *"}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={fa ? "مثلاً: گروه پاییز — سانس عصر" : "e.g. Fall Cohort — Afternoon"}
              className="w-full bg-background border border-border rounded-md px-2.5 py-1 text-xs outline-none focus:border-foreground h-8 min-h-0"
            />
          </div>

          <div className="w-[155px]">
            <label className="block text-[10px] text-muted-foreground mb-1">
              {fa ? "تاریخ برگزاری (میلادی)" : "Date"}
            </label>
            <input
              type="date"
              dir="ltr"
              value={dateKey}
              onChange={(e) => setDateKey(e.target.value)}
              className="w-full bg-background border border-border rounded-md px-2.5 py-1 text-xs outline-none focus:border-foreground h-8 min-h-0"
            />
          </div>

          <div className="w-[175px]">
            <label className="block text-[10px] text-muted-foreground mb-1">
              {fa ? "شیوه برگزاری" : "Format"}
            </label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full bg-background border border-border rounded-md px-2.5 py-1 text-xs outline-none focus:border-foreground h-8 min-h-0"
            >
              <option value="IN_PERSON">{fa ? "حضوری — فضای آموزشی" : "In person"}</option>
              <option value="HYBRID">{fa ? "ترکیبی (حضوری + آنلاین)" : "Hybrid"}</option>
              <option value="ONLINE_COHORT">{fa ? "آنلاین زنده" : "Online cohort"}</option>
            </select>
          </div>
        </div>

        {/* Standard daily slot picker showing busy vs free */}
        <div className="space-y-1.5">
          <div className="text-[11px] text-muted-foreground">
            {fa
              ? `وضعیت بازه‌های استاندارد استودیو در روز ${formatTehranDateHeader(dateKey, "fa")}:`
              : `Studio availability on ${formatTehranDateHeader(dateKey, "en")}:`}
          </div>
          {daySlots.length === 0 ? (
            <div className="text-xs text-amber-700 bg-amber-500/10 border border-amber-500/30 rounded px-2.5 py-1.5">
              {fa ? "جمعه استودیو تعطیل است (امکان انتخاب روز دیگر را دارید)." : "Studio is closed on Fridays."}
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {daySlots.map((slot) => {
                const isBusy = slot.status !== "AVAILABLE";
                const isSelected =
                  startTime === slot.startTimeEn && endTime === slot.endTimeEn && !isBusy;
                return (
                  <button
                    key={slot.startIso}
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setStartTime(slot.startTimeEn);
                      setEndTime(slot.endTimeEn);
                    }}
                    className={`min-h-[30px] rounded-md border px-2.5 py-1 text-xs flex items-center gap-1.5 transition-colors ${
                      isBusy
                        ? "border-destructive/30 bg-destructive/10 text-destructive cursor-not-allowed"
                        : isSelected
                          ? "border-foreground bg-foreground text-background font-medium"
                          : "border-border bg-card hover:bg-secondary text-foreground"
                    }`}
                    title={
                      isBusy && slot.occupiedByCourseTitle
                        ? `${fa ? "اشغال توسط:" : "Occupied by:"} ${slot.occupiedByCourseTitle}`
                        : undefined
                    }
                  >
                    {isBusy ? (
                      <Lock className="size-3 shrink-0" aria-hidden />
                    ) : (
                      <CheckCircle2 className="size-3 shrink-0" aria-hidden />
                    )}
                    <span className="tabular-nums">
                      {fa
                        ? `${slot.startTimeFa}–${slot.endTimeFa}`
                        : `${slot.startTimeEn}–${slot.endTimeEn}`}
                    </span>
                    {isBusy && slot.occupiedByCourseTitle && (
                      <span className="opacity-85 max-w-[110px] truncate">
                        ({slot.occupiedByCourseTitle})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-end gap-2.5">
          <div className="w-[125px]">
            <label className="block text-[10px] text-muted-foreground mb-1">
              {fa ? "ساعت شروع" : "Start time"}
            </label>
            <input
              type="time"
              dir="ltr"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full bg-background border border-border rounded-md px-2.5 py-1 text-xs outline-none focus:border-foreground h-8 min-h-0"
            />
          </div>
          <div className="w-[125px]">
            <label className="block text-[10px] text-muted-foreground mb-1">
              {fa ? "ساعت پایان" : "End time"}
            </label>
            <input
              type="time"
              dir="ltr"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full bg-background border border-border rounded-md px-2.5 py-1 text-xs outline-none focus:border-foreground h-8 min-h-0"
            />
          </div>
          <div className="w-[115px]">
            <label className="block text-[10px] text-muted-foreground mb-1">
              {fa ? "ظرفیت اختصاصی" : "Capacity"}
            </label>
            <input
              type="number"
              dir="ltr"
              min={1}
              value={capacityInput}
              onChange={(e) => setCapacityInput(e.target.value)}
              placeholder="12"
              className="w-full bg-background border border-border rounded-md px-2.5 py-1 text-xs outline-none focus:border-foreground h-8 min-h-0"
            />
          </div>
          <div className="min-w-[180px] flex-1 max-w-xs">
            <label className="block text-[10px] text-muted-foreground mb-1">
              {fa ? "مکان / لینک کلاس" : "Room / Platform"}
            </label>
            <input
              type="text"
              value={locationOrPlatform}
              onChange={(e) => setLocationOrPlatform(e.target.value)}
              placeholder={fa ? "کلاس اصلی دفتر نیله" : "Main studio room"}
              className="w-full bg-background border border-border rounded-md px-2.5 py-1 text-xs outline-none focus:border-foreground h-8 min-h-0"
            />
          </div>
        </div>

        {liveConflict && (
          <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive flex items-start gap-2">
            <AlertTriangle className="size-3.5 shrink-0 mt-0.5" aria-hidden />
            <span>
              {fa
                ? `تداخل زمانی! در این ساعت کلاس «${liveConflict.courseTitle}» (${liveConflict.timeRangeFa}) فعال است و امکان برگزاری هم‌زمان وجود ندارد.`
                : `Schedule conflict with "${liveConflict.courseTitleEn || liveConflict.courseTitle}" (${liveConflict.timeRangeEn}).`}
            </span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            disabled={busy || Boolean(liveConflict)}
            onClick={addSession}
            className="inline-flex h-8 min-h-0 items-center gap-1.5 rounded-md bg-foreground text-background px-3.5 text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
            <span>{fa ? "ثبت سانس بدون تداخل" : "Add non-conflicting session"}</span>
          </button>
        </div>
      </div>
    </fieldset>
  );
}
