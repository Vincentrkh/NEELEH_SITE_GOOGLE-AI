import { randomBytes } from "crypto";
import { db } from "./db";
import { hashPassword } from "./auth";
import { generateTrackingCode } from "./domain/academy-rules";
import { isValidPhone, normalizePhone } from "./format";
import {
  createSandboxSession,
  toSafeSandboxAccount,
  type SandboxStudentContext,
} from "./sandbox-auth";

const FALLBACK_MODULES = [
  { key: "mod_1_onboarding", title: "آشنایی با محیط دوره و نصب ابزارها", order: 0 },
  { key: "mod_2_foundations", title: "مبانی استانداردهای فنی و جریان کار", order: 1 },
  { key: "mod_3_workshop", title: "کارگاه عملی و تمرین پروژه‌محور", order: 2 },
  { key: "mod_4_capstone", title: "ارزیابی نهایی و تحویل پروژه", order: 3 },
];

export async function ensureSandboxProgressRows(
  enrollmentId: string,
  courseId: string,
) {
  const existing = await db.sandboxProgress.findMany({
    where: { enrollmentId },
    orderBy: { order: "asc" },
  });
  if (existing.length > 0) return existing;

  const sections = await db.courseSection.findMany({
    where: { courseId },
    orderBy: { order: "asc" },
    select: { id: true, title: true, order: true },
  });

  const defs =
    sections.length > 0
      ? sections.map((s, idx) => ({
          key: `sec_${s.id}`,
          title: s.title,
          order: idx,
        }))
      : FALLBACK_MODULES;

  await db.sandboxProgress.createMany({
    data: defs.map((m) => ({
      enrollmentId,
      moduleKey: m.key,
      moduleTitle: m.title,
      order: m.order,
      completed: false,
    })),
  });

  return db.sandboxProgress.findMany({
    where: { enrollmentId },
    orderBy: { order: "asc" },
  });
}

export function summarizeSandboxProgress(
  rows: Array<{
    moduleKey: string;
    moduleTitle: string;
    order: number;
    completed: boolean;
    completedAt: Date | null;
  }>,
) {
  const totalModules = rows.length;
  const completedModules = rows.filter((r) => r.completed).length;
  const progressPercent =
    totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0;

  return {
    totalModules,
    completedModules,
    progressPercent,
    examEligible: progressPercent >= 70,
    modules: rows.map((r) => ({
      moduleKey: r.moduleKey,
      moduleTitle: r.moduleTitle,
      order: r.order,
      completed: r.completed,
      completedAt: r.completedAt ? r.completedAt.toISOString() : null,
    })),
  };
}

export async function seedSandboxStarterActivity(accountId: string) {
  const firstCourse = await db.course.findFirst({
    where: { published: true },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
    select: { id: true, slug: true, title: true, price: true },
  });

  let sampleEnrollmentId: string | null = null;
  if (firstCourse) {
    const existingEnrollment = await db.sandboxEnrollment.findUnique({
      where: {
        accountId_courseId: { accountId, courseId: firstCourse.id },
      },
    });
    if (!existingEnrollment) {
      const created = await db.sandboxEnrollment.create({
        data: {
          accountId,
          courseId: firstCourse.id,
          trackingCode: generateTrackingCode("SBX", firstCourse.slug),
          status: "PENDING",
          paymentStatus: "UNPAID",
          priceSnapshot: firstCourse.price,
          note: "ثبت‌نام آزمایشی اولیه در محیط سندباکس",
        },
      });
      sampleEnrollmentId = created.id;
      await ensureSandboxProgressRows(created.id, firstCourse.id);
    } else {
      sampleEnrollmentId = existingEnrollment.id;
    }
  }

  const msgCount = await db.sandboxMessage.count({ where: { accountId } });
  if (msgCount === 0) {
    await db.sandboxMessage.create({
      data: {
        accountId,
        courseId: firstCourse?.id ?? null,
        title: "خوش‌آمدگویی به محیط آزمایشی آکادمی نیله",
        body: "این حساب با دسترسی محدود دانشجویی ساخته شده و کاملاً از داده‌های اصلی، مدیران و تنظیمات سرور ایزوله است. می‌توانید ثبت‌نام، تایید آزمایشی، پیشرفت دوره و پیام‌ها را بدون محدودیت تست کنید.",
        category: "SYSTEM",
      },
    });
  }

  return { sampleEnrollmentId, starterCourseSlug: firstCourse?.slug ?? null };
}

