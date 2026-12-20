/**
 * Domain definitions and workflow rules for NEELEH PRODUCTION SUPPORT (Phase 1).
 * Pure TypeScript module — safe for server routes, RSC pages, client UI, and unit tests.
 */

export const PRODUCTION_SERVICE_CATEGORIES = [
  "PROJECT_RECOVERY",
  "BIM_CAD_DOCS",
  "PRODUCTION_OVERFLOW",
  "MONTHLY_SUPPORT",
] as const;

export type ProductionServiceCategory =
  (typeof PRODUCTION_SERVICE_CATEGORIES)[number];

export const PRODUCTION_PROJECT_STATUSES = [
  "PLANNING",
  "IN_PROGRESS",
  "DELAYED",
  "UNFINISHED_HANDOFF",
  "TENDER",
  "ON_HOLD",
] as const;

export type ProductionProjectStatus =
  (typeof PRODUCTION_PROJECT_STATUSES)[number];

export const PRODUCTION_CONTACT_METHODS = [
  "EMAIL",
  "PHONE",
  "VIDEO_CALL",
  "MESSENGER",
] as const;

export type ProductionContactMethod =
  (typeof PRODUCTION_CONTACT_METHODS)[number];

export const PRODUCTION_WORKFLOW_STATUSES = [
  "NEW",
  "AWAITING_INFORMATION",
  "TECHNICAL_REVIEW",
  "COMPLIANCE_REVIEW",
  "PROPOSAL_SENT",
  "APPROVED",
  "IN_PRODUCTION",
  "QUALITY_CONTROL",
  "DELIVERED",
  "CLOSED",
  "DECLINED",
] as const;

export type ProductionWorkflowStatus =
  (typeof PRODUCTION_WORKFLOW_STATUSES)[number];

export const PRODUCTION_LEAD_STATUSES = [
  "NEW",
  "QUALIFIED",
  "IN_PROGRESS",
  "CONVERTED",
  "ARCHIVED",
] as const;

export type ProductionLeadStatus = (typeof PRODUCTION_LEAD_STATUSES)[number];

export const PRODUCTION_PROPOSAL_STATUSES = [
  "DRAFT",
  "INTERNAL_REVIEW",
  "SENT",
  "ACCEPTED",
  "REJECTED",
  "EXPIRED",
] as const;

export type ProductionProposalStatus =
  (typeof PRODUCTION_PROPOSAL_STATUSES)[number];

export const PRODUCTION_CURRENCIES = ["USD", "EUR", "GBP", "IRR"] as const;
export type ProductionCurrency = (typeof PRODUCTION_CURRENCIES)[number];

export const PRODUCTION_BUDGET_RANGES = [
  "UNDER_1500",
  "1500_5000",
  "5000_15000",
  "15000_PLUS",
  "TO_BE_SCOPED",
] as const;

export type ProductionBudgetRange = (typeof PRODUCTION_BUDGET_RANGES)[number];

export const BUDGET_RANGE_LABELS: Record<
  ProductionBudgetRange,
  { en: string; fa: string }
> = {
  UNDER_1500: { en: "Under $1,500 USD (small recovery / quick package)", fa: "کمتر از ۱,۵۰۰ دلار (بسته کوچک / رفع تأخیر محدود)" },
  "1500_5000": { en: "$1,500 – $5,000 USD", fa: "۱,۵۰۰ تا ۵,۰۰۰ دلار" },
  "5000_15000": { en: "$5,000 – $15,000 USD", fa: "۵,۰۰۰ تا ۱۵,۰۰۰ دلار" },
  "15000_PLUS": { en: "$15,000+ USD (multi-phase / recurring)", fa: "بیش از ۱۵,۰۰۰ دلار (چندفازی / مستمر)" },
  TO_BE_SCOPED: { en: "Not sure yet — scope first", fa: "نامشخص — پس از ارزیابی فنی مشخص شود" },
};

