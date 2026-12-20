export type LegalLocale = "en" | "fa";
export type LegalDocKind = "terms" | "privacy" | "data-handling";

export type LegalClause = {
  id?: string;
  code: string;
  titleEn: string;
  titleFa: string;
  paragraphsEn: string[];
  paragraphsFa: string[];
  bulletsEn?: string[];
  bulletsFa?: string[];
};

export type RetentionRow = {
  categoryEn: string;
  categoryFa: string;
  purposeEn: string;
  purposeFa: string;
  periodEn: string;
  periodFa: string;
  enforcementEn: string;
  enforcementFa: string;
};

export type SubprocessorRow = {
  nameEn: string;
  nameFa: string;
  roleEn: string;
  roleFa: string;
  statusEn: string;
  statusFa: string;
  transferNoteEn: string;
  transferNoteFa: string;
};

export type RevisionEntry = {
  version: string;
  dateEn: string;
  dateFa: string;
  summaryEn: string;
  summaryFa: string;
};

export type PendingLegalField = {
  fieldEn: string;
  fieldFa: string;
  statusEn: string;
  statusFa: string;
  noteEn: string;
  noteFa: string;
};

export const LEGAL_META = {
  effectiveDateEn: "December 20, 2026",
  effectiveDateFa: "۲۹ آذر ۱۴۰۵ (۲۰ دسامبر ۲۰۲۶)",
  version: "v1.1 (Phase 1 — Independent B2B Set)",
  operatorEn: "Neeleh Architecture Office (Founder-led practice, Damghan, Semnan Province, Iran)",
  operatorFa: "دفتر معماری نیله (ساختار مدیریت‌شده توسط مؤسس، دامغان، استان سمنان، ایران)",
  frameworksEn: [
    "GDPR — Regulation (EU) 2016/679 (Principles)",
    "UK GDPR & Data Protection Act 2018 (Awareness)",
    "WIPO / Berne Convention (IP Principles)",
    "UNIDROIT / ICC International B2B Standards",
  ],
  frameworksFa: [
    "اصول GDPR — مقررات اتحادیه اروپا (EU) 2016/679",
    "آگاهی از چارچوب UK GDPR و قانون حفاظت از داده ۲۰۱۸",
    "اصول مالکیت فکری کنوانسیون برن / WIPO",
    "استانداردهای بین‌المللی قراردادهای B2B (UNIDROIT / ICC)",
  ],
  disclaimerEn:
    "Operational governance notice: These documents apply solely to NEELEH Production Support (B2B Office services) and are separate from Neeleh Academy terms and policies. They establish Phase 1 operating standards informed by recognized international principles, and do not constitute legal advice, a claim of third-party certification (such as GDPR compliance certification, ISO/IEC 27001, or SOC 2), or a pre-determination of sanctions, tax, or payment eligibility. Binding commercial engagements require executed written agreements (MSA/SOW, NDA, and where applicable a DPA) reviewed by qualified legal counsel for each party's jurisdiction.",
  disclaimerFa:
    "اطلاعیه حاکمیت عملیاتی: این مستندات منحصراً برای خدمات B2B «پشتیبانی تولید نیله» تنظیم شده‌اند و از قوانین و حریم خصوصی آکادمی نیله مستقل هستند. این متون استانداردهای عملیاتی فاز ۱ را بر پایه اصول شناخته‌شده بین‌المللی تدوین می‌کنند و به منزله مشاوره حقوقی، ادعای گواهی‌نامه شخص ثالث (مانند گواهی انطباق GDPR، ISO/IEC 27001 یا SOC 2) یا تعیین پیشینی مجوز تحریم، مالیات یا درگاه پرداخت نیستند. آغاز همکاری تجاری رسمی منوط به امضای قراردادهای مکتوب (MSA/SOW، قرارداد محرمانگی NDA و در صورت لزوم توافق‌نامه پردازش داده DPA) پس از بررسی مشاور حقوقی واجد شرایط در حوزه قضایی طرفین است.",
} as const;

export const LEGAL_REVISION_HISTORY: readonly RevisionEntry[] = [
  {
    version: "v1.1",
    dateEn: "December 20, 2026",
    dateFa: "۲۹ آذر ۱۴۰۵",
    summaryEn:
      "Separated B2B Production Support legal documents onto dedicated /en/office/legal/ and /fa/office/legal/ routes; added standalone Data Handling policy; aligned security, retention, founder-led structure, and subprocessor statements with verified application code; flagged pending legal identity fields for manual confirmation.",
    summaryFa:
      "جداسازی کامل مستندات حقوقی پشتیبانی تولید B2B در مسیرهای مستقل /fa/office/legal/ و /en/office/legal/؛ افزودن سند مستقل مدیریت داده‌ها؛ تطبیق کامل اظهارات امنیتی، نگهداری داده، ساختار مبتنی بر مؤسس و پردازشگرهای فرعی با کد واقعی سیستم؛ ثبت فهرست موارد حقوقی نیازمند تأیید دستی.",
  },
  {
    version: "v1.0",
    dateEn: "December 19, 2026",
    dateFa: "۲۸ آذر ۱۴۰۵",
    summaryEn:
      "Initial Phase 1 B2B governance framework published alongside general site /terms/ and /privacy/ pages.",
    summaryFa:
      "انتشار نسخه اولیه چارچوب حقوقی فاز ۱ در کنار صفحات عمومی /terms/ و /privacy/ وب‌سایت.",
  },
];

