import nodemailer from "nodemailer";
import { buildSocialDeepLink, type SocialPlatform } from "./socials";
import { sanitizeSafeHref } from "./security";

export const MESSAGE_CHANNELS = [
  "CARTABLE",
  "EMAIL",
  "TELEGRAM",
  "WHATSAPP",
  "EITAA",
  "BALE",
] as const;

export type MessageChannel = (typeof MESSAGE_CHANNELS)[number];

export type SmtpConfigStatus = {
  configured: boolean;
  mode: "auth" | "loopback-no-auth" | "unconfigured";
  host: string | null;
  port: number;
  secure: boolean;
  fromSet: boolean;
  missingVars: string[];
};

function isLoopbackSmtpHost(host: string): boolean {
  const h = host.trim().toLowerCase();
  return h === "127.0.0.1" || h === "localhost" || h === "::1";
}

/**
 * Validates SMTP environment configuration without ever returning secret values.
 * Supports unauthenticated SMTP strictly for loopback test relays (e.g., Mailpit on 127.0.0.1:1025)
 * or when SMTP_ALLOW_NO_AUTH=true is explicitly set.
 */
export function validateSmtpConfig(): SmtpConfigStatus {
  const host = process.env.SMTP_HOST?.trim() || "";
  const user = process.env.SMTP_USER?.trim() || "";
  const pass = process.env.SMTP_PASS?.trim() || "";
  const from = process.env.SMTP_FROM?.trim() || "";
  const port = Number(process.env.SMTP_PORT ?? "587");
  const validPort = Number.isInteger(port) && port > 0 && port <= 65535 ? port : 587;
  const secure = process.env.SMTP_SECURE === "true" || validPort === 465;

  const missingVars: string[] = [];
  if (!host) missingVars.push("SMTP_HOST");

  if (host && user && pass) {
    return {
      configured: true,
      mode: "auth",
      host,
      port: validPort,
      secure,
      fromSet: Boolean(from),
      missingVars: [],
    };
  }

  const allowNoAuth =
    host &&
    !user &&
    !pass &&
    Boolean(from) &&
    (isLoopbackSmtpHost(host) || process.env.SMTP_ALLOW_NO_AUTH === "true");

  if (allowNoAuth) {
    return {
      configured: true,
      mode: "loopback-no-auth",
      host,
      port: validPort,
      secure: process.env.SMTP_SECURE === "true",
      fromSet: true,
      missingVars: [],
    };
  }

  if (!user) missingVars.push("SMTP_USER");
  if (!pass) missingVars.push("SMTP_PASS");
  if (!from && host && !user) missingVars.push("SMTP_FROM");

  return {
    configured: false,
    mode: "unconfigured",
    host: host || null,
    port: validPort,
    secure,
    fromSet: Boolean(from),
    missingVars,
  };
}

export function isSmtpConfigured(): boolean {
  return validateSmtpConfig().configured;
}

export function isTelegramBotConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim());
}

