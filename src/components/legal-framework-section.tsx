import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Database,
  FileText,
  Globe,
  Scale,
  ShieldCheck,
} from "lucide-react";
import {
  B2B_DATA_HANDLING_CLAUSES,
  B2B_PRIVACY_CLAUSES,
  B2B_TERMS_CLAUSES,
  DATA_RETENTION_SCHEDULE,
  LEGAL_META,
  LEGAL_PENDING_CONFIRMATION,
  LEGAL_REVISION_HISTORY,
  SUBPROCESSORS_AND_TRANSFERS,
  type LegalClause,
  type LegalDocKind,
  type LegalLocale,
} from "@/config/legal-framework";

const DOC_META: Record<
  LegalDocKind,
  {
    eyebrowEn: string;
    eyebrowFa: string;
    titleEn: string;
    titleFa: string;
    navEn: string;
    navFa: string;
  }
> = {
  terms: {
    eyebrowEn: "NEELEH OFFICE · B2B TERMS OF ENGAGEMENT",
    eyebrowFa: "دفتر معماری نیله · شرایط همکاری تجاری (B2B)",
    titleEn: "Production Support B2B Terms of Engagement",
    titleFa: "شرایط و ضوابط همکاری تجاری پشتیبانی تولید نیله",
    navEn: "B2B Terms",
    navFa: "شرایط همکاری B2B",
  },
  privacy: {
    eyebrowEn: "NEELEH OFFICE · B2B PRIVACY NOTICE",
    eyebrowFa: "دفتر معماری نیله · اطلاعیه حریم خصوصی (B2B)",
    titleEn: "Production Support Privacy & Data Protection Notice",
    titleFa: "اطلاعیه حریم خصوصی و حفاظت از داده‌های پشتیبانی تولید",
    navEn: "B2B Privacy",
    navFa: "حریم خصوصی B2B",
  },
  "data-handling": {
    eyebrowEn: "NEELEH OFFICE · DATA HANDLING & SECURITY",
    eyebrowFa: "دفتر معماری نیله · مدیریت داده‌ها و کنترل‌های فنی",
    titleEn: "Client Data Handling, Technical Controls & Security Disclosures",
    titleFa: "مدیریت داده‌های کارفرما، کنترل‌های فنی و شفافیت امنیتی",
    navEn: "Data Handling",
    navFa: "مدیریت داده‌ها",
  },
};

