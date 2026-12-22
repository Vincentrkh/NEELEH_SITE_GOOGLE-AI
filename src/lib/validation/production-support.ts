import { z } from "zod";
import {
  PRODUCTION_BUDGET_RANGES,
  PRODUCTION_COMM_CHANNELS,
  PRODUCTION_COMM_TEMPLATE_KEYS,
  PRODUCTION_COMM_VISIBILITIES,
  PRODUCTION_COMPANY_STATUSES,
  PRODUCTION_CONTACT_METHODS,
  PRODUCTION_CURRENCIES,
  PRODUCTION_DELIVERABLE_QC_STATUSES,
  PRODUCTION_LEAD_STATUSES,
  PRODUCTION_OPS_PROJECT_STATUSES,
  PRODUCTION_PAYMENT_METHODS,
  PRODUCTION_PAYMENT_STATUSES,
  PRODUCTION_PROJECT_STATUSES,
  PRODUCTION_PROPOSAL_STATUSES,
  PRODUCTION_QC_DECISIONS,
  PRODUCTION_QUALIFICATION_STATUSES,
  PRODUCTION_SALES_STAGES,
  PRODUCTION_SERVICE_CATEGORIES,
  PRODUCTION_TASK_PRIORITIES,
  PRODUCTION_TASK_STATUSES,
  PRODUCTION_WORKFLOW_STATUSES,
} from "@/lib/domain/production-support";

export type IntakeLocale = "en" | "fa";

const cleanOptionalDate = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine(
    (val) => {
      if (!val) return true;
      const d = new Date(val);
      return !Number.isNaN(d.getTime());
    },
    { message: "Invalid date format." },
  );

const cleanOptionalUrl = z
  .string()
  .trim()
  .max(240, "Website URL is too long.")
  .optional()
  .or(z.literal(""))
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Website URL must start with https:// or http://." },
  );

export function buildProductionIntakeSchema(lang: IntakeLocale) {
  const fa = lang === "fa";
  return z.object({
    contactName: z
      .string()
      .trim()
      .min(
        2,
        fa
          ? "نام و نام خانوادگی حداقل ۲ کاراکتر باشد."
          : "Contact name must be at least 2 characters.",
      )
      .max(120, fa ? "نام بیش از حد طولانی است." : "Contact name is too long."),
    companyName: z
      .string()
      .trim()
      .min(
        2,
        fa
          ? "نام شرکت یا استودیو الزامی است."
          : "Company or studio name is required.",
      )
      .max(
        160,
        fa ? "نام شرکت بیش از حد طولانی است." : "Company name is too long.",
      ),
    businessEmail: z
      .string()
      .trim()
      .toLowerCase()
      .max(160)
      .email(
        fa
          ? "نشانی ایمیل کاری معتبر نیست."
          : "Please provide a valid business email address.",
      ),
    companyCountry: z
      .string()
      .trim()
      .min(2, fa ? "کشور محل شرکت الزامی است." : "Company country is required.")
      .max(80),
    companyWebsite: z
      .string()
      .trim()
      .max(
        240,
        fa ? "نشانی وب‌سایت بیش از حد طولانی است." : "Website URL is too long.",
      )
      .optional()
      .or(z.literal(""))
      .refine(
        (val) => {
          if (!val) return true;
          try {
            const parsed = new URL(val);
            return parsed.protocol === "https:" || parsed.protocol === "http:";
          } catch {
            return false;
          }
        },
        {
          message: fa
            ? "نشانی وب‌سایت یا LinkedIn باید با https:// یا http:// شروع شود."
            : "Website or LinkedIn URL must start with https:// or http://.",
        },
      ),
    projectCountry: z
      .string()
      .trim()
      .min(2, fa ? "کشور محل پروژه الزامی است." : "Project country is required.")
      .max(80),
    requestedService: z.enum(PRODUCTION_SERVICE_CATEGORIES, {
      message: fa
        ? "لطفاً نوع خدمت مورد نیاز را انتخاب کنید."
        : "Please select a requested service.",
    }),
    softwareAndVersion: z
      .string()
      .trim()
      .min(
        2,
        fa
          ? "لطفاً نرم‌افزار و نسخه مورد استفاده را وارد کنید."
          : "Please specify software and version (e.g., Revit 2024).",
      )
      .max(200),
    projectStatus: z.enum(PRODUCTION_PROJECT_STATUSES, {
      message: fa
        ? "لطفاً وضعیت فعلی پروژه را انتخاب کنید."
        : "Please select the current project status.",
    }),
    expectedDeadline: z
      .string()
      .trim()
      .min(
        4,
        fa
          ? "لطفاً بازه یا تاریخ تحویل مورد انتظار را مشخص کنید."
          : "Please specify an expected deadline.",
      )
      .refine(
        (val) => !Number.isNaN(new Date(val).getTime()),
        fa
          ? "فرمت تاریخ تحویل معتبر نیست."
          : "Please provide a valid target deadline date.",
      ),
    estimatedWorkScope: z
      .string()
      .trim()
      .min(
        4,
        fa
          ? "لطفاً برآورد اولیه حجم کار را وارد کنید."
          : "Please describe the estimated work scope.",
      )
      .max(400),
    budgetRange: z.enum(PRODUCTION_BUDGET_RANGES).optional().or(z.literal("")),
    preferredTimezone: z.string().trim().max(120).optional().or(z.literal("")),
    projectDescription: z
      .string()
      .trim()
      .min(
        20,
        fa
          ? "شرح پروژه باید حداقل ۲۰ کاراکتر باشد تا بررسی اولیه امکان‌پذیر شود."
          : "Project description must be at least 20 characters.",
      )
      .max(
        4000,
        fa
          ? "شرح پروژه بیش از حد مجاز طولانی است."
          : "Project description exceeds maximum length.",
      ),
    preferredContactMethod: z.enum(PRODUCTION_CONTACT_METHODS, {
      message: fa
        ? "لطفاً روش تماس ترجیحی را انتخاب کنید."
        : "Please select a preferred contact method.",
    }),
    consentProcessing: z.literal(true, {
      message: fa
        ? "تأیید رضایت به پردازش اطلاعات ارسالی الزامی است."
        : "Consent to process the submitted information is required.",
    }),
    authorizedToShare: z.literal(true, {
      message: fa
        ? "تأیید داشتن مجوز اشتراک‌گذاری اطلاعات پروژه الزامی است."
        : "Please confirm you are authorized to share this project information.",
    }),
    locale: z.enum(["en", "fa"]).optional(),
    source: z.string().trim().max(80).optional().or(z.literal("")),
    turnstileToken: z.string().trim().max(4096).optional().or(z.literal("")),
    /** Honeypot anti-spam field — must remain empty for legitimate submissions */
    websiteTrap: z.string().max(200).optional().or(z.literal("")),
  });
}

