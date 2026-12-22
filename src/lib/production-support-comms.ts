import type { ProductionCommTemplateKey } from "@/lib/domain/production-support";

export type CommTemplateVars = {
  contactName?: string;
  companyName?: string;
  referenceCode?: string;
  proposalNumber?: string;
  projectCode?: string;
  deadline?: string;
  amountLabel?: string;
};

export function renderProductionCommTemplate(
  key: ProductionCommTemplateKey,
  locale: "en" | "fa",
  vars: CommTemplateVars,
): { subject: string; body: string } {
  const contact = vars.contactName?.trim() || (locale === "fa" ? "همکار گرامی" : "Partner");
  const company = vars.companyName?.trim() || "";
  const ref = vars.referenceCode?.trim() || "";
  const prop = vars.proposalNumber?.trim() || "";
  const prj = vars.projectCode?.trim() || "";
  const deadline = vars.deadline?.trim() || "";
  const amount = vars.amountLabel?.trim() || "";

  if (locale === "fa") {
    switch (key) {
      case "INQUIRY_RECEIVED":
        return {
          subject: `دریافت درخواست پشتیبانی تولید${ref ? ` (${ref})` : ""}`,
          body: `${contact} گرامی،\n\nدرخواست شما${company ? ` از طرف ${company}` : ""}${ref ? ` با کد پیگیری ${ref}` : ""} با موفقیت در تیم پشتیبانی تولید دفتر معماری نیله ثبت شد.\nتیم فنی ما جزئیات را بررسی کرده و طی روزهای کاری آینده برای هماهنگی مرحله بعد با شما تماس می‌گیرد.`,
        };
      case "MISSING_INFO":
        return {
          subject: `نیاز به تکمیل اطلاعات فنی${ref ? ` (${ref})` : ""}`,
          body: `${contact} گرامی،\n\nبرای تکمیل ارزیابی فنی درخواست${ref ? ` ${ref}` : ""}، لطفاً جزئیات تکمیلی زیر را برای ما ارسال نمایید:\n- استاندارد نقشه‌کشی / LOD مورد انتظار\n- نسخه دقیق نرم‌افزار و تمپلیت دفتر\n- فهرست نهایی خروجی‌ها و تاریخ تحویل\n\nپس از دریافت موارد فوق، برآورد و پروپوزال رسمی ارائه خواهد شد.`,
        };
      case "DISCOVERY_CALL":
        return {
          subject: `هماهنگی جلسه بررسی فنی${ref ? ` (${ref})` : ""}`,
          body: `${contact} گرامی،\n\nمایل هستیم جهت هم‌راستایی کامل درباره محدوده کار، زمان‌بندی و نحوه تحویل درخواست${ref ? ` ${ref}` : ""} یک جلسه کوتاه آنلاین برگزار کنیم.\nلطفاً ۲ تا ۳ بازه زمانی مناسب (همراه با منطقه زمانی خود) را ارسال فرمایید.`,
        };
      case "PROPOSAL_SENT":
        return {
          subject: `ارسال پروپوزال فنی و مالی${prop ? ` (${prop})` : ""}`,
          body: `${contact} گرامی،\n\nپروپوزال رسمی${prop ? ` به شماره ${prop}` : ""}${ref ? ` برای درخواست ${ref}` : ""}${amount ? ` با مبلغ ${amount}` : ""} آماده شده است.\nلطفاً جزئیات محدوده کار، خروجی‌ها و زمان‌بندی را بررسی نموده و تأیید یا اصلاحات مورد نظر خود را به صورت مکتوب اعلام فرمایید.`,
        };
      case "REVISION_UPDATED":
        return {
          subject: `نسخه به‌روزشده پروپوزال${prop ? ` (${prop})` : ""}`,
          body: `${contact} گرامی،\n\nنسخه اصلاح‌شده پروپوزال${prop ? ` ${prop}` : ""}${amount ? ` (${amount})` : ""} مطابق بازخورد شما ثبت شده است.\nدر صورت تأیید نسخه جدید، لطفاً پاسخ مکتوب ارسال فرمایید تا برنامه‌ریزی شروع تولید انجام شود.`,
        };
      case "PROJECT_KICKOFF":
        return {
          subject: `شروع اجرای پروژه${prj ? ` (${prj})` : ""}`,
          body: `${contact} گرامی،\n\nپس از تأیید پروپوزال${prop ? ` ${prop}` : ""}، پروژه اجرایی${prj ? ` با کد ${prj}` : ""} ایجاد شده و وارد مرحله برنامه‌ریزی تولید شده است.${deadline ? `\nتاریخ تحویل هدف: ${deadline}` : ""}\nلطفاً از ارسال فایل‌های محرمانه در کانال‌های عمومی خودداری فرمایید؛ هماهنگی انتقال امن فایل به‌صورت جداگانه انجام می‌شود.`,
        };
      case "DELIVERY_NOTICE":
        return {
          subject: `اعلام تحویل نهایی پروژه${prj ? ` (${prj})` : ""}`,
          body: `${contact} گرامی،\n\nخروجی‌های الزامی پروژه${prj ? ` ${prj}` : ""} پس از گذراندن بازبینی کنترل کیفیت (QC) آماده تحویل هستند.\nلطفاً پس از دریافت و بررسی نهایی، تأیید خود را به‌صورت مکتوب اعلام نمایید.`,
        };
    }
  }

  switch (key) {
    case "INQUIRY_RECEIVED":
      return {
        subject: `Production Support Inquiry Received${ref ? ` (${ref})` : ""}`,
        body: `Hello ${contact},\n\nWe have logged your production support inquiry${company ? ` for ${company}` : ""}${ref ? ` under reference ${ref}` : ""}.\nOur technical team will review the submitted brief and follow up regarding next steps. Please avoid sharing confidential project files over unapproved public channels.`,
      };
    case "MISSING_INFO":
      return {
        subject: `Additional Technical Information Needed${ref ? ` (${ref})` : ""}`,
        body: `Hello ${contact},\n\nTo complete our technical assessment for request${ref ? ` ${ref}` : ""}, please share:\n- Required drawing standards / target LOD\n- Exact software version and office template notes\n- Confirmed deliverable list and target milestone date\n\nOnce received, we will proceed to scoping and proposal preparation.`,
      };
    case "DISCOVERY_CALL":
      return {
        subject: `Discovery Call Scheduling${ref ? ` (${ref})` : ""}`,
        body: `Hello ${contact},\n\nWe would like to schedule a short technical discovery call to confirm scope, workflow, and milestones for request${ref ? ` ${ref}` : ""}.\nPlease reply with 2–3 preferred time slots along with your timezone.`,
      };
    case "PROPOSAL_SENT":
      return {
        subject: `Commercial Proposal Ready${prop ? ` (${prop})` : ""}`,
        body: `Hello ${contact},\n\nProposal${prop ? ` ${prop}` : ""}${ref ? ` for request ${ref}` : ""}${amount ? ` (${amount})` : ""} has been prepared for your review.\nPlease review the scope, deliverables, and schedule and reply in writing with your approval or requested revisions.`,
      };
    case "REVISION_UPDATED":
      return {
        subject: `Updated Proposal Revision${prop ? ` (${prop})` : ""}`,
        body: `Hello ${contact},\n\nA revised snapshot of proposal${prop ? ` ${prop}` : ""}${amount ? ` (${amount})` : ""} has been prepared based on your feedback.\nPlease confirm in writing if you would like to proceed to kickoff.`,
      };
    case "PROJECT_KICKOFF":
      return {
        subject: `Production Project Kickoff${prj ? ` (${prj})` : ""}`,
        body: `Hello ${contact},\n\nFollowing approval of proposal${prop ? ` ${prop}` : ""}, operational project${prj ? ` ${prj}` : ""} has been initialized in our production tracker.${deadline ? `\nTarget delivery date: ${deadline}` : ""}\nSecure file-transfer arrangements will be coordinated separately — please do not upload confidential project files to public channels.`,
      };
    case "DELIVERY_NOTICE":
      return {
        subject: `Project Delivery Notification${prj ? ` (${prj})` : ""}`,
        body: `Hello ${contact},\n\nAll required deliverables for project${prj ? ` ${prj}` : ""} have passed internal quality control and are ready for handoff.\nPlease confirm receipt and review in writing.`,
      };
  }
}
