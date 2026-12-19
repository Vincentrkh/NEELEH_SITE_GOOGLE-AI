/**
 * منوهای پیش‌فرض دو بخش مجزای سایت (با یک هسته مشترک):
 *   - آکادمی نیله (Neeleh Academy): "header" و "footer"
 *   - دفتر نیله (Neeleh Office):   "office_header" و "office_footer"
 *
 * این ماژول عمداً هیچ وابستگی به دیتابیس ندارد تا هم در lib/menu.ts
 * (fallback سرور) و هم در scripts/seed.ts و تست‌های واحد استفاده شود.
 */

export const MENU_LOCATIONS = [
  "header",
  "footer",
  "office_header",
  "office_footer",
] as const;

export type MenuLocation = (typeof MENU_LOCATIONS)[number];
export type MenuDivision = "academy" | "office";

export type PublicMenuItem = {
  id: string;
  location: MenuLocation;
  labelFa: string;
  labelEn: string;
  href: string;
  bgColor: string;
  kind: string; // header / office_header: block | archive
  fillIndicator: boolean;
  order: number;
  isActive: boolean;
};

export function isValidMenuLocation(value: string): value is MenuLocation {
  return (MENU_LOCATIONS as readonly string[]).includes(value);
}

export function getMenuDivision(location: MenuLocation): MenuDivision {
  return location === "office_header" || location === "office_footer"
    ? "office"
    : "academy";
}

export function isHeaderMenuLocation(location: MenuLocation): boolean {
  return location === "header" || location === "office_header";
}

export function getLocationsForDivision(
  division: MenuDivision | "all",
): MenuLocation[] {
  if (division === "academy") return ["header", "footer"];
  if (division === "office") return ["office_header", "office_footer"];
  return [...MENU_LOCATIONS];
}

