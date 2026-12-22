import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLogTx } from "@/lib/events/dispatcher";
import { PERMISSIONS } from "@/lib/permissions";
import {
  hasProductionAccess,
  validateProductionAssignee,
} from "@/lib/production-support-auth";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import { adminLeadUpdateSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasProductionAccess(user, PERMISSIONS.PRODUCTION_VIEW)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!id || id.length > 80) {
    return NextResponse.json({ error: "Invalid lead ID" }, { status: 400 });
  }

  try {
    const lead = await withProductionSchema(() =>
      db.productionLead.findUnique({
        where: { id },
        include: {
          owner: { select: { id: true, name: true, nameEn: true } },
          company: { select: { id: true, name: true, country: true, companyDomain: true } },
          contact: { select: { id: true, fullName: true, businessEmail: true, roleTitle: true } },
          requests: {
            where: { archivedAt: null },
            orderBy: { createdAt: "desc" },
            include: {
              proposals: {
                where: { archivedAt: null },
                select: {
                  id: true,
                  proposalNumber: true,
                  status: true,
                  proposedPrice: true,
                  currency: true,
                },
              },
            },
          },
          comms: {
            orderBy: { createdAt: "desc" },
            take: 50,
            include: { sentBy: { select: { id: true, name: true, nameEn: true } } },
          },
          activities: {
            orderBy: { createdAt: "desc" },
            take: 80,
            include: { actor: { select: { id: true, name: true, nameEn: true } } },
          },
        },
      }),
    );

    if (!lead) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, lead });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/leads/[id] GET]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (
    !hasProductionAccess(user, [
      PERMISSIONS.PRODUCTION_LEAD_MANAGE,
      PERMISSIONS.PRODUCTION_MANAGE,
    ])
  ) {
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

  const input = parsed.data;
  const now = new Date();

  try {
    const result = await withProductionSchema(() =>
      db.$transaction(async (tx) => {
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
        if (!existing) return { status: 404 as const, error: "Lead not found" };

        if (input.ownerId !== undefined && input.ownerId) {
          const check = await validateProductionAssignee(tx, input.ownerId);
          if (!check.ok) {
            return { status: 400 as const, error: check.reason, code: check.code };
          }
        }

        const data: Record<string, unknown> = {};
        if (input.status !== undefined) data.status = input.status;
        if (input.salesStage !== undefined) {
          data.salesStage = input.salesStage;
          if (input.salesStage === "WON" && !existing.convertedAt) {
            data.convertedAt = now;
            if (!input.status) data.status = "CONVERTED";
          }
        }
        if (input.leadScore !== undefined) data.leadScore = input.leadScore;
        if (input.qualificationStatus !== undefined) {
          data.qualificationStatus = input.qualificationStatus;
        }
        if (input.ownerId !== undefined) data.ownerId = input.ownerId || null;
        if (input.companyId !== undefined) data.companyId = input.companyId || null;
        if (input.contactId !== undefined) data.contactId = input.contactId || null;
        if (input.nextFollowUpAt !== undefined) {
          data.nextFollowUpAt = input.nextFollowUpAt ? new Date(input.nextFollowUpAt) : null;
        }
        if (input.lastContactedAt !== undefined) {
          data.lastContactedAt = input.lastContactedAt
            ? new Date(input.lastContactedAt)
            : null;
        }
        if (input.lostReason !== undefined) data.lostReason = input.lostReason || null;
        if (input.notes !== undefined) data.notes = input.notes || null;
        if (input.preferredContactMethod !== undefined) {
          data.preferredContactMethod = input.preferredContactMethod;
        }
        if (input.archived === true) data.archivedAt = now;
        if (input.archived === false) data.archivedAt = null;

        if (Object.keys(data).length === 0) {
          return { status: 200 as const, lead: existing };
        }

        const updated = await tx.productionLead.update({
          where: { id },
          data,
          include: {
            owner: { select: { id: true, name: true, nameEn: true } },
            company: { select: { id: true, name: true } },
          },
        });

        const stageChanged =
          input.salesStage !== undefined && input.salesStage !== existing.salesStage;
        const changes: string[] = [];
        if (input.status && input.status !== existing.status) {
          changes.push(`status ${existing.status} → ${input.status}`);
        }
        if (stageChanged) {
          changes.push(`sales stage ${existing.salesStage} → ${input.salesStage}`);
        }
        if (input.qualificationStatus && input.qualificationStatus !== existing.qualificationStatus) {
          changes.push(`qualification ${existing.qualificationStatus} → ${input.qualificationStatus}`);
        }
        if (input.ownerId !== undefined && (input.ownerId || null) !== existing.ownerId) {
          changes.push("owner updated");
        }
        if (input.companyId !== undefined && (input.companyId || null) !== existing.companyId) {
          changes.push("company link updated");
        }
        if (input.nextFollowUpAt !== undefined) {
          changes.push("follow-up date updated");
        }
        const notesChanged =
          input.notes !== undefined && (input.notes || null) !== existing.notes;
        if (notesChanged) changes.push("lead notes updated");

        if (changes.length > 0) {
          await tx.productionActivity.create({
            data: {
              leadId: existing.id,
              companyId: updated.companyId,
              contactId: updated.contactId,
              requestId: existing.requests[0]?.id ?? null,
              actorId: user.id,
              kind: stageChanged ? "LEAD_STAGE_CHANGE" : "LEAD_UPDATED",
              fromStatus: stageChanged ? existing.salesStage : existing.status,
              toStatus: stageChanged ? input.salesStage : updated.status,
              message: `Lead updated (${changes.join(", ")}).`,
            },
          });
        }

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.lead.updated",
          entityType: "ProductionLead",
          entityId: id,
          before: {
            status: existing.status,
            salesStage: existing.salesStage,
            ownerId: existing.ownerId,
            hasNotes: Boolean(existing.notes),
          },
          after: {
            status: updated.status,
            salesStage: updated.salesStage,
            ownerId: updated.ownerId,
            ...(notesChanged ? { notesChanged: true } : {}),
          },
        });

        return { status: 200 as const, lead: updated };
      }),
    );

    if (result.status !== 200) {
      return NextResponse.json(
        {
          ok: false,
          error: result.error,
          ...("code" in result && result.code ? { code: result.code } : {}),
        },
        { status: result.status },
      );
    }

    return NextResponse.json({ ok: true, lead: result.lead });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/leads/[id] PATCH]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
