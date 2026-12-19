import type { ComponentType } from "react";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Inbox,
  FileText,
  Users,
  Palette,
  Settings,
  Newspaper,
  MessageSquare,
  FileEdit,
  ListOrdered,
  Award,
  Cpu,
  RefreshCw,
  Wrench,
  BarChart3,
  Briefcase,
  Layers3,
} from "lucide-react";
import type { AdminDivision } from "@/lib/admin-division-shared";

export type NavGroup = "main" | "content" | "system";

export type DashboardNavItem = {
  href: string;
  label: string;
  labelEn: string;
  shortLabel?: string;
  shortLabelEn?: string;
  icon: ComponentType<{ className?: string }>;
  roles?: string[];
  group: NavGroup;
  divisions: readonly AdminDivision[];
  divisionLabels?: Partial<
    Record<
      AdminDivision,
      {
        label: string;
        labelEn: string;
        shortLabel?: string;
        shortLabelEn?: string;
      }
    >
  >;
};

export type StudioPigment = {
  id: string;
  code: string;
  labelFa: string;
  labelEn: string;
  hex: string;
  darkHex: string;
};

/** Architectural COPIC-inspired drafting marker pigments */
export const STUDIO_PIGMENTS: StudioPigment[] = [
  {
    id: "terracotta",
    code: "E08",
    labelFa: "تراکوتا معماری",
    labelEn: "Terracotta",
    hex: "#B85328",
    darkHex: "#E07A4F",
  },
  {
    id: "blueprint",
    code: "B39",
    labelFa: "آبی بلوپرینت",
    labelEn: "Blueprint",
    hex: "#214E8A",
    darkHex: "#669DF6",
  },
  {
    id: "graphite",
    code: "N8",
    labelFa: "گرافیت استودیو",
    labelEn: "Graphite",
    hex: "#18181B",
    darkHex: "#E4E4E7",
  },
  {
    id: "sage",
    code: "G94",
    labelFa: "سبز مریم‌گلی",
    labelEn: "Sage Vellum",
    hex: "#2F6B55",
    darkHex: "#57B894",
  },
  {
    id: "ochre",
    code: "Y26",
    labelFa: "اخرایی طلایی",
    labelEn: "Cadmium Ochre",
    hex: "#A66E14",
    darkHex: "#E5A93B",
  },
  {
    id: "vermilion",
    code: "R27",
    labelFa: "سرخ شنگرف",
    labelEn: "Vermilion",
    hex: "#B92B27",
    darkHex: "#EF6B67",
  },
  {
    id: "cobalt",
    code: "BV17",
    labelFa: "کبالت عمیق",
    labelEn: "Deep Cobalt",
    hex: "#3E4A89",
    darkHex: "#8795E8",
  },
  {
    id: "pine",
    code: "BG75",
    labelFa: "کاج صنعتی",
    labelEn: "Industrial Pine",
    hex: "#1D5E63",
    darkHex: "#49B6BE",
  },
];

export const DEFAULT_PIGMENT_ID = "terracotta";
export const STUDIO_PIGMENT_STORAGE_KEY = "neeleh-studio-pigment";