// ───────────────────── Company & Contact Schemas ─────────────────────

export const adminCompanyCreateSchema = z.object({
  name: z.string().trim().min(2).max(160),
  country: z.string().trim().min(2).max(80),
  website: cleanOptionalUrl.nullable(),
  industry: z.string().trim().max(120).optional().nullable(),
  companySize: z.string().trim().max(60).optional().nullable(),
  timezone: z.string().trim().max(120).optional().nullable(),
  status: z.enum(PRODUCTION_COMPANY_STATUSES).default("ACTIVE"),
  notes: z.string().trim().max(4000).optional().nullable(),
  companyDomain: z.string().trim().max(160).optional().nullable(),
});

export const adminCompanyUpdateSchema = adminCompanyCreateSchema.partial().extend({
  archived: z.boolean().optional(),
});

export const adminContactCreateSchema = z.object({
  companyId: z.string().trim().min(1).max(80),
  fullName: z.string().trim().min(2).max(120),
  businessEmail: z.string().trim().toLowerCase().max(160).email(),
  phone: z.string().trim().max(60).optional().nullable(),
  roleTitle: z.string().trim().max(120).optional().nullable(),
  preferredContactMethod: z.enum(PRODUCTION_CONTACT_METHODS).default("EMAIL"),
  locale: z.enum(["en", "fa"]).default("en"),
  isPrimary: z.boolean().default(false),
});

export const adminContactUpdateSchema = adminContactCreateSchema
  .omit({ companyId: true })
  .partial()
  .extend({
    archived: z.boolean().optional(),
  });

// ───────────────────── Lead Schemas ─────────────────────

