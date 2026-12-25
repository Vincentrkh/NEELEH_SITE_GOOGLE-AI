/**
 * Safe local verification for:
 * 1. SSRF webhook guard (isSafeOutboundHttpsUrl)
 * 2. SMTP config validation (validateSmtpConfig)
 * 3. Real SMTP dispatch against an ephemeral loopback capture server (no external network, no real emails)
 * 4. SMTP rejection handling (550 -> FAILED, never falsely reports SENT)
 * 5. All 7 bilingual Production Support communication templates (14 rendered outputs)
 *
 * Run: bun scripts/test-smtp-and-security.ts
 */
import net from "node:net";
import assert from "node:assert/strict";
import {
  PRODUCTION_COMM_TEMPLATE_KEYS,
} from "../src/lib/domain/production-support";
import { renderProductionCommTemplate } from "../src/lib/production-support-comms";
import { dispatchEmailNotification, validateSmtpConfig } from "../src/lib/messaging";
import { isSafeOutboundHttpsUrl } from "../src/lib/security";

function startMockSmtpServer(opts: { rejectRcpt: boolean }): Promise<{
  port: number;
  captured: string[];
  close: () => Promise<void>;
}> {
  const captured: string[] = [];
  const server = net.createServer((socket) => {
    let buffer = "";
    let inData = false;
    let currentData = "";

    socket.write("220 mock-mailpit.local ESMTP Service Ready\r\n");
    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      while (true) {
        const idx = buffer.indexOf("\r\n");
        if (idx === -1) break;
        const line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 2);

        if (inData) {
          if (line === ".") {
            inData = false;
            captured.push(currentData);
            currentData = "";
            socket.write("250 2.0.0 Ok: queued as MOCK12345\r\n");
          } else {
            currentData += line + "\n";
          }
          continue;
        }

        const upper = line.toUpperCase();
        if (upper.startsWith("EHLO") || upper.startsWith("HELO")) {
          socket.write("250-mock-mailpit.local\r\n250 8BITMIME\r\n");
        } else if (upper.startsWith("MAIL FROM:")) {
          socket.write("250 2.1.0 Ok\r\n");
        } else if (upper.startsWith("RCPT TO:")) {
          if (opts.rejectRcpt) {
            socket.write("550 5.1.1 User unknown\r\n");
          } else {
            socket.write("250 2.1.5 Ok\r\n");
          }
        } else if (upper === "DATA") {
          inData = true;
          socket.write("354 End data with <CR><LF>.<CR><LF>\r\n");
        } else if (upper === "QUIT") {
          socket.write("221 2.0.0 Bye\r\n");
          socket.end();
        } else {
          socket.write("250 Ok\r\n");
        }
      }
    });
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address() as net.AddressInfo;
      resolve({
        port: addr.port,
        captured,
        close: () => new Promise((r) => server.close(() => r())),
      });
    });
  });
}

let passed = 0;
async function test(name: string, fn: () => Promise<void> | void) {
  await fn();
  passed += 1;
  console.log(`  PASS: ${name}`);
}

const origEnv = { ...process.env };
function restoreEnv() {
  for (const k of [
    "SMTP_HOST",
    "SMTP_PORT",
    "SMTP_SECURE",
    "SMTP_USER",
    "SMTP_PASS",
    "SMTP_FROM",
    "SMTP_ALLOW_NO_AUTH",
  ]) {
    if (origEnv[k] === undefined) delete process.env[k];
    else process.env[k] = origEnv[k];
  }
}

