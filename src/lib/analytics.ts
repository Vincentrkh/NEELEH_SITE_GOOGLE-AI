import { db } from "@/lib/db";

const TEHRAN_TZ = "Asia/Tehran";

export type AnalyticsTimeframe = 1 | 7 | 30 | 0;

export type HourlyStat = {
  hour: number;
  count: number;
  uniqueSessions: number;
};

export type PageStat = {
  path: string;
  count: number;
  uniqueSessions: number;
  lastVisitAt: string;
};

export type OriginStat = {
  fromPath: string;
  referrerHost: string;
  count: number;
  uniqueSessions: number;
};

export type TransitionStat = {
  fromPath: string;
  toPath: string;
  count: number;
};

export type DailyStat = {
  dateKey: string;
  count: number;
  uniqueSessions: number;
};

export type DeviceStat = {
  deviceType: string;
  count: number;
};

export type RecentVisitRow = {
  id: string;
  path: string;
  fromPath: string;
  referrerHost: string;
  hourOfDay: number;
  dateKey: string;
  deviceType: string;
  lang: string;
  createdAt: string;
};

export type AnalyticsReport = {
  timeframe: AnalyticsTimeframe;
  generatedAt: string;
  summary: {
    totalVisits: number;
    allTimeVisits: number;
    uniqueSessions: number;
    todayVisits: number;
    activePagesCount: number;
    peakHour: { hour: number; count: number };
    topPage: { path: string; count: number } | null;
    topOrigin: { fromPath: string; count: number } | null;
  };
  hourly: HourlyStat[];
  timeBands: {
    key: "night" | "morning" | "afternoon" | "evening";
    count: number;
  }[];
  byPage: PageStat[];
  byOrigin: OriginStat[];
  transitions: TransitionStat[];
  daily: DailyStat[];
  devices: DeviceStat[];
  recent: RecentVisitRow[];
  funnel: {
    courseViews: number;
    ctaClicks: number;
    formSubmits: number;
    pdfDownloads: number;
    b2bLeads: number;
    languageSwitches: number;
    totalLeads: number;
    totalRegistrations: number;
  };
};

export function getTehranClock(date: Date = new Date()): {
  hourOfDay: number;
  dateKey: string;
} {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TEHRAN_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== "literal") map[p.type] = p.value;
  }

  const rawHour = Number.parseInt(map.hour ?? "0", 10);
  const hourOfDay = Number.isFinite(rawHour) ? ((rawHour % 24) + 24) % 24 : 0;
  const dateKey = `${map.year ?? "2026"}-${map.month ?? "01"}-${map.day ?? "01"}`;
  return { hourOfDay, dateKey };
}

export function normalizeTrackedPath(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 300) return null;
  if (/[\x00-\x1f\x7f]/.test(trimmed)) return null;
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return null;

  let pathname = trimmed;
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      pathname = new URL(trimmed).pathname;
    } catch {
      return null;
    }
  } else {
    pathname = trimmed.split(/[?#]/)[0] ?? "";
  }

  if (!pathname.startsWith("/")) pathname = `/${pathname}`;
  pathname = pathname.replace(/\/{2,}/g, "/");
  if (pathname.includes("..")) return null;

  if (pathname.length > 1 && !pathname.endsWith("/")) {
    const lastSeg = pathname.split("/").pop() ?? "";
    if (!lastSeg.includes(".")) {
      pathname = `${pathname}/`;
    }
  }

  return pathname.slice(0, 240);
}

export function isIgnoredTrackingPath(path: string): boolean {
  return (
    path === "/dashboard/" ||
    path.startsWith("/dashboard/") ||
    path.startsWith("/api/") ||
    path.startsWith("/_next/")
  );
}

export function parseOriginInfo({
  rawFromPath,
  rawReferrerUrl,
  currentHost,
}: {
  rawFromPath?: unknown;
  rawReferrerUrl?: unknown;
  currentHost?: string | null;
}): {
  fromPath: string;
  referrerHost: string;
  referrerUrl: string | null;
} {
  if (typeof rawFromPath === "string" && rawFromPath.trim()) {
    const trimmed = rawFromPath.trim();
    if (trimmed === "(direct)") {
      return { fromPath: "(direct)", referrerHost: "direct", referrerUrl: null };
    }
    if (trimmed.startsWith("/")) {
      const normalized = normalizeTrackedPath(trimmed);
      if (normalized) {
        return { fromPath: normalized, referrerHost: "internal", referrerUrl: null };
      }
    }
  }

  if (typeof rawReferrerUrl === "string" && rawReferrerUrl.trim()) {
    try {
      const parsed = new URL(rawReferrerUrl.trim().slice(0, 500));
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        const cleanUrl = `${parsed.origin}${parsed.pathname}`.slice(0, 400);
        const refHost = parsed.host.toLowerCase();
        const ownHost = (currentHost ?? "").toLowerCase();
        if (ownHost && refHost === ownHost) {
          const internalPath = normalizeTrackedPath(parsed.pathname) ?? "/";
          return {
            fromPath: internalPath,
            referrerHost: "internal",
            referrerUrl: cleanUrl,
          };
        }
        const hostLabel = parsed.hostname.toLowerCase().slice(0, 120);
        return {
          fromPath: hostLabel,
          referrerHost: hostLabel,
          referrerUrl: cleanUrl,
        };
      }
    } catch {
      // Ignore malformed referrer URLs
    }
  }

  return { fromPath: "(direct)", referrerHost: "direct", referrerUrl: null };
}

