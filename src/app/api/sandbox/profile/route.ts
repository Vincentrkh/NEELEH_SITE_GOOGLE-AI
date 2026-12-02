import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiMsg } from "@/lib/i18n";
import { normalizeSocialsInput } from "@/lib/socials";
import {
  buildCrossAccountForbiddenPayload,
  isOwnSandboxAccount,
  requireSandboxStudent,
  toSafeSandboxAccount,
} from "@/lib/sandbox-auth";

/**
 * GET /api/sandbox/profile/ — مشاهده مشخصات دانشجوی آزمایشی
 * PUT /api/sandbox/profile/ — بروزرسانی مشخصات مجاز دانشجو
 */
export async function GET(req: NextRequest) {
  const student = await requireSandboxStudent(req);
  if (!student) {
    return NextResponse.json(
      {
        error: await apiMsg(
          "احراز هویت سندباکس انجام نشده است (Authorization: Bearer <sandboxToken>)",
          "Sandbox authentication required",
        ),
      },
      { status: 401 },
    );
  }

  const requestedAccountId = new URL(req.url).searchParams.get("accountId")?.trim();
  if (!isOwnSandboxAccount(student.id, requestedAccountId)) {
    return NextResponse.json(
      buildCrossAccountForbiddenPayload("پروفایل", "profile"),
      { status: 403 },
    );
  }

  return NextResponse.json({
    ok: true,
    environment: "SANDBOX",
    profile: student,
  });
}

type UpdateProfileBody = {
  accountId?: string;
  name?: string;
  nameEn?: string | null;
  email?: string | null;
  field?: string | null;
  education?: string | null;
  bio?: string | null;
  telegram?: string | null;
  whatsapp?: string | null;
  eitaa?: string | null;
  bale?: string | null;
  instagram?: string | null;
  linkedin?: string | null;
};

async function handleProfileUpdate(req: NextRequest) {
  const student = await requireSandboxStudent(req);
  if (!student) {
    return NextResponse.json(
      { error: await apiMsg("احراز هویت سندباکس انجام نشده است", "Sandbox authentication required") },
      { status: 401 },
    );
  }

  let body: UpdateProfileBody;
  try {
    body = (await req.json()) as UpdateProfileBody;
  } catch {
    return NextResponse.json(
      { error: await apiMsg("بدنه JSON نامعتبر است", "Invalid JSON body") },
      { status: 400 },
    );
  }

  const requestedAccountId =
    (typeof body.accountId === "string" ? body.accountId.trim() : "") ||
    new URL(req.url).searchParams.get("accountId")?.trim();
  if (!isOwnSandboxAccount(student.id, requestedAccountId)) {
    return NextResponse.json(
      buildCrossAccountForbiddenPayload("پروفایل", "profile"),
      { status: 403 },
    );
  }

  const data: Record<string, string | null> = {};
  if (body.name !== undefined) {
    const trimmed = String(body.name ?? "").trim();
    if (trimmed.length < 3 || trimmed.length > 80) {
      return NextResponse.json(
        { error: await apiMsg("نام باید بین ۳ تا ۸۰ کاراکتر باشد", "Name must be 3–80 characters") },
        { status: 400 },
      );
    }
    data.name = trimmed;
  }
  if (body.nameEn !== undefined) {
    data.nameEn = body.nameEn ? String(body.nameEn).trim().slice(0, 80) || null : null;
  }
  if (body.email !== undefined) {
    data.email = body.email ? String(body.email).trim().slice(0, 120) || null : null;
  }
  if (body.field !== undefined) {
    data.field = body.field ? String(body.field).trim().slice(0, 120) || null : null;
  }
  if (body.education !== undefined) {
    data.education = body.education
      ? String(body.education).trim().slice(0, 120) || null
      : null;
  }
  if (body.bio !== undefined) {
    data.bio = body.bio ? String(body.bio).trim().slice(0, 600) || null : null;
  }

  const normalizedSocials = normalizeSocialsInput({
    telegram: body.telegram !== undefined ? body.telegram : student.telegram,
    whatsapp: body.whatsapp !== undefined ? body.whatsapp : student.whatsapp,
    eitaa: body.eitaa !== undefined ? body.eitaa : student.eitaa,
    bale: body.bale !== undefined ? body.bale : student.bale,
    instagram: body.instagram !== undefined ? body.instagram : student.instagram,
    linkedin: body.linkedin !== undefined ? body.linkedin : student.linkedin,
  });

  data.telegram = normalizedSocials.telegram;
  data.whatsapp = normalizedSocials.whatsapp;
  data.eitaa = normalizedSocials.eitaa;
  data.bale = normalizedSocials.bale;
  data.instagram = normalizedSocials.instagram;
  data.linkedin = normalizedSocials.linkedin;

  const updated = await db.sandboxAccount.update({
    where: { id: student.id },
    data,
  });

  return NextResponse.json({
    ok: true,
    environment: "SANDBOX",
    profile: toSafeSandboxAccount(updated),
  });
}

export async function PUT(req: NextRequest) {
  return handleProfileUpdate(req);
}

export async function PATCH(req: NextRequest) {
  return handleProfileUpdate(req);
}
