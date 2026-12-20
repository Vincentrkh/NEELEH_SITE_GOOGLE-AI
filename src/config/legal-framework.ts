export type LegalLocale = "en" | "fa";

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
  actionEn: string;
  actionFa: string;
};

export const LEGAL_META = {
  effectiveDateEn: "December 19, 2026",
  effectiveDateFa: "۲۸ آذر ۱۴۰۵ (۱۹ دسامبر ۲۰۲۶)",
  version: "Phase 1 — Framework v1.0",
  operatorEn: "Neeleh Architecture Office (Damghan, Semnan Province, Iran)",
  operatorFa: "دفتر معماری نیله (دامغان، استان سمنان، ایران)",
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
    "Operational governance notice: These documents establish NEELEH Production Support Phase 1 operating standards and reflect internationally recognized B2B and data-protection principles. They do not represent legal advice, a claim of third-party certification (such as ISO 27001 or SOC 2), or a pre-determination of sanctions, tax, or payment-provider eligibility. Binding commercial engagements require an executed agreement (MSA/SOW, NDA, and where applicable a DPA) reviewed by qualified legal counsel for each party's jurisdiction.",
  disclaimerFa:
    "اطلاعیه حاکمیت عملیاتی: این مستندات چارچوب استاندارد فاز ۱ پشتیبانی تولید نیله را بر پایه اصول شناخته‌شده بین‌المللی B2B و حفاظت از داده تدوین می‌کنند. این متون به منزله مشاوره حقوقی، ادعای گواهی‌نامه شخص ثالث (مانند ISO 27001 یا SOC 2) یا تعیین پیشینی مجوز تحریم، مالیات یا درگاه پرداخت نیستند. آغاز هر همکاری تجاری رسمی منوط به امضای قرارداد کتبی (MSA/SOW، قرارداد محرمانگی NDA و در صورت لزوم توافق‌نامه پردازش داده DPA) پس از بررسی مشاور حقوقی واجد شرایط در حوزه قضایی طرفین است.",
} as const;

