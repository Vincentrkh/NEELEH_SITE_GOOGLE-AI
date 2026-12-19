"use client";

import { useCallback, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Globe,
  Info,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { TurnstileField } from "@/components/turnstile-field";
import { COMMON_COUNTRIES, type ProductionLocale } from "@/config/production-support";
import {
  CONTACT_METHOD_LABELS,
  PRODUCTION_CONTACT_METHODS,
  PRODUCTION_PROJECT_STATUSES,
  PRODUCTION_SERVICE_CATEGORIES,
  PROJECT_STATUS_LABELS,
  SERVICE_CATEGORY_LABELS,
  type ProductionContactMethod,
  type ProductionProjectStatus,
  type ProductionServiceCategory,
} from "@/lib/domain/production-support";

type FormState = {
  contactName: string;
  companyName: string;
  businessEmail: string;
  companyCountry: string;
  projectCountry: string;
  requestedService: ProductionServiceCategory | "";
  softwareAndVersion: string;
  projectStatus: ProductionProjectStatus | "";
  expectedDeadline: string;
  estimatedWorkScope: string;
  projectDescription: string;
  preferredContactMethod: ProductionContactMethod | "";
  consentProcessing: boolean;
  authorizedToShare: boolean;
  websiteTrap: string;
};

type FieldErrors = Partial<Record<keyof FormState, string>>;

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
    companyCountry: "",
    projectCountry: "",
    requestedService: initialService || "",
    softwareAndVersion: "",
    projectStatus: "",
    expectedDeadline: "",
    estimatedWorkScope: "",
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
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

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
          companyCountry: form.companyCountry.trim(),
          projectCountry: form.projectCountry.trim(),
          requestedService: form.requestedService,
          softwareAndVersion: form.softwareAndVersion.trim(),
          projectStatus: form.projectStatus,
          expectedDeadline: form.expectedDeadline,
          estimatedWorkScope: form.estimatedWorkScope.trim(),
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

      setReferenceCode(data.referenceCode || "PS-RECEIVED");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setFormError(
        fa
          ? "ارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت را بررسی کنید."
          : "Network error while submitting your request. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputBase =
    "w-full border border-[var(--tm-border-strong)] bg-[var(--tm-white)] px-3.5 py-2.5 text-sm text-[var(--tm-darkest)] placeholder:text-[var(--tm-muted)] focus:border-[var(--tm-darkest)] focus:outline-none";
  const labelBase = "block text-xs font-semibold text-[var(--tm-darkest)] mb-1.5";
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
        {referenceCode ? (
          <div
            role="status"
            aria-live="polite"
            className="border border-emerald-600/30 bg-emerald-50/60 p-8 sm:p-10 space-y-5"
          >
            <div className="inline-flex items-center gap-2 text-emerald-800 text-sm font-semibold">
              <CheckCircle2 className="size-5" aria-hidden />
              {fa ? "درخواست پروژه با موفقیت ثبت شد" : "Project Request Received"}
            </div>
            <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[var(--tm-darkest)]">
              {fa
                ? "سپاس از ارسال شرح اولیه پروژه"
                : "Thank you for submitting your initial project brief."}
            </h1>
            <p className="text-sm text-[var(--tm-dark)] max-w-2xl leading-relaxed">
              {fa
                ? "درخواست شما برای ارزیابی فنی اولیه در صف بررسی دفتر نیله ثبت شد. لطفاً کد رهگیری زیر را در مکاتبات بعدی نگه‌دارید."
                : "Your inquiry has been logged for initial technical review by Neeleh Office. Please keep the reference code below for future correspondence."}
            </p>
            <div className="inline-block border border-[var(--tm-hairline)] bg-white px-5 py-3">
              <div className="text-[11px] text-[var(--tm-muted)] mb-0.5">
                {fa ? "کد رهگیری درخواست" : "Reference Code"}
              </div>
              <div className="text-lg font-semibold font-mono text-[var(--tm-darkest)]" dir="ltr">
                {referenceCode}
              </div>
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
                  setReferenceCode(null);
                  setForm({
                    contactName: "",
                    companyName: "",
                    businessEmail: "",
                    companyCountry: "",
                    projectCountry: "",
                    requestedService: initialService || "",
                    softwareAndVersion: "",
                    projectStatus: "",
                    expectedDeadline: "",
                    estimatedWorkScope: "",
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
                  {fa ? "پشتیبانی تولید نیله · فرم ارزیابی اولیه" : "NEELEH PRODUCTION SUPPORT · INTAKE"}
                </p>
                <h1 className="text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[var(--tm-darkest)]">
                  {fa ? "شروع درخواست پروژه" : "Start a Project Request"}
                </h1>
                <p className="mt-3 text-sm text-[var(--tm-dark)] leading-relaxed">
                  {fa
                    ? "صرفاً اطلاعات لازم برای ارزیابی فنی و برآورد اولیه را وارد کنید. از ارسال اطلاعات هویتی، گذرنامه، داده‌های مالی شخصی یا فایل‌های محرمانه خودداری کنید."
                    : "Provide only the information needed for initial technical scoping. Do not share passports, ID documents, personal financial data, or confidential project files."}
                </p>
              </header>

              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {/* Honeypot anti-spam trap */}
                <div className="sr-only" aria-hidden="true">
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
                    {fa ? "۲. مشخصات فنی و محدوده پروژه" : "2. Technical Scope & Timeline"}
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
                          ? "مثال: حدود ۲۰ شیت فاز ۲، مساحت ۳,۰۰۰ مترمربع، یا ۸۰ ساعت در ماه"
                          : "e.g., ~25 permit sheets, 3,000 m² BIM LOD 300, or ~80 hrs/month"
                      }
                    />
                    {errors.estimatedWorkScope && (
                      <p className={errText}>{errors.estimatedWorkScope}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="projectDescription" className={labelBase}>
                      {fa ? "شرح غیرمحرمانه پروژه *" : "Project description (non-confidential) *"}
                    </label>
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
                          ? "نوع ساختمان، مرحله فعلی مدارک، چالش اصلی و خروجی مورد نیاز را بدون ذکر اطلاعات حساس یا محرمانه شرح دهید..."
                          : "Briefly summarize building typology, current deliverable stage, main bottleneck, and required outputs. Do not include confidential client details or links to private files."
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
                          <Link href="/privacy/" className="underline hover:text-[var(--tm-main)]">
                            اطلاعیه حریم خصوصی
                          </Link>{" "}
                          را مطالعه کرده‌ام. *
                        </>
                      ) : (
                        <>
                          I consent to the processing of the information submitted in this form for
                          initial project assessment in accordance with the{" "}
                          <Link href="/privacy/" className="underline hover:text-[var(--tm-main)]">
                            Privacy Notice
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
                        ? "تأیید می‌کنم که مجاز به اشتراک‌گذاری این اطلاعات پروژه با دفتر نیله برای بررسی اولیه هستم و اطلاعات محرمانه یا مدارک هویتی ارسال نکرده‌ام. *"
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
                    ? "برای حفاظت از حقوق مالکیت فکری و اسناد محرمانه دفاتر معماری، امکان آپلود فایل‌های DWG/RVT/BIM/PDF در این مرحله غیرفعال است. پس از ارزیابی اولیه و توافق محرمانگی و حقوقی، روش تبادل فایل هماهنگ می‌شود."
                    : "To protect intellectual property and confidential architectural drawings, CAD/BIM/PDF uploads are intentionally disabled during initial intake. Secure exchange channels are arranged only after assessment and agreed contractual terms."}
                </p>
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
