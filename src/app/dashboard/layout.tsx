import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getServerAdminDivision } from "@/lib/admin-division";
import { DashboardSidebar, type DashboardUser } from "@/components/dashboard-sidebar";
import { StudioPigmentProvider } from "@/components/studio-pigment-provider";
import "./dashboard-motion.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Studio | Neeleh",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, initialDivision] = await Promise.all([
    getCurrentUser(),
    getServerAdminDivision(),
  ]);

  if (!user) {
    redirect("/login/?next=/dashboard/");
  }

  const canAccessDashboard = user.roles.some((r) => ["ADMIN", "EDITOR"].includes(r));
  if (!canAccessDashboard) {
    redirect("/panel/");
  }

  const userForClient: DashboardUser = {
    id: user.id,
    name: user.name,
    nameEn: user.nameEn,
    phone: user.phone,
    email: user.email,
    avatarUrl: user.avatarUrl,
    roles: user.roles,
    permissions: user.permissions,
  };

  return (
    <StudioPigmentProvider initialDivision={initialDivision}>
      <div className="studio-shell min-h-[100svh] bg-background text-foreground flex flex-col">
        <DashboardSidebar user={userForClient} />
        <main className="relative z-10 flex-1 mx-auto w-full max-w-[1220px] px-3 sm:px-4 py-2 sm:py-2.5 pb-6">
          {children}
        </main>
      </div>
    </StudioPigmentProvider>
  );
}
