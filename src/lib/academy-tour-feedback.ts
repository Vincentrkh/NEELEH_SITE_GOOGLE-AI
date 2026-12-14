export type TourCategory = "overview" | "registration" | "learning" | "survey";

export type AcademyTourStep = {
  id: string;
  order: number;
  route: string;
  anchorSelector?: string;
  category: TourCategory;
  categoryFa: string;
  categoryEn: string;
  titleFa: string;
  titleEn: string;
  summaryFa: string;
  summaryEn: string;
  actionHintFa: string;
  actionHintEn: string;
  checklistItemId?: string;
};

export type AcademyChecklistItem = {
  id: string;
  order: number;
  group: "discovery" | "registration" | "support";
  titleFa: string;
  titleEn: string;
  descriptionFa: string;
  descriptionEn: string;
  testRoute: string;
  tourStepId: string;
};

export type RegistrationFrictionOption = {
  id: string;
  labelFa: string;
  labelEn: string;
  hintFa: string;
  hintEn: string;
};

export const ACADEMY_TOUR_STORAGE_KEY = "neeleh-academy-tour-v1";
export const ACADEMY_TOUR_SYNC_EVENT = "neeleh:academy-tour-sync";

export const DEFAULT_TOUR_SAMPLE_COURSE_SLUG = "revit-bim";

export const ACADEMY_TEST_CHECKLIST_ITEMS: AcademyChecklistItem[] = [
  {
    id: "browse_home_overview",
    order: 1,
    group: "discovery",
    titleFa: "مرور صفحه اصلی و ساختار ۳ لایه آکادمی",
    titleEn: "Review homepage & 3-tier academy structure",
    descriptionFa: "بررسی وضوح پیام اصلی، دوره‌های ویژه و نقاط ورود به ثبت‌نام.",
    descriptionEn: "Verify clarity of hero messaging, featured courses, and entry CTAs.",
    testRoute: "/",
    tourStepId: "academy-overview",
  },
  {
    id: "filter_course_catalog",
    order: 2,
    group: "discovery",
    titleFa: "جستجو و فیلتر دوره‌ها در کاتالوگ",
    titleEn: "Filter & browse the course catalog",
    descriptionFa: "امتحان فیلتر سطح (مبتدی تا حرفه‌ای) و دسته‌بندی نرم‌افزارها در کاتالوگ.",
    descriptionEn: "Test tier filters, category tabs, and live remaining seat indicators.",
    testRoute: "/courses",
    tourStepId: "course-catalog",
  },
  {
    id: "inspect_course_syllabus",
    order: 3,
    group: "discovery",
    titleFa: "بررسی صفحه دوره، سرفصل‌ها و دکمه ثبت‌نام",
    titleEn: "Inspect course syllabus, tuition & register CTA",
    descriptionFa: "مطالعه سرفصل‌ها، شهریه، ظرفیت باقی‌مانده و یافتن دکمه شروع ثبت‌نام.",
    descriptionEn: "Check syllabus modules, pricing, remaining seats, and enrollment button.",
    testRoute: `/courses/${DEFAULT_TOUR_SAMPLE_COURSE_SLUG}`,
    tourStepId: "course-detail",
  },
  {
    id: "test_registration_schedule",
    order: 4,
    group: "registration",
    titleFa: "تست انتخاب نوبت / اسلات زمانی استودیو در فرم ثبت‌نام",
    titleEn: "Test cohort & studio time-slot picker in registration form",
    descriptionFa: "بررسی انتخاب نوبت آماده یا اسلات خالی استودیو (شنبه تا چهارشنبه) و تداخل‌ها.",
    descriptionEn: "Try switching between scheduled cohorts and open Sat–Wed studio slots.",
    testRoute: `/register/${DEFAULT_TOUR_SAMPLE_COURSE_SLUG}`,
    tourStepId: "registration-form",
  },
  {
    id: "check_registration_fields",
    order: 5,
    group: "registration",
    titleFa: "بررسی فیلدهای فرم، پیام‌رسان‌ها و کد پیگیری",
    titleEn: "Evaluate form fields, messenger requirement & tracking flow",
    descriptionFa: "بررسی تعداد فیلدها، الزام ثبت حداقل یک پیام‌رسان و توضیحات تایید نهایی.",
    descriptionEn: "Review field clarity, mandatory messenger handle rule, and confirmation flow.",
    testRoute: `/register/${DEFAULT_TOUR_SAMPLE_COURSE_SLUG}`,
    tourStepId: "registration-socials",
  },
  {
    id: "explore_paths_calendar",
    order: 6,
    group: "registration",
    titleFa: "بررسی نقشه مسیرهای یادگیری یا تقویم کلاسی",
    titleEn: "Explore learning paths or live class calendar",
    descriptionFa: "مقایسه مسیر انتخاب دوره از روی نقشه یادگیری (/paths) و تقویم زنده (/calendar).",
    descriptionEn: "Compare finding a course via structured paths or the live calendar.",
    testRoute: "/paths",
    tourStepId: "paths-and-calendar",
  },
  {
    id: "test_advising_or_portal",
    order: 7,
    group: "support",
    titleFa: "بررسی مسیر مشاوره رایگان و پورتال هنرجویان",
    titleEn: "Check advising request & student portal flow",
    descriptionFa: "تست مسیر دریافت مشاوره پیش از ثبت‌نام (/contact) و ورود به کارتابل (/login).",
    descriptionEn: "Inspect free advising request (/contact) and student portal sign-in (/login).",
    testRoute: "/contact",
    tourStepId: "advising-contact",
  },
  {
    id: "explore_learning_hubs",
    order: 8,
    group: "support",
    titleFa: "مرور بخش‌های تکمیلی (سندباکس، AI Lab، واژه‌نامه)",
    titleEn: "Browse supporting hubs (Sandbox, AI Lab, Glossary)",
    descriptionFa: "بررسی دسترسی به ابزارهای یادگیری، آزمایشگاه هوش مصنوعی و واژه‌نامه معماری.",
    descriptionEn: "Check Sandbox dry-run mode, AI Lab, and Architecture Glossary.",
    testRoute: "/ai-lab",
    tourStepId: "portal-and-hubs",
  },
];

