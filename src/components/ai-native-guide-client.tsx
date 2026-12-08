"use client";

import { useState, useCallback } from "react";
import { CheckCircle2, Download, Loader2, ArrowUpRight } from "lucide-react";
import { useLang } from "@/components/language-provider";
import { useToast } from "@/hooks/use-toast";
import { TurnstileField } from "@/components/turnstile-field";
import { buildPillarGuideSchema } from "@/lib/validation/schemas";
import { trackClientEvent } from "@/lib/track-client";

export function AiNativeGuideForm() {
  const { lang } = useLang();
  const fa = lang === "fa";
  const { toast } = useToast();

  const [busy, setBusy] = useState(false);
  const [unlockedCode, setUnlockedCode] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const onTurnstile = useCallback((t: string) => setTurnstileToken(t), []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);

    const payload = {
      name: String(fd.get("name") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      email: String(fd.get("email") ?? ""),
      discipline: String(fd.get("discipline") ?? ""),
      turnstileToken,
    };

    const validated = buildPillarGuideSchema(lang).safeParse(payload);
    if (!validated.success) {
      toast({
        title: fa ? "بررسی اطلاعات" : "Check form inputs",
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
          division: "academy",
          name: validated.data.name,
          phone: validated.data.phone,
          email: validated.data.email || "",
          topic: "AI-Native Architect PDF Playbook",
          preferredFormat: validated.data.discipline || "architect",
          message: `درخواست دریافت کتابچه معمار عصر هوش مصنوعی (${validated.data.discipline || "معماری"})`,
          source: "ai-native-pillar",
          turnstileToken,
        }),
      });
      const data = (await res.json()) as { error?: string; requestId?: string };
      if (!res.ok) {
        toast({
          title: fa ? "خطا در ثبت" : "Submission failed",
          description: data.error,
          variant: "destructive",
        });
        return;
      }

      trackClientEvent("form_submit", { label: "ai-native-pillar", lang });
      trackClientEvent("pdf_download", { label: "ai-native-architect-guide", lang });
      setUnlockedCode(data.requestId || "PDF-READY");
      form.reset();
      setTurnstileToken("");
      toast({
        title: fa ? "کتابچه آماده دانلود است" : "Your guide is ready to download",
      });
    } catch {
      toast({
        title: fa ? "خطا" : "Network error",
        description: fa ? "ارتباط با سرور برقرار نشد" : "Could not connect to server",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  if (unlockedCode) {
    return (
      <div className="rounded-lg border border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 dark:border-emerald-800 p-6 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="size-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden />
          <div>
            <h3 className="text-base font-medium text-foreground">
              {fa
                ? "دسترسی به نسخه کامل PDF فعال شد"
                : "Executive PDF Guide Unlocked"}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              {fa
                ? `کد پیگیری شما: ${unlockedCode}. چک‌لیست ۶ فصلی معمار عصر هوش مصنوعی را هم‌اکنون دانلود کنید.`
                : `Reference ID: ${unlockedCode}. Download the 6-chapter AI-Native Architect checklist below.`}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="/api/resources/ai-native-guide/"
            download="neeleh-ai-native-architect-guide.pdf"
            onClick={() =>
              trackClientEvent("pdf_download", { label: "ai-native-pdf-click", lang })
            }
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-foreground text-background px-5 text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <Download className="size-4" aria-hidden />
            <span>{fa ? "دانلود فایل PDF راهنما" : "Download PDF Guide"}</span>
          </a>
          <button
            type="button"
            onClick={() => setUnlockedCode(null)}
            className="inline-flex min-h-[44px] items-center rounded-md border border-border px-4 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {fa ? "ثبت درخواست جدید" : "Submit another request"}
          </button>
        </div>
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
      <div className="space-y-1">
        <h3 className="text-lg font-medium">
          {fa
            ? "دریافت نسخه PDF چک‌لیست و نقشه راه (رایگان)"
            : "Download the Free Executive Checklist (PDF)"}
        </h3>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {fa
            ? "مشخصات خود را وارد کنید تا فایل PDF شامل سرفصل‌های اجرایی ۶ مرحله‌ای و جدول ابزارها بلافاصله در اختیار شما قرار گیرد."
            : "Enter your details to unlock the 6-chapter implementation playbook & studio checklist PDF."}
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="pillar-name" className="block text-xs text-muted-foreground mb-1.5">
            {fa ? "نام و نام خانوادگی *" : "Full name *"}
          </label>
          <input
            id="pillar-name"
            name="name"
            required
            minLength={2}
            placeholder={fa ? "مثلاً سارا مرادی" : "e.g. Sara Moradi"}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="pillar-phone" className="block text-xs text-muted-foreground mb-1.5">
            {fa ? "شماره موبایل *" : "Mobile number *"}
          </label>
          <input
            id="pillar-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            required
            dir="ltr"
            placeholder="0912 345 6789"
            className={`${inputClass} text-start`}
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="pillar-email" className="block text-xs text-muted-foreground mb-1.5">
            {fa ? "ایمیل (اختیاری)" : "Email (optional)"}
          </label>
          <input
            id="pillar-email"
            name="email"
            type="email"
            dir="ltr"
            placeholder="architect@studio.com"
            className={`${inputClass} text-start`}
          />
        </div>
        <div>
          <label htmlFor="pillar-discipline" className="block text-xs text-muted-foreground mb-1.5">
            {fa ? "حوزه فعالیت فعلی" : "Current discipline"}
          </label>
          <select id="pillar-discipline" name="discipline" defaultValue="BIM / Revit" className={inputClass}>
            <option value="BIM / Revit">{fa ? "مدلسازی BIM / رویت" : "BIM / Autodesk Revit"}</option>
            <option value="Phase-2 / Drafting">{fa ? "طراحی فاز ۲ و اجرا" : "Phase-2 Construction Documentation"}</option>
            <option value="Computational / Rhino">{fa ? "طراحی پارامتریک / راینو" : "Computational / Rhino & Grasshopper"}</option>
            <option value="Studio Lead / Principal">{fa ? "مدیر دفتر معماری / کارفرما" : "Studio Principal / Firm Lead"}</option>
          </select>
        </div>
      </div>

      <TurnstileField onToken={onTurnstile} />

      <button
        type="submit"
        disabled={busy}
        className="w-full flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-foreground text-background px-6 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Download className="size-4" aria-hidden />}
        <span>{fa ? "دریافت فوری کتابچه PDF" : "Unlock & Download PDF"}</span>
        <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
      </button>
    </form>
  );
}
