import { CheckCircle2, AlertTriangle, Lock } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n";
import { isSmtpConfigured } from "@/lib/messaging";
import { PERMISSIONS } from "@/lib/permissions";
import { hasProductionAccess } from "@/lib/production-support-auth";
import { ProductionCrmNav } from "@/components/dashboard/production-support/production-crm-nav";

export const dynamic = "force-dynamic";

export default async function ProductionSupportReadinessPage() {
  const [user, lang] = await Promise.all([getCurrentUser(), getServerLang()]);
  const fa = lang === "fa";

  if (!hasProductionAccess(user, PERMISSIONS.PRODUCTION_VIEW)) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        {fa ? "دسترسی مجاز نیست." : "Access denied."}
      </div>
    );
  }

  const smtpOk = isSmtpConfigured();

  const items: Array<{
    status: "READY" | "MANUAL" | "DISABLED";
    title: string;
    detail: string;
  }> = [
    {
      status: "READY",
      title: fa ? "معماری دیتابیس و محدودیت یکتایی پروپوزال" : "Database Schema & Proposal Uniqueness",
      detail: fa
        ? "مهاجرت‌های افزایشی SQLite، تریگرهای تغییرناپذیری نسخه‌های پروپوزال و ایندکس یکتای پروپوزال ACCEPTED فعال هستند."
        : "Additive SQLite migrations, immutable proposal revision triggers, and partial unique index ProductionProposal_one_accepted_per_request are active.",
    },
    {
      status: "READY",
      title: fa ? "پذیرش اتمی و کنترل کیفیت (QC Gate)" : "Atomic Acceptance & QC Delivery Gate",
      detail: fa
        ? "تأیید پروپوزال به‌صورت اتمی دقیقاً یک پروژه اجرایی می‌سازد و تحویل پروژه تا تأیید QC خروجی‌های الزامی قفل می‌شود."
        : "Accepting a SENT proposal creates exactly one ProductionProject atomically. DELIVERED/CLOSED transitions are blocked until required deliverables pass QC.",
    },
    {
      status: smtpOk ? "READY" : "MANUAL",
      title: fa ? "وضعیت SMTP برای ارسال واقعی ایمیل" : "Outbound Email (SMTP) Configuration",
      detail: smtpOk
        ? fa
          ? "متغیرهای SMTP تنظیم شده‌اند."
          : "SMTP environment variables are configured."
        : fa
          ? "SMTP تنظیم نشده است — ایمیل‌ها با وضعیت صادقانه NOT_CONFIGURED ثبت می‌شوند."
          : "SMTP_HOST / SMTP_USER / SMTP_PASS are not configured. Attempts record truthful NOT_CONFIGURED status and never fabricate delivery.",
    },
    {
      status: "MANUAL",
      title: fa ? "پاکسازی تاریخچه Git و چرخش رمزها" : "Public Repository History & Secret Rotation",
      detail: fa
        ? "فایل db/custom.db در ۱۹ کامیت قدیمی مخزن عمومی قرار داشته است. پیش از لانچ عمومی، چرخش رمز کاربران، SESSION_SECRET و بررسی حذف تاریخچه الزامی است."
        : "db/custom.db was committed in 19 historical commits of the public repo (removed in 6b0def4). Owner must rotate passwords, SESSION_SECRET, purge active sessions, and consider git-filter-repo cleanup.",
    },
    {
      status: "MANUAL",
      title: fa ? "تأیید حقوقی، حریم خصوصی، تحریم‌ها و اطلاعات مالی" : "Legal Entity, Privacy, Sanctions & Invoicing Sign-off",
      detail: fa
        ? "نام حقوقی ثبت‌شده، نشانی، شناسه مالیاتی، بند قانون حاکم، DPA و دستورالعمل پرداخت آفلاین باید توسط مشاور حقوقی/مالی تأیید شود."
        : "Registered legal entity, address, tax/VAT ID, governing law, sanctions/compliance clearance, DPA, and verified invoicing instructions require owner/legal sign-off (zero placeholders fabricated).",
    },
    {
      status: "DISABLED",
      title: fa ? "آپلود فایل‌های محرمانه و پورتال مشتری" : "Confidential File Uploads & External Client Portal",
      detail: fa
        ? "عمداً برای MVP غیرفعال است (DISABLED_INTERIM_TRANSFER) تا فضای ذخیره‌سازی خصوصی، اسکن بدافزار و ایزوله‌سازی companyId تکمیل شود."
        : "Intentionally disabled for MVP (storageProvider = DISABLED_INTERIM_TRANSFER) until private encrypted object storage, malware scanning, and User.companyId tenant isolation are implemented.",
    },
    {
      status: "DISABLED",
      title: fa ? "درگاه پرداخت آنلاین" : "Automated Online Payment Gateway",
      detail: fa
        ? "غیرفعال است — تنها ثبت دستی پرداخت‌های آفلاین با تفکیک ارز پشتیبانی می‌شود."
        : "Disabled for MVP. Only manual offline payment logging with currency isolation is supported.",
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-0.5">
          {fa ? "دفتر نیله · چک‌لیست آمادگی عملیاتی" : "NEELEH OFFICE · GO-LIVE READINESS"}
        </p>
        <h1 className="text-lg sm:text-xl font-medium tracking-[-0.025em]">
          {fa ? "وضعیت آمادگی لانچ پشتیبانی تولید" : "Production Support Go-Live Readiness"}
        </h1>
      </div>

      <ProductionCrmNav lang={fa ? "fa" : "en"} />

      <div className="space-y-2.5">
        {items.map((it) => {
          const Icon =
            it.status === "READY"
              ? CheckCircle2
              : it.status === "MANUAL"
                ? AlertTriangle
                : Lock;
          const badgeCls =
            it.status === "READY"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
              : it.status === "MANUAL"
                ? "border-amber-500/30 bg-amber-500/10 text-amber-800"
                : "border-border bg-muted text-muted-foreground";
          return (
            <div
              key={it.title}
              className="rounded-lg border border-border bg-card p-4 flex items-start gap-3"
            >
              <Icon className="size-4 shrink-0 mt-0.5 text-muted-foreground" />
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xs font-semibold">{it.title}</h2>
                  <span className={`rounded border px-2 py-0.5 text-[10px] font-medium ${badgeCls}`}>
                    {it.status}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{it.detail}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
