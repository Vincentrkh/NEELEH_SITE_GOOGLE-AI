import { NextResponse } from "next/server";

function escapePdfText(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function buildExecutiveGuidePdf(): Buffer {
  const lines = [
    "NEELEH ARCHITECTURE ACADEMY - AI-NATIVE ARCHITECT PLAYBOOK",
    "Damghan Studio | Sat-Wed 08:30-13:30 | Focused 5-6 Seat Cohorts",
    "--------------------------------------------------------------------",
    "CHAPTER 1: AI Concept Generation & Massing Exploration",
    " - Use constrained architectural prompts (massing, tectonic grid, daylight)",
    " - Pair Midjourney / Flux / ComfyUI passes with real site setbacks",
    "CHAPTER 2: AI + BIM Synchronization (Revit / OpenBIM IFC)",
    " - Translate early AI massing studies into parameterized Revit families",
    " - Enforce LOD 200-350 discipline checks and clash coordination",
    "CHAPTER 3: Prompt & ControlNet Engineering for Architects",
    " - Lock spatial geometry with depth, canny edge, and section elevation maps",
    "CHAPTER 4: Studio Workflow Automation (Grasshopper, Python, n8n)",
    " - Eliminate repetitive BOQ scheduling, sheet naming, and QA checklists",
    "CHAPTER 5: Structural, Energy & Code Feasibility Audit",
    " - Validate AI proposals against Iranian National Building Codes & span limits",
    "CHAPTER 6: Career & Studio Implementation Roadmap",
    " - Cohort tracks: Tier 1 BIM -> Tier 2 Rhino/Render -> Tier 3 AI Studio",
    "--------------------------------------------------------------------",
    "Contact & Enrollment: /courses/ | Organizational B2B Pilots: /b2b/",
  ];

  const streamOps = [
    "BT",
    "/F1 13 Tf",
    "48 770 Td",
    `(${escapePdfText(lines[0])}) Tj`,
    "/F1 10 Tf",
    "0 -20 Td",
    `(${escapePdfText(lines[1])}) Tj`,
    "0 -16 Td",
    `(${escapePdfText(lines[2])}) Tj`,
    ...lines.slice(3).flatMap((line) => ["0 -16 Td", `(${escapePdfText(line)}) Tj`]),
    "ET",
  ].join("\n");

  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamOps, "utf8")} >>\nstream\n${streamOps}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (const off of offsets) {
    pdf += `${String(off).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, "utf8");
}

/** GET /api/resources/ai-native-guide/ — Serve standalone AI-Native Architect checklist PDF */
export async function GET() {
  const pdfBuffer = buildExecutiveGuidePdf();
  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="neeleh-ai-native-architect-guide.pdf"',
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