export const DASHBOARD_NAV: DashboardNavItem[] = [
  // ─── اصلی ───
  {
    href: "/dashboard",
    label: "داشبورد",
    labelEn: "Dashboard",
    shortLabel: "نمای کل",
    shortLabelEn: "Overview",
    icon: LayoutDashboard,
    group: "main",
    divisions: ["academy", "office"],
    divisionLabels: {
      academy: {
        label: "نمای کل آکادمی",
        labelEn: "Academy Overview",
        shortLabel: "نمای کل",
        shortLabelEn: "Overview",
      },
      office: {
        label: "نمای کل دفتر",
        labelEn: "Office Overview",
        shortLabel: "نمای کل",
        shortLabelEn: "Overview",
      },
    },
  },
  {
    href: "/dashboard/registrations",
    label: "ثبت‌نام‌ها",
    labelEn: "Registrations",
    shortLabel: "ثبت‌نام",
    shortLabelEn: "Regs",
    icon: ClipboardList,
    roles: ["ADMIN", "EDITOR"],
    group: "main",
    divisions: ["academy"],
  },
  {
    href: "/dashboard/leads",
    label: "لیدها",
    labelEn: "Leads",
    shortLabel: "لیدها",
    shortLabelEn: "Leads",
    icon: Inbox,
    roles: ["ADMIN", "EDITOR"],
    group: "main",
    divisions: ["academy", "office"],
    divisionLabels: {
      academy: {
        label: "لیدهای آکادمی",
        labelEn: "Academy Leads",
        shortLabel: "لیدها",
        shortLabelEn: "Leads",
      },
      office: {
        label: "پروژه‌ها و لیدهای دفتر",
        labelEn: "Office Leads",
        shortLabel: "پروژه‌ها",
        shortLabelEn: "Office Leads",
      },
    },
  },
  {
    href: "/dashboard/production-support",
    label: "پشتیبانی تولید (B2B)",
    labelEn: "Production Support",
    shortLabel: "پشتیبانی تولید",
    shortLabelEn: "Prod Support",
    icon: Layers3,
    roles: ["ADMIN", "EDITOR"],
    group: "main",
    divisions: ["office"],
  },
  {
    href: "/dashboard/portfolio",
    label: "پرتفولیو دفتر",
    labelEn: "Office Portfolio",
    shortLabel: "پرتفولیو",
    shortLabelEn: "Portfolio",
    icon: Briefcase,
    roles: ["ADMIN", "EDITOR"],
    group: "content",
    divisions: ["office"],
  },
  {
    href: "/dashboard/quick-bank",
    label: "بانک ابزار و مصالح",
    labelEn: "Tool & Quick Bank",
    shortLabel: "بانک ابزار",
    shortLabelEn: "Tool Bank",
    icon: Wrench,
    roles: ["ADMIN", "EDITOR"],
    group: "content",
    divisions: ["office"],
  },
  {
    href: "/dashboard/analytics",
    label: "آمار بازدید",
    labelEn: "Analytics",
    shortLabel: "آمار بازدید",
    shortLabelEn: "Analytics",
    icon: BarChart3,
    roles: ["ADMIN", "EDITOR"],
    group: "main",
    divisions: ["academy", "office"],
  },
  // ─── محتوا ───
  {
    href: "/dashboard/courses",
    label: "دوره‌ها",
    labelEn: "Courses",
    shortLabel: "دوره‌ها",
    shortLabelEn: "Courses",
    icon: BookOpen,
    group: "content",
    divisions: ["academy"],
  },
  {
    href: "/dashboard/exams",
    label: "آزمون و گواهینامه",
    labelEn: "Exams & Certificates",
    shortLabel: "آزمون",
    shortLabelEn: "Exams",
    icon: Award,
    roles: ["ADMIN", "EDITOR"],
    group: "content",
    divisions: ["academy"],
  },
  {
    href: "/dashboard/posts",
    label: "مقالات",
    labelEn: "Posts",
    shortLabel: "مقالات",
    shortLabelEn: "Posts",
    icon: Newspaper,
    roles: ["ADMIN", "EDITOR"],
    group: "content",
    divisions: ["academy", "office"],
  },
  {
    href: "/dashboard/comments",
    label: "نظرات",
    labelEn: "Comments",
    shortLabel: "نظرات",
    shortLabelEn: "Comments",
    icon: MessageSquare,
    roles: ["ADMIN", "EDITOR"],
    group: "content",
    divisions: ["academy", "office"],
  },
  {
    href: "/dashboard/pages",
    label: "صفحات ساکن",
    labelEn: "Pages",
    shortLabel: "صفحات",
    shortLabelEn: "Pages",
    icon: FileEdit,
    roles: ["ADMIN", "EDITOR"],
    group: "content",
    divisions: ["academy", "office"],
  },
  {
    href: "/dashboard/files",
    label: "فایل‌ها",
    labelEn: "Files",
    shortLabel: "فایل‌ها",
    shortLabelEn: "Files",
    icon: FileText,
    group: "content",
    divisions: ["academy", "office"],
  },
  // ─── سیستم ───
  {
    href: "/dashboard/users",
    label: "کاربران",
    labelEn: "Users",
    shortLabel: "کاربران",
    shortLabelEn: "Users",
    icon: Users,
    roles: ["ADMIN"],
    group: "system",
    divisions: ["academy", "office"],
  },
  {
    href: "/dashboard/menus",
    label: "منوها",
    labelEn: "Menus",
    shortLabel: "منوها",
    shortLabelEn: "Menus",
    icon: ListOrdered,
    roles: ["ADMIN"],
    group: "system",
    divisions: ["academy", "office"],
    divisionLabels: {
      academy: {
        label: "منوهای آکادمی",
        labelEn: "Academy Menus",
        shortLabel: "منوها",
        shortLabelEn: "Menus",
      },
      office: {
        label: "منوهای دفتر",
        labelEn: "Office Menus",
        shortLabel: "منوها",
        shortLabelEn: "Menus",
      },
    },
  },
  {
    href: "/dashboard/theme",
    label: "تم و ظاهر",
    labelEn: "Theme & Appearance",
    shortLabel: "تم سایت",
    shortLabelEn: "Theme",
    icon: Palette,
    roles: ["ADMIN"],
    group: "system",
    divisions: ["academy", "office"],
  },
  {
    href: "/dashboard/ai-connections",
    label: "اتصال هوش مصنوعی",
    labelEn: "AI Connections",
    shortLabel: "هوش مصنوعی",
    shortLabelEn: "AI",
    icon: Cpu,
    roles: ["ADMIN"],
    group: "system",
    divisions: ["academy", "office"],
  },
  {
    href: "/dashboard/updates",
    label: "بکاپ و بروزرسانی",
    labelEn: "Backups & Updates",
    shortLabel: "بکاپ",
    shortLabelEn: "Updates",
    icon: RefreshCw,
    roles: ["ADMIN"],
    group: "system",
    divisions: ["academy", "office"],
  },
  {
    href: "/dashboard/settings",
    label: "تنظیمات",
    labelEn: "Settings",
    shortLabel: "تنظیمات",
    shortLabelEn: "Settings",
    icon: Settings,
    roles: ["ADMIN"],
    group: "system",
    divisions: ["academy", "office"],
  },
];

