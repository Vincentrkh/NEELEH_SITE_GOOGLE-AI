import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import {
  getTehranClock,
  isIgnoredTrackingPath,
  normalizeTrackedPath,
  parseOriginInfo,
} from "@/lib/analytics";

const trackPageSchema = z.object({
  type: z.literal("pageview").optional(),
  path: z.string().min(1).max(300),
  fromPath: z.string().max(300).optional().nullable(),
  referrerUrl: z.string().max(500).optional().nullable(),
  sessionKey: z
    .string()
    .regex(/^[a-zA-Z0-9_-]{6,64}$/)
    .optional()
    .nullable(),
  deviceType: z.enum(["desktop", "mobile", "tablet"]).optional(),
  lang: z.enum(["fa", "en"]).optional(),
});

const trackEventSchema = z.object({
  type: z.literal("event"),
  eventName: z.enum([
    "cta_click",
    "form_submit",
    "course_view",
    "pdf_download",
    "b2b_lead",
    "language_switch",
  ]),
  label: z.string().max(120).optional(),
  path: z.string().max(300).optional(),
  meta: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
  sessionKey: z
    .string()
    .regex(/^[a-zA-Z0-9_-]{6,64}$/)
    .optional()
    .nullable(),
  deviceType: z.enum(["desktop", "mobile", "tablet"]).optional(),
  lang: z.enum(["fa", "en"]).optional(),
});

// Lightweight sliding-window per-IP throttle to prevent abusive DB flooding
const ipHits = new Map<string, { count: number; resetAt: number }>();

function checkTrackRateLimit(ip: string): boolean {
  const now = Date.now();
  if (ipHits.size > 2000) {
    for (const [k, v] of ipHits.entries()) {
      if (v.resetAt < now) ipHits.delete(k);
    }
  }
  const entry = ipHits.get(ip);
  if (!entry || entry.resetAt < now) {
    ipHits.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 120) {
    return false;
  }
  entry.count += 1;
  return true;
}

/** POST /api/analytics/track/ — ثبت واقعی بازدید صفحه و رویدادهای قیف تبدیل به وقت تهران */
export async function POST(req: NextRequest) {
  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim().slice(0, 64) ||
    "unknown";

  if (!checkTrackRateLimit(clientIp)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const isEventPayload =
    typeof body === "object" &&
    body !== null &&
    (body as { type?: unknown }).type === "event";

  if (isEventPayload) {
    const parsedEvent = trackEventSchema.safeParse(body);
    if (!parsedEvent.success) {
      return NextResponse.json({ error: "Invalid event payload" }, { status: 400 });
    }
    const cleanPath = normalizeTrackedPath(parsedEvent.data.path ?? "/") || "/";
    if (isIgnoredTrackingPath(cleanPath)) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const { dateKey } = getTehranClock(new Date());
    const metaJson = parsedEvent.data.meta
      ? JSON.stringify(parsedEvent.data.meta).slice(0, 500)
      : null;

    await db.analyticsEvent.create({
      data: {
        eventName: parsedEvent.data.eventName,
        label: (parsedEvent.data.label ?? "").trim().slice(0, 120),
        path: cleanPath,
        meta: metaJson,
        sessionKey: parsedEvent.data.sessionKey ?? null,
        deviceType: parsedEvent.data.deviceType ?? "desktop",
        lang: parsedEvent.data.lang ?? "fa",
        dateKey,
      },
    });

    return NextResponse.json({ ok: true });
  }

  const parsed = trackPageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid tracking payload" }, { status: 400 });
  }

  const cleanPath = normalizeTrackedPath(parsed.data.path);
  if (!cleanPath) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  if (isIgnoredTrackingPath(cleanPath)) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const currentHost =
    req.headers.get("x-forwarded-host") || req.headers.get("host");

  const origin = parseOriginInfo({
    rawFromPath: parsed.data.fromPath,
    rawReferrerUrl: parsed.data.referrerUrl,
    currentHost,
  });

  const { hourOfDay, dateKey } = getTehranClock(new Date());

  await db.pageVisit.create({
    data: {
      path: cleanPath,
      fromPath: origin.fromPath,
      referrerUrl: origin.referrerUrl,
      referrerHost: origin.referrerHost,
      sessionKey: parsed.data.sessionKey ?? null,
      hourOfDay,
      dateKey,
      deviceType: parsed.data.deviceType ?? "desktop",
      lang: parsed.data.lang ?? "fa",
    },
  });

  return NextResponse.json({ ok: true });
}
