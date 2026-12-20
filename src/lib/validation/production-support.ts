import { z } from "zod";
import {
  PRODUCTION_BUDGET_RANGES,
  PRODUCTION_CONTACT_METHODS,
  PRODUCTION_CURRENCIES,
  PRODUCTION_LEAD_STATUSES,
  PRODUCTION_PROJECT_STATUSES,
  PRODUCTION_PROPOSAL_STATUSES,
  PRODUCTION_SERVICE_CATEGORIES,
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

export function buildProductionIntakeSchema(lang: IntakeLocale) {
  const fa = lang === "fa";
  return z.object({
    contactName: z
      .string()
      .trim()
      .min(2, fa ? "نام و نام خانوادگی حداقل ۲ کاراکتر باشد." : "Contact name must be at least 2 characters.")
      .max(120, fa ? "نام بیش از حد طولانی است." : "Contact name is too long."),
    companyName: z
      .string()
      .trim()
      .min(2, fa ? "نام شرکت یا استودیو الزامی است." : "Company or studio name is required.")
      .max(160, fa ? "نام شرکت بیش از حد طولانی است." : "Company name is too long."),
    businessEmail: z
      .string()
      .trim()
      .toLowerCase()
      .max(160)
      .email(fa ? "نشانی ایمیل کاری معتبر نیست." : "Please provide a valid business email address."),
    companyCountry: z
      .string()
      .trim()
      .min(2, fa ? "کشور محل شرکت الزامی است." : "Company country is required.")
      .max(80),
    companyWebsite: z
      .string()
      .trim()
      .max(240, fa ? "نشانی وب‌سایت بیش از حد طولانی است." : "Website URL is too long.")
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
      message: fa ? "لطفاً نوع خدمت مورد نیاز را انتخاب کنید." : "Please select a requested service.",
    }),
    softwareAndVersion: z
      .string()
      .trim()
      .min(2, fa ? "لطفاً نرم‌افزار و نسخه مورد استفاده را وارد کنید." : "Please specify software and version (e.g., Revit 2024).")
      .max(200),
    projectStatus: z.enum(PRODUCTION_PROJECT_STATUSES, {
      message: fa ? "لطفاً وضعیت فعلی پروژه را انتخاب کنید." : "Please select the current project status.",
    }),
    expectedDeadline: z
      .string()
      .trim()
      .min(4, fa ? "لطفاً بازه یا تاریخ تحویل مورد انتظار را مشخص کنید." : "Please specify an expected deadline.")
      .refine(
        (val) => !Number.isNaN(new Date(val).getTime()),
        fa ? "فرمت تاریخ تحویل معتبر نیست." : "Please provide a valid target deadline date.",
      ),
    estimatedWorkScope: z
      .string()
      .trim()
      .min(4, fa ? "لطفاً برآورد اولیه حجم کار را وارد کنید." : "Please describe the estimated work scope.")
      .max(400),
    budgetRange: z
      .enum(PRODUCTION_BUDGET_RANGES)
      .optional()
      .or(z.literal("")),
    preferredTimezone: z
      .string()
      .trim()
      .max(120)
      .optional()
      .or(z.literal("")),
    projectDescription: z
      .string()
      .trim()
      .min(20, fa ? "شرح پروژه باید حداقل ۲۰ کاراکتر باشد تا بررسی اولیه امکان‌پذیر شود." : "Project description must be at least 20 characters.")
      .max(4000, fa ? "شرح پروژه بیش از حد مجاز طولانی است." : "Project description exceeds maximum length."),
    preferredContactMethod: z.enum(PRODUCTION_CONTACT_METHODS, {
      message: fa ? "لطفاً روش تماس ترجیحی را انتخاب کنید." : "Please select a preferred contact method.",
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

export const adminLeadUpdateSchema = z.object({
  status: z.enum(PRODUCTION_LEAD_STATUSES).optional(),
  notes: z.string().trim().max(3000).optional().nullable(),
  preferredContactMethod: z.enum(PRODUCTION_CONTACT_METHODS).optional(),
});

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
});

export const adminProposalUpdateSchema = z.object({
  estimatedHours: z.coerce.number().finite().positive().max(20000).optional(),
  proposedPrice: z.coerce.number().finite().min(0).max(1_000_000_000).optional(),
  currency: z.enum(PRODUCTION_CURRENCIES).optional(),
  scope: z.string().trim().min(5).max(4000).optional(),
  deliverables: z.string().trim().min(3).max(4000).optional(),
  deadline: cleanOptionalDate.nullable(),
  status: z.enum(PRODUCTION_PROPOSAL_STATUSES).optional(),
});
