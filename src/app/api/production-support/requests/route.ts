import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  extractCompanyDomain,
  generateProductionCode,
  normalizeBusinessEmail,
  SERVICE_CATEGORY_LABELS,
} from "@/lib/domain/production-support";
import { emitDomainEvent, recordAuditLogTx } from "@/lib/events/dispatcher";
import { dispatchEmailNotification } from "@/lib/messaging";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import {
  checkSlidingRateLimit,
  extractClientIp,
  forwardLeadToCrmWebhook,
  verifyTurnstileToken,
} from "@/lib/security";
import { buildProductionIntakeSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

const DUPLICATE_WINDOW_MS = 5 * 60_000;

export async function POST(req: NextRequest) {
  const ip = extractClientIp(req.headers);

  // Dual sliding-window rate limits per IP (in-memory; see data-handling disclosures)
  const perMinute = checkSlidingRateLimit("prod-intake:1m", ip, 4, 60_000);
  if (!perMinute.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(perMinute.retryAfterSec) } },
    );
  }
  const perTenMin = checkSlidingRateLimit("prod-intake:10m", ip, 12, 10 * 60_000);
  if (!perTenMin.allowed) {
    return NextResponse.json(
      { ok: false, error: "Submission limit reached. Please try again later." },
      { status: 429, headers: { "Retry-After": String(perTenMin.retryAfterSec) } },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const rawLocale =
    typeof body === "object" && body !== null && "locale" in body
      ? String((body as Record<string, unknown>).locale)
      : "en";
  const locale = rawLocale === "fa" ? "fa" : "en";
  const schema = buildProductionIntakeSchema(locale);
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      {
        ok: false,
        error:
          locale === "fa"
            ? "اطلاعات ارسالی ناقص یا نامعتبر است. لطفاً فیلدهای مشخص‌شده را بررسی کنید."
            : "Some fields are missing or invalid. Please review the highlighted fields.",
        fieldErrors,
      },
      { status: 400 },
    );
  }

  const input = parsed.data;

  // Honeypot trap: pretend success without storing spam
  if (input.websiteTrap && input.websiteTrap.trim().length > 0) {
    return NextResponse.json({
      ok: true,
      referenceCode: "PS-RECEIVED",
    });
  }

  // Optional Turnstile verification (active only when valid Turnstile keys are configured)
  const turnstile = await verifyTurnstileToken(input.turnstileToken, ip);
  if (!turnstile.ok) {
    return NextResponse.json(
      {
        ok: false,
        error:
          locale === "fa"
            ? "تأیید امنیتی ناموفق بود. لطفاً دوباره تلاش کنید."
            : "Security verification failed. Please retry the challenge.",
      },
      { status: 400 },
    );
  }

  const now = new Date();
  const duplicateSince = new Date(now.getTime() - DUPLICATE_WINDOW_MS);
  const expectedDeadlineDate = new Date(input.expectedDeadline);
  const sourceValue = (input.source || `web:${locale}:start-project`).slice(0, 80);
  const companyWebsite = input.companyWebsite ? input.companyWebsite.trim() : null;
  const budgetRange = input.budgetRange ? input.budgetRange : null;
  const preferredTimezone = input.preferredTimezone ? input.preferredTimezone.trim() : null;
  const normalizedEmail = normalizeBusinessEmail(input.businessEmail);
  const companyDomain = extractCompanyDomain(normalizedEmail, companyWebsite);

  let referenceCode = generateProductionCode("PS");

  try {
    const result = await withProductionSchema(async () => {
      // Prevent accidental duplicate submissions within 5 minutes
      const existingRecent = await db.productionRequest.findFirst({
        where: {
          serviceCategory: input.requestedService,
          softwareAndVersion: input.softwareAndVersion,
          projectDescription: input.projectDescription,
          createdAt: { gte: duplicateSince },
          lead: {
            OR: [
              { normalizedEmail },
              { businessEmail: input.businessEmail },
            ],
          },
        },
        orderBy: { createdAt: "desc" },
        select: { id: true, referenceCode: true, leadId: true },
      });

      if (existingRecent) {
        return {
          duplicatePrevented: true as const,
          leadId: existingRecent.leadId,
          requestId: existingRecent.id,
          referenceCode: existingRecent.referenceCode,
        };
      }

      // Ensure referenceCode uniqueness before transaction
      for (let attempt = 0; attempt < 5; attempt++) {
        const exists = await db.productionRequest.findUnique({
          where: { referenceCode },
          select: { id: true },
        });
        if (!exists) break;
        referenceCode = generateProductionCode("PS");
      }

      const created = await db.$transaction(async (tx) => {
        const lead = await tx.productionLead.create({
          data: {
            contactName: input.contactName,
            companyName: input.companyName,
            businessEmail: input.businessEmail,
            normalizedEmail,
            companyDomain,
            companyCountry: input.companyCountry,
            companyWebsite,
            preferredContactMethod: input.preferredContactMethod,
            source: sourceValue,
            locale,
            status: "NEW",
            consentProcessingAt: now,
            authorizedConfirmedAt: now,
          },
          select: { id: true },
        });

        const request = await tx.productionRequest.create({
          data: {
            referenceCode,
            leadId: lead.id,
            serviceCategory: input.requestedService,
            softwareAndVersion: input.softwareAndVersion,
            projectCountry: input.projectCountry,
            projectStatus: input.projectStatus,
            expectedDeadline: expectedDeadlineDate,
            estimatedWorkScope: input.estimatedWorkScope,
            budgetRange,
            preferredTimezone,
            projectDescription: input.projectDescription,
            workflowStatus: "NEW",
            locale,
            consentProcessingAt: now,
            authorizedConfirmedAt: now,
          },
          select: { id: true, referenceCode: true },
        });

        await tx.productionActivity.create({
          data: {
            requestId: request.id,
            leadId: lead.id,
            actorId: null,
            kind: "CREATED",
            message: `Initial intake submitted via ${sourceValue}.`,
            fromStatus: null,
            toStatus: "NEW",
          },
        });

        await recordAuditLogTx(tx, {
          actorId: null,
          action: "production.request.created",
          entityType: "ProductionRequest",
          entityId: request.id,
          after: {
            referenceCode: request.referenceCode,
            leadId: lead.id,
            serviceCategory: input.requestedService,
            companyCountry: input.companyCountry,
            projectCountry: input.projectCountry,
            budgetRange,
            preferredTimezone,
            locale,
          },
        });

        return { leadId: lead.id, requestId: request.id, referenceCode: request.referenceCode };
      });

      return { duplicatePrevented: false as const, ...created };
    });

    if (result.duplicatePrevented) {
      return NextResponse.json({
        ok: true,
        duplicatePrevented: true,
        referenceCode: result.referenceCode,
      });
    }

    const serviceLabel = SERVICE_CATEGORY_LABELS[input.requestedService];

    await emitDomainEvent({
      name: "production.request.created",
      entityType: "ProductionRequest",
      entityId: result.requestId,
      payload: {
        referenceCode: result.referenceCode,
        serviceCategory: input.requestedService,
        companyName: input.companyName,
        companyCountry: input.companyCountry,
        projectCountry: input.projectCountry,
        locale,
      },
    }).catch(() => {});

    // Optional HTTPS-only webhook notification (no-op when CRM_WEBHOOK_URL is unset)
    forwardLeadToCrmWebhook({
      event: "production.request.created",
      referenceCode: result.referenceCode,
      companyName: input.companyName,
      companyCountry: input.companyCountry,
      projectCountry: input.projectCountry,
      serviceCategory: input.requestedService,
      locale,
    }).catch(() => {});

    // Optional non-blocking SMTP notifications (no-op when SMTP env vars are unset)
    const notifyTo =
      process.env.PRODUCTION_NOTIFY_EMAIL?.trim() || process.env.SMTP_USER?.trim() || "";

    const requesterSubject =
      locale === "fa"
        ? `تأیید ثبت درخواست پشتیبانی تولید (${result.referenceCode})`
        : `Production Support Request Received (${result.referenceCode})`;
    const requesterBody =
      locale === "fa"
        ? `درخواست اولیه شما برای «${serviceLabel.fa}» با کد رهگیری ${result.referenceCode} ثبت شد.\n\nدرخواست شما در صف بررسی امکان‌سنجی فنی دفتر نیله قرار گرفته است. لطفاً این کد رهگیری را برای مکاتبات بعدی نگه دارید و در این مرحله هیچ فایل محرمانه‌ای ارسال نکنید.`
        : `Your initial project brief for "${serviceLabel.en}" has been logged under reference code ${result.referenceCode}.\n\nEach request undergoes a structured technical feasibility review before any written scope or proposal is prepared. Please keep this reference code for future correspondence and do not email confidential drawings until an NDA and secure exchange channel are agreed.`;

    const [ackRes, opsRes] = await Promise.all([
      dispatchEmailNotification({
        to: input.businessEmail,
        subject: requesterSubject,
        text: requesterBody,
        studentName: input.contactName,
        division: "office",
        locale,
      }).catch(() => ({ status: "FAILED" as const })),
      notifyTo
        ? dispatchEmailNotification({
            to: notifyTo,
            subject: `[Production Support] New request ${result.referenceCode} — ${input.companyName}`,
            text: [
              `Reference: ${result.referenceCode}`,
              `Company: ${input.companyName} (${input.companyCountry})`,
              `Project Country: ${input.projectCountry}`,
              `Service: ${serviceLabel.en}`,
              `Software: ${input.softwareAndVersion}`,
              budgetRange ? `Budget range: ${budgetRange}` : null,
              preferredTimezone ? `Preferred timezone: ${preferredTimezone}` : null,
              `Locale: ${locale}`,
              ``,
              `Review the full brief inside the authenticated CRM dashboard.`,
            ]
              .filter((line): line is string => line !== null)
              .join("\n"),
            studentName: "Neeleh Office",
            division: "office",
            locale: "en",
          }).catch(() => ({ status: "FAILED" as const }))
        : Promise.resolve({ status: "NOT_CONFIGURED" as const }),
    ]);

    await db.productionActivity
      .create({
        data: {
          requestId: result.requestId,
          actorId: null,
          kind: "NOTE",
          message: `Email notification status — requester: ${ackRes.status}, operator: ${opsRes.status}.`,
        },
      })
      .catch(() => {});

    // Return only the public tracking code — never expose internal database IDs or SMTP config
    return NextResponse.json({
      ok: true,
      referenceCode: result.referenceCode,
      duplicatePrevented: false,
    });
  } catch (err) {
    console.error("[production-support/requests POST]", err);
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json(
        {
          ok: false,
          error:
            locale === "fa"
              ? "سرویس ثبت درخواست موقتاً در حال تکمیل بروزرسانی دیتابیس است. لطفاً کمی بعد دوباره تلاش کنید."
              : "Project intake is temporarily unavailable while the database update completes. Please retry shortly.",
        },
        { status: 503 },
      );
    }
    return NextResponse.json(
      {
        ok: false,
        error:
          locale === "fa"
            ? "خطای داخلی در ثبت درخواست رخ داد. لطفاً بعداً دوباره تلاش کنید."
            : "An error occurred while saving your request. Please try again shortly.",
      },
      { status: 500 },
    );
  }
}
