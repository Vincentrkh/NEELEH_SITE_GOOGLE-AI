import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { escapeHtml } from "@/lib/domain/production-support";
import { PERMISSIONS } from "@/lib/permissions";
import { hasProductionAccess } from "@/lib/production-support-auth";
import { withProductionSchema } from "@/lib/production-support-schema";

export const dynamic = "force-dynamic";

/**
 * Branded, print-ready / Save-as-PDF HTML document generator.
 * Supports: assessment | proposal | agreement-sheet | progress | delivery
 *
 * Strictly truthful: NEVER invents a legal entity, commercial address, tax number,
 * certification, or bank account. Leaves contracting fields explicitly blank/TBD
 * pending human legal verification.
 */
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasProductionAccess(user, PERMISSIONS.PRODUCTION_VIEW)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const docType = (req.nextUrl.searchParams.get("type") ?? "proposal").toLowerCase();
  const locale = req.nextUrl.searchParams.get("lang") === "fa" ? "fa" : "en";
  const fa = locale === "fa";

  const proposal = await withProductionSchema(() =>
    db.productionProposal.findUnique({
      where: { id },
      include: {
        request: {
          include: {
            lead: true,
            company: true,
            contact: true,
          },
        },
        revisions: { orderBy: { revisionNumber: "desc" } },
        project: {
          include: {
            deliverables: { where: { archivedAt: null }, orderBy: { createdAt: "asc" } },
            tasks: { where: { archivedAt: null }, orderBy: { createdAt: "asc" } },
          },
        },
      },
    }),
  );

  if (!proposal) {
    return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
  }

  const titles: Record<string, { en: string; fa: string }> = {
    assessment: { en: "Project Assessment Brief", fa: "گزارش ارزیابی فنی پروژه" },
    proposal: { en: "Technical Proposal", fa: "پروپوزال فنی پشتیبانی تولید" },
    "agreement-sheet": {
      en: "Service Agreement Information Sheet (Draft)",
      fa: "برگه اطلاعات پیش‌نویس قرارداد خدمات",
    },
    progress: { en: "Project Progress Report", fa: "گزارش پیشرفت پروژه" },
    delivery: { en: "Final Delivery Report", fa: "گزارش تحویل نهایی پروژه" },
  };
  const docTitle = titles[docType] ?? titles.proposal!;
  const companyName = proposal.request.company?.name ?? proposal.request.lead.companyName;
  const contactName = proposal.request.contact?.fullName ?? proposal.request.lead.contactName;
  const contactEmail = proposal.request.contact?.businessEmail ?? proposal.request.lead.businessEmail;
  const currentRev = proposal.revisions[0] ?? null;

  const deliverablesRows = (proposal.project?.deliverables ?? [])
    .map(
      (d) => `
      <tr>
        <td>${escapeHtml(d.title)}</td>
        <td>${escapeHtml(d.fileFormat)}</td>
        <td>${escapeHtml(d.revisionLabel)}</td>
        <td>${escapeHtml(d.qcStatus)}</td>
        <td>${d.required ? (fa ? "بله" : "Yes") : fa ? "اختیاری" : "Optional"}</td>
      </tr>`,
    )
    .join("");

  const html = `<!doctype html>
<html lang="${fa ? "fa" : "en"}" dir="${fa ? "rtl" : "ltr"}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(docTitle[locale])} — ${escapeHtml(proposal.proposalNumber)}</title>
  <style>
    body { font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #18181b; margin: 0; padding: 32px; background: #fff; font-size: 13px; line-height: 1.55; }
    .sheet { max-width: 820px; margin: 0 auto; }
    .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #18181b; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #52525b; }
    h1 { font-size: 22px; margin: 6px 0 0; font-weight: 600; }
    h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; color: #52525b; border-bottom: 1px solid #e4e4e7; padding-bottom: 6px; margin: 24px 0 12px; }
    .meta { text-align: ${fa ? "left" : "right"}; font-family: ui-monospace, SFMono-Regular, monospace; font-size: 12px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .box { border: 1px solid #e4e4e7; border-radius: 6px; padding: 12px; }
    .label { font-size: 11px; color: #71717a; }
    .val { font-weight: 600; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { border: 1px solid #e4e4e7; padding: 8px 10px; text-align: ${fa ? "right" : "left"}; font-size: 12px; }
    th { background: #f4f4f5; }
    .notice { margin-top: 28px; border: 1px dashed #a1a1aa; padding: 12px; border-radius: 6px; font-size: 11px; color: #52525b; }
    .print-bar { max-width: 820px; margin: 0 auto 20px; display: flex; justify-content: flex-end; gap: 8px; }
    @media print { .print-bar { display: none; } body { padding: 12px; } }
  </style>
</head>
<body>
  <div class="print-bar">
    <button onclick="window.print()" style="padding:8px 14px;background:#18181b;color:#fff;border:0;border-radius:6px;cursor:pointer;font-size:12px;">
      ${fa ? "چاپ / ذخیره PDF" : "Print / Save as PDF"}
    </button>
  </div>
  <div class="sheet">
    <div class="top">
      <div>
        <div class="brand">NEELEH · PRODUCTION SUPPORT</div>
        <h1>${escapeHtml(docTitle[locale])}</h1>
      </div>
      <div class="meta">
        <div>${escapeHtml(proposal.proposalNumber)} (v${proposal.version})</div>
        <div>${escapeHtml(proposal.status)}${currentRev ? ` · rev #${currentRev.revisionNumber}` : ""}</div>
        <div>Ref: ${escapeHtml(proposal.request.referenceCode)}</div>
        ${proposal.project ? `<div>Project: ${escapeHtml(proposal.project.projectCode)}</div>` : ""}
      </div>
    </div>

    <div class="grid">
      <div class="box">
        <div class="label">${fa ? "شرکت کارفرما" : "Client Studio / Company"}</div>
        <div class="val">${escapeHtml(companyName)}</div>
        <div class="label" style="margin-top:6px;">${fa ? "مخاطب" : "Primary Contact"}</div>
        <div>${escapeHtml(contactName)} · ${escapeHtml(contactEmail)}</div>
      </div>
      <div class="box">
        <div class="label">${fa ? "برآورد تجاری (غيرآنلاین)" : "Commercial Summary (Offline)"}</div>
        <div class="val">${escapeHtml(proposal.estimatedHours)} hrs · ${escapeHtml(proposal.proposedPrice.toLocaleString("en-US"))} ${escapeHtml(proposal.currency)}</div>
        <div class="label" style="margin-top:6px;">${fa ? "ددلاین هدف" : "Target Deadline"}</div>
        <div>${proposal.deadline ? escapeHtml(proposal.deadline.toISOString().slice(0, 10)) : "TBD"}</div>
      </div>
    </div>

    <h2>${fa ? "محدوده کار (Scope)" : "Scope of Work"}</h2>
    <p style="white-space:pre-wrap;">${escapeHtml(proposal.scope)}</p>

    <h2>${fa ? "خروجی‌های توافق‌شده (Deliverables)" : "Deliverables"}</h2>
    <p style="white-space:pre-wrap;">${escapeHtml(proposal.deliverables)}</p>

    ${
      deliverablesRows
        ? `<h2>${fa ? "وضعیت کنترل کیفیت خروجی‌ها" : "Operational Deliverable QC Status"}</h2>
           <table>
             <thead>
               <tr>
                 <th>${fa ? "عنوان" : "Deliverable"}</th>
                 <th>${fa ? "فرمت" : "Format"}</th>
                 <th>${fa ? "نسخه" : "Rev"}</th>
                 <th>QC</th>
                 <th>${fa ? "الزامی" : "Required"}</th>
               </tr>
             </thead>
             <tbody>${deliverablesRows}</tbody>
           </table>`
        : ""
    }

    ${
      docType === "agreement-sheet"
        ? `<h2>${fa ? "فیلدهای نیازمند تکمیل حقوقی" : "Legal & Contracting Fields (To Be Verified)"}</h2>
           <div class="grid">
             <div class="box"><div class="label">${fa ? "شخص حقوقی مجری" : "Operating Legal Entity"}</div><div class="val">TBD — Requires legal verification</div></div>
             <div class="box"><div class="label">${fa ? "نشانی و شماره ثبت / مالیاتی" : "Registered Address / Tax ID"}</div><div class="val">TBD — Requires legal verification</div></div>
             <div class="box"><div class="label">${fa ? "قانون حاکم و حل اختلاف" : "Governing Law & Dispute Resolution"}</div><div class="val">TBD — Requires legal review</div></div>
             <div class="box"><div class="label">${fa ? "مسیر قانونی پرداخت / حساب بانکی" : "Verified Payment Route / Bank"}</div><div class="val">TBD — No online payment active</div></div>
           </div>`
        : ""
    }

    <div class="notice">
      ${
        fa
          ? "این سند پیش‌نویس عملیاتی است و حاوی هیچ ادعای حقوقی، آدرس ثبت‌شده، شماره مالیاتی، گواهینامه یا حساب بانکی تأییدنشده نمی‌باشد. لطفاً پیش از امضای نهایی یا انتقال وجه، اطلاعات قراردادی توسط مسئول حقوقی تأیید گردد."
          : "Operational document only. No registered legal entity, commercial address, tax identifier, certification, or bank account is fabricated here. Contracting party details, governing law, sanctions/export compliance, and invoicing route must be verified in writing prior to execution."
      }
    </div>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';",
    },
  });
}
