import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

const ALLOWED_SVG_PATH = /^\/images\/(?:(?:posts|courses)\/[a-z0-9-]+\.svg|tier-[a-z-]+\.svg)$/;
const PUBLIC_IMAGES_DIR = path.resolve(process.cwd(), "public", "images");

export async function GET(req: NextRequest) {
  const src = req.nextUrl.searchParams.get("src")?.trim() ?? "";
  const theme = req.nextUrl.searchParams.get("theme") === "dark" ? "dark" : "light";

  if (!ALLOWED_SVG_PATH.test(src)) {
    return NextResponse.json({ error: "Invalid SVG path" }, { status: 400 });
  }

  const relativePath = src.replace(/^\/images\//, "");
  const resolvedPath = path.resolve(PUBLIC_IMAGES_DIR, relativePath);

  if (!resolvedPath.startsWith(PUBLIC_IMAGES_DIR + path.sep)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const rawSvg = await readFile(resolvedPath, "utf8");
    const themedSvg = rawSvg.replace(/<svg\b([^>]*)>/i, (_match, attrs: string) => {
      if (/\bclass\s*=/.test(attrs)) {
        return `<svg${attrs.replace(/\bclass\s*=\s*(["'])[^"']*\1/, `class="${theme}"`)}>`;
      }
      return `<svg class="${theme}"${attrs}>`;
    });

    return new NextResponse(themedSvg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "SVG not found" }, { status: 404 });
  }
}
