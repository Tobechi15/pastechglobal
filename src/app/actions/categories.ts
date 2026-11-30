"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireActionPermission } from "@/lib/authz";
import { categorySchema } from "@/lib/validations";
import { verifyUploadedAsset, safeDestroy } from "@/lib/cloudinary";
import { logActivity } from "@/lib/activity";

export type CategoryFormState = {
  status: "idle" | "error";
  message?: string;
  errors?: Record<string, string[] | undefined>;
};


function revalidateCategories() {
  revalidatePath("/");
  revalidatePath("/categories");
  revalidatePath("/products");
  revalidatePath("/admin");
  revalidatePath("/admin/categories");
}

export async function saveCategory(_previous: CategoryFormState, formData: FormData): Promise<CategoryFormState> {
  const idValue = String(formData.get("id") ?? "");
  const isEdit = Boolean(idValue);
  const user = await requireActionPermission(isEdit ? "category:edit" : "category:create");

  const parsed = categorySchema.safeParse({
    id: idValue || undefined,
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || null,
    imageUrl: formData.get("imageUrl") || null,
    imagePublicId: formData.get("imagePublicId") || null,
    isPublished: formData.get("isPublished") !== "false",
    sortOrder: Number(formData.get("sortOrder") ?? 0),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please review the highlighted fields.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  if (isEdit && !user.permissions.includes("category:publish") && formData.get("isPublished") === "false") {
    const current = await prisma.category.findUnique({ where: { id: idValue }, select: { isPublished: true } });
    if (current?.isPublished) {
      return { status: "error", message: "You do not have permission to unpublish categories." };
    }
  }

  const data = parsed.data;
  const existing = isEdit
    ? await prisma.category.findUnique({ where: { id: data.id } })
    : null;
  if (isEdit && !existing) return { status: "error", message: "This category no longer exists." };

  let imageUrl = data.imageUrl || null;
  let imagePublicId = data.imagePublicId || null;
  if (imagePublicId) {
    try {
      const verified = await verifyUploadedAsset(imagePublicId, "image");
      imageUrl = verified.secureUrl;
      imagePublicId = verified.publicId;
    } catch (error) {
      return { status: "error", message: error instanceof Error ? error.message : "Category image verification failed." };
    }
  }
  if (!imageUrl) imagePublicId = null;

  const scalars = {
    name: data.name,
    slug: data.slug,
    description: data.description || null,
    imageUrl,
    imagePublicId,
    isPublished: data.isPublished,
    sortOrder: data.sortOrder,
  };

  let categoryId = data.id;
  try {
    if (isEdit && categoryId) {
      await prisma.category.update({ where: { id: categoryId }, data: scalars });
      if (existing!.imagePublicId && existing!.imagePublicId !== imagePublicId) {
        await safeDestroy(existing!.imagePublicId, "image");
      }
    } else {
      const category = await prisma.category.create({ data: scalars });
      categoryId = category.id;
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { status: "error", message: "That category name or slug is already in use." };
    }
    console.error("[categories] save failed", error);
    return { status: "error", message: "The category could not be saved." };
  }

  await logActivity({
    userId: user.id,
    action: isEdit ? "category.updated" : "category.created",
    entityType: "Category",
    entityId: categoryId,
    summary: `${isEdit ? "Updated" : "Created"} category ${data.name}`,
  });

  revalidateCategories();
  if (existing && existing.slug !== data.slug) revalidatePath(`/products?category=${existing.slug}`);
  redirect(`/admin/categories?notice=${isEdit ? "updated" : "created"}`);
}

export async function deleteCategory(formData: FormData) {
  const user = await requireActionPermission("category:delete");
  const id = z.string().cuid().parse(formData.get("id"));
  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });
  if (!category) redirect("/admin/categories?notice=missing");
  if (category._count.products > 0) {
    redirect("/admin/categories?notice=in-use");
  }

  await prisma.category.delete({ where: { id } });
  await safeDestroy(category.imagePublicId, "image");

  await logActivity({
    userId: user.id,
    action: "category.deleted",
    entityType: "Category",
    entityId: id,
    summary: `Deleted category ${category.name}`,
  });

  revalidateCategories();
  redirect("/admin/categories?notice=deleted");
}