export function LegalFrameworkDocument({
  doc,
  locale,
}: {
  doc: LegalDocKind;
  locale: LegalLocale;
}) {
  const fa = locale === "fa";
  const altLocale: LegalLocale = fa ? "en" : "fa";
  const meta = DOC_META[doc];
  const clauses: readonly LegalClause[] =
    doc === "privacy"
      ? B2B_PRIVACY_CLAUSES
      : doc === "data-handling"
        ? B2B_DATA_HANDLING_CLAUSES
        : B2B_TERMS_CLAUSES;

  const Icon =
    doc === "privacy" ? ShieldCheck : doc === "data-handling" ? Database : Scale;

  const basePath = `/${locale}/office/legal`;
  const altPath = `/${altLocale}/office/legal/${doc}/`;
  const allDocs: LegalDocKind[] = ["terms", "privacy", "data-handling"];

  return (
    <main
      dir={fa ? "rtl" : "ltr"}
      lang={locale}
      className="flex-1 pt-[76px] md:pt-[88px] pb-20 sm:pb-24"
    >
      {/* Breadcrumb + explicit EN/FA language switcher */}
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 pt-6 pb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--tm-hairline)]">
        <nav
          aria-label={fa ? "مسیر صفحه" : "Breadcrumb"}
          className="flex flex-wrap items-center gap-2 text-xs text-[var(--tm-muted)]"
        >
          <Link href="/" className="hover:text-[var(--tm-darkest)] transition-colors">
            {fa ? "دفتر نیله" : "Neeleh Office"}
          </Link>
          <span aria-hidden>/</span>
          <Link
            href={`/${locale}/office/production-support/`}
            className="hover:text-[var(--tm-darkest)] transition-colors"
          >
            {fa ? "پشتیبانی تولید" : "Production Support"}
          </Link>
          <span aria-hidden>/</span>
          <span className="text-[var(--tm-darkest)] font-medium">
            {fa ? meta.navFa : meta.navEn}
          </span>
        </nav>

        <Link
          href={altPath}
          hrefLang={altLocale}
          className="inline-flex items-center gap-1.5 border border-[var(--tm-hairline)] px-3 py-1.5 text-xs font-medium text-[var(--tm-darkest)] hover:border-[var(--tm-main)] transition-colors"
        >
          <Globe className="size-3.5 text-[var(--tm-main)]" aria-hidden />
          {fa ? "English" : "فارسی"}
        </Link>
      </div>

      <article className="max-w-[1160px] mx-auto px-5 sm:px-8 pt-10 sm:pt-12 space-y-10 text-[var(--tm-darkest)]">
        {/* Independent B2B Document Switcher */}
        <nav
          aria-label={fa ? "اسناد حقوقی B2B" : "B2B legal documents"}
          className="flex flex-wrap items-center gap-2"
        >
          {allDocs.map((kind) => {
            const active = kind === doc;
            return (
              <Link
                key={kind}
                href={`${basePath}/${kind}/`}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 border px-3.5 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "border-[var(--tm-darkest)] bg-[var(--tm-darkest)] text-white"
                    : "border-[var(--tm-hairline)] bg-[var(--tm-white)] text-[var(--tm-darkest)] hover:border-[var(--tm-main)]"
                }`}
              >
                <FileText className="size-3.5 shrink-0" aria-hidden />
                {fa ? DOC_META[kind].navFa : DOC_META[kind].navEn}
              </Link>
            );
          })}
        </nav>

        {/* Header Panel */}
        <header className="border border-[var(--tm-hairline)] bg-[var(--tm-lightest)] p-6 sm:p-8 space-y-5">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--tm-main)]">
              <Icon className="size-4 shrink-0" aria-hidden />
              <span>{fa ? meta.eyebrowFa : meta.eyebrowEn}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-medium tracking-[-0.025em] leading-tight">
              {fa ? meta.titleFa : meta.titleEn}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--tm-dark)] leading-relaxed">
              {fa
                ? "این سند مستقل منحصراً برای خدمات B2B «پشتیبانی تولید نیله» تدوین شده و فاقد مقررات ثبت‌نام آکادمی نیله است."
                : "This standalone legal document applies solely to NEELEH Production Support (B2B Office services) and contains no Neeleh Academy registration terms."}
            </p>
          </div>

          <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-[var(--tm-hairline)] text-xs">
            <div>
              <dt className="text-[var(--tm-muted)] mb-0.5">
                {fa ? "بهره‌بردار و کنترل‌کننده داده" : "Operator / Data Controller"}
              </dt>
              <dd className="font-medium text-[var(--tm-darkest)]">
                {fa ? LEGAL_META.operatorFa : LEGAL_META.operatorEn}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--tm-muted)] mb-0.5">
                {fa ? "آخرین به‌روزرسانی" : "Last Updated"}
              </dt>
              <dd className="font-medium text-[var(--tm-darkest)]">
                {fa ? LEGAL_META.effectiveDateFa : LEGAL_META.effectiveDateEn}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--tm-muted)] mb-0.5">
                {fa ? "نسخه سند" : "Document Version"}
              </dt>
              <dd className="font-mono font-medium text-[var(--tm-darkest)]" dir="ltr">
                {LEGAL_META.version}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-2">
            {(fa ? LEGAL_META.frameworksFa : LEGAL_META.frameworksEn).map((fw) => (
              <span
                key={fw}
                className="border border-[var(--tm-hairline)] bg-[var(--tm-white)] px-2.5 py-1 text-[11px] font-medium text-[var(--tm-darkest)]"
              >
                {fw}
              </span>
            ))}
          </div>

          <nav
            aria-label={fa ? "فهرست مواد" : "Section index"}
            className="pt-4 border-t border-[var(--tm-hairline)] flex flex-wrap gap-x-5 gap-y-2 text-xs"
          >
            {clauses.map((c) => (
              <a
                key={c.code}
                href={`#${c.id}`}
                className="text-[var(--tm-muted)] hover:text-[var(--tm-darkest)] underline underline-offset-4 transition-colors"
              >
                <span className="font-mono text-[11px] me-1">{c.code}.</span>
                {fa ? c.titleFa : c.titleEn}
              </a>
            ))}
          </nav>
        </header>

        {/* Clauses */}
        <div className="divide-y divide-[var(--tm-hairline)] border-y border-[var(--tm-hairline)]">
          {clauses.map((clause) => (
            <section
              key={clause.code}
              id={clause.id}
              className="scroll-mt-24 py-7 space-y-3"
            >
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs font-semibold text-[var(--tm-main)] tabular-nums">
                  {clause.code}
                </span>
                <h2 className="text-lg sm:text-xl font-medium tracking-[-0.015em] text-[var(--tm-darkest)]">
                  {fa ? clause.titleFa : clause.titleEn}
                </h2>
              </div>

              <div className="space-y-3 text-sm leading-7 text-[var(--tm-dark)] max-w-[78ch]">
                {(fa ? clause.paragraphsFa : clause.paragraphsEn).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              {(fa ? clause.bulletsFa : clause.bulletsEn) && (
                <ul className="list-disc ps-6 pt-1 space-y-1.5 text-sm leading-7 text-[var(--tm-dark)] max-w-[78ch]">
                  {(fa ? clause.bulletsFa! : clause.bulletsEn!).map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Subprocessors & Transfers table (Privacy & Data Handling) */}
        {(doc === "privacy" || doc === "data-handling") && (
          <section id="subprocessors-table" className="scroll-mt-24 space-y-3">
            <h2 className="text-lg sm:text-xl font-medium tracking-[-0.015em]">
              {fa
                ? "فهرست پردازشگرهای فرعی و وضعیت انتقال داده"
                : "Subprocessors, Conditional Services & Transfer Status"}
            </h2>
            <div className="overflow-x-auto border border-[var(--tm-hairline)] bg-[var(--tm-white)]">
              <table className="w-full text-xs sm:text-[13px]">
                <thead className="border-b border-[var(--tm-hairline)] bg-[var(--tm-lightest)] text-[var(--tm-darkest)]">
                  <tr>
                    <th className="px-4 py-3 text-start font-semibold">
                      {fa ? "سرویس / پردازشگر" : "Service / Processor"}
                    </th>
                    <th className="px-4 py-3 text-start font-semibold">
                      {fa ? "نقش فنی" : "Role"}
                    </th>
                    <th className="px-4 py-3 text-start font-semibold">
                      {fa ? "وضعیت در کد فعلی" : "Current Code Status"}
                    </th>
                    <th className="px-4 py-3 text-start font-semibold">
                      {fa ? "ملاحظه انتقال / بررسی حقوقی" : "Transfer / Legal Review Note"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--tm-hairline)]">
                  {SUBPROCESSORS_AND_TRANSFERS.map((row) => (
                    <tr key={row.nameEn} className="align-top">
                      <td className="px-4 py-3 font-medium text-[var(--tm-darkest)]">
                        {fa ? row.nameFa : row.nameEn}
                      </td>
                      <td className="px-4 py-3 text-[var(--tm-dark)]">
                        {fa ? row.roleFa : row.roleEn}
                      </td>
                      <td className="px-4 py-3 text-[var(--tm-darkest)]">
                        {fa ? row.statusFa : row.statusEn}
                      </td>
                      <td className="px-4 py-3 text-[var(--tm-muted)]">
                        {fa ? row.transferNoteFa : row.transferNoteEn}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Retention Schedule Table (Privacy & Data Handling) */}
        {(doc === "privacy" || doc === "data-handling") && (
          <section id="retention-schedule" className="scroll-mt-24 space-y-3">
            <h2 className="text-lg sm:text-xl font-medium tracking-[-0.015em]">
              {fa
                ? "جدول سیاست نگهداری و پاک‌سازی داده‌ها"
                : "Data Retention & Disposal Policy"}
            </h2>
            <div className="overflow-x-auto border border-[var(--tm-hairline)] bg-[var(--tm-white)]">
              <table className="w-full text-xs sm:text-[13px]">
                <thead className="border-b border-[var(--tm-hairline)] bg-[var(--tm-lightest)] text-[var(--tm-darkest)]">
                  <tr>
                    <th className="px-4 py-3 text-start font-semibold">
                      {fa ? "دسته داده" : "Data Category"}
                    </th>
                    <th className="px-4 py-3 text-start font-semibold">
                      {fa ? "هدف پردازش" : "Purpose"}
                    </th>
                    <th className="px-4 py-3 text-start font-semibold">
                      {fa ? "مدت نگهداری (سیاست هدف)" : "Retention Period (Target)"}
                    </th>
                    <th className="px-4 py-3 text-start font-semibold">
                      {fa ? "نحوه اجرا" : "Enforcement Status"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--tm-hairline)]">
                  {DATA_RETENTION_SCHEDULE.map((row) => (
                    <tr key={row.categoryEn} className="align-top">
                      <td className="px-4 py-3 font-medium text-[var(--tm-darkest)]">
                        {fa ? row.categoryFa : row.categoryEn}
                      </td>
                      <td className="px-4 py-3 text-[var(--tm-dark)]">
                        {fa ? row.purposeFa : row.purposeEn}
                      </td>
                      <td className="px-4 py-3 text-[var(--tm-darkest)] whitespace-nowrap">
                        {fa ? row.periodFa : row.periodEn}
                      </td>
                      <td className="px-4 py-3 text-[var(--tm-muted)]">
                        {fa ? row.enforcementFa : row.enforcementEn}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Flagged Missing Legal Identity Fields for Manual Confirmation */}
        <section
          id="pending-legal-confirmation"
          className="scroll-mt-24 border border-amber-600/30 bg-amber-50/50 p-6 sm:p-8 space-y-4"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="size-4 text-amber-800 shrink-0 mt-0.5" aria-hidden />
            <div>
              <h2 className="text-sm sm:text-base font-semibold text-[var(--tm-darkest)]">
                {fa
                  ? "اطلاعات حقوقی نیازمند تکمیل و تأیید دستی پیش از قرارداد رسمی"
                  : "Legal Identity Details Flagged for Manual Confirmation"}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--tm-dark)]">
                {fa
                  ? "هیچ نام شرکت ثبت‌شده، شماره ثبت، نشانی خیابان یا گواهی انطباق فرضی درج نشده است. موارد زیر باید پیش از انعقاد قراردادهای تجاری رسمی توسط بهره‌بردار تأیید و تکمیل شوند:"
                  : "No registered company name, registration number, street address, or compliance certification has been fabricated. The items below must be verified and completed by the operator prior to binding commercial contracting:"}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 pt-1">
            {LEGAL_PENDING_CONFIRMATION.map((item) => (
              <div
                key={item.fieldEn}
                className="border border-[var(--tm-hairline)] bg-[var(--tm-white)] p-4 space-y-1 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--tm-darkest)]">
                    {fa ? item.fieldFa : item.fieldEn}
                  </span>
                  <span className="text-[10px] font-medium text-amber-800 bg-amber-100/80 px-2 py-0.5">
                    {fa ? item.statusFa : item.statusEn}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-[var(--tm-muted)]">
                  {fa ? item.noteFa : item.noteEn}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Revision History */}
        <section id="revision-history" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg sm:text-xl font-medium tracking-[-0.015em]">
            {fa ? "تاریخچه نسخه‌ها و بازنگری" : "Document Revision History"}
          </h2>
          <div className="overflow-x-auto border border-[var(--tm-hairline)] bg-[var(--tm-white)]">
            <table className="w-full text-xs">
              <thead className="border-b border-[var(--tm-hairline)] bg-[var(--tm-lightest)] text-[var(--tm-darkest)]">
                <tr>
                  <th className="px-4 py-2.5 text-start font-semibold whitespace-nowrap">
                    {fa ? "نسخه" : "Version"}
                  </th>
                  <th className="px-4 py-2.5 text-start font-semibold whitespace-nowrap">
                    {fa ? "تاریخ" : "Date"}
                  </th>
                  <th className="px-4 py-2.5 text-start font-semibold">
                    {fa ? "خلاصه تغییرات" : "Summary"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--tm-hairline)]">
                {LEGAL_REVISION_HISTORY.map((rev) => (
                  <tr key={rev.version} className="align-top">
                    <td className="px-4 py-3 font-mono font-semibold text-[var(--tm-darkest)]" dir="ltr">
                      {rev.version}
                    </td>
                    <td className="px-4 py-3 text-[var(--tm-dark)] whitespace-nowrap">
                      {fa ? rev.dateFa : rev.dateEn}
                    </td>
                    <td className="px-4 py-3 text-[var(--tm-dark)] leading-relaxed">
                      {fa ? rev.summaryFa : rev.summaryEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Governance Notice & Related Links */}
        <footer className="border border-[var(--tm-hairline)] bg-[var(--tm-lightest)] p-6 space-y-4">
          <p className="text-xs leading-6 text-[var(--tm-muted)]">
            {fa ? LEGAL_META.disclaimerFa : LEGAL_META.disclaimerEn}
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium">
            <Link
              href={`/${locale}/office/production-support/`}
              className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-[var(--tm-main)] transition-colors"
            >
              {fa ? "صفحه پشتیبانی تولید" : "Production Support Overview"}
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
            <Link
              href={`/${locale}/office/start-project/`}
              className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-[var(--tm-main)] transition-colors"
            >
              {fa ? "فرم درخواست پروژه" : "Start a Project Request"}
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
            <Link
              href="/contact/"
              className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-[var(--tm-main)] transition-colors"
            >
              {fa ? "تماس با دفتر (حقوقی و حریم خصوصی)" : "Office Contact (Legal / Privacy)"}
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          </div>
        </footer>
      </article>
    </main>
  );
}
