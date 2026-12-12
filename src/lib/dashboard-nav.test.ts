import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  adminDivisionToSkin,
  parseAdminDivision,
  skinToAdminDivision,
} from "./admin-division-shared";
import {
  filterDashboardNavByRolesAndDivision,
  getNavGroupMetaForDivision,
  getRouteDivisionOwner,
  isRouteAllowedInDivision,
} from "./dashboard-nav";

describe("admin division separation", () => {
  it("parses division cookie safely with academy fallback", () => {
    assert.equal(parseAdminDivision("office"), "office");
    assert.equal(parseAdminDivision("academy"), "academy");
    assert.equal(parseAdminDivision(undefined), "academy");
    assert.equal(parseAdminDivision("random"), "academy");
  });

  it("maps divisions to matching public site skin cleanly", () => {
    assert.equal(adminDivisionToSkin("academy"), "neeleh");
    assert.equal(adminDivisionToSkin("office"), "tresmares");
    assert.equal(skinToAdminDivision("neeleh"), "academy");
    assert.equal(skinToAdminDivision("tresmares"), "office");
  });

  it("separates exclusive Academy vs Office navigation items for admins", () => {
    const academyItems = filterDashboardNavByRolesAndDivision(["ADMIN"], "academy");
    const officeItems = filterDashboardNavByRolesAndDivision(["ADMIN"], "office");

    const academyHrefs = academyItems.map((i) => i.href);
    const officeHrefs = officeItems.map((i) => i.href);

    // Academy exclusive modules
    assert.ok(academyHrefs.includes("/dashboard/courses"));
    assert.ok(academyHrefs.includes("/dashboard/registrations"));
    assert.ok(academyHrefs.includes("/dashboard/exams"));
    assert.ok(!academyHrefs.includes("/dashboard/quick-bank"));
    assert.ok(!academyHrefs.includes("/dashboard/portfolio"));

    // Office exclusive modules
    assert.ok(officeHrefs.includes("/dashboard/portfolio"));
    assert.ok(officeHrefs.includes("/dashboard/quick-bank"));
    assert.ok(!officeHrefs.includes("/dashboard/courses"));
    assert.ok(!officeHrefs.includes("/dashboard/registrations"));
    assert.ok(!officeHrefs.includes("/dashboard/exams"));

    // Shared modules appear with division-adapted titles
    const academyLeads = academyItems.find((i) => i.href === "/dashboard/leads");
    const officeLeads = officeItems.find((i) => i.href === "/dashboard/leads");
    assert.equal(academyLeads?.labelEn, "Academy Leads");
    assert.equal(officeLeads?.labelEn, "Office Leads");
  });

  it("respects EDITOR role restrictions inside each division", () => {
    const officeEditor = filterDashboardNavByRolesAndDivision(["EDITOR"], "office");
    const hrefs = officeEditor.map((i) => i.href);
    assert.ok(hrefs.includes("/dashboard/leads"));
    assert.ok(hrefs.includes("/dashboard/portfolio"));
    assert.ok(hrefs.includes("/dashboard/quick-bank"));
    assert.ok(!hrefs.includes("/dashboard/users"));
    assert.ok(!hrefs.includes("/dashboard/settings"));
    assert.ok(!hrefs.includes("/dashboard/courses"));
  });

  it("detects route division ownership and cross-division access accurately", () => {
    assert.equal(getRouteDivisionOwner("/dashboard/courses"), "academy");
    assert.equal(getRouteDivisionOwner("/dashboard/registrations/123"), "academy");
    assert.equal(getRouteDivisionOwner("/dashboard/exams"), "academy");
    assert.equal(getRouteDivisionOwner("/dashboard/portfolio"), "office");
    assert.equal(getRouteDivisionOwner("/dashboard/quick-bank"), "office");
    assert.equal(getRouteDivisionOwner("/dashboard/leads"), "shared");
    assert.equal(getRouteDivisionOwner("/dashboard/menus"), "shared");

    assert.equal(isRouteAllowedInDivision("/dashboard/courses", "academy"), true);
    assert.equal(isRouteAllowedInDivision("/dashboard/courses", "office"), false);
    assert.equal(isRouteAllowedInDivision("/dashboard/portfolio", "office"), true);
    assert.equal(isRouteAllowedInDivision("/dashboard/portfolio", "academy"), false);
    assert.equal(isRouteAllowedInDivision("/dashboard/quick-bank", "office"), true);
    assert.equal(isRouteAllowedInDivision("/dashboard/quick-bank", "academy"), false);
    assert.equal(isRouteAllowedInDivision("/dashboard/leads", "office"), true);
    assert.equal(isRouteAllowedInDivision("/dashboard/leads", "academy"), true);
  });

  it("returns localized group titles for office vs academy operations", () => {
    assert.equal(getNavGroupMetaForDivision("main", "office").en, "Office Ops");
    assert.equal(getNavGroupMetaForDivision("content", "office").en, "Office Content");
    assert.equal(getNavGroupMetaForDivision("main", "academy").en, "Operations");
  });
});
