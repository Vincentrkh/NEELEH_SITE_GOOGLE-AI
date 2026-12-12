import type { Skin } from "@/lib/skin-shared";

export type AdminDivision = "academy" | "office";

export const ADMIN_DIVISION_COOKIE = "neeleh_admin_division";

export const ADMIN_DIVISIONS: readonly AdminDivision[] = ["academy", "office"];

export function parseAdminDivision(value: unknown): AdminDivision {
  return value === "office" ? "office" : "academy";
}

export function adminDivisionToSkin(division: AdminDivision): Skin {
  return division === "office" ? "tresmares" : "neeleh";
}

export function skinToAdminDivision(skin: Skin): AdminDivision {
  return skin === "tresmares" ? "office" : "academy";
}

export const ADMIN_DIVISION_META: Record<
  AdminDivision,
  {
    id: AdminDivision;
    skin: Skin;
    shortFa: string;
    shortEn: string;
    titleFa: string;
    titleEn: string;
    panelFa: string;
    panelEn: string;
    viewSiteFa: string;
    viewSiteEn: string;
    inspectorFa: string;
    inspectorEn: string;
  }
> = {
  academy: {
    id: "academy",
    skin: "neeleh",
    shortFa: "آکادمی",
    shortEn: "Academy",
    titleFa: "آکادمی نیله",
    titleEn: "Neeleh Academy",
    panelFa: "پنل آکادمی نیله",
    panelEn: "Academy Studio",
    viewSiteFa: "مشاهده سایت آکادمی",
    viewSiteEn: "View Academy Site",
    inspectorFa: "بازرس صحنه آکادمی",
    inspectorEn: "Academy Scene Inspector",
  },
  office: {
    id: "office",
    skin: "tresmares",
    shortFa: "دفتر",
    shortEn: "Office",
    titleFa: "دفتر نیله",
    titleEn: "Neeleh Office",
    panelFa: "پنل دفتر نیله",
    panelEn: "Office Studio",
    viewSiteFa: "مشاهده سایت دفتر",
    viewSiteEn: "View Office Site",
    inspectorFa: "بازرس صحنه دفتر",
    inspectorEn: "Office Scene Inspector",
  },
};