export const ACADEMY_TOUR_STEPS: AcademyTourStep[] = [
  {
    id: "academy-overview",
    order: 1,
    route: "/",
    anchorSelector: "#top",
    category: "overview",
    categoryFa: "آشنایی با آکادمی",
    categoryEn: "Academy Overview",
    titleFa: "نمای کلی آکادمی معماری نیله و ۴ مسیر ثبت‌نام",
    titleEn: "Neeleh Academy Overview & 4 Registration Pathways",
    summaryFa:
      "آکادمی نیله ۲۱ دوره تخصصی در ۳ سطح (پایه، میانی، حرفه‌ای) با ظرفیت ۵ تا ۶ نفر در هر گروه برگزار می‌کند. از اینجا می‌توانید از ۴ مسیر به ثبت‌نام برسید: کاتالوگ دوره‌ها، راهنمای مسیر، تقویم زنده یا مشاوره رایگان.",
    summaryEn:
      "Neeleh Academy offers 21 courses across 3 tiers in focused 5–6 seat studio cohorts. You can enroll through 4 paths: the course catalog, guided path finder, live calendar, or free advising.",
    actionHintFa: "دکمه‌های بالای صفحه یا بخش دوره‌های ویژه را ببینید و هنگام آمادگی به مرحله بعد بروید.",
    actionHintEn: "Review the hero actions and featured tracks below, then advance to explore Path 1.",
    checklistItemId: "browse_home_overview",
  },
  {
    id: "course-catalog",
    order: 2,
    route: "/courses",
    anchorSelector: "main h1",
    category: "registration",
    categoryFa: "مسیر ثبت‌نام ۱",
    categoryEn: "Registration Path 1",
    titleFa: "کشف و مقایسه دوره‌ها در کاتالوگ زنده",
    titleEn: "Discover & Filter Courses in Live Catalog",
    summaryFa:
      "در کاتالوگ می‌توانید دوره‌ها را بر اساس سطح (مبتدی، میانی، حرفه‌ای)، نرم‌افزار و دسته‌بندی فیلتر کنید و ظرفیت باقی‌مانده واقعی هر دوره را ببینید.",
    summaryEn:
      "Filter the catalog by skill tier, category, or software stack while seeing real-time seat availability for every course.",
    actionHintFa: "یکی از فیلترهای سطح یا جستجو را امتحان کنید؛ آیا یافتن دوره مناسب سریع است؟",
    actionHintEn: "Try switching tier filters or searching for a tool to test discovery speed.",
    checklistItemId: "filter_course_catalog",
  },
  {
    id: "course-detail",
    order: 3,
    route: `/courses/${DEFAULT_TOUR_SAMPLE_COURSE_SLUG}`,
    anchorSelector: "aside",
    category: "registration",
    categoryFa: "مسیر ثبت‌نام ۱ · جزئیات",
    categoryEn: "Path 1 · Course Details",
    titleFa: "سرفصل، ظرفیت زنده و کارت ثبت‌نام دوره",
    titleEn: "Syllabus, Live Seats & Enrollment Card",
    summaryFa:
      "در صفحه هر دوره، خروجی‌های عملی، سرفصل جلسات، پیش‌نیازها و کارت وضعیت ظرفیت/شهریه نمایش داده می‌شود. دکمه «ثبت‌نام و رزرو صندلی» شما را مستقیم به فرم ثبت‌نام می‌برد.",
    summaryEn:
      "Each course page lists deliverables, syllabus modules, prerequisites, and a sticky enrollment card with live capacity leading straight to registration.",
    actionHintFa: "به جایگاه کارت شهریه و دکمه «ثبت‌نام و رزرو صندلی» روی موبایل و دسکتاپ دقت کنید.",
    actionHintEn: "Check how clear the tuition card and 'Register & reserve seat' CTA are.",
    checklistItemId: "inspect_course_syllabus",
  },
  {
    id: "registration-form",
    order: 4,
    route: `/register/${DEFAULT_TOUR_SAMPLE_COURSE_SLUG}`,
    anchorSelector: "form",
    category: "registration",
    categoryFa: "مسیر ثبت‌نام ۲ · زمان‌بندی",
    categoryEn: "Registration Path 2 · Scheduling",
    titleFa: "انتخاب نوبت کلاس یا اسلات زمانی استودیو",
    titleEn: "Select Cohort or Open Studio Time Slot",
    summaryFa:
      "به‌خاطر ساختار تک‌مدرس و تک‌کلاس آکادمی (شنبه تا چهارشنبه، ۰۸:۳۰ تا ۱۳:۳۰)، فرم ثبت‌نام به‌صورت هوشمند نوبت‌های آماده یا اسلات‌های بدون تداخل تقویم استودیو را نشان می‌دهد.",
    summaryEn:
      "Because the studio runs a single instructor and classroom (Sat–Wed, 08:30–13:30), the form prevents double-booking by letting you pick open cohorts or conflict-free time slots.",
    actionHintFa: "بین تب «نوبت‌های برنامه‌ریزی‌شده» و «اسلات‌های باز استودیو» جابه‌جا شوید.",
    actionHintEn: "Toggle between scheduled cohorts and open studio time slots to test clarity.",
    checklistItemId: "test_registration_schedule",
  },
  {
    id: "registration-socials",
    order: 5,
    route: `/register/${DEFAULT_TOUR_SAMPLE_COURSE_SLUG}`,
    anchorSelector: "form",
    category: "registration",
    categoryFa: "مسیر ثبت‌نام ۲ · تکمیل فرم",
    categoryEn: "Path 2 · Form & Tracking",
    titleFa: "فیلدهای هویتی، پیام‌رسان الزامی و کد پیگیری",
    titleEn: "Profile Fields, Mandatory Messenger & Tracking Code",
    summaryFa:
      "برای هماهنگی سریع گروه ۵ تا ۶ نفره، ثبت حداقل یک پیام‌رسان (تلگرام، واتساپ، ایتا، بله، اینستاگرام یا لینکدین) الزامی است. پس از ثبت، کد پیگیری و حساب کاربری هنرجو ساخته می‌شود.",
    summaryEn:
      "At least one messenger or social handle is required so advisors can coordinate small cohorts quickly. Submitting issues a tracking code and creates your student portal access.",
    actionHintFa: "بررسی کنید آیا طول فرم، ترتیب فیلدها و پیام خطای پیام‌رسان برایتان روشن است.",
    actionHintEn: "Check whether field count, order, and social contact hints feel intuitive.",
    checklistItemId: "check_registration_fields",
  },
  {
    id: "paths-and-calendar",
    order: 6,
    route: "/paths",
    anchorSelector: "main",
    category: "registration",
    categoryFa: "مسیر ثبت‌نام ۳ · نقشه و تقویم",
    categoryEn: "Path 3 · Learning Paths & Calendar",
    titleFa: "مسیرهای یادگیری ساختاریافته و تقویم کلاسی",
    titleEn: "Structured Learning Paths & Live Calendar",
    summaryFa:
      "اگر هنوز نمی‌دانید کدام نرم‌افزار اولویت دارد، صفحه «مسیرهای یادگیری» (/paths) ترتیب دوره‌ها را از ورود تا سطح حرفه‌ای می‌چیند و صفحه «تقویم» (/calendar) زمان شروع کلاس‌ها را نمایش می‌دهد.",
    summaryEn:
      "Unsure which software comes first? Learning Paths (/paths) sequences beginner-to-pro tracks, while the Studio Calendar (/calendar) lists exact dates with .ics downloads.",
    actionHintFa: "ببینید آیا اتصال بین نقشه مسیر و ثبت‌نام مستقیم دوره به اندازه کافی سریع است.",
    actionHintEn: "Verify if jumping from a recommended track to enrollment feels effortless.",
    checklistItemId: "explore_paths_calendar",
  },
  {
    id: "advising-contact",
    order: 7,
    route: "/contact",
    anchorSelector: "main",
    category: "registration",
    categoryFa: "مسیر ثبت‌نام ۴ · مشاوره",
    categoryEn: "Path 4 · Free Advising",
    titleFa: "درخواست مشاوره رایگان و تعیین سطح پیش از ثبت‌نام",
    titleEn: "Free Advising & Placement Request",
    summaryFa:
      "بازدیدکنندگانی که بین چند دوره مردد هستند یا برای تیم دفتر معماری خود نیاز به برنامه اختصاصی دارند، می‌توانند بدون نیاز به ثبت‌نام کامل، از صفحه تماس (/contact) یا فرم صفحه اصلی درخواست مشاوره بفرستند.",
    summaryEn:
      "Visitors unsure between tracks—or needing custom B2B firm training—can submit an advising request on /contact without filling out the full enrollment flow.",
    actionHintFa: "فرم درخواست مشاوره و اطلاعات تماس حضوری دامغان را بررسی کنید.",
    actionHintEn: "Inspect the advising form and Damghan studio location details.",
    checklistItemId: "test_advising_or_portal",
  },
  {
    id: "portal-and-hubs",
    order: 8,
    route: "/ai-lab",
    anchorSelector: "main",
    category: "learning",
    categoryFa: "سایر بخش‌ها و آزمون",
    categoryEn: "Learning Hubs & Portal",
    titleFa: "پنل هنرجو، آزمایشگاه AI، سندباکس و واژه‌نامه",
    titleEn: "Student Panel, AI Lab, Sandbox & Glossary",
    summaryFa:
      "پس از ثبت‌نام، در پورتال (/login ← /panel) وضعیت تایید، گانت حضور و غیاب، جزوه‌ها و آزمون/گواهینامه معتبر (/certificates) در دسترس است. پیش از ثبت‌نام هم بخش‌های آزمایشگاه AI (/ai-lab)، سندباکس (/sandbox) و واژه‌نامه (/glossary) قابل بررسی هستند.",
    summaryEn:
      "After enrolling, /login -> /panel gives access to attendance tracking, handouts, exams, and verified certificates (/certificates). Visitors can also explore /ai-lab, /sandbox, and /glossary.",
    actionHintFa: "در مرحله آخر به صفحه نظرسنجی بروید تا چک‌لیست دوره تست را ثبت کنید.",
    actionHintEn: "Next, jump to the test-period survey to submit your checklist & suggestions.",
    checklistItemId: "explore_learning_hubs",
  },
];

