import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { consumeMagicLoginToken, setSessionCookie } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * GET /auth/verify/?token=...
 * اعتبارسنجی یک‌بارمصرف توکن لینک جادویی، صدور کوکی نشست و هدایت امن به پنل کاربری.
 */
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token")?.trim() || "";
  const userId = consumeMagicLoginToken(token);

  if (!userId) {
    return NextResponse.redirect(new URL("/login/?magic=invalid", req.url));
  }

  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
      userRoles: {
        select: { role: { select: { name: true } } },
      },
    },
  });

  if (!user) {
    return NextResponse.redirect(new URL("/login/?magic=invalid", req.url));
  }

  await setSessionCookie(user.id);

  const roles = user.userRoles.map((ur) => ur.role.name);
  const dest =
    roles.includes("ADMIN") || roles.includes("EDITOR") ? "/dashboard/" : "/panel/";

  return NextResponse.redirect(new URL(dest, req.url));
}
