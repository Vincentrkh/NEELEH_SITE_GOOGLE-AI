"use client";

import { useCallback, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Globe,
  Info,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { TurnstileField } from "@/components/turnstile-field";
import { COMMON_COUNTRIES, type ProductionLocale } from "@/config/production-support";
import {
  BUDGET_RANGE_LABELS,
  COMMON_TIMEZONES,
  CONTACT_METHOD_LABELS,
  PRODUCTION_BUDGET_RANGES,
  PRODUCTION_CONTACT_METHODS,
  PRODUCTION_PROJECT_STATUSES,
  PRODUCTION_SERVICE_CATEGORIES,
  PROJECT_STATUS_LABELS,
  SERVICE_CATEGORY_LABELS,
  type ProductionBudgetRange,
  type ProductionContactMethod,
  type ProductionProjectStatus,
  type ProductionServiceCategory,
} from "@/lib/domain/production-support";

type FormState = {
  contactName: string;
  companyName: string;
  businessEmail: string;
  companyWebsite: string;
  companyCountry: string;
  projectCountry: string;
  requestedService: ProductionServiceCategory | "";
  softwareAndVersion: string;
  projectStatus: ProductionProjectStatus | "";
  expectedDeadline: string;
  estimatedWorkScope: string;
  budgetRange: ProductionBudgetRange | "";
  preferredTimezone: string;
  projectDescription: string;
  preferredContactMethod: ProductionContactMethod | "";
  consentProcessing: boolean;
  authorizedToShare: boolean;
  websiteTrap: string;
};

type FieldErrors = Partial<Record<keyof FormState, string>>;

type SubmissionResult = {
  referenceCode: string;
  duplicatePrevented: boolean;
  serviceLabel: string;
  businessEmail: string;
};

function isValidOptionalHttpUrl(raw: string): boolean {
  const s = raw.trim();
  if (!s) return true;
  try {
    const parsed = new URL(s);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function ProductionSupportIntakeForm({
  locale,
  initialService,
}: {
  locale: ProductionLocale;
  initialService?: ProductionServiceCategory | "";
}) {
  const fa = locale === "fa";
  const altLocale: ProductionLocale = fa ? "en" : "fa";
  const backHref = `/${locale}/office/production-support/`;
  const altHref = `/${altLocale}/office/start-project/`;
  const BackArrow = fa ? ArrowRight : ArrowLeft;

  const [form, setForm] = useState<FormState>({
    contactName: "",
    companyName: "",
    businessEmail: "",
    companyWebsite: "",
    companyCountry: "",
    projectCountry: "",
    requestedService: initialService || "",
    softwareAndVersion: "",
    projectStatus: "",
    expectedDeadline: "",
    estimatedWorkScope: "",
    budgetRange: "",
    preferredTimezone: "",
    projectDescription: "",
    preferredContactMethod: "EMAIL",
    consentProcessing: false,
    authorizedToShare: false,
    websiteTrap: "",
  });

  const [turnstileToken, setTurnstileToken] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (formError) setFormError(null);
  };

  function validateClient(): FieldErrors {
    const next: FieldErrors = {};
    if (form.contactName.trim().length < 2) {
      next.contactName = fa
        ? "نام و نام خانوادگی حداقل ۲ کاراکتر باشد."
        : "Contact name must be at least 2 characters.";
    }
    if (form.companyName.trim().length < 2) {
      next.companyName = fa
        ? "نام شرکت یا استودیو الزامی است."
        : "Company or studio name is required.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.businessEmail.trim())) {
      next.businessEmail = fa
        ? "نشانی ایمیل کاری معتبر وارد کنید."
        : "Please enter a valid business email address.";
    }
    if (!isValidOptionalHttpUrl(form.companyWebsite)) {
      next.companyWebsite = fa
        ? "نشانی وب‌سایت یا LinkedIn باید با https:// یا http:// شروع شود."
        : "Website or LinkedIn URL must start with https:// or http://.";
    }
    if (form.companyCountry.trim().length < 2) {
      next.companyCountry = fa
        ? "کشور محل شرکت الزامی است."
        : "Please select or specify the company country.";
    }
    if (form.projectCountry.trim().length < 2) {
      next.projectCountry = fa
        ? "کشور محل پروژه الزامی است."
        : "Please select or specify the project country.";
    }
    if (!form.requestedService) {
      next.requestedService = fa
        ? "نوع خدمت مورد نیاز را انتخاب کنید."
        : "Please select a requested service.";
    }
    if (form.softwareAndVersion.trim().length < 2) {
      next.softwareAndVersion = fa
        ? "نرم‌افزار و نسخه مورد استفاده را وارد کنید."
        : "Please specify software and version (e.g., Revit 2024).";
    }
    if (!form.projectStatus) {
      next.projectStatus = fa
        ? "وضعیت فعلی پروژه را انتخاب کنید."
        : "Please select the current project status.";
    }
    if (!form.expectedDeadline || Number.isNaN(new Date(form.expectedDeadline).getTime())) {
      next.expectedDeadline = fa
        ? "تاریخ تحویل مورد انتظار معتبر نیست."
        : "Please select a valid expected deadline.";
    }
    if (form.estimatedWorkScope.trim().length < 4) {
      next.estimatedWorkScope = fa
        ? "برآورد اولیه حجم کار را وارد کنید."
        : "Please describe the estimated work scope.";
    }
    if (form.projectDescription.trim().length < 20) {
      next.projectDescription = fa
        ? "شرح پروژه باید حداقل ۲۰ کاراکتر باشد."
        : "Project description must be at least 20 characters.";
    }
    if (!form.preferredContactMethod) {
      next.preferredContactMethod = fa
        ? "روش تماس ترجیحی را انتخاب کنید."
        : "Please choose a preferred contact method.";
    }
    if (!form.consentProcessing) {
      next.consentProcessing = fa
        ? "تأیید رضایت به پردازش اطلاعات ارسالی الزامی است."
        : "Consent to process the submitted information is required.";
    }
    if (!form.authorizedToShare) {
      next.authorizedToShare = fa
        ? "تأیید داشتن مجوز اشتراک‌گذاری اطلاعات الزامی است."
        : "Please confirm you are authorized to share this information.";
    }
    return next;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitLockRef.current || submitting) return;

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      setFormError(
        fa
          ? "لطفاً فیلدهای مشخص‌شده را بررسی و تکمیل کنید."
          : "Please review and complete the highlighted fields.",
      );
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);
    setFormError(null);
    setErrors({});

    try {
      const res = await fetch("/api/production-support/requests/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactName: form.contactName.trim(),
          companyName: form.companyName.trim(),
          businessEmail: form.businessEmail.trim(),
          companyWebsite: form.companyWebsite.trim(),
          companyCountry: form.companyCountry.trim(),
          projectCountry: form.projectCountry.trim(),
          requestedService: form.requestedService,
          softwareAndVersion: form.softwareAndVersion.trim(),
          projectStatus: form.projectStatus,
          expectedDeadline: form.expectedDeadline,
          estimatedWorkScope: form.estimatedWorkScope.trim(),
          budgetRange: form.budgetRange,
          preferredTimezone: form.preferredTimezone,
          projectDescription: form.projectDescription.trim(),
          preferredContactMethod: form.preferredContactMethod,
          consentProcessing: form.consentProcessing,
          authorizedToShare: form.authorizedToShare,
          locale,
          source: `web:${locale}:start-project`,
          turnstileToken,
          websiteTrap: form.websiteTrap,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        referenceCode?: string;
        duplicatePrevented?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
      } | null;

      if (!res.ok || !data?.ok) {
        if (data?.fieldErrors) {
          setErrors(data.fieldErrors as FieldErrors);
        }
        setFormError(
          data?.error ||
            (fa
              ? "ارسال درخواست با خطا مواجه شد. لطفاً دوباره تلاش کنید."
              : "Could not submit your request. Please try again."),
        );
        return;
      }

      const svc = form.requestedService
        ? fa
          ? SERVICE_CATEGORY_LABELS[form.requestedService].fa
          : SERVICE_CATEGORY_LABELS[form.requestedService].en
        : "";

      setResult({
        referenceCode: data.referenceCode || "PS-RECEIVED",
        duplicatePrevented: Boolean(data.duplicatePrevented),
        serviceLabel: svc,
        businessEmail: form.businessEmail.trim(),
      });
      setCopied(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setFormError(
        fa
          ? "ارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت را بررسی کنید."
          : "Network error while submitting your request. Please try again.",
      );
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  }

  async function handleCopyRef() {
    if (!result?.referenceCode) return;
    try {
      await navigator.clipboard.writeText(result.referenceCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable — reference remains selectable text
    }
  }

  const inputBase =
    "w-full border border-[var(--tm-border-strong)] bg-[var(--tm-white)] px-3.5 py-2.5 text-sm text-[var(--tm-darkest)] placeholder:text-[var(--tm-muted)] focus:border-[var(--tm-darkest)] focus:outline-none";
  const labelBase = "block text-xs font-semibold text-[var(--tm-darkest)] mb-1";
  const hintBase = "text-[11px] text-[var(--tm-muted)] mb-1.5 leading-relaxed";
  const errText = "mt-1 text-xs text-[var(--tm-main-dark)]";

  return (
    <main
      dir={fa ? "rtl" : "ltr"}
      lang={locale}
      className="flex-1 pt-[76px] md:pt-[88px] pb-20 sm:pb-24"
    >
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 pt-6 pb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--tm-hairline)]">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--tm-darkest)] hover:text-[var(--tm-main)] transition-colors"
        >
          <BackArrow className="size-3.5" aria-hidden />
          {fa ? "بازگشت به صفحه پشتیبانی تولید" : "Back to Production Support"}
        </Link>

        <Link
          href={altHref}
          hrefLang={altLocale}
          className="inline-flex items-center gap-1.5 border border-[var(--tm-hairline)] px-3 py-1.5 text-xs font-medium text-[var(--tm-darkest)] hover:border-[var(--tm-main)] transition-colors"
        >
          <Globe className="size-3.5 text-[var(--tm-main)]" aria-hidden />
          {fa ? "English form" : "فرم فارسی"}
        </Link>
      </div>

      <section className="max-w-[1160px] mx-auto px-5 sm:px-8 pt-10 sm:pt-12">
        {result ? (
          <div
            role="status"
            aria-live="polite"
            className="border border-emerald-700/25 bg-[var(--tm-lightest)] p-6 sm:p-10 space-y-8"
          >
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-emerald-800 text-xs font-semibold">
                <CheckCircle2 className="size-4 shrink-0" aria-hidden />
                {result.duplicatePrevented
                  ? fa
                    ? "درخواست مشابه اخیراً ثبت شده است"
                    : "Existing Recent Request Returned"
                  : fa
                    ? "درخواست پروژه با موفقیت ثبت شد"
                    : "Project Request Received"}
              </div>
              <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[var(--tm-darkest)]">
                {fa
                  ? "سپاس از ارسال شرح اولیه پروژه"
                  : "Thank you for submitting your initial project brief."}
              </h1>
              <p className="text-sm text-[var(--tm-dark)] leading-relaxed">
                {result.duplicatePrevented
                  ? fa
                    ? "برای جلوگیری از ثبت درخواست تکراری، همان کد رهگیری قبلی برای شما نمایش داده شد. نیازی به ارسال مجدد فرم نیست."
                    : "To prevent accidental duplicate submissions, we returned your existing reference code from the brief submitted moments ago. No duplicate record was created."
                  : fa
                    ? "درخواست شما در صف بررسی امکان‌سنجی فنی ثبت شد. لطفاً کد رهگیری زیر را در مکاتبات بعدی نگه‌دارید."
                    : "Your non-confidential brief has been logged for technical feasibility review. Please keep the reference code below for future correspondence."}
              </p>
            </div>

            <div className="grid sm:grid-cols-[auto_1fr] gap-4 items-stretch border border-[var(--tm-hairline)] bg-[var(--tm-white)] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4 sm:border-e border-[var(--tm-hairline)] sm:pe-6">
                <div>
                  <div className="text-[11px] text-[var(--tm-muted)] mb-0.5">
                    {fa ? "کد رهگیری درخواست" : "Reference Code"}
                  </div>
                  <div className="text-xl font-semibold font-mono text-[var(--tm-darkest)]" dir="ltr">
                    {result.referenceCode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyRef}
                  className="inline-flex items-center gap-1.5 border border-[var(--tm-hairline)] px-3 py-1.5 text-xs font-medium text-[var(--tm-darkest)] hover:border-[var(--tm-darkest)] transition-colors"
                >
                  {copied ? <Check className="size-3.5 text-emerald-700" /> : <Copy className="size-3.5" />}
                  {copied ? (fa ? "کپی شد" : "Copied") : fa ? "کپی کد" : "Copy"}
                </button>
              </div>
              <dl className="grid sm:grid-cols-2 gap-3 text-xs self-center">
                <div>
                  <dt className="text-[var(--tm-muted)]">{fa ? "خدمت انتخاب‌شده" : "Requested Service"}</dt>
                  <dd className="font-medium text-[var(--tm-darkest)] mt-0.5">{result.serviceLabel}</dd>
                </div>
                <div>
                  <dt className="text-[var(--tm-muted)]">{fa ? "ایمیل تماس ثبت‌شده" : "Contact Email"}</dt>
                  <dd className="font-mono text-[var(--tm-darkest)] mt-0.5" dir="ltr">
                    {result.businessEmail}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-[var(--tm-darkest)]">
                {fa ? "مراحل بعدی" : "What Happens Next"}
              </h2>
              <ol className="grid md:grid-cols-3 gap-4 text-xs leading-relaxed">
                <li className="border border-[var(--tm-hairline)] bg-[var(--tm-white)] p-4 space-y-1">
                  <span className="font-mono text-[var(--tm-main)] font-semibold">01</span>
                  <div className="font-semibold text-[var(--tm-darkest)]">
                    {fa ? "بررسی امکان‌سنجی فنی" : "Technical Feasibility Review"}
                  </div>
                  <p className="text-[var(--tm-dark)]">
                    {fa
                      ? "هر درخواست از نظر سازگاری نرم‌افزار، حجم کار، خروجی‌ها و نیاز به سؤالات تکمیلی بررسی می‌شود."
                      : "Each request undergoes a structured technical feasibility review covering software compatibility, deliverables, and clarifying questions."}
                  </p>
                </li>
                <li className="border border-[var(--tm-hairline)] bg-[var(--tm-white)] p-4 space-y-1">
                  <span className="font-mono text-[var(--tm-main)] font-semibold">02</span>
                  <div className="font-semibold text-[var(--tm-darkest)]">
                    {fa ? "بررسی انطباق و محرمانگی" : "Eligibility & NDA Alignment"}
                  </div>
                  <p className="text-[var(--tm-dark)]">
                    {fa
                      ? "پیش از دریافت فایل‌های محرمانه یا آغاز تولید، شرایط حقوقی، NDA و روش انتقال امن فایل هماهنگ می‌شود."
                      : "Before confidential drawings are exchanged, mutual NDA terms, cross-border eligibility, and secure transfer channels are aligned."}
                  </p>
                </li>
                <li className="border border-[var(--tm-hairline)] bg-[var(--tm-white)] p-4 space-y-1">
                  <span className="font-mono text-[var(--tm-main)] font-semibold">03</span>
                  <div className="font-semibold text-[var(--tm-darkest)]">
                    {fa ? "پیشنهاد مکتوب غیرالزام‌آور" : "Written Scope & Proposal"}
                  </div>
                  <p className="text-[var(--tm-dark)]">
                    {fa
                      ? "در صورت مناسب بودن همکاری، برآورد ساعات، محدوده و زمان‌بندی پیشنهادی به‌صورت مکتوب ارسال خواهد شد. هیچ پرداخت آنلاینی در این فاز فعال نیست."
                      : "If eligible, a written scope, estimated hours, and schedule proposal are sent offline for review. No response-time guarantee or payment applies in Phase 1."}
                  </p>
                </li>
              </ol>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href={backHref}
                className="inline-flex min-h-[44px] items-center justify-center bg-[var(--tm-darkest)] px-5 py-2.5 text-xs font-medium text-white hover:bg-[var(--tm-main)] transition-colors"
              >
                {fa ? "بازگشت به معرفی خدمات" : "Return to Production Support"}
              </Link>
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  setForm({
                    contactName: "",
                    companyName: "",
                    businessEmail: "",
                    companyWebsite: "",
                    companyCountry: "",
                    projectCountry: "",
                    requestedService: initialService || "",
                    softwareAndVersion: "",
                    projectStatus: "",
                    expectedDeadline: "",
                    estimatedWorkScope: "",
                    budgetRange: "",
                    preferredTimezone: "",
                    projectDescription: "",
                    preferredContactMethod: "EMAIL",
                    consentProcessing: false,
                    authorizedToShare: false,
                    websiteTrap: "",
                  });
                }}
                className="inline-flex min-h-[44px] items-center justify-center border border-[var(--tm-border-strong)] bg-white px-5 py-2.5 text-xs font-medium text-[var(--tm-darkest)] hover:border-[var(--tm-darkest)] transition-colors"
              >
                {fa ? "ثبت درخواست جدید" : "Submit another request"}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1.4fr_0.6fr] gap-10 lg:gap-12 items-start">
            <div>
              <header className="mb-8">
                <p className="text-xs font-medium text-[var(--tm-main)] mb-2">
                  {fa ? "پشتیبانی تولید نیله · فرم ارزیابی اولیه" : "NEELEH PRODUCTION SUPPORT · INITIAL INTAKE"}
                </p>
                <h1 className="text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[var(--tm-darkest)]">
                  {fa ? "شروع درخواست پروژه" : "Start a Project Request"}
                </h1>
                <p className="mt-3 text-sm text-[var(--tm-dark)] leading-relaxed">
                  {fa
                    ? "صرفاً اطلاعات لازم برای بررسی امکان‌سنجی فنی و برآورد اولیه را وارد کنید. این فرم غیرالزام‌آور است و در این مرحله هیچ فایل محرمانه‌ای آپلود نمی‌شود."
                    : "Share non-confidential scope details so each request can undergo a structured technical feasibility review. This inquiry is non-binding and requires no file uploads."}
                </p>
              </header>

              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {/* Honeypot anti-spam trap — positioned off-screen and fully hidden from ordinary visitors */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-[9999px] top-auto h-px w-px overflow-hidden opacity-0"
                >
                  <label htmlFor="websiteTrap">Leave this field empty</label>
                  <input
                    id="websiteTrap"
                    name="websiteTrap"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.websiteTrap}
                    onChange={(e) => updateField("websiteTrap", e.target.value)}
                  />
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="border border-[var(--tm-main)] bg-red-50/70 px-4 py-3 text-xs sm:text-sm text-[var(--tm-main-dark)]"
                  >
                    {formError}
                  </div>
                )}

                <fieldset className="border border-[var(--tm-hairline)] bg-[var(--tm-card-surface)] p-5 sm:p-6 space-y-5">
                  <legend className="px-2 text-xs font-semibold text-[var(--tm-darkest)]">
                    {fa ? "۱. اطلاعات تماس و شرکت" : "1. Contact & Studio Details"}
                  </legend>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contactName" className={labelBase}>
                        {fa ? "نام و نام خانوادگی *" : "Contact name *"}
                      </label>
                      <input
                        id="contactName"
                        type="text"
                        required
                        autoComplete="name"
                        value={form.contactName}
                        onChange={(e) => updateField("contactName", e.target.value)}
                        aria-invalid={Boolean(errors.contactName)}
                        aria-describedby={errors.contactName ? "err-contactName" : undefined}
                        className={inputBase}
                        placeholder={fa ? "مثال: علی رضایی" : "e.g., Alex Morgan"}
                      />
                      {errors.contactName && (
                        <p id="err-contactName" className={errText}>{errors.contactName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="companyName" className={labelBase}>
                        {fa ? "نام شرکت یا استودیو *" : "Company / Studio name *"}
                      </label>
                      <input
                        id="companyName"
                        type="text"
                        required
                        autoComplete="organization"
                        value={form.companyName}
                        onChange={(e) => updateField("companyName", e.target.value)}
                        aria-invalid={Boolean(errors.companyName)}
                        aria-describedby={errors.companyName ? "err-companyName" : undefined}
                        className={inputBase}
                        placeholder={fa ? "مثال: استودیو معماری ..." : "e.g., Studio North Architecture"}
                      />
                      {errors.companyName && (
                        <p id="err-companyName" className={errText}>{errors.companyName}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="businessEmail" className={labelBase}>
                        {fa ? "ایمیل کاری *" : "Business email *"}
                      </label>
                      <input
                        id="businessEmail"
                        type="email"
                        dir="ltr"
                        required
                        autoComplete="email"
                        value={form.businessEmail}
                        onChange={(e) => updateField("businessEmail", e.target.value)}
                        aria-invalid={Boolean(errors.businessEmail)}
                        aria-describedby={errors.businessEmail ? "err-businessEmail" : undefined}
                        className={inputBase}
                        placeholder="name@studio.com"
                      />
                      {errors.businessEmail && (
                        <p id="err-businessEmail" className={errText}>{errors.businessEmail}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="companyWebsite" className={labelBase}>
                        {fa ? "وب‌سایت شرکت یا LinkedIn (اختیاری)" : "Company website or LinkedIn (optional)"}
                      </label>
                      <input
                        id="companyWebsite"
                        type="url"
                        dir="ltr"
                        autoComplete="url"
                        value={form.companyWebsite}
                        onChange={(e) => updateField("companyWebsite", e.target.value)}
                        aria-invalid={Boolean(errors.companyWebsite)}
                        aria-describedby={errors.companyWebsite ? "err-companyWebsite" : undefined}
                        className={inputBase}
                        placeholder="https://studio.com"
                      />
                      {errors.companyWebsite && (
                        <p id="err-companyWebsite" className={errText}>{errors.companyWebsite}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="preferredContactMethod" className={labelBase}>
                        {fa ? "روش تماس ترجیحی *" : "Preferred contact method *"}
                      </label>
                      <select
                        id="preferredContactMethod"
                        required
                        value={form.preferredContactMethod}
                        onChange={(e) =>
                          updateField(
                            "preferredContactMethod",
                            e.target.value as ProductionContactMethod | "",
                          )
                        }
                        aria-invalid={Boolean(errors.preferredContactMethod)}
                        className={inputBase}
                      >
                        {PRODUCTION_CONTACT_METHODS.map((method) => (
                          <option key={method} value={method}>
                            {fa ? CONTACT_METHOD_LABELS[method].fa : CONTACT_METHOD_LABELS[method].en}
                          </option>
                        ))}
                      </select>
                      {errors.preferredContactMethod && (
                        <p className={errText}>{errors.preferredContactMethod}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="preferredTimezone" className={labelBase}>
                        {fa ? "منطقه زمانی / ساعات کاری ترجیحی (اختیاری)" : "Preferred working hours / timezone (optional)"}
                      </label>
                      <select
                        id="preferredTimezone"
                        value={form.preferredTimezone}
                        onChange={(e) => updateField("preferredTimezone", e.target.value)}
                        className={inputBase}
                      >
                        <option value="">
                          {fa ? "انتخاب اختیاری..." : "Select optionally..."}
                        </option>
                        {COMMON_TIMEZONES.map((tz) => (
                          <option key={tz} value={tz}>
                            {tz}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="companyCountry" className={labelBase}>
                        {fa ? "کشور محل شرکت *" : "Company country *"}
                      </label>
                      <select
                        id="companyCountry"
                        required
                        value={form.companyCountry}
                        onChange={(e) => updateField("companyCountry", e.target.value)}
                        aria-invalid={Boolean(errors.companyCountry)}
                        className={inputBase}
                      >
                        <option value="">
                          {fa ? "انتخاب کشور..." : "Select country..."}
                        </option>
                        {COMMON_COUNTRIES.map((country) => (
                          <option key={country} value={country}>
                            {country}
                          </option>
                        ))}
                      </select>
                      {errors.companyCountry && (
                        <p className={errText}>{errors.companyCountry}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="projectCountry" className={labelBase}>
                        {fa ? "کشور محل پروژه *" : "Project country *"}
                      </label>
                      <select
                        id="projectCountry"
                        required
                        value={form.projectCountry}
                        onChange={(e) => updateField("projectCountry", e.target.value)}
                        aria-invalid={Boolean(errors.projectCountry)}
                        className={inputBase}
                      >
                        <option value="">
                          {fa ? "انتخاب کشور..." : "Select country..."}
                        </option>
                        {COMMON_COUNTRIES.map((country) => (
                          <option key={country} value={country}>
                            {country}
                          </option>
                        ))}
                      </select>
                      {errors.projectCountry && (
                        <p className={errText}>{errors.projectCountry}</p>
                      )}
                    </div>
                  </div>
                </fieldset>

                <fieldset className="border border-[var(--tm-hairline)] bg-[var(--tm-card-surface)] p-5 sm:p-6 space-y-5">
                  <legend className="px-2 text-xs font-semibold text-[var(--tm-darkest)]">
                    {fa ? "۲. مشخصات فنی، محدوده و بودجه" : "2. Technical Scope, Timeline & Optional Budget"}
                  </legend>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="requestedService" className={labelBase}>
                        {fa ? "خدمت مورد درخواست *" : "Requested service *"}
                      </label>
                      <select
                        id="requestedService"
                        required
                        value={form.requestedService}
                        onChange={(e) =>
                          updateField(
                            "requestedService",
                            e.target.value as ProductionServiceCategory | "",
                          )
                        }
                        aria-invalid={Boolean(errors.requestedService)}
                        className={inputBase}
                      >
                        <option value="">
                          {fa ? "انتخاب خدمت..." : "Select a service..."}
                        </option>
                        {PRODUCTION_SERVICE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {fa ? SERVICE_CATEGORY_LABELS[cat].fa : SERVICE_CATEGORY_LABELS[cat].en}
                          </option>
                        ))}
                      </select>
                      {errors.requestedService && (
                        <p className={errText}>{errors.requestedService}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="projectStatus" className={labelBase}>
                        {fa ? "وضعیت فعلی پروژه *" : "Project status *"}
                      </label>
                      <select
                        id="projectStatus"
                        required
                        value={form.projectStatus}
                        onChange={(e) =>
                          updateField(
                            "projectStatus",
                            e.target.value as ProductionProjectStatus | "",
                          )
                        }
                        aria-invalid={Boolean(errors.projectStatus)}
                        className={inputBase}
                      >
                        <option value="">
                          {fa ? "انتخاب وضعیت..." : "Select current status..."}
                        </option>
                        {PRODUCTION_PROJECT_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {fa ? PROJECT_STATUS_LABELS[status].fa : PROJECT_STATUS_LABELS[status].en}
                          </option>
                        ))}
                      </select>
                      {errors.projectStatus && (
                        <p className={errText}>{errors.projectStatus}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="softwareAndVersion" className={labelBase}>
                        {fa ? "نرم‌افزار و نسخه *" : "Software and version *"}
                      </label>
                      <input
                        id="softwareAndVersion"
                        type="text"
                        required
                        value={form.softwareAndVersion}
                        onChange={(e) => updateField("softwareAndVersion", e.target.value)}
                        aria-invalid={Boolean(errors.softwareAndVersion)}
                        className={inputBase}
                        placeholder={fa ? "مثال: Revit 2024، AutoCAD 2023" : "e.g., Revit 2024, AutoCAD 2023"}
                      />
                      {errors.softwareAndVersion && (
                        <p className={errText}>{errors.softwareAndVersion}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="expectedDeadline" className={labelBase}>
                        {fa ? "تاریخ تحویل مورد انتظار *" : "Expected deadline *"}
                      </label>
                      <input
                        id="expectedDeadline"
                        type="date"
                        dir="ltr"
                        required
                        value={form.expectedDeadline}
                        onChange={(e) => updateField("expectedDeadline", e.target.value)}
                        aria-invalid={Boolean(errors.expectedDeadline)}
                        className={inputBase}
                      />
                      {errors.expectedDeadline && (
                        <p className={errText}>{errors.expectedDeadline}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="estimatedWorkScope" className={labelBase}>
                        {fa ? "برآورد اولیه حجم کار *" : "Estimated work scope *"}
                      </label>
                      <input
                        id="estimatedWorkScope"
                        type="text"
                        required
                        value={form.estimatedWorkScope}
                        onChange={(e) => updateField("estimatedWorkScope", e.target.value)}
                        aria-invalid={Boolean(errors.estimatedWorkScope)}
                        className={inputBase}
                        placeholder={
                          fa
                            ? "مثال: حدود ۲۰ شیت فاز ۲ یا ۸۰ ساعت در ماه"
                            : "e.g., ~25 permit sheets or ~80 hrs/month"
                        }
                      />
                      {errors.estimatedWorkScope && (
                        <p className={errText}>{errors.estimatedWorkScope}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="budgetRange" className={labelBase}>
                        {fa ? "بازه بودجه تقریبی (اختیاری)" : "Estimated budget range (optional)"}
                      </label>
                      <select
                        id="budgetRange"
                        value={form.budgetRange}
                        onChange={(e) =>
                          updateField(
                            "budgetRange",
                            e.target.value as ProductionBudgetRange | "",
                          )
                        }
                        className={inputBase}
                      >
                        <option value="">
                          {fa ? "انتخاب اختیاری..." : "Prefer not to share / optional..."}
                        </option>
                        {PRODUCTION_BUDGET_RANGES.map((range) => (
                          <option key={range} value={range}>
                            {fa ? BUDGET_RANGE_LABELS[range].fa : BUDGET_RANGE_LABELS[range].en}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="projectDescription" className={labelBase}>
                      {fa ? "شرح غیرمحرمانه پروژه *" : "Project description (non-confidential) *"}
                    </label>
                    <p className={hintBase}>
                      {fa
                        ? "نوع ساختمان، مرحله فعلی مدارک و خروجی‌های مدنظر را بدون ذکر نام کارفرمای نهایی یا لینک فایل‌های خصوصی شرح دهید."
                        : "Summarize typology, current drawing stage, main bottleneck, and required deliverables. Exclude client names and private file links."}
                    </p>
                    <textarea
                      id="projectDescription"
                      rows={5}
                      required
                      value={form.projectDescription}
                      onChange={(e) => updateField("projectDescription", e.target.value)}
                      aria-invalid={Boolean(errors.projectDescription)}
                      className={inputBase}
                      placeholder={
                        fa
                          ? "شرح کوتاه پروژه و نیاز فنی..."
                          : "Brief summary of the production task and key constraints..."
                      }
                    />
                    {errors.projectDescription && (
                      <p className={errText}>{errors.projectDescription}</p>
                    )}
                  </div>
                </fieldset>

                <fieldset className="border border-[var(--tm-hairline)] bg-[var(--tm-card-surface)] p-5 sm:p-6 space-y-4">
                  <legend className="px-2 text-xs font-semibold text-[var(--tm-darkest)]">
                    {fa ? "۳. تأییدیه‌ها و رضایت‌نامه" : "3. Declarations & Consent"}
                  </legend>

                  <label className="flex items-start gap-3 text-xs sm:text-[13px] text-[var(--tm-darkest)] leading-relaxed cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.consentProcessing}
                      onChange={(e) => updateField("consentProcessing", e.target.checked)}
                      className="mt-1 size-4 accent-[var(--tm-darkest)] shrink-0"
                    />
                    <span>
                      {fa ? (
                        <>
                          با پردازش اطلاعات ثبت‌شده در این فرم جهت ارزیابی اولیه درخواست موافقم و{" "}
                          <Link
                            href={`/${locale}/office/legal/privacy/`}
                            className="underline hover:text-[var(--tm-main)]"
                          >
                            اطلاعیه حریم خصوصی B2B
                          </Link>{" "}
                          و{" "}
                          <Link
                            href={`/${locale}/office/legal/data-handling/`}
                            className="underline hover:text-[var(--tm-main)]"
                          >
                            سیاست مدیریت داده‌ها
                          </Link>{" "}
                          را مطالعه کرده‌ام. *
                        </>
                      ) : (
                        <>
                          I consent to the processing of the information submitted in this form for
                          initial project assessment in accordance with the{" "}
                          <Link
                            href={`/${locale}/office/legal/privacy/`}
                            className="underline hover:text-[var(--tm-main)]"
                          >
                            B2B Privacy Notice
                          </Link>{" "}
                          and{" "}
                          <Link
                            href={`/${locale}/office/legal/data-handling/`}
                            className="underline hover:text-[var(--tm-main)]"
                          >
                            Data Handling Policy
                          </Link>
                          . *
                        </>
                      )}
                    </span>
                  </label>
                  {errors.consentProcessing && (
                    <p className={errText}>{errors.consentProcessing}</p>
                  )}

                  <label className="flex items-start gap-3 text-xs sm:text-[13px] text-[var(--tm-darkest)] leading-relaxed cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.authorizedToShare}
                      onChange={(e) => updateField("authorizedToShare", e.target.checked)}
                      className="mt-1 size-4 accent-[var(--tm-darkest)] shrink-0"
                    />
                    <span>
                      {fa
                        ? "تأیید می‌کنم که مجاز به اشتراک‌گذاری این اطلاعات پروژه برای بررسی اولیه هستم و اطلاعات محرمانه یا مدارک هویتی ارسال نکرده‌ام. *"
                        : "I confirm that I am authorized to share this project information for initial assessment and have excluded sensitive personal or confidential file data. *"}
                    </span>
                  </label>
                  {errors.authorizedToShare && (
                    <p className={errText}>{errors.authorizedToShare}</p>
                  )}

                  <TurnstileField onToken={handleTurnstileToken} />
                </fieldset>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 bg-[var(--tm-darkest)] px-7 py-3 text-sm font-medium text-white hover:bg-[var(--tm-main)] disabled:opacity-60 transition-colors"
                  >
                    {submitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
                    {submitting
                      ? fa
                        ? "در حال ارسال..."
                        : "Submitting..."
                      : fa
                        ? "ثبت درخواست ارزیابی"
                        : "Submit Project Request"}
                  </button>
                  <p className="text-xs text-[var(--tm-muted)]">
                    {fa
                      ? "بدون تعهد مالی · بدون پرداخت آنلاین در فاز ۱"
                      : "No financial commitment · No online payment in Phase 1"}
                  </p>
                </div>
              </form>
            </div>

            <aside className="space-y-4 lg:sticky lg:top-[104px]">
              <div className="border border-[var(--tm-hairline)] bg-[var(--tm-lightest)] p-6 space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--tm-darkest)]">
                  <ShieldCheck className="size-4 text-[var(--tm-main)]" aria-hidden />
                  {fa ? "محدودیت آپلود فایل (فاز ۱)" : "File Uploads Disabled (Phase 1)"}
                </div>
                <p className="text-xs leading-relaxed text-[var(--tm-dark)]">
                  {fa
                    ? "برای حفاظت از حقوق مالکیت فکری و اسناد محرمانه، امکان آپلود فایل‌های DWG/RVT/BIM/PDF در این مرحله غیرفعال است. پس از بررسی اولیه و توافق محرمانگی و حقوقی، روش تبادل فایل هماهنگ می‌شود."
                    : "To protect intellectual property and confidential architectural drawings, CAD/BIM/PDF uploads are intentionally disabled during initial intake. Secure exchange channels are arranged only after assessment and agreed written terms."}
                </p>
                <div className="pt-2 border-t border-[var(--tm-hairline)] flex flex-wrap gap-3 text-[11px] font-medium">
                  <Link
                    href={`/${locale}/office/legal/terms/`}
                    className="underline underline-offset-4 hover:text-[var(--tm-main)]"
                  >
                    {fa ? "شرایط B2B" : "B2B Terms"}
                  </Link>
                  <Link
                    href={`/${locale}/office/legal/data-handling/`}
                    className="underline underline-offset-4 hover:text-[var(--tm-main)]"
                  >
                    {fa ? "مدیریت داده‌ها" : "Data Handling"}
                  </Link>
                </div>
              </div>

              <div className="border border-[var(--tm-hairline)] bg-[var(--tm-white)] p-6 space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--tm-darkest)]">
                  <Info className="size-4 text-[var(--tm-muted)]" aria-hidden />
                  {fa ? "اطلاعاتی که نباید ارسال شود" : "Please Do Not Submit"}
                </div>
                <ul className="text-xs text-[var(--tm-dark)] space-y-1.5 leading-relaxed list-disc ps-4">
                  <li>{fa ? "گذرنامه، کارت ملی یا مدارک هویتی" : "Passports or government ID documents"}</li>
                  <li>{fa ? "اطلاعات حساب بانکی یا کارت اعتباری" : "Personal financial or banking details"}</li>
                  <li>{fa ? "فایل‌های محرمانه یا لینک‌های خصوصی پروژه" : "Confidential drawings or private project links"}</li>
                </ul>
              </div>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}
