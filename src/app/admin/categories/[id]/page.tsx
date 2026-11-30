import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePagePermission } from "@/lib/authz";
import { hasPermission } from "@/lib/auth-user";
import { CategoryForm } from "@/components/admin/category-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit category" };

export default async function EditCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const user = await requirePagePermission("category:edit");
  const { id } = await params;
  const { saved } = await searchParams;
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) notFound();

  return (
    <CategoryForm
      initial={{
        id: category.id,
        name: category.name,
        slug: category.slug,
        description: category.description ?? "",
        imageUrl: category.imageUrl ?? "",
        imagePublicId: category.imagePublicId ?? "",
        isPublished: category.isPublished,
        sortOrder: category.sortOrder,
      }}
      canDelete={hasPermission(user, "category:delete")}
      saved={saved === "1"}
    />
  );
}
