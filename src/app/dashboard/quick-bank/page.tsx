import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n";
import { ensureQuickBankSeeded } from "@/lib/quick-bank-sync";
import { QuickBankAdmin } from "@/components/quick-bank-admin";

export const dynamic = "force-dynamic";

export default async function DashboardQuickBankPage() {
  const user = await getCurrentUser();
  const lang = await getServerLang();
  const isStaff = Boolean(
    user && (user.roles.includes("ADMIN") || user.roles.includes("EDITOR")),
  );
  if (!isStaff) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        {lang === "fa" ? "دسترسی مجاز نیست" : "Access denied"}
      </div>
    );
  }

  await ensureQuickBankSeeded();

  const [sources, items, logs] = await Promise.all([
    db.quickBankSource.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
    db.quickBankItem.findMany({ orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }] }),
    db.quickBankSyncLog.findMany({ orderBy: { createdAt: "desc" }, take: 15 }),
  ]);

  return (
    <div className="space-y-3">
      <div>
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-0.5">
          {lang === "fa" ? "دفتر معماری نیله · بانک زنده" : "NEELEH OFFICE · LIVE REFERENCE BANK"}
        </p>
        <h1 className="text-lg sm:text-xl font-medium tracking-[-0.025em]">
          {lang === "fa" ? "مدیریت بانک ابزار، مصالح و منابع" : "Tool, Material & Quick Bank Manager"}
        </h1>
        <p className="mt-0.5 text-xs text-muted-foreground max-w-2xl">
          {lang === "fa"
            ? "افزودن مخازن گیت‌هاب، فیدهای RSS، مصالح نوین به همراه تأمین‌کنندگان ایرانی و اجرای همگام‌سازی زنده."
            : "Manage curated GitHub repos, RSS feeds, global materials with Iranian supplier contacts, building codes, and live sync runs."}
        </p>
      </div>

      <QuickBankAdmin
        initialSources={sources.map((s) => ({
          ...s,
          lastSyncedAt: s.lastSyncedAt ? s.lastSyncedAt.toISOString() : null,
        }))}
        initialItems={items.map((it) => ({
          ...it,
          lastVerifiedAt: it.lastVerifiedAt.toISOString(),
        }))}
        initialLogs={logs.map((lg) => ({
          ...lg,
          createdAt: lg.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
