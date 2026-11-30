import { cache } from "react";
import { prisma } from "@/lib/prisma";
import type { PermissionKey } from "@/lib/permissions";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  roles: { id: string; slug: string; name: string; rank: number }[];
  permissions: PermissionKey[];
  overrides: { key: string; allowed: boolean }[];
};

/**
 * Loads the signed-in user with fresh roles and permissions.
 * Cached per request so multiple permission checks do not repeat queries.
 */
export const getCurrentUser = cache(async (userId: string): Promise<SessionUser | null> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      roles: {
        include: {
          role: {
            include: { permissions: { include: { permission: true } } },
          },
        },
      },
      permissionOverrides: { include: { permission: true } },
    },
  });

  if (!user || !user.isActive) return null;

  const granted = new Set<string>();
  for (const userRole of user.roles) {
    for (const rp of userRole.role.permissions) granted.add(rp.permission.key);
  }

  const overrides = user.permissionOverrides.map((o) => ({
    key: o.permission.key,
    allowed: o.allowed,
  }));

  // Explicit denies always win; explicit allows can add beyond the role.
  for (const override of overrides) {
    if (override.allowed) granted.add(override.key);
    else granted.delete(override.key);
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    isActive: user.isActive,
    roles: user.roles
      .map((ur) => ({
        id: ur.role.id,
        slug: ur.role.slug,
        name: ur.role.name,
        rank: ur.role.rank,
      }))
      .sort((a, b) => a.rank - b.rank),
    permissions: Array.from(granted) as PermissionKey[],
    overrides,
  };
});

export function hasPermission(
  user: Pick<SessionUser, "permissions"> | null | undefined,
  permission: PermissionKey,
) {
  return Boolean(user?.permissions.includes(permission));
}

export function hasAnyPermission(
  user: Pick<SessionUser, "permissions"> | null | undefined,
  permissions: PermissionKey[],
) {
  return Boolean(user && permissions.some((p) => user.permissions.includes(p)));
}

export function isOwner(user: Pick<SessionUser, "roles"> | null | undefined) {
  return Boolean(user?.roles.some((role) => role.slug === "super_admin"));
}

export function primaryRole(user: Pick<SessionUser, "roles"> | null | undefined) {
  if (!user || user.roles.length === 0) return "No role";
  return [...user.roles].sort((a, b) => a.rank - b.rank)[0].name;
}