export const REGISTRATION_FRICTION_OPTIONS: RegistrationFrictionOption[] = [
  {
    id: "schedule_picker_unclear",
    labelFa: "پیچیدگی انتخاب نوبت یا ساعت استودیو",
    labelEn: "Schedule / studio time-slot picker was confusing",
    hintFa: "تفاوت نوبت آماده و اسلات باز استودیو روشن نبود",
    hintEn: "Difference between cohort sessions and open studio slots",
  },
  {
    id: "social_handle_friction",
    labelFa: "ابهام در اجباری بودن آیدی پیام‌رسان",
    labelEn: "Mandatory messenger/social handle felt unclear",
    hintFa: "نیاز به حداقل یک پیام‌رسان در نگاه اول مشخص نبود",
    hintEn: "Requirement for at least one social handle",
  },
  {
    id: "too_many_form_fields",
    labelFa: "طولانی بودن فرم ثبت‌نام یا تعداد فیلدها",
    labelEn: "Registration form felt too long / too many fields",
    hintFa: "فیلدهای تحصیلی یا رمز عبور در مرحله اول زیاد است",
    hintEn: "Too many optional/profile fields during initial sign-up",
  },
  {
    id: "pricing_payment_unclear",
    labelFa: "نامشخص بودن فرآیند پرداخت یا قسط‌بندی",
    labelEn: "Payment & confirmation workflow was unclear",
    hintFa: "نحوه پرداخت شهریه پس از ثبت‌نام اولیه مبهم بود",
    hintEn: "What happens between submitting and paying tuition",
  },
  {
    id: "missing_course_comparison",
    labelFa: "دشواری مقایسه دوره‌ها و انتخاب سطح مناسب",
    labelEn: "Hard to compare courses or pick the right tier",
    hintFa: "پیش‌نیازها یا تفاوت دوره‌های مشابه سریع قابل تشخیص نبود",
    hintEn: "Comparing prerequisites across similar courses",
  },
  {
    id: "login_password_confusion",
    labelFa: "ابهام بین ثبت‌نام مهمان و ورود با حساب قبلی",
    labelEn: "Guest registration vs existing account login confusion",
    hintFa: "کاربر نمی‌داند اگر حساب دارد یا ندارد چه کند",
    hintEn: "Creating password during registration vs logging in first",
  },
  {
    id: "mobile_navigation_hard",
    labelFa: "دشواری پیمایش یا خوانایی در نمایشگر موبایل",
    labelEn: "Mobile layout, scrolling, or button placement issues",
    hintFa: "دکمه‌های چسبان، منو یا جدول‌ها در موبایل راحت نبود",
    hintEn: "Sticky controls, forms, or tables on small screens",
  },
  {
    id: "no_major_friction",
    labelFa: "مانع جدی ندیدم — مسیر ثبت‌نام روان بود",
    labelEn: "No major friction — registration flow was smooth",
    hintFa: "تجربه کلی ثبت‌نام شفاف و بدون گره بود",
    hintEn: "Everything felt clear end-to-end",
  },
];

