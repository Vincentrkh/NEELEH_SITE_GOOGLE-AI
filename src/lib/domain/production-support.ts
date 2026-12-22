/**
 * Domain definitions and workflow rules for NEELEH PRODUCTION SUPPORT (Phase 2 Go-Live).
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

export const PRODUCTION_SALES_STAGES = [
  "NEW_LEAD",
  "CONTACTED",
  "QUALIFIED",
  "DISCOVERY",
  "PROPOSAL",
  "WON",
  "LOST",
  "ON_HOLD",
] as const;

export type ProductionSalesStage = (typeof PRODUCTION_SALES_STAGES)[number];

export const PRODUCTION_QUALIFICATION_STATUSES = [
  "UNQUALIFIED",
  "IN_REVIEW",
  "QUALIFIED",
  "DISQUALIFIED",
] as const;

export type ProductionQualificationStatus =
  (typeof PRODUCTION_QUALIFICATION_STATUSES)[number];

export const PRODUCTION_COMPANY_STATUSES = [
  "ACTIVE",
  "PROSPECT",
  "ARCHIVED",
] as const;

export type ProductionCompanyStatus =
  (typeof PRODUCTION_COMPANY_STATUSES)[number];

export const PRODUCTION_PROPOSAL_STATUSES = [
  "DRAFT",
  "INTERNAL_REVIEW",
  "SENT",
  "ACCEPTED",
  "REJECTED",
  "EXPIRED",
  "VOIDED",
] as const;

export type ProductionProposalStatus =
  (typeof PRODUCTION_PROPOSAL_STATUSES)[number];

export const PRODUCTION_OPS_PROJECT_STATUSES = [
  "APPROVED",
  "PLANNING",
  "IN_PRODUCTION",
  "QUALITY_CONTROL",
  "DELIVERED",
  "CLOSED",
] as const;

export type ProductionOpsProjectStatus =
  (typeof PRODUCTION_OPS_PROJECT_STATUSES)[number];

export const PRODUCTION_TASK_STATUSES = [
  "TODO",
  "IN_PROGRESS",
  "BLOCKED",
  "READY_FOR_QC",
  "REWORK_REQUIRED",
  "COMPLETED",
] as const;

export type ProductionTaskStatus = (typeof PRODUCTION_TASK_STATUSES)[number];

export const PRODUCTION_TASK_PRIORITIES = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "URGENT",
] as const;

export type ProductionTaskPriority =
  (typeof PRODUCTION_TASK_PRIORITIES)[number];

export const PRODUCTION_DELIVERABLE_QC_STATUSES = [
  "PENDING",
  "IN_REVIEW",
  "APPROVED",
  "CHANGES_REQUESTED",
] as const;

export type ProductionDeliverableQcStatus =
  (typeof PRODUCTION_DELIVERABLE_QC_STATUSES)[number];

export const PRODUCTION_QC_DECISIONS = [
  "APPROVED",
  "CHANGES_REQUESTED",
] as const;

export type ProductionQcDecision = (typeof PRODUCTION_QC_DECISIONS)[number];

export const PRODUCTION_PAYMENT_METHODS = [
  "BANK_TRANSFER",
  "WIRE_INTERNATIONAL",
  "CHECK",
  "CASH_OFFLINE",
  "OTHER_OFFLINE",
] as const;

export type ProductionPaymentMethod =
  (typeof PRODUCTION_PAYMENT_METHODS)[number];

export const PRODUCTION_PAYMENT_STATUSES = [
  "PENDING",
  "RECEIVED",
  "VOIDED",
] as const;

export type ProductionPaymentStatus =
  (typeof PRODUCTION_PAYMENT_STATUSES)[number];

export const PRODUCTION_COMM_CHANNELS = [
  "EMAIL",
  "PHONE",
  "VIDEO_CALL",
  "NOTE",
] as const;

export type ProductionCommChannel = (typeof PRODUCTION_COMM_CHANNELS)[number];

export const PRODUCTION_COMM_VISIBILITIES = [
  "INTERNAL",
  "CLIENT_VISIBLE",
] as const;

export type ProductionCommVisibility =
  (typeof PRODUCTION_COMM_VISIBILITIES)[number];

export const PRODUCTION_COMM_STATUSES = [
  "DRAFT",
  "SENT",
  "FAILED",
  "NOT_CONFIGURED",
  "LOGGED_MANUAL",
] as const;

export type ProductionCommStatus = (typeof PRODUCTION_COMM_STATUSES)[number];

export const PRODUCTION_COMM_TEMPLATE_KEYS = [
  "INQUIRY_RECEIVED",
  "MISSING_INFO",
  "DISCOVERY_CALL",
  "PROPOSAL_SENT",
  "REVISION_UPDATED",
  "PROJECT_KICKOFF",
  "DELIVERY_NOTICE",
] as const;

export type ProductionCommTemplateKey =
  (typeof PRODUCTION_COMM_TEMPLATE_KEYS)[number];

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
  UNDER_1500: {
    en: "Under $1,500 USD (small recovery / quick package)",
    fa: "کمتر از ۱,۵۰۰ دلار (بسته کوچک / رفع تأخیر محدود)",
  },
  "1500_5000": { en: "$1,500 – $5,000 USD", fa: "۱,۵۰۰ تا ۵,۰۰۰ دلار" },
  "5000_15000": { en: "$5,000 – $15,000 USD", fa: "۵,۰۰۰ تا ۱۵,۰۰۰ دلار" },
  "15000_PLUS": {
    en: "$15,000+ USD (multi-phase / recurring)",
    fa: "بیش از ۱۵,۰۰۰ دلار (چندفازی / مستمر)",
  },
  TO_BE_SCOPED: {
    en: "Not sure yet — scope first",
    fa: "نامشخص — پس از ارزیابی فنی مشخص شود",
  },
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
  "COMPANY_CREATED",
  "COMPANY_UPDATED",
  "CONTACT_CREATED",
  "CONTACT_UPDATED",
  "LEAD_CREATED",
  "LEAD_UPDATED",
  "LEAD_STAGE_CHANGE",
  "PROPOSAL_CREATED",
  "PROPOSAL_UPDATED",
  "PROPOSAL_ACCEPTED",
  "PROPOSAL_VOIDED",
  "PROPOSAL_ARCHIVED",
  "PROPOSAL_DELETED",
  "PROJECT_CREATED",
  "PROJECT_UPDATED",
  "TASK_CREATED",
  "TASK_UPDATED",
  "DELIVERABLE_CREATED",
  "DELIVERABLE_UPDATED",
  "QC_REVIEWED",
  "PAYMENT_RECORDED",
  "PAYMENT_UPDATED",
  "COMMUNICATION_LOGGED",
] as const;

export type ProductionActivityKind =
  (typeof PRODUCTION_ACTIVITY_KINDS)[number];

/**
 * Allowed workflow transitions enforced server-side.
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
  APPROVED: ["COMPLIANCE_REVIEW", "IN_PRODUCTION", "CLOSED", "DECLINED"],
  IN_PRODUCTION: ["AWAITING_INFORMATION", "QUALITY_CONTROL", "CLOSED"],
  QUALITY_CONTROL: ["IN_PRODUCTION", "DELIVERED"],
  DELIVERED: ["QUALITY_CONTROL", "CLOSED"],
  CLOSED: ["NEW"],
  DECLINED: ["NEW", "TECHNICAL_REVIEW"],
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

/**
 * Allowed proposal lifecycle transitions enforced server-side.
 * Terminal states (ACCEPTED, REJECTED, EXPIRED, VOIDED) cannot mutate back.
 */
