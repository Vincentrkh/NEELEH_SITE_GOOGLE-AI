export type Skin = "neeleh" | "tresmares";

export const SKIN_COOKIE = "neeleh_skin";

export const SKINS: Skin[] = ["neeleh", "tresmares"];

export function parseSkin(value: unknown): Skin {
  return value === "tresmares" ? "tresmares" : "neeleh";
}

export function getSectionLocations(skin: Skin): {
  division: "academy" | "office";
  header: "header" | "office_header";
  footer: "footer" | "office_footer";
} {
  if (skin === "tresmares") {
    return {
      division: "office",
      header: "office_header",
      footer: "office_footer",
    };
  }
  return {
    division: "academy",
    header: "header",
    footer: "footer",
  };
}

export function getSectionBrandName(
  skin: Skin,
  lang: "fa" | "en",
  short = false,
): string {
  if (skin === "tresmares") {
    if (short) return lang === "fa" ? "دفتر نیله" : "Neeleh Office";
    return lang === "fa" ? "دفتر معماری نیله" : "Neeleh Architecture Office";
  }
  if (short) return lang === "fa" ? "آکادمی نیله" : "Neeleh Academy";
  return lang === "fa" ? "آکادمی معماری نیله" : "Neeleh Architecture Academy";
}

const DEFAULT_ACADEMY_ADDRESSES = new Set([
  "دامغان — محل برگزاری کلاس‌های حضوری آکادمی نیله (همراه با دوره‌های آنلاین)",
  "دامغان — محل برگزاری کلاس‌های حضوری آکادمی نیله",
  "Damghan — in-person venue for Neeleh Academy classes (plus live online)",
  "Damghan — Neeleh Academy Class Venue",
]);

export function localizeSectionAddress(
  address: string,
  skin: Skin,
  lang: "fa" | "en",
): string {
  const trimmed = address.trim();
  if (skin === "tresmares" && DEFAULT_ACADEMY_ADDRESSES.has(trimmed)) {
    return lang === "fa"
      ? "دامغان — دفتر مرکزی معماری نیله (همراه با همکاری آنلاین سراسری)"
      : "Damghan — Neeleh Office Main Studio (plus nationwide collaboration)";
  }
  return address;
}

export type SectionDivision = "academy" | "office";

export function getLeadDivisionTag(division: SectionDivision): string {
  return division === "office" ? "[بخش: دفتر نیله]" : "[بخش: آکادمی نیله]";
}

export function parseLeadDivision(message: string | null | undefined): SectionDivision {
  const text = String(message ?? "");
  if (
    text.includes("[بخش: دفتر نیله]") ||
    text.includes("[Office]") ||
    /\bPRJ-[A-Z0-9]+-\d+\b/.test(text)
  ) {
    return "office";
  }
  return "academy";
}
