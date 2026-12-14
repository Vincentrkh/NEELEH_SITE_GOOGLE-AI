import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { apiMsg } from "@/lib/i18n";
import { isValidFeedbackStatus } from "@/lib/academy-tour-feedback";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await requirePermission("registration.update");
  if (!user) {
    return NextResponse.json(
      { error: await apiMsg("دسترسی مجاز نیست", "Not authorized") },
      { status: 403 },
    );
  }

  const { id } = await params;
  if (!id) {
    return NextResponse.json(
      { error: await apiMsg("شناسه نامعتبر است", "Invalid ID") },
      { status: 400 },
    );
  }

  let body: { status?: unknown; adminNote?: unknown };
  try {
    body = (await req.json()) as { status?: unknown; adminNote?: unknown };
  } catch {
    return NextResponse.json(
      { error: await apiMsg("درخواست نامعتبر است", "Invalid JSON") },
      { status: 400 },
    );
  }

  const data: { status?: string; adminNote?: string | null } = {};

  if (body.status !== undefined) {
    if (!isValidFeedbackStatus(body.status)) {
      return NextResponse.json(
        { error: await apiMsg("وضعیت نامعتبر است", "Invalid status") },
        { status: 400 },
      );
    }
    data.status = body.status;
  }

  if (body.adminNote !== undefined) {
    data.adminNote =
      typeof body.adminNote === "string"
        ? body.adminNote.trim().slice(0, 1000) || null
        : null;
  }

  try {
    const updated = await db.academyTestFeedback.update({
      where: { id },
      data,
    });
    return NextResponse.json({ ok: true, item: updated });
  } catch {
    return NextResponse.json(
      { error: await apiMsg("بازخورد یافت نشد", "Feedback not found") },
      { status: 404 },
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await requirePermission("registration.delete");
  if (!user) {
    return NextResponse.json(
      { error: await apiMsg("دسترسی مجاز نیست", "Not authorized") },
      { status: 403 },
    );
  }

  const { id } = await params;
  try {
    await db.academyTestFeedback.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: await apiMsg("بازخورد یافت نشد", "Feedback not found") },
      { status: 404 },
    );
  }
}
