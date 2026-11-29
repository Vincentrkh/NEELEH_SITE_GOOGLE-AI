import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getLeadDivisionTag,
  getSectionBrandName,
  getSectionLocations,
  localizeSectionAddress,
  parseLeadDivision,
  parseSkin,
} from "./skin-shared";

describe("section identity helpers", () => {
  it("parses skin safely with academy default", () => {
    assert.equal(parseSkin("tresmares"), "tresmares");
    assert.equal(parseSkin("neeleh"), "neeleh");
    assert.equal(parseSkin(undefined), "neeleh");
    assert.equal(parseSkin("unknown"), "neeleh");
  });

  it("maps each theme to strictly isolated header and footer menu locations", () => {
    assert.deepEqual(getSectionLocations("tresmares"), {
      division: "office",
      header: "office_header",
      footer: "office_footer",
    });
    assert.deepEqual(getSectionLocations("neeleh"), {
      division: "academy",
      header: "header",
      footer: "footer",
    });
  });

  it("returns section-specific brand names in both Persian and English", () => {
    assert.equal(getSectionBrandName("tresmares", "fa", true), "دفتر نیله");
    assert.equal(getSectionBrandName("tresmares", "en", true), "Neeleh Office");
    assert.equal(getSectionBrandName("neeleh", "fa", true), "آکادمی نیله");
    assert.equal(getSectionBrandName("neeleh", "en", true), "Neeleh Academy");
  });

  it("replaces default academy venue copy in office mode while keeping custom addresses", () => {
    const defaultEn = "Damghan — in-person venue for Neeleh Academy classes (plus live online)";
    assert.equal(
      localizeSectionAddress(defaultEn, "tresmares", "en"),
      "Damghan — Neeleh Office Main Studio (plus nationwide collaboration)",
    );
    assert.equal(localizeSectionAddress(defaultEn, "neeleh", "en"), defaultEn);
    assert.equal(
      localizeSectionAddress("Damghan — Custom Studio St. 12", "tresmares", "en"),
      "Damghan — Custom Studio St. 12",
    );
  });

  it("tags and parses office vs academy lead inquiries accurately", () => {
    assert.equal(getLeadDivisionTag("office"), "[بخش: دفتر نیله]");
    assert.equal(getLeadDivisionTag("academy"), "[بخش: آکادمی نیله]");
    assert.equal(parseLeadDivision("[بخش: دفتر نیله] | کد پیگیری: PRJ-PHAS-1234"), "office");
    assert.equal(parseLeadDivision("کد پیگیری: PRJ-OFFC-4821"), "office");
    assert.equal(parseLeadDivision("[بخش: آکادمی نیله] | کد پیگیری: REQ-BIM-9910"), "academy");
    assert.equal(parseLeadDivision("Legacy lead without tag"), "academy");
  });
});
