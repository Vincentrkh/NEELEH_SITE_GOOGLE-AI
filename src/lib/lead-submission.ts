import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { normalizePhone, isValidPhone } from "@/lib/format";
import { apiMsg } from "@/lib/i18n";
import { generateTrackingCode } from "@/lib/domain/academy-rules";
import { emitDomainEvent } from "@/lib/events/dispatcher";
import { dispatchEmailNotification } from "@/lib/messaging";
import { checkSlidingRateLimit, extractClientIp } from "@/lib/security";
import { getSkin } from "@/lib/skin";
import { getLeadDivisionTag, type SectionDivision } from "@/lib/skin-shared";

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
};

export async function handleSectionLeadSubmission(
  req: NextRequest,
  forcedDivision?: SectionDivision,
) {
  try {
    const ip = extractClientIp(req.headers);
    const rl = checkSlidingRateLimit("leads-ip", ip, 10, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: await apiMsg(
            "تعداد درخواست‌ها بیش از حد مجاز است. دقایقی بعد تلاش کنید.",
            "Too many requests. Please try again later.",
          ),
        },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
      );
    }

    const body = (await req.json()) as LeadSubmissionBody;
    const cookieSkin = await getSkin();
    const resolvedDivision: SectionDivision =
      forcedDivision ??
      (body.division === "office" || body.division === "academy"
        ? body.division
        : cookieSkin === "tresmares"
          ? "office"
          : "academy");

    const isOffice = resolvedDivision === "office";

    const name = String(body.name ?? "").trim().slice(0, 120);
    const phone = normalizePhone(String(body.phone ?? ""));
    const rawEmail = String(body.email ?? "").trim().slice(0, 160);
    const email = rawEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail) ? rawEmail : null;
    const organization = String(body.organization ?? "").trim().slice(0, 140);
    const projectScale = String(body.projectScale ?? "").trim().slice(0, 120);
    const topic = String(body.topic ?? "").trim().slice(0, 140);
    const preferredFormat = String(body.preferredFormat ?? "").trim().slice(0, 80);
    const rawMsg = String(body.message ?? "").trim().slice(0, 2000);
    const source = String(body.source ?? (isOffice ? "office-contact" : "consult"))
      .trim()
      .slice(0, 50);

    if (name.length < 3) {
      return NextResponse.json(
        { error: await apiMsg("نام را کامل وارد کنید", "Please enter your full name") },
        { status: 400 },
      );
    }
    if (!isValidPhone(phone)) {
      return NextResponse.json(
        {
          error: await apiMsg(
            "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۱۲۳۴۵۶۷)",
            "Invalid mobile number (e.g. 09121234567)",
          ),
        },
        { status: 400 },
      );
    }
    if (rawEmail && !email) {
      return NextResponse.json(
        {
          error: await apiMsg(
            "نشانی ایمیل واردشده معتبر نیست",
            "Please enter a valid email address",
          ),
        },
        { status: 400 },
      );
    }

    const requestId = generateTrackingCode(isOffice ? "PRJ" : "REQ", topic || source);
    const divisionTag = getLeadDivisionTag(resolvedDivision);

    const contextHeader = isOffice
      ? [
          divisionTag,
          organization ? `دفتر/کارفرما: ${organization}` : null,
          topic ? `خدمت: ${topic}` : null,
          projectScale ? `مقیاس پروژه: ${projectScale}` : null,
          preferredFormat ? `مدل همکاری: ${preferredFormat}` : null,
          `کد پیگیری: ${requestId}`,
        ]
          .filter(Boolean)
          .join(" | ")
      : [
          divisionTag,
          topic ? `مسیر/موضوع: ${topic}` : null,
          preferredFormat ? `نحوه برگزاری: ${preferredFormat}` : null,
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
