import { NextRequest } from "next/server";
import { handleSectionLeadSubmission } from "@/lib/lead-submission";

/** POST /api/office-inquiries — ثبت درخواست پروژه، BIM و همکاری دفتر معماری نیله */
export async function POST(req: NextRequest) {
  return handleSectionLeadSubmission(req, "office");
}
