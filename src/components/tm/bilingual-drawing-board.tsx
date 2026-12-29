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
  variant:
    | "watercolor-title"
    | "watercolor-studio"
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
      { id: "g-d11", x: 132, y: 161, w: 56, h: 56, code: "D-11", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d10", x: 173, y: 611, w: 56, h: 56, code: "D-10", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d09", x: 169, y: 803, w: 56, h: 56, code: "D-09", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d08", x: 491, y: 1001, w: 56, h: 56, code: "D-08", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d07", x: 703, y: 1001, w: 56, h: 56, code: "D-07", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d19", x: 915, y: 1005, w: 56, h: 56, code: "D-19", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d06", x: 1089, y: 1001, w: 56, h: 56, code: "D-06", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d05", x: 1295, y: 1001, w: 56, h: 56, code: "D-05", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d04", x: 1449, y: 757, w: 56, h: 56, code: "D-04", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d03", x: 1451, y: 441, w: 56, h: 56, code: "D-03", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d02", x: 1452, y: 271, w: 56, h: 56, code: "D-02", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "g-d01", x: 1452, y: 93, w: 56, h: 56, code: "D-01", variant: "plan-circle", fa: "بازشو", en: "Bay" },
    ],
  },

  // 11. Norouzi — Mezzanine Floor Plan (+2.50)
  [`${NOROUZI_BASE}/plan-03-mezzanine.webp`]: {
    width: 1675,
    height: 1223,
    blocks: [
      { id: "m-d09", x: 152, y: 803, w: 58, h: 58, code: "D-09", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "m-d08", x: 491, y: 990, w: 58, h: 58, code: "D-08", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "m-d07", x: 719, y: 991, w: 58, h: 58, code: "D-07", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "m-d14", x: 1301, y: 990, w: 58, h: 58, code: "D-14", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "m-d04", x: 1465, y: 789, w: 58, h: 58, code: "D-04", variant: "plan-circle", fa: "بازشو", en: "Bay" },
      { id: "m-d12", x: 1473, y: 439, w: 58, h: 58, code: "D-12", variant: "plan-circle", fa: "بازشو", en: "Bay" },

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
        className={`absolute flex items-center bg-white/90 px-[0.25cqw] ${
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
        className={`absolute flex items-center bg-white/92 px-[0.2cqw] ${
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
        className="absolute flex flex-col items-center justify-center rounded-full border border-[#b7855f] bg-white text-center shadow-[0_0_0_1px_white]"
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
        className="absolute flex items-center justify-center border border-[#b76450]/75 bg-white/96 px-[0.3cqw] text-center"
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
      className="absolute flex items-center justify-center border border-[#c88c66]/70 bg-white/96 px-[0.2cqw] text-center"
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
