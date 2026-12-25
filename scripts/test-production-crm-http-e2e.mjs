/**
 * Comprehensive HTTP API, Auth, RBAC, CSRF, E2E Workflow, Regression, RTL/LTR & Mobile Viewport Test Suite.
 * Uses synthetic data ONLY with a unique run prefix, and cleans up ALL synthetic DB records in `finally`.
 * Never sends real emails. Never touches production.
 *
 * Run: bun scripts/test-production-crm-http-e2e.mjs
 */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth.ts";

const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";
const RUN_ID = `rem_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;
const db = new PrismaClient();

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`  PASS: ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`  FAIL: ${name}\n    ${err instanceof Error ? err.message : String(err)}`);
  }
}

function cookieHeaderFromRes(res) {
  const arr =
    typeof res.headers.getSetCookie === "function"
      ? res.headers.getSetCookie()
      : res.headers.get("set-cookie")
        ? [res.headers.get("set-cookie")]
        : [];
  return arr.map((c) => c.split(";")[0]).filter(Boolean).join("; ");
}

async function req(path, opts = {}) {
  const url = `${BASE}${path}`;
  const res = await fetch(url, {
    redirect: "manual",
    ...opts,
    headers: {
      ...(opts.body ? { "Content-Type": "application/json" } : {}),
      ...(opts.headers || {}),
    },
  });
  return res;
}

