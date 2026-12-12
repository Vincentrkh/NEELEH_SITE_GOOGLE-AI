import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getServerAdminDivision } from "@/lib/admin-division";
import { localeNumber, localeDate, localeDateTime } from "@/lib/format";
import { dict, getServerLang } from "@/lib/i18n";
import { parseLeadDivision } from "@/lib/skin-shared";
import { ensureOfficePortfolioSeeded } from "@/lib/office-portfolio-seed";
import {
  DashboardStudioOverview,
  type OverviewStat,
  type OverviewShortcut,
} from "@/components/dashboard-studio-overview";

export const dynamic = "force-dynamic";

export default async function DashboardHome() {
  const [user, lang, division] = await Promise.all([
    getCurrentUser(),
    getServerLang(),
    getServerAdminDivision(),
  ]);
  const t = dict[lang].dashboard;
  const fa = lang === "fa";

  const isAdmin = !!user?.roles.includes("ADMIN");
  const isStaff = isAdmin || !!user?.roles.includes("EDITOR");
  const canViewRegs = isAdmin || !!user?.permissions.includes("registration.view");
  const canViewLeads = isAdmin || !!user?.permissions.includes("lead.view");
  const canViewCourses = isAdmin || !!user?.permissions.includes("course.view");
  const canViewUsers = isAdmin || !!user?.permissions.includes("user.view");
  const canViewPosts = isAdmin || !!user?.permissions.includes("post.view");
  const canViewPages = isAdmin || !!user?.permissions.includes("page.manage");
  const canViewFiles = isAdmin || !!user?.permissions.includes("file.upload");
  const canManageMenus = isAdmin || !!user?.permissions.includes("setting.manage");
  const canViewQuickBank = isStaff;

  const isOffice = division === "office";

  const [
    allLeads,
    postsPublished,
    postsDraft,
    filesCount,
    // Academy-specific queries
    regsTotal,
    regsPending,
    coursesPublished,
    coursesTotal,
    studentsCount,
    recentRegs,
    // Office-specific queries
    quickBankItemsCount,
    quickBankSourcesCount,
    portfolioPublishedCount,
    portfolioTotalCount,
    pagesPublishedCount,
    pagesTotalCount,
    officeMenusCount,
    recentQuickBankItems,
  ] = await Promise.all([
    canViewLeads
      ? db.lead.findMany({ orderBy: { createdAt: "desc" } })
      : Promise.resolve([]),
    canViewPosts ? db.post.count({ where: { status: "PUBLISHED" } }) : Promise.resolve(0),
    canViewPosts ? db.post.count({ where: { status: "DRAFT" } }) : Promise.resolve(0),
    canViewFiles ? db.fileAsset.count() : Promise.resolve(0),
    // Academy
    !isOffice && canViewRegs ? db.registration.count() : Promise.resolve(0),
    !isOffice && canViewRegs
      ? db.registration.count({ where: { status: "PENDING" } })
      : Promise.resolve(0),
    !isOffice && canViewCourses
      ? db.course.count({ where: { published: true } })
      : Promise.resolve(0),
    !isOffice && canViewCourses ? db.course.count() : Promise.resolve(0),
    !isOffice && canViewUsers
      ? db.user.count({
          where: { userRoles: { some: { role: { name: "STUDENT" } } } },
        })
      : Promise.resolve(0),
    !isOffice && canViewRegs
      ? db.registration.findMany({
          take: 6,
          orderBy: { createdAt: "desc" },
          include: {
            student: { select: { name: true, nameEn: true, phone: true } },
            course: { select: { title: true, titleEn: true, slug: true } },
          },
        })
      : Promise.resolve([]),
    // Office
    isOffice && canViewQuickBank
      ? db.quickBankItem.count({ where: { published: true } })
      : Promise.resolve(0),
    isOffice && canViewQuickBank
      ? db.quickBankSource.count({ where: { isActive: true } })
      : Promise.resolve(0),
    isOffice && isStaff
      ? ensureOfficePortfolioSeeded().then(() =>
          db.officeProject.count({ where: { published: true } }),
        )
      : Promise.resolve(0),
    isOffice && isStaff ? db.officeProject.count() : Promise.resolve(0),
    isOffice && canViewPages
      ? db.staticPage.count({ where: { status: "PUBLISHED" } })
      : Promise.resolve(0),
    isOffice && canViewPages ? db.staticPage.count() : Promise.resolve(0),
    isOffice && canManageMenus
      ? db.menuItem.count({
          where: {
            location: { in: ["office_header", "office_footer"] },
            isActive: true,
          },
        })
      : Promise.resolve(0),
    isOffice && canViewQuickBank
      ? db.quickBankItem.findMany({
          take: 5,
          where: { published: true },
          orderBy: { updatedAt: "desc" },
          select: {
            id: true,
            titleFa: true,
            titleEn: true,
            categoryFa: true,
            categoryEn: true,
            section: true,
            sourceName: true,
          },
        })
      : Promise.resolve([]),
  ]);

  const divisionLeads = allLeads.filter(
    (l) => parseLeadDivision(l.message) === division,
  );
  const divisionLeadsNew = divisionLeads.filter((l) => l.status === "NEW").length;
  const divisionLeadsTotal = divisionLeads.length;
  const recentLeads = divisionLeads.slice(0, 6);

  const stats: OverviewStat[] = isOffice
    ? [
        ...(canViewLeads
          ? [
              {
                key: "leads" as const,
                label: fa ? "پروژه‌ها و لیدهای دفتر" : "Office Leads",
                valueFormatted: localeNumber(lang, divisionLeadsNew),
                rawValue: divisionLeadsNew,
                rawTotal: divisionLeadsTotal,
                hint: fa
                  ? `از مجموع ${localeNumber(lang, divisionLeadsTotal)} درخواست دفتر`
                  : `of ${localeNumber(lang, divisionLeadsTotal)} total office leads`,
                href: "/dashboard/leads",
              },
            ]
          : []),
        ...(isStaff
          ? [
              {
                key: "portfolio" as const,
                label: fa ? "پرتفولیو و پروژه‌ها" : "Office Portfolio",
                valueFormatted: localeNumber(lang, portfolioPublishedCount),
                rawValue: portfolioPublishedCount,
                rawTotal: portfolioTotalCount,
                hint: fa
                  ? `از مجموع ${localeNumber(lang, portfolioTotalCount)} پرونده پروژه`
                  : `of ${localeNumber(lang, portfolioTotalCount)} portfolio works`,
                href: "/dashboard/portfolio",
              },
            ]
          : []),
        ...(canViewQuickBank
          ? [
              {
                key: "quickBank" as const,
                label: fa ? "بانک ابزار و مصالح" : "Tool & Quick Bank",
                valueFormatted: localeNumber(lang, quickBankItemsCount),
                rawValue: quickBankItemsCount,
                hint: fa
                  ? `${localeNumber(lang, quickBankSourcesCount)} منبع همگام‌سازی فعال`
                  : `${localeNumber(lang, quickBankSourcesCount)} active sync sources`,
                href: "/dashboard/quick-bank",
              },
            ]
          : []),
        ...(canViewPages
          ? [
              {
                key: "pages" as const,
                label: fa ? "صفحات ساکن" : "Static Pages",
                valueFormatted: localeNumber(lang, pagesPublishedCount),
                rawValue: pagesPublishedCount,
                rawTotal: pagesTotalCount,
                hint: fa
                  ? `از مجموع ${localeNumber(lang, pagesTotalCount)} صفحه`
                  : `of ${localeNumber(lang, pagesTotalCount)} total pages`,
                href: "/dashboard/pages",
              },
            ]
          : []),
        ...(canViewPosts
          ? [
              {
                key: "posts" as const,
                label: t.statPosts,
                valueFormatted: localeNumber(lang, postsPublished),
                rawValue: postsPublished,
                rawTotal: postsPublished + postsDraft,
                hint: t.statPostsHint.replace("{n}", localeNumber(lang, postsDraft)),
                href: "/dashboard/posts",
              },
            ]
          : []),
        ...(canManageMenus
          ? [
              {
                key: "menus" as const,
                label: fa ? "منوهای دفتر" : "Office Menus",
                valueFormatted: localeNumber(lang, officeMenusCount),
                rawValue: officeMenusCount,
                hint: fa ? "آیتم‌های فعال هدر و فوتر دفتر" : "Active office header & footer links",
                href: "/dashboard/menus",
              },
            ]
          : []),
      ]
    : [
        ...(canViewRegs
          ? [
              {
                key: "regs" as const,
                label: t.statRegistrations,
                valueFormatted: localeNumber(lang, regsTotal),
                rawValue: Math.max(0, regsTotal - regsPending),
                rawTotal: regsTotal,
                hint: t.statRegistrationsHint.replace("{n}", localeNumber(lang, regsPending)),
                href: "/dashboard/registrations",
              },
            ]
          : []),
        ...(canViewLeads
          ? [
              {
                key: "leads" as const,
                label: fa ? "لیدهای جدید آکادمی" : "New Academy Leads",
                valueFormatted: localeNumber(lang, divisionLeadsNew),
                rawValue: divisionLeadsNew,
                rawTotal: divisionLeadsTotal,
                hint: fa
                  ? `از مجموع ${localeNumber(lang, divisionLeadsTotal)} درخواست آکادمی`
                  : `of ${localeNumber(lang, divisionLeadsTotal)} academy leads`,
                href: "/dashboard/leads",
              },
            ]
          : []),
        ...(canViewCourses
          ? [
              {
                key: "courses" as const,
                label: t.statCourses,
                valueFormatted: localeNumber(lang, coursesPublished),
                rawValue: coursesPublished,
                rawTotal: coursesTotal,
                hint: t.statCoursesHint.replace("{n}", localeNumber(lang, coursesTotal)),
                href: "/dashboard/courses",
              },
            ]
          : []),
        ...(canViewUsers
          ? [
              {
                key: "students" as const,
                label: t.statStudents,
                valueFormatted: localeNumber(lang, studentsCount),
                rawValue: studentsCount,
                hint: t.statStudentsHint,
                href: "/dashboard/users",
              },
            ]
          : []),
        ...(canViewPosts
          ? [
              {
                key: "posts" as const,
                label: t.statPosts,
                valueFormatted: localeNumber(lang, postsPublished),
                rawValue: postsPublished,
                rawTotal: postsPublished + postsDraft,
                hint: t.statPostsHint.replace("{n}", localeNumber(lang, postsDraft)),
                href: "/dashboard/posts",
              },
            ]
          : []),
        ...(canViewFiles
          ? [
              {
                key: "files" as const,
                label: t.statFiles,
                valueFormatted: localeNumber(lang, filesCount),
                rawValue: filesCount,
                hint: t.statFilesHint,
                href: "/dashboard/files",
              },
            ]
          : []),
      ];

  const shortcuts: OverviewShortcut[] = isOffice
    ? [
        ...(isStaff
          ? [
              {
                key: "portfolio",
                href: "/dashboard/portfolio",
                label: fa ? "پرتفولیو دفتر" : "Office Portfolio",
              },
            ]
          : []),
        ...(canViewLeads
          ? [
              {
                key: "leads",
                href: "/dashboard/leads",
                label: fa ? "پروژه‌ها و لیدهای دفتر" : "Office Leads",
              },
            ]
          : []),
        ...(canViewQuickBank
          ? [
              {
                key: "quickBank",
                href: "/dashboard/quick-bank",
                label: fa ? "بانک ابزار و مصالح" : "Tool & Quick Bank",
              },
            ]
          : []),
        ...(canManageMenus
          ? [
              {
                key: "menus",
                href: "/dashboard/menus",
                label: fa ? "منوهای دفتر" : "Office Menus",
              },
            ]
          : []),
        {
          key: "analytics",
          href: "/dashboard/analytics",
          label: fa ? "آمار بازدید صفحات" : "Page Analytics",
        },
      ]
    : [
        ...(canViewCourses
          ? [{ key: "courses", href: "/dashboard/courses", label: t.quickManageCourses }]
          : []),
        ...(canViewRegs
          ? [{ key: "registrations", href: "/dashboard/registrations", label: t.quickReviewRegs }]
          : []),
        ...(canViewLeads
          ? [
              {
                key: "leads",
                href: "/dashboard/leads",
                label: fa ? "لیدهای آکادمی" : "Academy Leads",
              },
            ]
          : []),
        ...(canViewPosts
          ? [{ key: "posts", href: "/dashboard/posts", label: t.quickWritePost }]
          : []),
        {
          key: "analytics",
          href: "/dashboard/analytics",
          label: fa ? "آمار بازدید صفحات" : "Page Analytics",
        },
      ];

  const formattedDate = localeDate(lang, new Date());

  return (
    <DashboardStudioOverview
      division={division}
      userName={(lang === "en" ? user?.nameEn || user?.name : user?.name) || ""}
      userRoles={user?.roles ?? []}
      eyebrow={
        isOffice
          ? fa
            ? "پنل دفتر معماری نیله"
            : "NEELEH OFFICE"
          : fa
            ? "پنل آکادمی نیله"
            : "NEELEH ACADEMY"
      }
      dateSummary={
        isOffice
          ? fa
            ? `${formattedDate} — وضعیت پروژه‌ها، درخواست‌های مشاوره و بانک ابزار دفتر.`
            : `${formattedDate} — A snapshot of office inquiries, projects & reference bank.`
          : fa
            ? `${formattedDate} — وضعیت دوره‌ها، ثبت‌نام‌ها و درخواست‌های آکادمی.`
            : `${formattedDate} — A snapshot of courses, enrollments & academy leads.`
      }
      stats={stats}
      recentRegs={recentRegs.map((r) => ({
        id: r.id,
        studentName: lang === "en" ? r.student.nameEn || r.student.name : r.student.name,
        studentPhone: r.student.phone,
        courseTitle: lang === "en" ? r.course.titleEn || r.course.title : r.course.title,
        createdAtLabel: localeDateTime(lang, r.createdAt),
      }))}
      recentLeads={recentLeads.map((l) => ({
        id: l.id,
        name: l.name,
        phone: l.phone,
        messagePreview: l.message.slice(0, 60),
        createdAtLabel: localeDateTime(lang, l.createdAt),
      }))}
      recentQuickBank={recentQuickBankItems.map((it) => ({
        id: it.id,
        title: fa ? it.titleFa : it.titleEn || it.titleFa,
        category: fa ? it.categoryFa : it.categoryEn || it.categoryFa,
        section: it.section,
        sourceName: it.sourceName,
      }))}
      sectionLabels={{
        recentRegs: t.sectionRecentRegs,
        recentLeads: isOffice
          ? fa
            ? "آخرین درخواست‌ها و پروژه‌های دفتر"
            : "Recent Office Leads & Projects"
          : fa
            ? "آخرین لیدهای آکادمی"
            : "Recent Academy Leads",
        recentQuickBank: fa ? "بانک ابزار و منابع دفتر" : "Office Tool & Material Bank",
        viewAll: t.viewAll,
        emptyRegs: t.emptyRegs,
        emptyLeads: isOffice
          ? fa
            ? "هنوز درخواست یا پروژه‌ای برای دفتر ثبت نشده است."
            : "No office inquiries yet."
          : t.emptyLeads,
        emptyQuickBank: fa ? "موردی در بانک ابزار ثبت نشده است." : "No tool bank items yet.",
        shortcuts: t.sectionShortcuts,
      }}
      shortcuts={shortcuts}
      canViewRegs={!isOffice && canViewRegs}
      canViewLeads={canViewLeads}
      canViewQuickBank={isOffice && canViewQuickBank}
    />
  );
}
