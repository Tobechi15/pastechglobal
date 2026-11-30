"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireActionPermission } from "@/lib/authz";
import { productSchema } from "@/lib/validations";
import { verifyUploadedAsset, safeDestroy } from "@/lib/cloudinary";
import { logActivity } from "@/lib/activity";

export type ProductFormState = {
  status: "idle" | "error";
  message?: string;
  errors?: Record<string, string[] | undefined>;
};


function parseJson<T>(value: FormDataEntryValue | null, fallback: T): T {
  if (!value || typeof value !== "string" || !value.trim()) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function revalidateCatalogue(slug?: string) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  if (slug) revalidatePath(`/products/${slug}`);
}

export async function saveProduct(_previous: ProductFormState, formData: FormData): Promise<ProductFormState> {
  const idValue = String(formData.get("id") ?? "");
  const isEdit = Boolean(idValue);
  const user = await requireActionPermission(isEdit ? "product:edit" : "product:create");

  const parsed = productSchema.safeParse({
    id: idValue || undefined,
    name: formData.get("name"),
    slug: formData.get("slug"),
    sku: formData.get("sku"),
    summary: formData.get("summary") || null,
    description: formData.get("description") || null,
    brand: formData.get("brand") || null,
    categoryId: formData.get("categoryId"),
    status: formData.get("status"),
    availability: formData.get("availability"),
    moq: formData.get("moq") || null,
    packaging: formData.get("packaging") || null,
    hazmatClass: formData.get("hazmatClass") || null,
    origin: formData.get("origin") || null,
    datasheetUrl: formData.get("datasheetUrl") || null,
    datasheetPublicId: formData.get("datasheetPublicId") || null,
    featured: formData.get("featured") === "true" || formData.get("featured") === "on",
    sortOrder: Number(formData.get("sortOrder") ?? 0),
    images: parseJson(formData.get("images"), []),
    specifications: parseJson(formData.get("specifications"), []),
    variations: parseJson(formData.get("variations"), []),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please review the highlighted fields before saving.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;

  const existing = isEdit
    ? await prisma.product.findUnique({
        where: { id: data.id },
        include: { images: true },
      })
    : null;
  if (isEdit && !existing) return { status: "error", message: "This product no longer exists." };

  // Non-publishers may edit a live product, but cannot change its publication
  // state to published or archived.
  if (data.status !== (existing?.status ?? "DRAFT") && (data.status === "PUBLISHED" || data.status === "ARCHIVED") && !user.permissions.includes("product:publish")) {
    return { status: "error", message: "You do not have permission to publish or archive products." };
  }

  if (data.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: data.categoryId }, select: { id: true } });
    if (!category) return { status: "error", message: "Choose a valid category." };
  }

  // Verify Cloudinary-owned assets before linking them. Local seed assets do not
  // carry a publicId and pass through unchanged.
  let images = data.images;
  try {
    images = await Promise.all(
      images.map(async (image, index) => {
        if (!image.publicId) return image;
        const verified = await verifyUploadedAsset(image.publicId, "image");
        return { ...image, url: verified.secureUrl, width: verified.width, height: verified.height, sortOrder: index };
      }),
    );
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Image verification failed." };
  }

  images = images.map((image, index) => ({ ...image, sortOrder: index, isPrimary: false }));
  if (images.length > 0) images[0] = { ...images[0], isPrimary: true };

  let datasheetUrl = data.datasheetUrl || null;
  let datasheetPublicId = data.datasheetPublicId || null;
  if (datasheetPublicId) {
    try {
      const verified = await verifyUploadedAsset(datasheetPublicId, "datasheet");
      datasheetUrl = verified.secureUrl;
      datasheetPublicId = verified.publicId;
    } catch (error) {
      return { status: "error", message: error instanceof Error ? error.message : "Datasheet verification failed." };
    }
  }
  if (!datasheetUrl) datasheetPublicId = null;

  const publishedAt =
    data.status === "PUBLISHED" ? (existing?.publishedAt ?? new Date()) : null;
  const archivedAt = data.status === "ARCHIVED" ? (existing?.archivedAt ?? new Date()) : null;

  const scalars = {
    name: data.name,
    slug: data.slug,
    sku: data.sku,
    summary: data.summary || null,
    description: data.description || null,
    brand: data.brand || null,
    categoryId: data.categoryId,
    status: data.status,
    availability: data.availability,
    moq: data.moq || null,
    packaging: data.packaging || null,
    hazmatClass: data.hazmatClass || null,
    origin: data.origin || null,
    datasheetUrl,
    datasheetPublicId,
    featured: data.featured,
    sortOrder: data.sortOrder,
    publishedAt,
    archivedAt,
    updatedById: user.id,
  };

  let productId = data.id;
  try {
    if (isEdit && productId) {
      await prisma.$transaction([
        prisma.productImage.deleteMany({ where: { productId } }),
        prisma.productSpecification.deleteMany({ where: { productId } }),
        prisma.productVariation.deleteMany({ where: { productId } }),
        prisma.product.update({
          where: { id: productId },
          data: {
            ...scalars,
            images: {
              create: images.map((image) => ({
                url: image.url,
                publicId: image.publicId ?? null,
                alt: image.alt ?? null,
                width: image.width ?? null,
                height: image.height ?? null,
                sortOrder: image.sortOrder,
                isPrimary: image.isPrimary,
              })),
            },
            specifications: {
              create: data.specifications.map((spec, index) => ({
                label: spec.label,
                value: spec.value,
                unit: spec.unit ?? null,
                sortOrder: index,
              })),
            },
            variations: {
              create: data.variations.map((variation, index) => ({
                skuSuffix: variation.skuSuffix ?? null,
                size: variation.size,
                packagingType: variation.packagingType ?? null,
                availability: variation.availability,
                leadTime: variation.leadTime ?? null,
                isActive: variation.isActive,
                sortOrder: index,
              })),
            },
          },
        }),
      ]);

      const keptPublicIds = new Set(images.map((image) => image.publicId).filter(Boolean) as string[]);
      await Promise.all(
        existing!.images
          .filter((image) => image.publicId && !keptPublicIds.has(image.publicId))
          .map((image) => safeDestroy(image.publicId, "image")),
      );
      if (existing!.datasheetPublicId && existing!.datasheetPublicId !== datasheetPublicId) {
        await safeDestroy(existing!.datasheetPublicId, "datasheet");
      }
    } else {
      const product = await prisma.product.create({
        data: {
          ...scalars,
          createdById: user.id,
          images: {
            create: images.map((image) => ({
              url: image.url,
              publicId: image.publicId ?? null,
              alt: image.alt ?? null,
              width: image.width ?? null,
              height: image.height ?? null,
              sortOrder: image.sortOrder,
              isPrimary: image.isPrimary,
            })),
          },
          specifications: {
            create: data.specifications.map((spec, index) => ({
              label: spec.label,
              value: spec.value,
              unit: spec.unit ?? null,
              sortOrder: index,
            })),
          },
          variations: {
            create: data.variations.map((variation, index) => ({
              skuSuffix: variation.skuSuffix ?? null,
              size: variation.size,
              packagingType: variation.packagingType ?? null,
              availability: variation.availability,
              leadTime: variation.leadTime ?? null,
              isActive: variation.isActive,
              sortOrder: index,
            })),
          },
        },
      });
      productId = product.id;
    }

    await logActivity({
      userId: user.id,
      action: isEdit ? "product.updated" : "product.created",
      entityType: "Product",
      entityId: productId,
      summary: `${isEdit ? "Updated" : "Created"} ${data.name}`,
      changes: { status: data.status, sku: data.sku, imageCount: images.length },
    });

    revalidateCatalogue(data.slug);
    if (existing && existing.slug !== data.slug) revalidatePath(`/products/${existing.slug}`);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const target = Array.isArray(error.meta?.target) ? error.meta.target.join(", ") : String(error.meta?.target ?? "");
      return {
        status: "error",
        message: target.includes("slug")
          ? "That URL slug is already used by another product."
          : target.includes("sku")
            ? "That SKU is already assigned to another product."
            : "A unique field conflicts with an existing product.",
      };
    }
    console.error("[products] save failed", error);
    return { status: "error", message: "The product could not be saved. Please try again." };
  }

  redirect(`/admin/products/${productId}?saved=1`);
}

