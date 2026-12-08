import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiMsg, getServerLang } from "@/lib/i18n";
import { generateTrackingCode } from "@/lib/domain/academy-rules";
import { emitDomainEvent } from "@/lib/events/dispatcher";
import { dispatchEmailNotification } from "@/lib/messaging";
import {
  checkSlidingRateLimit,
  extractClientIp,
  forwardLeadToCrmWebhook,
  verifyTurnstileToken,
} from "@/lib/security";
import { getSkin } from "@/lib/skin";
import { getLeadDivisionTag, type SectionDivision } from "@/lib/skin-shared";
import { buildContactLeadSchema } from "@/lib/validation/schemas";

export type LeadSubmissionBody = {
  division?: string;
  name?: string;
  phone?: string;
  email?: string;
  organization?: string;
  projectScale?: string;
  topic?: string;
  preferredFormat?: string;
  message?: string;
  source?: string;
  turnstileToken?: string;
};

export async function handleSectionLeadSubmission(
  req: NextRequest,
  forcedDivision?: SectionDivision,
) {
  try {
    const ip = extractClientIp(req.headers);
    const rl1m = checkSlidingRateLimit("leads-ip-1m", ip, 5, 60 * 1000);
    if (!rl1m.allowed) {
      return NextResponse.json(
        {
          error: await apiMsg(
            "تعداد درخواست‌ها در دقیقه بیش از حد مجاز است. لطفاً کمی بعد دوباره تلاش کنید.",
            "Too many requests per minute. Please try again shortly.",
          ),
        },
        { status: 429, headers: { "Retry-After": String(rl1m.retryAfterSec) } },
      );
    }

    const rl10m = checkSlidingRateLimit("leads-ip", ip, 12, 10 * 60 * 1000);
    if (!rl10m.allowed) {
      return NextResponse.json(
        {
          error: await apiMsg(
            "تعداد درخواست‌ها بیش از حد مجاز است. دقایقی بعد تلاش کنید.",
            "Too many requests. Please try again later.",
          ),
        },
        { status: 429, headers: { "Retry-After": String(rl10m.retryAfterSec) } },
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return NextResponse.json(
        { error: await apiMsg("بدنه درخواست نامعتبر است.", "Invalid JSON payload.") },
        { status: 400 },
      );
    }

    const lang = await getServerLang();
    const parsed = buildContactLeadSchema(lang).safeParse(rawBody);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message;
      return NextResponse.json(
        { error: firstIssue || (await apiMsg("اطلاعات فرم معتبر نیست.", "Invalid form inputs.")) },
        { status: 400 },
      );
    }

    const body = parsed.data;
    const turnstile = await verifyTurnstileToken(body.turnstileToken, ip);
    if (!turnstile.ok) {
      return NextResponse.json(
        {
          error: await apiMsg(
            "تأییدیه امنیتی فرم نامعتبر است. لطفاً دوباره امتحان کنید.",
            "Security verification failed. Please retry.",
          ),
        },
        { status: 400 },
      );
    }

    const cookieSkin = await getSkin();
    const resolvedDivision: SectionDivision =
      forcedDivision ??
      (body.division === "office" || body.division === "academy"
        ? body.division
        : cookieSkin === "tresmares"
          ? "office"
          : "academy");

    const isOffice = resolvedDivision === "office";

    const name = body.name;
    const phone = body.phone;
    const email = body.email?.trim() || null;
    const organization = body.organization?.trim() || "";
    const projectScale = body.projectScale?.trim() || "";
    const topic = body.topic?.trim() || "";
    const preferredFormat = body.preferredFormat?.trim() || "";
    const rawMsg = body.message?.trim() || "";
    const source = (body.source?.trim() || (isOffice ? "office-contact" : "consult")).slice(0, 60);

    const requestId = generateTrackingCode(isOffice ? "PRJ" : "REQ", topic || source);
    const divisionTag = getLeadDivisionTag(resolvedDivision);

    const contextHeader = isOffice
      ? [
          divisionTag,
          organization ? `دفتر/کارفرما: ${organization}` : null,
          topic ? `خدمت: ${topic}` : null,
          projectScale ? `مقیاس پروژه: ${projectScale}` : null,
          preferredFormat ? `مدل همکاری: ${preferredFormat}` : null,
          source ? `منبع: ${source}` : null,
          `کد پیگیری: ${requestId}`,
        ]
          .filter(Boolean)
          .join(" | ")
      : [
          divisionTag,
          topic ? `مسیر/موضوع: ${topic}` : null,
          preferredFormat ? `نحوه برگزاری: ${preferredFormat}` : null,
          source ? `منبع: ${source}` : null,
          `کد پیگیری: ${requestId}`,
        ]
          .filter(Boolean)
          .join(" | ");

    const composedMessage = rawMsg
      ? `${contextHeader}\n${rawMsg}`
      : contextHeader;

    const lead = await db.lead.create({
      data: { name, phone, email, message: composedMessage },
    });

    await emitDomainEvent({
      name: "lead.created",
      entityType: "Lead",
      entityId: lead.id,
      payload: {
        division: resolvedDivision,
        requestId,
        name,
        phone,
        email,
        organization: isOffice ? organization : undefined,
        projectScale: isOffice ? projectScale : undefined,
        topic,
        preferredFormat,
        message: rawMsg,
        source,
      },
    }).catch((err) => console.error("lead domain event error", err));

    forwardLeadToCrmWebhook({
      event: "neeleh.lead.created",
      id: lead.id,
      requestId,
      division: resolvedDivision,
      name,
      phone,
      email,
      organization,
      projectScale,
      topic,
      preferredFormat,
      source,
      createdAt: lead.createdAt.toISOString(),
    }).catch(() => {});

    if (email) {
      const subject = isOffice
        ? `تأیید دریافت درخواست پروژه — ${requestId}`
        : `تأیید دریافت درخواست مشاوره — ${requestId}`;
      const text = isOffice
        ? `درخواست همکاری شما در دفتر معماری نیله با کد پیگیری ${requestId} ثبت شد. همکاران فنی ما پس از بررسی جزئیات پروژه با شما تماس خواهند گرفت.`
        : `درخواست مشاوره آموزشی شما در آکادمی معماری نیله با کد پیگیری ${requestId} ثبت شد. کارشناسان ما به‌زودی با شما تماس می‌گیرند.`;

      dispatchEmailNotification({
        to: email,
        subject,
        text,
        studentName: name,
        division: resolvedDivision,
      }).catch(() => {});
    }

    return NextResponse.json({
      ok: true,
      id: lead.id,
      requestId,
      division: resolvedDivision,
    });
  } catch (e) {
    console.error("lead create error", e);
    return NextResponse.json(
      { error: await apiMsg("خطا در ثبت درخواست", "Failed to submit the request") },
      { status: 500 },
    );
  }
}
