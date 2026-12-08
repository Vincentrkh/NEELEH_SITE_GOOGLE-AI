/**
 * Unified, data-preserving Catalog & Content Sync engine for Neeleh Academy.
 * Synchronizes repo seed data (27 courses, EN translations, 27 bilingual articles,
 * static pages, quick bank sources/items, default exams, permissions/roles, and
 * non-custom settings/sessions) into db/custom.db without wiping users,
 * registrations, leads, theme customization, or existing sessions with enrollments.
 *
 * Uses strictly relative imports so it executes cleanly under both `bun` and plain
 * `node` (via `scripts/sync-catalog-runner.mjs` TypeScript transpile fallback).
 */
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import {
  computeSeedFingerprint,
  normalizeCatalogSyncMode,
  writeSeedHashMarker,
  type CatalogSyncMode,
} from "../src/lib/seed-fingerprint";
import { ALL_PERMISSIONS } from "../src/lib/permissions";
import { PRESET_MENU } from "../src/lib/menu-defaults";
import {
  buildCatalogCourses,
  COMPLEMENTARY_COURSES,
  DEPRECATED_SLUGS,
} from "./seed-courses";
import { COURSE_EN, FA_TO_EN_CATEGORIES } from "./seed-en-translations";
import {
  CATEGORIES,
  COURSE_ARTICLES,
  STATIC_PAGES,
  TAGS,
} from "./seed-course-articles";
import {
  SEED_QUICK_BANK_ITEMS,
  SEED_QUICK_BANK_SOURCES,
} from "../src/lib/quick-bank-seed";
import {
  COURSE_EXAM_TEMPLATES,
  buildGenericCourseQuestions,
} from "../src/lib/exam-seed-data";
import {
  deriveCourseEnrollmentMetrics,
  deriveSessionRegStatus,
} from "../src/lib/domain/course-stats";
import {
  findNextAvailableStudioSlot,
  formatTehranDateHeader,
  formatTehranTimeRange,
  getTehranDateKey,
  toPersianDigits,
  type ScheduledSessionLike,
} from "../src/lib/domain/schedule-conflict";

export type CatalogSyncStats = {
  ok: true;
  skipped: boolean;
  reason?: string;
  mode: CatalogSyncMode;
  seedHash: string;
  coursesCreated: number;
  coursesUpdated: number;
  deprecatedUnpublished: number;
  sessionsScheduled: number;
  postsCreated: number;
  postsUpdated: number;
  pagesSynced: number;
  quickBankSourcesSynced: number;
  quickBankItemsSynced: number;
  examsCreated: number;
  durationMs: number;
  summaryFa: string;
  summaryEn: string;
};

type CliOptions = {
  root: string;
  modeOverride: CatalogSyncMode | null;
  ifChanged: boolean;
  force: boolean;
  json: boolean;
};

function parseCliArgs(argv: string[]): CliOptions {
  let root = process.cwd();
  let modeOverride: CatalogSyncMode | null = null;
  let ifChanged = false;
  let force = false;
  let json = false;

  for (const arg of argv) {
    if (arg === "--if-changed") {
      ifChanged = true;
    } else if (arg === "--force") {
      force = true;
    } else if (arg === "--json") {
      json = true;
    } else if (arg.startsWith("--mode=")) {
      modeOverride = normalizeCatalogSyncMode(arg.slice("--mode=".length));
    } else if (arg.startsWith("--root=")) {
      const val = arg.slice("--root=".length).trim();
      if (val) root = path.resolve(val);
    }
  }

  return { root, modeOverride, ifChanged, force, json };
}

