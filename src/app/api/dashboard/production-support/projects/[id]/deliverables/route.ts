import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLogTx } from "@/lib/events/dispatcher";
import { PERMISSIONS } from "@/lib/permissions";
import { hasProductionAccess } from "@/lib/production-support-auth";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import { adminDeliverableCreateSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (
    !hasProductionAccess(user, [
      PERMISSIONS.PRODUCTION_PROJECT_MANAGE,
      PERMISSIONS.PRODUCTION_MANAGE,
    ])
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id: projectId } = await context.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = adminDeliverableCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 },
    );
  }

  const input = parsed.data;

  try {
    const result = await withProductionSchema(() =>
      db.$transaction(async (tx) => {
        const project = await tx.productionProject.findUnique({
          where: { id: projectId },
          select: { id: true, companyId: true, sourceRequestId: true, projectCode: true },
        });
        if (!project) return { status: 404 as const, error: "Project not found." };

        const deliverable = await tx.productionDeliverable.create({
          data: {
            projectId,
            title: input.title,
            fileFormat: input.fileFormat,
            specification: input.specification || null,
            revisionLabel: input.revisionLabel,
            required: input.required,
            clientVisible: input.clientVisible,
            qcStatus: "PENDING",
          },
        });

        await tx.productionActivity.create({
          data: {
            projectId,
            companyId: project.companyId,
            requestId: project.sourceRequestId,
            actorId: user.id,
            kind: "DELIVERABLE_CREATED",
            toStatus: "PENDING",
            message: `Deliverable "${deliverable.title}" (${deliverable.fileFormat}) added to ${project.projectCode}.`,
          },
        });

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.deliverable.created",
          entityType: "ProductionDeliverable",
          entityId: deliverable.id,
          after: {
            projectId,
            title: deliverable.title,
            fileFormat: deliverable.fileFormat,
            required: deliverable.required,
          },
        });

        return { status: 201 as const, deliverable };
      }),
    );

    if (result.status !== 201) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, deliverable: result.deliverable }, { status: 201 });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/projects/[id]/deliverables POST]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
