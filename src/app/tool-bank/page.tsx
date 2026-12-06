import type { Metadata } from "next";
import { OfficePageShell } from "@/components/public-shell";
import { TmToolBank } from "@/components/tm/tm-tool-bank";
import { getServerLang } from "@/lib/i18n";
import { getQuickBankSnapshot, syncQuickBankIfStale } from "@/lib/quick-bank-sync";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLang();
  const fa = lang === "fa";
  return {
    title: fa
      ? "بانک ابزار و بانک سریع دفتر معماری نیله — ابزارهای جدید، مصالح نوین و استانداردها"
      : "Neeleh Office Tool & Quick Bank — AEC Tools, New Materials, Codes & Innovations",
    description: fa
      ? "فهرست منابع گیت‌هاب و سایت‌های مرجع معماری، ابزارهای رایگان و پولی، مصالح نوین جهانی همراه با وضعیت بازار ایران و تأمین‌کنندگان، استانداردها و مقررات ملی."
      : "Living directory of GitHub BIM/CAD repositories, new architectural tools, innovative materials with Iran supplier contacts, building codes, and technical innovations.",
  };
}

export default async function ToolBankPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string }>;
}) {
  await syncQuickBankIfStale();
  const [{ sources, items, lastSync }, sp] = await Promise.all([
    getQuickBankSnapshot(),
    searchParams,
  ]);

  const serializedSources = sources.map((s) => ({
    ...s,
    lastSyncedAt: s.lastSyncedAt ? s.lastSyncedAt.toISOString() : null,
  }));

  const serializedItems = items.map((item) => ({
    ...item,
    publishedAt: item.publishedAt.toISOString(),
    lastVerifiedAt: item.lastVerifiedAt.toISOString(),
  }));

  const serializedSync = lastSync
    ? {
        ...lastSync,
        createdAt: lastSync.createdAt.toISOString(),
      }
    : null;

  return (
    <OfficePageShell>
      <TmToolBank
        initialSources={serializedSources}
        initialItems={serializedItems}
        initialLastSync={serializedSync}
        initialSection={sp.section ?? "ALL"}
      />
    </OfficePageShell>
  );
}