export const NAV_GROUP_META: Record<
  NavGroup,
  { fa: string; en: string; descFa: string; descEn: string }
> = {
  main: {
    fa: "عملیات",
    en: "Operations",
    descFa: "نمای کل، ثبت‌نام‌ها و پیگیری لیدها",
    descEn: "Overview, registrations and lead pipeline",
  },
  content: {
    fa: "استودیو محتوا",
    en: "Content Studio",
    descFa: "دوره‌ها، مقالات، آزمون و صفحات",
    descEn: "Courses, editorial posts, exams and pages",
  },
  system: {
    fa: "زیرساخت",
    en: "System",
    descFa: "کاربران، تم، منو و تنظیمات هسته",
    descEn: "Users, theme, menus and core settings",
  },
};

export function getNavGroupMetaForDivision(
  group: NavGroup,
  division: AdminDivision,
): { fa: string; en: string; descFa: string; descEn: string } {
  if (division === "office") {
    if (group === "main") {
      return {
        fa: "عملیات دفتر",
        en: "Office Ops",
        descFa: "نمای کل دفتر، پروژه‌ها، لیدها و آمار",
        descEn: "Office overview, project leads and analytics",
      };
    }
    if (group === "content") {
      return {
        fa: "منابع و محتوا",
        en: "Office Content",
        descFa: "بانک ابزار و مصالح، مقالات و صفحات دفتر",
        descEn: "Tool & material bank, editorial posts and pages",
      };
    }
  }
  return NAV_GROUP_META[group];
}

export function resolveNavItemForDivision(
  item: DashboardNavItem,
  division: AdminDivision,
): DashboardNavItem {
  const override = item.divisionLabels?.[division];
  if (!override) return item;
  return {
    ...item,
    label: override.label,
    labelEn: override.labelEn,
    shortLabel: override.shortLabel ?? item.shortLabel,
    shortLabelEn: override.shortLabelEn ?? item.shortLabelEn,
  };
}

export function filterDashboardNavByRoles(roles: string[]): DashboardNavItem[] {
  if (roles.includes("ADMIN")) return DASHBOARD_NAV;
  return DASHBOARD_NAV.filter(
    (item) => !item.roles || item.roles.some((r) => roles.includes(r))
  );
}

export function filterDashboardNavByRolesAndDivision(
  roles: string[],
  division: AdminDivision,
): DashboardNavItem[] {
  return filterDashboardNavByRoles(roles)
    .filter((item) => item.divisions.includes(division))
    .map((item) => resolveNavItemForDivision(item, division));
}

export function isNavItemActive(pathname: string, href: string): boolean {
  const cleanPath = pathname.replace(/\/+$/, "") || "/";
  const cleanHref = href.replace(/\/+$/, "") || "/";
  if (cleanHref === "/dashboard") return cleanPath === "/dashboard";
  return cleanPath === cleanHref || cleanPath.startsWith(`${cleanHref}/`);
}

export function getRouteDivisionOwner(pathname: string): AdminDivision | "shared" {
  const cleanPath = pathname.replace(/\/+$/, "") || "/";
  const matched = DASHBOARD_NAV.find(
    (item) => item.href !== "/dashboard" && isNavItemActive(cleanPath, item.href),
  );
  if (!matched) return "shared";
  if (matched.divisions.length === 1) return matched.divisions[0];
  return "shared";
}

export function isRouteAllowedInDivision(
  pathname: string,
  division: AdminDivision,
): boolean {
  const owner = getRouteDivisionOwner(pathname);
  return owner === "shared" || owner === division;
}