export const LEGAL_PENDING_CONFIRMATION: readonly PendingLegalField[] = [
  {
    fieldEn: "Registered Legal Entity Name",
    fieldFa: "نام رسمی شخصیت حقوقی ثبت‌شده",
    statusEn: "Pending manual confirmation",
    statusFa: "نیازمند تأیید دستی",
    noteEn: "Confirm whether contracts will be executed under a sole proprietorship or registered company name.",
    noteFa: "مشخص شود قراردادها تحت نام شخص حقیقی/دفتر یا شرکت ثبت‌شده منعقد می‌شوند.",
  },
  {
    fieldEn: "Commercial / Tax Registration ID",
    fieldFa: "شماره ثبت شرکت / شناسه ملی / کد اقتصادی",
    statusEn: "Pending manual confirmation",
    statusFa: "نیازمند تأیید دستی",
    noteEn: "Do not publish placeholder numbers; insert verified registration identifiers before binding contracting.",
    noteFa: "هیچ شماره فرضی درج نشده است؛ پیش از عقد قرارداد رسمی، شناسه معتبر وارد شود.",
  },
  {
    fieldEn: "Official Postal / Service Address",
    fieldFa: "نشانی رسمی پستی / ابلاغ قانونی",
    statusEn: "Pending manual confirmation",
    statusFa: "نیازمند تأیید دستی",
    noteEn: "Currently disclosing city/province level only (Damghan, Semnan Province, Iran).",
    noteFa: "در حال حاضر صرفاً شهر و استان (دامغان، استان سمنان، ایران) اعلام شده است.",
  },
  {
    fieldEn: "Dedicated Legal & Privacy Contact Email",
    fieldFa: "ایمیل رسمی حقوقی و حریم خصوصی (و وضعیت DPO)",
    statusEn: "Pending manual confirmation",
    statusFa: "نیازمند تأیید دستی",
    noteEn: "Privacy inquiries currently route through /contact/. Confirm a monitored inbox and whether a DPO is required.",
    noteFa: "درخواست‌های حریم خصوصی فعلاً از طریق /contact/ ثبت می‌شوند. ایمیل اختصاصی و نیاز به DPO بررسی شود.",
  },
  {
    fieldEn: "Hosting Provider, Server Region & Email Relay",
    fieldFa: "ارائه‌دهنده میزبانی، موقعیت سرور و سرویس ایمیل SMTP",
    statusEn: "Pending deployment verification",
    statusFa: "نیازمند تأیید در محیط تولید",
    noteEn: "Verify exact production hosting region, backup storage locations, and SMTP relay DPA terms.",
    noteFa: "منطقه جغرافیایی سرور اصلی، محل ذخیره نسخه‌های پشتیبان و شرایط DPA سرویس‌دهنده SMTP تأیید شود.",
  },
  {
    fieldEn: "Governing Law, Arbitration Seat & Sanctions Counsel",
    fieldFa: "قانون حاکم، مرجع داوری و مشاوره انطباق تحریم",
    statusEn: "Pending external legal counsel",
    statusFa: "نیازمند بررسی مشاور حقوقی",
    noteEn: "Required prior to cross-border paid engagements, invoicing, or regulated data transfers.",
    noteFa: "پیش از آغاز قراردادهای پولی فرامرزی، صدور فاکتور یا انتقال داده‌های مقررات‌گذاری‌شده الزامی است.",
  },
];