export const PRODUCTION_PROPOSAL_ALLOWED_TRANSITIONS: Record<
  ProductionProposalStatus,
  readonly ProductionProposalStatus[]
> = {
  DRAFT: ["INTERNAL_REVIEW", "SENT", "EXPIRED", "VOIDED"],
  INTERNAL_REVIEW: ["DRAFT", "SENT", "EXPIRED", "VOIDED"],
  SENT: ["ACCEPTED", "REJECTED", "EXPIRED", "VOIDED"],
  ACCEPTED: [],
  REJECTED: [],
  EXPIRED: [],
  VOIDED: [],
};

export function canTransitionProposalStatus(
  from: string,
  to: string,
): { ok: boolean; reason?: string } {
  if (from === to) return { ok: true };
  const fromValid = (PRODUCTION_PROPOSAL_STATUSES as readonly string[]).includes(
    from,
  );
  const toValid = (PRODUCTION_PROPOSAL_STATUSES as readonly string[]).includes(
    to,
  );
  if (!fromValid || !toValid) {
    return { ok: false, reason: "Invalid proposal status value." };
  }
  const allowed =
    PRODUCTION_PROPOSAL_ALLOWED_TRANSITIONS[from as ProductionProposalStatus];
  if (!allowed.includes(to as ProductionProposalStatus)) {
    return {
      ok: false,
      reason: `Proposal transition from ${from} to ${to} is not permitted.`,
    };
  }
  return { ok: true };
}

