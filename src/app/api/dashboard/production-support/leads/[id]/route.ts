import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/events/dispatcher";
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

  let existing;
  try {
    existing = await withProductionSchema(() =>
      db.productionLead.findUnique({
        where: { id },
        include: { requests: { select: { id: true }, take: 5 } },
      }),
    );
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json(
        { ok: false, error: err.message, code: err.code },
        { status: 503 },
      );
    }
    throw err;
  }
  if (!existing) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.status !== undefined) data.status = parsed.data.status;
  if (parsed.data.notes !== undefined) data.notes = parsed.data.notes || null;
  if (parsed.data.preferredContactMethod !== undefined) {
    data.preferredContactMethod = parsed.data.preferredContactMethod;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ ok: true, lead: existing });
  }

  const updated = await db.productionLead.update({
    where: { id },
    data,
  });

  if (existing.requests[0]) {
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
    if (parsed.data.notes !== undefined && parsed.data.notes !== existing.notes) {
      changes.push("lead notes updated");
    }
    if (changes.length > 0) {
      await db.productionActivity.create({
        data: {
          requestId: existing.requests[0].id,
          actorId: user.id,
          kind: "LEAD_UPDATED",
          message: `Lead updated (${changes.join(", ")}).`,
        },
      });
    }
  }

  await recordAuditLog({
    actorId: user.id,
    action: "production.lead.updated",
    entityType: "ProductionLead",
    entityId: id,
    before: {
      status: existing.status,
      preferredContactMethod: existing.preferredContactMethod,
    },
    after: data,
  });

  return NextResponse.json({ ok: true, lead: updated });
}
