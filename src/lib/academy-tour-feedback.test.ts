import { describe, expect, it } from "bun:test";
import {
  ACADEMY_TEST_CHECKLIST_ITEMS,
  ACADEMY_TOUR_STEPS,
  aggregateAcademyFeedback,
  validateAndNormalizeFeedbackPayload,
} from "./academy-tour-feedback";

describe("academy-tour-feedback domain logic", () => {
  it("defines complete ordered tour steps covering registration paths and survey", () => {
    expect(ACADEMY_TOUR_STEPS.length).toBeGreaterThanOrEqual(7);
    const routes = ACADEMY_TOUR_STEPS.map((s) => s.route);
    expect(routes).toContain("/");
    expect(routes).toContain("/courses");
    expect(routes.some((r) => r.startsWith("/register/"))).toBe(true);
    expect(routes).toContain("/paths");
    expect(routes).toContain("/contact");
  });

  it("rejects invalid ratings or empty submissions", () => {
    const badRatings = validateAndNormalizeFeedbackPayload({
      easeRating: 6,
      registrationClarity: 4,
      scheduleSelectionClarity: 4,
      completedChecklist: ["browse_home_overview"],
    });
    expect(badRatings.ok).toBe(false);

    const emptyObs = validateAndNormalizeFeedbackPayload({
      easeRating: 5,
      registrationClarity: 5,
      scheduleSelectionClarity: 5,
      completedChecklist: [],
      frictionPoints: [],
      suggestions: "   ",
    });
    expect(emptyObs.ok).toBe(false);
  });

  it("filters unknown checklist/friction IDs and normalizes valid payload", () => {
    const valid = validateAndNormalizeFeedbackPayload({
      testerName: "  سارا رضایی  ",
      testerRole: "ARCHITECTURE_STUDENT",
      contactInfo: "@sara_arch",
      completedChecklist: [
        "browse_home_overview",
        "browse_home_overview",
        "injected_invalid_id",
        "test_registration_schedule",
      ],
      easeRating: 4,
      registrationClarity: 3,
      scheduleSelectionClarity: 2,
      tourHelpful: 5,
      preferredPath: "CALENDAR",
      frictionPoints: ["schedule_picker_unclear", "bogus_tag"],
      mostConfusingStep: "تغییر اسلات",
      suggestions: "متن راهنمای ساعت استودیو بزرگ‌تر باشد",
      testedDevice: "mobile",
      lang: "fa",
      pagePath: "/tour",
    });

    expect(valid.ok).toBe(true);
    if (!valid.ok) return;

    expect(valid.data.testerName).toBe("سارا رضایی");
    expect(valid.data.completedChecklist).toEqual([
      "browse_home_overview",
      "test_registration_schedule",
    ]);
    expect(valid.data.checklistCompleted).toBe(2);
    expect(valid.data.checklistTotal).toBe(ACADEMY_TEST_CHECKLIST_ITEMS.length);
    expect(valid.data.frictionPoints).toEqual(["schedule_picker_unclear"]);
    expect(valid.data.testedDevice).toBe("mobile");
    expect(valid.data.preferredPath).toBe("CALENDAR");
  });

  it("aggregates completion rates, average scores, and top bottlenecks accurately", () => {
    const summary = aggregateAcademyFeedback([
      {
        id: "1",
        testerName: null,
        testerRole: "VISITOR",
        contactInfo: null,
        completedChecklistJson: JSON.stringify([
          "browse_home_overview",
          "filter_course_catalog",
          "test_registration_schedule",
          "check_registration_fields",
        ]),
        checklistTotal: 8,
        checklistCompleted: 4,
        easeRating: 4,
        registrationClarity: 4,
        scheduleSelectionClarity: 2,
        tourHelpful: 5,
        preferredPath: "COURSE_CATALOG",
        frictionPointsJson: JSON.stringify(["schedule_picker_unclear"]),
        mostConfusingStep: null,
        suggestions: "Better slot labels",
        testedDevice: "mobile",
        lang: "fa",
        status: "NEW",
        adminNote: null,
        createdAt: new Date(),
      },
      {
        id: "2",
        testerName: "Ali",
        testerRole: "JUNIOR_ARCHITECT",
        contactInfo: null,
        completedChecklistJson: JSON.stringify([
          "browse_home_overview",
          "filter_course_catalog",
        ]),
        checklistTotal: 8,
        checklistCompleted: 2,
        easeRating: 5,
        registrationClarity: 3,
        scheduleSelectionClarity: 4,
        tourHelpful: null,
        preferredPath: "CALENDAR",
        frictionPointsJson: JSON.stringify(["schedule_picker_unclear", "social_handle_friction"]),
        mostConfusingStep: null,
        suggestions: "",
        testedDevice: "desktop",
        lang: "en",
        status: "RESOLVED",
        adminNote: "Fixed",
        createdAt: new Date(),
      },
    ]);

    expect(summary.totalCount).toBe(2);
    expect(summary.newCount).toBe(1);
    expect(summary.resolvedCount).toBe(1);
    expect(summary.avgChecklistPercent).toBe(38); // (50 + 25)/2 = 37.5 -> 38
    expect(summary.avgEaseRating).toBe(4.5);
    expect(summary.avgRegistrationClarity).toBe(3.5);
    expect(summary.avgScheduleClarity).toBe(3);
    expect(summary.avgTourHelpful).toBe(5);
    expect(summary.frictionStats[0]?.id).toBe("schedule_picker_unclear");
    expect(summary.frictionStats[0]?.count).toBe(2);
    expect(summary.frictionStats[0]?.percent).toBe(100);
  });
});
