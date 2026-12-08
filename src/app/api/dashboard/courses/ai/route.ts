import { NextRequest, NextResponse } from "next/server";
import { Type, type Schema } from "@google/genai";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { apiMsg } from "@/lib/i18n";
import { slugify } from "@/lib/format";
import { executeSectionAI } from "@/lib/ai/connections";
import { syncCourseStatsAndStatus } from "@/lib/course-sync";
import {
  COURSE_SVG_LIBRARY,
  extractJsonObject,
  sanitizeAiCourseDraft,
  type SanitizedAiCourseDraft,
} from "@/lib/domain/ai-course-schema";

const AI_COURSE_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    titleEn: { type: Type.STRING },
    tier: { type: Type.STRING, enum: ["BEGINNER", "INTERMEDIATE", "PRO"] },
    category: { type: Type.STRING },
    categoryEn: { type: Type.STRING },
    description: { type: Type.STRING },
    descriptionEn: { type: Type.STRING },
    about: { type: Type.STRING },
    aboutEn: { type: Type.STRING },
    tags: { type: Type.ARRAY, items: { type: Type.STRING } },
    tagsEn: { type: Type.ARRAY, items: { type: Type.STRING } },
    outputs: { type: Type.ARRAY, items: { type: Type.STRING } },
    outputsEn: { type: Type.ARRAY, items: { type: Type.STRING } },
    prereqs: { type: Type.STRING },
    prereqsEn: { type: Type.STRING },
    tools: { type: Type.STRING },
    durationHrs: { type: Type.INTEGER },
    sessionDurationHrs: { type: Type.NUMBER },
    sessionsPerWeek: { type: Type.INTEGER },
    price: { type: Type.INTEGER },
    capacity: { type: Type.INTEGER },
    bannerUrl: { type: Type.STRING },
    sections: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          items: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["title", "items"],
      },
    },
  },
  required: [
    "title",
    "titleEn",
    "tier",
    "category",
    "categoryEn",
    "description",
    "descriptionEn",
    "about",
    "aboutEn",
    "tags",
    "tagsEn",
    "outputs",
    "outputsEn",
    "prereqs",
    "prereqsEn",
    "tools",
    "durationHrs",
    "sessionDurationHrs",
    "sessionsPerWeek",
    "price",
    "capacity",
    "bannerUrl",
    "sections",
  ],
};

type AiCourseRequest = {
  mode?: "generate" | "edit";
  prompt?: string;
  courseId?: string;
  currentDraft?: Partial<SanitizedAiCourseDraft>;
  autoSave?: boolean;
  lang?: "fa" | "en";
};