export const adminLeadCreateSchema = z.object({
  contactName: z.string().trim().min(2).max(120),
  companyName: z.string().trim().min(2).max(160),
  businessEmail: z.string().trim().toLowerCase().max(160).email(),
  companyCountry: z.string().trim().min(2).max(80),
  companyWebsite: cleanOptionalUrl.nullable(),
  preferredContactMethod: z.enum(PRODUCTION_CONTACT_METHODS).default("EMAIL"),
  source: z.string().trim().max(80).default("manual-crm"),
  locale: z.enum(["en", "fa"]).default("en"),
  status: z.enum(PRODUCTION_LEAD_STATUSES).default("NEW"),
  salesStage: z.enum(PRODUCTION_SALES_STAGES).default("NEW_LEAD"),
  leadScore: z.coerce.number().int().min(0).max(100).default(0),
  qualificationStatus: z
    .enum(PRODUCTION_QUALIFICATION_STATUSES)
    .default("UNQUALIFIED"),
  ownerId: z.string().trim().max(80).optional().nullable(),
  companyId: z.string().trim().max(80).optional().nullable(),
  contactId: z.string().trim().max(80).optional().nullable(),
  nextFollowUpAt: cleanOptionalDate.nullable(),
  notes: z.string().trim().max(3000).optional().nullable(),
});

export const adminLeadUpdateSchema = z.object({
  status: z.enum(PRODUCTION_LEAD_STATUSES).optional(),
  salesStage: z.enum(PRODUCTION_SALES_STAGES).optional(),
  leadScore: z.coerce.number().int().min(0).max(100).optional(),
  qualificationStatus: z.enum(PRODUCTION_QUALIFICATION_STATUSES).optional(),
  ownerId: z.string().trim().max(80).optional().nullable(),
  companyId: z.string().trim().max(80).optional().nullable(),
  contactId: z.string().trim().max(80).optional().nullable(),
  nextFollowUpAt: cleanOptionalDate.nullable(),
  lastContactedAt: cleanOptionalDate.nullable(),
  lostReason: z.string().trim().max(500).optional().nullable(),
  notes: z.string().trim().max(3000).optional().nullable(),
  preferredContactMethod: z.enum(PRODUCTION_CONTACT_METHODS).optional(),
  archived: z.boolean().optional(),
});

// ───────────────────── Request & Proposal Schemas ─────────────────────

export const adminRequestUpdateSchema = z.object({
  workflowStatus: z.enum(PRODUCTION_WORKFLOW_STATUSES).optional(),
  assignedToId: z.string().trim().max(80).optional().nullable(),
  technicalRequirements: z.string().trim().max(4000).optional().nullable(),
  estimatedWorkScope: z.string().trim().min(2).max(400).optional(),
  expectedDeadline: cleanOptionalDate.nullable(),
  note: z.string().trim().max(2000).optional(),
});

export const adminNoteCreateSchema = z.object({
  message: z
    .string()
    .trim()
    .min(2, "Note cannot be empty.")
    .max(3000, "Note is too long."),
});

export const adminProposalCreateSchema = z.object({
  estimatedHours: z.coerce.number().finite().positive().max(20000),
  proposedPrice: z.coerce.number().finite().min(0).max(1_000_000_000),
  currency: z.enum(PRODUCTION_CURRENCIES).default("USD"),
  scope: z.string().trim().min(5).max(4000),
  deliverables: z.string().trim().min(3).max(4000),
  deadline: cleanOptionalDate.nullable(),
  status: z.enum(PRODUCTION_PROPOSAL_STATUSES).default("DRAFT"),
  changeSummary: z.string().trim().max(500).optional(),
});

export const adminProposalUpdateSchema = z.object({
  estimatedHours: z.coerce.number().finite().positive().max(20000).optional(),
  proposedPrice: z.coerce.number().finite().min(0).max(1_000_000_000).optional(),
  currency: z.enum(PRODUCTION_CURRENCIES).optional(),
  scope: z.string().trim().min(5).max(4000).optional(),
  deliverables: z.string().trim().min(3).max(4000).optional(),
  deadline: cleanOptionalDate.nullable(),
  status: z.enum(PRODUCTION_PROPOSAL_STATUSES).optional(),
  changeSummary: z.string().trim().max(500).optional(),
});

export const adminProposalArchiveSchema = z.object({
  reason: z.string().trim().max(500).optional(),
});

export const adminProposalVoidSchema = z.object({
  reason: z.string().trim().min(3, "Void reason is required.").max(500),
});

export const adminProposalAcceptSchema = z.object({
  projectTitle: z.string().trim().min(2).max(200).optional(),
  managerId: z.string().trim().max(80).optional().nullable(),
  targetDeliveryAt: cleanOptionalDate.nullable(),
  internalNotes: z.string().trim().max(4000).optional().nullable(),
});

// ───────────────────── Project / Task / Deliverable / QC / Payment Schemas ─────────────────────