export const PREFERRED_PATH_OPTIONS = [
  {
    id: "COURSE_CATALOG",
    labelFa: "کاتالوگ دوره‌ها ← صفحه دوره ← ثبت‌نام مستقیم",
    labelEn: "Course Catalog -> Course Page -> Direct Registration",
  },
  {
    id: "PATH_GUIDE",
    labelFa: "راهنمای انتخاب مسیر و نقشه یادگیری (/paths)",
    labelEn: "Course Path Guide & Learning Tracks (/paths)",
  },
  {
    id: "CALENDAR",
    labelFa: "تقویم زنده استودیو و انتخاب اسلات زمانی (/calendar)",
    labelEn: "Live Studio Calendar & Time Slots (/calendar)",
  },
  {
    id: "CONSULTATION",
    labelFa: "درخواست مشاوره رایگان پیش از ثبت‌نام (/contact)",
    labelEn: "Free Advising Before Enrolling (/contact)",
  },
  {
    id: "SANDBOX",
    labelFa: "تست آزمایشی در سندباکس یا تور معرفی (/sandbox)",
    labelEn: "Sandbox Dry-Run or Guided Tour (/sandbox)",
  },
] as const;

export const TESTER_ROLE_OPTIONS = [
  { id: "VISITOR", labelFa: "بازدیدکننده عمومی", labelEn: "General Visitor" },
  { id: "ARCHITECTURE_STUDENT", labelFa: "دانشجوی معماری", labelEn: "Architecture Student" },
  { id: "JUNIOR_ARCHITECT", labelFa: "معمار / طراح", labelEn: "Practicing Architect" },
  { id: "FIRM_MANAGER", labelFa: "مدیر دفتر معماری", labelEn: "Firm Lead / Manager" },
  { id: "TEAM_TESTER", labelFa: "عضو تیم تست / همکار", labelEn: "QA / Internal Tester" },
] as const;

