import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileStickyCta } from "@/components/mobile-sticky-cta";
import { TmHeader, TmFooter } from "@/components/tm/tm-chrome";
import { TmCursor } from "@/components/tm/tm-effects";
import { TmScrollProgress } from "@/components/tm/tm-sections";
import { getMenu } from "@/lib/menu";
import { getSkin } from "@/lib/skin";
import { getSectionLocations } from "@/lib/skin-shared";
import { getCurrentUser, getPortalRole } from "@/lib/auth";

export async function OfficePageShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [officeHeaderMenu, officeFooterMenu, currentUser] = await Promise.all([
    getMenu("office_header"),
    getMenu("office_footer"),
    getCurrentUser().catch(() => null),
  ]);
  const initialPortalRole = getPortalRole(currentUser);

  return (
    <div className="tm-root min-h-screen flex flex-col bg-[var(--tm-white)] text-[var(--tm-darkest)]">
      <TmCursor />
      <TmScrollProgress />
      <TmHeader menu={officeHeaderMenu} initialPortalRole={initialPortalRole} />
      {children}
      <TmFooter menu={officeFooterMenu} />
      <MobileStickyCta initialPortalRole={initialPortalRole} />
    </div>
  );
}

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const skin = await getSkin();
  const locations = getSectionLocations(skin);

  if (skin === "tresmares") {
    return (
      <OfficePageShell>
        <main className="flex-1 pt-[64px] md:pt-[72px]">{children}</main>
      </OfficePageShell>
    );
  }

  const [headerMenu, currentUser] = await Promise.all([
    getMenu(locations.header),
    getCurrentUser().catch(() => null),
  ]);
  const initialPortalRole = getPortalRole(currentUser);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader menu={headerMenu} initialPortalRole={initialPortalRole} />
      <main className="flex-1 pt-14">{children}</main>
      <SiteFooter />
      <MobileStickyCta initialPortalRole={initialPortalRole} />
    </div>
  );
}