export async function provisionSandboxDemoStudent(options: {
  slot?: "A" | "B";
  phone?: string;
  password?: string;
  name?: string;
  alsoCreateLimitedPortalStudent?: boolean;
}): Promise<{
  slot: "A" | "B";
  account: SandboxStudentContext;
  sandboxToken: string;
  expiresAt: string;
  demoPhone: string;
  temporaryPassword?: string;
  portalStudentStatus: "SKIPPED" | "CREATED" | "EXISTING_PROTECTED";
  starterCourseSlug: string | null;
}> {
  const slot: "A" | "B" = options.slot === "B" ? "B" : "A";
  const defaultPhoneForSlot = slot === "B" ? "09120002233" : "09120001122";
  const defaultNameForSlot =
    slot === "B"
      ? "دانشجوی آزمایشی دوم (حساب B)"
      : "دانشجوی آزمایشی اول (حساب A)";
  const defaultNameEnForSlot =
    slot === "B" ? "Neeleh Sandbox Student B" : "Neeleh Sandbox Student A";
  const defaultEmailForSlot =
    slot === "B"
      ? "sandbox-student-b@neeleh.academy"
      : "sandbox-student-a@neeleh.academy";

  const envPhone =
    slot === "A" ? normalizePhone(process.env.SANDBOX_DEMO_PHONE ?? "") : "";
  const requestedPhone = normalizePhone(options.phone ?? "");
  const phone = isValidPhone(requestedPhone)
    ? requestedPhone
    : isValidPhone(envPhone)
      ? envPhone
      : defaultPhoneForSlot;

  const cleanName = (options.name ?? "").trim();
  const name = cleanName.length >= 3 ? cleanName.slice(0, 80) : defaultNameForSlot;

  const requestedPassword = String(options.password ?? "");
  const envPassword = (process.env.SANDBOX_DEMO_PASSWORD ?? "").trim();

  let passwordToUse = "";
  let temporaryPassword: string | undefined;

  if (requestedPassword.length >= 6 && requestedPassword.length <= 128) {
    passwordToUse = requestedPassword;
  } else if (slot === "A" && envPassword.length >= 6 && envPassword.length <= 128) {
    passwordToUse = envPassword;
  } else {
    passwordToUse = `Sbx#${randomBytes(6).toString("base64url")}`;
    temporaryPassword = passwordToUse;
  }

  const hashed = hashPassword(passwordToUse);

  const existingSandbox = await db.sandboxAccount.findUnique({
    where: { phone },
    select: { id: true, isDemo: true },
  });

  if (existingSandbox && !existingSandbox.isDemo) {
    throw new Error("CUSTOM_SANDBOX_ACCOUNT_EXISTS");
  }

  const account = existingSandbox
    ? await db.sandboxAccount.update({
        where: { id: existingSandbox.id },
        data: {
          name,
          nameEn: defaultNameEnForSlot,
          email: defaultEmailForSlot,
          password: hashed,
          isDemo: true,
        },
      })
    : await db.sandboxAccount.create({
        data: {
          phone,
          name,
          nameEn: defaultNameEnForSlot,
          email: defaultEmailForSlot,
          password: hashed,
          field: "معماری و طراحی محاسباتی",
          education: "کارشناسی معماری (محیط تست)",
          bio: `حساب دانشجوی آزمایشی ${slot} با دسترسی محدود برای تست ایزوله‌سازی API آکادمی`,
          telegram: slot === "B" ? "@neeleh_sandbox_b" : "@neeleh_sandbox_a",
          role: "SANDBOX_STUDENT",
          isDemo: true,
        },
      });

  const { sampleEnrollmentId: _, starterCourseSlug } =
    await seedSandboxStarterActivity(account.id);
  void _;

  let portalStudentStatus:
    | "SKIPPED"
    | "CREATED"
    | "EXISTING_PROTECTED" = "SKIPPED";

  if (options.alsoCreateLimitedPortalStudent) {
    const existingPortalUser = await db.user.findUnique({
      where: { phone },
      select: { id: true },
    });

    if (existingPortalUser) {
      portalStudentStatus = "EXISTING_PROTECTED";
    } else {
      const studentRole = await db.role.findUnique({
        where: { name: "STUDENT" },
      });

      await db.user.create({
        data: {
          phone,
          name,
          nameEn: defaultNameEnForSlot,
          password: hashed,
          email: defaultEmailForSlot,
          field: "معماری (حساب آزمایشی)",
          telegram: slot === "B" ? "@neeleh_sandbox_b" : "@neeleh_sandbox_a",
          userRoles: studentRole
            ? { create: [{ roleId: studentRole.id }] }
            : undefined,
        },
      });
      portalStudentStatus = "CREATED";
    }
  }

  const { sandboxToken, expiresAt } = await createSandboxSession(account.id);

  return {
    slot,
    account: toSafeSandboxAccount(account),
    sandboxToken,
    expiresAt: expiresAt.toISOString(),
    demoPhone: account.phone,
    ...(temporaryPassword ? { temporaryPassword } : {}),
    portalStudentStatus,
    starterCourseSlug,
  };
}

export async function resetSandboxAccountData(accountId: string) {
  await db.sandboxEnrollment.deleteMany({ where: { accountId } });
  await db.sandboxMessage.deleteMany({ where: { accountId } });
  const seeded = await seedSandboxStarterActivity(accountId);
  return seeded;
}
