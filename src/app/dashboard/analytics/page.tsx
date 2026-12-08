import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n";
import { getAnalyticsReport } from "@/lib/analytics";
import { AnalyticsDashboardClient } from "@/components/analytics-dashboard-client";

export const dynamic = "force-dynamic";

export default async function DashboardAnalyticsPage() {
  const [user, lang] = await Promise.all([getCurrentUser(), getServerLang()]);
  const fa = lang === "fa";

  const isAdmin = !!user?.roles.includes("ADMIN");
  const canView = isAdmin || !!user?.roles.includes("EDITOR");

  if (!canView) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        {fa ? "دسترسی مجاز نیست" : "Access denied"}
      </div>
    );
  }

  const initialReport = await getAnalyticsReport({ days: 7 });

  return <AnalyticsDashboardClient initialReport={initialReport} isAdmin={isAdmin} />;
}
