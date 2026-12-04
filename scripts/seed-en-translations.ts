/**
 * Seed ترجمه‌های انگلیسی محتوا — ۲۱ دوره، دسته‌بندی‌ها و تگ‌ها
 * اجرا: bun scripts/seed-en-translations.ts   (idempotent — فقط فیلدهای *En را آپدیت می‌کند)
 *
 * این اسکریپت محتوای فارسی را دست نمی‌زند؛ فقط titleEn/categoryEn/
 * descriptionEn/aboutEn/outputsEn/prereqsEn/tagsEn را پر می‌کند.
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

type CourseEnSeed = {
  slug: string;
  titleEn: string;
  categoryEn: string;
  tagsEn: string[];
  descriptionEn: string;
  aboutEn: string;
  outputsEn: string[];
  prereqsEn: string;
};

const COURSE_EN: CourseEnSeed[] = [
  // ═══════════════ Tier 1 — Foundation & Entry ═══════════════
  {
    slug: "autocad-phase2",
    titleEn: "Architectural AutoCAD & Phase-2 Documentation (Beginner to Pro)",
    categoryEn: "Drafting & Documentation",
    tagsEn: ["3-Tier Track", "Phase 2", "P1", "Project-based"],
    descriptionEn:
      "Three-tier AutoCAD / GstarCAD track from accurate residential drafting and Dynamic Blocks to Phase-2 executive details, Sheet Sets, and technical office handoff.",
    aboutEn:
      "Built directly on Neeleh's 3-tier curriculum roadmap (P1 priority #2): Beginner covers workspace setup, layering, hatching, and PDF plotting on a residential plan; Intermediate advances into Dynamic Blocks, Attributes, Xrefs, and Annotative Scale / CTB-STB sheets; Pro delivers coordinated Phase-2 construction details, Script/Action Macro automation, and a complete technical office submission package.",
    outputsEn: [
      "Beginner Capstone: Dimensioned residential floor plan in DWG & PDF",
      "Intermediate Capstone: Residential Phase-1 package with plans, elevations, sections & layouts",
      "Pro Capstone: Complete Phase-2 construction drawing set for a residential building",
      "Standardized office Dynamic Blocks, Sheet Sets, and DWG QA/QC checklists",
    ],
    prereqsEn:
      "Beginner: Basic computer & architectural plan reading | Intermediate: Basic AutoCAD drafting | Pro: Intermediate AutoCAD & Phase-2 fundamentals",
  },
  {
    slug: "revit-bim",
    titleEn: "Revit Architecture & Building Information Modeling (BIM)",
    categoryEn: "BIM & Modeling",
    tagsEn: ["3-Tier Track", "BIM", "P1", "Core Track"],
    descriptionEn:
      "Neeleh's flagship BIM track: from BIM fundamentals, Levels/Grids, and architectural elements to parametric Families, View Templates, Worksharing, and IFC delivery.",
    aboutEn:
      "As Neeleh Academy's #1 flagship track (P1 priority #1), this 3-tier curriculum takes you from foundational BIM modeling to full studio coordination. Beginner teaches templates, walls/floors/roofs/stairs, and base sheets; Intermediate covers parametric door/window families with conditional formulas, View Templates, Schedules, and Mass/Topography; Pro establishes office Templates, Shared Parameters, multi-discipline Worksharing, Phasing/Warning Audits, and IFC/As-Built handoff.",
    outputsEn: [
      "Beginner Capstone: Initial 2-story BIM model with floor plans and sections",
      "Intermediate Capstone: 3-story architectural project with custom parametric Families and full schedules",
      "Pro Capstone: Complete coordinated BIM project with office Template, Worksharing & IFC delivery",
      "Automated Schedules, Tags, View Templates, and interference/warning audit reports",
    ],
    prereqsEn:
      "Beginner: Architectural drawing basics | Intermediate: Base Revit modeling | Pro: Intermediate Revit & documentation experience",
  },
  {
    slug: "sketchup-modeling",
    titleEn: "Architectural SketchUp & 3D Presentation (Massing to LayOut)",
    categoryEn: "3D Modeling & Presentation",
    tagsEn: ["3-Tier Track", "3D Modeling", "P1", "Project-based"],
    descriptionEn:
      "Complete SketchUp workflow from clean DWG-to-3D massing with Groups/Components to Sandbox topography, specialized plugins, and LayOut sheet packages.",
    aboutEn:
      "SketchUp is the fastest entry point for architectural 3D massing and concept communication (P1 priority #4). Beginner covers navigation, Push/Pull, Outliner/Tags, and clean DWG import; Intermediate moves through precise architectural modeling, Sandbox/Solid Tools terrain, textures, extensions, and LayOut 2D sheets; Pro focuses on high-poly optimization, Proxy assets, repeatable facade/cabinetry plugin workflows, and full project delivery from approved plans.",
    outputsEn: [
      "Beginner Capstone: 3D residential apartment massing built from a DWG plan",
      "Intermediate Capstone: Small villa model with terrain, materials, and LayOut presentation sheets",
      "Pro Capstone: Complete architectural model, details, sections, and LayOut sheets from approved drawings",
      "Clean, render-ready component hierarchies with controlled polycount and Proxy workflow",
    ],
    prereqsEn:
      "Beginner: Plan reading basics | Intermediate: SketchUp base modeling | Pro: Intermediate SketchUp & LayOut familiarity",
  },
  {
    slug: "3dsmax-architecture",
    titleEn: "Architectural 3ds Max (Editable Poly, Modifiers & Unwrap UVW)",
    categoryEn: "Architectural Visualization",
    tagsEn: ["3-Tier Track", "3D Modeling", "P2", "Career Track"],
    descriptionEn:
      "Master precise architectural and interior modeling in 3ds Max: from Editable Poly and scene hierarchy to Modifier Stack, clean topology, and Unwrap UVW.",
    aboutEn:
      "Designed for 3D visualization specialists and studios (P2 priority #6), this 3-tier course establishes production modeling discipline before rendering. Beginner establishes units, snaps, Editable Poly sub-objects, and scene naming/layers; Intermediate builds walls, stairs, ornamental detailing, Modifier Stack workflows, and bespoke interior furniture; Pro masters clean topology, Instancing/Proxy optimization, Unwrap UVW/UDIM preparation, and V-Ray/Corona-ready Asset Libraries.",
    outputsEn: [
      "Beginner Capstone: Structured simple room and architectural element model",
      "Intermediate Capstone: Complete interior space or building facade model",
      "Pro Capstone: Complete architectural scene with clean UVs, materials, and render-ready assets",
      "Modular Asset Library with standardized naming, Proxies, and V-Ray/Corona handoff",
    ],
    prereqsEn:
      "Beginner: 3D geometry & architectural drawing familiarity | Intermediate: Editable Poly basics | Pro: Intermediate 3ds Max & rendering basics",
  },
  {
    slug: "photoshop-architecture",
    titleEn: "Photoshop for Architects (Post-Production, Sheet Graphics & Branding)",
    categoryEn: "Architectural Graphics & Presentation",
    tagsEn: ["3-Tier Track", "Post-Production", "P2", "Presentation"],
    descriptionEn:
      "Essential companion to every rendering and CAD track: non-destructive light/color correction, interior & exterior post-production, plan graphics, and studio branding.",
    aboutEn:
      "Even top renders and drawings require cohesive post-production and graphic storytelling (P2 priority #8). Beginner builds non-destructive workflows with Masks, Selections, Levels, Curves, and Color Balance; Intermediate blends entourage, skies, vegetation, Day-to-Night lighting, and styled floor plans/sections/diagrams; Pro delivers multi-page visual narratives, architectural marketing collateral, and reusable studio Templates using Smart Objects, Artboards, and Actions.",
    outputsEn: [
      "Beginner Capstone: Color and lighting correction for a base architectural render",
      "Intermediate Capstone: Cohesive presentation board combining plan, section, diagrams, and retouched renders",
      "Pro Capstone: Complete project presentation & marketing kit with reusable Smart Object templates",
    ],
    prereqsEn:
      "Beginner: Image & render output basics | Intermediate: Layers, masks & adjustment basics | Pro: Intermediate post-production & sheet graphics",
  },
  {
    slug: "interior-design",
    titleEn: "Architectural Interior Design (Foundations & Styling to Millwork Detailing)",
    categoryEn: "Architecture & Interior Design",
    tagsEn: ["3-Tier Track", "Interior Design", "P2", "Project-based"],
    descriptionEn:
      "End-to-end interior architecture track from composition, 12 design styles, color & lighting to space planning, ergonomics, millwork shop details, and BOQ.",
    aboutEn:
      "A comprehensive multi-disciplinary interior architecture track (P2 priority #7). Beginner establishes design principles, 12 global and Iranian styles, color palettes, and layered lighting scenarios; Intermediate dives into zoning, kitchen work triangles, material/texture boards, furniture ergonomics, and client moodboards/renders; Pro steps into executive ceiling/wall/floor details, bespoke cabinetry & hardware drawings, MEP lighting coordination, quantity takeoff, and full project delivery management.",
    outputsEn: [
      "Beginner Capstone: Concept moodboard, style evidence, and lighting/color palette for a residential space",
      "Intermediate Capstone: Full residential interior design with ergonomics plan, material board, and renders",
      "Pro Capstone: Executive interior construction package with millwork details, schedules, and cost estimate",
    ],
    prereqsEn:
      "Beginner: General spatial awareness | Intermediate: Design principles, styles & color theory | Pro: Intermediate interior design & executive plan reading",
  },
  {
    slug: "archicad-bim",
    titleEn: "Archicad BIM (Architectural Modeling, Interactive Schedules & Teamwork)",
    categoryEn: "BIM Systems",
    tagsEn: ["3-Tier Track", "BIM", "Archicad", "P3"],
    descriptionEn:
      "Flexible architectural BIM workflow in Archicad: from Stories and base elements to Complex Profiles, Interactive Schedules, BIMcloud Teamwork, and IFC/BCF.",
    aboutEn:
      "Archicad offers an agile BIM alternative for architecture studios (P3 growth track). Beginner sets up Navigator, Stories, building elements, and baseline floor plans/sections; Intermediate harnesses Complex Profiles, Morph, Curtain Walls, Zones, Interactive Schedules, and Publisher Sets; Pro manages multi-user BIMcloud Teamwork, Hotlinks, office Templates/Graphic Overrides, and seamless IFC/BCF exchange with Revit teams.",
    outputsEn: [
      "Beginner Capstone: Two-story Archicad model with plans, elevations, and sections",
      "Intermediate Capstone: Architectural project with Door/Window Interactive Schedules and published layout book",
      "Pro Capstone: Studio Archicad Template and coordinated multi-discipline IFC/Teamwork project",
    ],
    prereqsEn:
      "Beginner: Architectural plans & BIM concepts | Intermediate: Base Archicad modeling | Pro: Intermediate Archicad & BIM workflows",
  },

  // ═══════════════ Tier 2 — Rendering, Execution, Rhino & Takeoff ═══════════════
  {
    slug: "vray-rendering",
    titleEn: "V-Ray Architectural Rendering (GI, PBR Materials & Post-Production)",
    categoryEn: "Rendering & Visualization",
    tagsEn: ["3-Tier Track", "Rendering", "P1", "Flagship"],
    descriptionEn:
      "High-demand V-Ray curriculum from Frame Buffer and physical cameras to Brute Force/Light Cache GI, PBR material libraries, Adaptive optimization, and Render Elements.",
    aboutEn:
      "Ranked #3 in academy demand (P1), V-Ray transforms SketchUp or 3ds Max geometry into studio-grade imagery. Beginner sets up VFB, Denoiser, Exposure/White Balance, Sun/Sky/HDRI, and core shaders; Intermediate balances Brute Force and Light Cache GI, layered interior lighting, and libraries of wood, fabric, stone, concrete, metal, and glass; Pro covers daylight/dusk exterior visualization, Proxy/Batch render optimization, and multi-pass Render Elements post-production.",
    outputsEn: [
      "Beginner Capstone: Physically lit base interior render",
      "Intermediate Capstone: Interior visualization across multiple lighting & PBR material scenarios",
      "Pro Capstone: Complete interior & exterior portfolio project with optimized scenes, panoramas & Render Elements",
    ],
    prereqsEn:
      "Beginner: Host 3D modeling in SketchUp or 3ds Max | Intermediate: Base V-Ray cameras & materials | Pro: Intermediate V-Ray & host software fluency",
  },
  {
    slug: "corona-renderer",
    titleEn: "Photoreal Architectural Rendering with Corona Renderer",
    categoryEn: "Rendering & Visualization",
    tagsEn: ["3-Tier Track", "Rendering", "Corona", "P1"],
    descriptionEn:
      "Project-driven Corona Renderer track for 3ds Max: natural light behavior, Corona Material libraries, Corona VFB Tone Mapping, Denoising, and interior/exterior workshops.",
    aboutEn:
      "Paired tightly with 3ds Max architectural scenes (P1 priority #5), Corona delivers physically plausible lighting with streamlined control. Beginner covers realism fundamentals, Corona UI/VFB, cameras, Exposure, and Depth of Field; Intermediate builds realistic Corona Materials and balanced interior/exterior lighting with VFB Tone Mapping; Pro executes full interior and exterior production workshops using Render Elements and strict visual quality checklists.",
    outputsEn: [
      "Beginner Capstone: Clean base interior or exterior Corona render",
      "Intermediate Capstone: High-realism interior & exterior scenes with tuned Corona Materials and VFB",
      "Pro Capstone: Reproducible two-scene portfolio (interior & exterior) with Render Elements post-production",
    ],
    prereqsEn:
      "Beginner: 3ds Max familiarity & architectural model | Intermediate: Base Corona & scene modeling | Pro: Intermediate Corona & modeling",
  },
  {
    slug: "enscape-vray",
    titleEn: "Real-Time Rendering & Interactive Presentation with Enscape & D5 Render",
    categoryEn: "Real-Time Rendering",
    tagsEn: ["3-Tier Track", "Real-time Render", "Interactive", "P3"],
    descriptionEn:
      "Direct Link real-time visualization from Revit, SketchUp, and Rhino in Enscape & D5 Render for instant stills, volumetric light, Web Standalone, and VR tours.",
    aboutEn:
      "Real-time engines Enscape and D5 Render accelerate design review and client buy-in. Beginner installs Direct Link, configures scale/axes, and produces initial stills; Intermediate tunes Exposure, Ambient Occlusion, artificial & volumetric lighting, Walkthroughs, Panoramas, and Web Standalone outputs; Pro standardizes BIM-to-Visualization link management, GPU/texture optimization for heavy models, and repeatable studio delivery presets.",
    outputsEn: [
      "Beginner Capstone: Live real-time architectural scene connected to Revit/SketchUp/Rhino",
      "Intermediate Capstone: Interactive client presentation (Web Standalone, Panorama, Walkthrough & stills)",
      "Pro Capstone: Documented BIM-to-Visualization real-time workflow for heavy BIM models",
    ],
    prereqsEn:
      "Beginner: Access to Revit, SketchUp, or Rhino | Intermediate: Real-time render basics | Pro: Heavy BIM scene management",
  },
  {
    slug: "lumion-rendering",
    titleEn: "Lumion Architectural Visualization, Landscape & Walkthroughs",
    categoryEn: "Rendering & Animation",
    tagsEn: ["3-Tier Track", "Animation", "Landscape", "P2"],
    descriptionEn:
      "Fast exterior, landscape, and animation delivery in Lumion: model scaling, Nature/Mass Placement terrain, Weather effects, Camera Paths, and 360 VR packages.",
    aboutEn:
      "Lumion excels at rapid exterior visualization, landscape architecture, and cinematic project walkthroughs (P2 priority #11). Beginner solves import scaling, Content Library placement, and base sky lighting; Intermediate dials in Relief/Displacement materials, Terrain shaping, Mass Placement vegetation, and artistic/weather camera effects; Pro produces coherent animated Camera Paths, 360 Panoramas/VR deliverables, and lightweight packaged archives.",
    outputsEn: [
      "Beginner Capstone: Initial exterior architectural visualization",
      "Intermediate Capstone: Complete indoor/outdoor render set with landscaped site",
      "Pro Capstone: Architectural walkthrough video and 360 Panorama/VR package",
    ],
    prereqsEn:
      "Beginner: 3D model from Revit/SketchUp & capable GPU | Intermediate: Base Lumion materials | Pro: Intermediate Lumion",
  },
  {
    slug: "twinmotion-rendering",
    titleEn: "Twinmotion Real-Time Visualization, Datasmith & Interactive VR",
    categoryEn: "Interactive Visualization",
    tagsEn: ["3-Tier Track", "Datasmith", "VR", "P3"],
    descriptionEn:
      "Real-time architectural presentation with Twinmotion: Datasmith Direct Link, Material Editor, animated Phasing, terrain landscaping, and Presenter/VR delivery.",
    aboutEn:
      "Structured around live BIM-to-Visualization synchronization: Beginner connects Revit/SketchUp/Rhino via Datasmith Direct Link and exports framed stills; Intermediate builds weather/artificial lighting, Camera Paths, construction Phasing animations, and terrain/water environments; Pro coordinates BIM model updates and packages lightweight interactive Presenter and VR reviews.",
    outputsEn: [
      "Beginner Capstone: Exterior architectural still via Datasmith Direct Link",
      "Intermediate Capstone: Landscaped visual & animated project presentation",
      "Pro Capstone: Interactive Presenter/VR delivery package linked to a BIM model",
    ],
    prereqsEn:
      "Beginner: 3D architectural model | Intermediate: Twinmotion basics | Pro: Intermediate Twinmotion & BIM models",
  },
  {
    slug: "phase2-working-drawings",
    titleEn: "Architectural Phase-2 Working Drawings & Technical Office Detailing",
    categoryEn: "Working Drawings & Execution",
    tagsEn: ["3-Tier Track", "Phase 2", "Detailing", "P2"],
    descriptionEn:
      "Tool-agnostic construction documentation mastery: plan reading, wall/stair/facade envelope details, interior wet-area & millwork sheets, Schedules, and QA/QC.",
    aboutEn:
      "Focused purely on engineering buildability and technical office rigor (P2 priority #9), this course bridges the gap between schematic design and construction sites. Beginner reads Phase-1 packages, applies execution layer coding, and drafts base wall/floor/stair/parapet details; Intermediate details dry/wet facades, waterproofing, wet rooms, kitchens, and Door/Window/Finish Schedules; Pro resolves architectural/structural/MEP shaft & ceiling clashes, accessibility/safety codes, and compiles a site-ready tender archive.",
    outputsEn: [
      "Beginner Capstone: Core residential construction detail set (walls, stairs, parapets, windows)",
      "Intermediate Capstone: Residential Phase-2 detail & schedule package",
      "Pro Capstone: Complete cross-discipline coordinated working drawings & technical office tender pack",
    ],
    prereqsEn:
      "Beginner: Basic architectural drawings & AutoCAD/Revit | Intermediate: Detail reading basics | Pro: Site & intermediate Phase-2 familiarity",
  },
  {
    slug: "rhino-nurbs",
    titleEn: "Rhino Advanced NURBS, SubD Modeling, VisualARQ BIM & Fabrication",
    categoryEn: "Digital Design & NURBS",
    tagsEn: ["3-Tier Track", "Form-finding", "NURBS", "P2"],
    descriptionEn:
      "Complete Rhino mastery from NURBS curves & Blend/Network surfaces to curvature analysis, Make2D layouts, VisualARQ BIM/IFC, SubD, and Unroll/Nesting.",
    aboutEn:
      "Updated 3-tier Rhino track (P2 priority #12) bridging freeform modeling, BIM, and digital fabrication. Beginner builds clean CPlane setups, precise 2D curves, and extruded/lofted solids; Intermediate achieves G2 surface continuity, Make2D/Detail technical documentation, and structured architectural BIM in Rhino via VisualARQ; Pro tackles SubD organic skins, panelization, VisualARQ IFC handoff, and fabrication prep with Unroll and Part Nesting.",
    outputsEn: [
      "Beginner Capstone: 3D basic massing model with clean 2D drawings",
      "Intermediate Capstone: Freeform architectural project with curvature checks, Make2D docs & VisualARQ BIM",
      "Pro Capstone: Complex panelized skin with IFC handoff and unrolled/nested fabrication sheets",
    ],
    prereqsEn:
      "Beginner: Geometry & technical drafting | Intermediate: Rhino base curves & modeling | Pro: Intermediate Rhino & fabrication/BIM familiarity",
  },
  {
    slug: "excel-smart-takeoff",
    titleEn: "Applied Excel, Smart BOQ Takeoff & BIM Schedule Integration",
    categoryEn: "Office Management & Takeoff",
    tagsEn: ["BIM Companion", "BOQ & Takeoff", "Phase 2", "Applied"],
    descriptionEn:
      "Aligned with Revit/Archicad Schedules, Dynamo Excel Sync, Phase-2 & Interior estimation: automated BOQs, material cost models, and office project dashboards.",
    aboutEn:
      "Updated around the data workflows in Neeleh's Revit, Archicad, Dynamo, Phase-2, and Interior Design curricula. Instead of error-prone manual spreadsheets, connect AutoCAD Data Extraction and Revit/Archicad Schedules directly into dynamic Excel BOQs, estimate Phase-2 & interior millwork quantities, model construction costs and design fees, and run clear project tracking dashboards.",
    outputsEn: [
      "Dynamic BOQ spreadsheet linked to Revit/Archicad Schedules & AutoCAD Data Extraction",
      "Material takeoff & preliminary cost estimate templates for Phase-2 & Interior Design",
      "Clean Excel/CSV schema compatible with Dynamo bidirectional exchange",
      "Office project cost, schedule, and design-fee dashboard",
    ],
    prereqsEn: "Basic Excel familiarity and awareness of architectural plans or schedules",
  },

  // ═══════════════ Tier 3 — Coordination, Parametric, Automation & AI ═══════════════
  {
    slug: "grasshopper-parametric",
    titleEn: "Computational & Parametric Design with Grasshopper (Data Trees to Optimization)",
    categoryEn: "Computational Design",
    tagsEn: ["3-Tier Track", "Parametric", "Algorithmic", "P2"],
    descriptionEn:
      "11-module algorithmic design track: from algorithmic logic and Data Trees to Attractors, WeaverBird/RhinoNest paneling, radiation analysis, pavilions, and Clusters.",
    aboutEn:
      "Neeleh's 11-module signature computational design program (P2 brand-differentiator #13). Beginner establishes algorithmic thinking, Points/Vectors/Breps, and list dispatch/cull; Intermediate masters Point/Curve Attractors, Voronoi/Image-to-Geometry patterns, fabrication-ready paneling with WeaverBird/RhinoNest, and error-free Data Trees; Pro advances into Force Fields/Graph Mapper, parametric pavilion structures, solar/radiation performance optimization, and documented reusable Clusters.",
    outputsEn: [
      "Beginner Capstone: Parametric definition generating a controlled skin or pattern",
      "Intermediate Capstone: Parametric building facade with panelization & fabrication prep",
      "Pro Capstone: Reusable, optimized parametric design tool & documented Cluster",
    ],
    prereqsEn:
      "Beginner: Rhino & geometry basics | Intermediate: Base Grasshopper & intermediate Rhino | Pro: Data Trees, Attractors & paneling fluency",
  },
  {
    slug: "navisworks-coordination",
    titleEn: "BIM Coordination & Navisworks (Clash Detection, 4D Timeliner & BEP)",
    categoryEn: "BIM & Project Management",
    tagsEn: ["3-Tier Track", "BIM Coordination", "Enterprise", "P2"],
    descriptionEn:
      "Multi-discipline Arch/Struct/MEP coordination in Navisworks: NWC/IFC federation, Clash Detective rules, 4D Timeliner simulation, BEP authoring & KPI dashboards.",
    aboutEn:
      "Enterprise coordination track for BIM managers and consulting firms (P2 priority #10). Beginner builds clean model federation (Revit/IFC/NWC/NWD), Search Sets, and Viewpoints; Intermediate executes Hard/Soft/Clearance Clash Tests, structured Issue Reports, and 4D construction sequence simulations in Timeliner; Pro authors project BIM Execution Plans (BEP), leads cross-discipline clash resolution matrices under CDE rules, and delivers management KPI dashboards.",
    outputsEn: [
      "Beginner Capstone: Federated Architecture + Structure NWF/NWD model with curated Viewpoints",
      "Intermediate Capstone: Structured Clash Report and 4D Timeliner construction simulation",
      "Pro Capstone: Complete BIM Coordination package (BEP, federated model, clash log & KPI dashboard)",
    ],
    prereqsEn:
      "Beginner: Basic Revit or BIM models | Intermediate: Model federation & NWC export | Pro: Intermediate Navisworks & BIM process fluency",
  },
  {
    slug: "dynamo-revit",
    titleEn: "Dynamo for Revit BIM Automation (Visual Scripting, Excel Sync & Python API)",
    categoryEn: "BIM Automation",
    tagsEn: ["3-Tier Track", "BIM Automation", "Dynamo", "P3"],
    descriptionEn:
      "Automate repetitive Revit workflows: batch parameter control, automated View/Sheet creation, Excel/CSV data sync, Python Nodes with Revit API & QA/QC.",
    aboutEn:
      "Built for BIM Managers and technical offices scaling Revit productivity (P3 priority #14). Beginner covers Dynamo Workspace, Nodes/Code Blocks, and bulk Element parameter edits; Intermediate automates View, Sheet, Level, and Room creation alongside reliable Excel/CSV bidirectional exchange; Pro writes custom Python Nodes tapping into the Revit API, automates model Naming & QA/QC audits, and deploys packaged Custom Nodes for team-wide use.",
    outputsEn: [
      "Beginner Capstone: Dynamo graph for batch Revit parameter control",
      "Intermediate Capstone: Automated View/Sheet generator and Revit-to-Excel sync tool",
      "Pro Capstone: Studio-deployable QA/QC automation package with Python Nodes & documentation",
    ],
    prereqsEn:
      "Beginner: Revit elements & parameters | Intermediate: Base Dynamo & Revit parameter structure | Pro: Intermediate Dynamo & basic Python/Revit API",
  },
  {
    slug: "revit-structure",
    titleEn: "Revit Structure BIM (Concrete/Steel Framing, Rebar & Shop Drawings)",
    categoryEn: "Structural BIM",
    tagsEn: ["3-Tier Track", "Structural BIM", "Shop Drawings", "P3"],
    descriptionEn:
      "Structural BIM engineering in Revit: steel & concrete framing, precision Rebar Sets, shop drawings, Warning Audits, Copy/Monitor coordination & IFC handoff.",
    aboutEn:
      "Natural companion to Revit Architecture for integrated structural coordination (P3 priority #15). Beginner configures Structural Templates, grids, columns, beams, braces, slabs, and foundations; Intermediate models concrete/steel connections, detailed Rebar Sets/Schedules, and legible structural Shop Drawings; Pro runs Warning Audits, Copy/Monitor architectural/structural clash reviews, and delivers coordinated IFC and quantity packages.",
    outputsEn: [
      "Beginner Capstone: Base structural framing BIM model with plans and sections",
      "Intermediate Capstone: Structural model with sample reinforcement (Rebar) & shop drawings",
      "Pro Capstone: Complete coordinated Structural BIM package with QA audit, BOQ & IFC export",
    ],
    prereqsEn:
      "Beginner: Base Revit & structural concepts | Intermediate: Base structural modeling | Pro: Intermediate Revit Structure & construction workflows",
  },
  {
    slug: "b2b-automation",
    titleEn: "Office Workflow Automation, BIM/CAD Standards & B2B Documentation Systems",
    categoryEn: "B2B Automation",
    tagsEn: ["Pro", "For Offices", "Standardization", "B2B"],
    descriptionEn:
      "Unify AutoCAD Sheet Sets & Scripts, Revit Office Templates, Dynamo Batch QA/QC, Navisworks BEP tracking, and internal AI templates across architecture offices.",
    aboutEn:
      "Neeleh's B2B office transformation curriculum aligned with our AutoCAD, Revit, Dynamo, Navisworks, and AI workflows. Studio teams learn to replace ad-hoc drafting habits with standardized AutoCAD Dynamic Blocks/Sheet Sets/Scripts, Revit Shared Parameters & View Templates, automated Dynamo QA/QC and Excel synchronization, Navisworks BEP/Issue Logs, and governed internal AI documentation tools.",
    outputsEn: [
      "Office CAD/BIM standard guide (layers, Revit Templates, Shared Parameters & Naming)",
      "AutoCAD Script/Action Macro tools & Dynamo Batch QA/QC automation",
      "Multi-discipline Navisworks BEP & Issue Tracking coordination workflow",
      "Governed internal Prompt Library & AI documentation checklist",
    ],
    prereqsEn: "Architecture office experience; working knowledge of AutoCAD or Revit",
  },
  {
    slug: "ai-architecture",
    titleEn: "AI for Architects (Prompting, Image/3D Workflows, Agents & BIM Audits)",
    categoryEn: "AI & Automation",
    tagsEn: ["3-Tier Track", "Artificial Intelligence", "AI Workflow", "P3"],
    descriptionEn:
      "Practical, accountable AI adoption in architecture: rights & structured prompting, controlled Image-to-Image/3D, human-in-the-loop Agents, and BIM auditing tools.",
    aboutEn:
      "Neeleh's evidence-based AI track (P3 rapid-experiment #18) spans 3 progressive tiers. Beginner demystifies text/image AI capabilities, copyright/privacy risks, repeatable architectural prompting, and moodboard iteration; Intermediate integrates controlled Image-to-Image/Inpainting preserving geometry, AI-assisted brief/research synthesis, and Text/Reference-to-3D mesh evaluation; Pro engineers auditable multi-step Agents with Tool Use/APIs, BIM parameter & discrepancy auditing with human sign-off, and internal studio Prompt/Workflow tools.",
    outputsEn: [
      "Beginner Capstone: Curated concept series & moodboard via repeatable architectural prompts",
      "Intermediate Capstone: Geometry-preserving concept & render refinement workflow with QA review",
      "Pro Capstone: Auditable human-in-the-loop AI Workflow or internal studio BIM/doc assistant",
    ],
    prereqsEn:
      "Beginner: General computing & architectural design process | Intermediate: Prompting fluency | Pro: Intermediate AI workflows & digital pipeline basics",
  },
];

async function main() {
  console.log("🌱 شروع seed ترجمه‌های انگلیسی (۲۱ دوره)...\n");

  let coursesUpdated = 0;
  for (const c of COURSE_EN) {
    const existing = await db.course.findUnique({ where: { slug: c.slug } });
    if (!existing) {
      console.log(`  ⚠ دوره پیدا نشد: ${c.slug} (seed-courses.ts را اول اجرا کنید)`);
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

  const faToEnCat: Record<string, string> = {
    "نقشه‌کشی و فاز دو": "Drafting & Phase 2",
    "ترسیم و مستندسازی": "Drafting & Documentation",
    "مستندسازی و اجرای ساختمان": "Working Drawings & Execution",
    "مدلسازی ۳ بعدی": "3D Modeling",
    "مدل‌سازی و ارائه سه‌بعدی": "3D Modeling & Presentation",
    "مدل‌سازی و تجسم معماری": "Architectural Visualization",
    "طراحی معماری و داخلی": "Architecture & Interior Design",
    "سیستم‌های BIM": "BIM Systems",
    "BIM و مدل‌سازی اطلاعات ساختمان": "BIM & Modeling",
    "BIM و مدیریت پروژه": "BIM & Project Management",
    "BIM سازه": "Structural BIM",
    "مدلسازی پیشرفته": "Advanced Modeling",
    "طراحی دیجیتال و مدل‌سازی پیچیده": "Digital Design & NURBS",
    "رندرینگ و ارائه": "Rendering & Presentation",
    "رندرینگ و تجسم معماری": "Rendering & Visualization",
    "رندرینگ و ارائه تعاملی": "Interactive Visualization",
    "گرافیک و ارائه معماری": "Architectural Graphics & Presentation",
    "مدیریت دفتر و متره": "Office Management & Takeoff",
    "Computational Design": "Computational Design",
    "طراحی محاسباتی و پارامتریک": "Computational Design",
    "اتوماسیون BIM": "BIM Automation",
    "اتوماسیون B2B": "B2B Automation",
    "هوش مصنوعی در معماری": "AI in Architecture",
    "هوش مصنوعی و اتوماسیون": "AI & Automation",
  };

  const categories = await db.category.findMany();
  let catsUpdated = 0;
  for (const cat of categories) {
    if (cat.nameEn) continue;
    const en = faToEnCat[cat.name];
    if (en) {
      await db.category.update({ where: { id: cat.id }, data: { nameEn: en } });
      catsUpdated++;
    }
  }

  const tagFaToEn: Record<string, string> = {
    "مبتدی": "Beginner",
    "متوسط": "Intermediate",
    "حرفه‌ای": "Professional",
    "پیشرفته": "Advanced",
    "سه سطحی": "3-Tier Track",
    "پروژه‌محور": "Project-based",
    "حضوری": "In-person",
    "فرم‌پردازی": "Form-finding",
    "کاربردی": "Applied",
    "الگوریتمیک": "Algorithmic",
    "ویژه دفاتر": "For offices",
    "آینده‌نگرانه": "Forward-looking",
    "فاز دو": "Phase 2",
    "رندرینگ": "Rendering",
    "طراحی داخلی": "Interior Design",
    "هوش مصنوعی": "Artificial Intelligence",
    "اتوماسیون BIM": "BIM Automation",
  };
  const tags = await db.tag.findMany();
  let tagsUpdated = 0;
  for (const tag of tags) {
    if (tag.nameEn) continue;
    const en = tagFaToEn[tag.name];
    if (en) {
      await db.tag.update({ where: { id: tag.id }, data: { nameEn: en } });
      tagsUpdated++;
    }
  }

  console.log(`\n✅ seed ترجمه‌ها کامل شد: ${coursesUpdated} دوره، ${catsUpdated} دسته، ${tagsUpdated} تگ آپدیت شد.`);
}

main()
  .catch((e) => {
    console.error("seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
