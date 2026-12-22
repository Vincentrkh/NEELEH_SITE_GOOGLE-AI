import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLogTx } from "@/lib/events/dispatcher";
import { PERMISSIONS, hasPermission } from "@/lib/permissions";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import { adminLeadUpdateSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const canManage =
    user.roles.includes("ADMIN") ||
    hasPermission(user.permissions, PERMISSIONS.PRODUCTION_MANAGE);
  if (!canManage) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!id || id.length > 80) {
    return NextResponse.json({ error: "Invalid lead ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = adminLeadUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    const result = await withProductionSchema(async () => {
      return db.$transaction(async (tx) => {
        const existing = await tx.productionLead.findUnique({
          where: { id },
          include: {
            requests: {
              select: { id: true },
              orderBy: { createdAt: "desc" },
              take: 1,
            },
          },
        });
        if (!existing) {
          return { notFound: true as const };
        }

        const data: Record<string, unknown> = {};
        if (parsed.data.status !== undefined) data.status = parsed.data.status;
        if (parsed.data.notes !== undefined) data.notes = parsed.data.notes || null;
        if (parsed.data.preferredContactMethod !== undefined) {
          data.preferredContactMethod = parsed.data.preferredContactMethod;
        }

        if (Object.keys(data).length === 0) {
          return { notFound: false as const, lead: existing };
        }

        const updated = await tx.productionLead.update({
          where: { id },
          data,
        });

        const changes: string[] = [];
        if (parsed.data.status && parsed.data.status !== existing.status) {
          changes.push(`status ${existing.status} → ${parsed.data.status}`);
        }
        if (
          parsed.data.preferredContactMethod &&
          parsed.data.preferredContactMethod !== existing.preferredContactMethod
        ) {
          changes.push(
            `contact method ${existing.preferredContactMethod} → ${parsed.data.preferredContactMethod}`,
          );
        }
        const notesChanged =
          parsed.data.notes !== undefined &&
          (parsed.data.notes || null) !== existing.notes;
        if (notesChanged) {
          changes.push("lead notes updated");
        }

        if (changes.length > 0) {
          await tx.productionActivity.create({
            data: {
              leadId: existing.id,
              companyId: existing.companyId,
              contactId: existing.contactId,
              requestId: existing.requests[0]?.id ?? null,
              actorId: user.id,
              kind: "LEAD_UPDATED",
              message: `Lead updated (${changes.join(", ")}).`,
            },
          });
        }

        // Redact raw notes text from AuditLog while preserving change visibility.
        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.lead.updated",
          entityType: "ProductionLead",
          entityId: id,
          before: {
            status: existing.status,
            preferredContactMethod: existing.preferredContactMethod,
            hasNotes: Boolean(existing.notes),
          },
          after: {
            ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
            ...(parsed.data.preferredContactMethod !== undefined
              ? { preferredContactMethod: parsed.data.preferredContactMethod }
              : {}),
            ...(notesChanged ? { notesChanged: true } : {}),
          },
        });

        return { notFound: false as const, lead: updated };
      });
    });

    if (result.notFound) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, lead: result.lead });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json(
        { ok: false, error: err.message, code: err.code },
        { status: 503 },
      );
    }
    console.error("[dashboard/production-support/leads/[id] PATCH]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