export const B2B_TERMS_CLAUSES: readonly LegalClause[] = [
  {
    id: "b2b-production-terms",
    code: "01",
    titleEn: "Operator Identity, Structure & Transparency",
    titleFa: "هویت بهره‌بردار، ساختار عملیاتی و شفافیت",
    paragraphsEn: [
      "NEELEH Production Support is a remote B2B architectural and BIM production service operated by Neeleh Architecture Office, based in Damghan, Semnan Province, Iran. Formal legal entity registration identifiers, street-level service address, and tax details are flagged below for manual confirmation prior to executing binding commercial agreements.",
      "Operations are founder-led, supported by project-based specialist collaborators engaged according to approved scope. Neeleh does not claim fictitious foreign offices, shell registrations, representative addresses, proxy identities, or IP-based geographic cloaking. Separate English and Persian routes exist solely to serve distinct linguistic audiences clearly.",
    ],
    paragraphsFa: [
      "«پشتیبانی تولید نیله» یک خدمت فنی B2B برای پشتیبانی تولید معماری و BIM است که توسط دفتر معماری نیله مستقر در دامغان، استان سمنان، ایران به‌صورت غیرحضوری اداره می‌شود. شناسه ثبت رسمی حقوقی، نشانی کامل پستی و اطلاعات مالیاتی در بخش موارد نیازمند تأیید دستی برای تکمیل پیش از قراردادهای رسمی علامت‌گذاری شده‌اند.",
      "ساختار عملیاتی در حال حاضر مبتنی بر مدیریت مستقیم مؤسس است و بر حسب محدوده توافق‌شده هر پروژه، با همکاری متخصصان پروژه‌ای پشتیبانی می‌شود. نیله هیچ دفتر خارجی غیرواقعی، ثبت شرکت صوری، نشانی ساختگی یا سازوکار پنهان‌سازی موقعیت جغرافیایی ندارد. مسیرهای مستقل انگلیسی و فارسی صرفاً برای خدمات‌رسانی روشن به مخاطبان دو زبان ایجاد شده‌اند.",
    ],
    bulletsEn: [
      "Core Phase 1 service lines: Project Recovery, BIM & CAD Documentation, Production Overflow, and Monthly Studio Support.",
      "Services are strictly business-to-business (B2B) technical production support and do not replace licensed local Architect-of-Record, structural stamp, or municipal permitting responsibilities in the client's jurisdiction.",
      "These terms cover Production Support exclusively and do not govern Neeleh Academy courses, workshops, or student enrollments.",
    ],
    bulletsFa: [
      "چهار دسته اصلی خدمات در فاز ۱: احیای پروژه، مستندسازی BIM و CAD، پشتیبانی در اوج کار و پشتیبانی ماهانه استودیو.",
      "این خدمات صرفاً پشتیبانی تولید فنی (B2B) هستند و جایگزین مسئولیت قانونی معمار دارای پروانه (Architect-of-Record)، مهر مهندسی یا تأییدیه‌های شهرداری در کشور محل پروژه نمی‌شوند.",
      "این شرایط منحصراً مربوط به پشتیبانی تولید B2B است و شامل دوره‌ها، کارگاه‌ها و ثبت‌نام‌های آکادمی نیله نمی‌شود.",
    ],
  },
  {
    id: "intake-and-proposals",
    code: "02",
    titleEn: "Non-Binding Intake, Feasibility Review & Written Proposals",
    titleFa: "غیرالزام‌آور بودن فرم اولیه، امکان‌سنجی فنی و پیشنهاد مکتوب",
    paragraphsEn: [
      "Submitting the Phase 1 project intake form requests an initial feasibility and scoping review only. Submission does not create a binding contract, agency relationship, exclusivity obligation, reservation of capacity, invoice, or payment obligation.",
      "Any proposal issued by Neeleh specifies estimated hours, proposed fee, display currency, scope boundaries, deliverable list, revision assumptions, and target schedule. Proposals remain non-binding invitations to contract until mutually signed in writing (MSA/SOW) after eligibility review.",
    ],
    paragraphsFa: [
      "تکمیل و ارسال فرم اولیه درخواست پروژه در فاز ۱ صرفاً درخواست بررسی امکان‌سنجی و برآورد فنی است و هیچ‌گونه قرارداد الزام‌آور، نمایندگی، انحصار، رزرو قطعی ظرفیت، صدور فاکتور یا تعهد پرداخت ایجاد نمی‌کند.",
      "هر پیشنهاد فنی (Proposal) شامل ساعات تخمینی، مبلغ پیشنهادی، واحد پول نمایشی، مرزهای محدوده کار، فهرست خروجی‌ها، مفروضات اصلاحات و زمان‌بندی هدف است و تا زمان بررسی شرایط انطباق و امضای کتبی قرارداد رسمی (MSA/SOW) الزام‌آور نیست.",
    ],
    bulletsEn: [
      "No online payment collection or automated international invoicing is active in Phase 1.",
      "No fixed response-time guarantee is made for non-binding initial inquiries.",
      "Either party may withdraw from scoping discussions prior to executing a binding written agreement, without penalty.",
    ],
    bulletsFa: [
      "در فاز ۱ هیچ درگاه پرداخت آنلاین یا صدور خودکار فاکتور بین‌المللی فعال نیست.",
      "برای درخواست‌های اولیه غیرالزام‌آور، تعهد زمان پاسخ‌گویی تضمین‌شده ثابت ارائه نمی‌شود.",
      "پیش از امضای قرارداد رسمی مکتوب، هر یک از طرفین می‌توانند بدون جریمه از ادامه مذاکرات اولیه انصراف دهند.",
    ],
  },
  {
    id: "ip-confidentiality",
    code: "03",
    titleEn: "Intellectual Property Rights & Mutual Confidentiality (WIPO / Berne Principles)",
    titleFa: "حقوق مالکیت فکری و محرمانگی متقابل (اصول WIPO و کنوانسیون برن)",
    paragraphsEn: [
      "Pre-existing intellectual property — including client briefs, architectural concepts, design intent, CAD/BIM templates, families, scripts, and brand assets — remains the exclusive property of the party that owned it prior to engagement.",
      "Subject to full execution of a binding written agreement and satisfaction of agreed payment terms, bespoke project deliverables created exclusively for the client will be assigned or licensed as expressly specified in the applicable Statement of Work (SOW). Generic reusable workflows, standard scripts, and know-how that contain no client-identifiable data remain Neeleh's background IP.",
    ],
    paragraphsFa: [
      "کلیه حقوق مالکیت فکری از پیش موجود (Background IP) شامل شرح خدمات کارفرما، کانسپت‌های معماری، تمپلیت‌های CAD/BIM، فمیلی‌ها، اسکریپت‌ها و دارایی‌های برند، منحصراً در مالکیت طرفی باقی می‌ماند که پیش از همکاری مالک آن بوده است.",
      "پس از امضای قرارداد رسمی و ایفای تعهدات مالی توافق‌شده، حقوق خروجی‌های تولیدشده برای پروژه مطابق شرح دقیق قرارداد (SOW) به کارفرما منتقل یا تحت مجوز قرار می‌گیرد. دانش فنی عمومی و ابزارهای استاندارد و قابل استفاده مجدد که فاقد هرگونه داده قابل شناسایی کارفرما هستند در مالکیت فنی نیله باقی می‌مانند.",
    ],
    bulletsEn: [
      "Mutual Confidentiality: Non-public technical, commercial, and business information exchanged during scoping or production may be used strictly to evaluate or perform the engagement.",
      "Portfolio Restriction: Neeleh will not publish client names, confidential project imagery, BIM files, or project outcomes without prior express written authorization.",
      "A standalone Mutual Non-Disclosure Agreement (NDA) must be signed before exchanging confidential drawings, models, or proprietary studio standards.",
    ],
    bulletsFa: [
      "محرمانگی متقابل: اطلاعات غیرعلنی فنی، تجاری و مدیریتی ردوبدل‌شده در ارزیابی یا تولید صرفاً برای همان همکاری قابل استفاده است.",
      "محدودیت انتشار پرتفولیو: نیله نام کارفرما، تصاویر پروژه، فایل BIM یا خروجی کاری کارفرمایان B2B را بدون اجازه کتبی صریح قبلی منتشر نخواهد کرد.",
      "پیش از تبادل هرگونه نقشه، مدل یا استاندارد محرمانه استودیو، امضای توافق‌نامه مستقل عدم افشا (NDA) الزامی است.",
    ],
  },
  {
    id: "quality-and-acceptance",
    code: "04",
    titleEn: "Production Workflow, Quality Control & Deliverable Acceptance",
    titleFa: "گردش‌کار تولید، کنترل کیفیت و معیار تحویل",
    paragraphsEn: [
      "Each request progresses through documented tracking statuses spanning triage, technical feasibility review, compliance review, written proposal approval, production, structured quality-control (QC) review, and delivery. Work is coordinated by the founder with project-based specialist support where required by scope.",
      "Deliverables are checked during QC against the agreed brief, software version, sheet index, layering/naming conventions, and LOD targets specified in the SOW. Clients remain responsible for final statutory review, engineering certification, constructability sign-off, and local regulatory compliance.",
    ],
    paragraphsFa: [
      "هر درخواست در وضعیت‌های مستند داخلی شامل غربالگری اولیه، بررسی امکان‌سنجی فنی، بررسی انطباق، تأیید پروپوزال مکتوب، تولید، بازبینی ساختاریافته کنترل کیفیت (QC) و تحویل پیگیری می‌شود. هماهنگی کار بر عهده مؤسس بوده و در صورت نیاز محدوده پروژه، از همکاری متخصصان پروژه‌ای استفاده می‌شود.",
      "خروجی‌ها در مرحله کنترل کیفیت (QC) با شرح خدمات، نسخه نرم‌افزار، فهرست شیت‌ها، استانداردهای لایه‌بندی و نام‌گذاری و سطح جزئیات (LOD) مندرج در قرارداد تطبیق داده می‌شوند. مسئولیت بازبینی نهایی قانونی، تأییدیه‌های محاسباتی مهندسی، قابلیت اجرا و تطبیق با ضوابط محلی بر عهده کارفرما است.",
    ],
  },
  {
    id: "compliance-eligibility",
    code: "05",
    titleEn: "Cross-Border Compliance, Sanctions, Export Controls & Payment Eligibility",
    titleFa: "انطباق فرامرزی، تحریم‌ها، کنترل صادرات و مجاز بودن پرداخت",
    paragraphsEn: [
      "Cross-border architectural and engineering collaboration may be affected by export controls, economic sanctions, trade restrictions, anti-money-laundering (AML) laws, know-your-customer (KYC) rules, tax regulations, and banking or payment-provider terms of service.",
      "Neeleh does not bypass, evade, or conceal any regulatory restriction, KYC verification, or sanctions obligation. Submitting a request does not establish legal eligibility for an engagement, data transfer, or payment channel. Cross-border requests undergo manual compliance review before any binding proposal is accepted or production begins.",
    ],
    paragraphsFa: [
      "همکاری‌های فرامرزی معماری و مهندسی ممکن است مشمول مقررات کنترل صادرات، تحریم‌های اقتصادی، محدودیت‌های تجاری، قوانین مبارزه با پول‌شویی (AML)، الزامات احراز هویت (KYC)، قوانین مالیاتی و شرایط بانک‌ها یا سرویس‌دهندگان پرداخت باشند.",
      "نیله از هرگونه دور زدن، نقض یا پنهان‌سازی محدودیت‌های قانونی، فرآیندهای KYC یا تعهدات تحریمی خودداری می‌کند. ثبت درخواست اولیه به معنای تأیید مجوز قانونی همکاری، انتقال داده یا کانال پرداخت نیست و درخواست‌های فرامرزی پیش از آغاز تولید تحت بررسی دستی انطباق قرار می‌گیرند.",
    ],
    bulletsEn: [
      "Each party is independently responsible for complying with laws applicable in its own jurisdiction and the project's jurisdiction.",
      "Neeleh reserves the right to pause, decline, or terminate scoping or services if legal eligibility or payment compliance cannot be lawfully verified.",
      "No automated sanctions-screening software or certification is active in Phase 1; review is manual and supplemented by external legal counsel when required.",
    ],
    bulletsFa: [
      "هر طرف مستقلاً مسئول رعایت قوانین لازم‌الاجرا در کشور خود و کشور محل پروژه است.",
      "در صورت عدم امکان احراز مشروعیت قانونی همکاری یا انطباق روش پرداخت، نیله حق تعلیق، رد یا خاتمه درخواست را برای خود محفوظ می‌دارد.",
      "در فاز ۱ هیچ سامانه خودکار غربالگری تحریم یا گواهی انطباق تحریمی فعال نیست و بررسی به‌صورت دستی و در صورت لزوم با مشاوره حقوقی انجام می‌شود.",
    ],
  },
  {
    id: "liability-force-majeure",
    code: "06",
    titleEn: "Warranties, Limitation of Liability & Force Majeure",
    titleFa: "ضمانت‌ها، محدودیت مسئولیت و فورس ماژور",
    paragraphsEn: [
      "Services are provided with reasonable professional skill and care consistent with agreed written specifications. Except as expressly stated in an executed SOW, Neeleh disclaims implied warranties of merchantability, fitness for a specific regulatory purpose, or uninterrupted availability of third-party software.",
      "To the maximum extent permitted by applicable law, neither party shall be liable for indirect, incidental, special, consequential, or punitive damages, and aggregate liability under an executed contract is capped as stipulated in that agreement. Events beyond reasonable control (Force Majeure) — including natural disasters, utility or internet outages, government orders, or regulatory embargoes — excuse temporary non-performance.",
    ],
    paragraphsFa: [
      "خدمات با دقت و مهارت حرفه‌ای متعارف و مطابق مشخصات مکتوب توافق‌شده ارائه می‌شوند. به‌جز موارد صریح قرارداد (SOW)، نیله ضمانت ضمنی برای تناسب با الزامات نظارتی محلی یا دسترسی بی‌وقفه به نرم‌افزارهای شخص ثالث ارائه نمی‌دهد.",
      "تا حداکثر میزان مجاز در قانون حاکم، هیچ‌یک از طرفین در قبال خسارات غیرمستقیم، تبعی، خاص یا جرایم تأخیر مسئول نخواهند بود و سقف مسئولیت کلی دقیقاً در قرارداد امضاشده تعیین می‌شود. رویدادهای خارج از کنترل معقول (فورس ماژور) شامل بلایای طبیعی، قطعی گسترده اینترنت/انرژی، دستورات دولتی یا محدودیت‌های مقرراتی موجب رفع مسئولیت موقت از تأخیر خواهند بود.",
    ],
  },
  {
    id: "disputes-governing-law",
    code: "07",
    titleEn: "Governing Law, Dispute Resolution & Amendments (UNIDROIT / ICC Principles)",
    titleFa: "قانون حاکم، حل اختلاف و اصلاحات (اصول UNIDROIT و ICC)",
    paragraphsEn: [
      "For Phase 1 non-binding inquiries, these terms describe operational policies only. Governing law, competent court or arbitration seat, language of proceedings, and procedural rules for any binding commercial engagement shall be mutually negotiated and recorded in the executed Master Services Agreement (currently pending legal counsel confirmation).",
      "Parties commit to attempting good-faith amicable resolution within 30 calendar days of written dispute notice before initiating formal mediation, arbitration, or litigation. Invalidity of any single provision does not affect remaining provisions (severability).",
    ],
    paragraphsFa: [
      "در مرحله درخواست‌های غیرالزام‌آور فاز ۱، این مفاد صرفاً رویه‌های عملیاتی را توصیف می‌کنند. قانون حاکم، مرجع قضایی یا داوری صالح، زبان رسیدگی و تشریفات اجرایی هر قرارداد تجاری رسمی با توافق طرفین و پس از تأیید مشاور حقوقی در قرارداد اصلی (MSA) ثبت می‌شود.",
      "طرفین متعهد می‌شوند پیش از آغاز میانجی‌گری، داوری یا طرح دعوا، ظرف ۳۰ روز تقویمی از ابلاغ کتبی اختلاف برای حل‌وفصل مسالمت‌آمیز و با حسن‌نیت تلاش کنند. بی‌اعتباری احتمالی یک بند بر اعتبار سایر بندها تأثیری ندارد (تفکیک‌پذیری).",
    ],
  },
];

