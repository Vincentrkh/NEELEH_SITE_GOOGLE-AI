import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n";
import { getSkin } from "@/lib/skin";
import { PublicShell } from "@/components/public-shell";
import { RegisterForm } from "@/components/register-form";
import { ArrowRight, GraduationCap, MessageSquare, UserCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLang();
  const fa = lang === "fa";
  return {
    title: fa
      ? "ثبت‌نام در آکادمی نیله (بدون انتخاب دوره) | آکادمی نیله"
      : "General Academy Registration | Neeleh Academy",
    description: fa
      ? "ایجاد حساب کاربری و ثبت‌نام عمومی در آکادمی معماری نیله بدون نیاز به انتخاب دوره اولیه."
      : "Create your student account and register with Neeleh Academy without choosing a specific course upfront.",
    alternates: { canonical: "/register/" },
  };
}

export default async function GeneralRegisterPage() {
  const [lang, skin, user] = await Promise.all([
    getServerLang(),
    getSkin(),
    getCurrentUser(),
  ]);

  if (skin === "tresmares") {
    redirect("/contact/");
  }

  const fa = lang === "fa";

  const [openCourses, userSocials] = await Promise.all([
    db.course.findMany({
      where: { published: true, regStatus: "OPEN" },
      orderBy: [{ tier: "asc" }, { sortOrder: "asc" }],
      select: {
        slug: true,
        title: true,
        titleEn: true,
        price: true,
      },
    }),
    user
      ? db.user.findUnique({
          where: { id: user.id },
          select: {
            telegram: true,
            whatsapp: true,
            eitaa: true,
            bale: true,
            instagram: true,
            linkedin: true,
          },
        })
      : Promise.resolve(null),
  ]);

  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-5 sm:px-8 lg:px-12 py-10 sm:py-16">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/courses"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
          >
            <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden />
            <span>{fa ? "مشاهده کاتالوگ دوره‌ها" : "Browse course catalog"}</span>
          </Link>
          <Link
            href="/login/"
            prefetch={false}
            className="inline-flex min-h-[40px] items-center text-xs text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors whitespace-nowrap"
          >
            {fa ? "حساب دارید؟ ورود به پنل" : "Already have an account? Sign in"}
          </Link>
        </div>

        <div className="mb-8">
          <div className="text-xs text-muted-foreground mb-2">
            {fa ? "ثبت‌نام عمومی آکادمی نیله" : "Neeleh Academy · General Registration"}
          </div>
          <h1 className="text-2xl sm:text-4xl font-medium tracking-[-0.03em] leading-tight text-balance">
            {fa
              ? "ثبت‌نام در آکادمی بدون انتخاب دوره"
              : "Register with Neeleh Academy"}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
            {fa
              ? "اگر هنوز تصمیم نگرفته‌اید کدام دوره برای شما مناسب‌تر است، همین‌جا بدون انتخاب دوره ثبت‌نام کنید تا حساب هنرجویی شما ساخته شود و کارشناسان ما در انتخاب مسیر همراهی‌تان کنند."
              : "Not sure which course fits best yet? Complete your registration here without picking a course upfront to activate your student portal and receive personalized advising."}
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-3 mb-8 p-4 rounded-lg border border-border bg-card text-xs">
          <div className="flex items-start gap-2.5">
            <UserCheck className="size-4 text-muted-foreground shrink-0 mt-0.5" aria-hidden />
            <div>
              <div className="font-medium text-foreground">
                {fa ? "فعال‌سازی فوری حساب" : "Instant student portal"}
              </div>
              <div className="text-muted-foreground mt-0.5">
                {fa ? "ورود مستقیم به پنل هنرجویی" : "Access profile & messages"}
              </div>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <GraduationCap className="size-4 text-muted-foreground shrink-0 mt-0.5" aria-hidden />
            <div>
              <div className="font-medium text-foreground">
                {fa ? "انتخاب دوره در آینده" : "Choose a course later"}
              </div>
              <div className="text-muted-foreground mt-0.5">
                {fa ? "امکان ثبت‌نام در دوره‌ها با یک کلیک" : "Enroll anytime once ready"}
              </div>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <MessageSquare className="size-4 text-muted-foreground shrink-0 mt-0.5" aria-hidden />
            <div>
              <div className="font-medium text-foreground">
                {fa ? "هماهنگی و مشاوره مسیر" : "Guided track advising"}
              </div>
              <div className="text-muted-foreground mt-0.5">
                {fa ? "ارسال کد رهگیری برای پیگیری" : "Dedicated tracking code"}
              </div>
            </div>
          </div>
        </div>

        <RegisterForm
          allowGeneralSignup
          courseOptions={openCourses}
          initialName={user?.name}
          initialPhone={user?.phone}
          initialEmail={user?.email ?? undefined}
          initialField={user?.field ?? undefined}
          initialEducation={user?.education ?? undefined}
          initialSocials={userSocials ?? undefined}
          isLoggedIn={!!user}
        />
      </div>
    </PublicShell>
  );
}
