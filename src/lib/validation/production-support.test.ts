import assert from "node:assert/strict";
import test from "node:test";
import {
  adminProposalCreateSchema,
  adminRequestUpdateSchema,
  buildProductionIntakeSchema,
} from "./production-support";

const validIntake = {
  contactName: "Test Architect",
  companyName: "Example Synthetic Studio",
  businessEmail: "intake@example.test",
  companyCountry: "Germany",
  projectCountry: "Germany",
  requestedService: "BIM_CAD_DOCS" as const,
  softwareAndVersion: "Revit 2024",
  projectStatus: "DELAYED" as const,
  expectedDeadline: "2027-02-15",
  estimatedWorkScope: "12 architectural sheet sets and floor plan updates",
  projectDescription:
    "Synthetic test brief describing delayed documentation cleanup and Revit sheet coordination requirements.",
  preferredContactMethod: "EMAIL" as const,
  consentProcessing: true as const,
  authorizedToShare: true as const,
  websiteTrap: "",
};

test("intake schema accepts valid synthetic B2B submission", () => {
  const res = buildProductionIntakeSchema("en").safeParse(validIntake);
  assert.equal(res.success, true);
});

test("intake schema rejects missing consents or short description", () => {
  const schema = buildProductionIntakeSchema("en");
  assert.equal(
    schema.safeParse({ ...validIntake, consentProcessing: false }).success,
    false,
  );
  assert.equal(
    schema.safeParse({ ...validIntake, authorizedToShare: false }).success,
    false,
  );
  assert.equal(
    schema.safeParse({ ...validIntake, projectDescription: "Too short" }).success,
    false,
  );
  assert.equal(
    schema.safeParse({ ...validIntake, businessEmail: "not-an-email" }).success,
    false,
  );
});

test("intake schema accepts valid optional fields and rejects unsafe URL schemes", () => {
  const schema = buildProductionIntakeSchema("en");
  assert.equal(
    schema.safeParse({
      ...validIntake,
      companyWebsite: "https://example.test/studio",
      budgetRange: "1500_5000",
      preferredTimezone: "UTC+01:00 (CET — Berlin / Paris / Amsterdam / Madrid)",
    }).success,
    true,
  );
  assert.equal(
    schema.safeParse({
      ...validIntake,
      companyWebsite: "javascript:alert(1)",
    }).success,
    false,
  );
  assert.equal(
    schema.safeParse({
      ...validIntake,
      companyWebsite: "data:text/html,<script>alert(1)</script>",
    }).success,
    false,
  );
  assert.equal(
    schema.safeParse({
      ...validIntake,
      budgetRange: "INVALID_RANGE",
    }).success,
    false,
  );
});

test("proposal schema validates numeric bounds and currencies", () => {
  assert.equal(
    adminProposalCreateSchema.safeParse({
      estimatedHours: 40,
      proposedPrice: 2400,
      currency: "USD",
      scope: "Phase-2 sheet cleanup and Revit annotation QA.",
      deliverables: "Coordinated PDF + RVT sheet set",
      deadline: "2027-03-01",
      status: "DRAFT",
    }).success,
    true,
  );
  assert.equal(
    adminProposalCreateSchema.safeParse({
      estimatedHours: -5,
      proposedPrice: 2400,
      currency: "USD",
      scope: "Invalid hours",
      deliverables: "PDF",
      status: "DRAFT",
    }).success,
    false,
  );
});

test("admin request update schema rejects unknown workflow status", () => {
  assert.equal(
    adminRequestUpdateSchema.safeParse({ workflowStatus: "INVALID_STATE" }).success,
    false,
  );
  assert.equal(
    adminRequestUpdateSchema.safeParse({ workflowStatus: "COMPLIANCE_REVIEW" }).success,
    true,
  );
});