async function main() {
  console.log("Running SSRF, SMTP, and bilingual template verification...");

  await test("SSRF guard blocks loopback, private RFC1918, metadata, internal, http, and credentials", () => {
    const blocked = [
      "http://hooks.example.com/crm",
      "https://localhost/hook",
      "https://127.0.0.1/hook",
      "https://169.254.169.254/latest/meta-data/",
      "https://10.0.0.5/hook",
      "https://172.16.4.2/hook",
      "https://192.168.1.10/hook",
      "https://100.64.0.1/hook",
      "https://0.0.0.0/hook",
      "https://[::1]/hook",
      "https://[fe80::1]/hook",
      "https://service.internal/hook",
      "https://printer.local/hook",
      "https://user:pass@hooks.example.com/crm",
    ];
    for (const u of blocked) {
      assert.equal(isSafeOutboundHttpsUrl(u), null, `Expected SSRF guard to block: ${u}`);
    }
    const ok = isSafeOutboundHttpsUrl("https://hooks.example.com/neeleh-crm");
    assert.ok(ok && ok.hostname === "hooks.example.com");
  });

  await test("Unconfigured SMTP reports NOT_CONFIGURED cleanly", async () => {
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;
    delete process.env.SMTP_FROM;
    const cfg = validateSmtpConfig();
    assert.equal(cfg.configured, false);
    assert.equal(cfg.mode, "unconfigured");
    assert.ok(cfg.missingVars.includes("SMTP_HOST"));

    const res = await dispatchEmailNotification({
      to: "synthetic@example.com",
      subject: "Test",
      text: "Body",
      studentName: "Test Partner",
      division: "office",
      locale: "en",
    });
    assert.equal(res.status, "NOT_CONFIGURED");
  });

  await test("Invalid recipient returns NO_EMAIL even when SMTP unset", async () => {
    const res = await dispatchEmailNotification({
      to: "not-an-email",
      subject: "Test",
      text: "Body",
      studentName: "Test Partner",
    });
    assert.equal(res.status, "NO_EMAIL");
  });

  await test("All 7 bilingual communication templates render non-empty EN and FA outputs", () => {
    assert.equal(PRODUCTION_COMM_TEMPLATE_KEYS.length, 7);
    const vars = {
      contactName: "Test Partner",
      companyName: "Synthetic Studio",
      referenceCode: "PS-TEST-001",
      proposalNumber: "PRP-TEST-001",
      projectCode: "PRJ-TEST-001",
      deadline: "2027-01-31",
      amountLabel: "3,500 USD",
    };
    for (const key of PRODUCTION_COMM_TEMPLATE_KEYS) {
      for (const locale of ["en", "fa"] as const) {
        const rendered = renderProductionCommTemplate(key, locale, vars);
        assert.ok(rendered.subject.trim().length > 5, `Empty subject for ${key}/${locale}`);
        assert.ok(rendered.body.trim().length > 20, `Empty body for ${key}/${locale}`);
      }
    }
  });

  await test("Loopback Mailpit-compatible SMTP accepts all 14 rendered bilingual emails truthfully", async () => {
    const server = await startMockSmtpServer({ rejectRcpt: false });
    try {
      process.env.SMTP_HOST = "127.0.0.1";
      process.env.SMTP_PORT = String(server.port);
      process.env.SMTP_SECURE = "false";
      process.env.SMTP_FROM = "Neeleh Test <noreply@neeleh.local>";
      delete process.env.SMTP_USER;
      delete process.env.SMTP_PASS;

      const cfg = validateSmtpConfig();
      assert.equal(cfg.configured, true);
      assert.equal(cfg.mode, "loopback-no-auth");

      const vars = {
        contactName: "Synthetic Client",
        companyName: "Synth Arch",
        referenceCode: "PS-SMTP-001",
        proposalNumber: "PRP-SMTP-001",
        projectCode: "PRJ-SMTP-001",
        deadline: "2027-02-15",
        amountLabel: "4,200 USD",
      };
      for (const key of PRODUCTION_COMM_TEMPLATE_KEYS) {
        for (const locale of ["en", "fa"] as const) {
          const tpl = renderProductionCommTemplate(key, locale, vars);
          const res = await dispatchEmailNotification({
            to: "sandbox-client@example.test",
            subject: tpl.subject,
            text: tpl.body,
            studentName: vars.contactName,
            division: "office",
            locale,
          });
          assert.equal(res.status, "SENT", `Expected SENT for ${key}/${locale}, got ${res.status}: ${res.error}`);
          assert.ok(res.messageId, "Expected provider messageId on SENT");
        }
      }
      assert.equal(server.captured.length, 14);
    } finally {
      await server.close();
      restoreEnv();
    }
  });

  await test("Rejected SMTP recipient (550) returns FAILED and never reports SENT", async () => {
    const server = await startMockSmtpServer({ rejectRcpt: true });
    try {
      process.env.SMTP_HOST = "127.0.0.1";
      process.env.SMTP_PORT = String(server.port);
      process.env.SMTP_SECURE = "false";
      process.env.SMTP_FROM = "Neeleh Test <noreply@neeleh.local>";
      delete process.env.SMTP_USER;
      delete process.env.SMTP_PASS;

      const res = await dispatchEmailNotification({
        to: "rejected@example.test",
        subject: "Reject Test",
        text: "Should fail truthfully",
        studentName: "Reject Test",
        division: "office",
        locale: "en",
      });
      assert.equal(res.status, "FAILED");
      assert.equal(server.captured.length, 0);
    } finally {
      await server.close();
      restoreEnv();
    }
  });

  await test("Non-loopback host without auth stays unconfigured unless SMTP_ALLOW_NO_AUTH=true", () => {
    process.env.SMTP_HOST = "smtp.example.com";
    process.env.SMTP_FROM = "noreply@example.com";
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;
    delete process.env.SMTP_ALLOW_NO_AUTH;
    assert.equal(validateSmtpConfig().configured, false);
    restoreEnv();
  });

  console.log(`\nALL ${passed}/${passed} SMTP, template, and SSRF tests PASSED.`);
}

main().catch((err) => {
  restoreEnv();
  console.error("TEST FAILED:", err);
  process.exit(1);
});
