"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Loader2, Mail } from "lucide-react";
import {
  PRODUCTION_COMM_TEMPLATE_KEYS,
  PRODUCTION_QUALIFICATION_STATUSES,
  PRODUCTION_SALES_STAGES,
  QUALIFICATION_STATUS_LABELS,
  SALES_STAGE_LABELS,
  type ProductionCommTemplateKey,
  type ProductionQualificationStatus,
  type ProductionSalesStage,
} from "@/lib/domain/production-support";
import { renderProductionCommTemplate } from "@/lib/production-support-comms";
import { ProductionCrmNav } from "./production-crm-nav";

export type Lead360Data = {
  id: string;
  contactName: string;
  companyName: string;
  businessEmail: string;
  companyCountry: string;
  companyWebsite: string | null;
  companyId: string | null;
  ownerId: string | null;
  source: string;
  locale: string;
  status: string;
  salesStage: string;
  leadScore: number;
  qualificationStatus: string;
  nextFollowUpAt: string | null;
  lastContactedAt: string | null;
  lostReason: string | null;
  notes: string | null;
  requests: Array<{
    id: string;
    referenceCode: string;
    workflowStatus: string;
  }>;
  comms: Array<{
    id: string;
    channel: string;
    subject: string;
    deliveryStatus: string;
    createdAt: string;
  }>;
};

