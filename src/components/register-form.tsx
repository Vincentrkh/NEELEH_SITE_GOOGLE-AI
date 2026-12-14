"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/components/language-provider";
import {
  SOCIAL_PLATFORMS,
  SOCIAL_PLATFORM_META,
  hasAtLeastOneSocial,
  type SocialPlatform,
  type StudentSocials,
} from "@/lib/socials";
import { toPersianDigits, type StudioDayView } from "@/lib/domain/schedule-conflict";
import {
  CheckCircle2,
  Loader2,
  MessageSquareShare,
  AlertCircle,
  CalendarDays,
  Clock,
  Lock,
} from "lucide-react";

type SessionOption = {
  id: string;
  title: string;
  dateLabel: string;
  timeRangeLabel?: string;
  format: string;
  remainingSeats?: number;
  isFull?: boolean;
  conflictReason?: string | null;
};

type CourseOption = {
  slug: string;
  title: string;
  titleEn?: string | null;
  price?: number;
};

type Success = {
  studentName: string;
  courseTitle: string | null;
  trackingCode: string;
  mode?: "general" | "course";
};

export function RegisterForm({
  slug,
  allowGeneralSignup = false,
  courseOptions = [],
  initialName,
  initialPhone,
  initialEmail,
  initialField,
  initialEducation,
  initialSocials,
  isLoggedIn,
  sessions = [],
  studioDays = [],
}: {
  slug?: string;
  allowGeneralSignup?: boolean;
  courseOptions?: CourseOption[];
  initialName?: string;
  initialPhone?: string;
  initialEmail?: string;
  initialField?: string;
  initialEducation?: string;
  initialSocials?: StudentSocials;
  isLoggedIn?: boolean;
  sessions?: SessionOption[];
  studioDays?: StudioDayView[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const { lang } = useLang();
  const fa = lang === "fa";
  const [selectedSlug, setSelectedSlug] = useState<string>(slug ?? "");
  const [preferredTrack, setPreferredTrack] = useState<string>("");
  const activeSlug = allowGeneralSignup ? selectedSlug : (slug ?? "");

  const firstSelectableSession = useMemo(
    () => sessions.find((s) => !s.isFull && !s.conflictReason) ?? null,
    [sessions],
  );

  const [scheduleMode, setScheduleMode] = useState<"session" | "slot">(
    sessions.length > 0 && firstSelectableSession ? "session" : "slot",
  );
  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    firstSelectableSession?.id ?? "",
  );
  const [selectedDayKey, setSelectedDayKey] = useState<string>(
    studioDays[0]?.dateKey ?? "",
  );
  const [selectedSlotStart, setSelectedSlotStart] = useState<string>(() => {
    for (const day of studioDays) {
      const free = day.slots.find((s) => s.status !== "BUSY_OTHER_COURSE");
      if (free) return free.startIso;
    }
    return "";
  });

  const activeDayView = useMemo(
    () => studioDays.find((d) => d.dateKey === selectedDayKey) ?? studioDays[0] ?? null,
    [studioDays, selectedDayKey],
  );

  const selectedDaySlot = useMemo(() => {
    for (const day of studioDays) {
      const hit = day.slots.find((s) => s.startIso === selectedSlotStart);
      if (hit) return hit;
    }
    return null;
  }, [studioDays, selectedSlotStart]);

  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState<Success | null>(null);
  const [socialError, setSocialError] = useState(false);
  const [socials, setSocials] = useState<Record<SocialPlatform, string>>({
    telegram: initialSocials?.telegram ?? "",
    whatsapp: initialSocials?.whatsapp ?? "",
    eitaa: initialSocials?.eitaa ?? "",
    bale: initialSocials?.bale ?? "",
    instagram: initialSocials?.instagram ?? "",
    linkedin: initialSocials?.linkedin ?? "",
  });

  const hasValidSocial = hasAtLeastOneSocial(socials);

  function setSocial(key: SocialPlatform, value: string) {
    setSocials((prev) => {
      const next = { ...prev, [key]: value };
      if (hasAtLeastOneSocial(next)) setSocialError(false);
      return next;
    });
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!hasValidSocial) {
      setSocialError(true);
      toast({
        title: fa ? "اطلاعات شبکه اجتماعی ناقص است" : "Social contact required",
        description: fa
          ? "حداقل یکی از پیام‌رسان‌ها یا شبکه‌های اجتماعی (تلگرام، واتساپ، ایتا، بله، اینستاگرام یا لینکدین) را وارد کنید."
          : "Please enter at least one social network or messenger handle.",
        variant: "destructive",
      });
      return;
    }

    let resolvedSessionId: string | undefined;
    let resolvedPreferredSlot: string | undefined;

    if (activeSlug) {
      if (scheduleMode === "session" && selectedSessionId) {
        resolvedSessionId = selectedSessionId;
      } else if (scheduleMode === "slot" && selectedDaySlot) {
        if (selectedDaySlot.existingSessionId) {
          resolvedSessionId = selectedDaySlot.existingSessionId;
        } else {
          resolvedPreferredSlot = selectedDaySlot.startIso;
        }
      }
    }

    const fd = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const res = await fetch("/api/register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: activeSlug || undefined,
          preferredTrack: !activeSlug && preferredTrack ? preferredTrack : undefined,
          sessionId: resolvedSessionId,
          preferredSlotStart: resolvedPreferredSlot,
          name: fd.get("name"),
          phone: fd.get("phone") || initialPhone,
          password: fd.get("password"),
          email: fd.get("email"),
          field: fd.get("field"),
          education: fd.get("education"),
          note: fd.get("note"),
          telegram: socials.telegram,
          whatsapp: socials.whatsapp,
          eitaa: socials.eitaa,
          bale: socials.bale,
          instagram: socials.instagram,
          linkedin: socials.linkedin,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        mode?: "general" | "course";
        studentName?: string;
        courseTitle?: string | null;
        trackingCode?: string;
      };
      if (!res.ok) {
        toast({
          title: fa ? "ثبت‌نام انجام نشد" : "Registration failed",
          description: data.error,
          variant: "destructive",
        });
        return;
      }
      setSuccess({
        studentName: data.studentName!,
        courseTitle: data.courseTitle ?? null,
        trackingCode: data.trackingCode ?? "",
        mode: data.mode ?? (activeSlug ? "course" : "general"),
      });
      router.refresh();
    } catch {
      toast({
        title: fa ? "خطا" : "Error",
        description: fa
          ? "ارتباط برقرار نشد — دوباره تلاش کنید."
          : "Connection failed — please try again.",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  if (success) {
    const isGeneral = success.mode === "general" || !success.courseTitle;
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center sm:p-10">
        <div className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="size-7" aria-hidden="true" />
        </div>
        <h2 className="mt-5 text-xl font-bold">
          {fa ? "ثبت‌نام شما با موفقیت ثبت شد" : "Registration recorded"}
        </h2>
        {success.trackingCode && (
          <div dir="ltr" className="mt-3 font-mono text-sm font-semibold tabular-nums text-emerald-700">
            {success.trackingCode}
          </div>
        )}
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          {isGeneral ? (
            fa ? (
              <>
                <strong className="text-foreground">{success.studentName}</strong> عزیز،
                ثبت‌نام شما در آکادمی نیله (بدون نیاز به انتخاب دوره اولیه) انجام شد و حساب هنرجویی شما فعال است. هر زمان آماده بودید می‌توانید دوره خود را از کاتالوگ انتخاب کنید یا منتظر تماس مشاوره ما باشید.
              </>
            ) : (
              <>
                <strong className="text-foreground">{success.studentName}</strong>, your general
                Neeleh Academy registration is complete and your student account is active. You can pick a course anytime from the catalog or wait for advisor guidance.
              </>
            )
          ) : fa ? (
            <>
              <strong className="text-foreground">{success.studentName}</strong> عزیز،
              درخواست ثبت‌نام شما در دوره «{success.courseTitle}» با وضعیت «در انتظار تایید» ثبت شد.
            </>
          ) : (
            <>
              <strong className="text-foreground">{success.studentName}</strong>, your registration
              for “{success.courseTitle}” is recorded with status “Pending review”.
            </>
          )}
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/panel"
            className="flex min-h-[48px] items-center justify-center rounded-md bg-foreground text-background px-8 text-sm font-medium transition-opacity hover:opacity-85 whitespace-nowrap"
          >
            {fa ? "ورود به پنل هنرجویی" : "Go to student panel"}
          </Link>
          <Link
            href="/courses"
            className="flex min-h-[48px] items-center justify-center rounded-md border border-border px-8 text-sm font-medium transition-colors hover:bg-secondary whitespace-nowrap"
          >
            {fa ? "مشاهده دوره‌های دیگر" : "Browse courses"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 rounded-2xl sm:rounded-lg border border-border bg-card p-5 sm:p-8">
      {isLoggedIn && (
        <div className="rounded-xl sm:rounded-md bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
          {fa
            ? "شما وارد حساب خود شده‌اید — می‌توانید مستقیم ثبت‌نام کنید."
            : "Signed in — your details are pre-filled for quick enrollment."}
        </div>
      )}

      {/* Optional course selection when registering from /register */}
      {allowGeneralSignup && (
        <div className="rounded-2xl sm:rounded-lg border border-border bg-secondary/20 p-4 sm:p-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <label htmlFor="reg-course-opt" className="text-xs font-medium text-foreground">
                {fa ? "انتخاب دوره (اختیاری)" : "Course selection (optional)"}
              </label>
              <select
                id="reg-course-opt"
                value={selectedSlug}
                onChange={(e) => setSelectedSlug(e.target.value)}
                className="bg-background border border-border rounded-xl sm:rounded-md px-3.5 py-2.5 text-sm outline-none focus:border-foreground transition-colors min-h-[48px] sm:min-h-[44px]"
              >
                <option value="">
                  {fa
                    ? "بدون انتخاب دوره (ثبت‌نام عمومی آکادمی)"
                    : "No course selected (General Academy registration)"}
                </option>
                {courseOptions.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {fa ? c.title : c.titleEn || c.title}
                  </option>
                ))}
              </select>
            </div>

            {!selectedSlug ? (
              <div className="grid gap-2">
                <label htmlFor="reg-track-opt" className="text-xs font-medium text-foreground">
                  {fa ? "مسیر یا موضوع علاقه‌مندی (اختیاری)" : "Area of interest (optional)"}
                </label>
                <select
                  id="reg-track-opt"
                  value={preferredTrack}
                  onChange={(e) => setPreferredTrack(e.target.value)}
                  className="bg-background border border-border rounded-md px-3 py-2.5 text-sm outline-none focus:border-foreground transition-colors min-h-[44px]"
                >
                  <option value="">
                    {fa ? "هنوز مطمئن نیستم — مشاوره می‌خواهم" : "Not sure yet — open to advising"}
                  </option>
                  <option value={fa ? "لایه ۱ · اتوکد فاز ۲ و مبانی" : "Tier 1 · AutoCAD Phase-2 & Foundation"}>
                    {fa ? "لایه ۱ · اتوکد فاز ۲ و مبانی" : "Tier 1 · AutoCAD Phase-2 & Foundation"}
                  </option>
                  <option value={fa ? "BIM و مدلسازی با رویت" : "Revit BIM Workflows"}>
                    {fa ? "BIM و مدلسازی با رویت" : "Revit BIM Workflows"}
                  </option>
                  <option value={fa ? "راینو، رندرینگ و گرس‌هاپر" : "Rhino, Rendering & Grasshopper"}>
                    {fa ? "راینو، رندرینگ و گرس‌هاپر" : "Rhino, Rendering & Grasshopper"}
                  </option>
                  <option value={fa ? "هوش مصنوعی و اتوماسیون معماری" : "AI & Architectural Automation"}>
                    {fa ? "هوش مصنوعی و اتوماسیون معماری" : "AI & Architectural Automation"}
                  </option>
                </select>
              </div>
            ) : (
              <div className="flex items-end">
                <Link
                  href={`/register/${selectedSlug}`}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-border bg-background px-4 text-xs font-medium text-foreground hover:bg-secondary/60 transition-colors whitespace-nowrap"
                >
                  {fa
                    ? "انتخاب سانس کلاسی و ساعت آزاد برای این دوره ←"
                    : "Choose cohort time slot for this course ->"}
                </Link>
              </div>
            )}
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {fa
              ? "می‌توانید بدون انتخاب دوره هم ثبت‌نام کنید تا حساب هنرجویی شما ساخته شود و کارشناسان آکادمی در انتخاب مسیر همراهی‌تان کنند."
              : "You can complete registration without picking a course yet; your student account will be activated and our advisors can guide your track."}
          </p>
        </div>
      )}

      {/* Single-instructor / Single-classroom synchronized schedule selector */}
      {activeSlug && (sessions.length > 0 || studioDays.length > 0) && (
        <div className="rounded-lg border border-border bg-secondary/20 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-4 text-muted-foreground shrink-0" aria-hidden />
              <span className="text-sm font-medium">
                {fa
                  ? "انتخاب زمان برگزاری (ظرفیت فضای آموزشی و مربی واحد)"
                  : "Class schedule selection (single studio & instructor)"}
              </span>
            </div>
            {sessions.length > 0 && studioDays.length > 0 && (
              <div className="inline-flex rounded-md border border-border bg-background p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setScheduleMode("session")}
                  className={`px-3 py-1 rounded transition-colors ${
                    scheduleMode === "session"
                      ? "bg-foreground text-background font-medium"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {fa ? "نوبت‌های این دوره" : "Course cohorts"}
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleMode("slot")}
                  className={`px-3 py-1 rounded transition-colors ${
                    scheduleMode === "slot"
                      ? "bg-foreground text-background font-medium"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {fa ? "ساعت‌های آزاد استودیو" : "Open studio hours"}
                </button>
              </div>
            )}
          </div>

          <p className="text-xs text-muted-foreground leading-relaxed">
            {fa
              ? "به دلیل تدریس تک‌استاد، یک فضای آموزشی و ظرفیت محدود ۵ تا ۶ نفره، کلاس‌ها شنبه تا چهارشنبه بین ۰۸:۳۰ تا ۱۳:۳۰ بدون تداخل برگزار می‌شوند و ساعت‌های اشغال‌شده قفل هستند."
              : "With one instructor, one studio classroom, and 5–6 seats per class, courses run Saturday–Wednesday (08:30–13:30) with occupied hours automatically locked."}
          </p>

          {scheduleMode === "session" && sessions.length > 0 && (
            <div className="grid gap-2.5">
              {sessions.map((s) => {
                const disabled = Boolean(s.isFull || s.conflictReason);
                const selected = selectedSessionId === s.id && !disabled;
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => setSelectedSessionId(s.id)}
                    className={`w-full text-start rounded-md border p-3.5 transition-colors flex flex-wrap items-center justify-between gap-3 ${
                      disabled
                        ? "border-destructive/25 bg-destructive/5 text-muted-foreground cursor-not-allowed opacity-80"
                        : selected
                          ? "border-foreground bg-background ring-1 ring-foreground"
                          : "border-border bg-background hover:bg-secondary/40"
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="text-sm font-medium text-foreground flex items-center gap-2">
                        {disabled ? (
                          <Lock className="size-3.5 text-destructive shrink-0" aria-hidden />
                        ) : (
                          <CheckCircle2
                            className={`size-3.5 shrink-0 ${
                              selected ? "text-emerald-600" : "text-muted-foreground/50"
                            }`}
                            aria-hidden
                          />
                        )}
                        <span>{s.title}</span>
                      </div>
                      <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-2 tabular-nums">
                        <span>{s.dateLabel}</span>
                        {s.timeRangeLabel && (
                          <>
                            <span aria-hidden>·</span>
                            <span className="inline-flex items-center gap-1 text-foreground font-medium">
                              <Clock className="size-3" aria-hidden />
                              {s.timeRangeLabel}
                            </span>
                          </>
                        )}
                        <span aria-hidden>·</span>
                        <span>{s.format}</span>
                      </div>
                      {s.conflictReason && (
                        <div className="text-[11px] text-destructive font-medium">
                          {s.conflictReason}
                        </div>
                      )}
                    </div>
                    <div className="text-xs shrink-0 tabular-nums">
                      {s.isFull ? (
                        <span className="text-amber-700 font-medium">
                          {fa ? "ظرفیت تکمیل" : "Full"}
                        </span>
                      ) : typeof s.remainingSeats === "number" ? (
                        <span className="text-emerald-700 font-medium">
                          {fa
                            ? `${toPersianDigits(s.remainingSeats)} صندلی خالی`
                            : `${s.remainingSeats} seats left`}
                        </span>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {scheduleMode === "slot" && studioDays.length > 0 && (
            <div className="space-y-3">
              {/* Day picker strip */}
              <div className="flex gap-2 overflow-x-auto pb-1">
                {studioDays.map((day) => {
                  const active = activeDayView?.dateKey === day.dateKey;
                  const freeCount = day.slots.filter(
                    (sl) => sl.status !== "BUSY_OTHER_COURSE",
                  ).length;
                  return (
                    <button
                      key={day.dateKey}
                      type="button"
                      onClick={() => {
                        setSelectedDayKey(day.dateKey);
                        const firstFree = day.slots.find(
                          (sl) => sl.status !== "BUSY_OTHER_COURSE",
                        );
                        if (firstFree) setSelectedSlotStart(firstFree.startIso);
                      }}
                      className={`shrink-0 rounded-md border px-3 py-2 text-xs text-start transition-colors ${
                        active
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-background hover:bg-secondary/50 text-foreground"
                      }`}
                    >
                      <div className="font-medium whitespace-nowrap">
                        {fa ? day.dateLabelFa : day.dateLabelEn}
                      </div>
                      <div
                        className={`text-[11px] mt-0.5 tabular-nums ${
                          active ? "text-background/75" : "text-muted-foreground"
                        }`}
                      >
                        {fa
                          ? `${toPersianDigits(freeCount)} سانس آزاد`
                          : `${freeCount} free`}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Slots for active day */}
              {activeDayView && (
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {activeDayView.slots.map((slot) => {
                    const isBusy = slot.status === "BUSY_OTHER_COURSE";
                    const isSelected = selectedSlotStart === slot.startIso && !isBusy;
                    const isSameCourse = slot.status === "SAME_COURSE_OPEN";
                    return (
                      <button
                        key={slot.startIso}
                        type="button"
                        disabled={isBusy}
                        onClick={() => setSelectedSlotStart(slot.startIso)}
                        className={`rounded-md border p-3 text-start transition-colors ${
                          isBusy
                            ? "border-destructive/25 bg-destructive/5 text-muted-foreground cursor-not-allowed opacity-80"
                            : isSelected
                              ? "border-foreground bg-background ring-1 ring-foreground"
                              : isSameCourse
                                ? "border-emerald-500/40 bg-emerald-500/5 hover:bg-emerald-500/10"
                                : "border-border bg-background hover:bg-secondary/50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-sm font-medium tabular-nums">
                          <span>
                            {fa
                              ? `${slot.startTimeFa} تا ${slot.endTimeFa}`
                              : `${slot.startTimeEn}–${slot.endTimeEn}`}
                          </span>
                          {isBusy ? (
                            <Lock className="size-3.5 text-destructive shrink-0" aria-hidden />
                          ) : (
                            <CheckCircle2
                              className={`size-3.5 shrink-0 ${
                                isSelected ? "text-emerald-600" : "text-muted-foreground/40"
                              }`}
                              aria-hidden
                            />
                          )}
                        </div>
                        <div className="mt-1 text-[11px] truncate">
                          {isBusy ? (
                            <span className="text-destructive">
                              {fa
                                ? `اشغال: ${slot.occupiedByCourseTitle || "کلاس دیگر"}`
                                : `Busy: ${slot.occupiedByCourseTitleEn || slot.occupiedByCourseTitle || "Booked"}`}
                            </span>
                          ) : isSameCourse ? (
                            <span className="text-emerald-700 font-medium">
                              {fa ? "نوبت فعال همین دوره" : "Open cohort for this course"}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">
                              {fa ? "آزاد — قابل رزرو" : "Available"}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <label htmlFor="reg-name" className="text-xs text-muted-foreground">
            {fa ? "نام و نام خانوادگی *" : "Full name *"}
          </label>
          <input
            id="reg-name"
            name="name"
            required
            minLength={3}
            defaultValue={initialName}
            placeholder={fa ? "مثلاً امیر کریمی" : "e.g. Sara Moradi"}
            autoComplete="name"
            className="bg-background border border-border rounded-md px-3 py-2.5 text-sm outline-none focus:border-foreground transition-colors min-h-[44px]"
          />
        </div>
        <div className="grid gap-2">
          <label htmlFor="reg-phone" className="text-xs text-muted-foreground">
            {fa ? "شماره موبایل * (نام کاربری)" : "Mobile phone * (username)"}
          </label>
          <input
            id="reg-phone"
            name="phone"
            required={!isLoggedIn}
            inputMode="tel"
            dir="ltr"
            defaultValue={initialPhone}
            disabled={isLoggedIn}
            className="bg-background border border-border rounded-md px-3 py-2.5 text-sm outline-none focus:border-foreground transition-colors text-start min-h-[44px] disabled:opacity-60"
            placeholder="0912 345 6789"
            autoComplete="tel"
          />
        </div>
      </div>

      {!isLoggedIn && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="grid gap-2">
            <label htmlFor="reg-pass" className="text-xs text-muted-foreground">
              {fa ? "رمز عبور پنل هنرجویی *" : "Student panel password *"}
            </label>
            <input
              id="reg-pass"
              name="password"
              type="password"
              required
              minLength={6}
              dir="ltr"
              className="bg-background border border-border rounded-md px-3 py-2.5 text-sm outline-none focus:border-foreground transition-colors text-start min-h-[44px]"
              placeholder={fa ? "حداقل ۶ کاراکتر" : "At least 6 characters"}
              autoComplete="new-password"
            />
          </div>
          <div className="grid gap-2">
            <label htmlFor="reg-email" className="text-xs text-muted-foreground">
              {fa ? "ایمیل (اختیاری — برای دریافت اطلاع‌رسانی)" : "Email (optional — for notifications)"}
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              dir="ltr"
              defaultValue={initialEmail}
              className="bg-background border border-border rounded-md px-3 py-2.5 text-sm outline-none focus:border-foreground transition-colors text-start min-h-[44px]"
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>
        </div>
      )}

      {/* Mandatory Social Networks (at least 1 required) */}
      <div
        className={`rounded-lg border p-4 sm:p-5 space-y-4 transition-colors ${
          socialError
            ? "border-destructive bg-destructive/5"
            : "border-border bg-secondary/20"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MessageSquareShare className="size-4 text-muted-foreground" aria-hidden />
            <span className="text-sm font-medium">
              {fa ? "شبکه‌های اجتماعی و پیام‌رسان‌ها *" : "Social networks & messengers *"}
            </span>
          </div>
          <span
            className={`text-xs font-medium flex items-center gap-1 ${
              hasValidSocial ? "text-emerald-700" : "text-amber-700"
            }`}
          >
            {hasValidSocial ? (
              <>
                <CheckCircle2 className="size-3.5" aria-hidden />
                {fa ? "حداقل یک مورد تکمیل شد" : "Requirement met"}
              </>
            ) : (
              <>
                <AlertCircle className="size-3.5" aria-hidden />
                {fa ? "الزامی: حداقل ۱ مورد وارد شود" : "Required: enter at least 1"}
              </>
            )}
          </span>
        </div>

        <p className="text-xs text-muted-foreground leading-relaxed">
          {fa
            ? "برای هماهنگی کلاس‌ها، ارسال جزوات و اطلاعیه‌های فوری، ثبت آیدی یا شماره حداقل یکی از پیام‌رسان‌ها الزامی است."
            : "Provide at least one messenger or social handle for cohort coordination and direct notifications."}
        </p>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {SOCIAL_PLATFORMS.map((platform) => {
            const meta = SOCIAL_PLATFORM_META[platform];
            return (
              <div key={platform} className="grid gap-1.5">
                <label
                  htmlFor={`reg-social-${platform}`}
                  className="text-xs text-muted-foreground"
                >
                  {fa ? meta.labelFa : meta.labelEn}
                </label>
                <input
                  id={`reg-social-${platform}`}
                  name={platform}
                  type="text"
                  dir="ltr"
                  value={socials[platform]}
                  onChange={(e) => setSocial(platform, e.target.value)}
                  placeholder={fa ? meta.placeholderFa : meta.placeholderEn}
                  className="bg-background border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-foreground transition-colors text-start min-h-[42px]"
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <label htmlFor="reg-field" className="text-xs text-muted-foreground">
            {fa ? "رشته تحصیلی" : "Academic discipline"}
          </label>
          <input
            id="reg-field"
            name="field"
            defaultValue={initialField}
            placeholder={fa ? "مثلاً معماری" : "e.g. Architecture"}
            className="bg-background border border-border rounded-md px-3 py-2.5 text-sm outline-none focus:border-foreground transition-colors min-h-[44px]"
          />
        </div>
        <div className="grid gap-2">
          <label htmlFor="reg-edu" className="text-xs text-muted-foreground">
            {fa ? "مقطع یا سوابق" : "Degree / Experience"}
          </label>
          <input
            id="reg-edu"
            name="education"
            defaultValue={initialEducation}
            placeholder={fa ? "مثلاً کارشناسی معماری" : "e.g. B.Arch"}
            className="bg-background border border-border rounded-md px-3 py-2.5 text-sm outline-none focus:border-foreground transition-colors min-h-[44px]"
          />
        </div>
      </div>

      <div className="grid gap-2">
        <label htmlFor="reg-note" className="text-xs text-muted-foreground">
          {fa ? "توضیحات (اختیاری)" : "Note (optional)"}
        </label>
        <textarea
          id="reg-note"
          name="note"
          rows={3}
          placeholder={
            fa
              ? "مثلاً: سابقه کار با اتوکد دارم؛ می‌خواهم برای استخدام در دفتر تقویت شوم."
              : "Share your tool experience or goals for this cohort…"
          }
          className="w-full bg-background border border-border rounded-md p-3 text-sm outline-none focus:border-foreground transition-colors resize-y min-h-[44px]"
        />
      </div>

      <button
        type="submit"
        disabled={busy}
        className="flex min-h-[52px] sm:min-h-[50px] items-center justify-center gap-2 bg-foreground text-background rounded-xl sm:rounded-md px-6 text-sm font-medium hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 whitespace-nowrap"
      >
        {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        <span>
          {activeSlug
            ? fa
              ? "ثبت‌نام و رزرو صندلی"
              : "Submit registration & reserve seat"
            : fa
              ? "ثبت‌نام در آکادمی (بدون انتخاب دوره)"
              : "Complete Academy registration"}
        </span>
      </button>
      <p className="text-xs leading-5 text-muted-foreground">
        {fa
          ? "با ثبت‌نام، کد رهگیری اختصاصی دریافت می‌کنید و پس از تایید، فایل‌ها، کارتابل و پنل هنرجویی در اختیار شما قرار می‌گیرد."
          : "Upon registration you receive a tracking code and immediate access to your student portal inbox and profile."}
      </p>
    </form>
  );
}
