"use client";

import { useState, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/components/language-provider";
import { useSkin } from "@/components/skin-provider";
import { TurnstileField } from "@/components/turnstile-field";
import { buildContactLeadSchema } from "@/lib/validation/schemas";
import { trackClientEvent } from "@/lib/track-client";
import type { SectionDivision } from "@/lib/skin-shared";
import { Loader2, CheckCircle2, Send, Building2, GraduationCap } from "lucide-react";

type LeadFormProps = {
  compact?: boolean;
  tone?: "default" | "crimson";
  division?: SectionDivision;
};

/**
 * Section-aware consultation & project inquiry form:
 * - Neeleh Office ("office" / skin="tresmares"): project scope, organization, project scale -> POST /api/office-inquiries (PRJ-...)
 * - Neeleh Academy ("academy" / skin="neeleh"): course tracks & class format -> POST /api/leads (REQ-...)
 */
export function LeadForm({ compact = false, tone = "default", division }: LeadFormProps) {
  const { toast } = useToast();
  const { lang } = useLang();
  const { skin } = useSkin();
  const fa = lang === "fa";

  const activeDivision: SectionDivision =
    division ?? (skin === "tresmares" ? "office" : "academy");
  const isOffice = activeDivision === "office";

  const [busy, setBusy] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const handleTurnstileToken = useCallback((token: string) => setTurnstileToken(token), []);

  const isCrimson = tone === "crimson";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);

    const endpoint = isOffice ? "/api/office-inquiries" : "/api/leads";
    const rawPayload = isOffice
      ? {
          division: "office" as const,
          name: String(fd.get("name") ?? ""),
          phone: String(fd.get("phone") ?? ""),
          email: String(fd.get("email") ?? ""),
          organization: String(fd.get("organization") ?? ""),
          projectScale: String(fd.get("projectScale") ?? ""),
          topic: String(fd.get("topic") ?? ""),
          preferredFormat: String(fd.get("preferredFormat") ?? ""),
          message: String(fd.get("message") ?? ""),
          source: compact ? "office-compact" : "office-contact",
          turnstileToken,
        }
      : {
          division: "academy" as const,
          name: String(fd.get("name") ?? ""),
          phone: String(fd.get("phone") ?? ""),
          email: String(fd.get("email") ?? ""),
          topic: String(fd.get("topic") ?? ""),
          preferredFormat: String(fd.get("preferredFormat") ?? ""),
          message: String(fd.get("message") ?? ""),
          source: compact ? "academy-dial" : "consult",
          turnstileToken,
        };

    const validated = buildContactLeadSchema(fa ? "fa" : "en").safeParse(rawPayload);
    if (!validated.success) {
      toast({
        title: fa ? "اطلاعات فرم را بررسی کنید" : "Check form inputs",
        description: validated.error.issues[0]?.message,
        variant: "destructive",
      });
      return;
    }

    setBusy(true);

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rawPayload),
      });
      const data = (await res.json()) as { error?: string; requestId?: string };
      if (!res.ok) {
        toast({
          title: fa ? "ارسال نشد" : "Could not submit",
          description: data.error,
          variant: "destructive",
        });
        return;
      }
      form.reset();
      setTurnstileToken("");
      trackClientEvent("form_submit", {
        label: rawPayload.source,
        lang: fa ? "fa" : "en",
        meta: { division: activeDivision },
      });
      setRequestId(data.requestId ?? (isOffice ? "PRJ-NEW" : "REQ-NEW"));
      toast({
        title: isOffice
          ? fa
            ? "درخواست همکاری در دفتر نیله ثبت شد"
            : "Project inquiry sent to Neeleh Office"
          : fa
            ? "درخواست مشاوره آکادمی ثبت شد"
            : "Academic consultation saved",
      });
    } catch {
      toast({
        title: fa ? "خطا" : "Network error",
        description: fa ? "ارتباط با سرور برقرار نشد" : "Could not reach server",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  if (requestId) {
    return (
      <div
        className={`rounded-lg border p-6 sm:p-8 text-center ${
          isCrimson
            ? "border-white/25 bg-black/25 text-white"
            : isOffice
              ? "border-[var(--tm-hairline)] bg-[var(--tm-grey-lightest)] text-[var(--tm-darkest)]"
              : "border-emerald-300 bg-emerald-50 text-emerald-950"
        }`}
      >
        <CheckCircle2
          className={`size-10 mx-auto mb-3 ${
            isCrimson
              ? "text-amber-200"
              : isOffice
                ? "text-[#e41613]"
                : "text-emerald-600"
          }`}
        />
        <h3 className="text-lg font-medium mb-1">
          {isOffice
            ? fa
              ? "درخواست پروژه در دفتر نیله ثبت شد"
              : "Project inquiry received by Neeleh Office"
            : fa
              ? "درخواست مشاوره آموزشی ثبت شد"
              : "Academy consultation request received"}
        </h3>
        <div
          dir="ltr"
          className={`inline-block my-2 font-mono text-sm font-semibold tabular-nums ${
            isCrimson
              ? "text-amber-200"
              : isOffice
                ? "text-[#e41613]"
                : "text-emerald-800"
          }`}
        >
          {requestId}
        </div>
        <p
          className={`text-sm leading-relaxed ${
            isCrimson
              ? "text-white/85"
              : isOffice
                ? "text-[var(--tm-darkest)]/75"
                : "text-emerald-900/80"
          }`}
        >
          {isOffice
            ? fa
              ? "اطلاعات پروژه شما به میز فنی و مدیریت دفتر معماری نیله ارسال شد. پس از بررسی اسناد و مقیاس کار، به‌زودی با شما تماس می‌گیریم."
              : "Your inquiry has been routed to the Neeleh Office engineering & studio desk. Our technical lead will contact you shortly."
            : fa
              ? "درخواست شما در صف بررسی مشاوران آموزشی آکادمی نیله قرار گرفت. به زودی با شما تماس می‌گیریم."
              : "Your consultation request is queued for an academic advisor at Neeleh Academy. We will reach out shortly."}
        </p>
        <button
          type="button"
          onClick={() => setRequestId(null)}
          className={`mt-5 inline-flex min-h-[44px] items-center rounded-md border px-5 text-sm transition-colors whitespace-nowrap ${
            isCrimson
              ? "border-white/30 text-white hover:bg-white/10"
              : isOffice
                ? "border-[var(--tm-hairline)] text-[var(--tm-darkest)] hover:bg-[var(--tm-white)]"
                : "border-emerald-300 text-emerald-900 hover:bg-emerald-100"
          }`}
        >
          {isOffice
            ? fa
              ? "ثبت درخواست پروژه جدید"
              : "Submit another project brief"
            : fa
              ? "ثبت درخواست جدید"
              : "Submit another request"}
        </button>
      </div>
    );
  }

  const labelClass = `block text-xs mb-1.5 ${
    isCrimson
      ? "text-white/80"
      : isOffice
        ? "text-[var(--tm-darkest)]/75 font-medium"
        : "text-muted-foreground"
  }`;

  const inputClass = isCrimson
    ? "w-full bg-white/10 border border-white/25 rounded-xl sm:rounded-md px-3.5 py-2.5 text-sm text-white placeholder:text-white/50 outline-none focus:border-white transition-colors min-h-[48px] sm:min-h-[44px]"
    : isOffice
      ? "w-full bg-[var(--tm-white)] border border-[var(--tm-hairline)] rounded-xl sm:rounded-md px-3.5 py-2.5 text-sm text-[var(--tm-darkest)] placeholder:text-[var(--tm-darkest)]/45 outline-none focus:border-[#e41613] transition-colors min-h-[48px] sm:min-h-[44px]"
      : "w-full bg-background border border-border rounded-xl sm:rounded-md px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-foreground transition-colors min-h-[48px] sm:min-h-[44px]";

  const optionClass = isOffice
    ? "text-[var(--tm-darkest)] bg-[var(--tm-white)]"
    : "text-foreground bg-background";

  const idPrefix = `${activeDivision}-${compact ? "compact" : "full"}`;

  return (
    <form
      onSubmit={onSubmit}
      data-division={activeDivision}
      className={`space-y-4 rounded-2xl sm:rounded-lg border p-5 sm:p-8 ${
        isCrimson
          ? "border-white/25 bg-black/25 text-white"
          : isOffice
            ? "border-[var(--tm-hairline)] bg-[var(--tm-grey-lightest)] text-[var(--tm-darkest)]"
            : "border-border bg-card text-foreground"
      }`}
    >
      {/* Section Header Strip distinguishing Office Brief vs Academy Advising */}
      <div
        className={`flex items-center justify-between gap-2 pb-3 border-b ${
          isCrimson
            ? "border-white/15"
            : isOffice
              ? "border-[var(--tm-hairline)]"
              : "border-border"
        }`}
      >
        <div className="inline-flex items-center gap-2 text-xs font-medium">
          {isOffice ? (
            <Building2 className="size-4 text-[#e41613]" aria-hidden />
          ) : (
            <GraduationCap
              className={`size-4 ${isCrimson ? "text-amber-200" : "text-foreground/75"}`}
              aria-hidden
            />
          )}
          <span>
            {isOffice
              ? fa
                ? "بریف فنی پروژه و همکاری با دفتر نیله"
                : "Neeleh Office — Project & BIM Brief"
              : fa
                ? "فرم مشاوره آموزشی آکادمی نیله"
                : "Neeleh Academy — Course Advising"}
          </span>
        </div>
        <span
          className={`text-[11px] font-mono ${
            isCrimson
              ? "text-white/60"
              : isOffice
                ? "text-[var(--tm-darkest)]/55"
                : "text-muted-foreground"
          }`}
        >
          {isOffice ? "PRJ" : "REQ"}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${idPrefix}-name`} className={labelClass}>
            {isOffice
              ? fa
                ? "نام و نام خانوادگی / نماینده دفتر *"
                : "Contact name / principal *"
              : fa
                ? "نام و نام خانوادگی *"
                : "Full name *"}
          </label>
          <input
            id={`${idPrefix}-name`}
            name="name"
            required
            minLength={3}
            placeholder={
              isOffice
                ? fa
                  ? "مثلاً مهندس سهراب رضایی"
                  : "e.g. Eng. Sohrab Rezaei"
                : fa
                  ? "مثلاً امیر کریمی"
                  : "e.g. Sara Moradi"
            }
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-phone`} className={labelClass}>
            {isOffice
              ? fa
                ? "شماره تماس مستقیم *"
                : "Direct mobile *"
              : fa
                ? "شماره تماس *"
                : "Phone number *"}
          </label>
          <input
            id={`${idPrefix}-phone`}
            name="phone"
            required
            inputMode="tel"
            dir="ltr"
            placeholder="0912 345 6789"
            autoComplete="tel"
            className={`${inputClass} text-start`}
          />
        </div>
      </div>

      {!compact && isOffice && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${idPrefix}-org`} className={labelClass}>
              {fa ? "نام دفتر، شرکت یا کارفرما (اختیاری)" : "Firm, studio, or client name (optional)"}
            </label>
            <input
              id={`${idPrefix}-org`}
              name="organization"
              placeholder={fa ? "مثلاً دفتر معماری آوا / کارفرمای شخصی" : "e.g. Ava Architects Studio"}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor={`${idPrefix}-scale`} className={labelClass}>
              {fa ? "مقیاس و زیربنای پروژه" : "Project scale / scope"}
            </label>
            <select id={`${idPrefix}-scale`} name="projectScale" defaultValue="" className={inputClass}>
              <option value="" className={optionClass}>
                {fa ? "انتخاب محدوده مقیاس" : "Select project scale"}
              </option>
              <option value="Residential / Villa (< 1,000 m²)" className={optionClass}>
                {fa ? "مسکونی / ویلایی (زیر ۱,۰۰۰ متر)" : "Residential / Villa (< 1,000 m²)"}
              </option>
              <option value="Commercial / Mixed-Use (1,000–5,000 m²)" className={optionClass}>
                {fa ? "تجاری / اداری / مختلط (۱,۰۰۰ تا ۵,۰۰۰ متر)" : "Commercial / Mixed-Use (1,000–5,000 m²)"}
              </option>
              <option value="Large-Scale / Urban (> 5,000 m²)" className={optionClass}>
                {fa ? "کلان‌مقیاس / مجتمع / شهری (بالای ۵,۰۰۰ متر)" : "Large-Scale / Urban (> 5,000 m²)"}
              </option>
              <option value="Studio BIM Setup & Standards" className={optionClass}>
                {fa ? "استقرار BIM و استانداردسازی دفتر" : "Studio BIM Setup & Standards"}
              </option>
              <option value="Parametric Facade / AI Pipeline" className={optionClass}>
                {fa ? "نمای پارامتریک یا پایپ‌لاین AI" : "Parametric Facade / AI Pipeline"}
              </option>
            </select>
          </div>
        </div>
      )}

      {!compact && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${idPrefix}-topic`} className={labelClass}>
              {isOffice
                ? fa
                  ? "خدمت تخصصی مورد نیاز"
                  : "Required service scope"
                : fa
                  ? "مسیر مورد نظر"
                  : "Track of interest"}
            </label>
            {isOffice ? (
              <select id={`${idPrefix}-topic`} name="topic" defaultValue="" className={inputClass}>
                <option value="" className={optionClass}>
                  {fa ? "انتخاب خدمت یا مشاوره فنی" : "Select engineering or design service"}
                </option>
                <option value="Phase-2 Architectural Documentation" className={optionClass}>
                  {fa ? "طراحی معماری و نقشه‌های اجرایی فاز ۲" : "Architectural Design & Phase-2 Documentation"}
                </option>
                <option value="BIM Modeling & Clash Coordination" className={optionClass}>
                  {fa ? "مدل‌سازی BIM (Revit) و کلش‌تست بین‌رشته‌ای" : "BIM Implementation & Clash Coordination"}
                </option>
                <option value="Parametric Facade & Fabrication" className={optionClass}>
                  {fa ? "طراحی پارامتریک، نما و جزئیات ساخت (Grasshopper)" : "Parametric Facades & Fabrication"}
                </option>
                <option value="AI Workflows & Office Automation" className={optionClass}>
                  {fa ? "سیستم‌های هوش مصنوعی و اتوماسیون دفتر" : "AI Studio Systems & Automation"}
                </option>
                <option value="B2B Studio Standards & Technical Audit" className={optionClass}>
                  {fa ? "بازبینی فنی اسناد و ارتقای استاندارد تیم دفتر" : "Technical Review & B2B Team Standards"}
                </option>
              </select>
            ) : (
              <select id={`${idPrefix}-topic`} name="topic" defaultValue="" className={inputClass}>
                <option value="" className={optionClass}>
                  {fa ? "انتخاب مسیر یا راهنمایی مشاور" : "Help me choose a track"}
                </option>
                <option value="Foundation (AutoCAD/SketchUp)" className={optionClass}>
                  {fa ? "لایه ۱ · اتوکد فاز ۲ / اسکچاپ" : "Tier 1 · AutoCAD Phase-2 / SketchUp"}
                </option>
                <option value="BIM (Revit)" className={optionClass}>
                  {fa ? "لایه ۱ · مدلسازی BIM با Revit" : "Tier 1 · Revit Architecture BIM"}
                </option>
                <option value="Modeling & Render (Rhino/V-Ray/Enscape)" className={optionClass}>
                  {fa ? "لایه ۲ · راینو / رندرینگ / اکسل" : "Tier 2 · Rhino / Rendering / Excel BOQ"}
                </option>
                <option value="Computational & Grasshopper" className={optionClass}>
                  {fa ? "لایه ۳ · گرس‌هاپر و طراحی پارامتریک" : "Tier 3 · Grasshopper & Parametric"}
                </option>
                <option value="AI & Office Automation" className={optionClass}>
                  {fa ? "لایه ۳ · اتوماسیون دفتر و هوش مصنوعی" : "Tier 3 · Automation & AI Architecture"}
                </option>
              </select>
            )}
          </div>
          <div>
            <label htmlFor={`${idPrefix}-format`} className={labelClass}>
              {isOffice
                ? fa
                  ? "نحوه همکاری"
                  : "Engagement mode"
                : fa
                  ? "شیوه حضور"
                  : "Preferred format"}
            </label>
            {isOffice ? (
              <select
                id={`${idPrefix}-format`}
                name="preferredFormat"
                defaultValue="project-contract"
                className={inputClass}
              >
                <option value="project-contract" className={optionClass}>
                  {fa ? "قرارداد طراحی / اجرای فنی پروژه" : "Project Delivery / Design Contract"}
                </option>
                <option value="bim-consulting" className={optionClass}>
                  {fa ? "مشاوره تخصصی و ممیزی سیستم BIM" : "BIM Advisory & Technical Audit"}
                </option>
                <option value="remote-nationwide" className={optionClass}>
                  {fa ? "همکاری از راه دور (سراسر کشور)" : "Nationwide Remote Collaboration"}
                </option>
                <option value="in-person-damghan" className={optionClass}>
                  {fa ? "جلسه حضوری — دفتر مرکزی دامغان" : "On-site Meeting — Damghan Studio"}
                </option>
              </select>
            ) : (
              <select
                id={`${idPrefix}-format`}
                name="preferredFormat"
                defaultValue="in-person"
                className={inputClass}
              >
                <option value="in-person" className={optionClass}>
                  {fa ? "حضوری — دامغان" : "In-person — Damghan"}
                </option>
                <option value="hybrid" className={optionClass}>
                  {fa ? "آنلاین / هیبرید" : "Live Online / Hybrid"}
                </option>
                <option value="corporate" className={optionClass}>
                  {fa ? "دوره سازمانی دفاتر معماری" : "B2B Studio Workshop"}
                </option>
              </select>
            )}
          </div>
        </div>
      )}

      {!compact && (
        <div>
          <label htmlFor={`${idPrefix}-email`} className={labelClass}>
            {isOffice
              ? fa
                ? "ایمیل کاری / رسمی (اختیاری)"
                : "Work email (optional)"
              : fa
                ? "ایمیل (اختیاری)"
                : "Email (optional)"}
          </label>
          <input
            id={`${idPrefix}-email`}
            name="email"
            type="email"
            dir="ltr"
            placeholder={isOffice ? "studio@firm.com" : "you@example.com"}
            className={`${inputClass} text-start`}
          />
        </div>
      )}

      <div>
        <label htmlFor={`${idPrefix}-msg`} className={labelClass}>
          {isOffice
            ? fa
              ? "شرح پروژه، شهر، وضعیت اسناد و زمان‌بندی"
              : "Project brief, city, and target schedule"
            : fa
              ? "سوابق یا پرسش شما"
              : "Your background or question"}
        </label>
        <textarea
          id={`${idPrefix}-msg`}
          name="message"
          rows={compact ? 2 : 3}
          placeholder={
            isOffice
              ? fa
                ? "درباره شهر و نوع پروژه، مرحله فعلی (فاز ۱/۲/اجرا)، خروجی مورد نیاز و زمان تحویل بنویسید…"
                : "Describe project city, current phase, deliverables needed (Phase-2 / BIM / AI), and timeline…"
              : fa
                ? "درباره رشته، نرم‌افزارهایی که بلدید و هدف شغلی خود بنویسید…"
                : "Share your discipline, current tools, and career or learning goals…"
          }
          className={`${inputClass} resize-y`}
        />
      </div>

      <TurnstileField onToken={handleTurnstileToken} />

      <button
        type="submit"
        disabled={busy}
        className={`w-full flex min-h-[50px] sm:min-h-[48px] items-center justify-center gap-2 rounded-xl sm:rounded-md px-6 text-sm font-medium transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50 whitespace-nowrap ${
          isCrimson
            ? "bg-white text-black"
            : isOffice
              ? "bg-[#e41613] text-white"
              : "bg-foreground text-background"
        }`}
      >
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        <span>
          {isOffice
            ? fa
              ? "ارسال درخواست پروژه به دفتر نیله"
              : "Submit Inquiry to Neeleh Office"
            : fa
              ? "ارسال درخواست مشاوره آموزشی"
              : "Request academic consultation"}
        </span>
      </button>

      <p
        className={`text-xs leading-relaxed ${
          isCrimson
            ? "text-white/70"
            : isOffice
              ? "text-[var(--tm-darkest)]/65"
              : "text-muted-foreground"
        }`}
      >
        {isOffice
          ? fa
            ? "اطلاعات و اسناد پروژه شما کاملاً محرمانه می‌ماند و مستقیماً به میز فنی و مدیریت دفتر معماری نیله ارسال می‌شود."
            : "Your project brief remains strictly confidential and is routed directly to the Neeleh Office studio desk."
          : fa
            ? "اطلاعات شما محرمانه می‌ماند و تنها برای هماهنگی جلسه مشاوره آموزشی آکادمی نیله استفاده می‌شود."
            : "Your details remain confidential and are used solely to schedule your academic advising call."}
      </p>
    </form>
  );
}