export const FEEDBACK_STATUS_OPTIONS = [
  { id: "NEW", labelFa: "جدید", labelEn: "New" },
  { id: "REVIEWED", labelFa: "بررسی‌شده", labelEn: "Reviewed" },
  { id: "RESOLVED", labelFa: "اصلاح‌شده", labelEn: "Resolved" },
] as const;

const VALID_CHECKLIST_IDS = new Set(ACADEMY_TEST_CHECKLIST_ITEMS.map((i) => i.id));
const VALID_FRICTION_IDS = new Set(REGISTRATION_FRICTION_OPTIONS.map((i) => i.id));
const VALID_PREFERRED_PATHS = new Set<string>(PREFERRED_PATH_OPTIONS.map((i) => i.id));
const VALID_TESTER_ROLES = new Set<string>(TESTER_ROLE_OPTIONS.map((i) => i.id));
const VALID_STATUSES = new Set<string>(FEEDBACK_STATUS_OPTIONS.map((i) => i.id));

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, maxLen);
}

function clampRating(value: unknown): number | null {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(num) || num < 1 || num > 5) return null;
  return num;
}

export type NormalizedFeedbackInput = {
  sessionKey: string | null;
  testerName: string | null;
  testerRole: string;
  contactInfo: string | null;
  completedChecklist: string[];
  checklistTotal: number;
  checklistCompleted: number;
  easeRating: number;
  registrationClarity: number;
  scheduleSelectionClarity: number;
  tourHelpful: number | null;
  preferredPath: string;
  frictionPoints: string[];
  mostConfusingStep: string | null;
  suggestions: string;
  testedDevice: "desktop" | "mobile" | "tablet";
  lang: "fa" | "en";
  pagePath: string;
};