export const COMMON_TIMEZONES = [
  "UTC+00:00 (London / Dublin / Lisbon)",
  "UTC+01:00 (CET — Berlin / Paris / Amsterdam / Madrid)",
  "UTC+02:00 (EET — Athens / Helsinki / Cairo)",
  "UTC+03:00 (Istanbul / Riyadh / Doha / Kuwait)",
  "UTC+03:30 (Tehran — IRST)",
  "UTC+04:00 (Dubai / Abu Dhabi / Muscat)",
  "UTC+05:30 (India — IST)",
  "UTC+08:00 (Singapore / Kuala Lumpur)",
  "UTC+09:00 (Tokyo / Seoul)",
  "UTC+10:00 (Sydney / Melbourne)",
  "UTC-05:00 (EST — New York / Toronto)",
  "UTC-06:00 (CST — Chicago)",
  "UTC-08:00 (PST — Los Angeles / Vancouver)",
  "Flexible / Async communication",
] as const;

export const PRODUCTION_ACTIVITY_KINDS = [
  "CREATED",
  "NOTE",
  "STATUS_CHANGE",
  "ASSIGNMENT_CHANGE",
  "PROPOSAL_CREATED",
  "PROPOSAL_UPDATED",
  "PROPOSAL_DELETED",
  "LEAD_UPDATED",
] as const;

export type ProductionActivityKind =
  (typeof PRODUCTION_ACTIVITY_KINDS)[number];

/**
 * Allowed workflow transitions enforced server-side.
 * Keeps progression structured while allowing human triage back to review or decline/close.
 */
export const PRODUCTION_ALLOWED_TRANSITIONS: Record<
  ProductionWorkflowStatus,
  readonly ProductionWorkflowStatus[]
> = {
  NEW: [
    "AWAITING_INFORMATION",
    "TECHNICAL_REVIEW",
    "COMPLIANCE_REVIEW",
    "DECLINED",
  ],
  AWAITING_INFORMATION: [
    "TECHNICAL_REVIEW",
    "COMPLIANCE_REVIEW",
    "DECLINED",
    "CLOSED",
  ],
  TECHNICAL_REVIEW: [
    "AWAITING_INFORMATION",
    "COMPLIANCE_REVIEW",
    "PROPOSAL_SENT",
    "DECLINED",
  ],
  COMPLIANCE_REVIEW: [
    "AWAITING_INFORMATION",
    "TECHNICAL_REVIEW",
    "PROPOSAL_SENT",
    "DECLINED",
  ],
  PROPOSAL_SENT: [
    "AWAITING_INFORMATION",
    "TECHNICAL_REVIEW",
    "APPROVED",
    "DECLINED",
    "CLOSED",
  ],
  APPROVED: [
    "COMPLIANCE_REVIEW",
    "IN_PRODUCTION",
    "CLOSED",
    "DECLINED",
  ],
  IN_PRODUCTION: [
    "AWAITING_INFORMATION",
    "QUALITY_CONTROL",
    "CLOSED",
  ],
  QUALITY_CONTROL: [
    "IN_PRODUCTION",
    "DELIVERED",
  ],
  DELIVERED: [
    "QUALITY_CONTROL",
    "CLOSED",
  ],
  CLOSED: [
    "NEW",
  ],
  DECLINED: [
    "NEW",
    "TECHNICAL_REVIEW",
  ],
};

export function canTransitionProductionStatus(
  from: string,
  to: string,
): { ok: boolean; reason?: string } {
  if (from === to) {
    return { ok: true };
  }
  const fromValid = (PRODUCTION_WORKFLOW_STATUSES as readonly string[]).includes(
    from,
  );
  const toValid = (PRODUCTION_WORKFLOW_STATUSES as readonly string[]).includes(
    to,
  );
  if (!fromValid || !toValid) {
    return { ok: false, reason: "Invalid workflow status value." };
  }
  const allowed =
    PRODUCTION_ALLOWED_TRANSITIONS[from as ProductionWorkflowStatus];
  if (!allowed.includes(to as ProductionWorkflowStatus)) {
    return {
      ok: false,
      reason: `Transition from ${from} to ${to} is not permitted.`,
    };
  }
  return { ok: true };
}

