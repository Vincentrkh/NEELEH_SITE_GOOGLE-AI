import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  normalizeOfficeDiscipline,
  normalizeOfficeStatus,
  slugifyProjectTitle,
  splitDeliverables,
} from "./office-portfolio";

describe("office portfolio helpers", () => {
  it("normalizes discipline and status safely with defaults", () => {
    assert.equal(normalizeOfficeDiscipline("PARAMETRIC"), "PARAMETRIC");
    assert.equal(normalizeOfficeDiscipline("AI_WORKFLOW"), "AI_WORKFLOW");
    assert.equal(normalizeOfficeDiscipline("UNKNOWN"), "BIM");

    assert.equal(normalizeOfficeStatus("IN_PROGRESS"), "IN_PROGRESS");
    assert.equal(normalizeOfficeStatus("CONCEPT"), "CONCEPT");
    assert.equal(normalizeOfficeStatus("INVALID"), "COMPLETED");
  });

  it("slugifies ASCII project titles cleanly and falls back for Persian-only text", () => {
    assert.equal(
      slugifyProjectTitle("Zaferanieh Mixed-Use Tower · BIM"),
      "zaferanieh-mixed-use-tower-bim",
    );
    const faOnly = slugifyProjectTitle("برج زعفرانیه");
    assert.ok(faOnly.startsWith("project-"));
  });

  it("splits newline or pipe-delimited deliverables cleanly", () => {
    assert.deepEqual(splitDeliverables("Line A\n\nLine B | Line C"), [
      "Line A",
      "Line B",
      "Line C",
    ]);
    assert.deepEqual(splitDeliverables(null), []);
  });
});
