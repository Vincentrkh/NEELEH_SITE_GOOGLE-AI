import assert from "node:assert/strict";
import test from "node:test";
import {
  PRODUCTION_WORKFLOW_STATUSES,
  canTransitionProductionStatus,
  generateProductionCode,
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