const DEFAULT_SETTINGS: Array<{ key: string; value: string; label: string }> = [
  { key: "hero.title", value: "آکادمی نیله", label: "عنوان اصلی هیرو" },
  { key: "hero.titleEn", value: "Neeleh Academy", label: "عنوان اصلی هیرو (انگلیسی)" },
  {
    key: "hero.subtitle",
    value: "سیستم‌های هوشمند معماری و آموزش عصر AI",
    label: "زیرعنوان هیرو",
  },
  {
    key: "hero.subtitleEn",
    value: "Smart architectural systems & AI-era education",
    label: "زیرعنوان هیرو (انگلیسی)",
  },
  {
    key: "hero.tagline",
    value: "معماری را فراتر از ابزارها یاد بگیرید",
    label: "شعار",
  },
  {
    key: "hero.taglineEn",
    value: "Learn architecture beyond the tools",
    label: "شعار (انگلیسی)",
  },
  {
    key: "hero.intro",
    value:
      "استودیوی تخصصی نیله، با تکیه بر تجربه حرفه‌ای و تسلط بر ابزارهای نوین طراحی محاسباتی، مدلسازی اطلاعات ساختمان (BIM) و هوش مصنوعی، مسیر نوین یادگیری و ارتقای مهندسی معماری را ترسیم می‌کند.",
    label: "معرفی کوتاه",
  },
  {
    key: "hero.introEn",
    value:
      "Neeleh is a specialized studio-led academy. Drawing on professional experience and mastery of modern computational design tools, Building Information Modeling (BIM) and artificial intelligence, it charts a new learning path for advancing the architectural engineering profession.",
    label: "معرفی کوتاه (انگلیسی)",
  },
  { key: "contact.phone", value: "۰۲۱ - ۸۸ ۰۰ ۰۰ ۰۰", label: "تلفن تماس" },
  { key: "contact.email", value: "hello@neeleh.academy", label: "ایمیل تماس" },
  {
    key: "contact.address",
    value: "تهران — محل برگزاری کلاس‌ها در آکادمی نیله",
    label: "آدرس",
  },
  {
    key: "contact.addressEn",
    value: "Tehran — classes are held at Neeleh Academy",
    label: "آدرس (انگلیسی)",
  },
  { key: "contact.hours", value: "شنبه تا چهارشنبه، ۰۸:۳۰ تا ۱۳:۳۰", label: "ساعات کاری" },
  {
    key: "contact.hoursEn",
    value: "Saturday to Wednesday, 08:30 to 13:30",
    label: "ساعات کاری (انگلیسی)",
  },
  { key: "stats.years", value: "۲۸+", label: "آمار: سال تجربه" },
  { key: "stats.courses", value: "۲۷", label: "آمار: تعداد دوره" },
  { key: "stats.graduates", value: "۳۰۰+", label: "آمار: فارغ‌التحصیلان" },
  { key: "stats.instructors", value: "۱", label: "آمار: تعداد مدرس" },
  { key: "social.instagram", value: "https://instagram.com", label: "اینستاگرام" },
  { key: "social.telegram", value: "https://telegram.org", label: "تلگرام" },
  { key: "social.linkedin", value: "https://linkedin.com", label: "لینکدین" },
  { key: "social.youtube", value: "https://youtube.com", label: "یوتیوب" },
  { key: "social.behance", value: "https://behance.net", label: "بیهانس" },
];

const CATALOG_CONTROLLED_SETTING_KEYS = new Set([
  "contact.hours",
  "contact.hoursEn",
  "stats.courses",
  "stats.instructors",
]);

async function ensureSystemConfig(db: PrismaClient) {
  let cfg = await db.systemUpdateConfig.findUnique({ where: { key: "default" } });
  if (!cfg) {
    cfg = await db.systemUpdateConfig.create({
      data: { key: "default", branch: "main" },
    });
  }
  return cfg;
}

