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
        purposeFa: "ساخت یا بازنشانی سریع حساب دانشجوی آزمایشی با دسترسی محدود",
        purposeEn: "Create or reset a limited-access demo test student account",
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
        purposeFa: "مشاهده و ویرایش مشخصات دانشجو",
        purposeEn: "View and update authenticated sandbox student profile",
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
        purposeEn: "Inspect, create, or cancel sandbox course enrollments",
        requiresAuth: true,
      },
      {
        key: "approval",
        method: "POST",
        path: "/api/sandbox/approval/",
        purposeFa: "تأیید یا تغییر وضعیت ثبت‌نام در محیط سندباکس",
        purposeEn: "Simulate approval/confirmation for own sandbox enrollment",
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
        purposeEn: "List and mark sandbox student inbox messages as read",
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
