import { db } from "@/lib/db";
import {
  COURSE_EXAM_TEMPLATES,
  buildGenericCourseQuestions,
} from "@/lib/exam-seed-data";

export async function ensureDefaultCourseExams() {
  const courses = await db.course.findMany({
    where: { published: true },
    select: {
      id: true,
      slug: true,
      title: true,
      titleEn: true,
      exam: { select: { id: true } },
    },
  });

  for (const c of courses) {
    if (c.exam) continue;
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
  }
}
