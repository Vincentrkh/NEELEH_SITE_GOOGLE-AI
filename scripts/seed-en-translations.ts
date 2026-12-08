/**
 * Seed ترجمه‌های انگلیسی محتوا — ۲۷ دوره کاتالوگ AI-Ready نیله، دسته‌بندی‌ها و برچسب‌ها
 * اجرا: bun scripts/seed-en-translations.ts   (idempotent — فقط فیلدهای *En را آپدیت می‌کند)
 */
import path from "node:path";
import { PrismaClient } from "@prisma/client";

export type CourseEnSeed = {
  slug: string;
  titleEn: string;
  categoryEn: string;
  tagsEn: string[];
  descriptionEn: string;
  aboutEn: string;
  outputsEn: string[];
  prereqsEn: string;
};

export const COURSE_EN: CourseEnSeed[] = [
  {
    slug: "architecture-for-life-studio",
    titleEn: "Architecture for Life Design Studio (Site, Human Scale & Spatial Experience)",
    categoryEn: "Architecture, Life & Context",
    tagsEn: ["Flagship Identity", "Design for Life", "P1", "Studio"],
    descriptionEn:
      "Tool-agnostic design studio from site reading and solar geometry to human-scale spatial programming, adaptive layouts, and lived-experience critique.",
    aboutEn:
      "Neeleh's foundational architectural identity course: rather than starting with software, every spatial decision responds to sunlight, microclimate, neighborhood context, circulation rituals, and buildable human comfort. Includes both guided conceptual critiques and a complete defended residential design project.",
    outputsEn: [
      "Integrated Project: Residential house designed around user rituals, site context, daylight, and climate",
      "Site analysis diagrams, functional zoning matrices, section/light studies, and spatial storyboards",
    ],
    prereqsEn: "No software required — open to architecture students, graduates, and spatial designers",
  },
  {
    slug: "autocad-phase2",
    titleEn: "Architectural AutoCAD & Phase-2 Documentation (Beginner to Pro)",
    categoryEn: "Drafting & Technical Documentation",
    tagsEn: ["3-Tier Track", "Phase 2", "P1", "AutoCAD"],
    descriptionEn:
      "Three-tier AutoCAD / GstarCAD track from accurate residential drafting and Dynamic Blocks to Phase-2 executive details, Sheet Sets, and technical office handoff.",
    aboutEn:
      "Covers Beginner precision drafting, layers, and PDF plotting; Intermediate Dynamic Blocks, Attributes, Xrefs, and Annotative Sheet Sets; Pro coordinated Phase-2 executive details, Script/Action Macro automation, and QA/QC checklists.",
    outputsEn: [
      "Beginner Capstone: Dimensioned residential floor plan in DWG & PDF",
      "Intermediate Capstone: Residential Phase-1 package with plans, elevations, sections & layouts",
      "Pro Capstone: Complete Phase-2 construction drawing set with office standards",
    ],
    prereqsEn: "Beginner: Basic plan reading | Intermediate: Base AutoCAD | Pro: Intermediate AutoCAD",
  },
  {
    slug: "phase2-working-drawings",
    titleEn: "Architectural Phase-2 Working Drawings & Construction Detailing",
    categoryEn: "Drafting & Technical Documentation",
    tagsEn: ["3-Tier Track", "Phase 2", "Detailing", "P2"],
    descriptionEn:
      "Tool-agnostic construction documentation mastery: wall/parapet/stair envelope sections, waterproofing, interior wet-area & millwork sheets, and multi-discipline QA/QC.",
    aboutEn:
      "Bridges schematic design and the construction site by grounding drawings in material assemblies, thermal envelopes, moisture control, structural/MEP shaft coordination, accessibility/safety codes, and tender-ready technical documentation.",
    outputsEn: [
      "Core residential wall, roof parapet, waterproofing, and stair detail drawings",
      "Multi-discipline coordinated Phase-2 working drawings and finish/opening schedules",
    ],
    prereqsEn: "Basic architectural plan reading and construction awareness",
  },
  {
    slug: "revit-bim",
    titleEn: "Revit Architecture & Building Information Modeling (BIM)",
    categoryEn: "BIM, Coordination & OpenBIM",
    tagsEn: ["3-Tier Track", "BIM", "P1", "Flagship"],
    descriptionEn:
      "Neeleh's flagship BIM track: from BIM fundamentals, Levels/Grids, and architectural elements to parametric Families, View Templates, Worksharing, and IFC delivery.",
    aboutEn:
      "Three progressive tiers taking students from clean BIM modeling and live Schedules/Tags through custom parametric Families, office Templates, Shared Parameters, multi-discipline Worksharing, and clean OpenBIM IFC 4.3 handoff.",
    outputsEn: [
      "Beginner Capstone: Two-story residential BIM model with plans and sections",
      "Intermediate Capstone: Three-story project with custom parametric Families & complete schedules",
      "Pro Capstone: Office Template, Worksharing coordinated model & IFC 4.3 delivery",
    ],
    prereqsEn: "Beginner: Plan reading | Intermediate: Base Revit modeling | Pro: Intermediate Revit",
  },
  {
    slug: "openbim-qa-control",
    titleEn: "OpenBIM & Intelligent Model QA/QC (IFC, IDS 1.0, BCF & Bonsai)",
    categoryEn: "BIM, Coordination & OpenBIM",
    tagsEn: ["OpenBIM", "IFC & IDS", "BCF", "P2"],
    descriptionEn:
      "Vendor-neutral BIM coordination and automated quality assurance using buildingSMART IFC 4.3, machine-readable IDS 1.0 rules, BCF issue tracking, and openCDE workflows.",
    aboutEn:
      "Replaces tool-locked coordination with enduring OpenBIM competencies aligned with ISO 19650 and buildingSMART standards. Master authoring Information Delivery Specifications (IDS 1.0), auditing federated IFC models in Bonsai/IfcOpenShell, clustering BCF coordination issues, and running accountable AI-assisted QA summaries.",
    outputsEn: [
      "Federated multi-discipline IFC package verified against custom IDS 1.0 rules",
      "Structured BCF coordination issue log, BEP deliverable, and QA/QC audit report",
    ],
    prereqsEn: "Working familiarity with Revit or Archicad BIM modeling fundamentals",
  },
  {
    slug: "revit-structure",
    titleEn: "Revit Structure BIM (Concrete/Steel Framing, Rebar & Shop Drawings)",
    categoryEn: "BIM, Coordination & OpenBIM",
    tagsEn: ["3-Tier Track", "Structural BIM", "Shop Drawings", "P3"],
    descriptionEn:
      "Structural BIM engineering in Revit: steel & concrete framing, precision Rebar Sets, shop drawings, Warning Audits, Copy/Monitor coordination & IFC handoff.",
    aboutEn:
      "Structural companion to Revit Architecture covering Structural Templates, framing & foundations, detailed Rebar reinforcement schedules and shop drawings, Warning Audits, Copy/Monitor coordination, and IFC delivery.",
    outputsEn: [
      "Reinforced concrete and steel framing BIM model with bar bending schedules",
      "Coordinated Structural BIM package with Copy/Monitor clash checks and IFC export",
    ],
    prereqsEn: "Base Revit familiarity and structural engineering/drafting fundamentals",
  },
  {
    slug: "dynamo-revit",
    titleEn: "Dynamo for Revit BIM Automation (Visual Scripting, Excel Sync & Python API)",
    categoryEn: "BIM, Coordination & OpenBIM",
    tagsEn: ["3-Tier Track", "BIM Automation", "Dynamo", "P3"],
    descriptionEn:
      "Automate repetitive Revit workflows: batch parameter control, automated View/Sheet creation, Excel/CSV data sync, Python Nodes with Revit API & QA/QC.",
    aboutEn:
      "Equips BIM coordinators and technical offices to build reproducible automation graphs, synchronize Revit schedules bidirectionally with Excel/CSV, write Python Nodes accessing the Revit API, and deploy studio QA/QC packages.",
    outputsEn: [
      "Automated View/Sheet creator and bidirectional Revit-to-Excel synchronization graph",
      "Studio-deployable Python Node QA/QC naming and parameter audit package",
    ],
    prereqsEn: "Working Revit parameter & documentation experience",
  },
  {
    slug: "archicad-bim",
    titleEn: "Archicad BIM (Architectural Modeling, Complex Profiles & Teamwork)",
    categoryEn: "BIM, Coordination & OpenBIM",
    tagsEn: ["3-Tier Track", "Archicad", "BIM", "P3"],
    descriptionEn:
      "Agile architectural BIM workflow in Archicad: from Stories and base elements to Complex Profiles, Interactive Schedules, BIMcloud Teamwork, and IFC/BCF.",
    aboutEn:
      "Full 3-tier Archicad curriculum covering Navigator and Stories, layered Complex Profiles, Morph/Curtain Walls, Interactive Schedules, Graphic Overrides, Hotlinks, BIMcloud Teamwork, and seamless IFC/BCF interoperability.",
    outputsEn: [
      "Complete Archicad building model with Interactive Schedules and published layout book",
      "Studio Template and coordinated Teamwork/IFC-BCF project package",
    ],
    prereqsEn: "Architectural drawing familiarity and BIM fundamentals",
  },
  {
    slug: "interior-design",
    titleEn: "Architectural Interior Design (Living Ergonomics, Lighting & Millwork)",
    categoryEn: "Architecture, Life & Context",
    tagsEn: ["3-Tier Track", "Interior Design", "P1", "Project-based"],
    descriptionEn:
      "Comprehensive interior design studio from spatial psychology, 12 styles, color & lighting layers to ergonomics, material boards, bespoke millwork details, and BOQ.",
    aboutEn:
      "Structured around real client interviews, daily living habits, acoustic/visual comfort, kitchen & circulation ergonomics, layered ambient/task/accent lighting, custom cabinetry shop detailing, and budget-aligned execution.",
    outputsEn: [
      "Complete residential interior redesign grounded in user interviews, comfort & budget",
      "Ergonomic furniture plans, lighting scenarios, material boards & millwork details",
    ],
    prereqsEn: "Spatial awareness and architectural plan reading",
  },
  {
    slug: "climate-comfort-sustainable-design",
    titleEn: "Climate, Thermal Comfort & Passive Sustainable Architecture",
    categoryEn: "Architecture, Life & Context",
    tagsEn: ["Sustainable Design", "Climate & Comfort", "P2", "Signature"],
    descriptionEn:
      "Translate climate data and human thermal comfort into architectural orientation, shading geometry, natural cross/stack ventilation, and low-carbon envelopes.",
    aboutEn:
      "Bridges environmental science and architectural form-making using psychrometric comfort zones, solar azimuth angles, passive cooling/heating strategies, daylight glare control, and regionally adapted low-carbon materials.",
    outputsEn: [
      "Climate-optimized house redesign with orientation, shading, ventilation, and material strategy",
      "Sun-path, psychrometric comfort, and envelope comparison dossier",
    ],
    prereqsEn: "Architectural design fundamentals",
  },
  {
    slug: "landscape-outdoor-design",
    titleEn: "Landscape & Outdoor Spatial Design (Microclimate, Ecology & Water)",
    categoryEn: "Architecture, Life & Context",
    tagsEn: ["Landscape Design", "Microclimate", "P2", "3-Tier"],
    descriptionEn:
      "Design outdoor living environments around circulation, microclimatic shade, xeric native ecology, stormwater bioswales, and long-term maintenance.",
    aboutEn:
      "Integrates topography, stormwater harvesting, canopy shade modeling, permeable hardscaping, xeriscape plant selection, and human-scale outdoor pauses to transform residential courtyards and gardens into resilient living ecosystems.",
    outputsEn: [
      "Residential courtyard & outdoor living masterplan with grading, drainage, shade & planting layers",
    ],
    prereqsEn: "Basic site plan reading",
  },
  {
    slug: "urban-design-public-spaces",
    titleEn: "Urban Design & Inclusive Public Spaces (Human Scale & Placemaking)",
    categoryEn: "Architecture, Life & Context",
    tagsEn: ["Urban Design", "Public Realm", "P2", "Studio"],
    descriptionEn:
      "Analyze citizen behavior and street microclimates to design inclusive, legible, accessible, and vibrant public plazas and neighborhood corridors.",
    aboutEn:
      "Applies field observation of pedestrian desire lines, active frontages, universal 1:12 accessibility, shaded seating, and night lighting to revitalize urban public spaces around real community use.",
    outputsEn: [
      "Public plaza redesign dossier covering accessibility, shade, safety, active edges & placemaking",
    ],
    prereqsEn: "Architectural design or urban studies background",
  },
  {
    slug: "heritage-adaptive-reuse",
    titleEn: "Heritage Conservation & Adaptive Reuse Architecture",
    categoryEn: "Architecture, Life & Context",
    tagsEn: ["Heritage", "Adaptive Reuse", "P2", "Specialty"],
    descriptionEn:
      "Evaluate historic significance, structural/moisture pathology, and reversible contemporary interventions anchored in Venice & Burra conservation charters.",
    aboutEn:
      "Trains architects to read historic masonry, vaults, and spatial values, diagnose decay pathologies, respect minimal intervention and reversibility charters, and adapt worthy historic buildings for vibrant cultural or civic programs.",
    outputsEn: [
      "Adaptive reuse proposal converting a historic structure into a cultural/community venue with reversible interventions",
    ],
    prereqsEn: "Architectural history, building technology & design basics",
  },
  {
    slug: "sketchup-modeling",
    titleEn: "Architectural SketchUp & 3D Presentation (Massing to LayOut)",
    categoryEn: "Spatial Modeling, Blender & Visualization",
    tagsEn: ["3-Tier Track", "3D Modeling", "P1", "SketchUp"],
    descriptionEn:
      "Rapid 3D architectural massing and testing workflow in SketchUp from clean DWG imports and Outliner discipline to Sandbox terrain and LayOut sheets.",
    aboutEn:
      "Builds clean Group/Component hierarchies, DWG-to-3D volume modeling, sightline and courtyard daylight testing, Sandbox topography, Proxy scene optimization, and crisp vector/raster 2D presentation packs in LayOut.",
    outputsEn: [
      "Structured 3D residential massing model with courtyard, openings, sightlines & LayOut sheets",
    ],
    prereqsEn: "Architectural plan reading basics",
  },
  {
    slug: "blender-architecture",
    titleEn: "Blender for Architecture & Spatial Design (12-Module Flagship Pipeline)",
    categoryEn: "Spatial Modeling, Blender & Visualization",
    tagsEn: ["Flagship Track", "Blender-first", "12 Modules", "P1"],
    descriptionEn:
      "Neeleh's 12-module strategic open-source pipeline: Blender 5.2 LTS architectural modeling, Geometry Nodes, PBR materials, Cycles/EEVEE lighting, Compositor, Bonsai OpenBIM, bpy scripting & AI bridge.",
    aboutEn:
      "Designed as the studio backbone eliminating proprietary render lock-in. Across 12 progressive modules, master CAD/DWG import and precise Blender 5.2 LTS architectural modeling, reusable Asset Libraries, procedural Geometry Nodes facades, physically accurate Cycles & real-time EEVEE lighting, non-destructive Compositor post-production, Blender Python (bpy) automation, Bonsai (IfcOpenShell) IFC-native workflows, and controlled ComfyUI AI integration.",
    outputsEn: [
      "Integrated Project: Complete editable house model with Geometry Nodes assets, PBR shaders & Cycles/EEVEE scenes",
      "Native Bonsai IFC architectural export & documented Python/ComfyUI production pipeline",
    ],
    prereqsEn: "Architectural design basics — starts from zero in Blender 5.2 LTS",
  },
  {
    slug: "max-vray-to-blender-workshop",
    titleEn: "3ds Max & V-Ray to Blender Cycles Migration Workshop",
    categoryEn: "Spatial Modeling, Blender & Visualization",
    tagsEn: ["Transition Workshop", "Blender", "Cycles", "P3"],
    descriptionEn:
      "Focused 2-module bridge workshop for studios and artists migrating legacy 3ds Max / V-Ray scenes into open, modular Blender Cycles/EEVEE pipelines.",
    aboutEn:
      "Audit incompatible modifiers and VRayMtl shaders, convert scenes cleanly via FBX/USD/glTF, rebuild PBR node trees with Principled BSDF and Nishita physical sky in Blender Cycles, and benchmark render parity.",
    outputsEn: [
      "Migrated Blender (.blend) scene matching or surpassing legacy V-Ray lighting/materials plus QA parity report",
    ],
    prereqsEn: "Existing 3ds Max / V-Ray project experience",
  },
  {
    slug: "building-performance-simulation",
    titleEn: "Building Performance & Climate Simulation (Ladybug, Honeybee & Carbon)",
    categoryEn: "Architecture, Life & Context",
    tagsEn: ["Performance Sim", "Ladybug & Honeybee", "P2", "Daylight & Energy"],
    descriptionEn:
      "Evidence-based simulation workflow with Ladybug Tools and Honeybee (Radiance daylight, OpenStudio/EnergyPlus EUI, comfort & embodied carbon comparison).",
    aboutEn:
      "Empowers architects to simulate solar radiation, EN 17037 / IES sDA & ASE daylighting with Radiance, annual energy consumption (EnergyPlus), and carbon trade-offs—and document design assumptions cleanly with optional AI result summarization.",
    outputsEn: [
      "Quantitative climate & performance dossier comparing two residential design scenarios with verified metrics",
    ],
    prereqsEn: "Architectural design & basic Rhino/Grasshopper orientation",
  },
  {
    slug: "ai-concept-studio",
    titleEn: "AI Architectural Concept Studio (Controlled ComfyUI & 3D Round-Trip)",
    categoryEn: "Architecture, Life & Context",
    tagsEn: ["Concept Design", "AI Workflow", "ComfyUI", "P2"],
    descriptionEn:
      "Turn briefs and site constraints into controlled concept variants using versioned ComfyUI ControlNet workflows—and round-trip selected options back to editable CAD/BIM.",
    aboutEn:
      "Rejects superficial AI slot-machine renders: begins with site brief and spatial criteria, runs depth/edge-conditioned ComfyUI workflows for reproducible exploration, scores 3 options in a decision matrix, and rebuilds the chosen option into editable 3D models (Blender/SketchUp/Revit/Enscape).",
    outputsEn: [
      "Three brief-grounded concept variants, quantitative decision matrix, editable 3D model & image QA log",
    ],
    prereqsEn: "Architectural design fundamentals",
  },
  {
    slug: "lumion-rendering",
    titleEn: "Lumion Architectural Visualization, Landscape & Walkthroughs",
    categoryEn: "Spatial Modeling, Blender & Visualization",
    tagsEn: ["3-Tier Track", "Lumion", "Landscape Render", "P2"],
    descriptionEn:
      "Rapid exterior, landscape, and animated storytelling in Lumion via LiveSync, Real Skies, Mass Placement vegetation, Camera Paths, and 360 VR packages.",
    aboutEn:
      "Covers model scaling and LiveSync with Revit/SketchUp/Rhino, displacement materials, terrain & landscape choreography, atmospheric Real Skies, coherent walkthrough keyframes, and VR panoramas.",
    outputsEn: [
      "Complete exterior + landscaped site render series, walkthrough video & 360 VR panorama pack",
    ],
    prereqsEn: "3D architectural model access (SketchUp, Revit, Rhino, or Blender)",
  },
  {
    slug: "ai-architectural-cinema",
    titleEn: "AI Architectural Cinema & Spatial Video Storytelling (Storyboard to NLE)",
    categoryEn: "Spatial Modeling, Blender & Visualization",
    tagsEn: ["Spatial Cinema", "AI Video", "Blender VSE", "P3"],
    descriptionEn:
      "Craft coherent 30–60s architectural films combining storyboarding, camera language, keyframe AI Image-to-Video continuity, Blender VSE editing & architectural QA.",
    aboutEn:
      "Teaches durable spatial filmmaking rather than ephemeral hype: plan shot lists and rhythm, maintain geometric and material continuity across shots using hybrid 3D cameras and keyframe conditioning, edit sound & pacing in Blender VSE, and audit architectural fidelity.",
    outputsEn: [
      "Coherent 30–60s spatial experience film with storyboard, shot list, sound design & fidelity QA report",
    ],
    prereqsEn: "Visual presentation or 3D rendering familiarity",
  },
  {
    slug: "photoshop-architecture",
    titleEn: "Photoshop for Architects (Post-Production, Sheet Graphics & Portfolios)",
    categoryEn: "Spatial Modeling, Blender & Visualization",
    tagsEn: ["3-Tier Track", "Post-Production", "Board Graphics", "P2"],
    descriptionEn:
      "Non-destructive color grading, render compositing, plan/section graphic styling, analytical diagrams, and reusable studio presentation templates.",
    aboutEn:
      "Elevates architectural clarity and narrative across every deliverable: Masks, Curves/Adjustment Layers, atmosphere and entourage compositing, styled CAD/BIM plans & diagrams, and multi-page competition/portfolio layouts built with Smart Objects.",
    outputsEn: [
      "Visual presentation kit featuring user diagram, competition board, retouched render & portfolio spread",
    ],
    prereqsEn: "Basic image/render familiarity",
  },
  {
    slug: "rhino-nurbs",
    titleEn: "Rhino Advanced NURBS, SubD Modeling, VisualARQ BIM & Fabrication",
    categoryEn: "Computational Design, Automation & AI",
    tagsEn: ["3-Tier Track", "NURBS", "VisualARQ", "P2"],
    descriptionEn:
      "Precision freeform & surface architecture in Rhino: G2 curvature analysis, Make2D technical layouts, VisualARQ BIM/IFC, SubD skins, and Unroll/Nesting.",
    aboutEn:
      "Bridges complex geometry, documentation, BIM, and digital fabrication: clean CPlanes and NURBS surface continuity, Zebra/Gaussian curvature verification, Make2D sheet sets, VisualARQ IFC architecture, and unrolled laser/CNC fabrication packs.",
    outputsEn: [
      "Complex double-curved architectural shell with curvature analysis, Make2D sheets & IFC/unrolled panels",
    ],
    prereqsEn: "Geometry & architectural modeling basics",
  },
  {
    slug: "grasshopper-parametric",
    titleEn: "Computational & Parametric Design with Grasshopper (11-Module Track)",
    categoryEn: "Computational Design, Automation & AI",
    tagsEn: ["3-Tier Track", "Parametric", "11 Modules", "P2"],
    descriptionEn:
      "11-module algorithmic design mastery: Data Trees, Attractors, fabrication paneling, solar/radiation facade evaluation, optimization, and reusable Clusters.",
    aboutEn:
      "Neeleh's flagship computational architecture curriculum: builds explicit algorithmic thinking, error-free Data Tree management, responsive louver/envelope generation, daylight/visibility trade-off evaluation, constructible rationalized panel schedules, and packaged Clusters.",
    outputsEn: [
      "Parametric shading/facade generator comparing variants by daylight, view & fabrication cost",
    ],
    prereqsEn: "Basic Rhino & geometry skills",
  },
  {
    slug: "ai-architecture",
    titleEn: "AI for Architects (Prompting, Bounded Agents, API/MCP & Studio QA)",
    categoryEn: "Computational Design, Automation & AI",
    tagsEn: ["AI Workflow", "AI Literacy", "Bounded Agents", "P2"],
    descriptionEn:
      "Accountable architectural AI literacy: research verification, structured workflows, API/MCP tool integrations, document automation & bounded human-in-the-loop agents.",
    aboutEn:
      "Grounded in peer-reviewed engineering rigor: separates verifiable automation from hallucination risk, builds controlled brief/document/image pipelines, connects bounded Agents with explicit human sign-off gates via API/MCP, and establishes privacy/IP governance for offices.",
    outputsEn: [
      "Tested bounded AI assistant & governance protocol deployed for a real studio workflow",
    ],
    prereqsEn: "Architectural workflow awareness; no prior coding required",
  },
  {
    slug: "architecture-office-management",
    titleEn: "Architecture Studio Practice & Project Delivery Management",
    categoryEn: "Practice & Project Delivery Management",
    tagsEn: ["Studio Practice", "Office Business", "P2", "Delivery"],
    descriptionEn:
      "Master client briefs, fee proposals, WBS scheduling, change-order governance, risk mitigation, team communication, and professional project handoff.",
    aboutEn:
      "Equips studio founders, project architects, and technical leads with practical business governance: structuring RIBA-aligned phase deliverables, pricing scope honestly, preventing unpaid scope creep, managing consultant/client reviews, and closing projects cleanly.",
    outputsEn: [
      "End-to-end project management pack from client brief & fee proposal to WBS schedule & change log",
    ],
    prereqsEn: "Studio/office work experience or senior architecture study",
  },
  {
    slug: "excel-smart-takeoff",
    titleEn: "Applied Excel, Smart BOQ Takeoff & BIM Schedule Integration",
    categoryEn: "Practice & Project Delivery Management",
    tagsEn: ["BIM Companion", "BOQ & Takeoff", "Excel", "Applied"],
    descriptionEn:
      "Aligned with Revit/Archicad Schedules and Dynamo Excel Sync: structured 3-layer BOQ templates, cost modeling, and office financial dashboards.",
    aboutEn:
      "Connects Revit/Archicad Schedules and AutoCAD Data Extraction straight into audited 3-layer Excel workbooks (Input/Calc/Output) using Power Query, SUMIFS, XLOOKUP, and Pivot dashboards for Phase-2 and interior quantity takeoffs.",
    outputsEn: [
      "Dynamic 3-layer BOQ workbook linked to BIM schedules & bidirectional Dynamo CSV workflows",
    ],
    prereqsEn: "Basic Excel and architectural plan familiarity",
  },
  {
    slug: "b2b-automation",
    titleEn: "Office Workflow Automation, BIM/CAD Standards & B2B Delivery Systems",
    categoryEn: "Practice & Project Delivery Management",
    tagsEn: ["Pro", "For Offices", "Standardization", "B2B"],
    descriptionEn:
      "Unify AutoCAD Sheet Sets & Scripts, Revit Office Templates, Dynamo Batch QA/QC, OpenBIM IDS/BCF tracking, and governed internal AI workflows across offices.",
    aboutEn:
      "Neeleh's enterprise transformation curriculum aligning studio CAD/BIM standards, Shared Parameters, automated Dynamo QA scripts, OpenBIM IDS/BCF quality gates, and audited studio AI playbooks.",
    outputsEn: [
      "Enterprise CAD/BIM standard manual, automated Dynamo QA suite & OpenBIM BEP playbook",
    ],
    prereqsEn: "Architecture office experience; working AutoCAD or Revit familiarity",
  },
];

