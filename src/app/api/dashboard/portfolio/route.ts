import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { apiMsg } from "@/lib/i18n";
import {
  OFFICE_DISCIPLINES,
  OFFICE_PROJECT_STATUSES,
  slugifyProjectTitle,
} from "@/lib/office-portfolio";
import { ensureOfficePortfolioSeeded } from "@/lib/office-portfolio-seed";

const createProjectSchema = z.object({
  titleFa: z.string().trim().min(2).max(160),
  titleEn: z.string().trim().max(160).optional().default(""),
  slug: z.string().trim().max(160).optional().default(""),
  discipline: z.enum(OFFICE_DISCIPLINES).optional().default("BIM"),
  status: z.enum(OFFICE_PROJECT_STATUSES).optional().default("COMPLETED"),
  clientFa: z.string().trim().max(160).optional().default(""),
  clientEn: z.string().trim().max(160).optional().default(""),
  locationFa: z.string().trim().max(160).optional().default(""),
  locationEn: z.string().trim().max(160).optional().default(""),
  year: z.string().trim().max(24).optional().default("۱۴۰۳"),
  areaSqm: z.string().trim().max(64).optional().default(""),
  lodLevel: z.string().trim().max(64).nullable().optional().default(null),
  softwareStack: z.string().trim().max(200).optional().default(""),
  artworkKey: z.string().trim().max(32).optional().default("revit"),
  coverImageUrl: z.string().trim().max(500).nullable().optional().default(null),
  summaryFa: z.string().trim().max(2000).optional().default(""),
  summaryEn: z.string().trim().max(2000).optional().default(""),
  challengeFa: z.string().trim().max(3000).optional().default(""),
  challengeEn: z.string().trim().max(3000).optional().default(""),
  solutionFa: z.string().trim().max(3000).optional().default(""),
  solutionEn: z.string().trim().max(3000).optional().default(""),
  deliverablesFa: z.string().trim().max(4000).optional().default(""),
  deliverablesEn: z.string().trim().max(4000).optional().default(""),
  galleryJson: z.string().max(150000).optional().default("{}"),
  featured: z.boolean().optional().default(false),
  published: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).max(9999).optional().default(0),
});

async function requireOfficeStaff() {
  const user = await getCurrentUser();
  const allowed = Boolean(
    user && (user.roles.includes("ADMIN") || user.roles.includes("EDITOR")),
  );
  return allowed ? user : null;
}

export async function GET() {
  const user = await requireOfficeStaff();
  if (!user) {
    return NextResponse.json(
      { error: await apiMsg("دسترسی مجاز نیست", "Not authorized") },
      { status: 403 },
    );
  }

  await ensureOfficePortfolioSeeded();
  const projects = await db.officeProject.findMany({
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { updatedAt: "desc" }],
  });

  return NextResponse.json({ projects });
}

export async function POST(req: NextRequest) {
  const user = await requireOfficeStaff();
  if (!user) {
    return NextResponse.json(
      { error: await apiMsg("دسترسی مجاز نیست", "Not authorized") },
      { status: 403 },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: await apiMsg("درخواست نامعتبر است", "Invalid JSON body") },
      { status: 400 },
    );
  }

  const parsed = createProjectSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: await apiMsg("اطلاعات پروژه معتبر نیست", "Invalid project fields"),
        details: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const baseSlug = slugifyProjectTitle(data.slug || data.titleEn || data.titleFa);
  let uniqueSlug = baseSlug;
  let suffix = 2;
  while (await db.officeProject.findUnique({ where: { slug: uniqueSlug } })) {
    uniqueSlug = `${baseSlug}-${suffix++}`;
  }

  const project = await db.officeProject.create({
    data: {
      slug: uniqueSlug,
      titleFa: data.titleFa,
      titleEn: data.titleEn || data.titleFa,
      discipline: data.discipline,
      status: data.status,
      clientFa: data.clientFa,
      clientEn: data.clientEn || data.clientFa,
      locationFa: data.locationFa,
      locationEn: data.locationEn || data.locationFa,
      year: data.year,
      areaSqm: data.areaSqm,
      lodLevel: data.lodLevel?.trim() || null,
      softwareStack: data.softwareStack,
      artworkKey: data.artworkKey || "revit",
      coverImageUrl: data.coverImageUrl?.trim() || null,
      summaryFa: data.summaryFa,
      summaryEn: data.summaryEn || data.summaryFa,
      challengeFa: data.challengeFa,
      challengeEn: data.challengeEn || data.challengeFa,
      solutionFa: data.solutionFa,
      solutionEn: data.solutionEn || data.solutionFa,
      deliverablesFa: data.deliverablesFa,
      deliverablesEn: data.deliverablesEn || data.deliverablesFa,
      galleryJson: data.galleryJson || "{}",
      featured: data.featured,
      published: data.published,
      sortOrder: data.sortOrder,
    },
  });

  revalidatePath("/portfolio");
  revalidatePath(`/portfolio/${project.slug}`);
  revalidatePath("/");

  return NextResponse.json({ project }, { status: 201 });
}
