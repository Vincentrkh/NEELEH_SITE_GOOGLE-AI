import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateProductionCode } from "@/lib/domain/production-support";
import { emitDomainEvent, recordAuditLog } from "@/lib/events/dispatcher";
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

export async function POST(req: NextRequest) {
  const ip = extractClientIp(req.headers);

  // Dual sliding-window rate limits per IP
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
  const expectedDeadlineDate = new Date(input.expectedDeadline);
  const sourceValue = (input.source || `web:${locale}:start-project`).slice(0, 80);

  let referenceCode = generateProductionCode("PS");

  try {
    const created = await withProductionSchema(async () => {
      // Ensure referenceCode uniqueness before transaction
      for (let attempt = 0; attempt < 5; attempt++) {
        const exists = await db.productionRequest.findUnique({
          where: { referenceCode },
          select: { id: true },
        });
        if (!exists) break;
        referenceCode = generateProductionCode("PS");
      }

      return db.$transaction(async (tx) => {
        const lead = await tx.productionLead.create({
          data: {
            contactName: input.contactName,
            companyName: input.companyName,
            businessEmail: input.businessEmail,
            companyCountry: input.companyCountry,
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
            actorId: null,
            kind: "CREATED",
            message: `Initial intake submitted via ${sourceValue}.`,
            fromStatus: null,
            toStatus: "NEW",
          },
        });

        return { leadId: lead.id, requestId: request.id, referenceCode: request.referenceCode };
      });
    });

    await recordAuditLog({
      actorId: null,
      action: "production.request.created",
      entityType: "ProductionRequest",
      entityId: created.requestId,
      after: {
        referenceCode: created.referenceCode,
        leadId: created.leadId,
        serviceCategory: input.requestedService,
        companyCountry: input.companyCountry,
        projectCountry: input.projectCountry,
        locale,
      },
    });

    await emitDomainEvent({
      name: "production.request.created",
      entityType: "ProductionRequest",
      entityId: created.requestId,
      payload: {
        referenceCode: created.referenceCode,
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
      referenceCode: created.referenceCode,
      companyName: input.companyName,
      companyCountry: input.companyCountry,
      projectCountry: input.projectCountry,
      serviceCategory: input.requestedService,
      locale,
    }).catch(() => {});

    // Return only the public tracking code — never expose internal database IDs
    return NextResponse.json({
      ok: true,
      referenceCode: created.referenceCode,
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
