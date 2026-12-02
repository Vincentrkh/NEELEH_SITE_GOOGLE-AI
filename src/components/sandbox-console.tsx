"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Terminal,
  Play,
  Copy,
  Check,
  Eye,
  EyeOff,
  RotateCcw,
  UserPlus,
  KeyRound,
  ArrowLeft,
  ArrowRight,
  Lock,
  ShieldAlert,
  Users,
  FileText,
  Film,
  BookOpen,
  Download,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useLang } from "@/components/language-provider";

type SlotKey = "A" | "B";

type EndpointKey =
  | "register"
  | "login"
  | "profile"
  | "courses"
  | "enrollment"
  | "approval"
  | "content"
  | "dashboard"
  | "messages"
  | "progress"
  | "admin";

type EndpointSpec = {
  key: EndpointKey;
  titleFa: string;
  titleEn: string;
  purposeFa: string;
  purposeEn: string;
  path: string;
  methods: Array<"GET" | "POST" | "PUT" | "PATCH" | "DELETE">;
  defaultMethod: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  requiresAuth: boolean;
  sampleBody?: Record<string, unknown>;
  sampleQuery?: string;
};

type SandboxSlotSession = {
  slot: SlotKey;
  accountId: string;
  name: string;
  phone: string;
  role: string;
  permissionsCount: number;
  sandboxToken: string;
  temporaryPassword?: string;
  firstEnrollmentId?: string | null;
};

type SandboxContentItem = {
  id: string;
  kind: "LESSON" | "PDF" | "VIDEO";
  titleFa: string;
  titleEn: string;
  summaryFa: string;
  summaryEn: string;
  durationLabel?: string;
  fileSizeBytes?: number;
  mimeType: string;
  downloadUrl?: string;
  bodyMarkdown?: string;
};

type IsolationCheckRow = {
  labelFa: string;
  labelEn: string;
  expectedStatus: number;
  actualStatus: number;
  code?: string;
  passed: boolean;
};

const ENDPOINTS: EndpointSpec[] = [
  {
    key: "register",
    titleFa: "Register — ثبت‌نام دانشجو",
    titleEn: "Register — Student Sign-up",
    purposeFa: "ایجاد حساب جدید دانشجوی آزمایشی در محیط سندباکس",
    purposeEn: "Create a new isolated sandbox student account",
    path: "/api/sandbox/register/",
    methods: ["POST"],
    defaultMethod: "POST",
    requiresAuth: false,
    sampleBody: {
      name: "آرش کاظمی (آزمایشی)",
      phone: "09123334455",
      password: "SampleUser#2026",
      email: "arash.sandbox@neeleh.academy",
      field: "معماری",
      courseSlug: "autocad-phase2",
      telegram: "@arash_sandbox",
    },
  },
  {
    key: "login",
    titleFa: "Login — ورود دانشجو",
    titleEn: "Login — Student Auth",
    purposeFa: "احراز هویت دانشجوی آزمایشی و دریافت توکن Bearer محدود",
    purposeEn: "Sign in to sandbox student account and receive Bearer token",
    path: "/api/sandbox/login/",
    methods: ["POST"],
    defaultMethod: "POST",
    requiresAuth: false,
    sampleBody: {
      phone: "09120001122",
      password: "",
    },
  },
  {
    key: "profile",
    titleFa: "Profile — مشاهده و ویرایش مشخصات",
    titleEn: "Profile — View & Update",
    purposeFa: "دریافت یا ویرایش مشخصات دانشجوی جاری (با تست 403 برای حساب دیگر)",
    purposeEn: "Fetch or update own profile (returns 403 for foreign accountId)",
    path: "/api/sandbox/profile/",
    methods: ["GET", "PUT"],
    defaultMethod: "GET",
    requiresAuth: true,
    sampleBody: {
      name: "دانشجوی آزمایشی نیله",
      field: "معماری دیجیتال و BIM",
      bio: "بروزرسانی پروفایل در محیط آزمایشی",
    },
  },
  {
    key: "courses",
    titleFa: "Courses — دریافت فهرست دوره‌ها",
    titleEn: "Courses — Catalog List",
    purposeFa: "دریافت فهرست دوره‌های منتشرشده آکادمی همراه با ظرفیت زنده",
    purposeEn: "List published academy courses with live capacity metrics",
    path: "/api/sandbox/courses/",
    methods: ["GET"],
    defaultMethod: "GET",
    requiresAuth: false,
    sampleQuery: "",
  },
  {
    key: "enrollment",
    titleFa: "Enrollment — بررسی و ثبت وضعیت ثبت‌نام",
    titleEn: "Enrollment — Check & Enroll",
    purposeFa: "مشاهده وضعیت ثبت‌نام‌ها، ثبت درخواست جدید یا لغو در سندباکس",
    purposeEn: "Check enrollment status, enroll in a course, or cancel own enrollment",
    path: "/api/sandbox/enrollment/",
    methods: ["GET", "POST", "DELETE"],
    defaultMethod: "GET",
    requiresAuth: true,
    sampleBody: {
      courseSlug: "autocad-phase2",
      note: "درخواست ثبت‌نام آزمایشی",
    },
  },
  {
    key: "approval",
    titleFa: "Approval — تأیید و پرداخت آزمایشی ثبت‌نام",
    titleEn: "Approval — Confirm & Mark Paid",
    purposeFa: "تأیید و ثبت وضعیت PAID روی ثبت‌نام خود دانشجو برای باز شدن محتوا",
    purposeEn: "Confirm & mark PAID on own enrollment to unlock course content",
    path: "/api/sandbox/approval/",
    methods: ["POST"],
    defaultMethod: "POST",
    requiresAuth: true,
    sampleBody: {
      decision: "CONFIRMED",
      markPaid: true,
      note: "تأیید و پرداخت خودکار در محیط تست",
    },
  },
  {
    key: "content",
    titleFa: "Content — محتوای دوره بعد از پرداخت (PDF / ویدئو / درس متنی)",
    titleEn: "Content — Paid Course Lessons (PDF / Video / Text)",
    purposeFa: "دریافت درس متنی، فایل PDF و ویدئوی MP4 پس از پرداخت و تأیید ثبت‌نام (قفل 403 قبل از پرداخت)",
    purposeEn: "Access Markdown lesson, real PDF guide, and MP4 video after payment/approval",
    path: "/api/sandbox/content/",
    methods: ["GET"],
    defaultMethod: "GET",
    requiresAuth: true,
  },
  {
    key: "dashboard",
    titleFa: "Dashboard — دریافت اطلاعات پنل",
    titleEn: "Dashboard — Student Overview",
    purposeFa: "آمار کلی ثبت‌نام‌ها، پیشرفت و پیام‌های خوانده‌نشده دانشجو",
    purposeEn: "Aggregated sandbox student metrics, enrollments, and messages",
    path: "/api/sandbox/dashboard/",
    methods: ["GET"],
    defaultMethod: "GET",
    requiresAuth: true,
  },
  {
    key: "messages",
    titleFa: "Messages — بررسی پیام‌های دانشجو",
    titleEn: "Messages — Student Inbox",
    purposeFa: "مشاهده پیام‌های کارتابل دانشجو و علامت‌گذاری به عنوان خوانده‌شده",
    purposeEn: "Read sandbox student messages or mark them as read",
    path: "/api/sandbox/messages/",
    methods: ["GET", "PATCH"],
    defaultMethod: "GET",
    requiresAuth: true,
    sampleBody: {
      markAllRead: true,
    },
  },
  {
    key: "progress",
    titleFa: "Progress — مشاهده و ثبت پیشرفت دوره",
    titleEn: "Progress — Course Modules",
    purposeFa: "مشاهده درصد پیشرفت سرفصل‌ها و ثبت تکمیل سرفصل برای دوره‌های تأییدشده",
    purposeEn: "Inspect module checklist & mark modules complete on confirmed courses",
    path: "/api/sandbox/progress/",
    methods: ["GET", "POST"],
    defaultMethod: "GET",
    requiresAuth: true,
    sampleBody: {
      completed: true,
    },
  },
  {
    key: "admin",
    titleFa: "Sandbox Admin — تست رد دسترسی واقعی 403",
    titleEn: "Sandbox Admin — Real 403 Denial Test",
    purposeFa: "Endpoint مدیریتی با داده‌های ساختگی؛ با توکن دانشجو پاسخ واقعی 403 برمی‌گرداند",
    purposeEn: "Synthetic-only admin endpoint returning real 403 Forbidden for SANDBOX_STUDENT",
    path: "/api/sandbox/admin/",
    methods: ["GET", "POST"],
    defaultMethod: "GET",
    requiresAuth: true,
    sampleBody: {
      action: "MOCK_COHORT_AUDIT",
    },
  },
];