export function LeadDetailClient({
  lang,
  initialLead,
  staff,
  smtpConfigured,
  canManage,
}: {
  lang: "en" | "fa";
  initialLead: Lead360Data;
  staff: Array<{ id: string; name: string; nameEn: string | null }>;
  smtpConfigured: boolean;
  canManage: boolean;
}) {
  const fa = lang === "fa";
  const router = useRouter();
  const BackArrow = fa ? ArrowRight : ArrowLeft;
  const [lead, setLead] = useState<Lead360Data>(initialLead);
  const [salesStage, setSalesStage] = useState(initialLead.salesStage);
  const [qualificationStatus, setQualificationStatus] = useState(initialLead.qualificationStatus);
  const [leadScore, setLeadScore] = useState(String(initialLead.leadScore));
  const [ownerId, setOwnerId] = useState(initialLead.ownerId ?? "");
  const [nextFollowUpAt, setNextFollowUpAt] = useState(
    initialLead.nextFollowUpAt ? initialLead.nextFollowUpAt.slice(0, 10) : "",
  );
  const [lostReason, setLostReason] = useState(initialLead.lostReason ?? "");
  const [notes, setNotes] = useState(initialLead.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [templateKey, setTemplateKey] = useState<ProductionCommTemplateKey>("INQUIRY_RECEIVED");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sendingComm, setSendingComm] = useState(false);
  const [commMsg, setCommMsg] = useState<string | null>(null);

  function applyTemplate(key: ProductionCommTemplateKey) {
    setTemplateKey(key);
    const tpl = renderProductionCommTemplate(key, fa ? "fa" : "en", {
      contactName: lead.contactName,
      companyName: lead.companyName,
      referenceCode: lead.requests[0]?.referenceCode,
    });
    setSubject(tpl.subject);
    setBody(tpl.body);
  }

  async function handleSaveLead() {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/dashboard/production-support/leads/${lead.id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          salesStage,
          qualificationStatus,
          leadScore: Number(leadScore),
          ownerId: ownerId || null,
          nextFollowUpAt: nextFollowUpAt || null,
          lostReason: lostReason || null,
          notes,
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !data?.ok) {
        setMsg(data?.error || "Failed to save lead.");
        return;
      }
      setMsg(fa ? "اطلاعات لید ذخیره شد." : "Lead updated.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleLogComm(sendNow: boolean) {
    if (!subject.trim() || !body.trim()) return;
    setSendingComm(true);
    setCommMsg(null);
    try {
      const res = await fetch("/api/dashboard/production-support/communications/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: lead.id,
          companyId: lead.companyId,
          channel: "EMAIL",
          visibility: "CLIENT_VISIBLE",
          templateKey,
          recipientEmail: lead.businessEmail,
          recipientName: lead.contactName,
          locale: fa ? "fa" : "en",
          subject: subject.trim(),
          body: body.trim(),
          sendNow,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        comm?: {
          id: string;
          channel: string;
          subject: string;
          deliveryStatus: string;
          createdAt: string;
        };
      } | null;
      if (!res.ok || !data?.ok || !data.comm) {
        setCommMsg(data?.error || "Failed to log communication.");
        return;
      }
      setLead((prev) => ({ ...prev, comms: [data.comm!, ...prev.comms] }));
      setCommMsg(`Logged with status: ${data.comm.deliveryStatus}`);
      setSubject("");
      setBody("");
      router.refresh();
    } finally {
      setSendingComm(false);
    }
  }

  return (
    <div className="space-y-4">
      <ProductionCrmNav lang={lang} />

      <div className="border-b border-border pb-3">
        <Link
          href="/dashboard/production-support/pipeline/"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-1"
        >
          <BackArrow className="size-3.5" />
          {fa ? "بازگشت به پایپ‌لاین فروش" : "Back to Sales Pipeline"}
        </Link>
        <h1 className="text-lg sm:text-xl font-medium tracking-[-0.02em]">
          {lead.companyName} — {lead.contactName}
        </h1>
        <div className="text-xs text-muted-foreground mt-1 flex flex-wrap gap-3">
          <span className="font-mono" dir="ltr">{lead.businessEmail}</span>
          <span>{lead.companyCountry}</span>
          {lead.companyId && (
            <Link
              href={`/dashboard/production-support/companies/${lead.companyId}/`}
              className="underline hover:text-foreground"
            >
              {fa ? "مشاهده پرونده شرکت" : "Open Company 360"}
            </Link>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <section className="rounded-lg border border-border bg-card p-4 space-y-3 text-xs">
          <h2 className="text-sm font-semibold">
            {fa ? "مدیریت فروش و پیگیری" : "Sales Stage & Qualification"}
          </h2>
          {msg && (
            <div className="rounded border border-border bg-muted/40 px-3 py-2">{msg}</div>
          )}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 text-muted-foreground">{fa ? "مرحله فروش" : "Sales Stage"}</label>
              <select
                disabled={!canManage}
                value={salesStage}
                onChange={(e) => setSalesStage(e.target.value)}
                className="w-full rounded border border-border bg-background px-2.5 py-1.5"
              >
                {PRODUCTION_SALES_STAGES.map((st) => (
                  <option key={st} value={st}>
                    {fa ? SALES_STAGE_LABELS[st as ProductionSalesStage].fa : SALES_STAGE_LABELS[st as ProductionSalesStage].en}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block mb-1 text-muted-foreground">{fa ? "ارزیابی صلاحیت" : "Qualification"}</label>
              <select
                disabled={!canManage}
                value={qualificationStatus}
                onChange={(e) => setQualificationStatus(e.target.value)}
                className="w-full rounded border border-border bg-background px-2.5 py-1.5"
              >
                {PRODUCTION_QUALIFICATION_STATUSES.map((qs) => (
                  <option key={qs} value={qs}>
                    {fa
                      ? QUALIFICATION_STATUS_LABELS[qs as ProductionQualificationStatus].fa
                      : QUALIFICATION_STATUS_LABELS[qs as ProductionQualificationStatus].en}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block mb-1 text-muted-foreground">{fa ? "امتیاز (0-100)" : "Lead Score (0-100)"}</label>
              <input
                type="number"
                min={0}
                max={100}
                disabled={!canManage}
                value={leadScore}
                onChange={(e) => setLeadScore(e.target.value)}
                className="w-full rounded border border-border bg-background px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block mb-1 text-muted-foreground">{fa ? "مسئول فروش" : "Owner"}</label>
              <select
                disabled={!canManage}
                value={ownerId}
                onChange={(e) => setOwnerId(e.target.value)}
                className="w-full rounded border border-border bg-background px-2.5 py-1.5"
              >
                <option value="">{fa ? "تعیین نشده" : "Unassigned"}</option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {fa ? s.name : s.nameEn || s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block mb-1 text-muted-foreground">{fa ? "پیگیری بعدی" : "Next Follow-up"}</label>
              <input
                type="date"
                dir="ltr"
                disabled={!canManage}
                value={nextFollowUpAt}
                onChange={(e) => setNextFollowUpAt(e.target.value)}
                className="w-full rounded border border-border bg-background px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block mb-1 text-muted-foreground">{fa ? "دلیل از دست رفتن" : "Lost Reason"}</label>
              <input
                disabled={!canManage}
                value={lostReason}
                onChange={(e) => setLostReason(e.target.value)}
                className="w-full rounded border border-border bg-background px-2.5 py-1.5"
              />
            </div>
          </div>
          <div>
            <label className="block mb-1 text-muted-foreground">{fa ? "یادداشت داخلی" : "Internal Notes"}</label>
            <textarea
              rows={3}
              disabled={!canManage}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded border border-border bg-background px-2.5 py-1.5"
            />
          </div>
          {canManage && (
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveLead}
              className="inline-flex items-center gap-1 rounded bg-foreground px-4 py-1.5 font-medium text-background disabled:opacity-50"
            >
              {saving && <Loader2 className="size-3.5 animate-spin" />}
              {fa ? "ذخیره تغییرات" : "Save Lead"}
            </button>
          )}
        </section>

        <section className="rounded-lg border border-border bg-card p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold flex items-center gap-1.5">
              <Mail className="size-3.5 text-muted-foreground" />
              {fa ? "ارتباطات و قالب‌های ایمیل" : "Communications & Templates"}
            </h2>
            <span className={`rounded border px-2 py-0.5 text-[10px] ${smtpConfigured ? "border-emerald-500/30 text-emerald-700" : "border-amber-500/30 text-amber-800"}`}>
              {smtpConfigured ? "SMTP Ready" : "SMTP Not Configured"}
            </span>
          </div>

          {commMsg && <div className="rounded border border-border bg-muted/40 px-3 py-2">{commMsg}</div>}

          {canManage && (
            <div className="space-y-2">
              <div className="flex gap-2">
                <select
                  value={templateKey}
                  onChange={(e) => applyTemplate(e.target.value as ProductionCommTemplateKey)}
                  className="flex-1 rounded border border-border bg-background px-2.5 py-1.5"
                >
                  {PRODUCTION_COMM_TEMPLATE_KEYS.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => applyTemplate(templateKey)}
                  className="rounded border border-border px-3 py-1.5 hover:bg-muted"
                >
                  {fa ? "درج قالب" : "Load Template"}
                </button>
              </div>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={fa ? "موضوع ایمیل" : "Subject"}
                className="w-full rounded border border-border bg-background px-2.5 py-1.5"
              />
              <textarea
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder={fa ? "متن پیام..." : "Message body..."}
                className="w-full rounded border border-border bg-background px-2.5 py-1.5"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={sendingComm || !subject.trim() || !body.trim()}
                  onClick={() => handleLogComm(false)}
                  className="rounded border border-border px-3 py-1.5 hover:bg-muted disabled:opacity-50"
                >
                  {fa ? "ثبت پیش‌نویس" : "Save Draft"}
                </button>
                <button
                  type="button"
                  disabled={sendingComm || !subject.trim() || !body.trim()}
                  onClick={() => handleLogComm(true)}
                  className="rounded bg-foreground px-3 py-1.5 font-medium text-background disabled:opacity-50"
                >
                  {fa ? "ارسال واقعی ایمیل" : "Send via SMTP"}
                </button>
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-border space-y-2">
            {lead.comms.length === 0 ? (
              <p className="text-muted-foreground">{fa ? "پیامی ثبت نشده است." : "No communications logged."}</p>
            ) : (
              lead.comms.map((cm) => (
                <div key={cm.id} className="rounded border border-border p-2.5 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium truncate">{cm.subject}</span>
                    <span className="font-mono text-[10px] text-muted-foreground">{cm.deliveryStatus}</span>
                  </div>
                  <div className="text-[10px] text-muted-foreground" dir="ltr">
                    {cm.channel} · {cm.createdAt.slice(0, 16).replace("T", " ")} UTC
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