export async function dispatchEmailNotification(params: {
  to: string | null | undefined;
  subject: string;
  text: string;
  studentName: string;
  division?: "academy" | "office";
  locale?: "en" | "fa";
}): Promise<{
  status: "SENT" | "FAILED" | "NOT_CONFIGURED" | "NO_EMAIL";
  error?: string;
  messageId?: string;
}> {
  const recipient = (params.to ?? "").trim();
  if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
    return { status: "NO_EMAIL" };
  }

  const cfg = validateSmtpConfig();
  if (!cfg.configured || !cfg.host) {
    return { status: "NOT_CONFIGURED" };
  }

  const isOffice = params.division === "office";
  const isEn = params.locale === "en";

  try {
    const transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      ...(cfg.mode === "auth"
        ? {
            auth: {
              user: process.env.SMTP_USER!.trim(),
              pass: process.env.SMTP_PASS!.trim(),
            },
          }
        : {}),
      connectionTimeout: 8_000,
      greetingTimeout: 8_000,
      socketTimeout: 10_000,
    });

    const defaultSenderName = isOffice ? "Neeleh Office" : "Neeleh Academy";
    const from =
      process.env.SMTP_FROM?.trim() ||
      `${defaultSenderName} <${process.env.SMTP_USER!.trim()}>`;

    const greeting = isEn
      ? `Hello ${params.studentName},`
      : `${params.studentName} عزیز،`;
    const signature = isEn
      ? isOffice
        ? "Neeleh Architecture Office"
        : "Neeleh Architecture Academy"
      : isOffice
        ? "دفتر معماری نیله"
        : "آکادمی معماری نیله";

    const info = await transporter.sendMail({
      from,
      to: recipient,
      subject: params.subject,
      text: `${greeting}\n\n${params.text}\n\n— ${signature}`,
    });

    const accepted = Array.isArray(info.accepted) ? info.accepted : [];
    const rejected = Array.isArray(info.rejected) ? info.rejected : [];
    if (accepted.length === 0 || rejected.length > 0) {
      return {
        status: "FAILED",
        error:
          rejected.length > 0
            ? `SMTP server rejected recipient (${rejected.length} rejected).`
            : "SMTP server did not confirm recipient acceptance.",
      };
    }

    return {
      status: "SENT",
      messageId: typeof info.messageId === "string" ? info.messageId : undefined,
    };
  } catch (err) {
    return {
      status: "FAILED",
      error: err instanceof Error ? err.message.slice(0, 200) : "SMTP error",
    };
  }
}

export async function tryTelegramBotSend(params: {
  handleOrChatId: string | null | undefined;
  title: string;
  body: string;
}): Promise<{ sent: boolean; error?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const target = (params.handleOrChatId ?? "").trim();
  if (!token || !target) return { sent: false };
  // Telegram Bot API only accepts numeric chat_id unless channel @username
  if (!/^-?\d{5,20}$/.test(target)) {
    return { sent: false };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: target,
        text: `${params.title}\n\n${params.body}`,
      }),
    });
    if (!res.ok) {
      return { sent: false, error: `HTTP ${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      error: err instanceof Error ? err.message.slice(0, 120) : "Telegram error",
    };
  }
}

export type MessengerDispatchLink = {
  channel: SocialPlatform | "email";
  handle: string;
  href: string;
};

export function buildRecipientDispatchLinks(params: {
  student: {
    email?: string | null;
    telegram?: string | null;
    whatsapp?: string | null;
    eitaa?: string | null;
    bale?: string | null;
  };
  channels: MessageChannel[];
  title: string;
  body: string;
}): MessengerDispatchLink[] {
  const messageText = `${params.title}\n\n${params.body}`;
  const links: MessengerDispatchLink[] = [];

  if (params.channels.includes("EMAIL") && params.student.email?.trim()) {
    const href = sanitizeSafeHref(
      `mailto:${params.student.email.trim()}?subject=${encodeURIComponent(params.title)}&body=${encodeURIComponent(params.body)}`,
    );
    if (href) {
      links.push({ channel: "email", handle: params.student.email.trim(), href });
    }
  }

  const messengerMap: Array<{ ch: MessageChannel; platform: SocialPlatform; val?: string | null }> = [
    { ch: "TELEGRAM", platform: "telegram", val: params.student.telegram },
    { ch: "WHATSAPP", platform: "whatsapp", val: params.student.whatsapp },
    { ch: "EITAA", platform: "eitaa", val: params.student.eitaa },
    { ch: "BALE", platform: "bale", val: params.student.bale },
  ];

  for (const item of messengerMap) {
    if (params.channels.includes(item.ch) && item.val?.trim()) {
      const href = buildSocialDeepLink(item.platform, item.val.trim(), messageText);
      if (href) {
        links.push({
          channel: item.platform,
          handle: item.val.trim(),
          href,
        });
      }
    }
  }

  return links;
}
