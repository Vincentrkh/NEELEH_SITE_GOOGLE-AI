import { z } from "zod";
import { isValidPhone, normalizePhone } from "@/lib/format";

export type LocaleCode = "fa" | "en";

const normalizedOptionalString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .or(z.literal(""));

export function buildContactLeadSchema(lang: LocaleCode) {
  const fa = lang === "fa";
  return z.object({
    division: z.enum(["academy", "office"]).optional(),
    name: z
      .string()
      .trim()
      .min(3, fa ? "نام و نام خانوادگی حداقل ۳ کاراکتر باشد." : "Full name must be at least 3 characters.")
      .max(120, fa ? "نام بیش از حد طولانی است." : "Name is too long."),
    phone: z
      .string()
      .trim()
      .transform((val) => normalizePhone(val))
      .refine((val) => isValidPhone(val), {
        message: fa
          ? "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۱۲۳۴۵۶۷)."
          : "Invalid mobile number (e.g. 09121234567).",
      }),
    email: z
      .string()
      .trim()
      .max(160)
      .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
        message: fa ? "نشانی ایمیل معتبر نیست." : "Please enter a valid email address.",
      })
      .optional()
      .or(z.literal("")),
    organization: normalizedOptionalString(140),
    projectScale: normalizedOptionalString(120),
    topic: normalizedOptionalString(140),
    preferredFormat: normalizedOptionalString(80),
    message: normalizedOptionalString(2000),
    source: normalizedOptionalString(60),
    turnstileToken: normalizedOptionalString(4096),
  });
}

export function buildB2bPilotSchema(lang: LocaleCode) {
  const fa = lang === "fa";
  return z.object({
    firmName: z
      .string()
      .trim()
      .min(2, fa ? "نام دفتر معماری یا شرکت الزامی است." : "Firm or studio name is required.")
      .max(140),
    contactName: z
      .string()
      .trim()
      .min(3, fa ? "نام نماینده یا مدیر دفتر را کامل وارد کنید." : "Contact name must be at least 3 characters.")
      .max(120),
    phone: z
      .string()
      .trim()
      .transform((val) => normalizePhone(val))
      .refine((val) => isValidPhone(val), {
        message: fa ? "شماره تماس معتبر نیست." : "Invalid mobile phone number.",
      }),
    email: z
      .string()
      .trim()
      .max(160)
      .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
        message: fa ? "نشانی ایمیل کاری معتبر نیست." : "Invalid work email address.",
      })
      .optional()
      .or(z.literal("")),
    teamSize: z
      .coerce.number()
      .int()
      .min(2, fa ? "حداقل ۲ نفر برای دوره تیمی" : "Minimum 2 engineers")
      .max(60, fa ? "حداکثر ۶۰ نفر در برنامه پایلوت" : "Maximum 60 seats in pilot rollout")
      .default(6),
    packageTier: z
      .string()
      .trim()
      .min(2, fa ? "بسته آموزشی را انتخاب کنید." : "Please choose a training track.")
      .max(120),
    timeline: normalizedOptionalString(100),
    needs: normalizedOptionalString(2000),
    turnstileToken: normalizedOptionalString(4096),
  });
}

export function buildPillarGuideSchema(lang: LocaleCode) {
  const fa = lang === "fa";
  return z.object({
    name: z
      .string()
      .trim()
      .min(2, fa ? "نام شما حداقل ۲ کاراکتر باشد." : "Name must be at least 2 characters.")
      .max(120),
    phone: z
      .string()
      .trim()
      .transform((val) => normalizePhone(val))
      .refine((val) => isValidPhone(val), {
        message: fa
          ? "شماره موبایل معتبر وارد کنید (مثال: ۰۹۱۲۱۲۳۴۵۶۷)."
          : "Enter a valid mobile number (e.g. 09121234567).",
      }),
    email: z
      .string()
      .trim()
      .max(160)
      .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
        message: fa ? "نشانی ایمیل معتبر نیست." : "Invalid email address.",
      })
      .optional()
      .or(z.literal("")),
    discipline: normalizedOptionalString(120),
    turnstileToken: normalizedOptionalString(4096),
  });
}

export function buildMagicLinkSchema(lang: LocaleCode) {
  const fa = lang === "fa";
  return z.object({
    identifier: z
      .string()
      .trim()
      .min(4, fa ? "ایمیل یا شماره موبایل خود را وارد کنید." : "Enter your email or mobile number.")
      .max(160),
  });
}
