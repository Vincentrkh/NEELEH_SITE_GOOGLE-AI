import { HomeInteractive } from "@/components/home-interactive";
import { FeaturedCoursesSection } from "@/components/home-featured-courses";
import { LatestPostsSection } from "@/components/home-latest-posts";
import { ConsultationSection } from "@/components/home-consultation";
import { SiteFooter } from "@/components/site-footer";
import { MobileStickyCta } from "@/components/mobile-sticky-cta";
import { getMenu } from "@/lib/menu";
import { getSkin } from "@/lib/skin";
import { getServerLang } from "@/lib/i18n";
import { getCurrentUser, getPortalRole } from "@/lib/auth";
import { listLivePublishedCourses } from "@/lib/public-courses";
import { TmHome } from "@/components/tm/tm-home";
import { JsonLd } from "@/components/json-ld";
import { buildCourseCatalogSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function Home() {
  const skin = await getSkin();

  if (skin === "tresmares") {
    return <TmHome />;
  }

  const lang = await getServerLang();
  const [headerMenu, currentUser, liveCourses] = await Promise.all([
    getMenu("header"),
    getCurrentUser().catch(() => null),
    listLivePublishedCourses(lang),
  ]);
  const initialPortalRole = getPortalRole(currentUser);

  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd data={buildCourseCatalogSchema(liveCourses, lang)} />
      <HomeInteractive
        menu={headerMenu}
        initialPortalRole={initialPortalRole}
        courses={liveCourses}
      >
        <FeaturedCoursesSection />
        <ConsultationSection />
        <LatestPostsSection />
      </HomeInteractive>
      <SiteFooter />
      <MobileStickyCta initialPortalRole={initialPortalRole} />
    </div>
  );
}
