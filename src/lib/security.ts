/**
 * Shared application security utilities:
 * - In-memory sliding-window rate limiter (IP / key scoped)
 * - Open-redirect & safe URL / href validation
 * - CSV formula injection neutralization
 * - JSON-LD script-breakout escaping
 * - CSS injection sanitization
 */

type RateEntry = {
  timestamps: number[];
};

const globalRateStore = globalThis as unknown as {
  __neelehRateBuckets?: Map<string, RateEntry>;
};

function getRateStore(): Map<string, RateEntry> {
  if (!globalRateStore.__neelehRateBuckets) {
    globalRateStore.__neelehRateBuckets = new Map<string, RateEntry>();
  }
  return globalRateStore.__neelehRateBuckets;
}

export function extractClientIp(headersLike: Headers): string {
  const xff = headersLike.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = headersLike.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return "unknown";
}

export function checkSlidingRateLimit(
  bucket: string,
  key: string,
  maxRequests: number,
  windowMs: number,
): { allowed: boolean; retryAfterSec: number } {
  const store = getRateStore();
  const now = Date.now();
  const fullKey = `${bucket}:${key}`;

  // Periodic bounded cleanup so memory cannot grow unbounded under floods
  if (store.size > 4000) {
    for (const [k, entry] of store.entries()) {
      const fresh = entry.timestamps.filter((t) => now - t < windowMs);
      if (fresh.length === 0) store.delete(k);
      else entry.timestamps = fresh;
    }
  }

  const entry = store.get(fullKey) ?? { timestamps: [] };
  const recent = entry.timestamps.filter((t) => now - t < windowMs);
  if (recent.length >= maxRequests) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    entry.timestamps = recent;
    store.set(fullKey, entry);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  entry.timestamps = recent;
  store.set(fullKey, entry);
  return { allowed: true, retryAfterSec: 0 };
}

/**
 * Ensures post-login or middleware redirects stay strictly on an internal single-slash path.
 * Blocks protocol-relative ("//evil.com"), absolute ("https://..."), backslashes, and control chars.
 */
