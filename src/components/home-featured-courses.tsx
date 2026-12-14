import Link from "next/link";
import { localeNumber, localePrice, regStatusLabel, tierLabel } from "@/lib/format";
import { getServerLang } from "@/lib/i18n";
import { listLivePublishedCourses } from "@/lib/public-courses";
import { BlockReveal } from "@/components/block-reveal";
import { ArrowUpRight, Clock, Users } from "lucide-react";
import { ThemedSvgImg } from "@/components/themed-svg-img";
import { CourseSoftwareLinks } from "@/components/course-software-links";

export const dynamic = "force-dynamic";

export async function FeaturedCoursesSection() {
  const lang = await getServerLang();
  const fa = lang === "fa";

  const allPublished = await listLivePublishedCourses(lang);
  const courses = allPublished.filter((c) => c.featured).slice(0, 3);
  const totalCount = allPublished.length;

  if (courses.length === 0) return null;

  return (
    <section id="featured" data-sphere-chapter="featured" className="border-t border-border/60 bg-transparent">
      <div className="mx-auto max-w-[1800px] px-4 sm:px-8 lg:px-12 py-12 sm:py-24">
        <BlockReveal className="flex flex-wrap items-end justify-between gap-4 mb-6 sm:mb-10">
          <div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5 sm:mb-2">
              <span className="font-mono tabular-nums">{fa ? "۰۴" : "04"}</span>
              <span aria-hidden>·</span>
              <span>{fa ? "دوره‌های برگزیده" : "Featured tracks"}</span>
            </div>
            <h2 className="text-2xl sm:text-5xl font-medium tracking-[-0.03em]">
              {fa ? "مسیرهای پیشنهادی شروع" : "Recommended starting points"}
            </h2>
          </div>
          <Link
            href="/courses"
            className="group flex min-h-[44px] items-center gap-1.5 text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
          >
            <span>
              {fa
                ? `همه ${localeNumber(lang, totalCount)} دوره`
                : `All ${totalCount} courses`}
            </span>
            <ArrowUpRight className="size-4 rtl:-scale-x-100 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform" />
          </Link>
        </BlockReveal>

        <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-3.5 -mx-4 px-4 pb-2 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
          {courses.map((c, idx) => {
            const statusTone =
              c.regStatus === "OPEN"
                ? "text-emerald-700 dark:text-emerald-400"
                : c.regStatus === "FULL"
                  ? "text-amber-700 dark:text-amber-400"
                  : "text-muted-foreground";
            return (
              <BlockReveal key={c.id} delay={idx * 0.08} className="w-[82vw] max-w-[330px] shrink-0 snap-start sm:w-auto sm:max-w-none">
                <article className="group flex h-full flex-col rounded-2xl sm:rounded-lg border border-border bg-card/95 shadow-sm overflow-hidden hover:border-foreground/35 active:scale-[0.99] transition-all">
                  <Link
                    href={`/courses/${c.slug}`}
                    className="block aspect-[1200/660] relative border-b border-border bg-[#F6F4EF] dark:bg-[#17191E] overflow-hidden"
                  >
                    <ThemedSvgImg
                      src={c.bannerUrl}
                      alt={c.title}
                      referrerPolicy="no-referrer"
                      className="size-full object-contain"
                    />
                  </Link>

                  <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mb-2">
                        <span>{tierLabel(lang, c.tier)}</span>
                        <span aria-hidden>·</span>
                        <span>
                          <bdi>{c.category}</bdi>
                        </span>
                        <span aria-hidden>·</span>
                        <span className={statusTone}>
                          {regStatusLabel(lang, c.regStatus)}
                        </span>
                      </div>
                      <Link href={`/courses/${c.slug}`} className="block">
                        <h3 className="text-base sm:text-lg font-medium leading-snug mb-2 group-hover:text-foreground transition-colors line-clamp-2">
                          <bdi>{c.title}</bdi>
                        </h3>
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-4">
                          {c.description}
                        </p>
                      </Link>
                      <CourseSoftwareLinks slug={c.slug} lang={lang} compact className="mb-4" />
                    </div>

                    <Link href={`/courses/${c.slug}`} className="block space-y-3 pt-3 border-t border-border">
                      <div className="h-1 w-full rounded-full bg-secondary overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            c.regStatus === "FULL" ? "bg-amber-500" : "bg-foreground/70"
                          }`}
                          style={{ width: `${c.occupancyPercent}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center gap-3 tabular-nums">
                          {c.durationHrs > 0 && (
                            <span className="flex items-center gap-1">
                              <Clock className="size-3.5" aria-hidden />
                              {localeNumber(lang, c.durationHrs)} {fa ? "ساعت" : "hrs"}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Users className="size-3.5" aria-hidden />
                            {fa
                              ? `${localeNumber(lang, c.activeCount)}/${localeNumber(lang, c.capacity)} ثبت‌نام`
                              : `${c.activeCount}/${c.capacity} enrolled`}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-foreground tabular-nums">
                          {c.price > 0 ? localePrice(lang, c.price) : fa ? "تماس" : "Contact"}
                        </span>
                      </div>
                    </Link>
                  </div>
                </article>
              </BlockReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
