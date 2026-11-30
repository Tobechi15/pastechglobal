"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireActionPermission } from "@/lib/authz";
import { isOwner } from "@/lib/auth-user";
import { staffCreateSchema, staffUpdateSchema } from "@/lib/validations";
import { PERMISSIONS } from "@/lib/permissions";
import { logActivity } from "@/lib/activity";

export type StaffFormState = {
  status: "idle" | "error";
  message?: string;
  errors?: Record<string, string[] | undefined>;
};


export async function createStaff(_previous: StaffFormState, formData: FormData): Promise<StaffFormState> {
  const actor = await requireActionPermission("user:create");
  const parsed = staffCreateSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    jobTitle: formData.get("jobTitle") || null,
    department: formData.get("department") || null,
    phone: formData.get("phone") || null,
    roleId: formData.get("roleId"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Please review the highlighted fields.", errors: parsed.error.flatten().fieldErrors };
  }

  const role = await prisma.role.findUnique({ where: { id: parsed.data.roleId } });
  if (!role) return { status: "error", message: "Choose a valid role." };
  if (role.slug === "super_admin" && !isOwner(actor)) {
    return { status: "error", message: "Only the owner can create another Super Admin." };
  }

  let userId: string;
  try {
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const created = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash,
        jobTitle: parsed.data.jobTitle || null,
        department: parsed.data.department || null,
        phone: parsed.data.phone || null,
        roles: { create: { roleId: role.id } },
      },
    });
    userId = created.id;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { status: "error", message: "A staff account with that email already exists." };
    }
    console.error("[staff] create failed", error);
    return { status: "error", message: "The staff account could not be created." };
  }

  await logActivity({
    userId: actor.id,
    action: "staff.created",
    entityType: "User",
    entityId: userId,
    summary: `Created staff account for ${parsed.data.name} (${role.name})`,
  });

  revalidatePath("/admin/staff");
  redirect("/admin/staff?notice=created");
}

export async function updateStaff(_previous: StaffFormState, formData: FormData): Promise<StaffFormState> {
  const actor = await requireActionPermission("user:edit");

  const parsed = staffUpdateSchema.safeParse({
    userId: formData.get("userId"),
    name: formData.get("name"),
    jobTitle: formData.get("jobTitle") || null,
    department: formData.get("department") || null,
    phone: formData.get("phone") || null,
    roleId: formData.get("roleId"),
    isActive: formData.get("isActive") === "true",
    permissionOverrides: undefined,
  });

  if (!parsed.success) {
    return { status: "error", message: "Please review the highlighted fields.", errors: parsed.error.flatten().fieldErrors };
  }

  const target = await prisma.user.findUnique({
    where: { id: parsed.data.userId },
    include: { roles: { include: { role: true } } },
  });
  if (!target) return { status: "error", message: "This staff account no longer exists." };

  const targetIsOwner = target.roles.some((userRole) => userRole.role.slug === "super_admin");
  if (targetIsOwner && !isOwner(actor)) {
    return { status: "error", message: "Only the owner can modify a Super Admin account." };
  }

  const role = await prisma.role.findUnique({ where: { id: parsed.data.roleId } });
  if (!role) return { status: "error", message: "Choose a valid role." };
  if (role.slug === "super_admin" && !isOwner(actor)) {
    return { status: "error", message: "Only the owner can assign the Super Admin role." };
  }
  if (actor.id === target.id && !parsed.data.isActive) {
    return { status: "error", message: "You cannot deactivate your own account." };
  }

  const removingOwnerAccess =
    targetIsOwner &&
    (!parsed.data.isActive || role.slug !== "super_admin");
  if (removingOwnerAccess) {
    const activeOwners = await prisma.user.count({
      where: { isActive: true, roles: { some: { role: { slug: "super_admin" } } } },
    });
    if (activeOwners <= 1) {
      return { status: "error", message: "At least one active Super Admin account must remain." };
    }
  }

  const newPassword = String(formData.get("newPassword") ?? "");
  if (newPassword && newPassword.length < 10) {
    return { status: "error", message: "A new password must be at least 10 characters." };
  }

  // Permission overrides are owner-only. They are stored separately from roles
  // and an explicit deny always wins at authorisation time.
  let overrides: { key: string; allowed: boolean }[] = [];
  if (isOwner(actor)) {
    const raw = formData.get("overrides");
    if (typeof raw === "string" && raw.trim()) {
      try {
        const parsedOverrides = z.record(z.string(), z.union([z.literal("allow"), z.literal("deny")])).parse(JSON.parse(raw));
        const validKeys = new Set(PERMISSIONS.map((permission) => permission.key as string));
        overrides = Object.entries(parsedOverrides)
          .filter(([key]) => validKeys.has(key))
          .map(([key, value]) => ({ key, allowed: value === "allow" }));
      } catch {
        return { status: "error", message: "The permission overrides were invalid. Reload and try again." };
      }
    }
  }

  try {
    const passwordHash = newPassword ? await bcrypt.hash(newPassword, 12) : undefined;
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: target.id },
        data: {
          name: parsed.data.name,
          jobTitle: parsed.data.jobTitle || null,
          department: parsed.data.department || null,
          phone: parsed.data.phone || null,
          isActive: parsed.data.isActive,
          ...(passwordHash ? { passwordHash } : {}),
        },
      });
      await tx.userRole.deleteMany({ where: { userId: target.id } });
      await tx.userRole.create({ data: { userId: target.id, roleId: role.id } });

      if (isOwner(actor)) {
        await tx.userPermission.deleteMany({ where: { userId: target.id } });
        if (overrides.length > 0) {
          const permissions = await tx.permission.findMany({
            where: { key: { in: overrides.map((override) => override.key) } },
          });
          for (const override of overrides) {
            const permission = permissions.find((record) => record.key === override.key);
            if (permission) {
              await tx.userPermission.create({
                data: { userId: target.id, permissionId: permission.id, allowed: override.allowed },
              });
            }
          }
        }
      }
    });
  } catch (error) {
    console.error("[staff] update failed", error);
    return { status: "error", message: "The staff account could not be updated." };
  }

  await logActivity({
    userId: actor.id,
    action: "staff.updated",
    entityType: "User",
    entityId: target.id,
    summary: `Updated ${target.name} — ${role.name}${newPassword ? ", password reset" : ""}`,
    changes: { role: role.slug, isActive: parsed.data.isActive, overrides: overrides.length },
  });

  revalidatePath("/admin/staff");
  revalidatePath(`/admin/staff/${target.id}`);
  redirect(`/admin/staff/${target.id}?saved=1`);
}
