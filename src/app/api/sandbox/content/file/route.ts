import { NextRequest, NextResponse } from "next/server";
import { apiMsg } from "@/lib/i18n";
import { requireSandboxStudent } from "@/lib/sandbox-auth";
import {
  readSandboxAssetBuffer,
  verifySandboxCourseContentAccess,
  type SandboxAssetKind,
} from "@/lib/sandbox-content";

export const dynamic = "force-dynamic";

function parseByteRange(
  rangeHeader: string | null,
  totalBytes: number,
): { start: number; end: number } | "INVALID" | null {
  if (!rangeHeader) return null;
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) return "INVALID";

  const [, rawStart, rawEnd] = match;
  if (!rawStart && !rawEnd) return "INVALID";

  let start = 0;
  let end = totalBytes - 1;

  if (rawStart && rawEnd) {
    start = Number.parseInt(rawStart, 10);
    end = Number.parseInt(rawEnd, 10);
  } else if (rawStart) {
    start = Number.parseInt(rawStart, 10);
  } else if (rawEnd) {
    const suffixLength = Number.parseInt(rawEnd, 10);
    if (!Number.isFinite(suffixLength) || suffixLength <= 0) return "INVALID";
    start = Math.max(0, totalBytes - suffixLength);
  }

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    end >= totalBytes ||
    start > end
  ) {
    return "INVALID";
  }

  return { start, end };
}

/**
 * GET /api/sandbox/content/file/?asset=pdf|video&courseSlug=...&enrollmentId=...
 * سرو فایل واقعی PDF یا ویدئوی MP4 پس از بررسی مالکیت دانشجو و پرداخت/تأیید ثبت‌نام (CONFIRMED + PAID).
 */
export async function GET(req: NextRequest) {
  const student = await requireSandboxStudent(req);
  if (!student) {
    return NextResponse.json(
      {
        ok: false,
        environment: "SANDBOX",
        error: await apiMsg(
          "احراز هویت سندباکس انجام نشده است",
          "Sandbox authentication required",
        ),
      },
      { status: 401 },
    );
  }

  const url = new URL(req.url);
  const rawAsset = (url.searchParams.get("asset") ?? "").trim().toLowerCase();
  if (rawAsset !== "pdf" && rawAsset !== "video") {
    return NextResponse.json(
      {
        ok: false,
        environment: "SANDBOX",
        error: await apiMsg(
          "نوع فایل نامعتبر است؛ مقدار asset باید pdf یا video باشد.",
          "Invalid asset parameter; expected 'pdf' or 'video'.",
        ),
      },
      { status: 400 },
    );
  }
  const asset: SandboxAssetKind = rawAsset;

  const requestedAccountId = url.searchParams.get("accountId")?.trim();
  const enrollmentId = url.searchParams.get("enrollmentId")?.trim();
  const courseSlug = url.searchParams.get("courseSlug")?.trim();

  const access = await verifySandboxCourseContentAccess(student.id, {
    requestedAccountId,
    enrollmentId,
    courseSlug,
  });

  if (!access.allowed) {
    return NextResponse.json(
      {
        ok: false,
        environment: "SANDBOX",
        code: access.code,
        error: await apiMsg(access.messageFa, access.messageEn),
      },
      { status: access.status },
    );
  }

  const { buffer, mimeType, downloadName } = await readSandboxAssetBuffer(asset);
  const totalBytes = buffer.length;
  const range = parseByteRange(req.headers.get("range"), totalBytes);

  if (range === "INVALID") {
    return new NextResponse(null, {
      status: 416,
      headers: {
        "Content-Range": `bytes */${totalBytes}`,
      },
    });
  }

  const baseHeaders: Record<string, string> = {
    "Content-Type": mimeType,
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-store, private",
    "X-Content-Type-Options": "nosniff",
    "Content-Disposition": `inline; filename="${downloadName}"`,
  };

  if (range) {
    const chunk = buffer.subarray(range.start, range.end + 1);
    return new NextResponse(new Uint8Array(chunk), {
      status: 206,
      headers: {
        ...baseHeaders,
        "Content-Range": `bytes ${range.start}-${range.end}/${totalBytes}`,
        "Content-Length": String(chunk.length),
      },
    });
  }

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      ...baseHeaders,
      "Content-Length": String(totalBytes),
    },
  });
}
