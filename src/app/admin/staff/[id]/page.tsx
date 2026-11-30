import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePagePermission } from "@/lib/authz";
import { isOwner } from "@/lib/auth-user";
import { PERMISSIONS } from "@/lib/permissions";
import { StaffForm } from "@/components/admin/staff-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Manage staff" };

export default async function EditStaffPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const actor = await requirePagePermission("user:edit");
  const { id } = await params;
  const { saved } = await searchParams;

  const [target, roles] = await Promise.all([
    prisma.user.findUnique({
      where: { id },
      include: { roles: { include: { role: true } }, permissionOverrides: { include: { permission: true } } },
    }),
    prisma.role.findMany({ orderBy: { rank: "asc" }, include: { permissions: { include: { permission: true } } } }),
  ]);

  if (!target) notFound();

  const rolePermissionsByRole = Object.fromEntries(
    roles.map((role) => [role.id, role.permissions.map((rp) => rp.permission.key)]),
  );

  return (
    <StaffForm
      roles={roles.map((role) => ({ id: role.id, name: role.name, slug: role.slug, description: role.description }))}
      permissions={PERMISSIONS.map((permission) => ({ ...permission }))}
      rolePermissionsByRole={rolePermissionsByRole}
      initial={{
        id: target.id,
        name: target.name,
        email: target.email,
        jobTitle: target.jobTitle ?? "",
        department: target.department ?? "",
        phone: target.phone ?? "",
        roleId: target.roles[0]?.roleId ?? "",
        isActive: target.isActive,
        overrides: Object.fromEntries(target.permissionOverrides.map((override) => [override.permission.key, override.allowed])),
      }}
      canManageOverrides={isOwner(actor)}
      saved={saved === "1"}
    />
  );
}