/**
 * Operational project transitions (6 stages).
 */
export const OPS_PROJECT_ALLOWED_TRANSITIONS: Record<
  ProductionOpsProjectStatus,
  readonly ProductionOpsProjectStatus[]
> = {
  APPROVED: ["PLANNING", "IN_PRODUCTION"],
  PLANNING: ["IN_PRODUCTION", "APPROVED"],
  IN_PRODUCTION: ["QUALITY_CONTROL", "PLANNING"],
  QUALITY_CONTROL: ["IN_PRODUCTION", "DELIVERED"],
  DELIVERED: ["QUALITY_CONTROL", "CLOSED"],
  CLOSED: [],
};

export function canTransitionProjectStatus(
  from: string,
  to: string,
): { ok: boolean; reason?: string } {
  if (from === to) return { ok: true };
  const fromValid = (
    PRODUCTION_OPS_PROJECT_STATUSES as readonly string[]
  ).includes(from);
  const toValid = (
    PRODUCTION_OPS_PROJECT_STATUSES as readonly string[]
  ).includes(to);
  if (!fromValid || !toValid) {
    return { ok: false, reason: "Invalid project status value." };
  }
  const allowed =
    OPS_PROJECT_ALLOWED_TRANSITIONS[from as ProductionOpsProjectStatus];
  if (!allowed.includes(to as ProductionOpsProjectStatus)) {
    return {
      ok: false,
      reason: `Project transition from ${from} to ${to} is not permitted.`,
    };
  }
  return { ok: true };
}

/**
 * Enforces the QC gate before marking an operational project DELIVERED or CLOSED.
 */
export function canMarkProjectDelivered(
  deliverables: ReadonlyArray<{
    title: string;
    required: boolean;
    qcStatus: string;
    archivedAt?: Date | string | null;
  }>,
): { ok: boolean; blockingTitles: string[]; reason?: string } {
  const activeRequired = deliverables.filter(
    (d) => d.required && !d.archivedAt,
  );
  const unapproved = activeRequired.filter((d) => d.qcStatus !== "APPROVED");
  if (unapproved.length > 0) {
    const blockingTitles = unapproved.map((d) => d.title);
    return {
      ok: false,
      blockingTitles,
      reason: `Cannot deliver/close project while required deliverable(s) are not QC approved: ${blockingTitles.join(", ")}.`,
    };
  }
  return { ok: true, blockingTitles: [] };
}

/**
 * Currency-isolated aggregation helper — NEVER sums amounts from different currencies together.
 */
