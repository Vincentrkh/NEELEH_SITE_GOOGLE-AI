import type { OfficeProjectMonograph } from "@/lib/office-portfolio";

export const IBN_SINA_SLUG = "ibn-sina-clinic-damghan";
export const IBN_SINA_COORDINATES = "36.1659162,54.3407856";
export const IBN_SINA_MAPS_URL = `https://www.google.com/maps?q=${IBN_SINA_COORDINATES}`;

export const IBN_SINA_MONOGRAPH: OfficeProjectMonograph = {
  conceptTitleFa: "قوس و حمایت‌گری — روایت معماری پناه و شفابخشی",
  conceptTitleEn: "Arch & Protective Sheltering — Architecture of Care",
  conceptNarrativeFa:
    "ایده اصلی درمانگاه تخصصی ابن سینا بر مفهوم «قوس و حمایت‌گری» استوار است؛ تیغه‌های کشیده و منحنی سفید GFRC همچون ریب‌ها و دستان حامی، حجم تیره بتن اکسپوز ساختمان را در آغوش می‌گیرند و از حریم مراجعه‌کنندگان در برابر تابش تند کویر دامغان و شلوغی معبر محافظت می‌کنند. قوس ورودی، بالکن‌های سرسبز فرورفته و هندسه سیال سقف لابی، همگی امتداد همین زبان فرم‌شناختی برای کاهش اضطراب بیمار و القای حس امنیت در بدو ورود هستند.",
  conceptNarrativeEn:
    "Conceived around the theme of 'Arch & Protective Sheltering', continuous curved white GFRC ribs embrace the dark exposed-concrete massing like sheltering arms—shielding patients from Damghan's intense desert glare and street bustle. From the arched entry portal and planted recessed loggias to the fluid wood-trimmed ceiling soffits inside, every spatial gesture translates structural curvature into calm clinical reassurance.",
  innovationTitleFa: "معرفی متریال نوین — هم‌نشینی بتن GFRC قوسی و بتن اکسپوز",
  innovationTitleEn: "Material Innovation — Curved GFRC Panels & Exposed Concrete",
  innovationNarrativeFa:
    "در بافت شهری دامغان، این پروژه با هدف معرفی و استانداردسازی متریال‌های نوین نما و اجرا طراحی شد: پنل‌های پیش‌ساخته بتن مسلح به الیاف شیشه (GFRC) با قابلیت قالب‌گیری قوسی دقیق، وزن سبک و لبه‌های تمیز در کنار صفحات مدولار بتن اکسپوز تیره با درزهای منظم. برای تضمین پایداری لرزه‌ای قطعات GFRC در دهانه‌های بزرگ تاج قوس، یک زیرسازی فولادی مستقل با پروفیل‌های قوطی محاسبه‌شده طراحی و با مدل اجزای محدود (FEA) طبق نشریه ۷۱۴ و آیین‌نامه AISC 360-10 تا مقطع نهایی Box 80×80×2.5 میلی‌متر بهینه‌سازی شد.",
  innovationNarrativeEn:
    "Introduced as a material benchmark within Damghan's contemporary streetscape, the envelope pairs slim precast Glass Fiber Reinforced Concrete (GFRC) curved fins with dark charcoal architectural exposed concrete panels separated by crisp reveal joints. To safely transfer self-weight and seismic wind loads across the wide-span curved arches, an independent steel subframe engineered to AISC 360-10 and Code 714 was iteratively analyzed via 3D FEA—converging from 60×60×2 up to verified Box 80×80×2.5 profiles.",
  materials: [
    {
      nameFa: "بتن پیش‌ساخته GFRC قوسی",
      nameEn: "Precast Curved GFRC Fins",
      roleFa: "پوسته بیرونی، ریب‌های حامی و طاق ورودی",
      roleEn: "Sheltering arch ribs, cornice turns & portal",
      specFa:
        "تولید کارگاهی (HenZa) با فریم پشت پنل Box 4×4×0.2 با پس‌نشینی ۳.۵ سانتی‌متر و اتصالات راد ثقلی Ø10 بدون آج از فولاد نرم",
      specEn:
        "Precast GFRC molds with Box 4×4×0.2 perimeter subframe recessed 3.5 cm and Ø10 smooth steel gravity anchor rods",
    },
    {
      nameFa: "بتن اکسپوز معماری تیره",
      nameEn: "Dark Architectural Exposed Concrete",
      roleFa: "جداره پس‌زمینه نما و دیوار محوطه جنوبی",
      roleEn: "Modular dark cladding plane & perimeter wall",
      specFa:
        "مدول‌بندی شبکه درزهای عمودی و افقی با رنگ زغالی مات جهت ایجاد کنتراست حداکثری با قوس‌های سفید GFRC",
      specEn:
        "Matte charcoal concrete panel grid with crisp architectural reveals contrasting against luminous white GFRC fins",
    },
    {
      nameFa: "شاسی مهندسی Box 80×80×2.5",
      nameEn: "Verified Steel Subframe (Box 80×80×2.5)",
      roleFa: "زیرسازی باربر قوس‌ها و تاج نمای ۱۰.۷۷ متری",
      roleEn: "Primary arch & crown load-bearing chassis",
      specFa:
        "تحلیل تنش اجزای محدود طبق نشریه ۷۱۴ و AISC 360-10؛ آزمون مقاطع 60×60×2 تا 80×80×2 و نهایی‌سازی مقطع 80×80×2.5 برای دهانه بحرانی تاج (PG)",
      specEn:
        "FEA-verified per Code 714 & AISC 360-10 (iterated 60×60×2 → 60×60×2.5 → 80×80×2 → final 80×80×2.5 crown span)",
    },
    {
      nameFa: "نرده پارامتریک CNC، سنگ مرمر و گردو",
      nameEn: "Parametric CNC Steel, Marble & Walnut",
      roleFa: "حفاظ محوطه، در ورودی ترکیبی و کانتر پذیرش",
      roleEn: "Courtyard lace fence, bespoke entry door & counter",
      specFa:
        "نرده برش لیزر و خم CNC برگرفته از الگوریتم موج سینوسی؛ کانتر منحنی پذیرش با سنگ مرمر سبز زمردی و طوسی، چوب گردو و نورپردازی مخفی",
      specEn:
        "Grasshopper-unfolded laser-cut courtyard fence, custom steel/timber/mesh door, and backlit emerald marble counter",
    },
  ],
  softwareTools: [
    {
      name: "Archicad",
      roleFa: "مدل‌سازی BIM، پلان‌های مبلمان درمانی–مسکونی و نقشه‌های اجرایی",
      roleEn: "BIM modeling, clinical/residential floor plans & documentation",
    },
    {
      name: "Rhino 3D",
      roleFa: "مدل‌سازی دقیق سطوح NURBS قوس‌های نما، کانتر منحنی و دیتیل در",
      roleEn: "Precision NURBS geometry for GFRC arch ribs, curved counter & door",
    },
    {
      name: "Grasshopper",
      roleFa: "طراحی الگوریتمیک نرده پارامتریک محوطه و گسترده‌سازی برش لیزر",
      roleEn: "Algorithmic courtyard fence ribs & unfolded laser-cut sheet generation",
    },
    {
      name: "SketchUp",
      roleFa: "مطالعات حجمی اولیه، تناسبات توده و بررسی دیدهای شهری",
      roleEn: "Early volumetric massing studies & streetscape sightline checks",
    },
    {
      name: "Lumion",
      roleFa: "رندرینگ نمای خارجی روز، بررسی سایه‌اندازی قوس‌ها و محوطه‌سازی",
      roleEn: "Exterior daylight simulation, arch shadow studies & site foliage",
    },
    {
      name: "Enscape",
      roleFa: "نورپردازی ریل‌تایم فضاهای داخلی درمانی، لابی پذیرش و بررسی متریال",
      roleEn: "Real-time interior lighting calibration, marble/wood & ceiling coffers",
    },
  ],
  specs: [
    {
      labelFa: "سالن انتظار و تقسیم اصلی درمانگاه",
      labelEn: "Clinic Main Waiting & Circulation",
      valueFa: "۷۰.۷ مترمربع (سالن ۵۲.۷ + تقسیم ۱۸.۰)",
      valueEn: "70.7 m² (52.7 m² Hall + 18.0 m² Circulation)",
    },
    {
      labelFa: "پذیرش، پزشک و استراحت پزشک",
      labelEn: "Reception, Physician & Doctor Suite",
      valueFa: "۴۴.۷ مترمربع (پذیرش ۱۴.۲ + پزشک ۲۰.۱ + استراحت ۱۰.۴)",
      valueEn: "44.7 m² (Reception 14.2 + Physician 20.1 + Lounge 10.4)",
    },
    {
      labelFa: "فضاهای درمانی تخصصی همکف",
      labelEn: "Clinical Treatment Rooms",
      valueFa: "سرُم ۲۰.۶ · لیزر ۱۳.۴ · تزریقات ۱۳.۴ · جراحی ۱۰.۷ م²",
      valueEn: "Serum 20.6 · Laser 13.4 · Injections 13.4 · Surgery 10.7 m²",
    },
    {
      labelFa: "ساختار طبقات مجموعه",
      labelEn: "Multi-Function Building Stacking",
      valueFa: "زیرزمین (پارکینگ و جکوزی) + همکف (درمانگاه) + اول (مسکونی VIP)",
      valueEn: "Basement (Parking & Spa) + Ground (Clinic) + First (Private Suite)",
    },
    {
      labelFa: "ارتفاع کد تاج نمای غربی",
      labelEn: "West Elevation Crown Datum",
      valueFa: "۱۰.۷۷ متر از تراز معبر با رمپ دسترسی بیمار",
      valueEn: "10.77 m architectural height with barrier-free entry ramps",
    },
    {
      labelFa: "مشخصات شاسی و اتصال GFRC",
      labelEn: "GFRC Subframe & Anchorage",
      valueFa: "Box 80×80×2.5 (شاسی اصلی) + Box 40×40×2 + راد Ø10",
      valueEn: "Box 80×80×2.5 primary frame + Box 40×40×2 sub-frame + Ø10 rods",
    },
    {
      labelFa: "مختصات جغرافیایی سایت",
      labelEn: "Site Coordinates",
      valueFa: "36.1659162, 54.3407856",
      valueEn: "36.1659162, 54.3407856",
    },
  ],
  plates: [
    {
      id: "ext-corner",
      category: "EXTERIOR",
      url: "/assets/portfolio/ibn-sina/renders/01-exterior-corner.webp",
      titleFa: "پرسپکتیو دو نبش نما — هم‌نشینی قوس GFRC، بتن اکسپوز و نرده پارامتریک",
      titleEn: "Corner Exterior Perspective — GFRC Arches, Exposed Concrete & Parametric Fence",
      captionFa:
        "تیغه‌های سفید قوسی GFRC با الهام از کانسپت حمایت‌گری، حجم تیره بتن اکسپوز را در نبش معبر در بر گرفته‌اند و در ادامه دیوار محوطه، نرده پارامتریک موجی و سردر قوسی ورودی حیاط شکل گرفته است.",
      captionEn:
        "Sweeping white GFRC arched fins wrap around dark charcoal exposed-concrete facade volumes, seamlessly transitioning into the open parametric ribbon fence and arched courtyard gate along the street corner.",
      softwareTag: "Rhino · Lumion · Photoreal",
      surfaceTone: "photo",
    },
    {
      id: "ext-facade-detail",
      category: "EXTERIOR",
      url: "/assets/portfolio/ibn-sina/renders/02-facade-detail.webp",
      titleFa: "دیتیل نمای اصلی، سردر قوسی ورودی و بالکن‌های سبز",
      titleEn: "Main Facade Detail — Arched Portal & Planted Loggias",
      captionFa:
        "جزئیات درزهای پنل‌های بتن اکسپوز زغالی مات، قوس عمیق ورودی درمانگاه، بالکن‌های محافظت‌شده با پوشش گیاهی و تداوم نرده پارامتریک در نبش خیابان.",
      captionEn:
        "Close-up articulation of uniform matte charcoal exposed-concrete reveals, recessed arched portal entry, sheltered green terraces, and sidewalk corner fence.",
      softwareTag: "Archicad · Lumion · Photoreal",
      surfaceTone: "photo",
    },
    {
      id: "ext-parametric-fence",
      category: "EXTERIOR",
      url: "/assets/portfolio/ibn-sina/renders/03-parametric-fence.webp",
      titleFa: "نرده پارامتریک CNC و ورودی پیاده محوطه جنوبی",
      titleEn: "Parametric Laser-Cut Perimeter Fence & Arched Pedestrian Gate",
      captionFa:
        "توری فلزی برش لیزری با هندسه موجی طراحی‌شده در Grasshopper بر روی ازاره سنگ طوسی، جداره بتن اکسپوز یکدست و پیاده‌رو شهری.",
      captionEn:
        "Undulating CNC laser-cut metallic ribbon fence authored in Grasshopper atop a light-grey stone plinth and charcoal concrete wall along the Damghan streetfront.",
      softwareTag: "Grasshopper · Rhino · Photoreal",
      surfaceTone: "photo",
    },
    {
      id: "int-reception-lobby",
      category: "INTERIOR",
      url: "/assets/portfolio/ibn-sina/renders/04-reception-lobby.webp",
      titleFa: "لابی اصلی، دیوار شاخص ابن سینا و سقف منحنی چوب و کناف",
      titleEn: "Main Reception Lobby & Organic Wood-Trimmed Ceiling Soffits",
      captionFa:
        "تداوم کانسپت قوس و سیالیت در سقف لابی همراه با دیوار سنگی تیره، خوشنویسی نورپردازی‌شده «سینا» و پله معلق نورانی.",
      captionEn:
        "Interior continuity of organic ceiling curves paired with backlit Nero stone calligraphy wall and illuminated stair treads.",
      softwareTag: "Archicad · Enscape · Photoreal",
      surfaceTone: "photo",
    },
    {
      id: "int-curved-counter",
      category: "INTERIOR",
      url: "/assets/portfolio/ibn-sina/renders/06-curved-counter.webp",
      titleFa: "کانتر منحنی پذیرش — سنگ مرمر زمردی، چوب گردو و نور مخفی",
      titleEn: "Curved Reception Counter — Emerald Marble, Walnut & Cove LEDs",
      captionFa:
        "ترکیب سنگ مرمر سبز و طوسی با پوسته‌های منحنی نورپردازی‌شده و صفحه گردو در هماهنگی کامل با قوس‌های نما.",
      captionEn:
        "Bespoke curved reception desk combining emerald and grey marble veining, warm LED-lit layered ribs, and walnut counter.",
      softwareTag: "Rhino · Enscape · Photoreal",
      surfaceTone: "photo",
    },
    {
      id: "int-waiting-hall",
      category: "INTERIOR",
      url: "/assets/portfolio/ibn-sina/renders/05-waiting-hall.webp",
      titleFa: "سالن انتظار بیماران و دیوارهای سبز عمودی",
      titleEn: "Patient Waiting Hall & Vertical Living Green Walls",
      captionFa:
        "فضای انتظار روشن با سه قاب دیوار سبز طبیعی، خطوط منحنی سقفی و ارتباط بصری با حیاط و معبر شهری.",
      captionEn:
        "Calm waiting salon framed by three vertical botanical green walls, fluid ceiling ribbons, and glazed courtyard access.",
      softwareTag: "SketchUp · Enscape · Photoreal",
      surfaceTone: "photo",
    },
    {
      id: "photo-01-gfrc-corner",
      category: "EXTERIOR",
      url: "/assets/portfolio/ibn-sina/photos/01-built-gfrc-corner.webp",
      titleFa: "عکس واقعی اجرا — نمای دو نبش قوس‌های GFRC و دیوار بتن اکسپوز",
      titleEn: "Built Site Photo — Corner GFRC Arches & Exposed Concrete Facade",
      captionFa:
        "تصویر واقعی از اجرای نمای دو نبش درمانگاه ابن سینا؛ نصب کامل تیغه‌های سفید قوسی GFRC بر روی صفحات مدولار بتن اکسپوز تیره، دیوار کوتاه محوطه و جفت سردر قوسی ورودی حیاط در سمت راست.",
      captionEn:
        "As-built corner perspective capturing completed curved white GFRC ribs wrapping dark charcoal exposed-concrete panels, recessed upper balconies, low concrete perimeter wall, and twin arched courtyard gates on the right.",
      softwareTag: "Built Photo · عکاسی واقعی",
      surfaceTone: "photo",
    },
    {
      id: "photo-02-arch-gate-detail",
      category: "EXTERIOR",
      url: "/assets/portfolio/ibn-sina/photos/02-built-arch-gate-detail.webp",
      titleFa: "عکس واقعی اجرا — دیتیل قوس‌های GFRC، شبکه بتن اکسپوز و سردر پیاده",
      titleEn: "Built Site Photo — GFRC Arch Rib Detail & Arched Pedestrian Gate",
      captionFa:
        "نمای نزدیک عمودی از انحنای دقیق پنل‌های سفید GFRC، درزبندی منظم بتن اکسپوز، قاب پنجره‌ها و اجرای سردر قوسی ورودی پیاده در مرحله آجرچینی دیوار محوطه.",
      captionEn:
        "Vertical close-up documenting the curved white GFRC arch fins meeting the modular exposed-concrete grid, window reveals, and the arched pedestrian entrance gate during brick wall infill.",
      softwareTag: "Site Progress · اجرا",
      surfaceTone: "photo",
    },
    {
      id: "photo-03-twin-gates-front",
      category: "EXTERIOR",
      url: "/assets/portfolio/ibn-sina/photos/03-built-twin-gates-front.webp",
      titleFa: "عکس واقعی اجرا — نمای روبه‌رو و جفت سردر قوسی ورودی حیاط",
      titleEn: "Built Site Photo — Front Elevation & Twin Arched Courtyard Gates",
      captionFa:
        "نمای اصلی روبه‌رو در مراحل پایانی نازک‌کاری؛ نمایش هم‌زمان سردر قوسی ورودی نفررو و پارکینگ در امتداد زبان فرمی قوس‌های نما و مجاورت با ساختمان همسایه.",
      captionEn:
        "Front facade view during finishing works showcasing both arched GFRC courtyard gates side by side alongside the completed dark exposed-concrete and curved rib facade.",
      softwareTag: "Site Progress · اجرا",
      surfaceTone: "photo",
    },
    {
      id: "photo-04-street-perspective",
      category: "EXTERIOR",
      url: "/assets/portfolio/ibn-sina/photos/04-built-street-perspective.webp",
      titleFa: "عکس واقعی اجرا — پرسپکتیو معبر، ازاره بتن اکسپوز و سردرهای حیاط",
      titleEn: "Built Site Photo — Street Perspective, Perimeter Wall & Arched Gates",
      captionFa:
        "زاویه مایل از سمت خیابان که پیوستگی جداره بتن اکسپوز محوطه، ریتم سه قوس اصلی نما، درخت نبش معبر و دو طاق ورودی حیاط را در بافت شهری دامغان نشان می‌دهد.",
      captionEn:
        "Angled street-level perspective showing the continuous exposed-concrete perimeter plinth, three primary arched facade bays, corner tree, and twin GFRC courtyard portals in Damghan.",
      softwareTag: "Built Photo · عکاسی واقعی",
      surfaceTone: "photo",
    },
    {
      id: "plan-iso-3d",
      category: "PLAN",
      url: "/assets/portfolio/ibn-sina/drawings/axonometric-3d.svg",
      titleFa: "آکسونومتری سه‌بعدی کلی حجم و پوسته GFRC",
      titleEn: "Full Building 3D Isometric Axonometric",
      captionFa:
        "ترسیم خطی برداری آکسونومتری کلی مجموعه، چرخش ریب‌های قوسی از نمای غربی به جنوبی و یکپارچگی دیوار حیاط.",
      captionEn:
        "Clean borderless monochrome B&W vector wireframe illustrating continuous GFRC arch wrap from west to south facade.",
      softwareTag: "Archicad · Rhino · SVG",
      surfaceTone: "paper",
    },
    {
      id: "plan-ground",
      category: "PLAN",
      url: "/assets/portfolio/ibn-sina/drawings/plan-ground-clinic.svg",
      titleFa: "پلان معماری و مبلمان طبقه همکف (درمانگاه تخصصی)",
      titleEn: "Ground Floor Clinical Architecture & Furniture Plan",
      captionFa:
        "سیرکولاسیون تفکیک‌شده ورودی، رمپ دسترسی، سالن ۵۲.۷ متری، پذیرش ۱۴.۲ متری، اتاق پزشک، جراحی، لیزر، سرُم و تزریقات.",
      captionEn:
        "Separated patient flow with accessibility ramps, 52.7m² waiting hall, reception, surgery, laser, serum, and injection suites.",
      softwareTag: "Archicad · Phase-2 · SVG",
      surfaceTone: "paper",
    },
    {
      id: "plan-first",
      category: "PLAN",
      url: "/assets/portfolio/ibn-sina/drawings/plan-first-residential.svg",
      titleFa: "پلان معماری طبقه اول (واحد مسکونی و تراس‌های سبز)",
      titleEn: "First Floor Residential Suite & Terraces Plan",
      captionFa:
        "طراحی طبقه اول با نشیمن ۳۸.۱ متری، غذاخوری ۲۴.۷ متری، آشپزخانه ۱۵ متری، مطبخ، دو خواب مستر و تراس‌های سبز متصل به نما.",
      captionEn:
        "Upper private suite featuring 38.1m² living, dining, dual kitchens, master bedrooms, and landscaped exterior terraces.",
      softwareTag: "Archicad · Phase-2 · SVG",
      surfaceTone: "paper",
    },
    {
      id: "plan-basement",
      category: "PLAN",
      url: "/assets/portfolio/ibn-sina/drawings/plan-basement-parking.svg",
      titleFa: "پلان طبقه زیرزمین (پارکینگ، انبار و فضای آسایش)",
      titleEn: "Basement Parking, Storage & Wellness Level Plan",
      captionFa:
        "تأمین پارکینگ مجموعه، دسترسی عمودی آسانسور و پله، انبار ۲۴.۳ متری و مجموعه نشیمن و جکوزی خصوصی.",
      captionEn:
        "Sub-grade parking layout paired with elevator/stair core, 24.3m² storage, and private wellness lounge.",
      softwareTag: "Archicad · Phase-2 · SVG",
      surfaceTone: "paper",
    },
    {
      id: "elev-west",
      category: "ELEVATION",
      url: "/assets/portfolio/ibn-sina/drawings/elevation-west.svg",
      titleFa: "نمای غربی (نمای اصلی ورودی درمانگاه)",
      titleEn: "West Elevation — Primary Clinical Entrance",
      captionFa:
        "ترسیم خطی سیاه‌وسفید ریتم سه قوس بزرگ GFRC در ارتفاع ۱۰.۷۷ متری بر روی زمینه پنل‌های بتن اکسپوز و سردر ورودی.",
      captionEn:
        "Monochrome linework elevation of the three monumental GFRC arches spanning 10.77m over dark exposed-concrete panel grids.",
      softwareTag: "Archicad · Vector SVG",
      surfaceTone: "paper",
    },
    {
      id: "elev-south",
      category: "ELEVATION",
      url: "/assets/portfolio/ibn-sina/drawings/elevation-south.svg",
      titleFa: "نمای جنوبی و برجسته‌سازی باکس پله و قوس‌های عمودی",
      titleEn: "South Elevation — Vertical Arch Rhythm & Stair Core",
      captionFa:
        "نقشه خطی تداوم زبان قوسی در نمای جنوبی و امتداد تیغه مرتفع GFRC بر روی جداره باکس پله و ورودی رمپ پارکینگ.",
      captionEn:
        "Monochrome B&W line elevation showing GFRC protective arches along the southern face rising above the vertical stair tower.",
      softwareTag: "Archicad · Vector SVG",
      surfaceTone: "paper",
    },
    {
      id: "elev-wall",
      category: "ELEVATION",
      url: "/assets/portfolio/ibn-sina/drawings/elevation-perimeter-wall.svg",
      titleFa: "نمای دیوار محوطه جنوبی و پلان سردر ورودی حیاط",
      titleEn: "South Perimeter Courtyard Wall & Gate Plan",
      captionFa:
        "ترسیم خطی هماهنگی جداره بیرونی حیاط با تکرار موتیف قوس بر روی در ورودی پیاده و دروازه پارکینگ.",
      captionEn:
        "Linear B&W architectural drawing coordinating the courtyard perimeter wall and arched pedestrian/vehicle gates.",
      softwareTag: "Archicad · Phase-2 · SVG",
      surfaceTone: "paper",
    },
    {
      id: "det-gfrc-14",
      category: "DETAIL",
      url: "/assets/portfolio/ibn-sina/drawings/shop-gfrc-panel-14.svg",
      titleFa: "شاپ‌دراوینگ اجرایی قطعه GFRC — دیتیل فریم پشت پنل و مقطع A-A",
      titleEn: "GFRC Panel Shop Drawing 14-00 — Box 4×4×0.2 Subframe & Sec A-A",
      captionFa:
        "نقشه خطی ساخت کارگاهی ریب قوسی شامل درز انقطاع ۱ سانتی‌متری، جوش دور تا دور روی Box 4×4×0.2 و پس‌نشینی ۳.۵ سانتی‌متری فریم.",
      captionEn:
        "Clean B&W shop drawing specifying 1cm panel joints, continuous Box 4×4×0.2 perimeter welding, and 3.5cm edge setback.",
      softwareTag: "AutoCAD · HenZa GFRC · SVG",
      surfaceTone: "paper",
    },
    {
      id: "det-gfrc-22",
      category: "DETAIL",
      url: "/assets/portfolio/ibn-sina/drawings/shop-gfrc-curve-22.svg",
      titleFa: "دیتیل سه‌بعدی قطعات قوسی GFRC و اتصال رادهای ثقلی Ø10",
      titleEn: "Curved GFRC Segment Fabrication & Ø10 Gravity Anchor Rods",
      captionFa:
        "نقشه خطی قالب قطعه منحنی GFRC به همراه جزئیات آرایش رادهای بدون آج فولاد نرم Ø10 جهت مهار ثقل و بار جانبی.",
      captionEn:
        "Monochrome linework fabrication isometric detailing Ø10 smooth steel gravity anchor rods welded to the subframe.",
      softwareTag: "Rhino · AutoCAD · SVG",
      surfaceTone: "paper",
    },
    {
      id: "det-door",
      category: "DETAIL",
      url: "/assets/portfolio/ibn-sina/drawings/detail-entrance-door.svg",
      titleFa: "دیتیل انفجاری و برش‌های اجرایی در ورودی نفررو و پارکینگ",
      titleEn: "Bespoke Entrance Door — Exploded Axonometric & Profile Specs",
      captionFa:
        "ترسیم خطی انفجاری در ورودی با پروفیل Box 80×80 و 40×40، شیشه مات دوجداره ۵ میلی‌متری، توری فلزی مش و لمبه‌های ترموود.",
      captionEn:
        "Linear B&W exploded door assembly pairing steel box sections, double-glazed frosted glass, mesh, and timber louvers.",
      softwareTag: "Rhino · Exploded SVG",
      surfaceTone: "paper",
    },
    {
      id: "det-fence-3d",
      category: "DETAIL",
      url: "/assets/portfolio/ibn-sina/drawings/parametric-fence-3d.svg",
      titleFa: "مدل سه‌بعدی نرده پارامتریک دیوار بیرونی",
      titleEn: "3D Parametric Fence Geometry Model",
      captionFa:
        "ترسیم خطی هندسه نوارهای درهم‌تنیده نرده در زاویه شکست نبش دیوار محوطه قبل از گسترده‌سازی.",
      captionEn:
        "Pre-unfold B&W 3D vector wireframe of interwoven parametric ribbons wrapping cleanly around the angled wall corner.",
      softwareTag: "Rhino · Grasshopper · SVG",
      surfaceTone: "paper",
    },
    {
      id: "det-fence-laser",
      category: "DETAIL",
      url: "/assets/portfolio/ibn-sina/drawings/parametric-fence-laser.svg",
      titleFa: "نقشه گسترده برش لیزر CNC و خطوط خم نرده پارامتریک",
      titleEn: "Unfolded CNC Laser-Cut & Bending Fabrication Sheet",
      captionFa:
        "شیت فنی برداری خطوط برش لیزر، حک، خطوط خم و پروفیل‌های پشتیبان ۲×۲ و ۴×۸ جهت تولید دقیق کارگاهی.",
      captionEn:
        "B&W vector CNC fabrication sheet mapping laser cut paths, etch marks, bend axes, and backing steel profiles.",
      softwareTag: "Grasshopper · CNC · SVG",
      surfaceTone: "paper",
    },
  ],
};
