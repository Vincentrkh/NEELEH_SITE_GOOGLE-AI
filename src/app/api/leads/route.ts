import { NextRequest } from "next/server";
import { handleSectionLeadSubmission } from "@/lib/lead-submission";

/** POST /api/leads — فرم مشاوره رایگان و درخواست تماس آکادمی نیله */
export async function POST(req: NextRequest) {
  return handleSectionLeadSubmission(req, "academy");
}
