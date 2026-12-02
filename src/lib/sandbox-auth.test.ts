import { describe, expect, it } from "bun:test";
import type { NextRequest } from "next/server";
import {
  buildCrossAccountForbiddenPayload,
  extractSandboxBearerToken,
  hashSandboxToken,
  isOwnSandboxAccount,
  SANDBOX_ROLE,
  SANDBOX_STUDENT_PERMISSIONS,
  toSafeSandboxAccount,
} from "./sandbox-auth";
import {
  readSandboxAssetBuffer,
  resolveSafeSandboxAssetPath,
} from "./sandbox-content";
import { summarizeSandboxProgress } from "./sandbox-service";

function mockRequest(headers: Record<string, string>) {
  return {
    headers: new Headers(headers),
  } as unknown as NextRequest;
}

describe("Sandbox isolation & security helpers", () => {
  it("hashes bearer tokens with SHA-256 and never stores raw token", () => {
    const raw = "sbx_testTokenValue1234567890abcdef";
    const digest = hashSandboxToken(raw);
    expect(digest).not.toBe(raw);
    expect(digest).toMatch(/^[a-f0-9]{64}$/);
    expect(hashSandboxToken(raw)).toBe(digest);
  });

  it("only accepts sbx_-prefixed tokens of valid length", () => {
    expect(
      extractSandboxBearerToken(
        mockRequest({ authorization: "Bearer sbx_validTokenPayload123456789" }),
      ),
    ).toBe("sbx_validTokenPayload123456789");

    // Rejects non-sbx tokens (e.g., JWTs or admin cookies)
    expect(
      extractSandboxBearerToken(
        mockRequest({ authorization: "Bearer eyJhbGciOiJIUzI1NiJ9.payload.sig" }),
      ),
    ).toBeNull();

    // Rejects short/malformed tokens
    expect(
      extractSandboxBearerToken(mockRequest({ authorization: "Bearer sbx_short" })),
    ).toBeNull();
  });

  it("projects safe sandbox account with strictly limited student scope", () => {
    const safe = toSafeSandboxAccount({
      id: "acc_1",
      phone: "09120001122",
      name: "دانشجوی آزمایشی",
      nameEn: "Test Student",
      email: "sandbox@neeleh.academy",
      field: "معماری",
      education: null,
      bio: null,
      telegram: "@sandbox",
      whatsapp: null,
      eitaa: null,
      bale: null,
      instagram: null,
      linkedin: null,
      isDemo: true,
      createdAt: new Date("2026-12-01T00:00:00Z"),
    });

    expect(safe.role).toBe(SANDBOX_ROLE);
    expect(safe.isAdmin).toBe(false);
    expect(safe.environment).toBe("SANDBOX");
    expect(safe.permissions).toEqual(SANDBOX_STUDENT_PERMISSIONS);
    expect(safe.permissions).toContain("sandbox:content.read");
    expect(safe.permissions.some((p) => p.includes("admin"))).toBe(false);
    expect((safe as Record<string, unknown>).password).toBeUndefined();
  });

  it("enforces two-student ownership checks cleanly", () => {
    expect(isOwnSandboxAccount("student_A", undefined)).toBe(true);
    expect(isOwnSandboxAccount("student_A", "")).toBe(true);
    expect(isOwnSandboxAccount("student_A", "student_A")).toBe(true);
    expect(isOwnSandboxAccount("student_A", "student_B")).toBe(false);

    const payload = buildCrossAccountForbiddenPayload("پروفایل", "profile");
    expect(payload.ok).toBe(false);
    expect(payload.code).toBe("CROSS_ACCOUNT_FORBIDDEN");
  });

  it("resolves and reads confined real PDF & MP4 sample assets outside public directory", async () => {
    const pdfPath = resolveSafeSandboxAssetPath("pdf");
    const videoPath = resolveSafeSandboxAssetPath("video");

    expect(pdfPath.filePath).toContain("sandbox-media");
    expect(pdfPath.filePath).not.toContain(`${process.cwd()}/public`);
    expect(videoPath.filePath).toContain("sandbox-media");

    const pdf = await readSandboxAssetBuffer("pdf");
    expect(pdf.mimeType).toBe("application/pdf");
    expect(pdf.buffer.subarray(0, 8).toString("utf8")).toContain("%PDF-1.4");

    const video = await readSandboxAssetBuffer("video");
    expect(video.mimeType).toBe("video/mp4");
    expect(video.buffer.subarray(4, 8).toString("ascii")).toBe("ftyp");
  });

  it("computes course progress percentage and 70% exam eligibility", () => {
    const half = summarizeSandboxProgress([
      {
        moduleKey: "m1",
        moduleTitle: "M1",
        order: 0,
        completed: true,
        completedAt: new Date(),
      },
      {
        moduleKey: "m2",
        moduleTitle: "M2",
        order: 1,
        completed: false,
        completedAt: null,
      },
    ]);
    expect(half.progressPercent).toBe(50);
    expect(half.examEligible).toBe(false);

    const eligible = summarizeSandboxProgress([
      {
        moduleKey: "m1",
        moduleTitle: "M1",
        order: 0,
        completed: true,
        completedAt: new Date(),
      },
      {
        moduleKey: "m2",
        moduleTitle: "M2",
        order: 1,
        completed: true,
        completedAt: new Date(),
      },
      {
        moduleKey: "m3",
        moduleTitle: "M3",
        order: 2,
        completed: true,
        completedAt: new Date(),
      },
      {
        moduleKey: "m4",
        moduleTitle: "M4",
        order: 3,
        completed: false,
        completedAt: null,
      },
    ]);
    expect(eligible.progressPercent).toBe(75);
    expect(eligible.examEligible).toBe(true);
  });
});
