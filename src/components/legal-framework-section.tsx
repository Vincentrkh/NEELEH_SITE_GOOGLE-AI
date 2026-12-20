import Link from "next/link";
import { ArrowUpRight, FileText, Globe, Scale, ShieldCheck } from "lucide-react";
import {
  B2B_PRIVACY_CLAUSES,
  B2B_TERMS_CLAUSES,
  DATA_RETENTION_SCHEDULE,
  LEGAL_META,
  type LegalClause,
  type LegalLocale,
} from "@/config/legal-framework";

export function LegalFrameworkDocument({
  doc,
  locale,
}: {
  doc: "terms" | "privacy";
  locale: LegalLocale;
}) {
  const fa = locale === "fa";
  const isPrivacy = doc === "privacy";
  const clauses: readonly LegalClause[] = isPrivacy
    ? B2B_PRIVACY_CLAUSES
    : B2B_TERMS_CLAUSES;
  const altLocale: LegalLocale = fa ? "en" : "fa";
  const selfPath = isPrivacy ? "/privacy/" : "/terms/";
  const peerPath = isPrivacy ? "/terms/" : "/privacy/";
  const Icon = isPrivacy ? ShieldCheck : Scale;

  return (
    <section
      id={isPrivacy ? "b2b-privacy-section" : "b2b-terms-section"}
      dir={fa ? "rtl" : "ltr"}
      lang={locale}
      className="space-y-8 text-foreground"
    >
      {/* Header panel */}
      <div className="border border-border bg-secondary/40 p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-foreground">
              <Icon className="size-4 text-primary shrink-0" aria-hidden />
              <span>
                {isPrivacy
                  ? fa
                    ? "دفتر معماری نیله · چارچوب بین‌المللی حریم خصوصی و داده (B2B)"
                    : "NEELEH OFFICE · INTERNATIONAL B2B PRIVACY & DATA FRAMEWORK"
                  : fa
                    ? "دفتر معماری نیله · شرایط بین‌المللی همکاری فنی (B2B)"
                    : "NEELEH OFFICE · INTERNATIONAL B2B TERMS OF ENGAGEMENT"}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] leading-tight">
              {isPrivacy
                ? fa
                  ? "پشتیبانی تولید نیله: حریم خصوصی، حفاظت از داده و مدیریت اطلاعات کارفرما"
                  : "Production Support Privacy, Data Protection & Client Data Handling"
                : fa
                  ? "پشتیبانی تولید نیله: شرایط و ضوابط عمومی همکاری تجاری"
                  : "Production Support Master B2B Engagement Framework"}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`${selfPath}?lang=${altLocale}`}
              className="inline-flex items-center gap-1.5 border border-border bg-background px-3 py-1.5 text-xs font-medium hover:border-foreground transition-colors"
            >
              <Globe className="size-3.5" aria-hidden />
              {fa ? "English" : "فارسی"}
            </Link>
            <Link
              href={`${peerPath}?lang=${locale}`}
              className="inline-flex items-center gap-1 border border-border bg-background px-3 py-1.5 text-xs font-medium hover:border-foreground transition-colors"
            >
              <FileText className="size-3.5" aria-hidden />
              {isPrivacy
                ? fa
                  ? "شرایط همکاری B2B"
                  : "B2B Terms"
                : fa
                  ? "اطلاعیه حریم خصوصی"
                  : "Privacy Notice"}
            </Link>
          </div>
        </div>

        <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div>
            <dt className="text-muted-foreground mb-0.5">
              {fa ? "بهره‌بردار و کنترل‌کننده داده" : "Operator / Data Controller"}
            </dt>
            <dd className="font-medium text-foreground">
              {fa ? LEGAL_META.operatorFa : LEGAL_META.operatorEn}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground mb-0.5">
              {fa ? "آخرین به‌روزرسانی" : "Last Updated"}
            </dt>
            <dd className="font-medium text-foreground">
              {fa ? LEGAL_META.effectiveDateFa : LEGAL_META.effectiveDateEn}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground mb-0.5">
              {fa ? "نسخه سند" : "Document Version"}
            </dt>
            <dd className="font-mono font-medium text-foreground" dir="ltr">
              {LEGAL_META.version}
            </dd>
          </div>
        </dl>

        {/* Referenced International Frameworks */}
        <div className="pt-2 flex flex-wrap gap-2">
          {(fa ? LEGAL_META.frameworksFa : LEGAL_META.frameworksEn).map((fw) => (
            <span
              key={fw}
              className="border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-foreground/85"
            >
              {fw}
            </span>
          ))}
        </div>

        {/* Table of contents anchors */}
        <nav
          aria-label={fa ? "فهرست مواد" : "Section index"}
          className="pt-4 border-t border-border flex flex-wrap gap-x-5 gap-y-2 text-xs"
        >
          {clauses.map((c) => (
            <a
              key={c.code}
              href={`#${c.id}`}
              className="text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
            >
              <span className="font-mono text-[11px] me-1">{c.code}.</span>
              {fa ? c.titleFa : c.titleEn}
            </a>
          ))}
        </nav>
      </div>

      {/* Articles */}
      <div className="divide-y divide-border border-y border-border">
        {clauses.map((clause) => (
          <article
            key={clause.code}
            id={clause.id}
            className="scroll-mt-24 py-7 space-y-3"
          >
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-xs font-semibold text-muted-foreground tabular-nums">
                {clause.code}
              </span>
              <h3 className="text-lg sm:text-xl font-medium tracking-[-0.015em] text-foreground">
                {fa ? clause.titleFa : clause.titleEn}
              </h3>
            </div>

            <div className="space-y-3 text-sm leading-7 text-foreground/85 max-w-[78ch]">
              {(fa ? clause.paragraphsFa : clause.paragraphsEn).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            {(fa ? clause.bulletsFa : clause.bulletsEn) && (
              <ul className="list-disc ps-6 pt-1 space-y-1.5 text-sm leading-7 text-foreground/85 max-w-[78ch]">
                {(fa ? clause.bulletsFa! : clause.bulletsEn!).map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>

      {/* Retention Schedule Table (Privacy doc only) */}
      {isPrivacy && (
        <div id="retention-schedule" className="scroll-mt-24 space-y-3">
          <h3 className="text-lg sm:text-xl font-medium tracking-[-0.015em]">
            {fa
              ? "جدول زمان‌بندی نگهداری و پاک‌سازی داده‌ها"
              : "Data Retention & Disposal Schedule"}
          </h3>
          <div className="overflow-x-auto border border-border bg-card">
            <table className="w-full text-xs sm:text-[13px]">
              <thead className="border-b border-border bg-secondary/50 text-foreground">
                <tr>
                  <th className="px-4 py-3 text-start font-semibold">
                    {fa ? "دسته داده" : "Data Category"}
                  </th>
                  <th className="px-4 py-3 text-start font-semibold">
                    {fa ? "هدف پردازش" : "Purpose"}
                  </th>
                  <th className="px-4 py-3 text-start font-semibold">
                    {fa ? "مدت نگهداری" : "Retention Period"}
                  </th>
                  <th className="px-4 py-3 text-start font-semibold">
                    {fa ? "اقدام پایانی" : "End-of-Life Action"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {DATA_RETENTION_SCHEDULE.map((row) => (
                  <tr key={row.categoryEn} className="align-top">
                    <td className="px-4 py-3 font-medium text-foreground">
                      {fa ? row.categoryFa : row.categoryEn}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {fa ? row.purposeFa : row.purposeEn}
                    </td>
                    <td className="px-4 py-3 text-foreground whitespace-nowrap">
                      {fa ? row.periodFa : row.periodEn}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {fa ? row.actionFa : row.actionEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Honest Governance Notice & Footer Links */}
      <div className="border border-border bg-secondary/30 p-5 sm:p-6 space-y-4">
        <p className="text-xs leading-6 text-muted-foreground">
          {fa ? LEGAL_META.disclaimerFa : LEGAL_META.disclaimerEn}
        </p>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
          <Link
            href={`/${locale}/office/production-support/`}
            className="inline-flex items-center gap-1 underline underline-offset-4 hover:opacity-75"
          >
            {fa ? "صفحه پشتیبانی تولید" : "Production Support Overview"}
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
          <Link
            href={`/${locale}/office/start-project/`}
            className="inline-flex items-center gap-1 underline underline-offset-4 hover:opacity-75"
          >
            {fa ? "فرم درخواست پروژه" : "Start a Project Request"}
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
          <Link
            href="/contact/"
            className="inline-flex items-center gap-1 underline underline-offset-4 hover:opacity-75"
          >
            {fa ? "تماس با دفتر (حقوقی و حریم خصوصی)" : "Office Contact (Legal / Privacy)"}
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