export function validateAndNormalizeFeedbackPayload(
  raw: unknown,
):
  | { ok: true; data: NormalizedFeedbackInput }
  | { ok: false; errorFa: string; errorEn: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      ok: false,
      errorFa: "ساختار داده‌های ارسالی نامعتبر است.",
      errorEn: "Invalid submission payload.",
    };
  }

  const obj = raw as Record<string, unknown>;

  const easeRating = clampRating(obj.easeRating);
  const registrationClarity = clampRating(obj.registrationClarity);
  const scheduleSelectionClarity = clampRating(obj.scheduleSelectionClarity);

  if (!easeRating || !registrationClarity || !scheduleSelectionClarity) {
    return {
      ok: false,
      errorFa: "لطفاً هر سه امتیاز ۱ تا ۵ (سهولت کلی، شفافیت ثبت‌نام و انتخاب نوبت) را انتخاب کنید.",
      errorEn: "Please provide all three 1–5 ratings (overall ease, registration clarity, and schedule selection).",
    };
  }

  let tourHelpful: number | null = null;
  if (obj.tourHelpful !== null && obj.tourHelpful !== undefined && obj.tourHelpful !== "") {
    tourHelpful = clampRating(obj.tourHelpful);
    if (!tourHelpful) {
      return {
        ok: false,
        errorFa: "امتیاز تور معرفی باید بین ۱ تا ۵ باشد.",
        errorEn: "Tour helpfulness rating must be between 1 and 5.",
      };
    }
  }

  const rawChecklist = Array.isArray(obj.completedChecklist) ? obj.completedChecklist : [];
  const completedChecklist = Array.from(
    new Set(
      rawChecklist
        .filter((x): x is string => typeof x === "string" && VALID_CHECKLIST_IDS.has(x)),
    ),
  );

  const rawFrictions = Array.isArray(obj.frictionPoints) ? obj.frictionPoints : [];
  const frictionPoints = Array.from(
    new Set(
      rawFrictions
        .filter((x): x is string => typeof x === "string" && VALID_FRICTION_IDS.has(x)),
    ),
  );

  const testerRole =
    typeof obj.testerRole === "string" && VALID_TESTER_ROLES.has(obj.testerRole)
      ? obj.testerRole
      : "VISITOR";

  const preferredPath =
    typeof obj.preferredPath === "string" && VALID_PREFERRED_PATHS.has(obj.preferredPath)
      ? obj.preferredPath
      : "COURSE_CATALOG";

  const testedDeviceRaw = typeof obj.testedDevice === "string" ? obj.testedDevice : "desktop";
  const testedDevice: "desktop" | "mobile" | "tablet" =
    testedDeviceRaw === "mobile" || testedDeviceRaw === "tablet" ? testedDeviceRaw : "desktop";

  const lang: "fa" | "en" = obj.lang === "en" ? "en" : "fa";

  const testerName = cleanText(obj.testerName, 120) || null;
  const contactInfo = cleanText(obj.contactInfo, 120) || null;
  const mostConfusingStep = cleanText(obj.mostConfusingStep, 200) || null;
  const suggestions = cleanText(obj.suggestions, 2000);
  const sessionKey = cleanText(obj.sessionKey, 80) || null;
  const rawPagePath = cleanText(obj.pagePath, 160);
  const pagePath = rawPagePath.startsWith("/") ? rawPagePath : "/tour";

  if (completedChecklist.length === 0 && !suggestions && frictionPoints.length === 0) {
    return {
      ok: false,
      errorFa: "لطفاً حداقل یک مورد از چک‌لیست تست، موانع مشاهده‌شده یا پیشنهاد متنی را ثبت کنید.",
      errorEn: "Please complete at least one checklist item, select an observation, or add a suggestion.",
    };
  }

  return {
    ok: true,
    data: {
      sessionKey,
      testerName,
      testerRole,
      contactInfo,
      completedChecklist,
      checklistTotal: ACADEMY_TEST_CHECKLIST_ITEMS.length,
      checklistCompleted: completedChecklist.length,
      easeRating,
      registrationClarity,
      scheduleSelectionClarity,
      tourHelpful,
      preferredPath,
      frictionPoints,
      mostConfusingStep,
      suggestions,
      testedDevice,
      lang,
      pagePath,
    },
  };
}

