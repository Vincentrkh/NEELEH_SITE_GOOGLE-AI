import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLogTx } from "@/lib/events/dispatcher";
import {
  dispatchEmailNotification,
  isSmtpConfigured,
  validateSmtpConfig,
} from "@/lib/messaging";
import { PERMISSIONS } from "@/lib/permissions";
import { hasProductionAccess } from "@/lib/production-support-auth";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import { adminCommCreateSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasProductionAccess(user, PERMISSIONS.PRODUCTION_VIEW)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const sp = req.nextUrl.searchParams;
  const where: Record<string, unknown> = {};
  if (sp.get("companyId")) where.companyId = sp.get("companyId");
  if (sp.get("leadId")) where.leadId = sp.get("leadId");
  if (sp.get("requestId")) where.requestId = sp.get("requestId");
  if (sp.get("projectId")) where.projectId = sp.get("projectId");

  try {
    const comms = await withProductionSchema(() =>
      db.productionCommunicationLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: 100,
        include: { sentBy: { select: { id: true, name: true, nameEn: true } } },
      }),
    );
    const smtp = validateSmtpConfig();
    return NextResponse.json({
      ok: true,
      smtpConfigured: smtp.configured,
      smtpMode: smtp.mode,
      comms,
    });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/communications GET]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (
    !hasProductionAccess(user, [
      PERMISSIONS.PRODUCTION_MANAGE,
      PERMISSIONS.PRODUCTION_LEAD_MANAGE,
      PERMISSIONS.PRODUCTION_PROJECT_MANAGE,
    ])
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = adminCommCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 },
    );
  }

  const input = parsed.data;
  let deliveryStatus: "DRAFT" | "SENT" | "FAILED" | "NOT_CONFIGURED" | "LOGGED_MANUAL" =
    input.channel === "EMAIL" ? "DRAFT" : "LOGGED_MANUAL";
  let errorMessage: string | null = null;

  // Never fabricate email delivery — call real SMTP dispatcher and store truthful status.
  if (input.channel === "EMAIL" && input.sendNow) {
    if (!input.recipientEmail) {
      deliveryStatus = "FAILED";
      errorMessage = "Recipient email address is required to send EMAIL.";
    } else if (!validateSmtpConfig().configured) {
      const cfg = validateSmtpConfig();
      deliveryStatus = "NOT_CONFIGURED";
      errorMessage = `SMTP is not configured on this server (missing: ${cfg.missingVars.join(", ") || "SMTP credentials"}).`;
    } else {
      const sendRes = await dispatchEmailNotification({
        to: input.recipientEmail,
        subject: input.subject,
        text: input.body,
        studentName: input.recipientName || "Partner",
        division: "office",
        locale: input.locale,
      });
      if (sendRes.status === "SENT") {
        deliveryStatus = "SENT";
      } else if (sendRes.status === "NOT_CONFIGURED") {
        deliveryStatus = "NOT_CONFIGURED";
        errorMessage = "SMTP is not configured on this server.";
      } else {
        deliveryStatus = "FAILED";
        errorMessage = sendRes.error || "Email dispatch failed.";
      }
    }
  }

  try {
    const comm = await withProductionSchema(() =>
      db.$transaction(async (tx) => {
        const created = await tx.productionCommunicationLog.create({
          data: {
            companyId: input.companyId || null,
            contactId: input.contactId || null,
            leadId: input.leadId || null,
            requestId: input.requestId || null,
            proposalId: input.proposalId || null,
            projectId: input.projectId || null,
            channel: input.channel,
            visibility: input.visibility,
            templateKey: input.templateKey || null,
            recipientEmail: input.recipientEmail || null,
            subject: input.subject,
            body: input.body,
            deliveryStatus,
            errorMessage,
            sentById: user.id,
          },
          include: { sentBy: { select: { id: true, name: true, nameEn: true } } },
        });

        await tx.productionActivity.create({
          data: {
            companyId: created.companyId,
            contactId: created.contactId,
            leadId: created.leadId,
            requestId: created.requestId,
            proposalId: created.proposalId,
            projectId: created.projectId,
            actorId: user.id,
            kind: "COMMUNICATION_LOGGED",
            message: `${created.channel} logged (${created.deliveryStatus}): ${created.subject}`,
          },
        });

        if (created.leadId && created.channel !== "NOTE" && created.deliveryStatus === "SENT") {
          await tx.productionLead.update({
            where: { id: created.leadId },
            data: { lastContactedAt: new Date() },
          });
        }

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.communication.logged",
          entityType: "ProductionCommunicationLog",
          entityId: created.id,
          after: {
            channel: created.channel,
            visibility: created.visibility,
            deliveryStatus: created.deliveryStatus,
            templateKey: created.templateKey,
          },
        });

        return created;
      }),
    );

    return NextResponse.json(
      { ok: true, comm, smtpConfigured: isSmtpConfigured() },
      { status: 201 },
    );
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/communications POST]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
