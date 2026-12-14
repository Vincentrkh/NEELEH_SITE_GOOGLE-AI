import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n";
import {
  aggregateAcademyFeedback,
  safeParseStringArray,
} from "@/lib/academy-tour-feedback";
import {
  AcademyFeedbackAdmin,
  type AdminFeedbackItem,
} from "@/components/academy-feedback-admin";

export const dynamic = "force-dynamic";

export default async function DashboardAcademyFeedbackPage() {
  const [user, lang] = await Promise.all([getCurrentUser(), getServerLang()]);
  const isAdmin = !!user?.roles.includes("ADMIN");

  if (!isAdmin && !user?.permissions.includes("registration.view")) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        {lang === "fa" ? "دسترسی مجاز نیست" : "Access denied"}
      </div>
    );
  }

  const canUpdate = isAdmin || !!user?.permissions.includes("registration.update");
  const canDelete = isAdmin || !!user?.permissions.includes("registration.delete");

  const rows = await db.academyTestFeedback.findMany({
    orderBy: { createdAt: "desc" },
    take: 500,
  });

  const summary = aggregateAcademyFeedback(rows);

  const items: AdminFeedbackItem[] = rows.map((row) => ({
    id: row.id,
    testerName: row.testerName,
    testerRole: row.testerRole,
    contactInfo: row.contactInfo,
    completedChecklist: safeParseStringArray(row.completedChecklistJson),
    checklistTotal: row.checklistTotal,
    checklistCompleted: row.checklistCompleted,
    easeRating: row.easeRating,
    registrationClarity: row.registrationClarity,
    scheduleSelectionClarity: row.scheduleSelectionClarity,
    tourHelpful: row.tourHelpful,
    preferredPath: row.preferredPath,
    frictionPoints: safeParseStringArray(row.frictionPointsJson),
    mostConfusingStep: row.mostConfusingStep,
    suggestions: row.suggestions,
    testedDevice: row.testedDevice,
    lang: row.lang,
    pagePath: row.pagePath,
    status: row.status,
    adminNote: row.adminNote,
    createdAt: row.createdAt.toISOString(),
  }));

  return (
    <AcademyFeedbackAdmin
      initialSummary={summary}
      initialItems={items}
      canUpdate={canUpdate}
      canDelete={canDelete}
    />
  );
}