export function isValidFeedbackStatus(value: unknown): value is "NEW" | "REVIEWED" | "RESOLVED" {
  return typeof value === "string" && VALID_STATUSES.has(value);
}

export function safeParseStringArray(json: string | null | undefined): string[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is string => typeof x === "string");
  } catch {
    return [];
  }
}

export type FeedbackRecordLike = {
  id: string;
  testerName: string | null;
  testerRole: string;
  contactInfo: string | null;
  completedChecklistJson: string;
  checklistTotal: number;
  checklistCompleted: number;
  easeRating: number;
  registrationClarity: number;
  scheduleSelectionClarity: number;
  tourHelpful: number | null;
  preferredPath: string;
  frictionPointsJson: string;
  mostConfusingStep: string | null;
  suggestions: string;
  testedDevice: string;
  lang: string;
  status: string;
  adminNote: string | null;
  createdAt: Date | string;
};

export type FeedbackAnalyticsSummary = {
  totalCount: number;
  newCount: number;
  reviewedCount: number;
  resolvedCount: number;
  avgChecklistPercent: number;
  avgEaseRating: number;
  avgRegistrationClarity: number;
  avgScheduleClarity: number;
  avgTourHelpful: number | null;
  checklistStats: {
    id: string;
    titleFa: string;
    titleEn: string;
    count: number;
    percent: number;
  }[];
  frictionStats: {
    id: string;
    labelFa: string;
    labelEn: string;
    count: number;
    percent: number;
  }[];
  pathStats: {
    id: string;
    labelFa: string;
    labelEn: string;
    count: number;
    percent: number;
  }[];
  deviceStats: {
    device: string;
    count: number;
    percent: number;
  }[];
};

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

