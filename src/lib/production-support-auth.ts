import type { Prisma, PrismaClient } from "@prisma/client";
import { PERMISSIONS } from "@/lib/permissions";

export const PRODUCTION_ASSIGNABLE_PERMISSION_KEYS = [
  PERMISSIONS.PRODUCTION_VIEW,
  PERMISSIONS.PRODUCTION_MANAGE,
  PERMISSIONS.PRODUCTION_PROPOSAL_MANAGE,
  PERMISSIONS.PRODUCTION_LEAD_MANAGE,
  PERMISSIONS.PRODUCTION_COMPANY_MANAGE,
  PERMISSIONS.PRODUCTION_PROJECT_MANAGE,
  PERMISSIONS.PRODUCTION_TASK_ASSIGN,
  PERMISSIONS.PRODUCTION_QC_REVIEW,
  PERMISSIONS.PRODUCTION_EXPORT,
  PERMISSIONS.PRODUCTION_SETTINGS_MANAGE,
] as const;

type DbLike = PrismaClient | Prisma.TransactionClient;

export type EligibleAssigneeRow = {
  id: string;
  name: string;
  nameEn: string | null;
};

/**
 * Checks whether an authenticated user has ADMIN role or any of the given production permissions.
 * Explicitly returns false for unauthenticated users or STUDENT-only users lacking explicit production grants.
 */
export function hasProductionAccess(
  user: { roles: string[]; permissions: string[] } | null | undefined,
  required: string | readonly string[],
): boolean {
  if (!user) return false;
  if (user.roles.some((r) => r.toUpperCase() === "ADMIN")) return true;
  const list = Array.isArray(required) ? required : [required];
  return list.some((key) => user.permissions.includes(key));
}

/**
 * Returns users eligible to be assigned Production Support CRM records/tasks:
 *   - Must hold ADMIN role OR at least one `production.*` permission via a role.
 *   - Explicitly excludes STUDENT-only users (and any user without production access).
 */
export async function listEligibleProductionAssignees(
  client: DbLike,
): Promise<EligibleAssigneeRow[]> {
  const users = await client.user.findMany({
    where: {
      userRoles: {
        some: {
          role: {
            OR: [
              { name: "ADMIN" },
              {
                rolePermissions: {
                  some: {
                    permission: {
                      key: { in: [...PRODUCTION_ASSIGNABLE_PERMISSION_KEYS] },
                    },
                  },
                },
              },
            ],
          },
        },
      },
    },
    select: {
      id: true,
      name: true,
      nameEn: true,
      userRoles: {
        select: {
          role: {
            select: {
              name: true,
              rolePermissions: {
                select: {
                  permission: { select: { key: true } },
                },
              },
            },
          },
        },
      },
    },
    orderBy: { name: "asc" },
  });

  return users
    .filter((u) => isUserEligibleForProductionAssignment(u.userRoles))
    .map(({ id, name, nameEn }) => ({ id, name, nameEn }));
}

export function isUserEligibleForProductionAssignment(
  userRoles: Array<{
    role: {
      name: string;
      rolePermissions: Array<{ permission: { key: string } }>;
    };
  }>,
): boolean {
  if (userRoles.length === 0) return false;
  const roleNames = new Set(userRoles.map((ur) => ur.role.name.toUpperCase()));
  if (roleNames.has("ADMIN")) return true;

  const permKeys = new Set<string>();
  for (const ur of userRoles) {
    for (const rp of ur.role.rolePermissions) {
      permKeys.add(rp.permission.key);
    }
  }

  const hasProductionPerm = PRODUCTION_ASSIGNABLE_PERMISSION_KEYS.some((k) =>
    permKeys.has(k),
  );
  if (hasProductionPerm) return true;

  if (roleNames.has("STUDENT")) return false;
  return false;
}

export async function validateProductionAssignee(
  client: DbLike,
  assigneeId: string,
): Promise<
  | { ok: true; user: { id: string; name: string; nameEn: string | null } }
  | { ok: false; code: "NOT_FOUND" | "INELIGIBLE_ROLE"; reason: string }
> {
  const target = await client.user.findUnique({
    where: { id: assigneeId },
    select: {
      id: true,
      name: true,
      nameEn: true,
      userRoles: {
        select: {
          role: {
            select: {
              name: true,
              rolePermissions: {
                select: { permission: { select: { key: true } } },
              },
            },
          },
        },
      },
    },
  });

  if (!target) {
    return { ok: false, code: "NOT_FOUND", reason: "Assignee user not found." };
  }

  if (!isUserEligibleForProductionAssignment(target.userRoles)) {
    const roleNames = target.userRoles.map((ur) => ur.role.name.toUpperCase());
    const reason = roleNames.includes("STUDENT")
      ? "STUDENT users cannot be assigned to Production Support CRM records."
      : "Selected user does not have Production Support CRM permissions.";
    return { ok: false, code: "INELIGIBLE_ROLE", reason };
  }

  return {
    ok: true,
    user: { id: target.id, name: target.name, nameEn: target.nameEn },
  };
}
