import { NextRequest, NextResponse } from "next/server";
import { Type, type Schema } from "@google/genai";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { apiMsg } from "@/lib/i18n";
import { slugify } from "@/lib/format";
import { executeSectionAI } from "@/lib/ai/connections";
import {
  extractJsonObject,
  sanitizeAiPostDraft,
  type AiPostAction,
  type AiPostLength,
  type AiPostTone,
  type SanitizedAiPostDraft,
} from "@/lib/domain/ai-post-schema";

const AI_POST_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    titleEn: { type: Type.STRING },
    excerpt: { type: Type.STRING },
    excerptEn: { type: Type.STRING },
    content: { type: Type.STRING },
    contentEn: { type: Type.STRING },
    readingMins: { type: Type.INTEGER },
    suggestedCategoryIds: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    suggestedTagIds: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    internalLinks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          url: { type: Type.STRING },
          reason: { type: Type.STRING },
        },
        required: ["title", "url", "reason"],
      },
    },
  },
  required: [
    "title",
    "titleEn",
    "excerpt",
    "excerptEn",
    "content",
    "contentEn",
    "readingMins",
    "suggestedCategoryIds",
    "suggestedTagIds",
    "internalLinks",
  ],
};

type AiPostRequest = {
  action?: AiPostAction;
  prompt?: string;
  postId?: string;
  tone?: AiPostTone;
  length?: AiPostLength;
  autoSave?: boolean;
  lang?: "fa" | "en";
  currentDraft?: {
    title?: string;
    titleEn?: string;
    excerpt?: string;
    excerptEn?: string;
    content?: string;
    contentEn?: string;
    coverUrl?: string;
    readingMins?: number;
    categoryIds?: string[];
    tagIds?: string[];
  };
};

const VALID_ACTIONS = new Set<AiPostAction>([
  "draft",
  "outline",
  "improve",
  "translate",
  "meta_taxonomy",
]);

function toneDescription(tone: AiPostTone): string {
  switch (tone) {
    case "educational":
      return "Clear, practical, step-by-step instructional tone for architecture students and BIM practitioners, with concrete workflow checkpoints.";
    case "executive":
      return "Analytical, ROI-aware, studio-leadership tone addressing design directors, BIM managers, and office workflows.";
    case "studio":
    default:
      return "Authoritative architectural practice tone balancing technical depth, clarity, and contemporary studio standards.";
  }
}

function lengthGuidance(length: AiPostLength): string {
  switch (length) {
    case "short":
      return "Concise ~500-700 words with crisp H2 sections and actionable bullet takeaways.";
    case "comprehensive":
      return "In-depth ~1500-2000 words with thorough H2/H3 structure, comparison points, practical checklist, and expert blockquote.";
    case "standard":
    default:
      return "Balanced ~950-1300 words with clear H2 subsections, practical examples, bulleted takeaways, and a memorable blockquote.";
  }
}