export const SERVICE_CATEGORY_LABELS: Record<
  ProductionServiceCategory,
  { en: string; fa: string }
> = {
  PROJECT_RECOVERY: {
    en: "Project Recovery",
    fa: "احیا و جبران عقب‌ماندگی پروژه",
  },
  BIM_CAD_DOCS: {
    en: "BIM & CAD Documentation",
    fa: "مستندسازی و نقشه‌کشی BIM و CAD",
  },
  PRODUCTION_OVERFLOW: {
    en: "Production Overflow",
    fa: "پشتیبانی ظرفیت تولید در اوج کار",
  },
  MONTHLY_SUPPORT: {
    en: "Monthly Studio Support",
    fa: "پشتیبانی ماهانه استودیو",
  },
};

export const PROJECT_STATUS_LABELS: Record<
  ProductionProjectStatus,
  { en: string; fa: string }
> = {
  PLANNING: { en: "Planning / Pre-production", fa: "برنامه‌ریزی / پیش از تولید" },
  IN_PROGRESS: { en: "In progress (on schedule)", fa: "در حال اجرا (مطابق برنامه)" },
  DELAYED: { en: "Delayed / Behind schedule", fa: "دارای تأخیر / عقب‌مانده از برنامه" },
  UNFINISHED_HANDOFF: {
    en: "Unfinished / Partial handoff",
    fa: "ناتمام / تحویل نیمه‌کاره",
  },
  TENDER: { en: "Approaching tender / permit", fa: "نزدیک به مناقصه / ارائه کارفرما" },
  ON_HOLD: { en: "On hold / Restarting", fa: "متوقف / آماده ازسرگیری" },
};

export const CONTACT_METHOD_LABELS: Record<
  ProductionContactMethod,
  { en: string; fa: string }
> = {
  EMAIL: { en: "Business Email", fa: "ایمیل کاری" },
  PHONE: { en: "Phone Call", fa: "تماس تلفنی" },
  VIDEO_CALL: { en: "Video Call", fa: "جلسه آنلاین تصویری" },
  MESSENGER: { en: "Messaging App", fa: "پیام‌رسان کاری" },
};

export const WORKFLOW_STATUS_LABELS: Record<
  ProductionWorkflowStatus,
  { en: string; fa: string; tone: string }
> = {
  NEW: {
    en: "New",
    fa: "جدید",
    tone: "bg-blue-500/10 text-blue-700 border-blue-500/25 dark:text-blue-300",
  },
  AWAITING_INFORMATION: {
    en: "Awaiting Information",
    fa: "در انتظار اطلاعات",
    tone: "bg-amber-500/10 text-amber-800 border-amber-500/25 dark:text-amber-300",
  },
  TECHNICAL_REVIEW: {
    en: "Technical Review",
    fa: "بررسی فنی",
    tone: "bg-indigo-500/10 text-indigo-700 border-indigo-500/25 dark:text-indigo-300",
  },
  COMPLIANCE_REVIEW: {
    en: "Compliance Review",
    fa: "بررسی انطباق و حقوقی",
    tone: "bg-purple-500/10 text-purple-700 border-purple-500/25 dark:text-purple-300",
  },
  PROPOSAL_SENT: {
    en: "Proposal Sent",
    fa: "پیشنهاد ارسال شده",
    tone: "bg-cyan-500/10 text-cyan-800 border-cyan-500/25 dark:text-cyan-300",
  },
  APPROVED: {
    en: "Approved",
    fa: "تأیید شده",
    tone: "bg-emerald-500/10 text-emerald-700 border-emerald-500/25 dark:text-emerald-300",
  },
  IN_PRODUCTION: {
    en: "In Production",
    fa: "در حال تولید",
    tone: "bg-orange-500/10 text-orange-700 border-orange-500/25 dark:text-orange-300",
  },
  QUALITY_CONTROL: {
    en: "Quality Control",
    fa: "کنترل کیفیت",
    tone: "bg-violet-500/10 text-violet-700 border-violet-500/25 dark:text-violet-300",
  },
  DELIVERED: {
    en: "Delivered",
    fa: "تحویل شده",
    tone: "bg-teal-500/10 text-teal-700 border-teal-500/25 dark:text-teal-300",
  },
  CLOSED: {
    en: "Closed",
    fa: "بسته شده",
    tone: "bg-zinc-500/10 text-zinc-700 border-zinc-500/25 dark:text-zinc-300",
  },
  DECLINED: {
    en: "Declined",
    fa: "رد شده",
    tone: "bg-rose-500/10 text-rose-700 border-rose-500/25 dark:text-rose-300",
  },
};

