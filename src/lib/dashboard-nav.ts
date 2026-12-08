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
} from "lucide-react";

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
  },
  {
    href: "/dashboard/files",
    label: "فایل‌ها",
    labelEn: "Files",
    shortLabel: "فایل‌ها",
    shortLabelEn: "Files",
    icon: FileText,
    group: "content",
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
    descFa: "دوره‌ها، مقالات، آزمون و بانک ابزار",
    descEn: "Courses, editorial posts, exams and tool bank",
  },
  system: {
    fa: "زیرساخت",
    en: "System",
    descFa: "کاربران، تم، منو و تنظیمات هسته",
    descEn: "Users, theme, menus and core settings",
  },
};

export function filterDashboardNavByRoles(roles: string[]): DashboardNavItem[] {
  if (roles.includes("ADMIN")) return DASHBOARD_NAV;
  return DASHBOARD_NAV.filter(
    (item) => !item.roles || item.roles.some((r) => roles.includes(r))
  );
}

export function isNavItemActive(pathname: string, href: string): boolean {
  const cleanPath = pathname.replace(/\/+$/, "") || "/";
  const cleanHref = href.replace(/\/+$/, "") || "/";
  if (cleanHref === "/dashboard") return cleanPath === "/dashboard";
  return cleanPath === cleanHref || cleanPath.startsWith(`${cleanHref}/`);
}