export function sanitizeSafeRedirectPath(
  raw: string | null | undefined,
  fallback = "/dashboard/",
): string {
  const candidate = String(raw ?? "").trim();
  if (!candidate) return fallback;
  if (candidate.includes("\\") || /[\u0000-\u001f\u007f]/.test(candidate)) {
    return fallback;
  }
  if (!candidate.startsWith("/") || candidate.startsWith("//")) {
    return fallback;
  }
  // Prevent scheme smuggling via encoded characters
  try {
    const parsed = new URL(candidate, "https://neeleh.local");
    if (parsed.origin !== "https://neeleh.local") return fallback;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

/**
 * Sanitizes anchor/navigation hrefs (menus, external resource links).
 * Allows internal single-slash paths, in-page anchors, http(s):, mailto:, tel:.
 * Blocks javascript:, vbscript:, data:, and protocol-relative // URLs.
 */
export function sanitizeSafeHref(raw: string | null | undefined): string {
  const s = String(raw ?? "").trim();
  if (!s || /[\u0000-\u001f\u007f]/.test(s)) return "";
  if (s.startsWith("#")) return s.slice(0, 500);
  if (s.startsWith("/") && !s.startsWith("//")) return s.slice(0, 1000);
  if (/^(?:https?:\/\/|mailto:|tel:)/i.test(s)) {
    return s.slice(0, 1000);
  }
  return "";
}

/**
 * Sanitizes media URLs (covers, banners, avatars) — allows internal /... (not //) or http(s)://.
 */
export function sanitizeSafeMediaUrl(raw: string | null | undefined): string {
  const s = String(raw ?? "").trim();
  if (!s || /[\u0000-\u001f\u007f]/.test(s)) return "";
  if (s.startsWith("/") && !s.startsWith("//")) return s.slice(0, 1000);
  if (/^https?:\/\//i.test(s)) return s.slice(0, 1000);
  return "";
}

/**
 * Prevents CSV / Excel Formula / DDE injection by prefixing dangerous leading triggers with `'`.
 */
export function escapeCsvCell(value: unknown): string {
  let str = String(value ?? "");
  if (/^[\s\uFEFF]*[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

/**
 * Escapes `<`, `>`, `&` inside JSON-LD serialized payloads to block `</script>` breakout.
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

/**
 * Neutralizes HTML breakout and dangerous legacy CSS constructs in admin customCss.
 */
export function sanitizeThemeCustomCss(raw: string): string {
  return String(raw ?? "")
    .replace(/[<>]/g, "")
    .replace(/@import\b/gi, "/* blocked-import */")
    .replace(/expression\s*\(/gi, "/* blocked */(")
    .replace(/behavior\s*:/gi, "/* blocked */:")
    .replace(/-moz-binding\s*:/gi, "/* blocked */:")
    .replace(/javascript\s*:/gi, "/* blocked */:")
    .replace(/vbscript\s*:/gi, "/* blocked */:")
    .slice(0, 32_000);
}

/**
 * Checks whether a Cloudflare Turnstile sitekey or secret key matches Cloudflare's key format
 * (`0x...` live keys or `1x`/`2x`/`3x` test keys), rejecting unconfigured placeholders or UUIDs.
 */
export function isValidTurnstileKey(key: string | null | undefined): boolean {
  const trimmed = String(key ?? "").trim();
  return /^[0-3]x[0-9A-Za-z_-]{16,}$/.test(trimmed);
}

/**
 * Verifies a Cloudflare Turnstile challenge response when valid Turnstile keys are configured.
 * When unconfigured or populated with non-Turnstile placeholders (e.g. preview env IDs), returns `{ ok: true, skipped: true }`.
 */
export async function verifyTurnstileToken(
  token: string | null | undefined,
  remoteIp?: string,
): Promise<{ ok: boolean; skipped: boolean }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  if (!isValidTurnstileKey(secret) || (siteKey && !isValidTurnstileKey(siteKey))) {
    return { ok: true, skipped: true };
  }

  const trimmed = String(token ?? "").trim();
  if (!trimmed || trimmed.length > 4096) {
    return { ok: false, skipped: false };
  }

  try {
    const params = new URLSearchParams({
      secret,
      response: trimmed,
    });
    if (remoteIp && remoteIp !== "unknown") {
      params.set("remoteip", remoteIp);
    }

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      return { ok: false, skipped: false };
    }
    const payload = (await res.json()) as { success?: boolean };
    return { ok: Boolean(payload.success), skipped: false };
  } catch {
    return { ok: false, skipped: false };
  }
}

/**
 * Blocks loopback, private RFC1918, link-local, metadata, CGNAT, and internal hostnames
 * to prevent Server-Side Request Forgery (SSRF) on outbound webhooks.
 */
export function isSafeOutboundHttpsUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password) return null;

    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
    if (!host) return null;

    if (
      host === "localhost" ||
      host === "0.0.0.0" ||
      host === "::1" ||
      host === "::" ||
      host.endsWith(".localhost") ||
      host.endsWith(".local") ||
      host.endsWith(".internal")
    ) {
      return null;
    }

    // Block IPv6 unique local / link-local / IPv4-mapped loopback
    if (host.includes(":")) {
      if (/^(fe80:|fc|fd|::ffff:127\.|::ffff:10\.|::ffff:169\.254\.|::ffff:192\.168\.|::ffff:172\.(1[6-9]|2\d|3[0-1])\.)/i.test(host)) {
        return null;
      }
    }

    // Block private/reserved IPv4 literals
    const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (ipv4) {
      const a = Number(ipv4[1]);
      const b = Number(ipv4[2]);
      if (
        a === 0 ||
        a === 10 ||
        a === 127 ||
        (a === 100 && b >= 64 && b <= 127) ||
        (a === 169 && b === 254) ||
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168) ||
        a >= 224
      ) {
        return null;
      }
    }

    return parsed;
  } catch {
    return null;
  }
}

/**
 * Forwards submitted consultation or B2B leads to an external CRM webhook when configured via CRM_WEBHOOK_URL (HTTPS only, SSRF-guarded).
 */
export async function forwardLeadToCrmWebhook(payload: Record<string, unknown>): Promise<void> {
  const rawUrl = process.env.CRM_WEBHOOK_URL?.trim();
  if (!rawUrl) return;
  const parsed = isSafeOutboundHttpsUrl(rawUrl);
  if (!parsed) return;
  try {
    await fetch(parsed.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      redirect: "error",
      signal: AbortSignal.timeout(4000),
    }).catch(() => {});
  } catch {
    // Ignore outbound webhook failures
  }
}

