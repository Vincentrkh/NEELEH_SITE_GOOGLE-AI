"use client";

import * as React from "react";

type TextBlockSpec = {
  id: string;
  x: number; // px in native image coords
  y: number;
  w: number;
  h: number;
  align?: "start" | "center" | "end";
  fa: string;
  en: string;
  subFa?: string;
  subEn?: string;
  code?: string;
  scale?: string;
  rotate?: number;
  variant:
    | "watercolor-title"
    | "watercolor-studio"
    | "watercolor-footer"
    | "shamsa-narrative"
    | "shamsa-vertical"
    | "shamsa-note"
    | "cad-title"
    | "callout"
    | "callout-end"
    | "badge"
    | "plan-circle"
    | "plan-pill"
    | "plan-tag";
};

type DrawingOverlayConfig = {
  width: number;
  height: number;
  blocks: TextBlockSpec[];
};

const LEMON_CAFE_BASE = "/assets/portfolio/lemon-cafe-iranian-garden/drawings";
const NOROUZI_BASE = "/assets/portfolio/norouzi-commercial-building/drawings";
const CHERAGHIAN_BASE = "/assets/portfolio/auto-cheraghian-showroom/drawings";

const BILINGUAL_OVERLAYS: Record<string, DrawingOverlayConfig> = {
  // 1. Lemon Cafe — Watercolor Presentation Sheet
  [`${LEMON_CAFE_BASE}/00-watercolor-presentation.webp`]: {
    width: 1600,
    height: 1131,
    blocks: [
      {
        id: "wc-title",
        x: 420,
        y: 948,
        w: 790,
        h: 114,
        align: "center",
        variant: "watercolor-title",
        fa: "طراحی فضای نیمه‌باز غربی کافه لیمو — باغ ایرانی",
        en: "Lemon Cafe West Semi-Open Pavilion — Iranian Garden",
        subFa: "کارفرما: سرکار خانم عالمی  ·  طراح: روح‌الله خلیل‌نژادی",
        subEn: "Client: Mrs. Alemi  ·  Architect: Rouhollah Khalilnejady",
      },
      {
        id: "wc-studio",
        x: 1376,
        y: 914,
        w: 184,
        h: 72,
        align: "center",
        variant: "watercolor-studio",
        fa: "استودیو طراحی",
        en: "Architectural",
        subFa: "نیله",
        subEn: "Practice",
      },
      {
        id: "wc-footer",
        x: 1226,
        y: 1074,
        w: 344,
        h: 21,
        align: "center",
        variant: "watercolor-footer",
        fa: "email: r.khalilnejady@gmail.com  ·  web: www.neeleh.com  ·  phone: ۰۹۸۹۱۲۰۷۳۸۴۱۱",
        en: "email: r.khalilnejady@gmail.com  ·  web: www.neeleh.com  ·  phone: +98 912 073 8411",
      },
    ],
  },

  // 2. Lemon Cafe — Shamsa Concept Diagram
  [`${LEMON_CAFE_BASE}/01-concept-diagram-shamsa.webp`]: {
    width: 1600,
    height: 1131,
    blocks: [
      {
        id: "sh-narrative",
        x: 46,
        y: 92,
        w: 648,
        h: 172,
        variant: "shamsa-narrative",
        fa: "تجلی سایه؛ بازخوانی هویت در تلاقی نور و هندسه",
        en: "Manifestation of Shadow — Light & Geometry",
        subFa:
          "طراحی این سایه‌بان، تلاشی است برای بازآفرینی خاطره جمعی از خنکای «باغ ایرانی». کانسپت طرح بر اساس هم‌زیستی میان هندسه صلب و فرم‌های سیال طبیعت بنا شده است؛ در اینجا «برگ چنار» نه به‌عنوان فرمی تحمیلی، بلکه به‌مثابه یک «اثر نوری» تعریف می‌شود تا خورشید بر بوم زمین نقش چنار را ترسیم کند.",
        subEn:
          "Reimagining the collective memory of cool shade inside an Iranian garden. Balancing taut tensile geometry with fluid nature, the Chinar leaf is treated not as a literal imposed shape, but as a luminous imprint cast by the sun onto the terrace.",
      },
      {
        id: "sh-shadow-dance",
        x: 702,
        y: 100,
        w: 148,
        h: 354,
        align: "center",
        variant: "shamsa-vertical",
        fa: "رقص سایه روی سطح",
        en: "Shadow Dance",
        subFa:
          "استفاده از فضای منفی برای خلق فرم؛ ۸ قطعه مجزا در هماهنگی کامل سایه‌ای یکپارچه به شمایل برگ چنار پدید می‌آورند تا حضور طبیعت در زیر سازه‌ای مدرن حس شود.",
        subEn:
          "Negative space shapes form: eight radial tensile lobes align to cast a unified Chinar-leaf shadow across the raised deck.",
      },
      {
        id: "sh-leaf",
        x: 43,
        y: 830,
        w: 259,
        h: 127,
        variant: "shamsa-note",
        fa: "ریخت‌شناسی طبیعت",
        en: "Biomorphic Reference",
        subFa:
          "الگوبرداری از تناسبات برگ چنار به‌عنوان نماد ایستایی و پایداری در معماری منظر ایران.",
        subEn:
          "Abstracted from Chinar leaf proportions—a symbol of resilience in Iranian garden design.",
      },
      {
        id: "sh-parallel",
        x: 45,
        y: 1001,
        w: 434,
        h: 95,
        variant: "shamsa-note",
        fa: "دیاگرام کلی (اسکیس پارالل)",
        en: "Overall Radial Diagram",
        subFa:
          "انتزاع ۸ وجهی؛ تبدیل نیروهای کششی کابل‌ها به تعادلی بصری که چتر آسایش را بر فراز فضا می‌گسترد.",
        subEn:
          "Eight-way abstraction converting tensile cable forces into a balanced canopy of comfort.",
      },
      {
        id: "sh-star",
        x: 1009,
        y: 663,
        w: 148,
        h: 352,
        align: "center",
        variant: "shamsa-vertical",
        fa: "بخش مرکزی (ستاره ۸ پر)",
        en: "Central Shamsa Star",
        subFa:
          "شمسه؛ قلب تپنده سازه، جایی که هندسه مقدس ایرانی نور را پالایش کرده و در مرکز ثقل طرح پیوندی میان آسمان و زمین برقرار می‌سازد.",
        subEn:
          "The heart of the structure, where sacred Persian geometry filters daylight and unites sky and earth at the oculus.",
      },
    ],
  },

  // 3. Lemon Cafe — 80 cm Bench Detail
  [`${LEMON_CAFE_BASE}/08-detail-bench-80.webp`]: {
    width: 1600,
    height: 1131,
    blocks: [
      {
        id: "b80-front",
        x: 224,
        y: 448,
        w: 294,
        h: 48,
        code: "AIE01",
        scale: "1:10",
        variant: "cad-title",
        fa: "نمای روبه‌روی نیمکت ۸۰ سانت",
        en: "80 cm Bench Front Elevation",
        subFa: "ظرفیت ۱ تا ۲ نفر",
        subEn: "1–2 seats",
      },
      {
        id: "b80-side",
        x: 790,
        y: 448,
        w: 294,
        h: 48,
        code: "AIE02",
        scale: "1:10",
        variant: "cad-title",
        fa: "نمای جانبی نیمکت ۸۰ سانت",
        en: "80 cm Bench Side Elevation",
      },
      {
        id: "b80-top",
        x: 224,
        y: 888,
        w: 294,
        h: 48,
        code: "AIE03",
        scale: "1:10",
        variant: "cad-title",
        fa: "نمای بالای نیمکت ۸۰ سانت",
        en: "80 cm Bench Top Plan",
      },
      {
        id: "b80-iso",
        x: 790,
        y: 888,
        w: 294,
        h: 48,
        code: "AIE04",
        scale: "1:10",
        variant: "cad-title",
        fa: "نمای ایزومتریک نیمکت ۸۰ سانت",
        en: "80 cm Bench Isometric",
      },
      {
        id: "b80-persp",
        x: 1236,
        y: 659,
        w: 294,
        h: 48,
        code: "AIE05",
        scale: "NTS",
        variant: "cad-title",
        fa: "نمای پرسپکتیو نیمکت ۸۰ سانت",
        en: "80 cm Bench Perspective",
      },
      {
        id: "b80-c1",
        x: 1126,
        y: 124,
        w: 248,
        h: 22,
        variant: "callout-end",
        fa: "صفحه بتنی با هسته مصالح بنایی",
        en: "Cast Concrete Slab, Masonry Core",
      },
      {
        id: "b80-c2",
        x: 1126,
        y: 152,
        w: 248,
        h: 22,
        variant: "callout-end",
        fa: "توری مش جوشی رولی چشمه ۲ سانت",
        en: "2 cm Welded Wire Mesh Roll",
      },
      {
        id: "b80-c3",
        x: 1126,
        y: 184,
        w: 248,
        h: 22,
        variant: "callout-end",
        fa: "پروفیل ۴۰×۴۰×۱.۲ مشکی مات",
        en: "40×40×1.2 Matte Black Steel RHS",
      },
      {
        id: "b80-c4",
        x: 1244,
        y: 604,
        w: 220,
        h: 24,
        variant: "callout-end",
        fa: "آجر قزاقی پیوست ۲۰×۵×۵",
        en: "20×5×5 Qazagi Brick Inlay",
      },
    ],
  },

  // 4. Lemon Cafe — 120 cm Bench Detail
  [`${LEMON_CAFE_BASE}/09-detail-bench-120.webp`]: {
    width: 1600,
    height: 1131,
    blocks: [
      {
        id: "b120-front",
        x: 226,
        y: 416,
        w: 294,
        h: 48,
        code: "AIE01",
        scale: "1:10",
        variant: "cad-title",
        fa: "نمای روبه‌روی نیمکت ۱۲۰ سانت",
        en: "120 cm Bench Front Elevation",
        subFa: "ظرفیت ۲ تا ۳ نفر",
        subEn: "2–3 seats",
      },
      {
        id: "b120-side",
        x: 627,
        y: 416,
        w: 294,
        h: 48,
        code: "AIE02",
        scale: "1:10",
        variant: "cad-title",
        fa: "نمای جانبی نیمکت ۱۲۰ سانت",
        en: "120 cm Bench Side Elevation",
      },
      {
        id: "b120-top",
        x: 226,
        y: 908,
        w: 294,
        h: 48,
        code: "AIE03",
        scale: "1:10",
        variant: "cad-title",
        fa: "نمای بالای نیمکت ۱۲۰ سانت",
        en: "120 cm Bench Top Plan",
      },
      {
        id: "b120-iso",
        x: 626,
        y: 908,
        w: 294,
        h: 48,
        code: "AIE04",
        scale: "1:10",
        variant: "cad-title",
        fa: "نمای ایزومتریک نیمکت ۱۲۰ سانت",
        en: "120 cm Bench Isometric",
      },
      {
        id: "b120-persp",
        x: 1219,
        y: 649,
        w: 294,
        h: 48,
        code: "AIE05",
        scale: "NTS",
        variant: "cad-title",
        fa: "نمای پرسپکتیو نیمکت ۱۲۰ سانت",
        en: "120 cm Bench Perspective",
      },
      {
        id: "b120-c1",
        x: 1126,
        y: 92,
        w: 248,
        h: 22,
        variant: "callout-end",
        fa: "آجر قزاقی پیوست ۲۰×۵×۵",
        en: "20×5×5 Qazagi Brick Inlay",
      },
      {
        id: "b120-c2",
        x: 1126,
        y: 126,
        w: 248,
        h: 22,
        variant: "callout-end",
        fa: "صفحه بتنی با هسته مصالح بنایی",
        en: "Cast Concrete Slab, Masonry Core",
      },
      {
        id: "b120-c3",
        x: 1126,
        y: 160,
        w: 248,
        h: 22,
        variant: "callout-end",
        fa: "توری مش جوشی رولی چشمه ۲ سانت",
        en: "2 cm Welded Wire Mesh Roll",
      },
      {
        id: "b120-c4",
        x: 1126,
        y: 194,
        w: 248,
        h: 22,
        variant: "callout-end",
        fa: "پروفیل ۴۰×۴۰×۱.۲ مشکی مات",
        en: "40×40×1.2 Matte Black Steel RHS",
      },
    ],
  },

  // 5. Lemon Cafe — Coffee Table Detail
  [`${LEMON_CAFE_BASE}/10-detail-coffee-table.webp`]: {
    width: 1600,
    height: 1131,
    blocks: [
      {
        id: "ct-top",
        x: 167,
        y: 420,
        w: 294,
        h: 48,
        code: "AIE01",
        scale: "1:10",
        variant: "cad-title",
        fa: "نمای بالای میز پامبلی",
        en: "Coffee Table Top Plan",
        subFa: "چیدمان ۴ تا ۶ نفر",
        subEn: "4–6 guests",
      },
      {
        id: "ct-front",
        x: 668,
        y: 420,
        w: 294,
        h: 48,
        code: "AIE02",
        scale: "1:10",
        variant: "cad-title",
        fa: "نمای روبه‌روی میز پامبلی",
        en: "Coffee Table Front Elevation",
      },
      {
        id: "ct-side",
        x: 167,
        y: 856,
        w: 294,
        h: 48,
        code: "AIE03",
        scale: "1:10",
        variant: "cad-title",
        fa: "نمای جانبی میز پامبلی",
        en: "Coffee Table Side Elevation",
      },
      {
        id: "ct-iso",
        x: 668,
        y: 856,
        w: 294,
        h: 48,
        code: "AIE04",
        scale: "1:10",
        variant: "cad-title",
        fa: "نمای ایزومتریک میز پامبلی",
        en: "Coffee Table Isometric",
      },
      {
        id: "ct-persp",
        x: 1219,
        y: 649,
        w: 294,
        h: 48,
        code: "AIE05",
        scale: "NTS",
        variant: "cad-title",
        fa: "نمای پرسپکتیو میز پامبلی",
        en: "Coffee Table Perspective",
      },
      {
        id: "ct-c1",
        x: 1052,
        y: 260,
        w: 240,
        h: 22,
        variant: "callout-end",
        fa: "آجر قزاقی پیوست ۲۰×۵×۵",
        en: "20×5×5 Qazagi Brick Inlay",
      },
      {
        id: "ct-c2",
        x: 1052,
        y: 294,
        w: 240,
        h: 22,
        variant: "callout-end",
        fa: "صفحه بتنی با هسته مصالح بنایی",
        en: "Cast Concrete Slab, Masonry Core",
      },
    ],
  },

  // 6. Lemon Cafe — Furniture Cluster Plan & Iso
  [`${LEMON_CAFE_BASE}/11-detail-furniture-cluster.webp`]: {
    width: 1600,
    height: 1131,
    blocks: [
      {
        id: "fc-iso",
        x: 315,
        y: 856,
        w: 300,
        h: 48,
        code: "AIE01",
        scale: "1:10",
        variant: "cad-title",
        fa: "ایزومتریک چیدمان مبلمان",
        en: "Cluster Isometric",
        subFa: "ظرفیت ۴ تا ۶ نفر",
        subEn: "4–6 guests",
      },
      {
        id: "fc-plan",
        x: 1058,
        y: 856,
        w: 300,
        h: 48,
        code: "AIE02",
        scale: "1:10",
        variant: "cad-title",
        fa: "پلان چیدمان مبلمان",
        en: "Cluster Layout Plan",
        subFa: "ظرفیت ۴ تا ۶ نفر",
        subEn: "4–6 guests",
      },
      {
        id: "fc-l1",
        x: 966,
        y: 304,
        w: 116,
        h: 24,
        align: "end",
        variant: "badge",
        fa: "نیمکت ۱ تا ۲ نفر",
        en: "1–2 Seat Bench",
      },
      {
        id: "fc-l2",
        x: 924,
        y: 400,
        w: 116,
        h: 24,
        align: "center",
        variant: "badge",
        fa: "نیمکت ۱ تا ۲ نفر",
        en: "1–2 Seat Bench",
      },
      {
        id: "fc-l3",
        x: 1344,
        y: 362,
        w: 122,
        h: 24,
        align: "center",
        variant: "badge",
        fa: "نیمکت ۲ تا ۳ نفر",
        en: "2–3 Seat Bench",
      },
      {
        id: "fc-l4",
        x: 966,
        y: 708,
        w: 116,
        h: 24,
        align: "end",
        variant: "badge",
        fa: "نیمکت ۱ تا ۲ نفر",
        en: "1–2 Seat Bench",
      },
    ],
  },

  // 7. Lemon Cafe — Tensile Canopy Pattern Sheet
  [`${LEMON_CAFE_BASE}/12-detail-tensile-pattern.webp`]: {
    width: 1600,
    height: 1131,
    blocks: [
      {
        id: "tp-pat",
        x: 246,
        y: 590,
        w: 342,
        h: 64,
        code: "AIE01",
        scale: "1:10",
        variant: "cad-title",
        fa: "پترن ۱/۴ چادر الگوی گسترده",
        en: "1/4 Unfolded Canopy Pattern",
        subFa: "حالت قرارگیری به‌صورت قرینه است",
        subEn: "Symmetrical quadrant layout",
      },
      {
        id: "tp-persp",
        x: 802,
        y: 458,
        w: 308,
        h: 48,
        code: "AIS02",
        scale: "1:100",
        variant: "cad-title",
        fa: "پرسپکتیو بخش پوششی سازه چادری",
        en: "Tensile Canopy Perspective",
      },
      {
        id: "tp-top",
        x: 1244,
        y: 458,
        w: 308,
        h: 48,
        code: "AIS03",
        scale: "1:100",
        variant: "cad-title",
        fa: "نمای بالای بخش پوششی سازه چادری",
        en: "Tensile Canopy Top Plan",
      },
      {
        id: "tp-west",
        x: 802,
        y: 864,
        w: 308,
        h: 48,
        code: "AIS04",
        scale: "1:100",
        variant: "cad-title",
        fa: "نمای غربی بخش پوششی سازه چادری",
        en: "West Canopy Elevation",
      },
      {
        id: "tp-east",
        x: 1244,
        y: 864,
        w: 308,
        h: 48,
        code: "AIS05",
        scale: "1:100",
        variant: "cad-title",
        fa: "نمای شرقی بخش پوششی سازه چادری",
        en: "East Canopy Elevation",
      },
    ],
  },

  // 8. Norouzi — Column-to-Facade & Shutter Rail Junction Detail
  [`${NOROUZI_BASE}/det-04-column-junction.webp`]: {
    width: 1800,
    height: 1152,
    blocks: [
      {
        id: "cj-left",
        x: 12,
        y: 392,
        w: 208,
        h: 32,
        variant: "callout-end",
        fa: "پروفیل ۸۰×۴۰ شیشه",
        en: "80×40 Glazing Profile",
      },
      {
        id: "cj-r1",
        x: 1506,
        y: 122,
        w: 280,
        h: 30,
        variant: "callout",
        fa: "آجرکاری نما ۳ سانت",
        en: "3 cm Facing Brick",
      },
      {
        id: "cj-r2",
        x: 1346,
        y: 187,
        w: 430,
        h: 30,
        variant: "callout",
        fa: "ملات ماسه سیمان ۲ سانت",
        en: "2 cm Cement Mortar",
      },
      {
        id: "cj-r3",
        x: 1344,
        y: 255,
        w: 435,
        h: 30,
        variant: "callout",
        fa: "فضای خالی عبور کرکره بین دو پنجره",
        en: "Shutter Cavity Between Windows",
      },
      {
        id: "cj-r4",
        x: 1383,
        y: 326,
        w: 395,
        h: 30,
        variant: "callout",
        fa: "بلوک سفال دیواری ۱۵ سانت",
        en: "15 cm Clay Wall Block",
      },
      {
        id: "cj-r5",
        x: 1219,
        y: 421,
        w: 560,
        h: 30,
        variant: "callout",
        fa: "سنگ تراورتن سفید عباس‌آباد ۲.۵ سانت",
        en: "2.5 cm Abbasabad White Travertine",
      },
      {
        id: "cj-r6",
        x: 1533,
        y: 588,
        w: 255,
        h: 30,
        variant: "callout",
        fa: "ریل کرکره ۷۰×۴۰",
        en: "70×40 Shutter Track",
      },
      {
        id: "cj-r7",
        x: 1325,
        y: 709,
        w: 460,
        h: 30,
        variant: "callout",
        fa: "پروفیل اتصال ریل کرکره به ستون ۶۰×۴۰",
        en: "60×40 Rail-to-Column Connector",
      },
    ],
  },

  // 9. Norouzi — Cross Section
  [`${NOROUZI_BASE}/section-02-cross.webp`]: {
    width: 1800,
    height: 760,
    blocks: [
      {
        id: "sec-dir",
        x: 128,
        y: 146,
        w: 118,
        h: 32,
        align: "center",
        variant: "badge",
        fa: "ضلع مجاور",
        en: "Adjacent Lot",
      },
    ],
  },

  // 10. Norouzi — Ground Floor Plan (±0.00)
  [`${NOROUZI_BASE}/plan-02-ground.webp`]: {
    width: 1678,
    height: 1223,
    blocks: [
      { id: "g-d11", x: 129, y: 158, w: 62, h: 62, code: "D-11", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d10", x: 170, y: 608, w: 62, h: 62, code: "D-10", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d09", x: 166, y: 800, w: 62, h: 62, code: "D-09", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d08", x: 488, y: 998, w: 62, h: 62, code: "D-08", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d07", x: 700, y: 998, w: 62, h: 62, code: "D-07", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d19", x: 912, y: 1002, w: 62, h: 62, code: "D-19", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d06", x: 1086, y: 998, w: 62, h: 62, code: "D-06", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d05", x: 1292, y: 998, w: 62, h: 62, code: "D-05", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d04", x: 1446, y: 754, w: 62, h: 62, code: "D-04", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d03", x: 1448, y: 438, w: 62, h: 62, code: "D-03", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d02", x: 1449, y: 268, w: 62, h: 62, code: "D-02", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d01", x: 1449, y: 90, w: 62, h: 62, code: "D-01", variant: "plan-circle", fa: "بازشو", en: "Bay" },
    ],
  },

  // 11. Norouzi — Mezzanine Floor Plan (+2.50)
  [`${NOROUZI_BASE}/plan-03-mezzanine.webp`]: {
    width: 1675,
    height: 1223,
    blocks: [
      { id: "m-d09", x: 150, y: 801, w: 62, h: 62, code: "D-09", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "m-d08", x: 493, y: 993, w: 66, h: 66, code: "D-08", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "m-d07", x: 721, y: 993, w: 66, h: 66, code: "D-07", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "m-d14", x: 1304, y: 993, w: 66, h: 66, code: "D-14", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "m-d04", x: 1466, y: 786, w: 66, h: 66, code: "D-04", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "m-d12", x: 1473, y: 436, w: 66, h: 66, code: "D-12", variant: "plan-circle", fa: "بازشو", en: "Bay" },

      // Top AC split units (covering faint original Persian inside CAD rectangles)
      { id: "m-ac1", x: 430, y: 179, w: 118, h: 30, variant: "plan-pill", fa: "اسپلیت ۲۴۰۰۰", en: "24k Split AC" },
      { id: "m-ac2", x: 794, y: 148, w: 118, h: 30, variant: "plan-pill", fa: "اسپلیت ۳۶۰۰۰", en: "36k Split AC" },
      { id: "m-ac3", x: 1126, y: 129, w: 118, h: 30, variant: "plan-pill", fa: "اسپلیت ۳۶۰۰۰", en: "36k Split AC" },

      // Small duct registers (covering faint original Persian text beside dimensions)
      { id: "m-v1", x: 700, y: 215, w: 80, h: 24, variant: "plan-tag", fa: "دریچه ۲۲×۷۰", en: "22×70 Vent" },
      { id: "m-v2", x: 925, y: 196, w: 80, h: 24, variant: "plan-tag", fa: "دریچه ۲۰×۶۰", en: "20×60 Vent" },
      { id: "m-v3", x: 1160, y: 181, w: 80, h: 24, variant: "plan-tag", fa: "دریچه ۲۲×۷۰", en: "22×70 Vent" },
      { id: "m-vb1", x: 780, y: 891, w: 84, h: 24, variant: "plan-tag", fa: "دریچه ۳۲×۱۰۰", en: "32×100 Vent" },
      { id: "m-vb2", x: 1048, y: 892, w: 84, h: 24, variant: "plan-tag", fa: "دریچه ۳۲×۱۰۰", en: "32×100 Vent" },
    ],
  },

  // ── Auto Cheraghian Car Showroom (10 sheets with replaced Persian text) ──
  // 1. A.05 — West Elevation (E-01)
  [`${CHERAGHIAN_BASE}/elev-01-west.webp`]: {
    width: 1600,
    height: 986,
    blocks: [
      {
        id: "ch-e1-title",
        x: 340,
        y: 906,
        w: 920,
        h: 64,
        code: "E-01",
        scale: "1:50",
        variant: "cad-title",
        fa: "نمای غربی — نمایشگاه اتومبیل چراغیان",
        en: "West Elevation — Auto Cheraghian Showroom",
        subFa: "تراز نمایشگاهی، پنل‌های پانچ ۸۶×۸۶ و ریب‌های افقی",
        subEn: "Storefront glazing, 86×86 cm punched panels & horizontal ribs",
      },
      {
        id: "ch-e1-bay1",
        x: 660,
        y: 822,
        w: 192,
        h: 26,
        variant: "plan-pill",
        fa: "ابعاد داخل به داخل ریل کرکره (۵۵۲)",
        en: "Inside-to-inside shutter track (552 cm)",
      },
      {
        id: "ch-e1-bay2",
        x: 1152,
        y: 822,
        w: 192,
        h: 26,
        variant: "plan-pill",
        fa: "ابعاد داخل به داخل ریل کرکره (۶۰۸)",
        en: "Inside-to-inside shutter track (608 cm)",
      },
    ],
  },

  // 2. A.06 — Northwest & North Elevations (E-02 & E-04)
  [`${CHERAGHIAN_BASE}/elev-02-north-nw.webp`]: {
    width: 1600,
    height: 971,
    blocks: [
      {
        id: "ch-e2-title",
        x: 64,
        y: 904,
        w: 500,
        h: 58,
        code: "E-02",
        scale: "1:50",
        variant: "cad-title",
        fa: "نمای شمال غربی",
        en: "Northwest Elevation",
      },
      {
        id: "ch-e4-title",
        x: 690,
        y: 904,
        w: 760,
        h: 58,
        code: "E-04",
        scale: "1:50",
        variant: "cad-title",
        fa: "نمای شمالی — پنل‌های پانچ و ریب‌ها",
        en: "North Elevation — Punched Panels & Ribs",
      },
      {
        id: "ch-e2-bay",
        x: 204,
        y: 814,
        w: 206,
        h: 26,
        variant: "plan-pill",
        fa: "محدوده داخل به داخل ریل کرکره (۳۳۱)",
        en: "Shutter track clear width (331 cm)",
      },
      {
        id: "ch-e4-bay",
        x: 848,
        y: 808,
        w: 210,
        h: 26,
        variant: "plan-pill",
        fa: "محدوده داخل به داخل ریل کرکره (۳۵۲)",
        en: "Shutter track clear width (352 cm)",
      },
      {
        id: "ch-e4-d07",
        x: 988,
        y: 390,
        w: 94,
        h: 48,
        code: "D-07",
        variant: "badge",
        align: "center",
        fa: "D-07 · جزئیات نماسازی",
        en: "D-07 · Cladding",
      },
    ],
  },

  // 3. S.01 & D-01 — Building Section (1:30) + Rail Gap Detail (1:7)
  [`${CHERAGHIAN_BASE}/section-01-building.webp`]: {
    width: 1600,
    height: 1124,
    blocks: [
      {
        id: "ch-d1-title",
        x: 80,
        y: 742,
        w: 700,
        h: 48,
        code: "D-01",
        scale: "1:7",
        variant: "cad-title",
        fa: "جزئیات فاصله ریل کرکره",
        en: "Roller-Shutter Rail Gap Detail",
      },
      {
        id: "ch-d1-col",
        x: 492,
        y: 237,
        w: 128,
        h: 24,
        variant: "badge",
        align: "center",
        fa: "محدوده ستون فلزی",
        en: "Steel column zone",
      },
      {
        id: "ch-d1-c1",
        x: 64,
        y: 274,
        w: 232,
        h: 28,
        variant: "callout-end",
        fa: "نمای سنگ مشکی کنار پنجره",
        en: "Black stone window jamb",
      },
      {
        id: "ch-d1-c2",
        x: 116,
        y: 336,
        w: 186,
        h: 26,
        variant: "callout-end",
        fa: "نمای بیرونی ستون",
        en: "Exterior column face",
      },
      {
        id: "ch-d1-c3",
        x: 148,
        y: 400,
        w: 146,
        h: 24,
        variant: "callout-end",
        fa: "ریل کرکره",
        en: "Shutter rail",
      },
      {
        id: "ch-d1-c4",
        x: 92,
        y: 432,
        w: 222,
        h: 52,
        variant: "callout-end",
        fa: "پایان نازک‌کاری بتن اکسپوز",
        en: "Exposed concrete finish line",
      },
      {
        id: "ch-d1-c5",
        x: 78,
        y: 492,
        w: 196,
        h: 26,
        variant: "callout-end",
        fa: "فریم ۶۰×۲۰ تمام‌شده پنجره",
        en: "Finished 60×20 window frame",
      },
      {
        id: "ch-d1-c6",
        x: 84,
        y: 542,
        w: 202,
        h: 26,
        variant: "callout-end",
        fa: "سنگ مشکی ۴ سانتی پله",
        en: "4 cm black stone threshold",
      },
      {
        id: "ch-d1-c7",
        x: 110,
        y: 616,
        w: 196,
        h: 26,
        variant: "callout-end",
        fa: "سنگ زیر پله طوسی",
        en: "Grey stone riser",
      },
      {
        id: "ch-d1-street",
        x: 76,
        y: 694,
        w: 174,
        h: 34,
        variant: "badge",
        align: "center",
        fa: "محدوده خیابان",
        en: "Street Side",
      },
      {
        id: "ch-d1-inside",
        x: 632,
        y: 548,
        w: 168,
        h: 34,
        variant: "badge",
        align: "center",
        fa: "محدوده داخلی",
        en: "Interior Side",
      },
      // Right S-01 Building Section
      {
        id: "ch-s1-title",
        x: 1018,
        y: 1062,
        w: 520,
        h: 52,
        code: "S-01",
        scale: "1:30",
        variant: "cad-title",
        fa: "برش ساختمان",
        en: "Building Section",
      },
      {
        id: "ch-s1-subframe",
        x: 1044,
        y: 426,
        w: 184,
        h: 28,
        variant: "plan-tag",
        fa: "محدوده فریم زیرکار پنجره",
        en: "Window sub-frame zone",
      },
      {
        id: "ch-s1-d2",
        x: 1332,
        y: 552,
        w: 120,
        h: 52,
        variant: "plan-pill",
        fa: "D-02 · ارتفاع موتور",
        en: "D-02 · Motor Height",
      },
      {
        id: "ch-s1-frame",
        x: 1086,
        y: 772,
        w: 146,
        h: 26,
        variant: "plan-tag",
        fa: "فریم اصلی پنجره",
        en: "Main window frame",
      },
      {
        id: "ch-s1-rail",
        x: 1126,
        y: 830,
        w: 110,
        h: 24,
        variant: "plan-tag",
        fa: "ریل کرکره",
        en: "Shutter rail",
      },
      {
        id: "ch-s1-step",
        x: 1054,
        y: 906,
        w: 168,
        h: 26,
        variant: "plan-tag",
        fa: "سنگ مشکی ۴ سانت پله",
        en: "4 cm black stone step",
      },
      {
        id: "ch-s1-d1",
        x: 1332,
        y: 800,
        w: 120,
        h: 52,
        variant: "plan-pill",
        fa: "D-01 · فاصله ریل",
        en: "D-01 · Rail Gap",
      },
    ],
  },

  // 4. D-02 — Shutter Motor Height Detail (1:7)
  [`${CHERAGHIAN_BASE}/det-01-motor-height.webp`]: {
    width: 1200,
    height: 1108,
    blocks: [
      {
        id: "ch-d2-title",
        x: 80,
        y: 1036,
        w: 1040,
        h: 58,
        code: "D-02",
        scale: "1:7",
        variant: "cad-title",
        fa: "جزئیات ارتفاع موتور کرکره",
        en: "Roller-Shutter Motor Height Detail",
      },
      {
        id: "ch-d2-c1",
        x: 120,
        y: 528,
        w: 226,
        h: 32,
        variant: "callout-end",
        fa: "پنل پانچ فلزی",
        en: "Punched metal panel",
      },
      {
        id: "ch-d2-c2",
        x: 80,
        y: 586,
        w: 266,
        h: 32,
        variant: "callout-end",
        fa: "بتن اکسپوز ۴ سانت دودی",
        en: "4 cm smoked exposed concrete",
      },
      {
        id: "ch-d2-c3",
        x: 120,
        y: 642,
        w: 226,
        h: 32,
        variant: "callout-end",
        fa: "ملات ماسه‌سیمان",
        en: "Sand-cement mortar",
      },
      {
        id: "ch-d2-c4",
        x: 120,
        y: 692,
        w: 226,
        h: 32,
        variant: "callout-end",
        fa: "ریل ۴ سانتی کرکره",
        en: "4 cm shutter rail",
      },
      {
        id: "ch-d2-c5",
        x: 140,
        y: 736,
        w: 206,
        h: 30,
        variant: "callout-end",
        fa: "بلوک سفالی",
        en: "Hollow clay block",
      },
      {
        id: "ch-d2-c6",
        x: 120,
        y: 786,
        w: 226,
        h: 30,
        variant: "callout-end",
        fa: "فریم بالای پنجره",
        en: "Window header frame",
      },
      {
        id: "ch-d2-col",
        x: 682,
        y: 958,
        w: 146,
        h: 26,
        variant: "badge",
        align: "center",
        fa: "محدوده ستون فلزی",
        en: "Steel column zone",
      },
    ],
  },

  // 5. D-07 / A.09 — Facade Cladding & Punched Mesh Detail (1:20)
  [`${CHERAGHIAN_BASE}/det-02-facade-cladding.webp`]: {
    width: 1200,
    height: 1290,
    blocks: [
      {
        id: "ch-d7-title",
        x: 80,
        y: 1204,
        w: 1040,
        h: 64,
        code: "D-07",
        scale: "1:20",
        variant: "cad-title",
        fa: "جزئیات نماسازی — پنل پانچ و ریب‌های فولادی",
        en: "Facade Cladding Detail — Punched Panels & Steel Ribs",
      },
      {
        id: "ch-d7-c1",
        x: 968,
        y: 364,
        w: 200,
        h: 32,
        variant: "callout",
        fa: "قوطی فلزی ۴۰×۱۰۰ میلی‌متر",
        en: "40×100 mm steel RHS tube",
      },
      {
        id: "ch-d7-c2",
        x: 974,
        y: 786,
        w: 206,
        h: 32,
        variant: "callout",
        fa: "نمای بتن اکسپوز دودی",
        en: "Smoked exposed concrete cladding",
      },
      {
        id: "ch-d7-c3",
        x: 24,
        y: 964,
        w: 176,
        h: 32,
        variant: "callout-end",
        fa: "مشبک پانچ فلزی",
        en: "CNC punched steel mesh",
      },
    ],
  },

  // 6. A.10 / IES-03 — 3D Microcement Steel Sub-Framing Chassis
  [`${CHERAGHIAN_BASE}/det-03-steel-chassis.webp`]: {
    width: 1600,
    height: 980,
    blocks: [
      {
        id: "ch-ies-left",
        x: 190,
        y: 886,
        w: 760,
        h: 62,
        code: "A.10",
        scale: "1:70",
        variant: "cad-title",
        fa: "اسکلت شاسی زیرکار نماسازی میکروسمنت",
        en: "3D Steel Sub-Framing Chassis for Microcement Facade",
      },
      {
        id: "ch-ies-right",
        x: 1122,
        y: 782,
        w: 468,
        h: 58,
        code: "IES-03",
        scale: "1:1",
        variant: "cad-title",
        fa: "جدول تقریبی پروفیل اسکلت نماسازی",
        en: "Steel Subframe Profile Schedule",
      },
      {
        id: "ch-ies-note",
        x: 1134,
        y: 718,
        w: 458,
        h: 44,
        variant: "badge",
        align: "center",
        fa: "جمع کل تقریبی: ۴۰۰ متر پروفیل (۶۷ شاخه ۶ متری) · تأیید مهندس سازه الزامی است",
        en: "Approx. total: 400 m steel profiles (~67 × 6 m bars) · Subject to structural engineer approval",
      },
      {
        id: "ch-ies-h1",
        x: 1142,
        y: 48,
        w: 222,
        h: 44,
        variant: "plan-pill",
        fa: "شناسه  |  طول مورب/افقی  |  عمودی",
        en: "ID  |  Diag / Horiz (m)  |  Vert (m)",
      },
      {
        id: "ch-ies-h2",
        x: 1372,
        y: 48,
        w: 222,
        h: 44,
        variant: "plan-pill",
        fa: "شناسه  |  طول مورب/افقی  |  عمودی",
        en: "ID  |  Diag / Horiz (m)  |  Vert (m)",
      },
    ],
  },

  // 7. CNC Laser-Cut Punched Panel (86 × 86 cm)
  [`${CHERAGHIAN_BASE}/det-04-punch-panel.webp`]: {
    width: 1100,
    height: 1044,
    blocks: [
      {
        id: "ch-punch-top",
        x: 422,
        y: 12,
        w: 156,
        h: 36,
        variant: "badge",
        align: "center",
        fa: "۸۶ سانتی‌متر",
        en: "86 cm",
      },
      {
        id: "ch-punch-right",
        x: 966,
        y: 498,
        w: 116,
        h: 36,
        rotate: 90,
        variant: "badge",
        align: "center",
        fa: "۸۶ سانتی‌متر",
        en: "86 cm",
      },
    ],
  },

  // 8. A-01 — East Interior Wall Linear Lighting
  [`${CHERAGHIAN_BASE}/int-01-east-wall-lighting.webp`]: {
    width: 1600,
    height: 655,
    blocks: [
      {
        id: "ch-ew-note",
        x: 160,
        y: 339,
        w: 186,
        h: 26,
        variant: "plan-pill",
        fa: "لاینر خطی توکار 1209 سه لاین",
        en: "Recessed 3-line LED channel (1209)",
      },
    ],
  },

  // 9. A-01 — Showroom Ceiling LED Lighting Plan
  [`${CHERAGHIAN_BASE}/int-02-ceiling-lighting.webp`]: {
    width: 1500,
    height: 1012,
    blocks: [
      {
        id: "ch-cl-tile",
        x: 184,
        y: 504,
        w: 104,
        h: 28,
        variant: "plan-pill",
        fa: "تایل ۶۰×۶۰",
        en: "60×60 LED Tile",
      },
      {
        id: "ch-cl-liner",
        x: 146,
        y: 566,
        w: 150,
        h: 26,
        variant: "plan-pill",
        fa: "لاینر خطی توکار 1212",
        en: "Recessed LED 1212",
      },
    ],
  },

  // 10. A-01 — Terrace / Courtyard Gazebo Placement Plan
  [`${CHERAGHIAN_BASE}/plan-03-gazebo-deck.webp`]: {
    width: 1200,
    height: 1453,
    blocks: [
      {
        id: "ch-gz-deck",
        x: 470,
        y: 678,
        w: 260,
        h: 50,
        variant: "plan-pill",
        fa: "کف چوبی ۳۲ مترمربع",
        en: "32 m² Wood Deck",
      },
    ],
  },
};

export function hasBilingualOverlay(url: string): boolean {
  return Boolean(BILINGUAL_OVERLAYS[url]);
}

export function getBilingualOverlayAspect(url: string): {
  width: number;
  height: number;
} | null {
  const cfg = BILINGUAL_OVERLAYS[url];
  return cfg ? { width: cfg.width, height: cfg.height } : null;
}

function renderBlock(block: TextBlockSpec, fa: boolean, w: number, h: number) {
  const style: React.CSSProperties = {
    left: `${(block.x / w) * 100}%`,
    top: `${(block.y / h) * 100}%`,
    width: `${(block.w / w) * 100}%`,
    height: `${(block.h / h) * 100}%`,
    ...(block.rotate ? { transform: `rotate(${block.rotate}deg)`, transformOrigin: "center" } : {}),
  };

  if (block.variant === "watercolor-title") {
    return (
      <div
        key={block.id}
        className="absolute flex flex-col items-center justify-center bg-[#f7f4ee] px-[1.2cqw] text-center"
        style={style}
      >
        <p
          className="font-semibold leading-[1.3] text-[#1f2224]"
          style={{ fontSize: fa ? "1.65cqw" : "1.42cqw" }}
        >
          {fa ? block.fa : block.en}
        </p>
        <p
          className="mt-[0.45cqw] font-normal leading-[1.3] text-[#5c5a55]"
          style={{ fontSize: fa ? "1.02cqw" : "0.9cqw" }}
        >
          {fa ? block.subFa : block.subEn}
        </p>
      </div>
    );
  }

  if (block.variant === "watercolor-studio") {
    return (
      <div
        key={block.id}
        className="absolute flex flex-col items-center justify-center bg-[#f7f4ee] px-[0.4cqw] text-center"
        style={style}
      >
        <p
          className="font-medium leading-[1.25] text-[#6d6a64]"
          style={{ fontSize: fa ? "0.86cqw" : "0.78cqw" }}
        >
          {fa ? block.fa : block.en}
        </p>
        <p
          className="font-semibold leading-[1.2] text-[#a04136] mt-[0.15cqw]"
          style={{ fontSize: fa ? "1.28cqw" : "0.95cqw" }}
        >
          {fa ? block.subFa : block.subEn}
        </p>
      </div>
    );
  }

  if (block.variant === "watercolor-footer") {
    return (
      <div
        key={block.id}
        dir="ltr"
        className="absolute flex items-center justify-center bg-[#dcdcdf] px-[0.4cqw] text-center"
        style={style}
      >
        <span
          className="font-medium leading-none tracking-[0.01em] text-[#554742] whitespace-nowrap"
          style={{ fontSize: "0.49cqw" }}
        >
          {fa ? block.fa : block.en}
        </span>
      </div>
    );
  }

  if (block.variant === "shamsa-narrative") {
    return (
      <div
        key={block.id}
        className="absolute flex flex-col justify-center overflow-hidden bg-[#e2e2e0] px-[1.4cqw] py-[0.8cqw] text-start"
        style={style}
      >
        <p
          className="font-semibold leading-[1.25] text-[#9b3f36]"
          style={{ fontSize: "1.48cqw" }}
        >
          {fa ? block.fa : block.en}
        </p>
        <p
          className="leading-[1.42] text-[#242628] mt-[0.45cqw]"
          style={{ fontSize: "0.78cqw" }}
        >
          {fa ? block.subFa : block.subEn}
        </p>
      </div>
    );
  }

  if (block.variant === "shamsa-vertical") {
    return (
      <div
        key={block.id}
        className="absolute flex flex-col justify-center overflow-hidden bg-[#e2e2e0] px-[0.7cqw] py-[0.7cqw] text-center"
        style={style}
      >
        <p
          className="font-semibold leading-[1.3] text-[#9b3f36]"
          style={{ fontSize: "0.9cqw" }}
        >
          {fa ? block.fa : block.en}
        </p>
        <p
          className="leading-[1.42] text-[#242628] mt-[0.45cqw]"
          style={{ fontSize: "0.72cqw" }}
        >
          {fa ? block.subFa : block.subEn}
        </p>
      </div>
    );
  }

  if (block.variant === "shamsa-note") {
    return (
      <div
        key={block.id}
        className="absolute flex flex-col justify-center overflow-hidden bg-[#e2e2e0] px-[0.95cqw] py-[0.45cqw] text-start"
        style={style}
      >
        <p
          className="font-semibold leading-[1.28] text-[#9b3f36]"
          style={{ fontSize: "0.86cqw" }}
        >
          {fa ? block.fa : block.en}
        </p>
        <p
          className="leading-[1.36] text-[#242628] mt-[0.22cqw]"
          style={{ fontSize: "0.7cqw" }}
        >
          {fa ? block.subFa : block.subEn}
        </p>
      </div>
    );
  }

  if (block.variant === "cad-title") {
    return (
      <div
        key={block.id}
        className="absolute flex items-center gap-[0.65cqw] bg-white px-[0.3cqw]"
        style={style}
      >
        <div
          dir="ltr"
          className="flex shrink-0 flex-col items-center justify-center border border-[#222426] bg-white px-[0.45cqw] py-[0.18cqw] font-mono leading-none text-[#18191b]"
          style={{ minWidth: "3.1cqw" }}
        >
          <span className="font-semibold" style={{ fontSize: "0.68cqw" }}>
            {block.code}
          </span>
          {block.scale && (
            <span
              className="mt-[0.18cqw] border-t border-[#222426]/40 pt-[0.16cqw] text-[#555]"
              style={{ fontSize: "0.52cqw" }}
            >
              {block.scale}
            </span>
          )}
        </div>
        <div className="flex min-w-0 flex-col justify-center border-t border-[#222426]/70 pt-[0.22cqw] text-start flex-1">
          <span
            className="font-semibold leading-[1.2] text-[#18191b] whitespace-nowrap"
            style={{ fontSize: fa ? "0.78cqw" : "0.72cqw" }}
          >
            {fa ? block.fa : block.en}
          </span>
          {(block.subFa || block.subEn) && (
            <span
              className="mt-[0.12cqw] leading-[1.15] text-[#666]"
              style={{ fontSize: fa ? "0.6cqw" : "0.56cqw" }}
            >
              {fa ? block.subFa : block.subEn}
            </span>
          )}
        </div>
      </div>
    );
  }

  if (block.variant === "callout" || block.variant === "callout-end") {
    const isEnd = block.variant === "callout-end";
    return (
      <div
        key={block.id}
        className={`absolute flex items-center bg-white px-[0.25cqw] ${
          isEnd ? "justify-end text-right" : "justify-start text-left"
        }`}
        style={style}
      >
        <span
          className="font-medium leading-[1.15] text-[#2a2b2d] whitespace-nowrap"
          style={{ fontSize: fa ? "0.78cqw" : "0.72cqw" }}
        >
          {fa ? block.fa : block.en}
        </span>
      </div>
    );
  }

  if (block.variant === "badge") {
    return (
      <div
        key={block.id}
        className={`absolute flex items-center bg-white px-[0.2cqw] ${
          block.align === "end"
            ? "justify-end text-right"
            : block.align === "start"
              ? "justify-start text-left"
              : "justify-center text-center"
        }`}
        style={style}
      >
        <span
          className="font-medium leading-[1.1] text-[#3a3632] whitespace-nowrap"
          style={{ fontSize: fa ? "0.7cqw" : "0.64cqw" }}
        >
          {fa ? block.fa : block.en}
        </span>
      </div>
    );
  }

  if (block.variant === "plan-circle") {
    return (
      <div
        key={block.id}
        className="absolute flex flex-col items-center justify-center rounded-full border border-[#b7855f] bg-white text-center shadow-[0_0_0_1.5px_white]"
        style={style}
      >
        <span
          dir="ltr"
          className="font-mono font-semibold leading-none text-[#1e1f21]"
          style={{ fontSize: "0.7cqw" }}
        >
          {block.code}
        </span>
        <span className="my-[0.14cqw] h-px w-[68%] bg-[#b7855f]/55" />
        <span
          className="font-medium leading-none text-[#5d5044]"
          style={{ fontSize: fa ? "0.5cqw" : "0.48cqw" }}
        >
          {fa ? block.fa : block.en}
        </span>
      </div>
    );
  }

  if (block.variant === "plan-pill") {
    return (
      <div
        key={block.id}
        className="absolute flex items-center justify-center border border-[#b76450]/80 bg-white px-[0.3cqw] text-center"
        style={style}
      >
        <span
          className="font-medium leading-none text-[#7b3727] whitespace-nowrap"
          style={{ fontSize: fa ? "0.58cqw" : "0.54cqw" }}
        >
          {fa ? block.fa : block.en}
        </span>
      </div>
    );
  }

  // plan-tag
  return (
    <div
      key={block.id}
      className="absolute flex items-center justify-center border border-[#c88c66]/80 bg-white px-[0.2cqw] text-center"
      style={style}
    >
      <span
        className="font-medium leading-none text-[#7a4b2c] whitespace-nowrap"
        style={{ fontSize: fa ? "0.46cqw" : "0.44cqw" }}
      >
        {fa ? block.fa : block.en}
      </span>
    </div>
  );
}

export function BilingualDrawingBoard({
  url,
  alt,
  fa,
  loading = "eager",
  fitToContainer = false,
  className = "",
}: {
  url: string;
  alt: string;
  fa: boolean;
  loading?: "eager" | "lazy";
  fitToContainer?: boolean;
  className?: string;
}) {
  const cfg = BILINGUAL_OVERLAYS[url];

  if (!cfg) {
    return (
      <img
        src={url}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        className={`block h-full w-full object-contain ${className}`}
      />
    );
  }

  return (
    <div
      dir={fa ? "rtl" : "ltr"}
      className={`relative bg-white select-none ${className}`}
      style={{
        aspectRatio: `${cfg.width} / ${cfg.height}`,
        width: fitToContainer
          ? `min(100%, calc(100cqh * ${cfg.width} / ${cfg.height}))`
          : "100%",
        maxWidth: "100%",
        maxHeight: "100%",
        containerType: "inline-size",
      }}
    >
      <img
        src={url}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        className="block h-full w-full object-contain pointer-events-none"
      />
      {cfg.blocks.map((block) => renderBlock(block, fa, cfg.width, cfg.height))}
    </div>
  );
}