function MarkdownLessonView({ markdown }: { markdown: string }) {
  const lines = markdown.split(/\r?\n/);
  return (
    <div className="space-y-2 text-sm leading-relaxed text-foreground/90">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        if (trimmed.startsWith("# ")) {
          return (
            <h4 key={idx} className="text-base font-bold text-foreground pt-1">
              {trimmed.slice(2)}
            </h4>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h5 key={idx} className="text-sm font-semibold text-foreground pt-2">
              {trimmed.slice(3)}
            </h5>
          );
        }
        if (trimmed.startsWith("> ")) {
          return (
            <blockquote
              key={idx}
              className="rounded-lg border-s-2 border-emerald-500 bg-emerald-500/10 px-3 py-2 text-xs text-muted-foreground"
            >
              {trimmed.slice(2)}
            </blockquote>
          );
        }
        if (trimmed.startsWith("- ") || /^\d+\.\s/.test(trimmed)) {
          return (
            <div key={idx} className="text-xs text-muted-foreground ps-3">
              • {trimmed.replace(/^(-\s+|\d+\.\s+)/, "")}
            </div>
          );
        }
        return (
          <p key={idx} className="text-xs text-muted-foreground">
            {trimmed}
          </p>
        );
      })}
    </div>
  );
}

export function SandboxConsole({
  firstCourseSlug,
}: {
  firstCourseSlug: string;
}) {
  const { lang } = useLang();
  const fa = lang === "fa";

  const [selectedKey, setSelectedKey] = useState<EndpointKey>("dashboard");
  const currentSpec = useMemo(
    () => ENDPOINTS.find((e) => e.key === selectedKey) ?? ENDPOINTS[0],
    [selectedKey],
  );

  const [method, setMethod] = useState<EndpointSpec["defaultMethod"]>(
    currentSpec.defaultMethod,
  );
  const [queryText, setQueryText] = useState("");
  const [bodyText, setBodyText] = useState("{}");

  // Credentials and Bearer tokens stay strictly in React memory — NEVER localStorage/sessionStorage
  const [sessions, setSessions] = useState<Record<SlotKey, SandboxSlotSession | null>>({
    A: null,
    B: null,
  });
  const [activeSlot, setActiveSlot] = useState<SlotKey>("A");
  const [showTokens, setShowTokens] = useState(false);

  const [demoPhone, setDemoPhone] = useState("09120001122");
  const [customPassword, setCustomPassword] = useState("");
  const [alsoCreatePortal, setAlsoCreatePortal] = useState(false);

  const [loading, setLoading] = useState(false);
  const [provisioning, setProvisioning] = useState(false);
  const [runningScenario, setRunningScenario] = useState<string | null>(null);
  const [responseStatus, setResponseStatus] = useState<number | null>(null);
  const [responseJson, setResponseJson] = useState<string>("");
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [copiedTokenSlot, setCopiedTokenSlot] = useState<SlotKey | null>(null);

  // Two-Student Cross-Account Isolation Verification Results
  const [isolationResults, setIsolationResults] = useState<IsolationCheckRow[] | null>(
    null,
  );

  // Course Content Viewer State (Blob URLs remain memory-only and revoke on unmount/change)
  const [contentStatus, setContentStatus] = useState<number | null>(null);
  const [contentItems, setContentItems] = useState<SandboxContentItem[] | null>(null);
  const [contentError, setContentError] = useState<string | null>(null);
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [videoBlobUrl, setVideoBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (pdfBlobUrl) URL.revokeObjectURL(pdfBlobUrl);
    };
  }, [pdfBlobUrl]);

  useEffect(() => {
    return () => {
      if (videoBlobUrl) URL.revokeObjectURL(videoBlobUrl);
    };
  }, [videoBlobUrl]);

  const activeSession = sessions[activeSlot];
  const sandboxToken = activeSession?.sandboxToken ?? "";

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async function safeReadJson(res: Response): Promise<Record<string, any>> {
    const text = await res.text();
    if (!text.trim()) return {};
    try {
      return JSON.parse(text) as Record<string, unknown>;
    } catch {
      return {
        ok: false,
        status: res.status,
        error: `Unexpected non-JSON response (HTTP ${res.status})`,
        rawPreview: text.slice(0, 200),
      };
    }
  }

  async function fetchFirstEnrollmentId(token: string): Promise<string | null> {
    try {
      const res = await fetch("/api/sandbox/enrollment/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return null;
      const data = await safeReadJson(res);
      return data?.enrollments?.[0]?.id ?? null;
    } catch {
      return null;
    }
  }

  async function provisionSlot(
    slot: SlotKey,
    overrides?: { phone?: string; updateResponseViewer?: boolean },
  ): Promise<SandboxSlotSession | null> {
    const defaultPhoneForSlot = slot === "B" ? "09120002233" : "09120001122";
    const chosenPhone =
      overrides?.phone?.trim() ||
      (slot === activeSlot && demoPhone.trim() ? demoPhone.trim() : defaultPhoneForSlot);

    const payload: Record<string, unknown> = {
      slot,
      phone: chosenPhone,
      alsoCreateLimitedPortalStudent: alsoCreatePortal,
    };
    if (customPassword.trim().length >= 6) {
      payload.password = customPassword.trim();
    }

    const res = await fetch("/api/sandbox/provision-demo/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await safeReadJson(res);

    if (overrides?.updateResponseViewer !== false) {
      setResponseStatus(res.status);
      setResponseJson(JSON.stringify(data, null, 2));
    }

    if (!res.ok || !data.sandboxToken || !data.account) {
      return null;
    }

    const firstEnrollmentId = await fetchFirstEnrollmentId(data.sandboxToken);
    const nextSession: SandboxSlotSession = {
      slot,
      accountId: data.account.id,
      name: data.account.name,
      phone: data.account.phone,
      role: data.account.role,
      permissionsCount: Array.isArray(data.account.permissions)
        ? data.account.permissions.length
        : 0,
      sandboxToken: data.sandboxToken,
      temporaryPassword:
        data.temporaryPassword ??
        (customPassword.trim().length >= 6 ? customPassword.trim() : undefined),
      firstEnrollmentId,
    };

    setSessions((prev) => ({ ...prev, [slot]: nextSession }));
    return nextSession;
  }

  async function handleProvisionSingle(slot: SlotKey) {
    setProvisioning(true);
    try {
      const created = await provisionSlot(slot, {
        phone: slot === activeSlot ? demoPhone : undefined,
      });
      if (created) {
        setActiveSlot(slot);
        setDemoPhone(created.phone);
      }
    } finally {
      setProvisioning(false);
    }
  }

  async function handleProvisionBothStudents() {
    setProvisioning(true);
    try {
      const [slotA, slotB] = await Promise.all([
        provisionSlot("A", { phone: "09120001122", updateResponseViewer: false }),
        provisionSlot("B", { phone: "09120002233", updateResponseViewer: false }),
      ]);
      setActiveSlot("A");
      if (slotA) setDemoPhone(slotA.phone);
      setResponseStatus(slotA && slotB ? 200 : 500);
      setResponseJson(
        JSON.stringify(
          {
            ok: Boolean(slotA && slotB),
            messageFa:
              "هر دو حساب دانشجوی آزمایشی A و B به صورت هم‌زمان و ایزوله ساخته شدند.",
            studentA: slotA
              ? {
                  accountId: slotA.accountId,
                  phone: slotA.phone,
                  firstEnrollmentId: slotA.firstEnrollmentId,
                  tokenPreview: `${slotA.sandboxToken.slice(0, 12)}...`,
                }
              : null,
            studentB: slotB
              ? {
                  accountId: slotB.accountId,
                  phone: slotB.phone,
                  firstEnrollmentId: slotB.firstEnrollmentId,
                  tokenPreview: `${slotB.sandboxToken.slice(0, 12)}...`,
                }
              : null,
          },
          null,
          2,
        ),
      );
    } finally {
      setProvisioning(false);
    }
  }

  async function resetActiveSandbox() {
    if (!sandboxToken) return;
    setLoading(true);
    try {
      const res = await fetch("/api/sandbox/reset/", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${sandboxToken}`,
        },
      });
      const data = await safeReadJson(res);
      setResponseStatus(res.status);
      setResponseJson(JSON.stringify(data, null, 2));
      setContentItems(null);
      setContentError(null);
      setPdfBlobUrl(null);
      setVideoBlobUrl(null);
      const firstEnrollmentId = await fetchFirstEnrollmentId(sandboxToken);
      setSessions((prev) => {
        const cur = prev[activeSlot];
        if (!cur) return prev;
        return { ...prev, [activeSlot]: { ...cur, firstEnrollmentId } };
      });
    } finally {
      setLoading(false);
    }
  }

  function selectEndpoint(spec: EndpointSpec) {
    setSelectedKey(spec.key);
    setMethod(spec.defaultMethod);
    setQueryText(spec.sampleQuery ?? "");
    const initialBody = spec.sampleBody
      ? {
          ...spec.sampleBody,
          ...(spec.sampleBody.courseSlug !== undefined && firstCourseSlug
            ? { courseSlug: firstCourseSlug }
            : {}),
          ...(spec.key === "login" && activeSession?.phone
            ? { phone: activeSession.phone }
            : {}),
          ...(spec.key === "login" && activeSession?.temporaryPassword
            ? { password: activeSession.temporaryPassword }
            : {}),
        }
      : {};
    setBodyText(JSON.stringify(initialBody, null, 2));
  }

  async function runRequest() {
    setLoading(true);
    try {
      const qs = queryText.trim()
        ? `?${queryText.trim().replace(/^\?/, "")}`
        : "";
      const headers: Record<string, string> = {};
      if (sandboxToken) {
        headers.Authorization = `Bearer ${sandboxToken}`;
      }
      const init: RequestInit = { method, headers };
      if (method !== "GET") {
        headers["Content-Type"] = "application/json";
        init.body = bodyText;
      }

      const res = await fetch(`${currentSpec.path}${qs}`, init);
      const data = await safeReadJson(res);
      setResponseStatus(res.status);
      setResponseJson(JSON.stringify(data, null, 2));

      if (res.ok && data.sandboxToken && data.account) {
        const firstEnrollmentId = await fetchFirstEnrollmentId(data.sandboxToken);
        setSessions((prev) => ({
          ...prev,
          [activeSlot]: {
            slot: activeSlot,
            accountId: data.account.id,
            name: data.account.name,
            phone: data.account.phone,
            role: data.account.role,
            permissionsCount: Array.isArray(data.account.permissions)
              ? data.account.permissions.length
              : 0,
            sandboxToken: data.sandboxToken,
            firstEnrollmentId,
          },
        }));
      }
    } catch (e) {
      setResponseStatus(500);
      setResponseJson(JSON.stringify({ error: String(e) }, null, 2));
    } finally {
      setLoading(false);
    }
  }

  // Scenario 1: Verify Student -> Sandbox Admin 403 Forbidden
  async function runSandboxAdmin403Test() {
    setRunningScenario("admin403");
    try {
      let tokenToUse = sandboxToken;
      if (!tokenToUse) {
        const created = await provisionSlot(activeSlot, { updateResponseViewer: false });
        if (!created) return;
        tokenToUse = created.sandboxToken;
      }
      const res = await fetch("/api/sandbox/admin/", {
        method: "GET",
        headers: { Authorization: `Bearer ${tokenToUse}` },
      });
      const data = await safeReadJson(res);
      setSelectedKey("admin");
      setMethod("GET");
      setQueryText("");
      setResponseStatus(res.status);
      setResponseJson(JSON.stringify(data, null, 2));
    } finally {
      setRunningScenario(null);
    }
  }

  // Scenario 2: Verify Two-Student Cross-Account 403 Isolation
  async function runTwoStudentIsolationSuite() {
    setRunningScenario("isolation");
    try {
      let studentA = sessions.A;
      let studentB = sessions.B;
      if (!studentA || !studentB) {
        const [a, b] = await Promise.all([
          studentA ?? provisionSlot("A", { phone: "09120001122", updateResponseViewer: false }),
          studentB ?? provisionSlot("B", { phone: "09120002233", updateResponseViewer: false }),
        ]);
        studentA = a;
        studentB = b;
      }
      if (!studentA || !studentB) return;

      const enrA = studentA.firstEnrollmentId || "nonexistent";

      const checks: Array<{
        labelFa: string;
        labelEn: string;
        url: string;
        init?: RequestInit;
      }> = [
        {
          labelFa: "تلاش دانشجوی B برای خواندن پروفایل دانشجوی A",
          labelEn: "Student B -> GET Student A Profile",
          url: `/api/sandbox/profile/?accountId=${encodeURIComponent(studentA.accountId)}`,
        },
        {
          labelFa: "تلاش دانشجوی B برای خواندن ثبت‌نام دانشجوی A",
          labelEn: "Student B -> GET Student A Enrollment",
          url: `/api/sandbox/enrollment/?enrollmentId=${encodeURIComponent(enrA)}`,
        },
        {
          labelFa: "تلاش دانشجوی B برای تأیید ثبت‌نام دانشجوی A",
          labelEn: "Student B -> POST Approve Student A Enrollment",
          url: "/api/sandbox/approval/",
          init: {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${studentB.sandboxToken}`,
            },
            body: JSON.stringify({
              accountId: studentA.accountId,
              enrollmentId: enrA,
              decision: "CONFIRMED",
              markPaid: true,
            }),
          },
        },
        {
          labelFa: "تلاش دانشجوی B برای دسترسی به محتوای دوره دانشجوی A",
          labelEn: "Student B -> GET Student A Course Content",
          url: `/api/sandbox/content/?accountId=${encodeURIComponent(studentA.accountId)}&enrollmentId=${encodeURIComponent(enrA)}`,
        },
      ];

      const results: IsolationCheckRow[] = [];
      const traceLog: Array<Record<string, unknown>> = [];

      for (const item of checks) {
        const res = await fetch(
          item.url,
          item.init ?? {
            method: "GET",
            headers: { Authorization: `Bearer ${studentB.sandboxToken}` },
          },
        );
        const json = await safeReadJson(res);
        results.push({
          labelFa: item.labelFa,
          labelEn: item.labelEn,
          expectedStatus: 403,
          actualStatus: res.status,
          code: typeof json.code === "string" ? json.code : undefined,
          passed: res.status === 403,
        });
        traceLog.push({
          check: item.labelEn,
          status: res.status,
          response: json,
        });
      }

      setIsolationResults(results);
      setResponseStatus(results.every((r) => r.passed) ? 403 : 500);
      setResponseJson(
        JSON.stringify(
          {
            allCrossAccountAttemptsBlockedWith403: results.every((r) => r.passed),
            callerStudentB: studentB.accountId,
            targetStudentA: studentA.accountId,
            checks: traceLog,
          },
          null,
          2,
        ),
      );
    } finally {
      setRunningScenario(null);
    }
  }

  // Scenario 3: Post-Payment Course Content Loader (with Blob URL media fetch using Bearer header)
  async function loadProtectedCourseContent(approveFirst = false) {
    setRunningScenario(approveFirst ? "approveContent" : "loadContent");
    setContentError(null);
    try {
      let current = activeSession;
      if (!current) {
        current = await provisionSlot(activeSlot, { updateResponseViewer: false });
        if (!current) return;
      }

      if (approveFirst) {
        const appRes = await fetch("/api/sandbox/approval/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${current.sandboxToken}`,
          },
          body: JSON.stringify({
            ...(current.firstEnrollmentId
              ? { enrollmentId: current.firstEnrollmentId }
              : {}),
            decision: "CONFIRMED",
            markPaid: true,
            note: "تأیید و پرداخت آزمایشی برای آزادسازی PDF، ویدئو و درس متنی",
          }),
        });
        const appData = await safeReadJson(appRes);
        setResponseStatus(appRes.status);
        setResponseJson(JSON.stringify(appData, null, 2));
        if (!appRes.ok) return;
      }

      const contentRes = await fetch("/api/sandbox/content/", {
        headers: { Authorization: `Bearer ${current.sandboxToken}` },
      });
      const contentData = await safeReadJson(contentRes);
      setContentStatus(contentRes.status);
      setResponseStatus(contentRes.status);
      setResponseJson(JSON.stringify(contentData, null, 2));

      if (!contentRes.ok || !Array.isArray(contentData.items)) {
        setContentItems(null);
        setContentError(contentData.error ?? "Locked (403)");
        setPdfBlobUrl(null);
        setVideoBlobUrl(null);
        return;
      }

      const items = contentData.items as SandboxContentItem[];
      setContentItems(items);

      const pdfItem = items.find((i) => i.kind === "PDF");
      const videoItem = items.find((i) => i.kind === "VIDEO");

      if (pdfItem?.downloadUrl) {
        const pdfRes = await fetch(pdfItem.downloadUrl, {
          headers: { Authorization: `Bearer ${current.sandboxToken}` },
        });
        if (pdfRes.ok) {
          const blob = await pdfRes.blob();
          setPdfBlobUrl(URL.createObjectURL(blob));
        }
      }

      if (videoItem?.downloadUrl) {
        const vidRes = await fetch(videoItem.downloadUrl, {
          headers: { Authorization: `Bearer ${current.sandboxToken}` },
        });
        if (vidRes.ok) {
          const blob = await vidRes.blob();
          setVideoBlobUrl(URL.createObjectURL(blob));
        }
      }
    } finally {
      setRunningScenario(null);
    }
  }

  const curlSnippet = useMemo(() => {
    const qs = queryText.trim()
      ? `?${queryText.trim().replace(/^\?/, "")}`
      : "";
    const authHeader = currentSpec.requiresAuth
      ? ` \\\n  -H "Authorization: Bearer <SANDBOX_TOKEN>"`
      : "";
    if (method === "GET") {
      return `curl -s "${currentSpec.path}${qs}"${authHeader}`;
    }
    const compactBody = bodyText.replace(/\n\s*/g, " ").trim() || "{}";
    return `curl -s -X ${method} "${currentSpec.path}${qs}"${authHeader} \\\n  -H "Content-Type: application/json" \\\n  -d '${compactBody}'`;
  }, [currentSpec, method, queryText, bodyText]);

  const ArrowBack = fa ? ArrowRight : ArrowLeft;
  const lessonItem = contentItems?.find((i) => i.kind === "LESSON");
  const pdfItem = contentItems?.find((i) => i.kind === "PDF");
  const videoItem = contentItems?.find((i) => i.kind === "VIDEO");

  return (
    <div className="min-h-screen bg-background text-foreground py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Top Nav & Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <Terminal className="h-3.5 w-3.5 text-amber-600" />
              <span>
                {fa
                  ? "محیط آزمایشی و API تست آکادمی (Sandbox)"
                  : "Academy Test API & Sandbox Environment"}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {fa
                ? "کنسول تست API، ایزوله‌سازی دو دانشجو و محتوای دوره"
                : "Dedicated Student API Sandbox & Isolation Console"}
            </h1>
            <p className="text-sm text-muted-foreground max-w-2xl">
              {fa
                ? "آزمایش کامل عملیات دانشجو، رد دسترسی ۴۰۳ از Endpoint مدیریتی ساختگی، جداسازی هم‌زمان دو حساب مستقل (A و B) و دسترسی به PDF، ویدئو و درس متنی پس از پرداخت."
                : "Test student APIs, genuine 403 admin denial on synthetic endpoints, two-student cross-account isolation (Slots A & B), and post-payment PDF/Video/Text lessons."}
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium hover:bg-muted transition"
          >
            <ArrowBack className="h-4 w-4" />
            <span>{fa ? "بازگشت به سایت" : "Back to site"}</span>
          </Link>
        </div>

        {/* Security Guarantees Card */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm">
              <p className="font-semibold text-foreground">
                {fa
                  ? "ایزوله‌سازی کامل امنیتی و عدم دسترسی به اطلاعات حساس"
                  : "Strict Sandbox Isolation & Secret Protection"}
              </p>
              <p className="text-muted-foreground text-xs leading-relaxed">
                {fa
                  ? "این محیط هیچ‌گونه دسترسی به فایل تنظیمات سرور، رمز دیتابیس، کلیدهای نشست، رمز یا توکن ادمین اصلی ندارد. فایل‌های PDF و ویدئو تنها پس از تأیید پرداخت (CONFIRMED + PAID) با هدر Authorization سرو می‌شوند."
                  : "Zero access to server env secrets, DB credentials, session keys, or production admin tokens. PDF & MP4 files are streamed strictly after CONFIRMED + PAID verification via Bearer auth."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 text-xs font-mono text-emerald-700 dark:text-emerald-400">
            <Lock className="h-3.5 w-3.5" />
            <span>ROLE: SANDBOX_STUDENT</span>
          </div>
        </motion.div>

        {/* 1. Dual-Student Provisioner (Slot A & Slot B) */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <h2 className="font-semibold text-base">
                {fa
                  ? "۱. مدیریت هم‌زمان دو حساب آزمایشی مستقل (حساب A و حساب B)"
                  : "1. Dual Independent Sandbox Accounts (Slot A & Slot B)"}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleProvisionBothStudents}
                disabled={provisioning}
                className="inline-flex items-center gap-2 rounded-lg bg-foreground text-background px-3.5 py-2 text-xs font-medium hover:opacity-90 transition disabled:opacity-50"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>
                  {provisioning
                    ? fa
                      ? "در حال ساخت..."
                      : "Provisioning..."
                    : fa
                      ? "ساخت هم‌زمان هر دو حساب A و B"
                      : "Provision Both A & B"}
                </span>
              </button>
              {sandboxToken && (
                <button
                  type="button"
                  onClick={resetActiveSandbox}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted transition disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>
                    {fa ? `بازنشانی حساب ${activeSlot}` : `Reset Slot ${activeSlot}`}
                  </span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <label className="space-y-1 text-xs">
              <span className="text-muted-foreground block">
                {fa ? "اسلات فعال برای ساخت/ارسال" : "Active Caller Slot"}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(["A", "B"] as const).map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      setActiveSlot(slot);
                      if (sessions[slot]?.phone) {
                        setDemoPhone(sessions[slot]!.phone);
                      } else {
                        setDemoPhone(slot === "B" ? "09120002233" : "09120001122");
                      }
                    }}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      activeSlot === slot
                        ? "bg-foreground text-background border-foreground"
                        : "bg-background border-border hover:bg-muted"
                    }`}
                  >
                    {fa ? `حساب ${slot}` : `Student ${slot}`}
                  </button>
                ))}
              </div>
            </label>

            <label className="space-y-1 text-xs">
              <span className="text-muted-foreground block">
                {fa ? "شماره موبایل آزمایشی" : "Sandbox Phone"}
              </span>
              <input
                type="text"
                dir="ltr"
                value={demoPhone}
                onChange={(e) => setDemoPhone(e.target.value)}
                placeholder="09120001122"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="text-muted-foreground block">
                {fa
                  ? "رمز دلخواه (خالی = خودکار)"
                  : "Custom Password (blank = auto)"}
              </span>
              <input
                type="password"
                dir="ltr"
                value={customPassword}
                onChange={(e) => setCustomPassword(e.target.value)}
                placeholder={fa ? "حداقل ۶ کاراکتر یا خالی" : "Min 6 chars"}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono"
              />
            </label>

            <div className="flex flex-col justify-end">
              <button
                type="button"
                onClick={() => handleProvisionSingle(activeSlot)}
                disabled={provisioning}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-3.5 py-2 text-sm font-medium hover:bg-muted transition disabled:opacity-50"
              >
                <KeyRound className="h-4 w-4" />
                <span>
                  {fa ? `ساخت / ورود حساب ${activeSlot}` : `Provision Slot ${activeSlot}`}
                </span>
              </button>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={alsoCreatePortal}
              onChange={(e) => setAlsoCreatePortal(e.target.checked)}
              className="rounded border-border"
            />
            <span>
              {fa
                ? "هم‌زمان حساب واقعی با نقش محدود STUDENT (فقط دسترسی /panel، بدون دسترسی مدیریت) هم ایجاد شود"
                : "Also create a limited real STUDENT portal account (/panel only, zero admin access)"}
            </span>
          </label>

          {/* Dual Slot Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(["A", "B"] as const).map((slot) => {
              const s = sessions[slot];
              const isSelected = activeSlot === slot;
              return (
                <div
                  key={slot}
                  className={`rounded-lg border p-3.5 space-y-2 text-xs transition ${
                    isSelected
                      ? "border-foreground/70 bg-muted/50"
                      : "border-border bg-muted/20"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSlot(slot);
                        if (s?.phone) setDemoPhone(s.phone);
                      }}
                      className="flex items-center gap-2 text-start font-semibold"
                    >
                      <span
                        className={`inline-flex h-5 w-5 items-center justify-center rounded-md text-[11px] font-mono ${
                          isSelected
                            ? "bg-foreground text-background"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {slot}
                      </span>
                      <span>
                        {s
                          ? s.name
                          : fa
                            ? `حساب آزمایشی ${slot} (هنوز ساخته نشده)`
                            : `Student ${slot} (not provisioned)`}
                      </span>
                    </button>
                    {isSelected && (
                      <span className="rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 text-[10px] font-mono">
                        {fa ? "ارسال‌کننده فعال" : "ACTIVE CALLER"}
                      </span>
                    )}
                  </div>

                  {s ? (
                    <>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
                        <span dir="ltr" className="font-mono">
                          {s.phone}
                        </span>
                        <span dir="ltr" className="font-mono">
                          ID: {s.accountId.slice(0, 10)}…
                        </span>
                        {s.firstEnrollmentId && (
                          <span dir="ltr" className="font-mono">
                            Enr: {s.firstEnrollmentId.slice(0, 8)}…
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div
                          dir="ltr"
                          className="font-mono text-[11px] text-muted-foreground truncate max-w-[240px]"
                        >
                          {showTokens
                            ? s.sandboxToken
                            : `${s.sandboxToken.slice(0, 10)}••••••••${s.sandboxToken.slice(-5)}`}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setShowTokens((v) => !v)}
                            className="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-1 hover:bg-muted"
                          >
                            {showTokens ? (
                              <EyeOff className="h-3 w-3" />
                            ) : (
                              <Eye className="h-3 w-3" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await navigator.clipboard.writeText(s.sandboxToken);
                              setCopiedTokenSlot(slot);
                              setTimeout(() => setCopiedTokenSlot(null), 1500);
                            }}
                            className="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-1 hover:bg-muted"
                          >
                            {copiedTokenSlot === slot ? (
                              <Check className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            <span>{fa ? "کپی" : "Copy"}</span>
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-muted-foreground">
                      {fa
                        ? "برای تست دسترسی متقاطع، دکمه «ساخت هم‌زمان هر دو حساب A و B» را بزنید."
                        : "Click 'Provision Both A & B' above to run simultaneous isolation tests."}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Quick Verification Scenarios (Admin 403 + Two-Student Isolation + Paid Course Content) */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold text-base">
              {fa
                ? "۲. سناریوهای آزمایشی امنیت و محتوای دوره (پاسخ واقعی API)"
                : "2. Live Security & Paid Course Content Scenarios"}
            </h2>
            <span className="text-xs text-muted-foreground">
              {fa
                ? `ارسال‌کننده فعلی: حساب ${activeSlot}`
                : `Active caller: Slot ${activeSlot}`}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Admin 403 Card */}
            <div className="rounded-xl border border-border bg-background/60 p-4 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <ShieldAlert className="h-4 w-4 text-red-500" />
                  <span>{fa ? "تست رد دسترسی ادمین (۴۰۳)" : "Sandbox Admin 403 Test"}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {fa
                    ? "درخواست به /api/sandbox/admin/ با توکن دانشجوی آزمایشی ارسال و پاسخ واقعی 403 بررسی می‌شود."
                    : "Calls synthetic /api/sandbox/admin/ with active student Bearer token to verify genuine 403 rejection."}
                </p>
              </div>
              <button
                type="button"
                onClick={runSandboxAdmin403Test}
                disabled={runningScenario !== null}
                className="w-full rounded-lg border border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300 px-3 py-2 text-xs font-semibold hover:bg-red-500/15 transition disabled:opacity-50"
              >
                {runningScenario === "admin403"
                  ? fa
                    ? "در حال ارسال..."
                    : "Testing..."
                  : fa
                    ? "تست رد دسترسی ۴۰۳ دانشجو"
                    : "Run Admin 403 Test"}
              </button>
            </div>

            {/* Two-Student Isolation Card */}
            <div className="rounded-xl border border-border bg-background/60 p-4 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Users className="h-4 w-4 text-amber-600" />
                  <span>{fa ? "تست ایزوله‌سازی دو دانشجو (A ↔ B)" : "Two-Student Isolation Test"}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {fa
                    ? "تلاش هم‌زمان حساب B برای دسترسی به پروفایل، ثبت‌نام، تأیید و محتوای دوره حساب A و بررسی پاسخ 403."
                    : "Tests Student B targeting Student A's profile, enrollment, approval, and content — verifying 403 on all."}
                </p>
              </div>
              <button
                type="button"
                onClick={runTwoStudentIsolationSuite}
                disabled={runningScenario !== null}
                className="w-full rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 px-3 py-2 text-xs font-semibold hover:bg-amber-500/15 transition disabled:opacity-50"
              >
                {runningScenario === "isolation"
                  ? fa
                    ? "در حال اجرای تست‌ها..."
                    : "Running suite..."
                  : fa
                    ? "اجرای تست دسترسی متقاطع A ↔ B"
                    : "Run Cross-Account Suite"}
              </button>
            </div>

            {/* Course Content Post-Payment Card */}
            <div className="rounded-xl border border-border bg-background/60 p-4 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <BookOpen className="h-4 w-4 text-emerald-600" />
                  <span>
                    {fa ? "محتوای دوره پس از پرداخت" : "Post-Payment Course Content"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {fa
                    ? "ابتدا قفل بودن PDF، ویدئو و درس متنی قبل از پرداخت (403) و سپس آزادسازی بعد از Approval + PAID را بیازمایید."
                    : "Verify 403 lock before payment, then confirm & mark PAID to unlock Markdown, PDF & MP4 video."}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => loadProtectedCourseContent(false)}
                  disabled={runningScenario !== null}
                  className="rounded-lg border border-border bg-background px-2.5 py-2 text-[11px] font-medium hover:bg-muted transition disabled:opacity-50"
                >
                  {fa ? "بررسی محتوا (فعلی)" : "Check Content"}
                </button>
                <button
                  type="button"
                  onClick={() => loadProtectedCourseContent(true)}
                  disabled={runningScenario !== null}
                  className="rounded-lg bg-emerald-600 text-white px-2.5 py-2 text-[11px] font-semibold hover:bg-emerald-700 transition disabled:opacity-50"
                >
                  {fa ? "پرداخت + باز کردن محتوا" : "Pay & Unlock"}
                </button>
              </div>
            </div>
          </div>

          {/* Two-Student Isolation Results Matrix */}
          {isolationResults && (
            <div className="rounded-lg border border-border bg-muted/30 p-3.5 space-y-2">
              <div className="text-xs font-semibold">
                {fa
                  ? "نتایج بررسی دسترسی متقاطع (حساب B به منابع حساب A):"
                  : "Cross-Account Isolation Matrix (Student B -> Student A):"}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {isolationResults.map((row, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      {row.passed ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600 shrink-0" />
                      )}
                      <span>{fa ? row.labelFa : row.labelEn}</span>
                    </div>
                    <span
                      dir="ltr"
                      className={`font-mono font-semibold px-2 py-0.5 rounded ${
                        row.passed
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                          : "bg-red-500/15 text-red-700 dark:text-red-400"
                      }`}
                    >
                      HTTP {row.actualStatus}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Post-Payment Content Preview Panel */}
          {(contentError || contentItems) && (
            <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">
                  {fa
                    ? `پیش‌نمایش محتوای آموزشی دوره (حساب ${activeSlot})`
                    : `Sandbox Course Content Preview (Slot ${activeSlot})`}
                </h3>
                {contentStatus !== null && (
                  <span
                    dir="ltr"
                    className={`rounded-md px-2 py-0.5 text-xs font-mono font-semibold ${
                      contentStatus === 200
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                        : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                    }`}
                  >
                    HTTP {contentStatus}
                  </span>
                )}
              </div>

              {contentError && (
                <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                  <Lock className="h-4 w-4 shrink-0" />
                  <span>{contentError}</span>
                </div>
              )}

              {contentItems && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* Text Lesson */}
                  {lessonItem && (
                    <div className="rounded-lg border border-border bg-background p-4 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                        <BookOpen className="h-4 w-4" />
                        <span>{fa ? lessonItem.titleFa : lessonItem.titleEn}</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        {fa ? lessonItem.summaryFa : lessonItem.summaryEn}
                      </p>
                      <div className="max-h-64 overflow-auto rounded-md border border-border/60 bg-muted/20 p-3">
                        <MarkdownLessonView markdown={lessonItem.bodyMarkdown ?? ""} />
                      </div>
                    </div>
                  )}

                  {/* Real PDF Document */}
                  {pdfItem && (
                    <div className="rounded-lg border border-border bg-background p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                          <FileText className="h-4 w-4" />
                          <span>{fa ? pdfItem.titleFa : pdfItem.titleEn}</span>
                        </div>
                        {pdfBlobUrl && (
                          <a
                            href={pdfBlobUrl}
                            download="neeleh-sandbox-course-guide.pdf"
                            className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-[11px] hover:bg-muted"
                          >
                            <Download className="h-3 w-3" />
                            <span>PDF</span>
                          </a>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        {fa ? pdfItem.summaryFa : pdfItem.summaryEn}
                      </p>
                      {pdfBlobUrl ? (
                        <iframe
                          title="Sandbox PDF Preview"
                          src={pdfBlobUrl}
                          className="w-full h-64 rounded-md border border-border bg-white"
                        />
                      ) : (
                        <div className="h-64 flex items-center justify-center rounded-md border border-dashed border-border text-xs text-muted-foreground">
                          {fa ? "در حال دریافت فایل PDF..." : "Loading PDF..."}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Real MP4 Video */}
                  {videoItem && (
                    <div className="rounded-lg border border-border bg-background p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                          <Film className="h-4 w-4" />
                          <span>{fa ? videoItem.titleFa : videoItem.titleEn}</span>
                        </div>
                        {videoItem.durationLabel && (
                          <span className="text-[11px] font-mono text-muted-foreground">
                            {videoItem.durationLabel}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        {fa ? videoItem.summaryFa : videoItem.summaryEn}
                      </p>
                      {videoBlobUrl ? (
                        <video
                          controls
                          playsInline
                          src={videoBlobUrl}
                          className="w-full h-64 rounded-md border border-border bg-black object-contain"
                        />
                      ) : (
                        <div className="h-64 flex items-center justify-center rounded-md border border-dashed border-border text-xs text-muted-foreground">
                          {fa ? "در حال دریافت ویدئوی MP4..." : "Loading MP4 video..."}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3. Interactive Explorer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Endpoint List */}
          <div className="lg:col-span-5 space-y-2">
            <h2 className="text-sm font-semibold text-muted-foreground px-1">
              {fa ? "۳. انتخاب عملیات API آزمایشی" : "3. Select Sandbox API Operation"}
            </h2>
            <div className="space-y-2">
              {ENDPOINTS.map((spec) => {
                const active = spec.key === currentSpec.key;
                return (
                  <button
                    key={spec.key}
                    type="button"
                    onClick={() => selectEndpoint(spec)}
                    className={`w-full text-start rounded-xl border p-3.5 transition ${
                      active
                        ? "border-foreground bg-card shadow-sm"
                        : "border-border bg-card/60 hover:bg-card"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm">
                        {fa ? spec.titleFa : spec.titleEn}
                      </span>
                      <span
                        dir="ltr"
                        className="text-[11px] font-mono text-muted-foreground shrink-0"
                      >
                        {spec.methods.join(" / ")}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {fa ? spec.purposeFa : spec.purposeEn}
                    </p>
                    <div
                      dir="ltr"
                      className="text-[11px] font-mono text-amber-700 dark:text-amber-400 mt-1.5"
                    >
                      {spec.path}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Request & Response Workbench */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl border border-border bg-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-base">
                    {fa ? currentSpec.titleFa : currentSpec.titleEn}
                  </h3>
                  <p dir="ltr" className="text-xs font-mono text-muted-foreground">
                    {currentSpec.path}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {currentSpec.methods.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMethod(m)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition ${
                        method === m
                          ? "bg-foreground text-background border-foreground"
                          : "bg-background border-border hover:bg-muted"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <label className="space-y-1 text-xs">
                  <span className="text-muted-foreground block">
                    {fa ? "پارامترهای کوئری (اختیاری)" : "Query string (optional)"}
                  </span>
                  <input
                    type="text"
                    dir="ltr"
                    value={queryText}
                    onChange={(e) => setQueryText(e.target.value)}
                    placeholder="accountId=...&enrollmentId=..."
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-mono"
                  />
                </label>

                {method !== "GET" && (
                  <label className="space-y-1 text-xs">
                    <span className="text-muted-foreground block">
                      {fa ? "بدنه JSON درخواست" : "JSON Request Body"}
                    </span>
                    <textarea
                      dir="ltr"
                      rows={8}
                      value={bodyText}
                      onChange={(e) => setBodyText(e.target.value)}
                      className="w-full rounded-lg border border-border bg-background p-3 text-xs font-mono leading-relaxed"
                    />
                  </label>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={runRequest}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-lg bg-foreground text-background px-4 py-2 text-sm font-medium hover:opacity-90 transition disabled:opacity-50"
                >
                  <Play className="h-4 w-4" />
                  <span>
                    {loading
                      ? fa
                        ? "در حال اجرا..."
                        : "Running..."
                      : fa
                        ? `اجرای درخواست (حساب ${activeSlot})`
                        : `Execute as Slot ${activeSlot}`}
                  </span>
                </button>
                <span className="text-xs text-muted-foreground">
                  {currentSpec.requiresAuth
                    ? sandboxToken
                      ? fa
                        ? `توکن حساب ${activeSlot} متصل است`
                        : `Slot ${activeSlot} Bearer attached`
                      : fa
                        ? "نیازمند توکن سندباکس (ابتدا بخش ۱ را اجرا کنید)"
                        : "Requires sandbox token (provision or login first)"
                    : fa
                      ? "بدون نیاز به هدر احراز هویت"
                      : "Public / credential endpoint"}
                </span>
              </div>

              {/* cURL Preview */}
              <div className="rounded-lg border border-border bg-muted/40 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-mono">cURL</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(curlSnippet);
                      setCopiedCurl(true);
                      setTimeout(() => setCopiedCurl(false), 1500);
                    }}
                    className="inline-flex items-center gap-1 hover:text-foreground"
                  >
                    {copiedCurl ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{fa ? "کپی دستور" : "Copy cURL"}</span>
                  </button>
                </div>
                <pre
                  dir="ltr"
                  className="text-[11px] font-mono overflow-x-auto whitespace-pre-wrap text-foreground/90"
                >
                  {curlSnippet}
                </pre>
              </div>
            </div>

            {/* Live JSON Response */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">
                  {fa ? "خروجی پاسخ سرور" : "Server Response"}
                </h3>
                {responseStatus !== null && (
                  <span
                    dir="ltr"
                    className={`rounded-md px-2 py-0.5 text-xs font-mono font-semibold ${
                      responseStatus >= 200 && responseStatus < 300
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                        : "bg-red-500/15 text-red-700 dark:text-red-400"
                    }`}
                  >
                    HTTP {responseStatus}
                  </span>
                )}
              </div>
              <pre
                dir="ltr"
                className="min-h-[220px] max-h-[420px] overflow-auto rounded-lg border border-border bg-background p-3.5 text-xs font-mono leading-relaxed text-foreground/90"
              >
                {responseJson ||
                  (fa
                    ? "// برای مشاهده پاسخ JSON، ابتدا حساب آزمایشی بسازید یا یکی از سناریوها را اجرا کنید."
                    : "// Provision demo accounts or run a request/scenario above to inspect the JSON response.")}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