export async function POST(req: NextRequest) {
  let body: AiCourseRequest;
  try {
    body = (await req.json()) as AiCourseRequest;
  } catch {
    return NextResponse.json(
      { error: await apiMsg("درخواست نامعتبر است", "Invalid request body") },
      { status: 400 },
    );
  }

  const mode = body.mode === "edit" ? "edit" : "generate";
  const lang = body.lang === "en" ? "en" : "fa";
  const isEditingExisting = Boolean(body.courseId) || mode === "edit";
  const neededPermission = isEditingExisting ? "course.update" : "course.create";

  const user = await requirePermission(neededPermission);
  if (!user) {
    return NextResponse.json(
      { error: await apiMsg("دسترسی مجاز نیست", "Not authorized") },
      { status: 403 },
    );
  }

  const instruction = (body.prompt ?? "").trim();
  if (instruction.length < 4) {
    return NextResponse.json(
      {
        error: await apiMsg(
          "لطفاً موضوع دوره یا دستور ویرایش را کامل‌تر بنویسید.",
          "Please provide a clearer course topic or editing instruction.",
        ),
      },
      { status: 400 },
    );
  }

  let dbBaseline: Partial<SanitizedAiCourseDraft> | undefined;
  if (body.courseId) {
    const existing = await db.course.findUnique({
      where: { id: body.courseId },
      include: { sections: { orderBy: { order: "asc" } } },
    });
    if (!existing) {
      return NextResponse.json(
        { error: await apiMsg("دوره یافت نشد", "Course not found") },
        { status: 404 },
      );
    }
    dbBaseline = {
      title: existing.title,
      titleEn: existing.titleEn ?? "",
      tier: existing.tier as SanitizedAiCourseDraft["tier"],
      category: existing.category,
      categoryEn: existing.categoryEn ?? "",
      description: existing.description,
      descriptionEn: existing.descriptionEn,
      about: existing.about,
      aboutEn: existing.aboutEn,
      tags: existing.tags ? existing.tags.split(",").filter(Boolean) : [],
      tagsEn: existing.tagsEn ? existing.tagsEn.split(",").filter(Boolean) : [],
      outputs: existing.outputs ? existing.outputs.split("\n").filter(Boolean) : [],
      outputsEn: existing.outputsEn ? existing.outputsEn.split("\n").filter(Boolean) : [],
      prereqs: existing.prereqs,
      prereqsEn: existing.prereqsEn,
      tools: existing.tools ?? "",
      durationHrs: existing.durationHrs,
      sessionDurationHrs: existing.sessionDurationHrs,
      sessionsPerWeek: existing.sessionsPerWeek,
      price: existing.price,
      capacity: existing.capacity,
      bannerUrl: existing.bannerUrl ?? "",
      sections: existing.sections.map((s) => ({
        title: s.title,
        items: s.items ? s.items.split("\n").filter(Boolean) : [],
      })),
    };
  }

  const baseline = body.currentDraft
    ? {
        ...dbBaseline,
        ...body.currentDraft,
      }
    : dbBaseline;

  const coverChoices = COURSE_SVG_LIBRARY.join(", ");
  const fullPrompt =
    mode === "edit" && baseline
      ? `Edit and improve this existing architecture course according to the administrator's instruction.
Administrator Instruction:
"${instruction.slice(0, 1200)}"

Current Course JSON:
${JSON.stringify(baseline).slice(0, 3000)}

Rules:
- Keep accurate fields intact unless the instruction asks to improve, expand, rewrite, or translate them.
- Populate BOTH Persian (title, category, description, about, tags, outputs, prereqs) and English (*En) fields naturally and technically.
- Keep realistic capacity for a single-instructor / single-classroom studio (strictly 5 to 6 seats), durationHrs (12–160), sessionDurationHrs (2 or 2.5 or 3, fitting Sat–Wed 08:30–13:30), sessionsPerWeek (1–3), and price in Iranian Toman (e.g., 3500000 to 15000000, or 0 for free/corporate).
- Choose bannerUrl strictly from: ${coverChoices} (or keep the existing bannerUrl if valid).
- Provide 3 to 6 structured chapters in sections, each with 3 to 6 concrete lessons in items.
- Return STRICT JSON matching the schema.`
      : `Create a complete, practical architecture / BIM / engineering course based on this request.
Administrator Request:
"${instruction.slice(0, 1200)}"

Rules:
- Populate BOTH Persian (title, category, description, about, tags, outputs, prereqs) and English (*En) fields with high-precision architectural terminology.
- Choose tier from BEGINNER, INTERMEDIATE, PRO.
- Choose bannerUrl strictly from: ${coverChoices} matching the primary software/topic.
- Set realistic Iranian Toman pricing (e.g., 4500000..14500000, or 0 if specified free/custom), capacity strictly 5 or 6 (small boutique cohort: single instructor & single classroom), durationHrs (16..96), sessionDurationHrs (2, 2.5, or 3 fitting Sat–Wed 08:30–13:30), sessionsPerWeek (2).
- Provide 4 to 6 structured chapters in sections, each with 3 to 6 concrete project-based items.
- Return STRICT JSON matching the schema.`;

  const aiRes = await executeSectionAI({
    sectionKey: "course_designer",
    prompt: fullPrompt,
    lang,
    actorId: user.id,
    responseMimeType: "application/json",
    responseSchema: AI_COURSE_RESPONSE_SCHEMA,
  });

  if (!aiRes.ok) {
    return NextResponse.json({ error: aiRes.error }, { status: aiRes.status });
  }

  const parsed = extractJsonObject(aiRes.text);
  if (!parsed) {
    return NextResponse.json(
      {
        error: await apiMsg(
          "پاسخ هوش مصنوعی در قالب JSON معتبر دوره نبود.",
          "AI response could not be parsed as structured course JSON.",
        ),
      },
      { status: 502 },
    );
  }

  const draft = sanitizeAiCourseDraft(parsed, baseline);

  if (body.autoSave) {
    if (body.courseId) {
      const existingCourse = await db.course.findUnique({ where: { id: body.courseId } });
      if (!existingCourse) {
        return NextResponse.json(
          { error: await apiMsg("دوره یافت نشد", "Course not found") },
          { status: 404 },
        );
      }
      await db.courseSection.deleteMany({ where: { courseId: existingCourse.id } });
      if (draft.sections.length > 0) {
        await db.courseSection.createMany({
          data: draft.sections.map((s, idx) => ({
            courseId: existingCourse.id,
            title: s.title,
            items: s.items.join("\n"),
            order: idx,
          })),
        });
      }

      const updated = await db.course.update({
        where: { id: existingCourse.id },
        data: {
          title: draft.title,
          titleEn: draft.titleEn || null,
          tier: draft.tier,
          category: draft.category,
          categoryEn: draft.categoryEn || null,
          description: draft.description,
          descriptionEn: draft.descriptionEn,
          about: draft.about,
          aboutEn: draft.aboutEn,
          tags: draft.tags.join(","),
          tagsEn: draft.tagsEn.join(","),
          outputs: draft.outputs.join("\n"),
          outputsEn: draft.outputsEn.join("\n"),
          prereqs: draft.prereqs,
          prereqsEn: draft.prereqsEn,
          tools: draft.tools || null,
          durationHrs: draft.durationHrs,
          sessionDurationHrs: draft.sessionDurationHrs,
          sessionsPerWeek: draft.sessionsPerWeek,
          price: draft.price,
          capacity: draft.capacity,
          bannerUrl: draft.bannerUrl || existingCourse.bannerUrl,
        },
        include: { sections: { orderBy: { order: "asc" } } },
      });

      const metrics = await syncCourseStatsAndStatus(db, updated.id);
      return NextResponse.json({
        ok: true,
        draft,
        savedCourse: { id: updated.id, slug: updated.slug, title: updated.title },
        metrics,
        provider: aiRes.provider,
        model: aiRes.model,
      });
    }

    let slug = slugify(draft.titleEn || draft.title);
    if (!slug) slug = `course-${Date.now()}`;
    const clash = await db.course.findUnique({ where: { slug } });
    if (clash) slug = `${slug}-${Date.now().toString(36)}`;

    const created = await db.course.create({
      data: {
        slug,
        title: draft.title,
        titleEn: draft.titleEn || null,
        tier: draft.tier,
        category: draft.category,
        categoryEn: draft.categoryEn || null,
        description: draft.description,
        descriptionEn: draft.descriptionEn,
        about: draft.about,
        aboutEn: draft.aboutEn,
        tags: draft.tags.join(","),
        tagsEn: draft.tagsEn.join(","),
        outputs: draft.outputs.join("\n"),
        outputsEn: draft.outputsEn.join("\n"),
        prereqs: draft.prereqs,
        prereqsEn: draft.prereqsEn,
        tools: draft.tools || null,
        durationHrs: draft.durationHrs,
        sessionDurationHrs: draft.sessionDurationHrs,
        sessionsPerWeek: draft.sessionsPerWeek,
        price: draft.price,
        capacity: draft.capacity,
        regStatus: "OPEN",
        published: true,
        bannerUrl: draft.bannerUrl,
        sections: draft.sections.length
          ? {
              create: draft.sections.map((s, idx) => ({
                title: s.title,
                items: s.items.join("\n"),
                order: idx,
              })),
            }
          : undefined,
      },
      include: { sections: { orderBy: { order: "asc" } } },
    });

    const metrics = await syncCourseStatsAndStatus(db, created.id);
    return NextResponse.json({
      ok: true,
      draft,
      savedCourse: { id: created.id, slug: created.slug, title: created.title },
      metrics,
      provider: aiRes.provider,
      model: aiRes.model,
    });
  }

  return NextResponse.json({
    ok: true,
    draft,
    provider: aiRes.provider,
    model: aiRes.model,
  });
}
