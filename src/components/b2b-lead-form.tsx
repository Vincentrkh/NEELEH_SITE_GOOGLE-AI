"use client";

import { useState, useCallback } from "react";
import { Building2, CheckCircle2, Loader2, Send } from "lucide-react";
import { useLang } from "@/components/language-provider";
import { useToast } from "@/hooks/use-toast";
import { TurnstileField } from "@/components/turnstile-field";
import { buildB2bPilotSchema } from "@/lib/validation/schemas";
import { trackClientEvent } from "@/lib/track-client";

export function B2bLeadForm() {
  const { lang } = useLang();
  const fa = lang === "fa";
  const { toast } = useToast();

  const [busy, setBusy] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const onTurnstile = useCallback((t: string) => setTurnstileToken(t), []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);

    const candidate = {
      firmName: String(fd.get("firmName") ?? ""),
      contactName: String(fd.get("contactName") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      email: String(fd.get("email") ?? ""),
      teamSize: Number(fd.get("teamSize") ?? 6),
      packageTier: String(fd.get("packageTier") ?? ""),
      timeline: String(fd.get("timeline") ?? ""),
      needs: String(fd.get("needs") ?? ""),
      turnstileToken,
    };

    const validated = buildB2bPilotSchema(lang).safeParse(candidate);
    if (!validated.success) {
      toast({
        title: fa ? "اطلاعات فرم را بررسی کنید" : "Check form details",
        description: validated.error.issues[0]?.message,
        variant: "destructive",
      });
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/leads/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          division: "office",
          name: validated.data.contactName,
          phone: validated.data.phone,
          email: validated.data.email || "",
          organization: validated.data.firmName,
          projectScale: `تیم ${validated.data.teamSize} نفره`,
          topic: validated.data.packageTier,
          preferredFormat: "corporate",
          message: [
            validated.data.timeline ? `زمان‌بندی: ${validated.data.timeline}` : null,
            validated.data.needs,
          ]
            .filter(Boolean)
            .join("\n"),
          source: "b2b-pilot",
          turnstileToken,
        }),
      });

      const data = (await res.json()) as { error?: string; requestId?: string };
      if (!res.ok) {
        toast({
          title: fa ? "ثبت ناموفق" : "Could not submit",
          description: data.error,
          variant: "destructive",
        });
        return;
      }

      trackClientEvent("b2b_lead", {
        label: validated.data.packageTier,
        lang,
        meta: { teamSize: validated.data.teamSize },
      });
      trackClientEvent("form_submit", { label: "b2b-pilot", lang });

      form.reset();
      setTurnstileToken("");
      setRequestId(data.requestId ?? "PRJ-B2B");
      toast({
        title: fa ? "درخواست دوره سازمانی ثبت شد" : "B2B Pilot Request Received",
      });
    } catch {
      toast({
        title: fa ? "خطا" : "Network error",
        description: fa ? "ارتباط با سرور برقرار نشد" : "Server unreachable",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  if (requestId) {
    return (
      <div className="rounded-lg border border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 dark:border-emerald-800 p-8 text-center space-y-3">
        <CheckCircle2 className="size-9 mx-auto text-emerald-600" aria-hidden />
        <h3 className="text-lg font-medium">
          {fa ? "درخواست پایلوت سازمانی ثبت شد" : "Studio Pilot Inquiry Saved"}
        </h3>
        <div dir="ltr" className="font-mono text-sm font-semibold tabular-nums text-emerald-800 dark:text-emerald-300">
          {requestId}
        </div>
        <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
          {fa
            ? "پیشنهاد سرفصل اختصاصی و برنامه زمان‌بندی ۵ تا ۶ نفره متناسب با تیم شما آماده و برای جلسه معارفه با شما تماس گرفته می‌شود."
            : "Our technical lead will contact your studio shortly with a tailored 5–6 seat workshop plan."}
        </p>
        <button
          type="button"
          onClick={() => setRequestId(null)}
          className="inline-flex min-h-[44px] items-center rounded-md border border-border bg-background px-5 text-xs font-medium hover:bg-secondary transition-colors"
        >
          {fa ? "ثبت درخواست دیگر" : "Submit another inquiry"}
        </button>
      </div>
    );
  }

  const inputClass =
    "w-full min-h-[44px] rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-foreground transition-colors";

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-lg border border-border bg-card p-6 sm:p-8 space-y-4"
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
        <div className="inline-flex items-center gap-2 text-sm font-medium">
          <Building2 className="size-4 text-muted-foreground" aria-hidden />
          <span>{fa ? "درخواست برگزاری پایلوت سازمانی (B2B)" : "Request a Studio Training Pilot"}</span>
        </div>
        <span className="text-[11px] font-mono text-muted-foreground">B2B</span>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="b2b-firm" className="block text-xs text-muted-foreground mb-1.5">
            {fa ? "نام دفتر معماری / مهندسان مشاور *" : "Architecture Firm / Company *"}
          </label>
          <input
            id="b2b-firm"
            name="firmName"
            required
            minLength={2}
            placeholder={fa ? "مثلاً دفتر معماری آوا" : "e.g. Ava Architects Studio"}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="b2b-contact" className="block text-xs text-muted-foreground mb-1.5">
            {fa ? "نام مدیر یا نماینده *" : "Principal / Contact Name *"}
          </label>
          <input
            id="b2b-contact"
            name="contactName"
            required
            minLength={3}
            placeholder={fa ? "نام و نام خانوادگی" : "Full name"}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="b2b-phone" className="block text-xs text-muted-foreground mb-1.5">
            {fa ? "تلفن مستقیم *" : "Direct Mobile *"}
          </label>
          <input
            id="b2b-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            required
            dir="ltr"
            placeholder="0912 345 6789"
            className={`${inputClass} text-start`}
          />
        </div>
        <div>
          <label htmlFor="b2b-email" className="block text-xs text-muted-foreground mb-1.5">
            {fa ? "ایمیل کاری (اختیاری)" : "Work Email (optional)"}
          </label>
          <input
            id="b2b-email"
            name="email"
            type="email"
            dir="ltr"
            placeholder="studio@firm.com"
            className={`${inputClass} text-start`}
          />
        </div>
        <div>
          <label htmlFor="b2b-size" className="block text-xs text-muted-foreground mb-1.5">
            {fa ? "تعداد اعضای تیم" : "Team Size"}
          </label>
          <input
            id="b2b-size"
            name="teamSize"
            type="number"
            min={2}
            max={60}
            defaultValue={6}
            dir="ltr"
            className={`${inputClass} text-start tabular-nums`}
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="b2b-package" className="block text-xs text-muted-foreground mb-1.5">
            {fa ? "بسته آموزشی پیشنهادی *" : "Training Package *"}
          </label>
          <select
            id="b2b-package"
            name="packageTier"
            defaultValue="BIM & Phase-2 Standardization"
            className={inputClass}
          >
            <option value="BIM & Phase-2 Standardization">
              {fa ? "بسته ۱ · استانداردسازی BIM و فاز ۲ (۵–۶ نفر)" : "Tier 1 · BIM & Phase-2 Standardization"}
            </option>
            <option value="Computational & Grasshopper Pipeline">
              {fa ? "بسته ۲ · پایپ‌لاین پارامتریک و Grasshopper" : "Tier 2 · Computational & Grasshopper"}
            </option>
            <option value="AI-Native Studio Automation">
              {fa ? "بسته ۳ · استقرار جریان کار AI و اتوماسیون دفتر" : "Tier 3 · AI-Native Office Automation"}
            </option>
          </select>
        </div>
        <div>
          <label htmlFor="b2b-timeline" className="block text-xs text-muted-foreground mb-1.5">
            {fa ? "بازه زمانی مطلوب" : "Target Timeline"}
          </label>
          <select id="b2b-timeline" name="timeline" defaultValue="This month" className={inputClass}>
            <option value="Immediate (within 2 weeks)">
              {fa ? "فوری (طی ۲ هفته آینده)" : "Immediate (within 2 weeks)"}
            </option>
            <option value="This month">
              {fa ? "طی ماه جاری" : "This month"}
            </option>
            <option value="Next quarter">
              {fa ? "فصل آینده" : "Next quarter"}
            </option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="b2b-needs" className="block text-xs text-muted-foreground mb-1.5">
          {fa ? "گلوگاه‌های فعلی تیم و نرم‌افزارهای مورد استفاده" : "Current workflow bottlenecks & active software"}
        </label>
        <textarea
          id="b2b-needs"
          name="needs"
          rows={3}
          placeholder={
            fa
              ? "نرم‌افزارهای فعلی دفتر (AutoCAD، Revit، Rhino...) و هدف اصلی شما از دوره سازمانی را بنویسید..."
              : "Share your current tools (AutoCAD, Revit, Rhino) and key studio bottlenecks..."
          }
          className={`${inputClass} resize-y`}
        />
      </div>

      <TurnstileField onToken={onTurnstile} />

      <button
        type="submit"
        disabled={busy}
        className="w-full flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-foreground text-background px-6 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
        <span>{fa ? "ارسال درخواست پایلوت سازمانی" : "Submit B2B Pilot Request"}</span>
      </button>
    </form>
  );
}