export async function runCatalogSync(options: {
  root: string;
  modeOverride?: CatalogSyncMode | null;
  ifChanged?: boolean;
  force?: boolean;
  logProgress?: boolean;
}): Promise<CatalogSyncStats> {
  const startedAt = Date.now();
  const root = path.resolve(options.root);
  const seedHash = computeSeedFingerprint(root);
  const db = new PrismaClient();
  const log = (msg: string) => {
    if (options.logProgress) console.log(msg);
  };

  try {
    const cfg = await ensureSystemConfig(db);
    const effectiveMode = options.modeOverride ?? normalizeCatalogSyncMode(cfg.catalogSyncMode);

    if (effectiveMode === "NONE") {
      return {
        ok: true,
        skipped: true,
        reason: "mode_none",
        mode: "NONE",
        seedHash,
        coursesCreated: 0,
        coursesUpdated: 0,
        deprecatedUnpublished: 0,
        sessionsScheduled: 0,
        postsCreated: 0,
        postsUpdated: 0,
        pagesSynced: 0,
        quickBankSourcesSynced: 0,
        quickBankItemsSynced: 0,
        examsCreated: 0,
        durationMs: Date.now() - startedAt,
        summaryFa: "همگام‌سازی خودکار کاتالوگ روی حالت غیرفعال (NONE) تنظیم شده است.",
        summaryEn: "Catalog sync skipped (mode is NONE).",
      };
    }

    if (options.ifChanged && !options.force) {
      if (!options.modeOverride && cfg.autoSyncSeedData === false) {
        return {
          ok: true,
          skipped: true,
          reason: "autoSyncSeedData_disabled",
          mode: effectiveMode,
          seedHash,
          coursesCreated: 0,
          coursesUpdated: 0,
          deprecatedUnpublished: 0,
          sessionsScheduled: 0,
          postsCreated: 0,
          postsUpdated: 0,
          pagesSynced: 0,
          quickBankSourcesSynced: 0,
          quickBankItemsSynced: 0,
          examsCreated: 0,
          durationMs: Date.now() - startedAt,
          summaryFa: "همگام‌سازی خودکار داده‌های سایت غیرفعال است.",
          summaryEn: "Automatic seed sync is disabled.",
        };
      }
      if (cfg.lastSyncedSeedHash === seedHash) {
        writeSeedHashMarker(root, seedHash);
        return {
          ok: true,
          skipped: true,
          reason: "hash_matched",
          mode: effectiveMode,
          seedHash,
          coursesCreated: 0,
          coursesUpdated: 0,
          deprecatedUnpublished: 0,
          sessionsScheduled: 0,
          postsCreated: 0,
          postsUpdated: 0,
          pagesSynced: 0,
          quickBankSourcesSynced: 0,
          quickBankItemsSynced: 0,
          examsCreated: 0,
          durationMs: Date.now() - startedAt,
          summaryFa: "محتوای کاتالوگ و دوره‌ها با دیتابیس کاملاً همگام است.",
          summaryEn: "Catalog seed hash already matches database.",
        };
      }
    }

    log(`[sync-catalog] Running mode=${effectiveMode} (hash=${seedHash.slice(0, 12)})...`);

    // ── Step 1: Additive Permissions, Roles, RolePermissions, Empty Theme/Menu, Safe Settings ──
    for (const p of ALL_PERMISSIONS) {
      await db.permission.upsert({
        where: { key: p.key },
        update: { label: p.label },
        create: { key: p.key, label: p.label },
      });
    }
    const allPerms = await db.permission.findMany();

    const baseRoles = [
      {
        name: "ADMIN",
        label: "ادمین کل",
        description: "دسترسی کامل به همه بخش‌های سیستم. قابل حذف نیست.",
      },
      {
        name: "EDITOR",
        label: "ویراستار محتوا",
        description: "مدیریت دوره‌ها، مقالات و صفحات — بدون دسترسی به ثبت‌نام‌ها و کاربران.",
      },
      {
        name: "STUDENT",
        label: "هنرجو",
        description: "دسترسی به پنل هنرجو، دوره‌های ثبت‌نام‌شده و فایل‌های آن‌ها.",
      },
    ];
    for (const r of baseRoles) {
      await db.role.upsert({
        where: { name: r.name },
        update: { label: r.label, description: r.description, isSystem: true },
        create: { ...r, isSystem: true },
      });
    }

    const adminRole = await db.role.findUnique({ where: { name: "ADMIN" } });
    const editorRole = await db.role.findUnique({ where: { name: "EDITOR" } });
    const studentRole = await db.role.findUnique({ where: { name: "STUDENT" } });

    if (adminRole) {
      for (const p of allPerms) {
        await db.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: adminRole.id, permissionId: p.id } },
          update: {},
          create: { roleId: adminRole.id, permissionId: p.id },
        });
      }
    }
    if (editorRole) {
      const editorPerms = allPerms.filter((p) =>
        ["course.", "post.", "comment.", "page.", "file.", "lead.view", "registration.view"].some(
          (prefix) => p.key.startsWith(prefix),
        ),
      );
      for (const p of editorPerms) {
        await db.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: editorRole.id, permissionId: p.id } },
          update: {},
          create: { roleId: editorRole.id, permissionId: p.id },
        });
      }
    }
    if (studentRole) {
      const panelPerm = allPerms.find((p) => p.key === "panel.view");
      if (panelPerm) {
        await db.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: studentRole.id, permissionId: panelPerm.id } },
          update: {},
          create: { roleId: studentRole.id, permissionId: panelPerm.id },
        });
      }
    }

    // Preserve admin-edited ThemeSetting, IllustrationStyle, MenuItem unless table is completely empty
    if ((await db.themeSetting.count()) === 0) {
      await db.themeSetting.create({
        data: {
          isActive: true,
          backgroundColor: "#fafaf7",
          foregroundColor: "#1a1a18",
          primaryColor: "#1f1f1c",
          accentColor: "#a8632c",
          mutedColor: "#8a8a85",
          fontHeading: "Estedad Var",
          fontBody: "Vazirmatn Var",
          radius: "0.75rem",
          mode: "LIGHT",
          customCss: "",
        },
      });
    }

    if ((await db.illustrationStyle.count()) === 0) {
      await db.illustrationStyle.create({
        data: {
          isActive: true,
          bgColor: "#F2F0EB",
          lineColor: "#B8B5AE",
          accentColor: "#8E3B3B",
          waterColor: "#DCE4E4",
          vegetationColor: "#E4E6E0",
          fillColor: "#D8D5CE",
          thinLineWidth: 0.5,
          thickLineWidth: 1.5,
          outlineWidth: 2.0,
          edgeFadeOpacity: 0.2,
          centerOpacity: 0.9,
          fadeRadius: 0.6,
          animationSpeed: 1.0,
          enableWave: true,
          enableSway: true,
          enableDraw: true,
          enablePulse: true,
        },
      });
    }

    if ((await db.menuItem.count()) === 0) {
      await db.menuItem.createMany({ data: PRESET_MENU });
    }

    for (const s of DEFAULT_SETTINGS) {
      const shouldUpdate =
        effectiveMode === "FULL_CATALOG" && CATALOG_CONTROLLED_SETTING_KEYS.has(s.key);
      await db.setting.upsert({
        where: { key: s.key },
        update: shouldUpdate ? { value: s.value } : {},
        create: s,
      });
    }

    // ── Step 2: 27 Catalog Courses + EN Translations + Safe Session Rescheduling ──
    const primaryInstructor = await db.user.findFirst({
      where: {
        OR: [
          { userRoles: { some: { role: { name: "ADMIN" } } } },
          { coursesTaught: { some: {} } },
        ],
      },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });

    const allCourses = [...buildCatalogCourses(), ...COMPLEMENTARY_COURSES];
    const enBySlug = new Map(COURSE_EN.map((item) => [item.slug, item]));

    let coursesCreated = 0;
    let coursesUpdated = 0;
    const syncedCourseMeta: Array<{
      id: string;
      slug: string;
      title: string;
      sessionDurationHrs: number;
      capacity: number;
    }> = [];

    for (const c of allCourses) {
      const { sections, ...courseData } = c;
      const en = enBySlug.get(c.slug);
      const enFields = en
        ? {
            titleEn: en.titleEn,
            categoryEn: en.categoryEn,
            tagsEn: en.tagsEn.join(","),
            descriptionEn: en.descriptionEn,
            aboutEn: en.aboutEn,
            outputsEn: en.outputsEn.join("\n"),
            prereqsEn: en.prereqsEn,
          }
        : {};

      const existing = await db.course.findUnique({ where: { slug: c.slug } });
      if (!existing) {
        const created = await db.course.create({
          data: {
            ...courseData,
            ...enFields,
            instructorId: primaryInstructor?.id ?? null,
            sections: {
              create: sections.map((s, i) => ({
                title: s.title,
                items: s.items.join("\n"),
                order: i,
              })),
            },
          },
        });
        coursesCreated += 1;
        syncedCourseMeta.push({
          id: created.id,
          slug: c.slug,
          title: c.title,
          sessionDurationHrs: c.sessionDurationHrs,
          capacity: c.capacity,
        });
      } else {
        if (effectiveMode === "FULL_CATALOG") {
          const { regStatus: _ignoredRegStatus, ...updatableCourseData } = courseData;
          await db.course.update({
            where: { id: existing.id },
            data: {
              ...updatableCourseData,
              ...enFields,
              instructorId: existing.instructorId ?? primaryInstructor?.id ?? null,
            },
          });
          await db.courseSection.deleteMany({ where: { courseId: existing.id } });
          if (sections.length > 0) {
            await db.courseSection.createMany({
              data: sections.map((s, i) => ({
                courseId: existing.id,
                title: s.title,
                items: s.items.join("\n"),
                order: i,
              })),
            });
          }
          coursesUpdated += 1;
        }
        syncedCourseMeta.push({
          id: existing.id,
          slug: c.slug,
          title: effectiveMode === "FULL_CATALOG" ? c.title : existing.title,
          sessionDurationHrs:
            effectiveMode === "FULL_CATALOG"
              ? c.sessionDurationHrs
              : existing.sessionDurationHrs,
          capacity:
            effectiveMode === "FULL_CATALOG" ? c.capacity : existing.capacity,
        });
      }
    }

    let deprecatedUnpublished = 0;
    if (effectiveMode === "FULL_CATALOG") {
      const depRes = await db.course.updateMany({
        where: { slug: { in: DEPRECATED_SLUGS }, published: true },
        data: { published: false, featured: false },
      });
      deprecatedUnpublished = depRes.count;

      // Remove only unoccupied sessions belonging to catalog courses; never touch sessions
      // that have registrations or belong to admin-created custom courses.
      const catalogIds = syncedCourseMeta.map((c) => c.id);
      if (catalogIds.length > 0) {
        await db.courseSession.deleteMany({
          where: {
            courseId: { in: catalogIds },
            registrations: { none: {} },
          },
        });
      }
    }

    // Reconcile non-overlapping opening sessions for catalog courses missing an active session
    const preservedSessions = await db.courseSession.findMany({
      where: { status: { notIn: ["CANCELLED", "COMPLETED"] } },
      include: { course: { select: { sessionDurationHrs: true } } },
    });

    const occupied: ScheduledSessionLike[] = preservedSessions.map((s) => ({
      id: s.id,
      courseId: s.courseId,
      title: s.title,
      startAt: s.startAt,
      date: s.date,
      endAt: s.endAt,
      sessionDurationHrs: s.course.sessionDurationHrs,
      status: s.status,
    }));

    const coursesWithSession = new Set(preservedSessions.map((s) => s.courseId));
    let sessionsScheduled = 0;
    const anchor = new Date(Date.now() + 24 * 3600_000);

    for (const c of syncedCourseMeta) {
      if (coursesWithSession.has(c.id)) continue;
      const slot = findNextAvailableStudioSlot({
        fromDate: anchor,
        durationHrs: c.sessionDurationHrs,
        occupiedSessions: occupied,
        currentCourseId: c.id,
        maxDaysScan: 60,
      });
      if (!slot) continue;

      const dKey = getTehranDateKey(slot.startAt);
      const title = `نوبت افتتاحیه · ${formatTehranDateHeader(dKey, "fa")} (${formatTehranTimeRange(slot.startAt, slot.endAt, "fa")}) · ظرفیت ${toPersianDigits(c.capacity)} نفر`;

      const createdSess = await db.courseSession.create({
        data: {
          courseId: c.id,
          title,
          date: slot.startAt,
          startAt: slot.startAt,
          endAt: slot.endAt,
          format: "IN_PERSON",
          capacity: c.capacity,
          locationOrPlatform: "کلاس اصلی استودیو نیله (تک‌فضای آموزشی)",
          status: "OPEN",
          order: 0,
        },
      });

      occupied.push({
        id: createdSess.id,
        courseId: c.id,
        title: createdSess.title,
        startAt: createdSess.startAt,
        endAt: createdSess.endAt,
        sessionDurationHrs: c.sessionDurationHrs,
        status: "OPEN",
      });
      sessionsScheduled += 1;
    }

    // Reconcile live Course.regStatus & CourseSession.status directly from real Registrations
    const allDbCourses = await db.course.findMany({
      select: {
        id: true,
        capacity: true,
        price: true,
        regStatus: true,
        registrations: {
          select: {
            status: true,
            paymentStatus: true,
            priceSnapshot: true,
            sessionId: true,
          },
        },
        sessions: {
          select: {
            id: true,
            status: true,
            capacity: true,
          },
        },
      },
    });

    for (const course of allDbCourses) {
      const metrics = deriveCourseEnrollmentMetrics({
        capacity: course.capacity,
        currentRegStatus: course.regStatus,
        coursePrice: course.price,
        registrations: course.registrations,
      });
      if (metrics.derivedRegStatus !== course.regStatus) {
        await db.course.update({
          where: { id: course.id },
          data: { regStatus: metrics.derivedRegStatus },
        });
      }

      const sessionCounts = new Map<string, number>();
      for (const r of course.registrations) {
        if (r.status === "CANCELLED" || !r.sessionId) continue;
        sessionCounts.set(r.sessionId, (sessionCounts.get(r.sessionId) ?? 0) + 1);
      }
      for (const sess of course.sessions) {
        const nextSessStatus = deriveSessionRegStatus({
          currentStatus: sess.status,
          sessionCapacity: sess.capacity,
          courseCapacity: course.capacity,
          activeCount: sessionCounts.get(sess.id) ?? 0,
        });
        if (nextSessStatus !== sess.status) {
          await db.courseSession.update({
            where: { id: sess.id },
            data: { status: nextSessStatus },
          });
        }
      }
    }

    // ── Step 3: Categories, Tags, 27 Bilingual Articles, 3 Static Pages ──
    const catMap = new Map<string, string>();
    for (const c of CATEGORIES) {
      const row = await db.category.upsert({
        where: { slug: c.slug },
        update:
          effectiveMode === "FULL_CATALOG"
            ? { name: c.name, nameEn: c.nameEn, description: c.description }
            : { nameEn: c.nameEn },
        create: c,
      });
      catMap.set(c.slug, row.id);
    }

    const existingCats = await db.category.findMany();
    for (const cat of existingCats) {
      const en = FA_TO_EN_CATEGORIES[cat.name];
      if (en && cat.nameEn !== en) {
        await db.category.update({ where: { id: cat.id }, data: { nameEn: en } });
      }
    }

    const tagMap = new Map<string, string>();
    for (const [name, nameEn, slug] of TAGS) {
      const row = await db.tag.upsert({
        where: { slug },
        update: effectiveMode === "FULL_CATALOG" ? { name, nameEn } : { nameEn },
        create: { name, nameEn, slug },
      });
      tagMap.set(slug, row.id);
    }

    const existingTags = await db.tag.findMany();
    for (const tag of existingTags) {
      if (!tag.nameEn && /^[A-Za-z0-9\s/.-]+$/.test(tag.name)) {
        await db.tag.update({ where: { id: tag.id }, data: { nameEn: tag.name } });
      }
    }

    const fallbackAuthor =
      primaryInstructor ??
      (await db.user.findFirst({ orderBy: { createdAt: "asc" }, select: { id: true } }));

    let postsCreated = 0;
    let postsUpdated = 0;
    if (fallbackAuthor) {
      for (const article of COURSE_ARTICLES) {
        const coverUrl = `/images/courses/${article.courseSlug}.svg`;
        const categoryId = catMap.get(article.categorySlug);
        const validTagIds = article.tagSlugs
          .map((s) => tagMap.get(s))
          .filter((id): id is string => Boolean(id));

        const existingPost = await db.post.findUnique({ where: { slug: article.slug } });
        if (!existingPost) {
          await db.post.create({
            data: {
              slug: article.slug,
              title: article.title,
              titleEn: article.titleEn,
              excerpt: article.excerpt,
              excerptEn: article.excerptEn,
              content: article.content,
              contentEn: article.contentEn,
              coverUrl,
              status: "PUBLISHED",
              featured: article.featured,
              readingMins: article.readingMins,
              authorId: fallbackAuthor.id,
              publishedAt: new Date(),
              categories: categoryId ? { create: [{ categoryId }] } : undefined,
              tags: validTagIds.length
                ? { create: validTagIds.map((tagId) => ({ tagId })) }
                : undefined,
            },
          });
          postsCreated += 1;
        } else if (effectiveMode === "FULL_CATALOG") {
          await db.postCategory.deleteMany({ where: { postId: existingPost.id } });
          await db.postTag.deleteMany({ where: { postId: existingPost.id } });
          await db.post.update({
            where: { id: existingPost.id },
            data: {
              title: article.title,
              titleEn: article.titleEn,
              excerpt: article.excerpt,
              excerptEn: article.excerptEn,
              content: article.content,
              contentEn: article.contentEn,
              coverUrl,
              status: "PUBLISHED",
              featured: article.featured,
              readingMins: article.readingMins,
              publishedAt: existingPost.publishedAt ?? new Date(),
              categories: categoryId ? { create: [{ categoryId }] } : undefined,
              tags: validTagIds.length
                ? { create: validTagIds.map((tagId) => ({ tagId })) }
                : undefined,
            },
          });
          postsUpdated += 1;
        }
      }
    }

    let pagesSynced = 0;
    for (const pg of STATIC_PAGES) {
      const existingPage = await db.staticPage.findUnique({ where: { slug: pg.slug } });
      if (!existingPage) {
        await db.staticPage.create({
          data: {
            slug: pg.slug,
            title: pg.title,
            titleEn: pg.titleEn,
            excerpt: pg.excerpt,
            content: pg.content,
            contentEn: pg.contentEn,
            showInMenu: pg.showInMenu,
            status: "PUBLISHED",
          },
        });
        pagesSynced += 1;
      } else if (effectiveMode === "FULL_CATALOG") {
        await db.staticPage.update({
          where: { id: existingPage.id },
          data: {
            title: pg.title,
            titleEn: pg.titleEn,
            excerpt: pg.excerpt,
            content: pg.content,
            contentEn: pg.contentEn,
            showInMenu: pg.showInMenu,
            status: "PUBLISHED",
          },
        });
        pagesSynced += 1;
      }
    }

    // ── Step 4: Quick Bank Sources & Items (Preserve admin custom edits where safe) ──
    for (const s of SEED_QUICK_BANK_SOURCES) {
      await db.quickBankSource.upsert({
        where: { slug: s.slug },
        update: {
          ecosystemGroup: s.ecosystemGroup,
          catalogScaleFa: s.catalogScaleFa,
          catalogScaleEn: s.catalogScaleEn,
          apiEndpoint: s.apiEndpoint ?? null,
          feedUrl: s.feedUrl ?? null,
          kind: s.kind,
        },
        create: {
          slug: s.slug,
          nameFa: s.nameFa,
          nameEn: s.nameEn,
          url: s.url,
          feedUrl: s.feedUrl ?? null,
          apiEndpoint: s.apiEndpoint ?? null,
          githubRepo: s.githubRepo ?? null,
          kind: s.kind,
          domain: s.domain,
          ecosystemGroup: s.ecosystemGroup,
          catalogScaleFa: s.catalogScaleFa,
          catalogScaleEn: s.catalogScaleEn,
          descriptionFa: s.descriptionFa,
          descriptionEn: s.descriptionEn,
          cadenceFa: s.cadenceFa,
          cadenceEn: s.cadenceEn,
          syncEnabled: s.syncEnabled,
          lastStatus: "READY",
          sortOrder: s.sortOrder,
          isActive: true,
        },
      });
    }

    const sources = await db.quickBankSource.findMany({ select: { id: true, slug: true } });
    const sourceIdBySlug = new Map(sources.map((s) => [s.slug, s.id]));

    for (const item of SEED_QUICK_BANK_ITEMS) {
      await db.quickBankItem.upsert({
        where: { slug: item.slug },
        update: {
          ...(item.developerSite ? { developerSite: item.developerSite } : {}),
        },
        create: {
          slug: item.slug,
          section: item.section,
          categoryFa: item.categoryFa,
          categoryEn: item.categoryEn,
          titleFa: item.titleFa,
          titleEn: item.titleEn,
          summaryFa: item.summaryFa,
          summaryEn: item.summaryEn,
          relatedSoftware: item.relatedSoftware,
          relatedSoftwareEn: item.relatedSoftwareEn,
          isStandalone: item.isStandalone,
          pricingModel: item.pricingModel,
          priceNoteFa: item.priceNoteFa,
          priceNoteEn: item.priceNoteEn,
          versionOrRelease: item.versionOrRelease ?? null,
          sourceName: item.sourceName,
          sourceUrl: item.sourceUrl,
          developerSite: item.developerSite ?? null,
          sourceId: item.sourceSlug ? (sourceIdBySlug.get(item.sourceSlug) ?? null) : null,
          originType: item.originType,
          materialPropertiesFa: item.materialPropertiesFa ?? null,
          materialPropertiesEn: item.materialPropertiesEn ?? null,
          availableInIran: item.availableInIran,
          iranMarketNoteFa: item.iranMarketNoteFa ?? null,
          iranMarketNoteEn: item.iranMarketNoteEn ?? null,
          supplierNameFa: item.supplierNameFa ?? null,
          supplierNameEn: item.supplierNameEn ?? null,
          supplierCityFa: item.supplierCityFa ?? null,
          supplierCityEn: item.supplierCityEn ?? null,
          supplierPhone: item.supplierPhone ?? null,
          supplierEmail: item.supplierEmail ?? null,
          supplierWebsite: item.supplierWebsite ?? null,
          supplierAddressFa: item.supplierAddressFa ?? null,
          supplierAddressEn: item.supplierAddressEn ?? null,
          highlightsFa: item.highlightsFa,
          highlightsEn: item.highlightsEn,
          tags: item.tags,
          featured: item.featured,
          published: true,
          sortOrder: item.sortOrder,
        },
      });
    }

    for (const loc of ["office_header", "office_footer"] as const) {
      const locCount = await db.menuItem.count({ where: { location: loc } });
      if (locCount > 0) {
        const hasBank = await db.menuItem.count({
          where: { location: loc, href: "/tool-bank" },
        });
        if (hasBank === 0) {
          await db.menuItem.create({
            data: {
              location: loc,
              labelFa: loc === "office_header" ? "بانک ابزار" : "بانک ابزار و مصالح",
              labelEn: loc === "office_header" ? "Tool Bank" : "Tool & Quick Bank",
              href: "/tool-bank",
              bgColor: "#d8d9da",
              kind: "block",
              fillIndicator: false,
              order: loc === "office_header" ? 3 : 1,
              isActive: true,
            },
          });
        }
      }
    }

    // ── Step 5: Ensure Default Course Exams for Published Courses Missing One ──
    const coursesNeedingExam = await db.course.findMany({
      where: { published: true, exam: { is: null } },
      select: { id: true, slug: true, title: true, titleEn: true },
    });
    let examsCreated = 0;
    for (const c of coursesNeedingExam) {
      const tpl = COURSE_EXAM_TEMPLATES[c.slug];
      const title = tpl?.title ?? `آزمون پایان دوره: ${c.title}`;
      const titleEn = tpl?.titleEn ?? `Final Exam: ${c.titleEn || c.title}`;
      const description =
        tpl?.description ??
        `ارزیابی نهایی مهارت‌های کلیدی دوره ${c.title} — با کسب حداقل ۷۰٪ نمره، گواهینامه رسمی با کد اعتبارسنجی صادر می‌شود.`;
      const descriptionEn =
        tpl?.descriptionEn ??
        `Final assessment for ${c.titleEn || c.title}. Achieve 70% or higher to earn your verifiable completion certificate.`;
      const questions =
        tpl?.questions ?? buildGenericCourseQuestions(c.title, c.titleEn || c.title);

      await db.courseExam.create({
        data: {
          courseId: c.id,
          title,
          titleEn,
          description,
          descriptionEn,
          passingScore: 70,
          durationMins: 20,
          maxAttempts: 3,
          requireCourseCompletion: true,
          minProgressPercent: 70,
          isPublished: true,
          questions: {
            create: questions.map((q, idx) => ({
              order: idx + 1,
              prompt: q.prompt,
              promptEn: q.promptEn,
              optionsJson: JSON.stringify(q.options),
              correctOptionId: q.correctOptionId,
              explanation: q.explanation,
              explanationEn: q.explanationEn,
              points: 1,
            })),
          },
        },
      });
      examsCreated += 1;
    }

    // ── Step 6: Persist Fingerprint & Sync Summary ──
    const durationMs = Date.now() - startedAt;
    const summaryFa = `همگام‌سازی محتوا (${effectiveMode}): ${coursesCreated} دوره جدید، ${coursesUpdated} دوره بروز، ${postsCreated + postsUpdated} مقاله، ${sessionsScheduled} نوبت کلاسی، ${examsCreated} آزمون جدید.`;
    const summaryEn = `Catalog synced (${effectiveMode}): ${coursesCreated} created, ${coursesUpdated} updated courses, ${postsCreated + postsUpdated} articles, ${sessionsScheduled} sessions, ${examsCreated} new exams.`;

    await db.systemUpdateConfig.update({
      where: { id: cfg.id },
      data: {
        lastSyncedSeedHash: seedHash,
        lastCatalogSyncAt: new Date(),
        lastCatalogSyncSummary: summaryFa.slice(0, 300),
      },
    });
    writeSeedHashMarker(root, seedHash);

    log(`[sync-catalog] ${summaryFa}`);

    return {
      ok: true,
      skipped: false,
      mode: effectiveMode,
      seedHash,
      coursesCreated,
      coursesUpdated,
      deprecatedUnpublished,
      sessionsScheduled,
      postsCreated,
      postsUpdated,
      pagesSynced,
      quickBankSourcesSynced: SEED_QUICK_BANK_SOURCES.length,
      quickBankItemsSynced: SEED_QUICK_BANK_ITEMS.length,
      examsCreated,
      durationMs,
      summaryFa,
      summaryEn,
    };
  } finally {
    await db.$disconnect();
  }
}

if (path.basename(process.argv[1] || "") === "sync-catalog.ts") {
  const cli = parseCliArgs(process.argv.slice(2));
  runCatalogSync({
    root: cli.root,
    modeOverride: cli.modeOverride,
    ifChanged: cli.ifChanged,
    force: cli.force,
    logProgress: !cli.json,
  })
    .then((res) => {
      if (cli.json) {
        process.stdout.write(`${JSON.stringify(res)}\n`);
      } else {
        console.log(`✅ ${res.summaryFa}`);
      }
      process.exit(0);
    })
    .catch((err) => {
      const message = err instanceof Error ? err.message : String(err);
      if (cli.json) {
        process.stdout.write(`${JSON.stringify({ ok: false, error: message })}\n`);
      } else {
        console.error("[sync-catalog] Failed:", err);
      }
      process.exit(1);
    });
}
