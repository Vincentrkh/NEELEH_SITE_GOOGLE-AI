"use client";

import * as React from "react";
import { useLang } from "@/components/language-provider";
import { toFaDigits } from "@/lib/i18n";
import { TmContactStudioSvg } from "@/components/tm/tm-svg-art";
import { LeadForm } from "@/components/lead-form";

/* ═══════════════════════════════════════════════════════════════════════════
   TmContact — Neeleh Office Contact & Studio Collaboration
   ═══════════════════════════════════════════════════════════════════════════ */

export function TmContact({
  address,
  phone,
  email,
  hours,
}: {
  address: string;
  phone: string;
  email: string;
  hours: string;
}) {
  const { lang } = useLang();
  const fa = lang === "fa";
  const normPhone = fa
    ? toFaDigits(phone)
    : phone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

  return (
    <main className="flex-1">
      <section className="tm-contact-stage" dir={fa ? "rtl" : "ltr"}>
        <div className="tm-contact-stage__left">
          <h1 className="tm-contact-stage__title">
            {fa ? (
              <>
                تماس با
                <br />
                دفتر نیله
              </>
            ) : (
              <>
                Contact
                <br />
                Neeleh Office
              </>
            )}
          </h1>

          <div className="tm-contact-hubs">
            <div className="tm-contact-hub">
              <h3>{fa ? "دامغان — دفتر مرکزی نیله" : "Damghan — Main Studio"}</h3>
              <p>{address}</p>
              <p>{email}</p>
              <p dir="ltr" style={{ textAlign: fa ? "right" : "left" }}>
                {normPhone}
              </p>
              {!phone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).includes("09120738211") && (
                <p dir="ltr" style={{ textAlign: fa ? "right" : "left" }}>
                  {fa ? "۰۹۱۲۰۷۳۸۲۱۱" : "09120738211"}
                </p>
              )}
            </div>
            <div className="tm-contact-hub">
              <h3>{fa ? "همکاری سراسری و آنلاین" : "Nationwide Practice"}</h3>
              <p>{fa ? "همکاری فنی و طراحی با دفاتر معماری سراسر کشور" : "Distributed architectural & BIM delivery across cities"}</p>
              <p>{hours}</p>
            </div>
            <div className="tm-contact-hub">
              <h3>{fa ? "میز مشاوره پروژه و BIM" : "BIM & Advisory Desk"}</h3>
              <p>{fa ? "هماهنگی پروژه‌های فاز ۲، سیستم‌های BIM و هوش مصنوعی" : "Phase-2 documentation, BIM standards, and AI systems"}</p>
              <p>{email}</p>
            </div>
          </div>
        </div>

        {/* Diagonal Architectural Atelier Animated SVG */}
        <div className="tm-contact-stage__media" aria-hidden="true">
          <TmContactStudioSvg />
        </div>
      </section>

      {/* Clean Bordered Consultation Form Section */}
      <section className="tm-contact-form-section" dir={fa ? "rtl" : "ltr"}>
        <div className="tm-contact-form-inner">
          <div className="tm-contact-form-head">
            <p className="tm-textblock__label" style={{ textAlign: "start", marginBottom: 14 }}>
              {fa ? "فرم همکاری و مشاوره" : "Studio Inquiry"}
            </p>
            <h2>
              {fa
                ? "درخواست همکاری در پروژه، مشاوره BIM یا سیستم‌های هوشمند دفتر"
                : "Request project collaboration, BIM consulting, or studio systems"}
            </h2>
          </div>
          <div className="tm-contact-form-box">
            <LeadForm division="office" />
          </div>
        </div>
      </section>
    </main>
  );
}
