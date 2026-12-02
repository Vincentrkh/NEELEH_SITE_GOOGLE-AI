import type { Metadata } from "next";
import { db } from "@/lib/db";
import { SandboxConsole } from "@/components/sandbox-console";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sandbox Test API | Neeleh Academy",
  description:
    "Isolated Sandbox Test Environment and Student API Console for Neeleh Architecture Academy.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function SandboxPage() {
  const firstCourse = await db.course.findFirst({
    where: { published: true },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
    select: { slug: true },
  });

  return <SandboxConsole firstCourseSlug={firstCourse?.slug ?? "autocad-phase2"} />;
}
