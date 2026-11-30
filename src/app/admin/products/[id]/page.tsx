import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePagePermission } from "@/lib/authz";
import { hasPermission } from "@/lib/auth-user";
import { ProductForm, type ProductFormInitial } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit product" };

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const user = await requirePagePermission("product:edit");
  const { id } = await params;
  const { saved } = await searchParams;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        specifications: { orderBy: { sortOrder: "asc" } },
        variations: { orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);

  if (!product) notFound();

  const initial: ProductFormInitial = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    summary: product.summary ?? "",
    description: product.description ?? "",
    brand: product.brand ?? "",
    categoryId: product.categoryId,
    status: product.status,
    availability: product.availability,
    moq: product.moq ?? "",
    packaging: product.packaging ?? "",
    hazmatClass: product.hazmatClass ?? "",
    origin: product.origin ?? "",
    datasheetUrl: product.datasheetUrl ?? "",
    datasheetPublicId: product.datasheetPublicId ?? "",
    featured: product.featured,
    sortOrder: product.sortOrder,
    images: product.images.map((image, index) => ({
      url: image.url,
      publicId: image.publicId,
      alt: image.alt,
      width: image.width,
      height: image.height,
      sortOrder: index,
      isPrimary: image.isPrimary || index === 0,
    })),
    specifications: product.specifications.map((spec) => ({ label: spec.label, value: spec.value, unit: spec.unit })),
    variations: product.variations.map((variation) => ({
      size: variation.size,
      packagingType: variation.packagingType,
      availability: variation.availability,
      leadTime: variation.leadTime,
    })),
  };

  return (
    <ProductForm
      initial={initial}
      categories={categories}
      canPublish={hasPermission(user, "product:publish")}
      canDelete={hasPermission(user, "product:delete")}
      saved={saved === "1"}
    />
  );
}
