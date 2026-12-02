import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiMsg } from "@/lib/i18n";
import {
  buildCrossAccountForbiddenPayload,
  isOwnSandboxAccount,
  requireSandboxStudent,
} from "@/lib/sandbox-auth";

export const dynamic = "force-dynamic";

/**
 * GET /api/sandbox/messages/ — دریافت پیام‌های کارتابل دانشجوی آزمایشی
 * PATCH /api/sandbox/messages/ — علامت‌گذاری پیام‌ها به عنوان خوانده‌شده
 */
export async function GET(req: NextRequest) {
  const student = await requireSandboxStudent(req);
  if (!student) {
    return NextResponse.json(
      { error: await apiMsg("احراز هویت سندباکس انجام نشده است", "Sandbox authentication required") },
      { status: 401 },
    );
  }

  const requestedAccountId = new URL(req.url).searchParams.get("accountId")?.trim();
  if (!isOwnSandboxAccount(student.id, requestedAccountId)) {
    return NextResponse.json(
      buildCrossAccountForbiddenPayload("پیام‌ها", "messages"),
      { status: 403 },
    );
  }

  const messages = await db.sandboxMessage.findMany({
    where: { accountId: student.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const unreadCount = messages.filter((m) => !m.readAt).length;

  return NextResponse.json({
    ok: true,
    environment: "SANDBOX",
    unreadCount,
    total: messages.length,
    messages: messages.map((m) => ({
      id: m.id,
      courseId: m.courseId,
      title: m.title,
      body: m.body,
      category: m.category,
      readAt: m.readAt ? m.readAt.toISOString() : null,
      createdAt: m.createdAt.toISOString(),
    })),
  });
}

export async function PATCH(req: NextRequest) {
  const student = await requireSandboxStudent(req);
  if (!student) {
    return NextResponse.json(
      { error: await apiMsg("احراز هویت سندباکس انجام نشده است", "Sandbox authentication required") },
      { status: 401 },
    );
  }

  let body: { accountId?: string; messageId?: string; markAllRead?: boolean };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: await apiMsg("بدنه JSON نامعتبر است", "Invalid JSON body") },
      { status: 400 },
    );
  }

  const requestedAccountId =
    typeof body.accountId === "string" ? body.accountId.trim() : "";
  if (!isOwnSandboxAccount(student.id, requestedAccountId)) {
    return NextResponse.json(
      buildCrossAccountForbiddenPayload("پیام‌ها", "messages"),
      { status: 403 },
    );
  }

  const now = new Date();
  if (body.markAllRead) {
    const res = await db.sandboxMessage.updateMany({
      where: { accountId: student.id, readAt: null },
      data: { readAt: now },
    });
    return NextResponse.json({
      ok: true,
      environment: "SANDBOX",
      updatedCount: res.count,
      readAt: now.toISOString(),
    });
  }

  const messageId = String(body.messageId ?? "").trim();
  if (!messageId) {
    return NextResponse.json(
      { error: await apiMsg("شناسه پیام یا markAllRead الزامی است", "messageId or markAllRead is required") },
      { status: 400 },
    );
  }

  const existingMessage = await db.sandboxMessage.findUnique({
    where: { id: messageId },
    select: { id: true, accountId: true },
  });
  if (!existingMessage) {
    return NextResponse.json(
      { error: await apiMsg("پیام موردنظر یافت نشد", "Message not found") },
      { status: 404 },
    );
  }
  if (existingMessage.accountId !== student.id) {
    return NextResponse.json(
      buildCrossAccountForbiddenPayload("پیام", "message"),
      { status: 403 },
    );
  }

  const res = await db.sandboxMessage.updateMany({
    where: { id: messageId, accountId: student.id, readAt: null },
    data: { readAt: now },
  });

  return NextResponse.json({
    ok: true,
    environment: "SANDBOX",
    updatedCount: res.count,
    readAt: now.toISOString(),
  });
}