export const B2B_PRIVACY_CLAUSES: readonly LegalClause[] = [
  {
    id: "b2b-privacy-notice",
    code: "01",
    titleEn: "Data Controller Identity & Scope",
    titleFa: "هویت کنترل‌کننده داده و محدوده پوشش",
    paragraphsEn: [
      "The data controller for B2B inquiries submitted through NEELEH Production Support is Neeleh Architecture Office, Damghan, Semnan Province, Iran. Formal legal entity registration details, street address, and a dedicated privacy inbox/DPO determination are pending manual confirmation prior to binding commercial launch.",
      "This notice applies exclusively to NEELEH Production Support (/en/office/* and /fa/office/* B2B pages and CRM). It does not govern learner or enrollment records processed by Neeleh Academy. Our drafting references GDPR (EU) 2016/679, UK GDPR awareness, and CCPA/CPRA transparency principles; it is not a claim of formal certification.",
    ],
    paragraphsFa: [
      "کنترل‌کننده داده برای درخواست‌های B2B ثبت‌شده در پشتیبانی تولید نیله، دفتر معماری نیله مستقر در دامغان، استان سمنان، ایران است. مشخصات ثبت رسمی حقوقی، نشانی کامل پستی و ایمیل اختصاصی حریم خصوصی (و بررسی لزوم تعیین DPO) پیش از آغاز همکاری‌های تجاری رسمی نیازمند تأیید دستی است.",
      "این اطلاعیه منحصراً مربوط به پشتیبانی تولید نیله (صفحات B2B و CRM مرتبط) است و شامل داده‌های هنرجویان یا ثبت‌نام‌های آکادمی نیله نمی‌شود. تنظیم متن بر پایه اصول GDPR (مقررات 2016/679)، آگاهی از UK GDPR و شفافیت CCPA/CPRA انجام شده و ادعای گواهی‌نامه انطباق رسمی نیست.",
    ],
  },
  {
    id: "lawful-basis-categories",
    code: "02",
    titleEn: "Categories of Data Collected & Lawful Bases (GDPR Art. 5 & 6)",
    titleFa: "دسته‌های اطلاعات جمع‌آوری‌شده و مبانی قانونی پردازش (مواد ۵ و ۶ GDPR)",
    paragraphsEn: [
      "We collect business-contact and non-confidential project-scoping details submitted voluntarily via the project intake form, plus minimal anti-abuse metadata (transient client IP held in memory for rate limiting) and first-party aggregated pageview analytics.",
    ],
    paragraphsFa: [
      "ما صرفاً اطلاعات تماس تجاری و فراداده‌های غیرمحرمانه برآورد پروژه را که داوطلبانه در فرم ثبت می‌شود، به همراه حداقل داده‌های امنیتی مقابله با سوءاستفاده (IP موقت در حافظه برای محدودسازی نرخ درخواست) و آمار بازدید داخلی (first-party) پردازش می‌کنیم.",
    ],
    bulletsEn: [
      "Business Contact Data: contact name, company/studio name, business email, company country, preferred contact method, and optional company website or LinkedIn URL.",
      "Project Scoping Data: requested service category, software and version, project country, project status, expected deadline, estimated work scope, non-confidential description, and optional budget range and preferred working hours/timezone.",
      "Compliance & Workflow Metadata: timestamped processing consent, timestamped authorization confirmation, reference code, workflow status history, internal reviewer notes, and offline proposal records.",
      "Lawful Bases: Pre-contractual steps requested by the inquirer (Art. 6(1)(b)), explicit consent captured at form submission (Art. 6(1)(a)), and legitimate interests in preventing spam and securing the application (Art. 6(1)(f)).",
    ],
    bulletsFa: [
      "اطلاعات تماس تجاری: نام و نام خانوادگی، نام شرکت/استودیو، ایمیل کاری، کشور شرکت، روش تماس ترجیحی و (اختیاری) وب‌سایت شرکت یا لینک LinkedIn.",
      "اطلاعات برآورد فنی پروژه: نوع خدمت درخواستی، نرم‌افزار و نسخه، کشور محل پروژه، وضعیت فعلی، تاریخ تحویل مورد انتظار، برآورد حجم کار، شرح غیرمحرمانه، و (اختیاری) بازه بودجه و منطقه زمانی/ساعات کاری ترجیحی.",
      "فراداده‌های انطباق و گردش‌کار: زمان ثبت رضایت پردازش، زمان تأیید مجوز اشتراک‌گذاری، کد رهگیری، تاریخچه وضعیت گردش‌کار، یادداشت‌های داخلی و سوابق پروپوزال آفلاین.",
      "مبانی قانونی: اقدامات پیش از قرارداد به درخواست متقاضی (ماده 6(1)(b))، رضایت صریح هنگام ثبت فرم (ماده 6(1)(a)) و منافع مشروع برای جلوگیری از هرزنامه و تأمین امنیت سامانه (ماده 6(1)(f)).",
    ],
  },
  {
    id: "subprocessors-transfers",
    code: "03",
    titleEn: "Subprocessors, Analytics, Email & Cross-Border Transfers",
    titleFa: "پردازشگرهای فرعی، آمارگیری، ایمیل و انتقال فرامرزی",
    paragraphsEn: [
      "Neeleh does not sell, rent, or trade B2B contact records to data brokers or ad networks. First-party pagevisit and event tracking is stored in the application database without third-party advertising trackers or marketing pixels.",
      "Production Support requests are NOT transmitted to external AI/LLM APIs (the Gemini integration in the broader repository is restricted to optional Academy tools) and are NOT sent to Telegram Bot APIs. Conditional processors listed below activate only when configured via environment variables by the operator.",
      "Because Neeleh operates from Iran, inquiries from the EU/EEA, UK, or other jurisdictions involve cross-border processing. Before formal engagements involving regulated personal data or confidential project files, appropriate transfer mechanisms (e.g., explicit contractual necessity, Standard Contractual Clauses where applicable, or agreed regional channels) must be reviewed by qualified counsel.",
    ],
    paragraphsFa: [
      "نیله اطلاعات تماس B2B را هرگز به کارگزاران داده یا شبکه‌های تبلیغاتی نمی‌فروشد، اجاره نمی‌دهد و معامله نمی‌کند. آمارگیری بازدید صفحات صرفاً به‌صورت داخلی (first-party) در پایگاه‌داده برنامه ذخیره می‌شود و هیچ ردیاب یا پیکسل تبلیغاتی شخص ثالثی فعال نیست.",
      "درخواست‌های پشتیبانی تولید به APIهای هوش مصنوعی خارجی (اتصال Gemini در مخزن سایت صرفاً محدود به ابزارهای اختیاری آکادمی است) و همچنین به Telegram Bot API ارسال نمی‌شوند. پردازشگرهای مشروط زیر تنها در صورت تنظیم متغیرهای محیطی توسط مدیر سیستم فعال می‌شوند.",
      "با توجه به فعالیت دفتر نیله در ایران، ثبت درخواست از اتحادیه اروپا/EEA، بریتانیا یا سایر کشورها مستلزم پردازش فرامرزی است. پیش از قراردادهای رسمی شامل داده‌های شخصی مقررات‌گذاری‌شده یا فایل‌های محرمانه پروژه، سازوکارهای مناسب انتقال فرامرزی (مانند ضرورت قراردادی، بندهای SCC در صورت شمول یا کانال‌های میزبانی مورد توافق) باید توسط مشاور حقوقی واجد شرایط بررسی شود.",
    ],
  },
  {
    id: "data-subject-rights",
    code: "04",
    titleEn: "Data-Subject Rights & Request Procedure (GDPR Art. 15–22)",
    titleFa: "حقوق صاحبان داده و نحوه ثبت درخواست (مواد ۱۵ تا ۲۲ GDPR)",
    paragraphsEn: [
      "Subject to applicable law and reasonable identity verification, individuals whose business contact data is processed may request access, rectification, erasure, restriction, portability, or objection, or withdraw previously granted consent without affecting prior lawful processing.",
      "To submit a privacy request, contact the office via /contact/ quoting your request reference code (PS-YYYY-XXXXXX) and business email address. You may also raise concerns with a competent data-protection supervisory authority in your jurisdiction.",
    ],
    paragraphsFa: [
      "با رعایت قانون حاکم و پس از احراز هویت معقول، اشخاصی که اطلاعات تماس تجاری آن‌ها پردازش می‌شود می‌توانند درخواست دسترسی، اصلاح، حذف، محدودسازی، انتقال‌پذیری یا اعتراض خود را ثبت کرده یا رضایت قبلی خود را بدون تأثیر بر مشروعیت پردازش‌های گذشته پس بگیرند.",
      "برای ثبت درخواست حریم خصوصی از طریق صفحه /contact/ با ذکر کد رهگیری درخواست (PS-YYYY-XXXXXX) و ایمیل کاری خود مکاتبه کنید. همچنین حق طرح شکایت نزد نهاد ناظر حفاظت از داده در حوزه قضایی شما محفوظ است.",
    ],
  },
];

