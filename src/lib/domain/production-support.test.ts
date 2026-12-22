import assert from "node:assert/strict";
import test from "node:test";
import {
  PRODUCTION_ACTIVITY_KINDS,
  PRODUCTION_WORKFLOW_STATUSES,
  canTransitionProductionStatus,
  canTransitionProposalStatus,
  extractCompanyDomain,
  generateProductionCode,
  isPublicEmailDomain,
  normalizeBusinessEmail,
  normalizeCompanyName,
  parseServiceCategoryQuery,
} from "./production-support.ts";

test("production workflow contains all 11 required statuses", () => {
  assert.deepEqual(PRODUCTION_WORKFLOW_STATUSES, [
    "NEW",
    "AWAITING_INFORMATION",
    "TECHNICAL_REVIEW",
    "COMPLIANCE_REVIEW",
    "PROPOSAL_SENT",
    "APPROVED",
    "IN_PRODUCTION",
    "QUALITY_CONTROL",
    "DELIVERED",
    "CLOSED",
    "DECLINED",
  ]);
});

test("canTransitionProductionStatus allows valid forward and review transitions", () => {
  assert.equal(canTransitionProductionStatus("NEW", "NEW").ok, true);
  assert.equal(canTransitionProductionStatus("NEW", "TECHNICAL_REVIEW").ok, true);
  assert.equal(canTransitionProductionStatus("TECHNICAL_REVIEW", "COMPLIANCE_REVIEW").ok, true);
  assert.equal(canTransitionProductionStatus("COMPLIANCE_REVIEW", "PROPOSAL_SENT").ok, true);
  assert.equal(canTransitionProductionStatus("PROPOSAL_SENT", "APPROVED").ok, true);
  assert.equal(canTransitionProductionStatus("APPROVED", "IN_PRODUCTION").ok, true);
  assert.equal(canTransitionProductionStatus("IN_PRODUCTION", "QUALITY_CONTROL").ok, true);
  assert.equal(canTransitionProductionStatus("QUALITY_CONTROL", "DELIVERED").ok, true);
  assert.equal(canTransitionProductionStatus("DELIVERED", "CLOSED").ok, true);
});

test("canTransitionProductionStatus blocks invalid jumps", () => {
  assert.equal(canTransitionProductionStatus("NEW", "DELIVERED").ok, false);
  assert.equal(canTransitionProductionStatus("NEW", "IN_PRODUCTION").ok, false);
  assert.equal(canTransitionProductionStatus("DECLINED", "DELIVERED").ok, false);
  assert.equal(canTransitionProductionStatus("UNKNOWN", "NEW").ok, false);
});

test("canTransitionProposalStatus enforces proposal lifecycle rules", () => {
  assert.equal(canTransitionProposalStatus("DRAFT", "INTERNAL_REVIEW").ok, true);
  assert.equal(canTransitionProposalStatus("DRAFT", "SENT").ok, true);
  assert.equal(canTransitionProposalStatus("SENT", "ACCEPTED").ok, true);
  assert.equal(canTransitionProposalStatus("SENT", "REJECTED").ok, true);
  assert.equal(canTransitionProposalStatus("DRAFT", "ACCEPTED").ok, false);
  assert.equal(canTransitionProposalStatus("REJECTED", "ACCEPTED").ok, false);
  assert.equal(canTransitionProposalStatus("ACCEPTED", "DRAFT").ok, false);
  assert.equal(canTransitionProposalStatus("EXPIRED", "SENT").ok, false);
  assert.equal(canTransitionProposalStatus("DRAFT", "UNKNOWN").ok, false);
});

test("normalization and corporate domain extraction avoid false merges on public providers", () => {
  assert.equal(normalizeBusinessEmail("  Alice@Nordic.Example.TEST "), "alice@nordic.example.test");
  assert.equal(normalizeCompanyName("  Nordic,  Frame & Co. "), "nordic frame co");
  assert.equal(isPublicEmailDomain("gmail.com"), true);
  assert.equal(isPublicEmailDomain("nordic.example.test"), false);
  assert.equal(extractCompanyDomain("lead@nordic.example.test"), "nordic.example.test");
  assert.equal(extractCompanyDomain("lead@gmail.com"), null);
  assert.equal(
    extractCompanyDomain("lead@gmail.com", "https://www.atlas-arch.example.test/about"),
    "atlas-arch.example.test",
  );
  assert.equal(
    extractCompanyDomain("lead@gmail.com", "https://www.linkedin.com/company/atlas"),
    null,
  );
});

test("activity kinds include PROPOSAL_ARCHIVED for soft archival history", () => {
  assert.equal(PRODUCTION_ACTIVITY_KINDS.includes("PROPOSAL_ARCHIVED"), true);
});

test("generateProductionCode returns formatted code", () => {
  assert.match(generateProductionCode("PS"), /^PS-\d{4}-[2-9A-HJ-NP-Z]{6}$/);
  assert.match(generateProductionCode("PROP"), /^PROP-\d{4}-[2-9A-HJ-NP-Z]{6}$/);
});

test("parseServiceCategoryQuery handles aliases cleanly", () => {
  assert.equal(parseServiceCategoryQuery("recovery"), "PROJECT_RECOVERY");
  assert.equal(parseServiceCategoryQuery("bim-cad"), "BIM_CAD_DOCS");
  assert.equal(parseServiceCategoryQuery("overflow"), "PRODUCTION_OVERFLOW");
  assert.equal(parseServiceCategoryQuery("monthly"), "MONTHLY_SUPPORT");
  assert.equal(parseServiceCategoryQuery("invalid"), "");
});