export function aggregateAcademyFeedback(rows: FeedbackRecordLike[]): FeedbackAnalyticsSummary {
  const totalCount = rows.length;
  if (totalCount === 0) {
    return {
      totalCount: 0,
      newCount: 0,
      reviewedCount: 0,
      resolvedCount: 0,
      avgChecklistPercent: 0,
      avgEaseRating: 0,
      avgRegistrationClarity: 0,
      avgScheduleClarity: 0,
      avgTourHelpful: null,
      checklistStats: ACADEMY_TEST_CHECKLIST_ITEMS.map((item) => ({
        id: item.id,
        titleFa: item.titleFa,
        titleEn: item.titleEn,
        count: 0,
        percent: 0,
      })),
      frictionStats: REGISTRATION_FRICTION_OPTIONS.map((f) => ({
        id: f.id,
        labelFa: f.labelFa,
        labelEn: f.labelEn,
        count: 0,
        percent: 0,
      })),
      pathStats: PREFERRED_PATH_OPTIONS.map((p) => ({
        id: p.id,
        labelFa: p.labelFa,
        labelEn: p.labelEn,
        count: 0,
        percent: 0,
      })),
      deviceStats: [
        { device: "desktop", count: 0, percent: 0 },
        { device: "mobile", count: 0, percent: 0 },
        { device: "tablet", count: 0, percent: 0 },
      ],
    };
  }

  let newCount = 0;
  let reviewedCount = 0;
  let resolvedCount = 0;
  let checklistPctSum = 0;
  let easeSum = 0;
  let regClaritySum = 0;
  let schedClaritySum = 0;
  let tourHelpfulSum = 0;
  let tourHelpfulCount = 0;

  const checklistCounts = new Map<string, number>();
  const frictionCounts = new Map<string, number>();
  const pathCounts = new Map<string, number>();
  const deviceCounts = new Map<string, number>();

  for (const row of rows) {
    if (row.status === "NEW") newCount += 1;
    else if (row.status === "REVIEWED") reviewedCount += 1;
    else if (row.status === "RESOLVED") resolvedCount += 1;

    const total = Math.max(1, row.checklistTotal || ACADEMY_TEST_CHECKLIST_ITEMS.length);
    const items = safeParseStringArray(row.completedChecklistJson);
    const completed = Math.min(total, items.length || row.checklistCompleted || 0);
    checklistPctSum += (completed / total) * 100;

    for (const id of items) {
      checklistCounts.set(id, (checklistCounts.get(id) ?? 0) + 1);
    }

    const frictions = safeParseStringArray(row.frictionPointsJson);
    for (const id of frictions) {
      frictionCounts.set(id, (frictionCounts.get(id) ?? 0) + 1);
    }

    pathCounts.set(row.preferredPath, (pathCounts.get(row.preferredPath) ?? 0) + 1);
    deviceCounts.set(row.testedDevice, (deviceCounts.get(row.testedDevice) ?? 0) + 1);

    easeSum += row.easeRating;
    regClaritySum += row.registrationClarity;
    schedClaritySum += row.scheduleSelectionClarity;
    if (typeof row.tourHelpful === "number" && row.tourHelpful >= 1) {
      tourHelpfulSum += row.tourHelpful;
      tourHelpfulCount += 1;
    }
  }

  const checklistStats = ACADEMY_TEST_CHECKLIST_ITEMS.map((item) => {
    const count = checklistCounts.get(item.id) ?? 0;
    return {
      id: item.id,
      titleFa: item.titleFa,
      titleEn: item.titleEn,
      count,
      percent: Math.round((count / totalCount) * 100),
    };
  });

  const frictionStats = REGISTRATION_FRICTION_OPTIONS.map((f) => {
    const count = frictionCounts.get(f.id) ?? 0;
    return {
      id: f.id,
      labelFa: f.labelFa,
      labelEn: f.labelEn,
      count,
      percent: Math.round((count / totalCount) * 100),
    };
  }).sort((a, b) => b.count - a.count);

  const pathStats = PREFERRED_PATH_OPTIONS.map((p) => {
    const count = pathCounts.get(p.id) ?? 0;
    return {
      id: p.id,
      labelFa: p.labelFa,
      labelEn: p.labelEn,
      count,
      percent: Math.round((count / totalCount) * 100),
    };
  }).sort((a, b) => b.count - a.count);

  const deviceStats = ["desktop", "mobile", "tablet"].map((device) => {
    const count = deviceCounts.get(device) ?? 0;
    return {
      device,
      count,
      percent: Math.round((count / totalCount) * 100),
    };
  });

  return {
    totalCount,
    newCount,
    reviewedCount,
    resolvedCount,
    avgChecklistPercent: Math.round(checklistPctSum / totalCount),
    avgEaseRating: round1(easeSum / totalCount),
    avgRegistrationClarity: round1(regClaritySum / totalCount),
    avgScheduleClarity: round1(schedClaritySum / totalCount),
    avgTourHelpful: tourHelpfulCount > 0 ? round1(tourHelpfulSum / tourHelpfulCount) : null,
    checklistStats,
    frictionStats,
    pathStats,
    deviceStats,
  };
}