export const B2B_DATA_HANDLING_CLAUSES: readonly LegalClause[] = [
  {
    id: "phase-1-boundaries",
    code: "01",
    titleEn: "Phase 1 Non-Confidential Intake & Upload Prohibition",
    titleFa: "مرزهای فاز ۱: دریافت اطلاعات غیرمحرمانه و ممنوعیت آپلود فایل",
    paragraphsEn: [
      "Confidential project file uploads are intentionally disabled throughout Phase 1 intake. The intake form accepts structured text fields only and stores no drawing attachments.",
      "Do not submit CAD/DWG, Revit/RVT, Archicad/PLN, Rhino/3DM, PDF drawing sets, private cloud links, passports, national IDs, banking credentials, or special-category personal data (GDPR Art. 9). Any future confidential file exchange requires a signed NDA and a mutually approved secure transfer method.",
    ],
    paragraphsFa: [
      "آپلود فایل‌های محرمانه پروژه در سراسر فاز ۱ عمداً غیرفعال است. فرم درخواست صرفاً فیلدهای متنی ساختاریافته را دریافت می‌کند و هیچ فایل ضمیمه‌ای ذخیره نمی‌سازد.",
      "لطفاً فایل‌های CAD/DWG، Revit/RVT، Archicad/PLN، Rhino/3DM، آلبوم نقشه‌های PDF، لینک‌های ابری خصوصی، گذرنامه، مدارک هویتی، اطلاعات بانکی یا داده‌های حساس ویژه (ماده ۹ GDPR) را ارسال نکنید. هرگونه تبادل فایل محرمانه در مراحل بعدی نیازمند امضای NDA و انتخاب بستر انتقال مورد توافق است.",
    ],
  },
  {
    id: "access-and-roles",
    code: "02",
    titleEn: "Access Control & Personnel Structure",
    titleFa: "کنترل دسترسی و ساختار نیروی انسانی",
    paragraphsEn: [
      "Submitted records are accessible strictly through authenticated operator/staff accounts inside the private CRM dashboard, protected by server-side role-based access control checks (ADMIN role or explicit production.view, production.manage, and production.proposal.manage permissions).",
      "Because Neeleh operates with a founder-led structure, day-to-day intake access is limited to the founder and explicitly authorized collaborators engaged for a specific request on a need-to-know basis.",
    ],
    paragraphsFa: [
      "سوابق ثبت‌شده صرفاً از طریق حساب‌های احراز هویت‌شده بهره‌بردار/همکاران مجاز در داشبورد خصوصی CRM قابل دسترسی است و در سمت سرور با کنترل دسترسی مبتنی بر نقش (نقش ADMIN یا مجوزهای صریح production.view، production.manage و production.proposal.manage) محافظت می‌شود.",
      "با توجه به ساختار مدیریت‌شده توسط مؤسس، دسترسی روزمره به درخواست‌ها محدود به مؤسس و همکاران صراحتاً مجاز بر اساس اصل «نیاز به دانستن» برای همان پروژه خواهد بود.",
    ],
  },
  {
    id: "verified-technical-controls",
    code: "03",
    titleEn: "Verified Technical Safeguards & Known Limitations",
    titleFa: "کنترل‌های فنی تأییدشده در کد و محدودیت‌های شفاف",
    paragraphsEn: [
      "Every control stated below has been verified directly against the running codebase. Controls that are not yet implemented are noted explicitly rather than implied:",
    ],
    paragraphsFa: [
      "تمامی کنترل‌های ذکرشده در زیر مستقیماً در کد واقعی برنامه بررسی و تأیید شده‌اند و محدودیت‌های فعلی به‌صورت شفاف اعلام می‌شوند:",
    ],
    bulletsEn: [
      "Password Hashing: User passwords are hashed with Node.js crypto.scryptSync using a random 16-byte salt (64-byte key) and verified via timingSafeEqual.",
      "Sessions & Revocation: Custom cookie-based sessions (neeleh_session, HttpOnly) signed with HMAC-SHA256 using SESSION_SECRET (or a generated 32-byte key stored in db/.session_secret with 0600 permissions) and verified against revocable database Session records on every authenticated request.",
      "CSRF / Origin Protection: State-changing /api/* requests validate the Origin header against Host/X-Forwarded-Host (with Sec-Fetch-Site: cross-site fallback rejection). Note: non-browser clients omitting both headers are not blocked by this proxy check.",
      "Abuse & Duplicate Controls: Dual in-memory sliding-window IP rate limits (4 req/min and 12 req/10min), visually hidden honeypot field, optional Cloudflare Turnstile verification (active only when valid keys are configured), strict server-side Zod validation, strict http(s) URL checks on website links, and server-side duplicate-submission prevention within a 5-minute window.",
      "Audit Logging (non-WORM): Administrative changes write internal activity and AuditLog rows in the application database. These are operational records — not cryptographically immutable or tamper-proof WORM logs — and write errors on AuditLog are currently caught silently so requests do not fail.",
      "Security Headers: X-Content-Type-Options: nosniff, X-DNS-Prefetch-Control: off, Referrer-Policy: strict-origin-when-cross-origin, and Permissions-Policy are set. Content-Security-Policy is currently deployed in Report-Only mode (not yet enforcing).",
      "Rate-Limiting Limitation: Sliding-window rate limits are stored in process memory; they reset on restart and are not shared across multiple server replicas, and they rely on trusted reverse-proxy IP headers.",
      "Retention Limitation: There is currently no automated scheduled purge/cron job for Production Support records. Listed retention durations are target manual review policies.",
      "No Certifications Claimed: Neeleh does not claim GDPR compliance certification, ISO/IEC 27001, SOC 2, or automated sanctions-screening certification.",
    ],
    bulletsFa: [
      "هش گذرواژه: گذرواژه‌ها با crypto.scryptSync همراه با salt تصادفی ۱۶ بایتی (کلید ۶۴ بایتی) هش و با timingSafeEqual مقایسه می‌شوند.",
      "نشست‌ها و قابلیت ابطال: نشست اختصاصی مبتنی بر کوکی (neeleh_session با پرچم HttpOnly) با HMAC-SHA256 امضا شده و در هر درخواست احراز هویت‌شده با جدول Session دیتابیس تطبیق داده می‌شود (قابل ابطال).",
      "حفاظت CSRF / Origin: درخواست‌های تغییردهنده روی /api/* هدر Origin را با Host/X-Forwarded-Host تطبیق می‌دهند (و درخواست‌های Sec-Fetch-Site: cross-site مسدود می‌شوند). تذکر: کلاینت‌های غیرمرورگری که هر دو هدر را ارسال نکنند مشمول این بررسی نمی‌شوند.",
      "ضداسپم و جلوگیری از ثبت تکراری: محدودیت نرخ دوگانه مبتنی بر IP (۴ درخواست در دقیقه و ۱۲ درخواست در ۱۰ دقیقه)، فیلد تله مخفی (Honeypot)، پشتیبانی اختیاری از Cloudflare Turnstile، اعتبارسنجی دقیق سروری Zod، کنترل پروتکل http(s) روی آدرس وب‌سایت و جلوگیری سروری از ثبت تکراری در بازه ۵ دقیقه‌ای.",
      "ثبت وقایع ممیزی (غیرتغییرناپذیر نیست): تغییرات مدیریتی در جداول Activity و AuditLog پایگاه‌داده ثبت می‌شوند. این سوابق عملیاتی هستند (لاگ‌های WORM رمزنگاری‌شده و غیرقابل ویرایش نیستند) و خطاهای نوشتن AuditLog برای جلوگیری از اختلال فرم نادیده گرفته می‌شوند.",
      "هدرهای امنیتی: هدرهای X-Content-Type-Options: nosniff، Referrer-Policy، X-DNS-Prefetch-Control و Permissions-Policy فعال هستند؛ سیاست Content-Security-Policy فعلاً در حالت Report-Only (گزارش‌دهی و نه مسدودسازی) است.",
      "محدودیت محدودسازی نرخ: شمارنده‌های نرخ در حافظه رم پردازه نگهداری می‌شوند؛ با راه‌اندازی مجدد پاک شده و بین چند نمونه سرور مشترک نیستند.",
      "محدودیت حذف خودکار: در حال حاضر هیچ وظیفه زمان‌بندی‌شده (Cron) برای پاک‌سازی خودکار سوابق پشتیبانی تولید پیاده‌سازی نشده است و بازه‌های جدول نگهداری به‌عنوان سیاست بازبینی دستی تعریف می‌شوند.",
      "عدم ادعای گواهی‌نامه: نیله ادعای دریافت گواهی‌نامه رسمی انطباق GDPR، ISO/IEC 27001، SOC 2 یا غربالگری خودکار تحریم ندارد.",
    ],
  },
  {
    id: "ai-and-external-isolation",
    code: "04",
    titleEn: "External AI Isolation & Webhook Safety",
    titleFa: "ایزوله‌سازی از هوش مصنوعی خارجی و وب‌هوک‌ها",
    paragraphsEn: [
      "Production Support intake and CRM code paths make zero calls to external AI or LLM APIs. Client briefs, contact records, and proposals are not sent to Gemini or any third-party model.",
      "If the operator optionally configures CRM_WEBHOOK_URL (HTTPS only), only minimal lead metadata (event type, reference code, company name, countries, service category, and locale — excluding full project description and email) is forwarded. Note that outbound webhook URL validation checks HTTPS protocol only; operators must ensure CRM_WEBHOOK_URL points solely to a trusted external HTTPS endpoint.",
    ],
    paragraphsFa: [
      "مسیرهای ثبت درخواست و CRM پشتیبانی تولید هیچ فراخوانی به APIهای هوش مصنوعی یا مدل‌های زبانی خارجی انجام نمی‌دهند. شرح پروژه‌ها، اطلاعات تماس و پروپوزال‌ها به Gemini یا سایر مدل‌های شخص ثالث ارسال نمی‌شوند.",
      "در صورت پیکربندی اختیاری متغیر CRM_WEBHOOK_URL (فقط HTTPS) توسط مدیر سیستم، صرفاً فراداده حداقلی (نوع رویداد، کد رهگیری، نام شرکت، کشورها، دسته خدمت و زبان — بدون ایمیل و شرح کامل پروژه) ارسال می‌شود. مدیر سیستم باید صرفاً یک نشانی HTTPS معتبر و مورد اعتماد را برای این متغیر تنظیم کند.",
    ],
  },
];

