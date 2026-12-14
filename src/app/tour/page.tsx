import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { getServerLang } from "@/lib/i18n";
import { getSkin } from "@/lib/skin";
import { aggregateAcademyFeedback } from "@/lib/academy-tour-feedback";
import { PublicShell } from "@/components/public-shell";
import { AcademyTourSurveyPage } from "@/components/academy-tour-survey-page";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLang();
  const fa = lang === "fa";
  const title = fa
    ? "تور معرفی مسیرهای ثبت‌نام و نظرسنجی دوره تست | آکادمی نیله"
    : "Academy Registration Tour & Beta QA Survey | Neeleh Academy";
  const description = fa
    ? "تور آموزشی مسیرهای ثبت‌نام آکادمی معماری نیله و فرم چک‌لیست دوره تست برای بهینه‌سازی تجربه کاربران."
    : "Interactive guided tour of Neeleh Academy registration pathways and test-period checklist survey.";

  return {
    title,
    description,
    alternates: { canonical: "/tour/" },
  };
}

export default async function TourPage() {
  const [lang, skin] = await Promise.all([getServerLang(), getSkin()]);
  const fa = lang === "fa";

  if (skin === "tresmares") {
    return (
      <PublicShell>
        <div className="mx-auto max-w-2xl px-5 py-20 text-center space-y-4">
          <h1 className="text-2xl font-medium">
            {fa
              ? "تور معرفی و چک‌لیست تست مخصوص بخش آکادمی است"
              : "This tour & test checklist is scoped to Neeleh Academy"}
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {fa
              ? "شما اکنون در نمای «دفتر معماری نیله» هستید. برای مشاهده تور مسیرهای ثبت‌نام و فرم تست آکادمی، از سوییچر پایین صفحه به بخش آکادمی جابه‌جا شوید."
              : "You are currently browsing the Architecture Office division. Switch to the Academy division using the bottom switcher to view the registration tour and test survey."}
          </p>
          <div className="pt-2">
            <Link
              href="/portfolio"
              className="inline-flex min-h-[44px] items-center rounded-md border border-border px-5 text-xs font-medium hover:bg-secondary transition-colors"
            >
              {fa ? "بازگشت به پرتفولیو دفتر" : "Back to Office Portfolio"}
            </Link>
          </div>
        </div>
      </PublicShell>
    );
  }

  const rows = await db.academyTestFeedback
    .findMany({
      orderBy: { createdAt: "desc" },
      take: 300,
    })
    .catch(() => []);

  const summary = aggregateAcademyFeedback(rows);

  return (
    <PublicShell>
      <AcademyTourSurveyPage
        initialStats={{
          totalCount: summary.totalCount,
          avgChecklistPercent: summary.avgChecklistPercent,
          avgRegistrationClarity: summary.avgRegistrationClarity,
        }}
      />
    </PublicShell>
  );
}
