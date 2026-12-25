import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { escapeHtml } from "@/lib/domain/production-support";
import { PERMISSIONS } from "@/lib/permissions";
import { hasProductionAccess } from "@/lib/production-support-auth";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES = new Set([
  "assessment",
  "proposal",
  "agreement-sheet",
  "progress",
  "delivery",
]);

/**
 * Generates clean, printable branded HTML documents for client review / PDF export via browser print.
 * SECURITY: All interpolated DB fields are escaped via escapeHtml() and served under strict CSP.
 * COMPLIANCE: Zero fabricated legal entity, address, registration number, tax ID, or bank details.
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
  if (!id || id.length > 80) {
    return NextResponse.json({ error: "Invalid proposal ID" }, { status: 400 });
  }

  const docTypeRaw = (req.nextUrl.searchParams.get("type") ?? "proposal").toLowerCase();
  const docType = ALLOWED_TYPES.has(docTypeRaw) ? docTypeRaw : "proposal";
  const revisionId = (req.nextUrl.searchParams.get("revisionId") ?? "").trim();

  try {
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
              deliverables: {
                where: { archivedAt: null },
                orderBy: { createdAt: "asc" },
              },
              tasks: {
                where: { archivedAt: null },
                orderBy: { createdAt: "asc" },
              },
            },
          },
        },
      }),
    );

    if (!proposal) {
      return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
    }

    const selectedRev = revisionId
      ? proposal.revisions.find((r) => r.id === revisionId)
      : proposal.revisions[0];

    const scope = selectedRev ? selectedRev.scope : proposal.scope;
    const deliverablesText = selectedRev ? selectedRev.deliverables : proposal.deliverables;
    const hours = selectedRev ? selectedRev.estimatedHours : proposal.estimatedHours;
    const price = selectedRev ? selectedRev.proposedPrice : proposal.proposedPrice;
    const currency = selectedRev ? selectedRev.currency : proposal.currency;
    const deadline = selectedRev ? selectedRev.deadline : proposal.deadline;
    const statusLabel = selectedRev ? selectedRev.statusSnapshot : proposal.status;
    const revLabel = selectedRev ? `Rev #${selectedRev.revisionNumber}` : `v${proposal.version}`;

    const docTitles: Record<string, string> = {
      assessment: "Technical Assessment Summary",
      proposal: "Commercial & Technical Proposal",
      "agreement-sheet": "Draft Service Agreement Sheet (Review Required)",
      progress: "Production Progress Summary",
      delivery: "Project Delivery & QC Summary",
    };

    const companyName = proposal.request.company?.name ?? proposal.request.lead.companyName;
    const contactName = proposal.request.contact?.fullName ?? proposal.request.lead.contactName;
    const contactEmail = proposal.request.contact?.businessEmail ?? proposal.request.lead.businessEmail;

    const projectDeliverables = proposal.project?.deliverables ?? [];
    const deliverableRows =
      projectDeliverables.length > 0
        ? projectDeliverables
            .map(
              (d) => `<tr>
                <td>${escapeHtml(d.title)}</td>
                <td>${escapeHtml(d.fileFormat)}</td>
                <td>${escapeHtml(d.revisionLabel)}</td>
                <td>${d.required ? "Required" : "Optional"}</td>
                <td>${escapeHtml(d.qcStatus)}</td>
              </tr>`,
            )
            .join("")
        : `<tr><td colspan="5" style="color:#666;">No operational deliverables logged yet.</td></tr>`;

    const agreementWarning =
      docType === "agreement-sheet"
        ? `<div class="notice"><strong>Legal Sign-off Required:</strong> This summary sheet is an operational scope draft prepared by NEELEH Production Support. Binding legal entity details, registered address, tax/VAT identifiers, governing law, dispute clause, and payment instructions must be supplied and approved by authorized legal counsel before execution.</div>`
        : "";

    const printScript = `document.getElementById("print-btn")?.addEventListener("click",function(){window.print();});`;
    const printScriptHash = createHash("sha256").update(printScript, "utf8").digest("base64");

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(docTitles[docType])} — ${escapeHtml(proposal.proposalNumber)}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #18181b; margin: 0; padding: 36px; line-height: 1.5; background: #fff; }
    .sheet { max-width: 820px; margin: 0 auto; }
    header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #18181b; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #52525b; }
    h1 { font-size: 22px; margin: 4px 0 0; font-weight: 600; }
    .meta { text-align: right; font-size: 12px; color: #3f3f46; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
    .card { border: 1px solid #e4e4e7; border-radius: 6px; padding: 12px 14px; font-size: 12px; }
    .label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em; color: #71717a; margin-bottom: 4px; }
    h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; border-bottom: 1px solid #e4e4e7; padding-bottom: 6px; margin: 22px 0 10px; }
    pre { white-space: pre-wrap; font-family: inherit; font-size: 13px; margin: 0; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
    th, td { border: 1px solid #e4e4e7; padding: 8px 10px; text-align: left; }
    th { background: #f4f4f5; font-weight: 600; }
    .notice { border: 1px solid #d97706; background: #fffbeb; color: #92400e; padding: 12px; border-radius: 6px; font-size: 12px; margin: 18px 0; }
    footer { margin-top: 32px; padding-top: 12px; border-top: 1px solid #e4e4e7; font-size: 11px; color: #71717a; display: flex; justify-content: space-between; }
    @media print { body { padding: 18px; } .no-print { display: none; } }
    .print-btn { margin-bottom: 20px; padding: 7px 14px; background: #18181b; color: #fff; border: none; border-radius: 4px; cursor: pointer; font-size: 12px; }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="no-print" style="text-align:right;">
      <button id="print-btn" class="print-btn" type="button">Print / Save as PDF</button>
    </div>
    <header>
      <div>
        <div class="brand">NEELEH · PRODUCTION SUPPORT</div>
        <h1>${escapeHtml(docTitles[docType])}</h1>
      </div>
      <div class="meta">
        <div><strong>${escapeHtml(proposal.proposalNumber)}</strong> (${escapeHtml(revLabel)})</div>
        <div>Ref: ${escapeHtml(proposal.request.referenceCode)}</div>
        <div>Status: ${escapeHtml(statusLabel)}</div>
        <div>Generated: ${escapeHtml(new Date().toISOString().slice(0, 10))} UTC</div>
      </div>
    </header>

    ${agreementWarning}

    <div class="grid">
      <div class="card">
        <div class="label">Client Studio / Organization</div>
        <div><strong>${escapeHtml(companyName)}</strong></div>
        <div>${escapeHtml(contactName)}</div>
        <div>${escapeHtml(contactEmail)}</div>
        <div>${escapeHtml(proposal.request.lead.companyCountry)}</div>
      </div>
      <div class="card">
        <div class="label">Commercial Summary (Currency-Isolated)</div>
        <div><strong>${escapeHtml(price.toLocaleString("en-US", { maximumFractionDigits: 2 }))} ${escapeHtml(currency)}</strong></div>
        <div>Estimated Effort: ${escapeHtml(hours)} hours</div>
        <div>Target Deadline: ${escapeHtml(deadline ? deadline.toISOString().slice(0, 10) : "To be confirmed")}</div>
        <div>Software: ${escapeHtml(proposal.request.softwareAndVersion)}</div>
      </div>
    </div>

    <h2>Scope of Work</h2>
    <pre>${escapeHtml(scope)}</pre>

    <h2>Proposed Deliverables</h2>
    <pre>${escapeHtml(deliverablesText)}</pre>

    ${
      docType === "progress" || docType === "delivery"
        ? `<h2>Operational Deliverables &amp; QC Status ${proposal.project ? `(${escapeHtml(proposal.project.projectCode)})` : ""}</h2>
           <table>
             <thead><tr><th>Title</th><th>Format</th><th>Revision</th><th>Requirement</th><th>QC Status</th></tr></thead>
             <tbody>${deliverableRows}</tbody>
           </table>`
        : ""
    }

    <footer>
      <span>NEELEH Production Support — Internal &amp; Client Review Sheet</span>
      <span>Offline invoicing only · No automated payment collection</span>
    </footer>
  </div>
  <script>${printScript}</script>
</body>
</html>`;

    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
        "Content-Security-Policy":
          `default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-${printScriptHash}'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
      },
    });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/proposals/[id]/document GET]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
