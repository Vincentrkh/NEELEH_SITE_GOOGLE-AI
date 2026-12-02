import { createHash, randomBytes } from "crypto";
import type { NextRequest } from "next/server";
import { db } from "./db";

export const SANDBOX_ROLE = "SANDBOX_STUDENT" as const;

export const SANDBOX_STUDENT_PERMISSIONS = [
  "sandbox:profile.read",
  "sandbox:profile.write",
  "sandbox:courses.read",
  "sandbox:enrollment.read",
  "sandbox:enrollment.write",
  "sandbox:approval.self",
  "sandbox:dashboard.read",
  "sandbox:messages.read",
  "sandbox:messages.write",
  "sandbox:progress.read",
  "sandbox:progress.write",
  "sandbox:content.read",
] as const;

export const SANDBOX_TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export type SandboxStudentContext = {
  id: string;
  phone: string;
  name: string;
  nameEn: string | null;
  email: string | null;
  field: string | null;
  education: string | null;
  bio: string | null;
  telegram: string | null;
  whatsapp: string | null;
  eitaa: string | null;
  bale: string | null;
  instagram: string | null;
  linkedin: string | null;
  role: typeof SANDBOX_ROLE;
  permissions: readonly string[];
  isDemo: boolean;
  isAdmin: false;
  environment: "SANDBOX";
  createdAt: string;
};

export function hashSandboxToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function extractSandboxBearerToken(req: NextRequest): string | null {
  const auth = req.headers.get("authorization") ?? "";
  if (auth.toLowerCase().startsWith("bearer ")) {
    const token = auth.slice(7).trim();
    if (token.startsWith("sbx_") && token.length >= 20 && token.length <= 256) {
      return token;
    }
  }
  const alt = (req.headers.get("x-sandbox-token") ?? "").trim();
  if (alt.startsWith("sbx_") && alt.length >= 20 && alt.length <= 256) {
    return alt;
  }
  return null;
}

export async function createSandboxSession(accountId: string): Promise<{
  sandboxToken: string;
  expiresAt: Date;
}> {
  const sandboxToken = `sbx_${randomBytes(32).toString("base64url")}`;
  const tokenHash = hashSandboxToken(sandboxToken);
  const expiresAt = new Date(Date.now() + SANDBOX_TOKEN_TTL_MS);

  await db.sandboxSession.create({
    data: {
      accountId,
      tokenHash,
      expiresAt,
    },
  });

  return { sandboxToken, expiresAt };
}

export async function revokeSandboxSessions(accountId: string): Promise<void> {
  await db.sandboxSession.deleteMany({ where: { accountId } });
}

export function toSafeSandboxAccount(account: {
  id: string;
  phone: string;
  name: string;
  nameEn: string | null;
  email: string | null;
  field: string | null;
  education: string | null;
  bio: string | null;
  telegram: string | null;
  whatsapp: string | null;
  eitaa: string | null;
  bale: string | null;
  instagram: string | null;
  linkedin: string | null;
  isDemo: boolean;
  createdAt: Date;
}): SandboxStudentContext {
  return {
    id: account.id,
    phone: account.phone,
    name: account.name,
    nameEn: account.nameEn,
    email: account.email,
    field: account.field,
    education: account.education,
    bio: account.bio,
    telegram: account.telegram,
    whatsapp: account.whatsapp,
    eitaa: account.eitaa,
    bale: account.bale,
    instagram: account.instagram,
    linkedin: account.linkedin,
    role: SANDBOX_ROLE,
    permissions: SANDBOX_STUDENT_PERMISSIONS,
    isDemo: account.isDemo,
    isAdmin: false,
    environment: "SANDBOX",
    createdAt: account.createdAt.toISOString(),
  };
}

export async function requireSandboxStudent(
  req: NextRequest,
): Promise<SandboxStudentContext | null> {
  const token = extractSandboxBearerToken(req);
  if (!token) return null;

  const tokenHash = hashSandboxToken(token);
  const session = await db.sandboxSession.findUnique({
    where: { tokenHash },
    include: {
      account: {
        select: {
          id: true,
          phone: true,
          name: true,
          nameEn: true,
          email: true,
          field: true,
          education: true,
          bio: true,
          telegram: true,
          whatsapp: true,
          eitaa: true,
          bale: true,
          instagram: true,
          linkedin: true,
          isDemo: true,
          createdAt: true,
        },
      },
    },
  });

  if (!session) return null;
  if (session.expiresAt.getTime() <= Date.now()) {
    await db.sandboxSession.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }

  return toSafeSandboxAccount(session.account);
}

export function isOwnSandboxAccount(
  authenticatedStudentId: string,
  requestedAccountId?: string | null,
): boolean {
  const reqId = (requestedAccountId ?? "").trim();
  return !reqId || reqId === authenticatedStudentId;
}

export function buildCrossAccountForbiddenPayload(resourceLabelFa = "منبع درخواستی", resourceLabelEn = "requested resource") {
  return {
    ok: false,
    environment: "SANDBOX" as const,
    code: "CROSS_ACCOUNT_FORBIDDEN" as const,
    error: `دسترسی متقاطع رد شد (403): شما فقط مجاز به دسترسی به ${resourceLabelFa} حساب خودتان هستید.`,
    errorEn: `Cross-account access forbidden (403): You can only access your own ${resourceLabelEn}.`,
  };
}
