import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    environment: "SANDBOX",
    isolationNotice:
      "این محیط کاملاً ایزوله است؛ توکن‌های تست فقط دسترسی محدود دانشجوی آزمایشی (SANDBOX_STUDENT) دارند و هیچ‌گونه دسترسی به .env، دیتابیس اصلی، کلید خصوصی JWT، رمز یا توکن ادمین ارائه نمی‌شود.",
    authScheme: {
      type: "Bearer",
      header: "Authorization: Bearer <sandboxToken>",
      tokenPrefix: "sbx_",
      ttlHours: 24,
      scope: "SANDBOX_STUDENT",
    },
    endpoints: [
      {
        key: "provisionDemo",
        method: "POST",
        path: "/api/sandbox/provision-demo/",
        purposeFa:
          "ساخت یا بازنشانی سریع حساب دانشجوی آزمایشی (پشتیبانی از slot: 'A' | 'B' برای تست هم‌زمان دو حساب)",
        purposeEn:
          "Create or reset limited demo test student account(s) (supports slot: 'A' | 'B')",
        requiresAuth: false,
      },
      {
        key: "register",
        method: "POST",
        path: "/api/sandbox/register/",
        purposeFa: "ثبت‌نام دانشجو در محیط آزمایشی",
        purposeEn: "Register a sandbox student account",
        requiresAuth: false,
      },
      {
        key: "login",
        method: "POST",
        path: "/api/sandbox/login/",
        purposeFa: "ورود دانشجو و دریافت توکن محدود سندباکس",
        purposeEn: "Authenticate sandbox student and issue scoped Bearer token",
        requiresAuth: false,
      },
      {
        key: "profile",
        method: "GET | PUT",
        path: "/api/sandbox/profile/",
        purposeFa: "مشاهده و ویرایش مشخصات دانشجو (همراه با ایزوله‌سازی 403 بین حساب‌ها)",
        purposeEn: "View and update own sandbox student profile (403 on cross-account targets)",
        requiresAuth: true,
      },
      {
        key: "courses",
        method: "GET",
        path: "/api/sandbox/courses/",
        purposeFa: "دریافت فهرست دوره‌های منتشرشده آکادمی",
        purposeEn: "Fetch published academy courses catalog",
        requiresAuth: false,
      },
      {
        key: "enrollment",
        method: "GET | POST | DELETE",
        path: "/api/sandbox/enrollment/",
        purposeFa: "بررسی وضعیت، ثبت یا لغو ثبت‌نام آزمایشی",
        purposeEn: "Inspect, create, or cancel own sandbox course enrollments",
        requiresAuth: true,
      },
      {
        key: "approval",
        method: "POST",
        path: "/api/sandbox/approval/",
        purposeFa: "تأیید و پرداخت آزمایشی ثبت‌نام برای آزادسازی محتوا و پیشرفت",
        purposeEn: "Simulate approval/payment (CONFIRMED + PAID) for own sandbox enrollment",
        requiresAuth: true,
      },
      {
        key: "content",
        method: "GET",
        path: "/api/sandbox/content/",
        purposeFa: "دریافت محتوای دوره (درس متنی، فایل PDF و ویدئوی MP4) پس از پرداخت",
        purposeEn: "Fetch post-payment course content (text lesson, PDF guide, MP4 video)",
        requiresAuth: true,
      },
      {
        key: "contentFile",
        method: "GET",
        path: "/api/sandbox/content/file/?asset=pdf|video",
        purposeFa: "دانلود یا پخش استریم فایل واقعی PDF یا ویدئوی MP4 پس از پرداخت",
        purposeEn: "Stream gated PDF or MP4 sample lesson after CONFIRMED + PAID verification",
        requiresAuth: true,
      },
      {
        key: "dashboard",
        method: "GET",
        path: "/api/sandbox/dashboard/",
        purposeFa: "دریافت اطلاعات تجمیعی پنل دانشجو",
        purposeEn: "Fetch aggregated sandbox student dashboard telemetry",
        requiresAuth: true,
      },
      {
        key: "messages",
        method: "GET | PATCH",
        path: "/api/sandbox/messages/",
        purposeFa: "بررسی و خواندن پیام‌های دانشجو",
        purposeEn: "List and mark own sandbox student inbox messages as read",
        requiresAuth: true,
      },
      {
        key: "progress",
        method: "GET | POST",
        path: "/api/sandbox/progress/",
        purposeFa: "مشاهده و بروزرسانی پیشرفت سرفصل‌های دوره",
        purposeEn: "View and update module completion progress for confirmed enrollments",
        requiresAuth: true,
      },
      {
        key: "admin",
        method: "GET | POST",
        path: "/api/sandbox/admin/",
        purposeFa:
          "Endpoint مدیریتی آزمایشی با داده‌های ساختگی برای تست رد دسترسی واقعی 403 دانشجو",
        purposeEn:
          "Synthetic-only sandbox admin endpoint returning real 403 Forbidden for SANDBOX_STUDENT tokens",
        requiresAuth: true,
      },
      {
        key: "reset",
        method: "POST",
        path: "/api/sandbox/reset/",
        purposeFa: "پاک‌سازی و بازنشانی داده‌های آزمایشی دانشجوی جاری",
        purposeEn: "Reset sandbox enrollments, messages, and progress for current account",
        requiresAuth: true,
      },
    ],
  });
}