export async function POST(req: NextRequest) {
  let body: AiPostRequest;
  try {
    body = (await req.json()) as AiPostRequest;
  } catch {
    return NextResponse.json(
      { error: await apiMsg("درخواست نامعتبر است", "Invalid request body") },
      { status: 400 },
    );
  }

  const action: AiPostAction =
    body.action && VALID_ACTIONS.has(body.action) ? body.action : "draft";
  const lang = body.lang === "en" ? "en" : "fa";
  const tone: AiPostTone =
    body.tone === "educational" || body.tone === "executive" ? body.tone : "studio";
  const length: AiPostLength =
    body.length === "short" || body.length === "comprehensive" ? body.length : "standard";

  const isEditingExisting = Boolean(body.postId);
  const neededPermission = isEditingExisting ? "post.update" : "post.create";
  const user = await requirePermission(neededPermission);
  if (!user) {
    return NextResponse.json(
      { error: await apiMsg("دسترسی مجاز نیست", "Not authorized") },
      { status: 403 },
    );
  }

  const instruction = (body.prompt ?? "").trim();
  const hasExistingContent = Boolean(
    body.currentDraft?.content?.trim() ||
      body.currentDraft?.contentEn?.trim() ||
      body.currentDraft?.title?.trim(),
  );

  if (
    (action === "draft" || action === "outline") &&
    instruction.length < 4
  ) {
    return NextResponse.json(
      {
        error: await apiMsg(
          "لطفاً موضوع یا ایده مقاله را با جزئیات بیشتری وارد کنید.",
          "Please describe the article topic or brief in more detail.",
        ),
      },
      { status: 400 },
    );
  }

  if (
    (action === "improve" || action === "translate" || action === "meta_taxonomy") &&
    !hasExistingContent &&
    instruction.length < 4 &&
    !body.postId
  ) {
    return NextResponse.json(
      {
        error: await apiMsg(
          "برای ویرایش، ترجمه یا استخراج متا، ابتدا عنوان یا متن مقاله را بنویسید یا یک دستور وارد کنید.",
          "Provide existing title/content or an instruction before running this action.",
        ),
      },
      { status: 400 },
    );
  }

  let dbBaseline: Partial<SanitizedAiPostDraft> | undefined;
  if (body.postId) {
    const existing = await db.post.findUnique({
      where: { id: body.postId },
      include: {
        categories: true,
        tags: true,
      },
    });
    if (!existing) {
      return NextResponse.json(
        { error: await apiMsg("مقاله یافت نشد", "Post not found") },
        { status: 404 },
      );
    }
    dbBaseline = {
      title: existing.title,
      titleEn: existing.titleEn ?? "",
      excerpt: existing.excerpt,
      excerptEn: existing.excerptEn,
      content: existing.content,
      contentEn: existing.contentEn,
      coverUrl: existing.coverUrl ?? "",
      readingMins: existing.readingMins,
      suggestedCategoryIds: existing.categories.map((c) => c.categoryId),
      suggestedTagIds: existing.tags.map((t) => t.tagId),
    };
  }

  const baseline: Partial<SanitizedAiPostDraft> = {
    ...dbBaseline,
    ...(body.currentDraft
      ? {
          ...(body.currentDraft.title !== undefined ? { title: body.currentDraft.title } : {}),
          ...(body.currentDraft.titleEn !== undefined ? { titleEn: body.currentDraft.titleEn } : {}),
          ...(body.currentDraft.excerpt !== undefined ? { excerpt: body.currentDraft.excerpt } : {}),
          ...(body.currentDraft.excerptEn !== undefined ? { excerptEn: body.currentDraft.excerptEn } : {}),
          ...(body.currentDraft.content !== undefined ? { content: body.currentDraft.content } : {}),
          ...(body.currentDraft.contentEn !== undefined ? { contentEn: body.currentDraft.contentEn } : {}),
          ...(body.currentDraft.coverUrl !== undefined ? { coverUrl: body.currentDraft.coverUrl } : {}),
          ...(body.currentDraft.readingMins !== undefined ? { readingMins: body.currentDraft.readingMins } : {}),
          ...(body.currentDraft.categoryIds !== undefined
            ? { suggestedCategoryIds: body.currentDraft.categoryIds }
            : {}),
          ...(body.currentDraft.tagIds !== undefined ? { suggestedTagIds: body.currentDraft.tagIds } : {}),
        }
      : {}),
  };

  // Load real Academy taxonomy & published links so AI outputs grounded IDs and URLs
  const [categories, tags, courses, recentPosts] = await Promise.all([
    db.category.findMany({
      select: { id: true, name: true, nameEn: true, slug: true },
      orderBy: { name: "asc" },
    }),
    db.tag.findMany({
      select: { id: true, name: true, nameEn: true, slug: true },
      orderBy: { name: "asc" },
    }),
    db.course.findMany({
      where: { published: true },
      select: { slug: true, title: true, titleEn: true, category: true, tools: true },
      orderBy: { updatedAt: "desc" },
      take: 18,
    }),
    db.post.findMany({
      where: { status: "PUBLISHED", ...(body.postId ? { NOT: { id: body.postId } } : {}) },
      select: { slug: true, title: true, titleEn: true },
      orderBy: { publishedAt: "desc" },
      take: 12,
    }),
  ]);

  const validCategoryIds = new Set(categories.map((c) => c.id));
  const validTagIds = new Set(tags.map((t) => t.id));
  const validLinkMap = new Map<string, { title: string; kind: "course" | "post" }>();
  for (const c of courses) {
    validLinkMap.set(`/courses/${c.slug}`, { title: c.title, kind: "course" });
  }
  for (const p of recentPosts) {
    validLinkMap.set(`/blog/${p.slug}`, { title: p.title, kind: "post" });
  }

  const taxonomyContext = JSON.stringify({
    categories: categories.map((c) => ({ id: c.id, name: c.name, nameEn: c.nameEn })),
    tags: tags.map((t) => ({ id: t.id, name: t.name, nameEn: t.nameEn })),
    availableCourses: courses.map((c) => ({
      url: `/courses/${c.slug}`,
      title: c.title,
      titleEn: c.titleEn,
      tools: c.tools,
    })),
    availablePosts: recentPosts.map((p) => ({
      url: `/blog/${p.slug}`,
      title: p.title,
      titleEn: p.titleEn,
    })),
  });

  const actionInstructions: Record<AiPostAction, string> = {
    draft: `Write a complete, publish-ready architectural / BIM Markdown article from the brief below.
- Tone: ${toneDescription(tone)}
- Target length: ${lengthGuidance(length)}
- Markdown formatting: Use clean # / ## headings, bullet lists (- ), and at least one insightful blockquote (> ). Do NOT wrap Markdown in triple backticks.
- Populate Persian fields (title, excerpt, content) thoroughly and ALSO provide natural, technical English counterparts (titleEn, excerptEn, contentEn).
- Select 1–3 matching IDs from available categories into suggestedCategoryIds and 2–5 matching IDs from available tags into suggestedTagIds.
- In internalLinks, recommend up to 3 highly relevant URLs strictly from availableCourses or availablePosts, and naturally cite 1–2 of them inline using Markdown links [title](/courses/slug) where helpful.`,

    outline: `Design a structured, studio-grade editorial outline for the requested topic.
- Put a clear Markdown outline (# Title, ## Core Sections with bullet sub-points, key takeaways, and recommended visual/BIM diagrams) in content (Persian) and a concise English parallel outline in contentEn.
- Provide a strong headline (title / titleEn) and crisp 1-2 sentence excerpt / excerptEn.
- Suggest matching category IDs, tag IDs, and relevant internalLinks strictly from the provided lists.`,

    improve: `Upgrade, polish, and enrich the existing article draft based on the editor's instruction and tone (${toneDescription(tone)}).
- Keep the author's core thesis while improving architectural terminology, Markdown hierarchy (#, ##, lists, blockquotes), transitions, and practical clarity.
- If the editor left contentEn empty or outdated, update contentEn to match; preserve both languages accurately.
- Recalculate readingMins and suggest any missing categories, tags, or internalLinks.`,

    translate: `Perform a high-precision bilingual architectural translation & alignment between Persian (title, excerpt, content) and English (titleEn, excerptEn, contentEn).
- If Persian content is present and English is missing/incomplete, translate Persian -> English with authentic BIM/architecture terminology (e.g. Phase 2 working drawings, clash detection, parametric facade, LOD, IFC).
- If English content is present and Persian is missing/incomplete, translate English -> Persian smoothly and naturally.
- If both exist, harmonize and polish both versions according to the user instruction while preserving Markdown formatting.`,

    meta_taxonomy: `Analyze the existing article title and body to optimize metadata, SEO summary, taxonomy, and internal academy cross-links WITHOUT rewriting the core article body unnecessarily (preserve baseline content/contentEn unless minor cleanup is requested).
- Sharpen title / titleEn and craft compelling 1-2 sentence excerpt / excerptEn for article cards and search snippets.
- Accurately calculate readingMins (~180 words/min).
- Pick the best matching suggestedCategoryIds and suggestedTagIds strictly from the provided IDs.
- Recommend 2–4 relevant internalLinks strictly from availableCourses and availablePosts with a brief reason why each connects to this article.`,
  };

  const fullPrompt = `Task Mode: ${action.toUpperCase()}
${actionInstructions[action]}

Editor Instruction / Topic:
"${(instruction || "(No extra instruction — follow task mode using existing article content)").slice(0, 1500)}"

Current Article State:
${JSON.stringify({
  title: baseline.title ?? "",
  titleEn: baseline.titleEn ?? "",
  excerpt: baseline.excerpt ?? "",
  excerptEn: baseline.excerptEn ?? "",
  content: (baseline.content ?? "").slice(0, 14_000),
  contentEn: (baseline.contentEn ?? "").slice(0, 10_000),
})}

Academy Taxonomy & Grounded Internal Links (ONLY pick IDs and URLs present here):
${taxonomyContext}

Output strictly valid JSON matching the response schema.`;

  const aiRes = await executeSectionAI({
    sectionKey: "content_writer",
    prompt: fullPrompt,
    lang,
    actorId: user.id,
    responseMimeType: "application/json",
    responseSchema: AI_POST_RESPONSE_SCHEMA,
  });

  if (!aiRes.ok) {
    return NextResponse.json(
      { error: aiRes.error, code: aiRes.code },
      { status: aiRes.status },
    );
  }

  const parsed = extractJsonObject(aiRes.text);
  if (!parsed) {
    return NextResponse.json(
      {
        error: await apiMsg(
          "پاسخ هوش مصنوعی در قالب JSON معتبر مقاله نبود.",
          "AI response could not be parsed as structured article JSON.",
        ),
      },
      { status: 502 },
    );
  }

  const draft = sanitizeAiPostDraft({
    raw: parsed,
    fallback: baseline,
    validCategoryIds,
    validTagIds,
    validLinkMap,
  });

  if (body.autoSave) {
    if (body.postId) {
      await db.postCategory.deleteMany({ where: { postId: body.postId } });
      if (draft.suggestedCategoryIds.length > 0) {
        await db.postCategory.createMany({
          data: draft.suggestedCategoryIds.map((categoryId) => ({
            postId: body.postId!,
            categoryId,
          })),
        });
      }
      await db.postTag.deleteMany({ where: { postId: body.postId } });
      if (draft.suggestedTagIds.length > 0) {
        await db.postTag.createMany({
          data: draft.suggestedTagIds.map((tagId) => ({
            postId: body.postId!,
            tagId,
          })),
        });
      }
      const updated = await db.post.update({
        where: { id: body.postId },
        data: {
          title: draft.title,
          titleEn: draft.titleEn || null,
          excerpt: draft.excerpt,
          excerptEn: draft.excerptEn,
          content: draft.content,
          contentEn: draft.contentEn,
          readingMins: draft.readingMins,
          ...(draft.coverUrl ? { coverUrl: draft.coverUrl } : {}),
        },
      });
      return NextResponse.json({
        ok: true,
        action,
        draft,
        savedPost: { id: updated.id, slug: updated.slug, title: updated.title },
        provider: aiRes.provider,
        model: aiRes.model,
      });
    }

    let slug = slugify(draft.titleEn || draft.title);
    if (!slug) slug = `post-${Date.now()}`;
    const clash = await db.post.findUnique({ where: { slug } });
    if (clash) slug = `${slug}-${Date.now().toString(36)}`;

    const created = await db.post.create({
      data: {
        slug,
        title: draft.title,
        titleEn: draft.titleEn || null,
        excerpt: draft.excerpt,
        excerptEn: draft.excerptEn,
        content: draft.content,
        contentEn: draft.contentEn,
        coverUrl: draft.coverUrl || null,
        status: "DRAFT",
        featured: false,
        readingMins: draft.readingMins,
        authorId: user.id,
        categories: draft.suggestedCategoryIds.length
          ? {
              create: draft.suggestedCategoryIds.map((categoryId) => ({
                categoryId,
              })),
            }
          : undefined,
        tags: draft.suggestedTagIds.length
          ? {
              create: draft.suggestedTagIds.map((tagId) => ({
                tagId,
              })),
            }
          : undefined,
      },
    });

    return NextResponse.json({
      ok: true,
      action,
      draft,
      savedPost: { id: created.id, slug: created.slug, title: created.title },
      provider: aiRes.provider,
      model: aiRes.model,
    });
  }

  return NextResponse.json({
    ok: true,
    action,
    draft,
    provider: aiRes.provider,
    model: aiRes.model,
  });
}
