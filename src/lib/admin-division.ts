import { cookies } from "next/headers";
import {
  ADMIN_DIVISION_COOKIE,
  parseAdminDivision,
  type AdminDivision,
} from "@/lib/admin-division-shared";

export {
  ADMIN_DIVISION_COOKIE,
  ADMIN_DIVISIONS,
  ADMIN_DIVISION_META,
  adminDivisionToSkin,
  parseAdminDivision,
  skinToAdminDivision,
  type AdminDivision,
} from "@/lib/admin-division-shared";

/** Read active admin workspace division from cookie on the server. */
export async function getServerAdminDivision(): Promise<AdminDivision> {
  const store = await cookies();
  const raw = store.get(ADMIN_DIVISION_COOKIE)?.value;
  return parseAdminDivision(raw);
}