export const LEAD_STATUS_LABELS: Record<
  ProductionLeadStatus,
  { en: string; fa: string }
> = {
  NEW: { en: "New", fa: "جدید" },
  QUALIFIED: { en: "Qualified", fa: "ارزیابی‌شده" },
  IN_PROGRESS: { en: "In Progress", fa: "در حال پیگیری" },
  CONVERTED: { en: "Converted", fa: "تبدیل به پروژه" },
  ARCHIVED: { en: "Archived", fa: "بایگانی‌شده" },
};

export const PROPOSAL_STATUS_LABELS: Record<
  ProductionProposalStatus,
  { en: string; fa: string }
> = {
  DRAFT: { en: "Draft", fa: "پیش‌نویس" },
  INTERNAL_REVIEW: { en: "Internal Review", fa: "بازبینی داخلی" },
  SENT: { en: "Sent", fa: "ارسال شده" },
  ACCEPTED: { en: "Accepted", fa: "تأیید کارفرما" },
  REJECTED: { en: "Rejected", fa: "رد شده" },
  EXPIRED: { en: "Expired", fa: "منقضی شده" },
};

export const ACTIVITY_KIND_LABELS: Record<
  ProductionActivityKind,
  { en: string; fa: string }
> = {
  CREATED: { en: "Request created", fa: "ثبت درخواست" },
  NOTE: { en: "Internal note", fa: "یادداشت داخلی" },
  STATUS_CHANGE: { en: "Status changed", fa: "تغییر وضعیت" },
  ASSIGNMENT_CHANGE: { en: "Assignee updated", fa: "تغییر مسئول پیگیری" },
  PROPOSAL_CREATED: { en: "Proposal created", fa: "ایجاد پروپوزال" },
  PROPOSAL_UPDATED: { en: "Proposal updated", fa: "بروزرسانی پروپوزال" },
  PROPOSAL_DELETED: { en: "Proposal deleted", fa: "حذف پروپوزال" },
  LEAD_UPDATED: { en: "Lead updated", fa: "بروزرسانی لید" },
};

export function generateProductionCode(prefix: "PS" | "PROP"): string {
  const year = new Date().getUTCFullYear();
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `${prefix}-${year}-${suffix}`;
}

export function isValidServiceCategory(
  value: string,
): value is ProductionServiceCategory {
  return (PRODUCTION_SERVICE_CATEGORIES as readonly string[]).includes(value);
}

export function parseServiceCategoryQuery(
  raw: string | null | undefined,
): ProductionServiceCategory | "" {
  const normalized = String(raw ?? "").trim().toUpperCase();
  if (isValidServiceCategory(normalized)) return normalized;
  const aliasMap: Record<string, ProductionServiceCategory> = {
    recovery: "PROJECT_RECOVERY",
    "project-recovery": "PROJECT_RECOVERY",
    bim: "BIM_CAD_DOCS",
    "bim-cad": "BIM_CAD_DOCS",
    overflow: "PRODUCTION_OVERFLOW",
    "production-overflow": "PRODUCTION_OVERFLOW",
    monthly: "MONTHLY_SUPPORT",
    "monthly-support": "MONTHLY_SUPPORT",
  };
  return aliasMap[String(raw ?? "").trim().toLowerCase()] ?? "";
}