export const B2B_TERMS_CLAUSES: readonly LegalClause[] = [
  {
    id: "b2b-production-terms",
    code: "01",
    titleEn: "Operator Identity, Scope & Geographic Transparency",
    titleFa: "هویت بهره‌بردار، محدوده خدمات و شفافیت جغرافیایی",
    paragraphsEn: [
      "NEELEH Production Support is a technical B2B production unit operated by Neeleh Architecture Office, based in Damghan, Semnan Province, Iran. All services are delivered remotely through documented technical workflows.",
      "We operate on a strict transparency policy: Neeleh does not maintain or claim fictitious foreign offices, shell registrations, representative addresses, proxy identities, or geographic cloaking mechanisms. Public localization in English and Persian exists solely to serve distinct linguistic audiences clearly.",
    ],
    paragraphsFa: [
      "«پشتیبانی تولید نیله» یک واحد تخصصی B2B زیرمجموعه دفتر معماری نیله است که مرکز فعالیت آن در دامغان، استان سمنان، ایران قرار دارد. تمامی خدمات در چارچوب فرآیندهای فنی مستند و به‌صورت غیرحضوری ارائه می‌شوند.",
      "نیله به سیاست شفافیت کامل پایبند است و از معرفی هرگونه دفتر خارجی غیرواقعی، ثبت شرکت صوری، نشانی ساختگی، هویت پوششی یا پنهان‌سازی موقعیت جغرافیایی خودداری می‌کند. تفکیک مسیرهای انگلیسی و فارسی صرفاً برای خدمات‌رسانی روشن به مخاطبان دو زبان است.",
    ],
    bulletsEn: [
      "Core Phase 1 service lines: Project Recovery, BIM & CAD Documentation, Production Overflow, and Monthly Studio Support.",
      "Services are strictly business-to-business (B2B) technical production support and do not substitute licensed local Architect-of-Record, structural stamp, or municipal permitting responsibilities in the client's jurisdiction.",
    ],
    bulletsFa: [
      "چهار دسته اصلی خدمات در فاز ۱: احیای پروژه، مستندسازی BIM و CAD، پشتیبانی در اوج کار و پشتیبانی ماهانه استودیو.",
      "این خدمات صرفاً پشتیبانی تولید فنی (B2B) هستند و جایگزین مسئولیت قانونی معمار دارای پروانه (Architect-of-Record)، مهر مهندسی یا تأییدیه‌های شهرداری در کشور محل پروژه نمی‌شوند.",
    ],
  },
  {
    id: "intake-and-proposals",
    code: "02",
    titleEn: "Non-Binding Intake, Technical Review & Written Proposals",
    titleFa: "غیرالزام‌آور بودن فرم اولیه، ارزیابی فنی و پیشنهاد مکتوب",
    paragraphsEn: [
      "Submitting the Phase 1 project intake form requests an initial feasibility and scoping assessment only. Submission does not create a binding contract, agency relationship, exclusivity obligation, reservation of capacity, invoice, or payment obligation.",
      "Any proposal issued by Neeleh specifies estimated hours, proposed fee, display currency, scope boundaries, deliverable list, revision assumptions, and target schedule. Proposals constitute non-binding invitations to contract until mutually signed in writing (MSA/SOW) after compliance review.",
    ],
    paragraphsFa: [
      "تکمیل و ارسال فرم اولیه درخواست پروژه در فاز ۱ صرفاً به معنای درخواست ارزیابی امکان‌سنجی و برآورد فنی است و هیچ‌گونه قرارداد الزام‌آور، نمایندگی، انحصار، رزرو قطعی ظرفیت، صدور فاکتور یا تعهد پرداخت ایجاد نمی‌کند.",
      "هر پیشنهاد فنی (Proposal) شامل ساعات تخمینی، مبلغ پیشنهادی، واحد پول نمایشی، مرزهای محدوده کار، فهرست خروجی‌ها، مفروضات اصلاحات و زمان‌بندی هدف است و تنها پس از بررسی انطباق و امضای کتبی قرارداد رسمی (MSA/SOW) لازم‌الاجرا می‌شود.",
    ],
    bulletsEn: [
      "No automatic online payment collection or automated international invoicing is active in Phase 1.",
      "Either party may withdraw from scoping discussions at any time prior to executing a binding written agreement, without penalty.",
    ],
    bulletsFa: [
      "در فاز ۱ هیچ درگاه پرداخت آنلاین خودکار یا صدور خودکار فاکتور بین‌المللی فعال نیست.",
      "پیش از امضای قرارداد رسمی مکتوب، هر یک از طرفین می‌توانند بدون هیچ جریمه‌ای از ادامه مذاکرات اولیه انصراف دهند.",
    ],
  },
  {
    id: "ip-confidentiality",
    code: "03",
    titleEn: "Intellectual Property Rights & Mutual Confidentiality (WIPO / Berne Principles)",
    titleFa: "حقوق مالکیت فکری و محرمانگی متقابل (مبتنی بر اصول WIPO و کنوانسیون برن)",
    paragraphsEn: [
      "Pre-existing intellectual property — including client briefs, architectural concepts, design intent, CAD/BIM templates, families, scripts, and brand assets — remains the exclusive property of the party that owned it prior to engagement.",
      "Subject to full execution of a binding written agreement and satisfaction of agreed payment terms, bespoke project deliverables created exclusively for the client will be assigned or licensed to the client as explicitly defined in the applicable Statement of Work (SOW). Generic reusable technical workflows, standard scripts, and know-how retained by Neeleh remain Neeleh's background IP without incorporating client-identifiable data.",
    ],
    paragraphsFa: [
      "کلیه حقوق مالکیت فکری از پیش موجود (Background IP) شامل شرح خدمات کارفرما، کانسپت‌های معماری، تمپلیت‌های CAD/BIM، فمیلی‌ها، اسکریپت‌ها و دارایی‌های برند، منحصراً در مالکیت طرفی باقی می‌ماند که پیش از همکاری مالک آن بوده است.",
      "پس از امضای قرارداد رسمی و ایفای تعهدات مالی توافق‌شده، حقوق خروجی‌های اختصاصی تولیدشده برای پروژه مطابق شرح دقیق قرارداد (SOW) به کارفرما منتقل یا تحت مجوز قرار می‌گیرد. دانش فنی عمومی و ابزارهای استاندارد و قابل استفاده مجدد که فاقد هرگونه داده قابل شناسایی کارفرما هستند در مالکیت فنی نیله باقی می‌مانند.",
    ],
    bulletsEn: [
      "Mutual Confidentiality: Non-public technical, commercial, and business information exchanged during scoping or production may be used strictly for evaluating or performing the engagement and may not be disclosed to unauthorized third parties.",
      "Portfolio Restriction: Neeleh will never publish client names, confidential project imagery, BIM files, or project outcomes without prior express written authorization from the client.",
      "A standalone Mutual Non-Disclosure Agreement (NDA) is required before exchanging any confidential drawings, models, or proprietary studio standards.",
    ],
    bulletsFa: [
      "محرمانگی متقابل: اطلاعات غیرعلنی فنی، تجاری و مدیریتی ردوبدل‌شده در فرآیند ارزیابی یا تولید صرفاً برای همان همکاری قابل استفاده است و نباید بدون مجوز در اختیار اشخاص ثالث غیرمجاز قرار گیرد.",
      "محدودیت انتشار پرتفولیو: نیله هیچ نام کارفرما، تصویر پروژه، فایل BIM یا نتیجه کاری متعلق به کارفرمایان B2B را بدون اجازه کتبی و صریح قبلی منتشر نخواهد کرد.",
      "پیش از تبادل هرگونه نقشه، مدل یا استاندارد محرمانه استودیو، امضای توافق‌نامه مستقل عدم افشا (NDA) الزامی است.",
    ],
  },
  {
    id: "quality-and-acceptance",
    code: "04",
    titleEn: "Production Workflow, Quality Control & Deliverable Acceptance",
    titleFa: "گردش‌کار تولید، کنترل کیفیت و معیار تحویل",
    paragraphsEn: [
      "Production Support requests are tracked through a structured 11-stage internal lifecycle covering triage, technical review, compliance review, proposal approval, production, internal quality control (QC), and delivery.",
      "Deliverables are checked against the agreed brief, software version, sheet index, layering/naming conventions, and LOD targets specified in the SOW. Clients remain responsible for final statutory review, engineering certification, constructability sign-off, and local regulatory compliance before site construction or permitting submission.",
    ],
    paragraphsFa: [
      "درخواست‌های پشتیبانی تولید در یک چرخه ۱۱ مرحله‌ای شامل غربالگری اولیه، بررسی فنی، بررسی انطباق، تأیید پروپوزال، تولید، کنترل کیفیت داخلی (QC) و تحویل مدیریت می‌شوند.",
      "خروجی‌ها پیش از تحویل بر اساس شرح خدمات، نسخه نرم‌افزار، فهرست شیت‌ها، استانداردهای لایه‌بندی و نام‌گذاری و سطح جزئیات (LOD) توافق‌شده کنترل می‌شوند. مسئولیت بازبینی نهایی قانونی، تأییدیه‌های محاسباتی مهندسی، قابلیت اجرا و تطبیق با ضوابط محلی پیش از ارسال به مراجع رسمی یا اجرا در کارگاه بر عهده کارفرما است.",
    ],
  },
  {
    id: "compliance-eligibility",
    code: "05",
    titleEn: "Cross-Border Compliance, Sanctions, Export Controls & Payment Eligibility",
    titleFa: "انطباق فرامرزی، تحریم‌ها، کنترل صادرات و مجاز بودن پرداخت",
    paragraphsEn: [
      "Cross-border architectural and engineering collaboration may be affected by export controls, economic sanctions, trade restrictions, anti-money-laundering (AML) laws, know-your-customer (KYC) rules, tax regulations, and banking or payment-provider terms of service.",
      "Neeleh explicitly does not bypass, evade, or conceal any regulatory restriction, KYC verification, or sanctions obligation. Submitting a request does not establish that an engagement, data transfer, or payment channel is legally eligible. Every cross-border request enters a dedicated Compliance Review stage before any binding proposal is accepted or production begins.",
    ],
    paragraphsFa: [
      "همکاری‌های فرامرزی معماری و مهندسی ممکن است مشمول مقررات کنترل صادرات، تحریم‌های اقتصادی، محدودیت‌های تجاری، قوانین مبارزه با پول‌شویی (AML)، الزامات احراز هویت (KYC)، قوانین مالیاتی و شرایط بانک‌ها یا سرویس‌دهندگان پرداخت باشند.",
      "نیله صراحتاً از هرگونه دور زدن، نقض یا پنهان‌سازی محدودیت‌های قانونی، فرآیندهای KYC یا تعهدات تحریمی خودداری می‌کند. ثبت درخواست اولیه به معنای تأیید مجوز قانونی همکاری، انتقال داده یا کانال پرداخت نیست و تمامی درخواست‌های فرامرزی پیش از شروع تولید وارد مرحله «بررسی انطباق» (COMPLIANCE_REVIEW) می‌شوند.",
    ],
    bulletsEn: [
      "Each party is independently responsible for verifying compliance with all laws and regulations applicable in its own jurisdiction and the project's jurisdiction.",
      "Neeleh reserves the right to pause, decline, or terminate scoping or services if legal eligibility, payment compliance, or regulatory requirements cannot be lawfully verified.",
      "Phase 1 does not include automated sanctions-screening software; compliance verification is performed manually and, where required, with external legal counsel.",
    ],
    bulletsFa: [
      "هر یک از طرفین مستقلاً مسئول بررسی و رعایت کلیه قوانین لازم‌الاجرا در کشور خود و کشور محل پروژه هستند.",
      "چنانچه مشروعیت قانونی همکاری، انطباق روش پرداخت یا الزامات مقرراتی قابل احراز نباشد، نیله حق تعلیق، رد یا خاتمه درخواست یا همکاری را برای خود محفوظ می‌دارد.",
      "در فاز ۱ سامانه خودکار غربالگری تحریم فعال نیست و بررسی انطباق به‌صورت انسانی و در صورت نیاز با مشاوره حقوقی مستقل انجام می‌شود.",
    ],
  },
  {
    id: "liability-force-majeure",
    code: "06",
    titleEn: "Warranties, Limitation of Liability & Force Majeure",
    titleFa: "ضمانت‌ها، محدودیت مسئولیت و فورس ماژور",
    paragraphsEn: [
      "Services are provided with reasonable professional skill and care consistent with agreed written specifications. Except as expressly stated in an executed SOW, Neeleh disclaims implied warranties of merchantability, fitness for a particular regulatory purpose, or uninterrupted availability of third-party software.",
      "To the maximum extent permitted by applicable law, neither party shall be liable for indirect, incidental, special, consequential, or punitive damages, including lost profits or project delay penalties, and aggregate liability under an executed contract is capped as expressly stipulated in that agreement. Neither party is liable for delay or non-performance caused by events beyond reasonable control (Force Majeure), including natural disasters, utility or internet outages, government orders, or regulatory embargoes.",
    ],
    paragraphsFa: [
      "خدمات با دقت و مهارت حرفه‌ای متعارف و مطابق مشخصات مکتوب توافق‌شده ارائه می‌شوند. به‌جز مواردی که صراحتاً در قرارداد (SOW) قید شده، نیله هیچ ضمانت ضمنی برای تناسب با الزامات خاص نظارتی محلی یا دسترسی بی‌وقفه به نرم‌افزارهای شخص ثالث ارائه نمی‌دهد.",
      "تا حداکثر میزان مجاز در قانون حاکم، هیچ‌یک از طرفین در قبال خسارات غیرمستقیم، تبعی، خاص یا جرایم تأخیر پروژه مسئول نخواهند بود و سقف مسئولیت کلی دقیقاً در قرارداد امضاشده تعیین می‌شود. رویدادهای خارج از کنترل معقول (فورس ماژور) شامل بلایای طبیعی، قطعی گسترده اینترنت/انرژی، دستورات دولتی یا محدودیت‌های مقرراتی، موجب رفع مسئولیت موقت از تأخیر خواهند بود.",
    ],
  },
  {
    id: "disputes-governing-law",
    code: "07",
    titleEn: "Governing Law, Dispute Resolution & Amendments (UNIDROIT / ICC Principles)",
    titleFa: "قانون حاکم، حل اختلاف و اصلاحات (اصول UNIDROIT و ICC)",
    paragraphsEn: [
      "For Phase 1 non-binding inquiries, these terms describe operational policies only. The governing law, competent court or arbitration seat, language of proceedings, and procedural rules for any binding commercial engagement shall be mutually negotiated and expressly recorded in the executed Master Services Agreement.",
      "Consistent with international commercial practice, parties commit to attempting good-faith amicable resolution within 30 calendar days of written dispute notice before initiating formal mediation, arbitration, or litigation. Invalidity of any single clause shall not affect the enforceability of remaining provisions (severability).",
    ],
    paragraphsFa: [
      "در مرحله درخواست‌های غیرالزام‌آور فاز ۱، این مفاد صرفاً بیانگر رویه‌های عملیاتی است. قانون حاکم، مرجع قضایی یا داوری صالح، زبان رسیدگی و تشریفات اجرایی هر قرارداد تجاری رسمی با توافق طرفین و به‌صورت صریح در قرارداد اصلی (MSA) ثبت می‌شود.",
      "مطابق رویه تجاری بین‌المللی، طرفین متعهد می‌شوند پیش از آغاز میانجی‌گری رسمی، داوری یا طرح دعوا، ظرف ۳۰ روز تقویمی از ابلاغ کتبی اختلاف برای حل‌وفصل مسالمت‌آمیز و با حسن‌نیت تلاش کنند. بی‌اعتباری احتمالی یک بند تأثیری بر اعتبار سایر بندهای قرارداد نخواهد داشت (تفکیک‌پذیری).",
    ],
  },
];