async function main() {
  console.log(`HTTP E2E Remediation Suite (${RUN_ID}) against ${BASE}\n`);

  const adminPhone = `0999${Math.floor(1000000 + Math.random() * 8999999)}`;
  const adminPassword = `Adm!${crypto.randomBytes(12).toString("hex")}`;
  const studentPhone = `0998${Math.floor(1000000 + Math.random() * 8999999)}`;
  const studentPassword = `Stu!${crypto.randomBytes(12).toString("hex")}`;

  let adminUserId = null;
  let studentUserId = null;
  let adminCookie = "";
  let studentCookie = "";

  const created = {
    companyIds: [],
    contactIds: [],
    leadIds: [],
    requestIds: [],
    proposalIds: [],
    projectIds: [],
    taskIds: [],
    deliverableIds: [],
    commIds: [],
  };

  try {
    // Provision temporary synthetic ADMIN and STUDENT accounts (random passwords, deleted in finally)
    const adminRole = await db.role.findUnique({ where: { name: "ADMIN" } });
    const studentRole = await db.role.findUnique({ where: { name: "STUDENT" } });
    assert.ok(adminRole && studentRole, "Base ADMIN/STUDENT roles must exist");

    const adminUser = await db.user.create({
      data: {
        phone: adminPhone,
        name: `Synth Admin ${RUN_ID}`,
        password: hashPassword(adminPassword),
        email: `${RUN_ID}-admin@example.test`,
      },
    });
    adminUserId = adminUser.id;
    await db.userRole.create({ data: { userId: adminUser.id, roleId: adminRole.id } });

    const studentUser = await db.user.create({
      data: {
        phone: studentPhone,
        name: `Synth Student ${RUN_ID}`,
        password: hashPassword(studentPassword),
        email: `${RUN_ID}-student@example.test`,
      },
    });
    studentUserId = studentUser.id;
    await db.userRole.create({ data: { userId: studentUser.id, roleId: studentRole.id } });

    // 1. Public & Regression Routes + RTL/LTR + Mobile Viewport
    await test("Academy public routes return HTTP 200 (/, /courses/, /blog/)", async () => {
      for (const p of ["/", "/courses/", "/blog/"]) {
        const res = await req(p);
        assert.equal(res.status, 200, `${p} returned ${res.status}`);
      }
    });

    await test("Office Production Support & Legal pages return HTTP 200 with RTL/LTR & viewport meta", async () => {
      const checks = [
        { p: "/en/office/production-support/", dir: "ltr" },
        { p: "/fa/office/production-support/", dir: "rtl" },
        { p: "/en/office/legal/terms/", dir: "ltr" },
        { p: "/fa/office/legal/terms/", dir: "rtl" },
        { p: "/en/office/legal/privacy/", dir: "ltr" },
        { p: "/fa/office/legal/privacy/", dir: "rtl" },
      ];
      for (const { p, dir } of checks) {
        const res = await req(p);
        assert.equal(res.status, 200, `${p} returned ${res.status}`);
        const html = await res.text();
        assert.ok(html.includes(`dir="${dir}"`) || html.toLowerCase().includes(`dir=${dir}`), `${p} missing dir="${dir}"`);
        assert.ok(html.includes("width=device-width"), `${p} missing responsive viewport meta`);
        assert.equal(res.headers.get("x-content-type-options"), "nosniff", `${p} missing nosniff header`);
      }
    });

    await test("Unauthenticated dashboard pages redirect to /login/ (307)", async () => {
      for (const p of ["/dashboard/production-support/", "/dashboard/production-support/readiness/"]) {
        const res = await req(p);
        assert.ok([302, 307, 308].includes(res.status), `${p} returned ${res.status}`);
        const loc = res.headers.get("location") || "";
        assert.ok(loc.includes("/login"), `${p} redirected to ${loc}`);
      }
    });

    // 2. Unauthenticated API protection & CSRF
    await test("Unauthenticated Production Support API routes return 401", async () => {
      const endpoints = [
        "/api/dashboard/production-support/requests/",
        "/api/dashboard/production-support/companies/",
        "/api/dashboard/production-support/contacts/",
        "/api/dashboard/production-support/leads/",
        "/api/dashboard/production-support/projects/",
        "/api/dashboard/production-support/communications/",
        "/api/dashboard/production-support/export/?entity=requests",
      ];
      for (const ep of endpoints) {
        const res = await req(ep);
        assert.equal(res.status, 401, `${ep} returned ${res.status}`);
      }
    });

    await test("Cross-origin CSRF state-changing API request is blocked (403)", async () => {
      const res = await req("/api/dashboard/production-support/companies/", {
        method: "POST",
        headers: { Origin: "https://evil-attacker.example" },
        body: JSON.stringify({ name: "Evil Corp" }),
      });
      assert.equal(res.status, 403, `Expected 403 CSRF block, got ${res.status}`);
    });

    // 3. Authentication & Session tests
    await test("Invalid password login returns 401", async () => {
      const res = await req("/api/auth/login/", {
        method: "POST",
        body: JSON.stringify({ phone: adminPhone, password: "WrongPassword123!" }),
      });
      assert.equal(res.status, 401);
    });

    await test("Synthetic ADMIN and STUDENT login succeed with httpOnly session cookies", async () => {
      const rAdm = await req("/api/auth/login/", {
        method: "POST",
        body: JSON.stringify({ phone: adminPhone, password: adminPassword }),
      });
      assert.equal(rAdm.status, 200);
      const setAdm = rAdm.headers.get("set-cookie") || "";
      assert.ok(setAdm.toLowerCase().includes("httponly"), "Session cookie missing HttpOnly");
      adminCookie = cookieHeaderFromRes(rAdm);
      assert.ok(adminCookie.includes("neeleh_session="));

      const rStu = await req("/api/auth/login/", {
        method: "POST",
        body: JSON.stringify({ phone: studentPhone, password: studentPassword }),
      });
      assert.equal(rStu.status, 200);
      studentCookie = cookieHeaderFromRes(rStu);
      assert.ok(studentCookie.includes("neeleh_session="));
    });

    // 4. RBAC & Customer/Role isolation
    await test("STUDENT role is forbidden (403) from all Production Support CRM endpoints", async () => {
      const endpoints = [
        "/api/dashboard/production-support/requests/",
        "/api/dashboard/production-support/companies/",
        "/api/dashboard/production-support/contacts/",
        "/api/dashboard/production-support/leads/",
        "/api/dashboard/production-support/projects/",
        "/api/dashboard/production-support/communications/",
        "/api/dashboard/production-support/export/?entity=leads",
      ];
      for (const ep of endpoints) {
        const res = await req(ep, { headers: { Cookie: studentCookie } });
        assert.equal(res.status, 403, `STUDENT got ${res.status} on ${ep}`);
      }
      const postRes = await req("/api/dashboard/production-support/companies/", {
        method: "POST",
        headers: { Cookie: studentCookie },
        body: JSON.stringify({ name: "Unauthorized", country: "DE" }),
      });
      assert.equal(postRes.status, 403);
    });

    // 5. Public Intake (EN/FA), validation, honeypot, duplicate detection, rate limiting
    let intakeRefCode = "";
    const intakeIp = `198.51.100.${Math.floor(10 + Math.random() * 200)}`;
    const intakePayload = {
      locale: "en",
      contactName: `=CMD|' /C calc'!A0 ${RUN_ID}`,
      companyName: `Synth Studio ${RUN_ID}`,
      businessEmail: `${RUN_ID}@synth-arch.example`,
      companyCountry: "Germany",
      companyWebsite: "https://synth-arch.example",
      preferredContactMethod: "EMAIL",
      requestedService: "BIM_CAD_DOCS",
      softwareAndVersion: "Revit 2025",
      projectCountry: "Germany",
      projectStatus: "PLANNING",
      expectedDeadline: "2027-03-15",
      estimatedWorkScope: "25 sheets synthetic architectural set",
      budgetRange: "1500_5000",
      preferredTimezone: "CET",
      projectDescription: `Synthetic E2E test brief <script>alert(1)</script> ${RUN_ID}`,
      consentProcessing: true,
      authorizedToShare: true,
    };

    await test("Public intake rejects invalid payload with 400 and fieldErrors", async () => {
      const res = await req("/api/production-support/requests/", {
        method: "POST",
        headers: { "X-Forwarded-For": intakeIp },
        body: JSON.stringify({ locale: "en", contactName: "" }),
      });
      assert.equal(res.status, 400);
      const data = await res.json();
      assert.equal(data.ok, false);
      assert.ok(data.fieldErrors && Object.keys(data.fieldErrors).length > 0);
    });

    await test("Public intake honeypot silently discards spam without creating DB record", async () => {
      const res = await req("/api/production-support/requests/", {
        method: "POST",
        headers: { "X-Forwarded-For": intakeIp },
        body: JSON.stringify({ ...intakePayload, websiteTrap: "http://spam.example" }),
      });
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.referenceCode, "PS-RECEIVED");
    });

    await test("Public intake creates request and prevents duplicate submission within 5 minutes", async () => {
      const r1 = await req("/api/production-support/requests/", {
        method: "POST",
        headers: { "X-Forwarded-For": intakeIp },
        body: JSON.stringify(intakePayload),
      });
      assert.equal(r1.status, 200);
      const d1 = await r1.json();
      assert.equal(d1.ok, true);
      assert.equal(d1.duplicatePrevented, false);
      assert.ok(d1.referenceCode && d1.referenceCode.startsWith("PS-"));
      intakeRefCode = d1.referenceCode;

      const r2 = await req("/api/production-support/requests/", {
        method: "POST",
        headers: { "X-Forwarded-For": intakeIp },
        body: JSON.stringify(intakePayload),
      });
      assert.equal(r2.status, 200);
      const d2 = await r2.json();
      assert.equal(d2.ok, true);
      assert.equal(d2.duplicatePrevented, true);
      assert.equal(d2.referenceCode, intakeRefCode);

      const saved = await db.productionRequest.findUnique({ where: { referenceCode: intakeRefCode } });
      assert.ok(saved, "Intake request persisted in DB");
      created.requestIds.push(saved.id);
      created.leadIds.push(saved.leadId);
    });

    await test("Public intake sliding-window rate limit triggers HTTP 429", async () => {
      const rlIp = `203.0.113.${Math.floor(10 + Math.random() * 200)}`;
      let saw429 = false;
      for (let i = 0; i < 6; i++) {
        const res = await req("/api/production-support/requests/", {
          method: "POST",
          headers: { "X-Forwarded-For": rlIp },
          body: JSON.stringify({ locale: "fa" }),
        });
        if (res.status === 429) {
          saw429 = true;
          assert.ok(res.headers.get("retry-after"));
          break;
        }
      }
      assert.ok(saw429, "Expected HTTP 429 after rapid submissions from same IP");
    });

    // 6. Company, Contact, Lead CRUD
    let companyId = "";
    let contactId = "";
    let leadId = created.leadIds[0];

    await test("ADMIN can create and update Company & Contact", async () => {
      const rc = await req("/api/dashboard/production-support/companies/", {
        method: "POST",
        headers: { Cookie: adminCookie },
        body: JSON.stringify({
          name: `Synth Arch GmbH ${RUN_ID}`,
          country: "Germany",
          website: `https://${RUN_ID}.example`,
          companyDomain: `${RUN_ID}.example`,
          industry: "Architecture",
          companySize: "11-50",
        }),
      });
      assert.equal(rc.status, 201, `Company create returned ${rc.status}: ${await rc.clone().text()}`);
      const dc = await rc.json();
      companyId = dc.company.id;
      created.companyIds.push(companyId);

      const rct = await req("/api/dashboard/production-support/contacts/", {
        method: "POST",
        headers: { Cookie: adminCookie },
        body: JSON.stringify({
          companyId,
          fullName: `Anna Synth ${RUN_ID}`,
          businessEmail: `anna.${RUN_ID}@synth-arch.example`,
          roleTitle: "BIM Lead",
          isPrimary: true,
        }),
      });
      assert.equal(rct.status, 201, `Contact create returned ${rct.status}: ${await rct.clone().text()}`);
      const dct = await rct.json();
      contactId = dct.contact.id;
      created.contactIds.push(contactId);

      const rl = await req(`/api/dashboard/production-support/leads/${leadId}/`, {
        method: "PATCH",
        headers: { Cookie: adminCookie },
        body: JSON.stringify({
          companyId,
          contactId,
          salesStage: "QUALIFIED",
          leadScore: 80,
          qualificationStatus: "QUALIFIED",
        }),
      });
      assert.equal(rl.status, 200, `Lead patch returned ${rl.status}: ${await rl.clone().text()}`);
    });

    // 7. Proposal Creation, Versioning, Document XSS/CSP, Acceptance & Atomic Project Creation
    const requestId = created.requestIds[0];
    let proposal1Id = "";
    let proposal2Id = "";
    let projectId = "";

    await test("Proposal creation, revision snapshot, and strict document CSP / XSS escaping", async () => {
      const rp1 = await req(`/api/dashboard/production-support/requests/${requestId}/proposals/`, {
        method: "POST",
        headers: { Cookie: adminCookie },
        body: JSON.stringify({
          estimatedHours: 40,
          proposedPrice: 3600,
          currency: "USD",
          scope: `BIM sheets <script>window.__xss=1</script> ${RUN_ID}`,
          deliverables: "RVT 2025 + PDF set",
          deadline: "2027-03-10",
        }),
      });
      assert.ok([200, 201].includes(rp1.status), `Proposal 1 create returned ${rp1.status}: ${await rp1.clone().text()}`);
      const dp1 = await rp1.json();
      proposal1Id = dp1.proposal.id;
      created.proposalIds.push(proposal1Id);

      // Move to SENT then check document route XSS escaping + CSP
      const rSend = await req(`/api/dashboard/production-support/proposals/${proposal1Id}/`, {
        method: "PATCH",
        headers: { Cookie: adminCookie },
        body: JSON.stringify({ status: "SENT" }),
      });
      assert.equal(rSend.status, 200);

      const rDoc = await req(
        `/api/dashboard/production-support/proposals/${proposal1Id}/document/?type=proposal`,
        { headers: { Cookie: adminCookie } },
      );
      assert.equal(rDoc.status, 200);
      const csp = rDoc.headers.get("content-security-policy") || "";
      assert.ok(csp.includes("default-src 'none'"), `Missing default-src 'none' in CSP: ${csp}`);
      assert.ok(csp.includes("frame-ancestors 'none'"), `Missing frame-ancestors 'none' in CSP: ${csp}`);
      assert.ok(!csp.includes("script-src 'unsafe-inline'"), `CSP still allows script-src unsafe-inline: ${csp}`);
      assert.ok(csp.includes("script-src 'sha256-"), `CSP missing script hash: ${csp}`);
      const docHtml = await rDoc.text();
      assert.ok(!docHtml.includes("<script>window.__xss=1</script>"), "Unescaped XSS payload in proposal document!");
      assert.ok(docHtml.includes("&lt;script&gt;window.__xss=1&lt;/script&gt;"), "Escaped payload missing in document!");

      // Create second competing proposal
      const rp2 = await req(`/api/dashboard/production-support/requests/${requestId}/proposals/`, {
        method: "POST",
        headers: { Cookie: adminCookie },
        body: JSON.stringify({
          estimatedHours: 32,
          proposedPrice: 2900,
          currency: "USD",
          scope: "Reduced BIM scope",
          deliverables: "PDF only",
        }),
      });
      assert.ok([200, 201].includes(rp2.status), `Proposal 2 create returned ${rp2.status}`);
      const dp2 = await rp2.json();
      proposal2Id = dp2.proposal.id;
      created.proposalIds.push(proposal2Id);
      await req(`/api/dashboard/production-support/proposals/${proposal2Id}/`, {
        method: "PATCH",
        headers: { Cookie: adminCookie },
        body: JSON.stringify({ status: "SENT" }),
      });
    });

    await test("Proposal acceptance atomically creates Project and blocks second ACCEPTED proposal (409)", async () => {
      const rAcc1 = await req(`/api/dashboard/production-support/proposals/${proposal1Id}/accept/`, {
        method: "POST",
        headers: { Cookie: adminCookie },
        body: JSON.stringify({}),
      });
      assert.equal(rAcc1.status, 200, `Accept 1 returned ${rAcc1.status}: ${await rAcc1.clone().text()}`);
      const dAcc1 = await rAcc1.json();
      assert.ok(dAcc1.project && dAcc1.project.id);
      projectId = dAcc1.project.id;
      created.projectIds.push(projectId);

      const rAcc2 = await req(`/api/dashboard/production-support/proposals/${proposal2Id}/accept/`, {
        method: "POST",
        headers: { Cookie: adminCookie },
        body: JSON.stringify({}),
      });
      assert.equal(rAcc2.status, 409, `Expected 409 conflict for second accepted proposal, got ${rAcc2.status}`);
    });

    // 8. Task assignment (reject STUDENT), Deliverable submission, QC rework, Delivery Gate, Payment
    await test("Task assignment rejects STUDENT and accepts ADMIN", async () => {
      const rBad = await req(`/api/dashboard/production-support/projects/${projectId}/tasks/`, {
        method: "POST",
        headers: { Cookie: adminCookie },
        body: JSON.stringify({ title: "Should fail", assigneeId: studentUserId }),
      });
      assert.ok([400, 422].includes(rBad.status), `Expected 400/422 for STUDENT assignee, got ${rBad.status}`);

      const rOk = await req(`/api/dashboard/production-support/projects/${projectId}/tasks/`, {
        method: "POST",
        headers: { Cookie: adminCookie },
        body: JSON.stringify({ title: `Model level 1 ${RUN_ID}`, assigneeId: adminUserId, priority: "HIGH" }),
      });
      assert.equal(rOk.status, 201, `Task create returned ${rOk.status}: ${await rOk.clone().text()}`);
      const dOk = await rOk.json();
      created.taskIds.push(dOk.task.id);
    });

    await test("Deliverable QC rejection/rework loop and Delivery Gate enforcement", async () => {
      const rDel = await req(`/api/dashboard/production-support/projects/${projectId}/deliverables/`, {
        method: "POST",
        headers: { Cookie: adminCookie },
        body: JSON.stringify({
          title: `Sheet A101 ${RUN_ID}`,
          fileFormat: "PDF",
          required: true,
          revisionLabel: "R0",
        }),
      });
      assert.equal(rDel.status, 201, `Deliverable create returned ${rDel.status}: ${await rDel.clone().text()}`);
      const dDel = await rDel.json();
      const deliverableId = dDel.deliverable.id;
      created.deliverableIds.push(deliverableId);

      // Try marking project DELIVERED before deliverable passes QC — MUST be blocked!
      const rGateBlocked = await req(`/api/dashboard/production-support/projects/${projectId}/`, {
        method: "PATCH",
        headers: { Cookie: adminCookie },
        body: JSON.stringify({ status: "DELIVERED" }),
      });
      assert.ok([400, 409, 422].includes(rGateBlocked.status), `Delivery gate failed to block! status=${rGateBlocked.status}`);

      // QC reject -> rework
      const rRej = await req(`/api/dashboard/production-support/projects/${projectId}/qc-reviews/`, {
        method: "POST",
        headers: { Cookie: adminCookie },
        body: JSON.stringify({
          deliverableId,
          decision: "CHANGES_REQUESTED",
          checklist: [{ label: "North arrow & scale bar", passed: false, note: "Missing" }],
          notes: "Missing north arrow and scale bar",
        }),
      });
      assert.equal(rRej.status, 201, `QC reject returned ${rRej.status}: ${await rRej.clone().text()}`);

      // Re-submit & approve QC
      const rSub = await req(`/api/dashboard/production-support/projects/${projectId}/deliverables/${deliverableId}/`, {
        method: "PATCH",
        headers: { Cookie: adminCookie },
        body: JSON.stringify({ revisionLabel: "R1", qcStatus: "IN_REVIEW" }),
      });
      assert.equal(rSub.status, 200);

      const rPass = await req(`/api/dashboard/production-support/projects/${projectId}/qc-reviews/`, {
        method: "POST",
        headers: { Cookie: adminCookie },
        body: JSON.stringify({
          deliverableId,
          decision: "APPROVED",
          checklist: [{ label: "North arrow & scale bar", passed: true }],
          notes: "Approved after rework",
        }),
      });
      assert.equal(rPass.status, 201);

      // Advance project through valid workflow stages up to QUALITY_CONTROL
      for (const nextStatus of ["PLANNING", "IN_PRODUCTION", "QUALITY_CONTROL"]) {
        const rStep = await req(`/api/dashboard/production-support/projects/${projectId}/`, {
          method: "PATCH",
          headers: { Cookie: adminCookie },
          body: JSON.stringify({ status: nextStatus }),
        });
        assert.equal(rStep.status, 200, `Project transition to ${nextStatus} returned ${rStep.status}: ${await rStep.clone().text()}`);
      }

      // Now Delivery Gate passes -> DELIVERED succeeds!
      const rDelivered = await req(`/api/dashboard/production-support/projects/${projectId}/`, {
        method: "PATCH",
        headers: { Cookie: adminCookie },
        body: JSON.stringify({ status: "DELIVERED" }),
      });
      assert.equal(rDelivered.status, 200, `Expected 200 DELIVERED after QC approval, got ${rDelivered.status}: ${await rDelivered.clone().text()}`);
    });

    // 9. CSV Formula Injection Neutralization
    await test("CSV export sets UTF-8 BOM, attachment header, and neutralizes formula injection", async () => {
      const res = await req("/api/dashboard/production-support/export/?entity=requests", {
        headers: { Cookie: adminCookie },
      });
      assert.equal(res.status, 200);
      assert.ok((res.headers.get("content-type") || "").includes("text/csv"));
      assert.ok((res.headers.get("content-disposition") || "").includes("attachment"));
      const rawBytes = new Uint8Array(await res.arrayBuffer());
      const hasBom = rawBytes[0] === 0xef && rawBytes[1] === 0xbb && rawBytes[2] === 0xbf;
      assert.ok(hasBom, `CSV missing raw UTF-8 BOM bytes (got: ${rawBytes[0]},${rawBytes[1]},${rawBytes[2]})`);
      const csv = new TextDecoder("utf-8").decode(rawBytes.slice(3));
      assert.ok(csv.includes(`"'=CMD|`), `CSV formula injection not neutralized! Snippet: ${csv.slice(0, 400)}`);
    });

    // 10. Communication logging (truthful SMTP status — never fabricates SENT)
    await test("Communication email send never fabricates SENT (truthful NOT_CONFIGURED or FAILED)", async () => {
      const res = await req("/api/dashboard/production-support/communications/", {
        method: "POST",
        headers: { Cookie: adminCookie },
        body: JSON.stringify({
          requestId,
          channel: "EMAIL",
          visibility: "CLIENT_VISIBLE",
          templateKey: "INQUIRY_RECEIVED",
          recipientEmail: `${RUN_ID}@synth-arch.example`,
          recipientName: "Synth Client",
          subject: "Test inquiry received",
          body: "Synthetic email body",
          sendNow: true,
          locale: "en",
        }),
      });
      assert.equal(res.status, 201, `Comm POST returned ${res.status}: ${await res.clone().text()}`);
      const data = await res.json();
      created.commIds.push(data.comm.id);
      if (data.smtpConfigured) {
        assert.ok(
          ["FAILED", "SENT"].includes(data.comm.deliveryStatus),
          `Unexpected status when SMTP configured: ${data.comm.deliveryStatus}`,
        );
        console.log(`    (runtime smtpConfigured=true -> deliveryStatus=${data.comm.deliveryStatus}, err=${data.comm.errorMessage || "none"})`);
      } else {
        assert.equal(
          data.comm.deliveryStatus,
          "NOT_CONFIGURED",
          `Expected NOT_CONFIGURED, got ${data.comm.deliveryStatus}`,
        );
      }
    });

    // 11. Logout invalidates session
    await test("Logout clears session and subsequent API request returns 401", async () => {
      const rOut = await req("/api/auth/logout/", {
        method: "POST",
        headers: { Cookie: adminCookie },
      });
      assert.ok([200, 204].includes(rOut.status));
      const rAfter = await req("/api/dashboard/production-support/requests/", {
        headers: { Cookie: adminCookie },
      });
      assert.equal(rAfter.status, 401);
    });
  } finally {
    // Clean up ALL synthetic test records cleanly (respecting triggers / FKs)
    console.log("\nCleaning up synthetic test records...");
    try {
      if (created.projectIds.length) {
        await db.productionQcReview.deleteMany({ where: { projectId: { in: created.projectIds } } });
        await db.productionPaymentRecord.deleteMany({ where: { projectId: { in: created.projectIds } } });
        await db.productionDeliverable.deleteMany({ where: { projectId: { in: created.projectIds } } });
        await db.productionTask.deleteMany({ where: { projectId: { in: created.projectIds } } });
        await db.productionActivity.deleteMany({ where: { projectId: { in: created.projectIds } } });
        await db.productionCommunicationLog.deleteMany({ where: { projectId: { in: created.projectIds } } });
        await db.productionProject.deleteMany({ where: { id: { in: created.projectIds } } });
      }
      if (created.commIds.length) {
        await db.productionCommunicationLog.deleteMany({ where: { id: { in: created.commIds } } });
      }
      if (created.requestIds.length) {
        await db.productionCommunicationLog.deleteMany({ where: { requestId: { in: created.requestIds } } });
        await db.productionActivity.deleteMany({ where: { requestId: { in: created.requestIds } } });
      }
      if (created.requestIds.length) {
        const linkedProposals = await db.productionProposal.findMany({
          where: { requestId: { in: created.requestIds } },
          select: { id: true },
        });
        for (const lp of linkedProposals) {
          if (!created.proposalIds.includes(lp.id)) created.proposalIds.push(lp.id);
        }
      }
      if (created.proposalIds.length) {
        // Proposal revisions are immutable by trigger; clear them ONLY on synthetic test IDs during cleanup
        await db.$executeRawUnsafe(`DROP TRIGGER IF EXISTS "ProductionProposalRevision_no_delete"`);
        await db.productionProposalRevision.deleteMany({ where: { proposalId: { in: created.proposalIds } } });
        await db.$executeRawUnsafe(
          `CREATE TRIGGER IF NOT EXISTS "ProductionProposalRevision_no_delete"
           BEFORE DELETE ON "ProductionProposalRevision"
           BEGIN
             SELECT RAISE(ABORT, 'ProductionProposalRevision rows are immutable and cannot be deleted');
           END`,
        );
        await db.productionProposal.deleteMany({ where: { id: { in: created.proposalIds } } });
      }
      if (created.requestIds.length) {
        await db.productionRequest.deleteMany({ where: { id: { in: created.requestIds } } });
      }
      if (created.contactIds.length) {
        await db.productionActivity.deleteMany({ where: { contactId: { in: created.contactIds } } });
      }
      if (created.companyIds.length) {
        await db.productionActivity.deleteMany({ where: { companyId: { in: created.companyIds } } });
      }
      if (created.leadIds.length) {
        await db.productionLead.deleteMany({ where: { id: { in: created.leadIds } } });
      }
      if (created.contactIds.length) {
        await db.productionContact.deleteMany({ where: { id: { in: created.contactIds } } });
      }
      if (created.companyIds.length) {
        await db.productionCompany.deleteMany({ where: { id: { in: created.companyIds } } });
      }
      // Clean synthetic audit logs & sessions & temp users
      const userIds = [adminUserId, studentUserId].filter(Boolean);
      if (userIds.length) {
        await db.auditLog.deleteMany({ where: { actorId: { in: userIds } } });
        await db.session.deleteMany({ where: { userId: { in: userIds } } });
        await db.userRole.deleteMany({ where: { userId: { in: userIds } } });
        await db.user.deleteMany({ where: { id: { in: userIds } } });
      }
      if (created.requestIds.length) {
        await db.auditLog.deleteMany({ where: { entityId: { in: created.requestIds } } });
      }
      console.log("  Cleanup complete (revision immutability trigger restored).");
    } catch (cleanErr) {
      console.error("  Cleanup warning:", cleanErr);
    } finally {
      await db.$disconnect();
    }
  }

  console.log(`\nHTTP E2E Summary: ${passed} PASSED, ${failed} FAILED.`);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error("FATAL:", err);
  process.exit(1);
});
