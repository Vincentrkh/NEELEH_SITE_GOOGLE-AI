"use client";

import { useState, useMemo } from "react";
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
} from "lucide-react";
import { useLang } from "@/components/language-provider";

type EndpointKey =
  | "register"
  | "login"
  | "profile"
  | "courses"
  | "enrollment"
  | "approval"
  | "dashboard"
  | "messages"
  | "progress";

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
    purposeFa: "دریافت یا ویرایش مشخصات دانشجوی آزمایشی جاری",
    purposeEn: "Fetch or update the signed-in sandbox student profile",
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
    purposeEn: "Check enrollment status, enroll in a course, or cancel in sandbox",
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
    titleFa: "Approval — تأیید ثبت‌نام (آزمایشی)",
    titleEn: "Approval — Confirm Enrollment",
    purposeFa: "شبیه‌سازی تأیید ثبت‌نام در محیط آزمایشی بدون نیاز به دسترسی ادمین",
    purposeEn: "Simulate enrollment approval strictly for own sandbox enrollment",
    path: "/api/sandbox/approval/",
    methods: ["POST"],
    defaultMethod: "POST",
    requiresAuth: true,
    sampleBody: {
      decision: "CONFIRMED",
      markPaid: true,
      note: "تأیید خودکار در محیط تست",
    },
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
];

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

  // Credentials and Bearer token stay strictly in React memory — NEVER localStorage/sessionStorage
  const [sandboxToken, setSandboxToken] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [demoPhone, setDemoPhone] = useState("09120001122");
  const [customPassword, setCustomPassword] = useState("");
  const [lastIssuedPassword, setLastIssuedPassword] = useState("");
  const [alsoCreatePortal, setAlsoCreatePortal] = useState(false);
  const [accountSummary, setAccountSummary] = useState<{
    name: string;
    phone: string;
    role: string;
    permissionsCount: number;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [provisioning, setProvisioning] = useState(false);
  const [responseStatus, setResponseStatus] = useState<number | null>(null);
  const [responseJson, setResponseJson] = useState<string>("");
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);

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
          ...(spec.key === "login" && demoPhone ? { phone: demoPhone } : {}),
          ...(spec.key === "login" && lastIssuedPassword
            ? { password: lastIssuedPassword }
            : {}),
        }
      : {};
    setBodyText(JSON.stringify(initialBody, null, 2));
  }

  async function provisionDemo() {
    setProvisioning(true);
    try {
      const payload: Record<string, unknown> = {
        phone: demoPhone.trim() || undefined,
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
      const data = await res.json();
      setResponseStatus(res.status);
      setResponseJson(JSON.stringify(data, null, 2));

      if (res.ok && data.sandboxToken) {
        setSandboxToken(data.sandboxToken);
        setDemoPhone(data.demoPhone ?? demoPhone);
        const issuedPass =
          data.temporaryPassword ??
          (customPassword.trim().length >= 6 ? customPassword.trim() : "");
        if (issuedPass) setLastIssuedPassword(issuedPass);
        if (data.account) {
          setAccountSummary({
            name: data.account.name,
            phone: data.account.phone,
            role: data.account.role,
            permissionsCount: Array.isArray(data.account.permissions)
              ? data.account.permissions.length
              : 0,
          });
        }
      }
    } catch (e) {
      setResponseStatus(500);
      setResponseJson(
        JSON.stringify({ error: String(e) }, null, 2),
      );
    } finally {
      setProvisioning(false);
    }
  }

  async function resetSandbox() {
    if (!sandboxToken) return;
    setLoading(true);
    try {
      const res = await fetch("/api/sandbox/reset/", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${sandboxToken}`,
        },
      });
      const data = await res.json();
      setResponseStatus(res.status);
      setResponseJson(JSON.stringify(data, null, 2));
    } finally {
      setLoading(false);
    }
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
      const data = await res.json();
      setResponseStatus(res.status);
      setResponseJson(JSON.stringify(data, null, 2));

      if (res.ok && data.sandboxToken) {
        setSandboxToken(data.sandboxToken);
        if (data.account) {
          setAccountSummary({
            name: data.account.name,
            phone: data.account.phone,
            role: data.account.role,
            permissionsCount: Array.isArray(data.account.permissions)
              ? data.account.permissions.length
              : 0,
          });
        }
      }
    } catch (e) {
      setResponseStatus(500);
      setResponseJson(JSON.stringify({ error: String(e) }, null, 2));
    } finally {
      setLoading(false);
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
                ? "کنسول تست API اختصاصی دانشجو"
                : "Dedicated Student API Sandbox"}
            </h1>
            <p className="text-sm text-muted-foreground max-w-2xl">
              {fa
                ? "تمامی عملیات Register، Login، Profile، Courses، Enrollment، Approval، Dashboard، Messages و Progress در این محیط به صورت کاملاً ایزوله و با دسترسی محدود دانشجویی قابل آزمایش است."
                : "Test Register, Login, Profile, Courses, Enrollment, Approval, Dashboard, Messages, and Progress in a strictly isolated student sandbox."}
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
                  ? "این API هیچ‌گونه دسترسی به فایل تنظیمات سرور، رمز دیتابیس، کلید امضای نشست، رمز یا توکن مدیر سایت ندارد. داده‌های آزمایشی در جدول‌های جداگانه ذخیره می‌شوند و توکن آزمایشی فقط در حافظه موقت مرورگر نگهداری می‌شود."
                  : "No access to server environment secrets, database passwords, JWT keys, or admin credentials. Test mutations are isolated from production enrollments and tokens live only in JS memory."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 text-xs font-mono text-emerald-700 dark:text-emerald-400">
            <Lock className="h-3.5 w-3.5" />
            <span>ROLE: SANDBOX_STUDENT</span>
          </div>
        </motion.div>

        {/* Demo Account Provisioner */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-primary" />
              <h2 className="font-semibold text-base">
                {fa
                  ? "۱. ساخت / آماده‌سازی حساب دانشجوی آزمایشی (دسترسی محدود)"
                  : "1. Provision Limited Test Student Account"}
              </h2>
            </div>
            {sandboxToken && (
              <button
                type="button"
                onClick={resetSandbox}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted transition disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{fa ? "بازنشانی داده‌های سندباکس" : "Reset Sandbox Data"}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                  ? "رمز دلخواه (خالی = تولید رمز موقت خودکار)"
                  : "Custom Password (blank = auto-generate)"}
              </span>
              <input
                type="password"
                dir="ltr"
                value={customPassword}
                onChange={(e) => setCustomPassword(e.target.value)}
                placeholder={fa ? "حداقل ۶ کاراکتر یا خالی" : "Min 6 chars or leave blank"}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono"
              />
            </label>
            <div className="flex flex-col justify-end gap-2">
              <button
                type="button"
                onClick={provisionDemo}
                disabled={provisioning}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-foreground text-background px-4 py-2 text-sm font-medium hover:opacity-90 transition disabled:opacity-50"
              >
                <KeyRound className="h-4 w-4" />
                <span>
                  {provisioning
                    ? fa
                      ? "در حال آماده‌سازی..."
                      : "Provisioning..."
                    : fa
                      ? "ساخت حساب دانشجوی آزمایشی + توکن"
                      : "Provision Test Student & Token"}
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

          {(sandboxToken || accountSummary) && (
            <div className="rounded-lg border border-border bg-muted/40 p-3 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-3">
                  {accountSummary && (
                    <>
                      <span>
                        <strong>{fa ? "نام:" : "Name:"}</strong> {accountSummary.name}
                      </span>
                      <span dir="ltr" className="font-mono">
                        {accountSummary.phone}
                      </span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-400">
                        {accountSummary.role} ({accountSummary.permissionsCount}{" "}
                        {fa ? "مجوز محدود" : "scoped perms"})
                      </span>
                    </>
                  )}
                  {lastIssuedPassword && (
                    <span dir="ltr" className="font-mono bg-background px-2 py-0.5 rounded border border-border">
                      Pass: {showToken ? lastIssuedPassword : "••••••••"}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowToken((v) => !v)}
                    className="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-1 hover:bg-muted"
                  >
                    {showToken ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                    <span>{showToken ? (fa ? "مخفی" : "Hide") : fa ? "نمایش" : "Show"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(sandboxToken);
                      setCopiedToken(true);
                      setTimeout(() => setCopiedToken(false), 1500);
                    }}
                    className="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-1 hover:bg-muted"
                  >
                    {copiedToken ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{fa ? "کپی توکن" : "Copy Token"}</span>
                  </button>
                </div>
              </div>
              <div dir="ltr" className="font-mono text-[11px] break-all text-muted-foreground">
                Bearer:{" "}
                {showToken
                  ? sandboxToken
                  : `${sandboxToken.slice(0, 10)}••••••••••••••••••••${sandboxToken.slice(-6)}`}
              </div>
            </div>
          )}
        </div>

        {/* Interactive Explorer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Endpoint List */}
          <div className="lg:col-span-5 space-y-2">
            <h2 className="text-sm font-semibold text-muted-foreground px-1">
              {fa ? "۲. انتخاب عملیات API آزمایشی" : "2. Select Sandbox API Operation"}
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
                    placeholder="tier=BEGINNER&search=revit"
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
                        ? "اجرای درخواست تست"
                        : "Execute Request"}
                  </span>
                </button>
                <span className="text-xs text-muted-foreground">
                  {currentSpec.requiresAuth
                    ? sandboxToken
                      ? fa
                        ? "توکن سندباکس متصل است"
                        : "Sandbox Bearer attached"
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
                    ? "// برای مشاهده پاسخ JSON، ابتدا حساب آزمایشی بسازید یا درخواست را اجرا کنید."
                    : "// Provision a demo student or click Execute Request to inspect the JSON response.")}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