export const adminProjectUpdateSchema = z.object({
  title: z.string().trim().min(2).max(200).optional(),
  managerId: z.string().trim().max(80).optional().nullable(),
  status: z.enum(PRODUCTION_OPS_PROJECT_STATUSES).optional(),
  targetDeliveryAt: cleanOptionalDate.nullable(),
  actualDeliveryAt: cleanOptionalDate.nullable(),
  internalNotes: z.string().trim().max(4000).optional().nullable(),
});

export const adminTaskCreateSchema = z.object({
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().max(3000).optional().nullable(),
  priority: z.enum(PRODUCTION_TASK_PRIORITIES).default("MEDIUM"),
  assigneeId: z.string().trim().max(80).optional().nullable(),
  estimatedHours: z.coerce.number().finite().min(0).max(10000).default(0),
  actualHours: z.coerce.number().finite().min(0).max(10000).default(0),
  deadlineAt: cleanOptionalDate.nullable(),
  status: z.enum(PRODUCTION_TASK_STATUSES).default("TODO"),
});

export const adminTaskUpdateSchema = adminTaskCreateSchema.partial().extend({
  archived: z.boolean().optional(),
});

export const adminDeliverableCreateSchema = z.object({
  title: z.string().trim().min(2).max(200),
  fileFormat: z.string().trim().min(1).max(80),
  specification: z.string().trim().max(2000).optional().nullable(),
  revisionLabel: z.string().trim().min(1).max(40).default("R01"),
  required: z.boolean().default(true),
  clientVisible: z.boolean().default(false),
});

export const adminDeliverableUpdateSchema = adminDeliverableCreateSchema
  .partial()
  .extend({
    qcStatus: z.enum(PRODUCTION_DELIVERABLE_QC_STATUSES).optional(),
    reviewNotes: z.string().trim().max(2000).optional().nullable(),
    submittedAt: cleanOptionalDate.nullable(),
    clientAcceptedAt: cleanOptionalDate.nullable(),
    archived: z.boolean().optional(),
  });

export const adminQcReviewCreateSchema = z.object({
  deliverableId: z.string().trim().max(80).optional().nullable(),
  taskId: z.string().trim().max(80).optional().nullable(),
  decision: z.enum(PRODUCTION_QC_DECISIONS),
  checklist: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(200),
        passed: z.boolean(),
        note: z.string().trim().max(300).optional(),
      }),
    )
    .max(50)
    .default([]),
  notes: z.string().trim().max(2000).optional().nullable(),
});

export const adminPaymentCreateSchema = z.object({
  proposalId: z.string().trim().max(80).optional().nullable(),
  amount: z.coerce.number().finite().positive().max(1_000_000_000),
  currency: z.enum(PRODUCTION_CURRENCIES).default("USD"),
  method: z.enum(PRODUCTION_PAYMENT_METHODS).default("BANK_TRANSFER"),
  referenceNumber: z.string().trim().max(120).optional().nullable(),
  status: z.enum(PRODUCTION_PAYMENT_STATUSES).default("PENDING"),
  paidAt: cleanOptionalDate.nullable(),
  notes: z.string().trim().max(2000).optional().nullable(),
});

export const adminPaymentUpdateSchema = z.object({
  status: z.enum(PRODUCTION_PAYMENT_STATUSES).optional(),
  referenceNumber: z.string().trim().max(120).optional().nullable(),
  paidAt: cleanOptionalDate.nullable(),
  notes: z.string().trim().max(2000).optional().nullable(),
});

// ───────────────────── Communications Schema ─────────────────────

export const adminCommCreateSchema = z.object({
  companyId: z.string().trim().max(80).optional().nullable(),
  contactId: z.string().trim().max(80).optional().nullable(),
  leadId: z.string().trim().max(80).optional().nullable(),
  requestId: z.string().trim().max(80).optional().nullable(),
  proposalId: z.string().trim().max(80).optional().nullable(),
  projectId: z.string().trim().max(80).optional().nullable(),
  channel: z.enum(PRODUCTION_COMM_CHANNELS).default("EMAIL"),
  visibility: z.enum(PRODUCTION_COMM_VISIBILITIES).default("INTERNAL"),
  templateKey: z.enum(PRODUCTION_COMM_TEMPLATE_KEYS).optional().nullable(),
  recipientEmail: z
    .string()
    .trim()
    .toLowerCase()
    .max(160)
    .email()
    .optional()
    .or(z.literal(""))
    .nullable(),
  recipientName: z.string().trim().max(120).optional().nullable(),
  locale: z.enum(["en", "fa"]).default("en"),
  subject: z.string().trim().min(2).max(240),
  body: z.string().trim().min(2).max(8000),
  sendNow: z.boolean().default(false),
});