export const SUBPROCESSORS_AND_TRANSFERS: readonly SubprocessorRow[] = [
  {
    nameEn: "Application Hosting & Database Storage",
    nameFa: "میزبانی وب‌اپلیکیشن و پایگاه‌داده",
    roleEn: "Serves pages, stores Production Support leads/requests/proposals & audit rows",
    roleFa: "ارائه صفحات و ذخیره سوابق درخواست‌ها، لیدها، پروپوزال‌ها و لاگ‌های ممیزی",
    statusEn: "Active (operator deployment dependent)",
    statusFa: "فعال (وابسته به محیط میزبانی مدیر سیستم)",
    transferNoteEn: "Exact host, region, and backup locations require manual verification before launch.",
    transferNoteFa: "موقعیت دقیق سرور و نسخه‌های پشتیبان نیازمند تأیید دستی پیش از راه‌اندازی نهایی است.",
  },
  {
    nameEn: "SMTP Email Relay (nodemailer)",
    nameFa: "سرویس ایمیل SMTP (nodemailer)",
    roleEn: "Optional requester acknowledgment & internal operator notification on intake",
    roleFa: "ارسال اختیاری ایمیل تأیید دریافت به متقاضی و اطلاع‌رسانی داخلی",
    statusEn: "Conditional (inactive unless SMTP_HOST/USER/PASS set)",
    statusFa: "مشروط (غیرفعال تا زمان تنظیم SMTP_HOST/USER/PASS)",
    transferNoteEn: "Review selected email provider's DPA and hosting jurisdiction once configured.",
    transferNoteFa: "پس از انتخاب سرویس‌دهنده SMTP، توافق‌نامه DPA و حوزه قضایی آن بررسی شود.",
  },
  {
    nameEn: "Cloudflare Turnstile",
    nameFa: "Cloudflare Turnstile",
    roleEn: "Optional anti-bot challenge verification on intake submission",
    roleFa: "اعتبارسنجی اختیاری ضدربات در فرم درخواست پروژه",
    statusEn: "Conditional (inactive unless valid Turnstile keys set)",
    statusFa: "مشروط (غیرفعال تا زمان تنظیم کلیدهای معتبر Turnstile)",
    transferNoteEn: "If enabled, receives challenge token and transient requester IP via Cloudflare.",
    transferNoteFa: "در صورت فعال‌سازی، توکن چالش و IP موقت کاربر از طریق Cloudflare پردازش می‌شود.",
  },
  {
    nameEn: "Internal CRM Webhook (HTTPS)",
    nameFa: "وب‌هوک داخلی CRM (HTTPS)",
    roleEn: "Optional forwarding of minimal event metadata (no description or email)",
    roleFa: "ارسال اختیاری فراداده حداقلی رویداد (بدون ایمیل و شرح پروژه)",
    statusEn: "Conditional (inactive unless CRM_WEBHOOK_URL set)",
    statusFa: "مشروط (غیرفعال تا زمان تنظیم CRM_WEBHOOK_URL)",
    transferNoteEn: "Legal transfer assessment depends on the destination endpoint chosen by operator.",
    transferNoteFa: "ارزیابی حقوقی انتقال داده وابسته به سرویس مقصد انتخاب‌شده است.",
  },
  {
    nameEn: "External AI (Gemini) & Telegram Bot",
    nameFa: "هوش مصنوعی خارجی (Gemini) و ربات تلگرام",
    roleEn: "Used strictly in separate Academy features — NOT in Production Support",
    roleFa: "صرفاً در ابزارهای مجزای آکادمی — در پشتیبانی تولید استفاده نمی‌شوند",
    statusEn: "Not used in Production Support",
    statusFa: "عدم استفاده در پشتیبانی تولید",
    transferNoteEn: "Zero Production Support data is sent to these services.",
    transferNoteFa: "هیچ داده‌ای از پشتیبانی تولید به این سرویس‌ها ارسال نمی‌شود.",
  },
];