export const FA_TO_EN_CATEGORIES: Record<string, string> = {
  "معماری، زندگی و بستر": "Architecture, Life & Context",
  "ترسیم و مستندسازی فنی": "Drafting & Technical Documentation",
  "BIM، هماهنگی و OpenBIM": "BIM, Coordination & OpenBIM",
  "مدل‌سازی، Blender و تجسم فضایی": "Spatial Modeling, Blender & Visualization",
  "طراحی محاسباتی، اتوماسیون و AI": "Computational Design, Automation & AI",
  "مدیریت پروژه و تحویل حرفه‌ای": "Practice & Project Delivery Management",
  "آموزش": "Training",
  "صنعت": "Industry",
  "ابزارها": "Tools",
  "هوش مصنوعی": "AI",
};

async function main() {
  const db = new PrismaClient();
  try {
    console.log("🌱 شروع seed ترجمه‌های انگلیسی (۲۷ دوره کاتالوگ جدید)...\n");

    let coursesUpdated = 0;
    for (const c of COURSE_EN) {
      const existing = await db.course.findUnique({ where: { slug: c.slug } });
      if (!existing) {
        console.log(`  ⚠ دوره پیدا نشد: ${c.slug}`);
        continue;
      }
      await db.course.update({
        where: { slug: c.slug },
        data: {
          titleEn: c.titleEn,
          categoryEn: c.categoryEn,
          tagsEn: c.tagsEn.join(","),
          descriptionEn: c.descriptionEn,
          aboutEn: c.aboutEn,
          outputsEn: c.outputsEn.join("\n"),
          prereqsEn: c.prereqsEn,
        },
      });
      coursesUpdated++;
      console.log(`  ✓ EN آپدیت شد: ${c.slug}`);
    }

    const categories = await db.category.findMany();
    let catsUpdated = 0;
    for (const cat of categories) {
      const en = FA_TO_EN_CATEGORIES[cat.name];
      if (en && cat.nameEn !== en) {
        await db.category.update({ where: { id: cat.id }, data: { nameEn: en } });
        catsUpdated++;
      }
    }

    const tags = await db.tag.findMany();
    let tagsUpdated = 0;
    for (const tag of tags) {
      if (!tag.nameEn && /^[A-Za-z0-9\s/.-]+$/.test(tag.name)) {
        await db.tag.update({ where: { id: tag.id }, data: { nameEn: tag.name } });
        tagsUpdated++;
      }
    }

    console.log(`\n✅ seed ترجمه‌ها کامل شد: ${coursesUpdated} دوره، ${catsUpdated} دسته، ${tagsUpdated} تگ.`);
  } finally {
    await db.$disconnect();
  }
}

if (path.basename(process.argv[1] || "") === "seed-en-translations.ts") {
  main().catch((e) => {
    console.error("seed error:", e);
    process.exit(1);
  });
}