export async function getAnalyticsReport({
  days = 7,
  pathFilter = "",
  fromFilter = "",
}: {
  days?: AnalyticsTimeframe;
  pathFilter?: string;
  fromFilter?: string;
} = {}): Promise<AnalyticsReport> {
  const validDays: AnalyticsTimeframe =
    days === 1 || days === 7 || days === 30 || days === 0 ? days : 7;

  const now = new Date();
  const { dateKey: todayKey } = getTehranClock(now);
  const cutoff =
    validDays > 0
      ? new Date(now.getTime() - validDays * 24 * 60 * 60 * 1000)
      : undefined;

  const cleanPathFilter = pathFilter.trim();
  const cleanFromFilter = fromFilter.trim();

  const where = {
    ...(cutoff ? { createdAt: { gte: cutoff } } : {}),
    ...(cleanPathFilter ? { path: { contains: cleanPathFilter } } : {}),
    ...(cleanFromFilter ? { fromPath: { contains: cleanFromFilter } } : {}),
  };

  const eventWhere = cutoff ? { createdAt: { gte: cutoff } } : {};

  const [
    allTimeVisits,
    todayVisits,
    rows,
    eventCounts,
    totalLeads,
    totalRegistrations,
  ] = await Promise.all([
    db.pageVisit.count(),
    db.pageVisit.count({ where: { dateKey: todayKey } }),
    db.pageVisit.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 15000,
      select: {
        id: true,
        path: true,
        fromPath: true,
        referrerHost: true,
        sessionKey: true,
        hourOfDay: true,
        dateKey: true,
        deviceType: true,
        lang: true,
        createdAt: true,
      },
    }),
    db.analyticsEvent
      .groupBy({
        by: ["eventName"],
        where: eventWhere,
        _count: { _all: true },
      })
      .catch(() => []),
    db.lead.count({ where: eventWhere }).catch(() => 0),
    db.registration.count({ where: eventWhere }).catch(() => 0),
  ]);

  const funnelMap = new Map<string, number>();
  for (const row of eventCounts) {
    funnelMap.set(row.eventName, row._count._all);
  }

  const uniqueAllSessions = new Set<string>();
  const hourlyMap = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    count: 0,
    sessions: new Set<string>(),
  }));

  const pageMap = new Map<
    string,
    { count: number; sessions: Set<string>; lastVisitAt: string }
  >();
  const originMap = new Map<
    string,
    { fromPath: string; referrerHost: string; count: number; sessions: Set<string> }
  >();
  const transitionMap = new Map<
    string,
    { fromPath: string; toPath: string; count: number }
  >();
  const dailyMap = new Map<string, { count: number; sessions: Set<string> }>();
  const deviceMap = new Map<string, number>();

  for (const row of rows) {
    const sid = row.sessionKey || row.id;
    uniqueAllSessions.add(sid);

    const hr = Number.isInteger(row.hourOfDay) && row.hourOfDay >= 0 && row.hourOfDay <= 23
      ? row.hourOfDay
      : getTehranClock(row.createdAt).hourOfDay;
    hourlyMap[hr].count += 1;
    hourlyMap[hr].sessions.add(sid);

    const pEntry = pageMap.get(row.path) ?? {
      count: 0,
      sessions: new Set<string>(),
      lastVisitAt: row.createdAt.toISOString(),
    };
    pEntry.count += 1;
    pEntry.sessions.add(sid);
    pageMap.set(row.path, pEntry);

    const from = row.fromPath || "(direct)";
    const refHost = row.referrerHost || "direct";
    const oKey = `${from}::${refHost}`;
    const oEntry = originMap.get(oKey) ?? {
      fromPath: from,
      referrerHost: refHost,
      count: 0,
      sessions: new Set<string>(),
    };
    oEntry.count += 1;
    oEntry.sessions.add(sid);
    originMap.set(oKey, oEntry);

    const tKey = `${from} -> ${row.path}`;
    const tEntry = transitionMap.get(tKey) ?? {
      fromPath: from,
      toPath: row.path,
      count: 0,
    };
    tEntry.count += 1;
    transitionMap.set(tKey, tEntry);

    const dEntry = dailyMap.get(row.dateKey) ?? {
      count: 0,
      sessions: new Set<string>(),
    };
    dEntry.count += 1;
    dEntry.sessions.add(sid);
    dailyMap.set(row.dateKey, dEntry);

    const dev = row.deviceType || "desktop";
    deviceMap.set(dev, (deviceMap.get(dev) ?? 0) + 1);
  }

  const hourly: HourlyStat[] = hourlyMap.map((h) => ({
    hour: h.hour,
    count: h.count,
    uniqueSessions: h.sessions.size,
  }));

  let peakHour = { hour: 0, count: 0 };
  for (const h of hourly) {
    if (h.count > peakHour.count) {
      peakHour = { hour: h.hour, count: h.count };
    }
  }

  const timeBands: AnalyticsReport["timeBands"] = [
    {
      key: "night",
      count: hourly.slice(0, 6).reduce((s, x) => s + x.count, 0),
    },
    {
      key: "morning",
      count: hourly.slice(6, 12).reduce((s, x) => s + x.count, 0),
    },
    {
      key: "afternoon",
      count: hourly.slice(12, 18).reduce((s, x) => s + x.count, 0),
    },
    {
      key: "evening",
      count: hourly.slice(18, 24).reduce((s, x) => s + x.count, 0),
    },
  ];

  const byPage: PageStat[] = Array.from(pageMap.entries())
    .map(([path, v]) => ({
      path,
      count: v.count,
      uniqueSessions: v.sessions.size,
      lastVisitAt: v.lastVisitAt,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 30);

  const byOrigin: OriginStat[] = Array.from(originMap.values())
    .map((v) => ({
      fromPath: v.fromPath,
      referrerHost: v.referrerHost,
      count: v.count,
      uniqueSessions: v.sessions.size,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 30);

  const transitions: TransitionStat[] = Array.from(transitionMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 30);

  const daily: DailyStat[] = Array.from(dailyMap.entries())
    .map(([dateKey, v]) => ({
      dateKey,
      count: v.count,
      uniqueSessions: v.sessions.size,
    }))
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
    .slice(-31);

  const devices: DeviceStat[] = Array.from(deviceMap.entries())
    .map(([deviceType, count]) => ({ deviceType, count }))
    .sort((a, b) => b.count - a.count);

  const recent: RecentVisitRow[] = rows.slice(0, 40).map((r) => ({
    id: r.id,
    path: r.path,
    fromPath: r.fromPath || "(direct)",
    referrerHost: r.referrerHost || "direct",
    hourOfDay: r.hourOfDay,
    dateKey: r.dateKey,
    deviceType: r.deviceType,
    lang: r.lang,
    createdAt: r.createdAt.toISOString(),
  }));

  return {
    timeframe: validDays,
    generatedAt: now.toISOString(),
    summary: {
      totalVisits: rows.length,
      allTimeVisits,
      uniqueSessions: uniqueAllSessions.size,
      todayVisits,
      activePagesCount: pageMap.size,
      peakHour,
      topPage: byPage[0] ? { path: byPage[0].path, count: byPage[0].count } : null,
      topOrigin: byOrigin[0]
        ? { fromPath: byOrigin[0].fromPath, count: byOrigin[0].count }
        : null,
    },
    hourly,
    timeBands,
    byPage,
    byOrigin,
    transitions,
    daily,
    devices,
    recent,
    funnel: {
      courseViews: funnelMap.get("course_view") ?? 0,
      ctaClicks: funnelMap.get("cta_click") ?? 0,
      formSubmits: funnelMap.get("form_submit") ?? 0,
      pdfDownloads: funnelMap.get("pdf_download") ?? 0,
      b2bLeads: funnelMap.get("b2b_lead") ?? 0,
      languageSwitches: funnelMap.get("language_switch") ?? 0,
      totalLeads,
      totalRegistrations,
    },
  };
}
