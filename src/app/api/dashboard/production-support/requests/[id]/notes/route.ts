import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/events/dispatcher";
import { PERMISSIONS, hasPermission } from "@/lib/permissions";
import { adminNoteCreateSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function POST(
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
    return NextResponse.json({ error: "Invalid request ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = adminNoteCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid note." },
      { status: 400 },
    );
  }

  const existing = await db.productionRequest.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Request not found" }, { status: 404 });
  }

  const note = await db.productionActivity.create({
    data: {
      requestId: id,
      actorId: user.id,
      kind: "NOTE",
      message: parsed.data.message,
    },
    include: {
      actor: { select: { id: true, name: true, nameEn: true } },
    },
  });

  await recordAuditLog({
    actorId: user.id,
    action: "production.note.created",
    entityType: "ProductionActivity",
    entityId: note.id,
    after: { requestId: id },
  });

  return NextResponse.json({ ok: true, note });
}
