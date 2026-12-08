import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { localeNumber, localeDate, localeDateTime } from "@/lib/format";
import { dict, getServerLang } from "@/lib/i18n";
import {
  DashboardStudioOverview,
  type OverviewStat,
  type OverviewShortcut,
} from "@/components/dashboard-studio-overview";

export const dynamic = "force-dynamic";

export default async function DashboardHome() {
  const user = await getCurrentUser();
  const lang = await getServerLang();
  const t = dict[lang].dashboard;
  const fa = lang === "fa";

  const isAdmin = !!user?.roles.includes("ADMIN");
  const canViewRegs = isAdmin || !!user?.permissions.includes("registration.view");
  const canViewLeads = isAdmin || !!user?.permissions.includes("lead.view");
  const canViewCourses = isAdmin || !!user?.permissions.includes("course.view");
  const canViewUsers = isAdmin || !!user?.permissions.includes("user.view");
  const canViewPosts = isAdmin || !!user?.permissions.includes("post.view");
  const canViewFiles = isAdmin || !!user?.permissions.includes("file.upload");
  const canManageTheme = isAdmin || !!user?.permissions.includes("theme.manage");

  const [
    regsTotal,
    regsPending,
    leadsNew,
    leadsTotal,
    coursesPublished,
    coursesTotal,
    studentsCount,
    postsPublished,
    postsDraft,
    filesCount,
    recentRegs,
    recentLeads,
  ] = await Promise.all([
    canViewRegs ? db.registration.count() : Promise.resolve(0),
    canViewRegs ? db.registration.count({ where: { status: "PENDING" } }) : Promise.resolve(0),
    canViewLeads ? db.lead.count({ where: { status: "NEW" } }) : Promise.resolve(0),
    canViewLeads ? db.lead.count() : Promise.resolve(0),
    canViewCourses ? db.course.count({ where: { published: true } }) : Promise.resolve(0),
    canViewCourses ? db.course.count() : Promise.resolve(0),
    canViewUsers
      ? db.user.count({
          where: { userRoles: { some: { role: { name: "STUDENT" } } } },
        })
      : Promise.resolve(0),
    canViewPosts ? db.post.count({ where: { status: "PUBLISHED" } }) : Promise.resolve(0),
    canViewPosts ? db.post.count({ where: { status: "DRAFT" } }) : Promise.resolve(0),
    canViewFiles ? db.fileAsset.count() : Promise.resolve(0),
    canViewRegs
      ? db.registration.findMany({
          take: 6,
          orderBy: { createdAt: "desc" },
          include: {
            student: { select: { name: true, nameEn: true, phone: true } },
            course: { select: { title: true, titleEn: true, slug: true } },
          },
        })
      : Promise.resolve([]),
    canViewLeads
      ? db.lead.findMany({
          take: 6,
          orderBy: { createdAt: "desc" },
        })
      : Promise.resolve([]),
  ]);

  const stats: OverviewStat[] = [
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
            label: t.statLeads,
            valueFormatted: localeNumber(lang, leadsNew),
            rawValue: leadsNew,
            rawTotal: leadsTotal,
            hint: t.statLeadsHint.replace("{n}", localeNumber(lang, leadsTotal)),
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

  const shortcuts: OverviewShortcut[] = [
    ...(canViewCourses
      ? [{ key: "courses", href: "/dashboard/courses", label: t.quickManageCourses }]
      : []),
    ...(canViewRegs
      ? [{ key: "registrations", href: "/dashboard/registrations", label: t.quickReviewRegs }]
      : []),
    ...(canViewPosts
      ? [{ key: "posts", href: "/dashboard/posts", label: t.quickWritePost }]
      : []),
    {
      key: "analytics",
      href: "/dashboard/analytics",
      label: fa ? "آمار بازدید صفحات" : "Page Analytics",
    },
    {
      key: "quickBank",
      href: "/dashboard/quick-bank",
      label: fa ? "بانک ابزار و مصالح" : "Tool & Quick Bank",
    },
    ...(canManageTheme && !canViewCourses
      ? [{ key: "theme", href: "/dashboard/theme", label: t.quickTheme }]
      : []),
  ];

  return (
    <DashboardStudioOverview
      userName={(lang === "en" ? user?.nameEn || user?.name : user?.name) || ""}
      userRoles={user?.roles ?? []}
      eyebrow={t.eyebrow}
      dateSummary={t.dateSummary.replace("{date}", localeDate(lang, new Date()))}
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
      sectionLabels={{
        recentRegs: t.sectionRecentRegs,
        recentLeads: t.sectionRecentLeads,
        viewAll: t.viewAll,
        emptyRegs: t.emptyRegs,
        emptyLeads: t.emptyLeads,
        shortcuts: t.sectionShortcuts,
      }}
      shortcuts={shortcuts}
      canViewRegs={canViewRegs}
      canViewLeads={canViewLeads}
    />
  );
}