export const B2B_PRIVACY_CLAUSES: readonly LegalClause[] = [
  {
    id: "b2b-privacy-notice",
    code: "01",
    titleEn: "Data Controller Identity & International Framework Alignment",
    titleFa: "هویت کنترل‌کننده داده و هم‌راستایی با چارچوب‌های بین‌المللی",
    paragraphsEn: [
      "The data controller for inquiries submitted through NEELEH Production Support is Neeleh Architecture Office, Damghan, Semnan Province, Iran. Contact regarding privacy or data-protection requests may be submitted through the official office contact page (/contact/).",
      "Our B2B data-handling notice is structured around internationally recognized privacy principles, including GDPR (EU) 2016/679 (Articles 5, 6, 12–22, 28, 32, and Chapter V), UK GDPR awareness, and CCPA/CPRA transparency norms for business contacts.",
    ],
    paragraphsFa: [
      "کنترل‌کننده داده برای درخواست‌های ثبت‌شده در پشتیبانی تولید نیله، دفتر معماری نیله مستقر در دامغان، استان سمنان، ایران است. برای مکاتبات مرتبط با حریم خصوصی و حقوق صاحبان داده می‌توانید از صفحه رسمی تماس دفتر (/contact/) استفاده کنید.",
      "این اطلاعیه بر پایه اصول شناخته‌شده بین‌المللی حفاظت از داده، شامل اصول GDPR اتحادیه اروپا (مقررات 2016/679 — مواد ۵، ۶، ۱۲ تا ۲۲، ۲۸، ۳۲ و فصل پنجم)، آگاهی از UK GDPR و شفافیت در قبال مخاطبان تجاری مطابق CCPA/CPRA تنظیم شده است.",
    ],
  },
  {
    id: "lawful-basis-categories",
    code: "02",
    titleEn: "Categories of Data Collected & Lawful Bases (GDPR Art. 5 & 6)",
    titleFa: "دسته‌های اطلاعات جمع‌آوری‌شده و مبانی قانونی پردازش (مواد ۵ و ۶ GDPR)",
    paragraphsEn: [
      "We collect strictly business-contact and project-scoping metadata submitted voluntarily via the intake form, together with minimal anti-abuse security metadata (such as transient request IP for rate limiting).",
    ],
    paragraphsFa: [
      "ما صرفاً اطلاعات تماس تجاری و فراداده‌های اولیه شرح پروژه را که با اراده کاربر در فرم ثبت می‌شود، به همراه حداقل داده‌های امنیتی مقابله با سوءاستفاده (مانند IP موقت برای محدودسازی نرخ درخواست) پردازش می‌کنیم.",
    ],
    bulletsEn: [
      "Business Contact Data: contact name, studio/company name, business email, company country, preferred contact method.",
      "Project Scoping Data: requested service category, software and version, project country, project status, expected deadline, estimated work scope, non-confidential project description.",
      "Compliance & Audit Metadata: timestamped consent to process data, timestamped authorization confirmation, workflow status history, internal reviewer notes, and offline proposal records.",
      "Lawful Bases: Pre-contractual steps requested by the data subject (Art. 6(1)(b)), explicit consent captured at submission (Art. 6(1)(a)), and legitimate interests in protecting systems from spam and unauthorized access (Art. 6(1)(f)).",
    ],
    bulletsFa: [
      "اطلاعات تماس تجاری: نام و نام خانوادگی، نام شرکت/استودیو، ایمیل کاری، کشور محل شرکت و روش تماس ترجیحی.",
      "اطلاعات برآورد فنی پروژه: نوع خدمت درخواستی، نرم‌افزار و نسخه، کشور محل پروژه، وضعیت فعلی پروژه، تاریخ تحویل مورد انتظار، برآورد حجم کار و شرح غیرمحرمانه پروژه.",
      "فراداده‌های انطباق و ممیزی: زمان ثبت رضایت‌نامه پردازش، زمان تأیید مجوز اشتراک‌گذاری، تاریخچه وضعیت گردش‌کار، یادداشت‌های داخلی و سوابق پروپوزال آفلاین.",
      "مبانی قانونی: اقدامات پیش از قرارداد به درخواست متقاضی (ماده 6(1)(b))، رضایت صریح هنگام ثبت فرم (ماده 6(1)(a)) و منافع مشروع برای حفاظت امنیتی از سامانه در برابر هرزنامه و دسترسی غیرمجاز (ماده 6(1)(f)).",
    ],
  },
  {
    id: "client-data-handling",
    code: "03",
    titleEn: "Client Data Handling, Phase 1 Upload Prohibition & Security Controls",
    titleFa: "مدیریت داده‌های کارفرما، ممنوعیت آپلود فایل در فاز ۱ و کنترل‌های امنیتی",
    paragraphsEn: [
      "To minimize intellectual property and confidentiality exposure, NEELEH Production Support Phase 1 intentionally disables all confidential file uploads. Please do not submit CAD/DWG, Revit/RVT, Archicad/PLN, Rhino/3DM, PDF drawing sets, private cloud links, passports, national IDs, banking details, or special-category personal data (GDPR Art. 9) through the intake form.",
      "No client project briefs, drawings, or personal business data submitted through Production Support are fed into external AI models, LLM APIs, or automated training pipelines in Phase 1.",
    ],
    paragraphsFa: [
      "به منظور کاهش حداکثری ریسک حقوق مالکیت فکری و محرمانگی، امکان آپلود هرگونه فایل محرمانه در فاز ۱ پشتیبانی تولید عمداً غیرفعال است. لطفاً فایل‌های CAD/DWG، Revit/RVT، Archicad/PLN، Rhino/3DM، آلبوم نقشه‌های PDF، لینک‌های ابری خصوصی، گذرنامه، مدارک هویتی، اطلاعات بانکی یا داده‌های حساس ویژه (ماده ۹ GDPR) را در فرم ارسال نکنید.",
      "هیچ شرح پروژه، نقشه یا اطلاعات تماس تجاری ثبت‌شده در بخش پشتیبانی تولید، در فاز ۱ به مدل‌های هوش مصنوعی خارجی، APIهای زبانی یا سامانه‌های آموزش مدل ارسال نمی‌شود.",
    ],
    bulletsEn: [
      "Access Control & RBAC: CRM views and APIs require authenticated staff sessions with explicit permission checks (production.view, production.manage, production.proposal.manage).",
      "Abuse & Injection Defenses: dual sliding-window IP rate limiting, hidden honeypot trap, optional Cloudflare Turnstile verification, strict Zod input validation, and Origin/Host CSRF validation on mutations.",
      "Authentication & Auditability: staff passwords are stored using salted scrypt hashes; session tokens use HMAC-SHA256 signatures and revocable database records; administrative changes emit immutable internal activity and audit log entries.",
      "Note: These controls reflect operational security practices aligned with ISO/IEC 27001 concepts; Neeleh does not claim formal third-party ISO 27001 or SOC 2 certification.",
    ],
    bulletsFa: [
      "کنترل دسترسی (RBAC): دسترسی به صفحات و APIهای CRM منوط به نشست احراز هویت‌شده پرسنل و مجوزهای اختصاصی (production.view، production.manage و production.proposal.manage) است.",
      "دفاع در برابر سوءاستفاده و تزریق: محدودیت نرخ دوگانه بر اساس IP، فیلد تله (Honeypot)، پشتیبانی اختیاری از Cloudflare Turnstile، اعتبارسنجی دقیق ورودی‌ها با Zod و بررسی CSRF روی درخواست‌های تغییردهنده.",
      "احراز هویت و ثبت وقایع: گذرواژه‌های پرسنل با scrypt و salt تصادفی هش می‌شوند؛ توکن نشست با HMAC-SHA256 امضا و در دیتابیس قابل ابطال است؛ تمامی تغییرات مدیریتی در تاریخچه فعالیت و لاگ ممیزی ثبت می‌شوند.",
      "توضیح شفاف: این تدابیر نشان‌دهنده رویه‌های عملیاتی هم‌راستا با مفاهیم ISO/IEC 27001 هستند و نیله ادعای دریافت گواهی‌نامه رسمی شخص ثالث ISO 27001 یا SOC 2 ندارد.",
    ],
  },
  {
    id: "subprocessors-transfers",
    code: "04",
    titleEn: "Subprocessors, No Data Selling & Cross-Border Transfers",
    titleFa: "پردازشگرهای فرعی، عدم فروش داده و انتقال فرامرزی",
    paragraphsEn: [
      "Neeleh never sells, rents, or trades B2B contact records to data brokers or advertising networks. Access is limited to authorized internal staff on a need-to-know basis and essential hosting/infrastructure providers operating the web platform (plus optional Cloudflare Turnstile if enabled and HTTPS-only internal CRM webhooks if configured by the operator).",
      "Because Neeleh operates from Iran, inquiries submitted from the European Union, EEA, United Kingdom, or other jurisdictions involve international processing. Before executing formal commercial engagements involving regulated personal data or confidential project files, appropriate transfer safeguards (such as explicit contractual necessity, Standard Contractual Clauses where applicable, or agreed regional hosting channels) must be evaluated by qualified legal counsel.",
    ],
    paragraphsFa: [
      "نیله اطلاعات تماس B2B را هرگز به کارگزاران داده یا شبکه‌های تبلیغاتی نمی‌فروشد، اجاره نمی‌دهد و معامله نمی‌کند. دسترسی صرفاً محدود به کارکنان مجاز داخلی بر اساس اصل «نیاز به دانستن» و زیرساخت‌های اصلی میزبانی سایت است (به‌علاوه سرویس اختیاری Cloudflare Turnstile در صورت فعال‌سازی و وب‌هوک داخلی HTTPS در صورت پیکربندی توسط مدیر سیستم).",
      "از آنجا که پایگاه عملیاتی نیله در ایران است، ثبت درخواست از اتحادیه اروپا، منطقه اقتصادی اروپا (EEA)، بریتانیا یا سایر کشورها به منزله پردازش فرامرزی داده است. پیش از آغاز قراردادهای رسمی شامل داده‌های شخصی مقررات‌گذاری‌شده یا فایل‌های محرمانه پروژه، سازوکارهای حفاظتی مناسب انتقال فرامرزی (مانند ضرورت قراردادی صریح، بندهای قراردادی استاندارد SCC در صورت شمول، یا بستر تبادل مورد توافق) باید توسط مشاور حقوقی واجد شرایط ارزیابی شود.",
    ],
  },
  {
    id: "data-subject-rights",
    code: "05",
    titleEn: "Data-Subject Rights & Contact Procedure (GDPR Art. 15–22)",
    titleFa: "حقوق صاحبان داده و نحوه ثبت درخواست (مواد ۱۵ تا ۲۲ GDPR)",
    paragraphsEn: [
      "Subject to applicable law and reasonable identity verification, individuals whose business contact data is processed by Neeleh may exercise the following rights free of charge (unless a request is manifestly unfounded or excessive):",
    ],
    paragraphsFa: [
      "با رعایت قانون حاکم و پس از احراز هویت معقول، اشخاصی که اطلاعات تماس تجاری آن‌ها نزد نیله پردازش می‌شود می‌توانند حقوق زیر را (به‌جز در موارد درخواست‌های آشکارا بی‌اساس یا غیرمتعارف) بدون هزینه اعمال کنند:",
    ],
    bulletsEn: [
      "Right of Access: request confirmation and a copy of the personal contact data held about you.",
      "Right to Rectification: request correction of inaccurate or incomplete business contact details.",
      "Right to Erasure: request deletion of scoping records when no longer required for the purpose collected or where consent is withdrawn (excluding data retained solely to satisfy mandatory legal/audit obligations).",
      "Right to Restriction, Portability & Objection: request restricted processing, structured export of data you submitted, or object to processing based on legitimate interests.",
      "Right to Withdraw Consent & Lodge a Complaint: withdraw previously granted consent at any time without affecting prior lawful processing, and raise concerns with a relevant supervisory authority in your jurisdiction.",
      "To submit a privacy request, contact the office via /contact/ referencing your submission code (PS-YYYY-XXXXXX) and business email address.",
    ],
    bulletsFa: [
      "حق دسترسی: دریافت تأییدیه و یک نسخه از اطلاعات تماس شخصی نگهداری‌شده.",
      "حق اصلاح: درخواست ویرایش اطلاعات تماس تجاری نادرست یا ناقص.",
      "حق حذف (فراموشی): درخواست پاک‌سازی سوابق اولیه در صورت عدم نیاز به ادامه بررسی یا پس‌گرفتن رضایت (مگر در مواردی که نگهداری برای تکالیف قانونی یا ممیزی الزامی باشد).",
      "حق محدودسازی، انتقال‌پذیری و اعتراض: درخواست محدودکردن پردازش، دریافت خروجی ساختاریافته از داده‌های ارسالی، یا اعتراض به پردازش مبتنی بر منافع مشروع.",
      "حق پس‌گرفتن رضایت و شکایت: لغو رضایت قبلی در هر زمان (بدون تأثیر بر مشروعیت پردازش‌های گذشته) و حق طرح شکایت نزد نهاد ناظر ذی‌صلاح در حوزه قضایی شما.",
      "برای ثبت درخواست حریم خصوصی، از طریق صفحه /contact/ با ذکر کد رهگیری درخواست (PS-YYYY-XXXXXX) و ایمیل کاری خود با دفتر مکاتبه کنید.",
    ],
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
    actionEn: "Manual review & deletion/anonymization",
    actionFa: "بازبینی دستی و حذف یا بی‌نام‌سازی",
  },
  {
    categoryEn: "Active / Open Scoping Requests",
    categoryFa: "درخواست‌های فعال در حال ارزیابی",
    purposeEn: "Technical review, compliance check & proposal",
    purposeFa: "ارزیابی فنی، انطباق و صدور پروپوزال",
    periodEn: "Duration of review + 6 months",
    periodFa: "مدت بررسی + ۶ ماه",
    actionEn: "Archive or purge after closure",
    actionFa: "بایگانی یا حذف پس از بستن پرونده",
  },
  {
    categoryEn: "Executed B2B Contracts & Proposals",
    categoryFa: "قراردادها و پروپوزال‌های تجاری امضاشده",
    purposeEn: "Contractual performance, tax & dispute defense",
    purposeFa: "اجرای قرارداد، تکالیف مالیاتی و دفاع حقوقی",
    periodEn: "Per statutory period in executed MSA",
    periodFa: "مطابق مدت قانونی مندرج در قرارداد اصلی",
    actionEn: "Secure restricted archival",
    actionFa: "بایگانی محدود و کنترل‌شده",
  },
  {
    categoryEn: "Security & Audit Logs",
    categoryFa: "لاگ‌های امنیتی و ممیزی داخلی",
    purposeEn: "Abuse prevention & operational traceability",
    purposeFa: "پیشگیری از سوءاستفاده و ردیابی عملیاتی",
    periodEn: "Up to 12–24 months (target policy)",
    periodFa: "حداکثر ۱۲ تا ۲۴ ماه (سیاست هدف)",
    actionEn: "Rolling purge / minimal retention",
    actionFa: "پاک‌سازی دوره‌ای با حداقل نگهداری",
  },
  {
    categoryEn: "Transient Rate-Limit IP Buckets",
    categoryFa: "داده موقت IP برای محدودسازی نرخ درخواست",
    purposeEn: "Anti-spam sliding-window enforcement",
    purposeFa: "مقابله با هرزنامه و درخواست‌های مکرر",
    periodEn: "10 minutes (in-memory only)",
    periodFa: "۱۰ دقیقه (صرفاً در حافظه رم)",
    actionEn: "Automatic eviction (not persisted to DB)",
    actionFa: "حذف خودکار (بدون ذخیره در دیتابیس)",
  },
];
