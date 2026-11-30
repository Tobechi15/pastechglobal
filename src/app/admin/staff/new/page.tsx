import { prisma } from "@/lib/prisma";
import { requirePagePermission } from "@/lib/authz";
import { isOwner } from "@/lib/auth-user";
import { PERMISSIONS } from "@/lib/permissions";
import { StaffForm } from "@/components/admin/staff-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Invite staff" };

export default async function NewStaffPage() {
  const user = await requirePagePermission("user:create");
  const roles = await prisma.role.findMany({
    orderBy: { rank: "asc" },
    include: { permissions: { include: { permission: true } } },
  });

  const rolePermissionsByRole = Object.fromEntries(
    roles.map((role) => [role.id, role.permissions.map((rp) => rp.permission.key)]),
  );

  return (
    <StaffForm
      roles={roles.map((role) => ({ id: role.id, name: role.name, slug: role.slug, description: role.description }))}
      permissions={PERMISSIONS.map((permission) => ({ ...permission }))}
      rolePermissionsByRole={rolePermissionsByRole}
      canManageOverrides={isOwner(user)}
    />
  );
}
