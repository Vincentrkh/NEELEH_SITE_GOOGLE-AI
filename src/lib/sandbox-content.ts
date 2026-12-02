import path from "path";
import fs from "fs/promises";
import { db } from "./db";

const MEDIA_DIR = path.resolve(process.cwd(), "src", "lib", "sandbox-media");

const ALLOWED_ASSETS = {
  pdf: {
    filename: "sample-guide.pdf",
    mimeType: "application/pdf",
    downloadName: "neeleh-sandbox-course-guide.pdf",
  },
  video: {
    filename: "sample-lesson.mp4",
    mimeType: "video/mp4",
    downloadName: "neeleh-sandbox-sample-lesson.mp4",
  },
} as const;

export type SandboxAssetKind = keyof typeof ALLOWED_ASSETS;

export type SandboxLessonItem = {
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

export function resolveSafeSandboxAssetPath(kind: SandboxAssetKind): {
  filePath: string;
  mimeType: string;
  downloadName: string;
} {
  const entry = ALLOWED_ASSETS[kind];
  const resolved = path.resolve(MEDIA_DIR, entry.filename);
  if (!resolved.startsWith(MEDIA_DIR + path.sep)) {
    throw new Error("INVALID_SANDBOX_ASSET_PATH");
  }
  return {
    filePath: resolved,
    mimeType: entry.mimeType,
    downloadName: entry.downloadName,
  };
}

export async function readSandboxAssetBuffer(kind: SandboxAssetKind): Promise<{
  buffer: Buffer;
  mimeType: string;
  downloadName: string;
}> {
  const meta = resolveSafeSandboxAssetPath(kind);
  const buffer = await fs.readFile(meta.filePath);
  return {
    buffer,
    mimeType: meta.mimeType,
    downloadName: meta.downloadName,
  };
}

export type SandboxContentAccessCheck =
  | {
      allowed: true;
      enrollment: {
        id: string;
        trackingCode: string;
        status: string;
        paymentStatus: string;
        confirmedAt: Date | null;
      };
      course: {
        id: string;
        slug: string;
        title: string;
        titleEn: string | null;
      };
    }
  | {
      allowed: false;
      status: 403 | 404;
      code:
        | "CROSS_ACCOUNT_FORBIDDEN"
        | "ENROLLMENT_NOT_FOUND"
        | "PAYMENT_OR_APPROVAL_REQUIRED";
      messageFa: string;
      messageEn: string;
      enrollmentStatus?: string;
      paymentStatus?: string;
    };

export async function verifySandboxCourseContentAccess(
  studentId: string,
  options: {
    requestedAccountId?: string;
    enrollmentId?: string;
    courseSlug?: string;
  },
): Promise<SandboxContentAccessCheck> {
  const reqAccId = (options.requestedAccountId ?? "").trim();
  if (reqAccId && reqAccId !== studentId) {
    return {
      allowed: false,
      status: 403,
      code: "CROSS_ACCOUNT_FORBIDDEN",
      messageFa: "دسترسی متقاطع به محتوای آموزشی دانشجوی دیگر مجاز نیست.",
      messageEn: "Cross-student access to another learner's course content is forbidden.",
    };
  }

  const enrId = (options.enrollmentId ?? "").trim();
  const slug = (options.courseSlug ?? "").trim();

  if (enrId) {
    const targetById = await db.sandboxEnrollment.findUnique({
      where: { id: enrId },
      include: {
        course: { select: { id: true, slug: true, title: true, titleEn: true } },
      },
    });

    if (!targetById) {
      return {
        allowed: false,
        status: 404,
        code: "ENROLLMENT_NOT_FOUND",
        messageFa: "ثبت‌نام آزمایشی موردنظر یافت نشد.",
        messageEn: "Sandbox enrollment not found.",
      };
    }

    if (targetById.accountId !== studentId) {
      return {
        allowed: false,
        status: 403,
        code: "CROSS_ACCOUNT_FORBIDDEN",
        messageFa: "این ثبت‌نام متعلق به دانشجوی دیگری است؛ دسترسی متقاطع مسدود شد.",
        messageEn: "This enrollment belongs to another student; cross-account access denied.",
      };
    }

    if (slug && targetById.course.slug !== slug) {
      return {
        allowed: false,
        status: 404,
        code: "ENROLLMENT_NOT_FOUND",
        messageFa: "ثبت‌نام انتخاب‌شده با دوره درخواستی مطابقت ندارد.",
        messageEn: "Enrollment does not match requested courseSlug.",
      };
    }

    if (targetById.status !== "CONFIRMED" || targetById.paymentStatus !== "PAID") {
      return {
        allowed: false,
        status: 403,
        code: "PAYMENT_OR_APPROVAL_REQUIRED",
        messageFa:
          "دسترسی به محتوای دوره تنها پس از پرداخت و تأیید ثبت‌نام (Approval) فعال می‌شود.",
        messageEn:
          "Course content unlocks only after confirmed enrollment and PAID status via Approval.",
        enrollmentStatus: targetById.status,
        paymentStatus: targetById.paymentStatus,
      };
    }

    return {
      allowed: true,
      enrollment: {
        id: targetById.id,
        trackingCode: targetById.trackingCode,
        status: targetById.status,
        paymentStatus: targetById.paymentStatus,
        confirmedAt: targetById.confirmedAt,
      },
      course: targetById.course,
    };
  }

  const ownEnrollments = await db.sandboxEnrollment.findMany({
    where: {
      accountId: studentId,
      ...(slug ? { course: { slug } } : {}),
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: {
      course: { select: { id: true, slug: true, title: true, titleEn: true } },
    },
  });

  if (ownEnrollments.length === 0) {
    return {
      allowed: false,
      status: 403,
      code: "PAYMENT_OR_APPROVAL_REQUIRED",
      messageFa:
        "هنوز ثبت‌نام تاییدشده‌ای برای این دوره ندارید. ابتدا ثبت‌نام کنید و وضعیت پرداخت را تأیید نمایید.",
      messageEn:
        "No paid/confirmed sandbox enrollment exists for this course yet.",
      enrollmentStatus: "NONE",
      paymentStatus: "UNPAID",
    };
  }

  const paid = ownEnrollments.find(
    (e) => e.status === "CONFIRMED" && e.paymentStatus === "PAID",
  );

  if (!paid) {
    const latest = ownEnrollments[0];
    return {
      allowed: false,
      status: 403,
      code: "PAYMENT_OR_APPROVAL_REQUIRED",
      messageFa:
        "ثبت‌نام شما هنوز در وضعیت پرداخت‌شده و تأییدشده قرار ندارد؛ دسترسی به PDF، ویدئو و درس متنی قفل است.",
      messageEn:
        "Your enrollment is not CONFIRMED + PAID yet; PDF, video, and text lesson remain locked.",
      enrollmentStatus: latest.status,
      paymentStatus: latest.paymentStatus,
    };
  }

  return {
    allowed: true,
    enrollment: {
      id: paid.id,
      trackingCode: paid.trackingCode,
      status: paid.status,
      paymentStatus: paid.paymentStatus,
      confirmedAt: paid.confirmedAt,
    },
    course: paid.course,
  };
}

export async function buildSandboxCourseContentPayload(course: {
  id: string;
  slug: string;
  title: string;
  titleEn: string | null;
}): Promise<SandboxLessonItem[]> {
  const [pdfMeta, videoMeta] = await Promise.all([
    fs.stat(resolveSafeSandboxAssetPath("pdf").filePath),
    fs.stat(resolveSafeSandboxAssetPath("video").filePath),
  ]);

  const encodedSlug = encodeURIComponent(course.slug);

  return [
    {
      id: "lesson-01",
      kind: "LESSON",
      titleFa: `درس متنی ۱: معماری سیستماتیک در «${course.title}»`,
      titleEn: `Text Lesson 1: Systematic Architecture Workflow (${course.titleEn ?? course.title})`,
      summaryFa:
        "راهنمای متنی گام‌به‌گام ساختار لایه‌ها، نام‌گذاری استاندارد شیت‌ها، کنترل کیفیت فایل و چک‌لیست تحویل اجرایی.",
      summaryEn:
        "Step-by-step written lesson covering layer naming standards, sheet templates, QA checks, and deliverable handoff.",
      durationLabel: "۱۲ دقیقه مطالعه / 12 min read",
      mimeType: "text/markdown; charset=utf-8",
      bodyMarkdown: [
        `# ${course.title} — درس متنی آزمایشی`,
        "",
        "## ۱. استانداردسازی ساختار پروژه",
        "- تفکیک لایه‌های اجرایی بر اساس کدهای استاندارد دفتر معماری (Wall, Grid, Dim, Annot)",
        "- تنظیم مقیاس واحدها (Metric / Millimeters) پیش از شروع مدل‌سازی یا ترسیم فاز ۲",
        "- ایجاد فایل مرجع (Xref / Link) برای هماهنگی تیم معماری و سازه",
        "",
        "## ۲. چک‌لیست کنترل کیفیت پیش از چاپ",
        "1. بررسی ضخامت قلم‌ها (CTB / Lineweight) در خروجی PDF برداری",
        "2. کنترل تراز کدهای ارتفاعی در مقطع و پلان",
        "3. ثبت نسخه و کد بازبینی در کارتریج نقشه",
        "",
        "> این محتوای آموزشی صرفاً پس از تأیید پرداخت و وضعیت CONFIRMED در محیط آزمایشی آزاد می‌شود.",
      ].join("\n"),
    },
    {
      id: "guide-pdf",
      kind: "PDF",
      titleFa: "جزوه راهنمای PDF: استاندارد ترسیم و چک‌لیست اجرایی",
      titleEn: "PDF Reference Guide: Drafting Standards & Execution Checklist",
      summaryFa:
        "فایل PDF واقعی قابل دانلود و نمایش که با عبور از کنترل دسترسی پس از پرداخت ارائه می‌شود.",
      summaryEn:
        "Real gated PDF deliverable accessible only after confirmed enrollment and payment.",
      fileSizeBytes: pdfMeta.size,
      mimeType: "application/pdf",
      downloadUrl: `/api/sandbox/content/file/?courseSlug=${encodedSlug}&asset=pdf`,
    },
    {
      id: "sample-video",
      kind: "VIDEO",
      titleFa: "ویدئوی نمونه کارگاهی: بررسی خروجی و حرکت دوربین",
      titleEn: "Sample Workshop Video: Visual Walkthrough & Playback Test",
      summaryFa:
        "فایل ویدئوی MP4 واقعی (کدک H.264) قابل پخش مستقیم در مرورگر برای تست پخش ویدئوهای دوره بعد از پرداخت.",
      summaryEn:
        "Real playable H.264 MP4 sample lesson video for testing post-payment streaming and Range requests.",
      durationLabel: "۰۰:۰۴ نمونه HD",
      fileSizeBytes: videoMeta.size,
      mimeType: "video/mp4",
      downloadUrl: `/api/sandbox/content/file/?courseSlug=${encodedSlug}&asset=video`,
    },
  ];
}