export const DATA_RETENTION_SCHEDULE: readonly RetentionRow[] = [
  {
    categoryEn: "Declined / Withdrawn Inquiries",
    categoryFa: "درخواست‌های ردشده یا انصراف‌داده",
    purposeEn: "Record outcome & prevent duplicate triage",
    purposeFa: "ثبت نتیجه بررسی و جلوگیری از ارجاع تکراری",
    periodEn: "Up to 12 months (target policy)",
    periodFa: "حداکثر ۱۲ ماه (سیاست هدف)",
    enforcementEn: "Manual review & deletion (no auto-purge job yet)",
    enforcementFa: "بازبینی و حذف دستی (فاقد حذف خودکار)",
  },
  {
    categoryEn: "Active / Open Scoping Requests",
    categoryFa: "درخواست‌های فعال در حال ارزیابی",
    purposeEn: "Feasibility review, compliance check & proposal",
    purposeFa: "امکان‌سنجی، انطباق و صدور پروپوزال",
    periodEn: "Duration of review + 6 months (target policy)",
    periodFa: "مدت بررسی + ۶ ماه (سیاست هدف)",
    enforcementEn: "Manual archive or purge after closure",
    enforcementFa: "بایگانی یا حذف دستی پس از بستن پرونده",
  },
  {
    categoryEn: "Executed B2B Contracts & Proposals",
    categoryFa: "قراردادها و پروپوزال‌های تجاری امضاشده",
    purposeEn: "Contractual performance, tax & dispute defense",
    purposeFa: "اجرای قرارداد، تکالیف مالیاتی و دفاع حقوقی",
    periodEn: "Per statutory period in executed MSA",
    periodFa: "مطابق مدت قانونی مندرج در قرارداد اصلی",
    enforcementEn: "Manual restricted archival",
    enforcementFa: "بایگانی دستی محدود و کنترل‌شده",
  },
  {
    categoryEn: "Security & Audit Logs",
    categoryFa: "لاگ‌های امنیتی و ممیزی داخلی",
    purposeEn: "Abuse prevention & operational traceability",
    purposeFa: "پیشگیری از سوءاستفاده و ردیابی عملیاتی",
    periodEn: "Up to 12–24 months (target policy)",
    periodFa: "حداکثر ۱۲ تا ۲۴ ماه (سیاست هدف)",
    enforcementEn: "Manual rolling review (no auto-purge job yet)",
    enforcementFa: "بازبینی دوره‌ای دستی (فاقد حذف خودکار)",
  },
  {
    categoryEn: "Transient Rate-Limit IP Buckets",
    categoryFa: "داده موقت IP برای محدودسازی نرخ درخواست",
    purposeEn: "Anti-spam sliding-window enforcement",
    purposeFa: "مقابله با هرزنامه و درخواست‌های مکرر",
    periodEn: "10 minutes (in-memory only)",
    periodFa: "۱۰ دقیقه (صرفاً در حافظه رم)",
    enforcementEn: "Automatic eviction from process memory (not saved to DB)",
    enforcementFa: "حذف خودکار از حافظه رم (بدون ذخیره در دیتابیس)",
  },
];