export async function changeProductStatus(formData: FormData) {
  const user = await requireActionPermission("product:publish");
  const id = z.string().cuid().parse(formData.get("id"));
  const status = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).parse(formData.get("status"));

  const product = await prisma.product.findUnique({ where: { id }, select: { name: true, slug: true, publishedAt: true } });
  if (!product) redirect("/admin/products?notice=missing");

  await prisma.product.update({
    where: { id },
    data: {
      status,
      updatedById: user.id,
      publishedAt: status === "PUBLISHED" ? (product.publishedAt ?? new Date()) : null,
      archivedAt: status === "ARCHIVED" ? new Date() : null,
    },
  });

  await logActivity({
    userId: user.id,
    action: `product.${status.toLowerCase()}`,
    entityType: "Product",
    entityId: id,
    summary: `${status === "PUBLISHED" ? "Published" : status === "ARCHIVED" ? "Archived" : "Unpublished"} ${product.name}`,
  });

  revalidateCatalogue(product.slug);
  redirect(`/admin/products?notice=status-${status.toLowerCase()}`);
}

export async function deleteProduct(formData: FormData) {
  const user = await requireActionPermission("product:delete");
  const id = z.string().cuid().parse(formData.get("id"));
  const product = await prisma.product.findUnique({
    where: { id },
    include: { images: true },
  });
  if (!product) redirect("/admin/products?notice=missing");

  await prisma.product.delete({ where: { id } });
  await Promise.all(product.images.map((image) => safeDestroy(image.publicId, "image")));
  await safeDestroy(product.datasheetPublicId, "datasheet");

  await logActivity({
    userId: user.id,
    action: "product.deleted",
    entityType: "Product",
    entityId: id,
    summary: `Deleted ${product.name}`,
  });

  revalidateCatalogue(product.slug);
  redirect("/admin/products?notice=deleted");
}