export function sumAmountsByCurrency(
  items: ReadonlyArray<{ amount: number; currency: string }>,
): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const item of items) {
    const cur = String(item.currency || "USD").trim().toUpperCase();
    const val = Number.isFinite(item.amount) ? item.amount : 0;
    totals[cur] = (totals[cur] ?? 0) + val;
  }
  return totals;
}

export function formatCurrencyTotals(totals: Record<string, number>): string {
  const entries = Object.entries(totals).filter(([, val]) => val !== 0);
  if (entries.length === 0) return "—";
  return entries
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([cur, val]) => `${val.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${cur}`)
    .join(" · ");
}

export const PUBLIC_EMAIL_DOMAINS: ReadonlySet<string> = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "ymail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "proton.me",
  "protonmail.com",
  "aol.com",
  "mail.com",
  "zoho.com",
  "yandex.com",
  "yandex.ru",
  "gmx.com",
  "gmx.net",
  "fastmail.com",
]);

export function normalizeBusinessEmail(raw: string): string {
  return String(raw ?? "").trim().toLowerCase();
}

export function normalizeCompanyName(raw: string): string {
  return String(raw ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/[.,&'’"`()[\]{}]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isPublicEmailDomain(domain: string): boolean {
  const normalized = domain.trim().toLowerCase();
  return PUBLIC_EMAIL_DOMAINS.has(normalized);
}

/**
 * Extracts a normalized corporate domain from email or optional website URL.
 * Returns null for public/free email providers so unrelated customers never auto-merge.
 */
export function extractCompanyDomain(
  businessEmail: string,
  companyWebsite?: string | null,
): string | null {
  const email = normalizeBusinessEmail(businessEmail);
  const atIdx = email.lastIndexOf("@");
  if (atIdx > 0 && atIdx < email.length - 1) {
    const emailDomain = email.slice(atIdx + 1).replace(/^www\./, "").trim();
    if (
      emailDomain &&
      emailDomain.includes(".") &&
      !emailDomain.includes(" ") &&
      !isPublicEmailDomain(emailDomain)
    ) {
      return emailDomain;
    }
  }

  if (companyWebsite && companyWebsite.trim()) {
    try {
      const parsed = new URL(companyWebsite.trim());
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        const host = parsed.hostname.toLowerCase().replace(/^www\./, "").trim();
        const blocked = new Set([
          "linkedin.com",
          "instagram.com",
          "facebook.com",
          "x.com",
          "twitter.com",
          "behance.net",
          "dribbble.com",
          "youtube.com",
          "github.com",
        ]);
        if (
          host &&
          host.includes(".") &&
          !blocked.has(host) &&
          !isPublicEmailDomain(host)
        ) {
          return host;
        }
      }
    } catch {
      return null;
    }
  }

  return null;
}

export type CompanyMatchClassification = {
  matchType: "EXACT_DOMAIN" | "AMBIGUOUS_NAME" | "PUBLIC_EMAIL_NEW" | "NO_MATCH";
  matchedCompanyId: string | null;
  candidateCompanyIds: string[];
  warning: string | null;
};

/**
 * Classifies duplicate/match candidates deterministically WITHOUT auto-merging ambiguous names.
 */
export function classifyCompanyMatch(
  input: {
    name: string;
    businessEmail?: string | null;
    website?: string | null;
  },
  existingCompanies: ReadonlyArray<{
    id: string;
    name: string;
    normalizedName: string;
    companyDomain: string | null;
  }>,
): CompanyMatchClassification {
  const domain = extractCompanyDomain(input.businessEmail ?? "", input.website);
  const normName = normalizeCompanyName(input.name);

  if (domain) {
    const exact = existingCompanies.find(
      (c) => c.companyDomain && c.companyDomain.toLowerCase() === domain,
    );
    if (exact) {
      return {
        matchType: "EXACT_DOMAIN",
        matchedCompanyId: exact.id,
        candidateCompanyIds: [exact.id],
        warning: null,
      };
    }
  }

  const nameMatches = existingCompanies.filter(
    (c) => normName.length > 0 && c.normalizedName === normName,
  );
  if (nameMatches.length > 0) {
    return {
      matchType: "AMBIGUOUS_NAME",
      matchedCompanyId: null,
      candidateCompanyIds: nameMatches.map((c) => c.id),
      warning:
        "Possible duplicate company name detected. Manual review required — records will not be auto-merged.",
    };
  }

  if (!domain && input.businessEmail) {
    return {
      matchType: "PUBLIC_EMAIL_NEW",
      matchedCompanyId: null,
      candidateCompanyIds: [],
      warning:
        "Public/free email provider used; cannot match by corporate domain automatically.",
    };
  }

  return {
    matchType: "NO_MATCH",
    matchedCompanyId: null,
    candidateCompanyIds: [],
    warning: null,
  };
}

export function escapeHtml(raw: unknown): string {
  return String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Mitigates spreadsheet formula injection (CSV/Excel) on exported values.
 */
export function neutralizeCsvCell(value: unknown): string {
  const str = String(value ?? "").replace(/\r?\n/g, " ");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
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
  IN_PROGRESS: {
    en: "In progress (on schedule)",
    fa: "در حال اجرا (مطابق برنامه)",
  },
  DELAYED: {
    en: "Delayed / Behind schedule",
    fa: "دارای تأخیر / عقب‌مانده از برنامه",
  },
  UNFINISHED_HANDOFF: {
    en: "Unfinished / Partial handoff",
    fa: "ناتمام / تحویل نیمه‌کاره",
  },
  TENDER: {
    en: "Approaching tender / permit",
    fa: "نزدیک به مناقصه / ارائه کارفرما",
  },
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

export const SALES_STAGE_LABELS: Record<
  ProductionSalesStage,
  { en: string; fa: string; tone: string }
> = {
  NEW_LEAD: {
    en: "New Lead",
    fa: "لید جدید",
    tone: "bg-blue-500/10 text-blue-700 border-blue-500/25",
  },
  CONTACTED: {
    en: "Contacted",
    fa: "تماس گرفته شده",
    tone: "bg-sky-500/10 text-sky-700 border-sky-500/25",
  },
  QUALIFIED: {
    en: "Qualified",
    fa: "واجد شرایط",
    tone: "bg-indigo-500/10 text-indigo-700 border-indigo-500/25",
  },
  DISCOVERY: {
    en: "Discovery",
    fa: "کشف نیاز / فنی",
    tone: "bg-violet-500/10 text-violet-700 border-violet-500/25",
  },
  PROPOSAL: {
    en: "Proposal",
    fa: "پروپوزال",
    tone: "bg-cyan-500/10 text-cyan-800 border-cyan-500/25",
  },
  WON: {
    en: "Won",
    fa: "موفق",
    tone: "bg-emerald-500/10 text-emerald-700 border-emerald-500/25",
  },
  LOST: {
    en: "Lost",
    fa: "از دست رفته",
    tone: "bg-rose-500/10 text-rose-700 border-rose-500/25",
  },
  ON_HOLD: {
    en: "On Hold",
    fa: "معلق / منتظر",
    tone: "bg-amber-500/10 text-amber-800 border-amber-500/25",
  },
};

export const QUALIFICATION_STATUS_LABELS: Record<
  ProductionQualificationStatus,
  { en: string; fa: string }
> = {
  UNQUALIFIED: { en: "Unqualified", fa: "ارزیابی نشده" },
  IN_REVIEW: { en: "In Review", fa: "در حال بررسی" },
  QUALIFIED: { en: "Qualified", fa: "واجد شرایط" },
  DISQUALIFIED: { en: "Disqualified", fa: "فاقد شرایط" },
};

export const COMPANY_STATUS_LABELS: Record<
  ProductionCompanyStatus,
  { en: string; fa: string }
> = {
  ACTIVE: { en: "Active", fa: "فعال" },
  PROSPECT: { en: "Prospect", fa: "بالقوه" },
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
  VOIDED: { en: "Voided", fa: "باطل شده" },
};

export const OPS_PROJECT_STATUS_LABELS: Record<
  ProductionOpsProjectStatus,
  { en: string; fa: string; tone: string }
> = {
  APPROVED: {
    en: "Approved",
    fa: "تأیید شده",
    tone: "bg-blue-500/10 text-blue-700 border-blue-500/25",
  },
  PLANNING: {
    en: "Planning",
    fa: "برنامه‌ریزی",
    tone: "bg-indigo-500/10 text-indigo-700 border-indigo-500/25",
  },
  IN_PRODUCTION: {
    en: "In Production",
    fa: "در حال تولید",
    tone: "bg-orange-500/10 text-orange-700 border-orange-500/25",
  },
  QUALITY_CONTROL: {
    en: "Quality Control",
    fa: "کنترل کیفیت",
    tone: "bg-violet-500/10 text-violet-700 border-violet-500/25",
  },
  DELIVERED: {
    en: "Delivered",
    fa: "تحویل شده",
    tone: "bg-teal-500/10 text-teal-700 border-teal-500/25",
  },
  CLOSED: {
    en: "Closed",
    fa: "بسته شده",
    tone: "bg-zinc-500/10 text-zinc-700 border-zinc-500/25",
  },
};

export const TASK_STATUS_LABELS: Record<
  ProductionTaskStatus,
  { en: string; fa: string; tone: string }
> = {
  TODO: { en: "To Do", fa: "برای انجام", tone: "bg-zinc-500/10 text-zinc-700 border-zinc-500/25" },
  IN_PROGRESS: { en: "In Progress", fa: "در حال انجام", tone: "bg-blue-500/10 text-blue-700 border-blue-500/25" },
  BLOCKED: { en: "Blocked", fa: "متوقف/بلاک‌شده", tone: "bg-rose-500/10 text-rose-700 border-rose-500/25" },
  READY_FOR_QC: { en: "Ready for QC", fa: "آماده کنترل کیفیت", tone: "bg-violet-500/10 text-violet-700 border-violet-500/25" },
  REWORK_REQUIRED: { en: "Rework Required", fa: "نیازمند اصلاح", tone: "bg-amber-500/10 text-amber-800 border-amber-500/25" },
  COMPLETED: { en: "Completed", fa: "تکمیل شده", tone: "bg-emerald-500/10 text-emerald-700 border-emerald-500/25" },
};

export const TASK_PRIORITY_LABELS: Record<
  ProductionTaskPriority,
  { en: string; fa: string }
> = {
  LOW: { en: "Low", fa: "کم" },
  MEDIUM: { en: "Medium", fa: "متوسط" },
  HIGH: { en: "High", fa: "بالا" },
  URGENT: { en: "Urgent", fa: "فوری" },
};

export const DELIVERABLE_QC_LABELS: Record<
  ProductionDeliverableQcStatus,
  { en: string; fa: string; tone: string }
> = {
  PENDING: { en: "Pending", fa: "در انتظار", tone: "bg-zinc-500/10 text-zinc-700 border-zinc-500/25" },
  IN_REVIEW: { en: "In Review", fa: "در حال بررسی QC", tone: "bg-violet-500/10 text-violet-700 border-violet-500/25" },
  APPROVED: { en: "Approved", fa: "تأیید شده", tone: "bg-emerald-500/10 text-emerald-700 border-emerald-500/25" },
  CHANGES_REQUESTED: { en: "Changes Requested", fa: "نیازمند اصلاح", tone: "bg-amber-500/10 text-amber-800 border-amber-500/25" },
};

export const PAYMENT_METHOD_LABELS: Record<
  ProductionPaymentMethod,
  { en: string; fa: string }
> = {
  BANK_TRANSFER: { en: "Bank Transfer", fa: "حواله بانکی" },
  WIRE_INTERNATIONAL: { en: "International Wire", fa: "انتقال بین‌المللی" },
  CHECK: { en: "Check / Cheque", fa: "چک" },
  CASH_OFFLINE: { en: "Cash (Offline)", fa: "نقدی (آفلاین)" },
  OTHER_OFFLINE: { en: "Other Offline", fa: "سایر روش‌های آفلاین" },
};

export const PAYMENT_STATUS_LABELS: Record<
  ProductionPaymentStatus,
  { en: string; fa: string }
> = {
  PENDING: { en: "Pending", fa: "در انتظار" },
  RECEIVED: { en: "Received", fa: "دریافت شده" },
  VOIDED: { en: "Voided", fa: "باطل شده" },
};

export const ACTIVITY_KIND_LABELS: Record<
  ProductionActivityKind,
  { en: string; fa: string }
> = {
  CREATED: { en: "Request created", fa: "ثبت درخواست" },
  NOTE: { en: "Internal note", fa: "یادداشت داخلی" },
  STATUS_CHANGE: { en: "Status changed", fa: "تغییر وضعیت" },
  ASSIGNMENT_CHANGE: { en: "Assignee updated", fa: "تغییر مسئول پیگیری" },
  COMPANY_CREATED: { en: "Company created", fa: "ثبت شرکت" },
  COMPANY_UPDATED: { en: "Company updated", fa: "بروزرسانی شرکت" },
  CONTACT_CREATED: { en: "Contact created", fa: "ثبت مخاطب" },
  CONTACT_UPDATED: { en: "Contact updated", fa: "بروزرسانی مخاطب" },
  LEAD_CREATED: { en: "Lead created", fa: "ثبت لید" },
  LEAD_UPDATED: { en: "Lead updated", fa: "بروزرسانی لید" },
  LEAD_STAGE_CHANGE: { en: "Sales stage changed", fa: "تغییر مرحله فروش" },
  PROPOSAL_CREATED: { en: "Proposal created", fa: "ایجاد پروپوزال" },
  PROPOSAL_UPDATED: { en: "Proposal updated", fa: "بروزرسانی پروپوزال" },
  PROPOSAL_ACCEPTED: { en: "Proposal accepted", fa: "تأیید پروپوزال" },
  PROPOSAL_VOIDED: { en: "Proposal voided", fa: "ابطال پروپوزال" },
  PROPOSAL_ARCHIVED: { en: "Proposal archived", fa: "بایگانی پروپوزال" },
  PROPOSAL_DELETED: { en: "Proposal deleted", fa: "حذف پروپوزال" },
  PROJECT_CREATED: { en: "Project created", fa: "ایجاد پروژه اجرایی" },
  PROJECT_UPDATED: { en: "Project updated", fa: "بروزرسانی پروژه" },
  TASK_CREATED: { en: "Task created", fa: "ایجاد تسک" },
  TASK_UPDATED: { en: "Task updated", fa: "بروزرسانی تسک" },
  DELIVERABLE_CREATED: { en: "Deliverable created", fa: "ثبت خروجی" },
  DELIVERABLE_UPDATED: { en: "Deliverable updated", fa: "بروزرسانی خروجی" },
  QC_REVIEWED: { en: "QC review recorded", fa: "ثبت بازبینی QC" },
  PAYMENT_RECORDED: { en: "Payment recorded", fa: "ثبت پرداخت آفلاین" },
  PAYMENT_UPDATED: { en: "Payment updated", fa: "بروزرسانی پرداخت" },
  COMMUNICATION_LOGGED: { en: "Communication logged", fa: "ثبت ارتباط" },
};

export function generateProductionCode(prefix: "PS" | "PROP" | "PRJ"): string {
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