export const PRESET_MENU: Omit<PublicMenuItem, "id">[] = [
  // ── 1) آکادمی نیله — header (بلوک‌های پلکانی + منوی اصلی) ──
  {
    location: "header",
    labelFa: "خانه",
    labelEn: "Home",
    href: "#top",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: true,
    order: 0,
    isActive: true,
  },
  {
    location: "header",
    labelFa: "دوره‌ها",
    labelEn: "Courses",
    href: "#work",
    bgColor: "#d8d9da",
    kind: "block",
    fillIndicator: false,
    order: 1,
    isActive: true,
  },
  {
    location: "header",
    labelFa: "تماس",
    labelEn: "Contact",
    href: "#contact",
    bgColor: "#e6e6e6",
    kind: "block",
    fillIndicator: false,
    order: 2,
    isActive: true,
  },
  {
    location: "header",
    labelFa: "پشتیبانی تولید",
    labelEn: "Production Support",
    href: "/en/office/production-support/",
    bgColor: "#dfdfe0",
    kind: "block",
    fillIndicator: false,
    order: 3,
    isActive: true,
  },
  {
    location: "header",
    labelFa: "آزمایشگاه AI",
    labelEn: "AI Lab",
    href: "/ai-lab",
    bgColor: "#d8d9da",
    kind: "archive",
    fillIndicator: false,
    order: 4,
    isActive: true,
  },

  // ── 2) آکادمی نیله — footer (ستون دسترسی سریع) ──
  {
    location: "footer",
    labelFa: "همه دوره‌ها",
    labelEn: "All courses",
    href: "/courses",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: false,
    order: 0,
    isActive: true,
  },
  {
    location: "footer",
    labelFa: "دوره‌های مبتدی",
    labelEn: "Beginner courses",
    href: "/courses?tier=BEGINNER",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: false,
    order: 1,
    isActive: true,
  },
  {
    location: "footer",
    labelFa: "دوره‌های حرفه‌ای",
    labelEn: "Pro courses",
    href: "/courses?tier=PRO",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: false,
    order: 2,
    isActive: true,
  },
  {
    location: "footer",
    labelFa: "بلاگ",
    labelEn: "Blog",
    href: "/blog",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: false,
    order: 3,
    isActive: true,
  },
  {
    location: "footer",
    labelFa: "ورود هنرجویان",
    labelEn: "Student login",
    href: "/login",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: false,
    order: 4,
    isActive: true,
  },

  // ── 3) دفتر نیله (Neeleh Office) — office_header ──
  {
    location: "office_header",
    labelFa: "درباره دفتر",
    labelEn: "Practice",
    href: "/why-neeleh",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: true,
    order: 0,
    isActive: true,
  },
  {
    location: "office_header",
    labelFa: "خدمات دفتر",
    labelEn: "Services",
    href: "/services",
    bgColor: "#d8d9da",
    kind: "block",
    fillIndicator: false,
    order: 1,
    isActive: true,
  },
  {
    location: "office_header",
    labelFa: "پشتیبانی تولید",
    labelEn: "Production Support",
    href: "/en/office/production-support/",
    bgColor: "#dfdfe0",
    kind: "block",
    fillIndicator: false,
    order: 2,
    isActive: true,
  },
  {
    location: "office_header",
    labelFa: "پرتفولیو",
    labelEn: "Portfolio",
    href: "/portfolio",
    bgColor: "#e6e6e6",
    kind: "block",
    fillIndicator: false,
    order: 3,
    isActive: true,
  },
  {
    location: "office_header",
    labelFa: "مسیر ارائه پروژه",
    labelEn: "Delivery Flow",
    href: "/paths",
    bgColor: "#e6e6e6",
    kind: "block",
    fillIndicator: false,
    order: 4,
    isActive: true,
  },
  {
    location: "office_header",
    labelFa: "بانک ابزار",
    labelEn: "Tool Bank",
    href: "/tool-bank",
    bgColor: "#d8d9da",
    kind: "block",
    fillIndicator: false,
    order: 5,
    isActive: true,
  },
  {
    location: "office_header",
    labelFa: "تیم معماری",
    labelEn: "Architects",
    href: "/instructors",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: false,
    order: 6,
    isActive: true,
  },
  {
    location: "office_header",
    labelFa: "یادداشت‌های فنی",
    labelEn: "Journal",
    href: "/blog",
    bgColor: "#d8d9da",
    kind: "block",
    fillIndicator: false,
    order: 7,
    isActive: true,
  },
  {
    location: "office_header",
    labelFa: "سفارش و همکاری",
    labelEn: "Collaborate",
    href: "/contact",
    bgColor: "#e6e6e6",
    kind: "block",
    fillIndicator: false,
    order: 8,
    isActive: true,
  },

  // ── 4) دفتر نیله (Neeleh Office) — office_footer ──
  {
    location: "office_footer",
    labelFa: "خدمات دفتر",
    labelEn: "Services",
    href: "/services",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: false,
    order: 0,
    isActive: true,
  },
  {
    location: "office_footer",
    labelFa: "پشتیبانی تولید (B2B)",
    labelEn: "Production Support",
    href: "/en/office/production-support/",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: false,
    order: 1,
    isActive: true,
  },
  {
    location: "office_footer",
    labelFa: "پرتفولیو و پروژه‌ها",
    labelEn: "Portfolio",
    href: "/portfolio",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: false,
    order: 2,
    isActive: true,
  },
  {
    location: "office_footer",
    labelFa: "بانک ابزار و مصالح",
    labelEn: "Tool & Quick Bank",
    href: "/tool-bank",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: false,
    order: 3,
    isActive: true,
  },
  {
    location: "office_footer",
    labelFa: "مسیر ارائه پروژه",
    labelEn: "Delivery Flow",
    href: "/paths",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: false,
    order: 4,
    isActive: true,
  },
  {
    location: "office_footer",
    labelFa: "استودیوی AI دفتر",
    labelEn: "AI Studio",
    href: "/ai-lab",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: false,
    order: 5,
    isActive: true,
  },
  {
    location: "office_footer",
    labelFa: "درباره دفتر",
    labelEn: "Practice",
    href: "/why-neeleh",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: false,
    order: 6,
    isActive: true,
  },
  {
    location: "office_footer",
    labelFa: "تیم معماری",
    labelEn: "Architects",
    href: "/instructors",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: false,
    order: 7,
    isActive: true,
  },
  {
    location: "office_footer",
    labelFa: "استانداردها و منابع",
    labelEn: "Standards",
    href: "/resources",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: false,
    order: 8,
    isActive: true,
  },
  {
    location: "office_footer",
    labelFa: "حریم خصوصی",
    labelEn: "Privacy",
    href: "/privacy",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: false,
    order: 9,
    isActive: true,
  },
  {
    location: "office_footer",
    labelFa: "قوانین",
    labelEn: "Terms",
    href: "/terms",
    bgColor: "#cbcccd",
    kind: "block",
    fillIndicator: false,
    order: 10,
    isActive: true,
  },
];
