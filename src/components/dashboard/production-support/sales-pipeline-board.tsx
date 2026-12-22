"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Plus } from "lucide-react";
import {
  PRODUCTION_SALES_STAGES,
  SALES_STAGE_LABELS,
  type ProductionSalesStage,
} from "@/lib/domain/production-support";

export type PipelineLeadCard = {
  id: string;
  contactName: string;
  companyName: string;
  businessEmail: string;
  companyCountry: string;
  salesStage: string;
  leadScore: number;
  qualificationStatus: string;
  nextFollowUpAt: string | null;
  ownerName: string | null;
  requestCount: number;
  createdAt: string;
};

export function SalesPipelineBoard({
  lang,
  initialLeads,
  canManage,
}: {
  lang: "en" | "fa";
  initialLeads: PipelineLeadCard[];
  canManage: boolean;
}) {
  const fa = lang === "fa";
  const router = useRouter();
  const [leads, setLeads] = useState<PipelineLeadCard[]>(initialLeads);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [contactName, setContactName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [businessEmail, setBusinessEmail] = useState("");
  const [companyCountry, setCompanyCountry] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  const nowTs = Date.now();
  const overdueLeads = leads.filter(
    (l) =>
      l.nextFollowUpAt &&
      !["WON", "LOST"].includes(l.salesStage) &&
      new Date(l.nextFollowUpAt).getTime() < nowTs,
  );

  async function moveStage(leadId: string, salesStage: ProductionSalesStage) {
    setUpdatingId(leadId);
    try {
      const res = await fetch(`/api/dashboard/production-support/leads/${leadId}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ salesStage }),
      });
      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) => (l.id === leadId ? { ...l, salesStage } : l)),
        );
        router.refresh();
      }
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleCreateLead() {
    setSaving(true);
    setError(null);
    setWarning(null);
    try {
      const res = await fetch("/api/dashboard/production-support/leads/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactName: contactName.trim(),
          companyName: companyName.trim(),
          businessEmail: businessEmail.trim(),
          companyCountry: companyCountry.trim(),
          salesStage: "NEW_LEAD",
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        warning?: string | null;
        lead?: {
          id: string;
          contactName: string;
          companyName: string;
          businessEmail: string;
          companyCountry: string;
          salesStage: string;
          leadScore: number;
          qualificationStatus: string;
          nextFollowUpAt: string | null;
          createdAt: string;
        };
      } | null;
      if (!res.ok || !data?.ok || !data.lead) {
        setError(data?.error || "Could not create lead.");
        return;
      }
      setLeads((prev) => [
        {
          ...data.lead!,
          ownerName: null,
          requestCount: 0,
        },
        ...prev,
      ]);
      setWarning(data.warning ?? null);
      setContactName("");
      setCompanyName("");
      setBusinessEmail("");
      setCompanyCountry("");
      setShowNew(false);
      router.refresh();
    } catch {
      setError("Network error.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {overdueLeads.length > 0 ? (
          <div className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-800 dark:text-amber-300">
            <AlertCircle className="size-3.5" />
            {fa
              ? `${overdueLeads.length} پیگیری عقب‌افتاده`
              : `${overdueLeads.length} overdue follow-up${overdueLeads.length === 1 ? "" : "s"}`}
          </div>
        ) : (
          <div className="text-xs text-muted-foreground">
            {fa ? "پیگیری عقب‌افتاده‌ای وجود ندارد." : "No overdue follow-ups."}
          </div>
        )}

        {canManage && (
          <button
            type="button"
            onClick={() => setShowNew((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3.5 py-1.5 text-xs font-medium text-background"
          >
            <Plus className="size-3.5" />
            {fa ? "لید جدید" : "New Lead"}
          </button>
        )}
      </div>

      {warning && (
        <div className="rounded border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
          {warning}
        </div>
      )}

      {showNew && canManage && (
        <div className="rounded-lg border border-border bg-card p-4 space-y-3 text-xs">
          {error && (
            <div className="rounded border border-destructive/40 bg-destructive/10 px-3 py-2 text-destructive">
              {error}
            </div>
          )}
          <div className="grid sm:grid-cols-4 gap-2.5">
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder={fa ? "نام شرکت *" : "Company name *"}
              className="rounded border border-border bg-background px-2.5 py-1.5"
            />
            <input
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder={fa ? "نام مخاطب *" : "Contact name *"}
              className="rounded border border-border bg-background px-2.5 py-1.5"
            />
            <input
              type="email"
              dir="ltr"
              value={businessEmail}
              onChange={(e) => setBusinessEmail(e.target.value)}
              placeholder="contact@studio.com *"
              className="rounded border border-border bg-background px-2.5 py-1.5"
            />
            <input
              value={companyCountry}
              onChange={(e) => setCompanyCountry(e.target.value)}
              placeholder={fa ? "کشور *" : "Country *"}
              className="rounded border border-border bg-background px-2.5 py-1.5"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowNew(false)} className="rounded border border-border px-3 py-1.5">
              {fa ? "انصراف" : "Cancel"}
            </button>
            <button
              type="button"
              disabled={saving || companyName.trim().length < 2 || contactName.trim().length < 2 || !businessEmail.includes("@") || companyCountry.trim().length < 2}
              onClick={handleCreateLead}
              className="inline-flex items-center gap-1 rounded bg-foreground px-3.5 py-1.5 font-medium text-background disabled:opacity-50"
            >
              {saving && <Loader2 className="size-3.5 animate-spin" />}
              {fa ? "ذخیره لید" : "Create Lead"}
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto pb-2">
        <div className="grid grid-flow-col auto-cols-[240px] gap-3">
          {PRODUCTION_SALES_STAGES.map((stage) => {
            const meta = SALES_STAGE_LABELS[stage];
            const items = leads.filter((l) => l.salesStage === stage);
            return (
              <div
                key={stage}
                className="rounded-lg border border-border bg-muted/20 p-2.5 space-y-2 min-h-[260px]"
              >
                <div className="flex items-center justify-between px-1">
                  <span className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-medium ${meta.tone}`}>
                    {fa ? meta.fa : meta.en}
                  </span>
                  <span className="text-[11px] tabular-nums text-muted-foreground">
                    {items.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {items.map((l) => {
                    const isOverdue = Boolean(
                      l.nextFollowUpAt &&
                        !["WON", "LOST"].includes(l.salesStage) &&
                        new Date(l.nextFollowUpAt).getTime() < nowTs,
                    );
                    return (
                      <div
                        key={l.id}
                        className={`rounded-md border bg-card p-2.5 space-y-1.5 text-xs ${
                          isOverdue ? "border-amber-500/60" : "border-border"
                        }`}
                      >
                        <Link
                          href={`/dashboard/production-support/leads/${l.id}/`}
                          className="font-semibold hover:underline block truncate"
                        >
                          {l.companyName}
                        </Link>
                        <div className="text-[11px] text-muted-foreground truncate">
                          {l.contactName} · {l.companyCountry}
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                          <span>Score: {l.leadScore}</span>
                          {l.nextFollowUpAt && (
                            <span dir="ltr" className={isOverdue ? "text-amber-700 font-medium" : ""}>
                              {l.nextFollowUpAt.slice(0, 10)}
                            </span>
                          )}
                        </div>
                        {canManage && (
                          <select
                            disabled={updatingId === l.id}
                            value={l.salesStage}
                            onChange={(e) => moveStage(l.id, e.target.value as ProductionSalesStage)}
                            className="w-full rounded border border-border bg-background px-1.5 py-1 text-[10px]"
                          >
                            {PRODUCTION_SALES_STAGES.map((opt) => (
                              <option key={opt} value={opt}>
                                {fa ? SALES_STAGE_LABELS[opt].fa : SALES_STAGE_LABELS[opt].en}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
