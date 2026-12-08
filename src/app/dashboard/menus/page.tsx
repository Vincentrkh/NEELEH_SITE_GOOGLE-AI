import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { seedDefaultMenus } from "@/lib/menu";
import { MenuEditor, type MenuItemRow } from "@/components/menu-editor";
import { dict, getServerLang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/**
 * مدیریت منوها — منوهای مجزا برای آکادمی نیله و دفتر نیله.
 * چهار جایگاه: هدر/فوتر آکادمی نیله (header, footer) و هدر/فوتر دفتر نیله (office_header, office_footer).
 */
export default async function DashboardMenusPage() {
  const user = await getCurrentUser();
  const lang = await getServerLang();
  if (!user?.permissions.includes("setting.manage")) {
    return <div className="p-8 text-center text-muted-foreground">{lang === "fa" ? "دسترسی مجاز نیست" : "Access denied"}</div>;
  }
  const t = dict[lang].dashboard;

  // اولین بار: فقط بخش‌هایی که منو ندارند با پیش‌فرض تکمیل می‌شوند (منوهای موجود دست‌نخورده می‌مانند)
  try {
    await seedDefaultMenus(false, "all");
  } catch {
    // جدول آماده نیست — بی‌خیال، ادیتور خالی رندر می‌شود
  }

  const items = await db.menuItem.findMany({
    orderBy: [{ location: "asc" }, { order: "asc" }, { createdAt: "asc" }],
  });

  return (
    <div className="space-y-3">
      <div>
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-0.5">
          {t.menusEyebrow}
        </p>
        <h1 className="text-lg sm:text-xl font-medium tracking-[-0.025em]">
          {t.menusTitle}
        </h1>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {t.menusSubtitle}
        </p>
      </div>

      <MenuEditor initialItems={items as MenuItemRow[]} />
    </div>
  );
}
