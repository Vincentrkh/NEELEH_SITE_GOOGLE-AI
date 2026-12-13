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

const updateProjectSchema = z.object({
  titleFa: z.string().trim().min(2).max(160).optional(),
  titleEn: z.string().trim().max(160).optional(),
  slug: z.string().trim().min(2).max(160).optional(),
  discipline: z.enum(OFFICE_DISCIPLINES).optional(),
  status: z.enum(OFFICE_PROJECT_STATUSES).optional(),
  clientFa: z.string().trim().max(160).optional(),
  clientEn: z.string().trim().max(160).optional(),
  locationFa: z.string().trim().max(160).optional(),
  locationEn: z.string().trim().max(160).optional(),
  year: z.string().trim().max(24).optional(),
  areaSqm: z.string().trim().max(64).optional(),
  lodLevel: z.string().trim().max(64).nullable().optional(),
  softwareStack: z.string().trim().max(200).optional(),
  artworkKey: z.string().trim().max(32).optional(),
  coverImageUrl: z.string().trim().max(500).nullable().optional(),
  summaryFa: z.string().trim().max(2000).optional(),
  summaryEn: z.string().trim().max(2000).optional(),
  challengeFa: z.string().trim().max(3000).optional(),
  challengeEn: z.string().trim().max(3000).optional(),
  solutionFa: z.string().trim().max(3000).optional(),
  solutionEn: z.string().trim().max(3000).optional(),
  deliverablesFa: z.string().trim().max(4000).optional(),
  deliverablesEn: z.string().trim().max(4000).optional(),
  galleryJson: z.string().max(150000).optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
});

async function requireOfficeStaff() {
  const user = await getCurrentUser();
  const allowed = Boolean(
    user && (user.roles.includes("ADMIN") || user.roles.includes("EDITOR")),
  );
  return allowed ? user : null;
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await requireOfficeStaff();
  if (!user) {
    return NextResponse.json(
      { error: await apiMsg("دسترسی مجاز نیست", "Not authorized") },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  const existing = await db.officeProject.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json(
      { error: await apiMsg("پروژه پیدا نشد", "Project not found") },
      { status: 404 },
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

  const parsed = updateProjectSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: await apiMsg("اطلاعات پروژه معتبر نیست", "Invalid project fields"),
        details: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  const d = parsed.data;
  let nextSlug: string | undefined;
  if (typeof d.slug === "string" && d.slug.trim()) {
    const clean = slugifyProjectTitle(d.slug);
    const conflict = await db.officeProject.findFirst({
      where: { slug: clean, id: { not: id } },
    });
    if (conflict) {
      return NextResponse.json(
        { error: await apiMsg("این اسلاگ قبلاً ثبت شده است", "Slug already exists") },
        { status: 409 },
      );
    }
    nextSlug = clean;
  }

  const project = await db.officeProject.update({
    where: { id },
    data: {
      ...(nextSlug ? { slug: nextSlug } : {}),
      ...(d.titleFa !== undefined ? { titleFa: d.titleFa } : {}),
      ...(d.titleEn !== undefined ? { titleEn: d.titleEn || d.titleFa || existing.titleEn } : {}),
      ...(d.discipline !== undefined ? { discipline: d.discipline } : {}),
      ...(d.status !== undefined ? { status: d.status } : {}),
      ...(d.clientFa !== undefined ? { clientFa: d.clientFa } : {}),
      ...(d.clientEn !== undefined ? { clientEn: d.clientEn } : {}),
      ...(d.locationFa !== undefined ? { locationFa: d.locationFa } : {}),
      ...(d.locationEn !== undefined ? { locationEn: d.locationEn } : {}),
      ...(d.year !== undefined ? { year: d.year } : {}),
      ...(d.areaSqm !== undefined ? { areaSqm: d.areaSqm } : {}),
      ...(d.lodLevel !== undefined ? { lodLevel: d.lodLevel?.trim() || null } : {}),
      ...(d.softwareStack !== undefined ? { softwareStack: d.softwareStack } : {}),
      ...(d.artworkKey !== undefined ? { artworkKey: d.artworkKey } : {}),
      ...(d.coverImageUrl !== undefined
        ? { coverImageUrl: d.coverImageUrl?.trim() || null }
        : {}),
      ...(d.summaryFa !== undefined ? { summaryFa: d.summaryFa } : {}),
      ...(d.summaryEn !== undefined ? { summaryEn: d.summaryEn } : {}),
      ...(d.challengeFa !== undefined ? { challengeFa: d.challengeFa } : {}),
      ...(d.challengeEn !== undefined ? { challengeEn: d.challengeEn } : {}),
      ...(d.solutionFa !== undefined ? { solutionFa: d.solutionFa } : {}),
      ...(d.solutionEn !== undefined ? { solutionEn: d.solutionEn } : {}),
      ...(d.deliverablesFa !== undefined ? { deliverablesFa: d.deliverablesFa } : {}),
      ...(d.deliverablesEn !== undefined ? { deliverablesEn: d.deliverablesEn } : {}),
      ...(d.galleryJson !== undefined ? { galleryJson: d.galleryJson } : {}),
      ...(d.featured !== undefined ? { featured: d.featured } : {}),
      ...(d.published !== undefined ? { published: d.published } : {}),
      ...(d.sortOrder !== undefined ? { sortOrder: d.sortOrder } : {}),
    },
  });

  revalidatePath("/portfolio");
  revalidatePath(`/portfolio/${project.slug}`);
  revalidatePath("/");

  return NextResponse.json({ project });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await requireOfficeStaff();
  if (!user) {
    return NextResponse.json(
      { error: await apiMsg("دسترسی مجاز نیست", "Not authorized") },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  await db.officeProject.delete({ where: { id } }).catch(() => null);

  revalidatePath("/portfolio");
  revalidatePath("/");

  return NextResponse.json({ ok: true });
}
