import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getServerAdminDivision } from "@/lib/admin-division";
import { seedDefaultMenus } from "@/lib/menu";
import { MenuEditor, type MenuItemRow } from "@/components/menu-editor";
import { getServerLang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/**
 * مدیریت منوها — منوهای مجزا برای آکادمی نیله و دفتر نیله.
 * چهار جایگاه: هدر/فوتر آکادمی نیله (header, footer) و هدر/فوتر دفتر نیله (office_header, office_footer).
 */
export default async function DashboardMenusPage() {
  const [user, lang, division] = await Promise.all([
    getCurrentUser(),
    getServerLang(),
    getServerAdminDivision(),
  ]);
  const fa = lang === "fa";
  if (!user?.permissions.includes("setting.manage")) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        {fa ? "دسترسی مجاز نیست" : "Access denied"}
      </div>
    );
  }
  const isOffice = division === "office";

  try {
    await seedDefaultMenus(false, "all");
  } catch {
    // ignore if table not ready
  }

  const items = await db.menuItem.findMany({
    orderBy: [{ location: "asc" }, { order: "asc" }, { createdAt: "asc" }],
  });

  return (
    <div className="space-y-3">
      <div>
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-0.5">
          {isOffice
            ? fa
              ? "پنل دفتر نیله · زیرساخت"
              : "NEELEH OFFICE · SYSTEM"
            : fa
              ? "پنل آکادمی نیله · زیرساخت"
              : "NEELEH ACADEMY · SYSTEM"}
        </p>
        <h1 className="text-lg sm:text-xl font-medium tracking-[-0.025em]">
          {isOffice
            ? fa
              ? "منوهای هدر و فوتر دفتر نیله"
              : "Office Header & Footer Menus"
            : fa
              ? "منوهای هدر و فوتر آکادمی نیله"
              : "Academy Header & Footer Menus"}
        </h1>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {isOffice
            ? fa
              ? "مدیریت لینک‌های ناوبری هدر و فوتر سایت دفتر معماری نیله به‌صورت خودکار و مجزا از آکادمی."
              : "Manage header and footer navigation links for Neeleh Architecture Office separately from Academy."
            : fa
              ? "مدیریت لینک‌های ناوبری هدر و فوتر سایت آکادمی نیله به‌صورت خودکار و مجزا از دفتر."
              : "Manage header and footer navigation links for Neeleh Academy separately from Office."}
        </p>
      </div>

      <MenuEditor initialItems={items as MenuItemRow[]} initialDivision={division} />
    </div>
  );
}
