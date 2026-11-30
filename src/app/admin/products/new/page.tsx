import { prisma } from "@/lib/prisma";
import { requirePagePermission } from "@/lib/authz";
import { hasPermission } from "@/lib/auth-user";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "New product" };

export default async function NewProductPage() {
  const user = await requirePagePermission("product:create");
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } });

  if (categories.length === 0) {
    return (
      <div className="admin-card mx-auto max-w-lg p-6 text-center">
        <h1 className="font-display text-xl font-bold text-navy-900">Create a category first</h1>
        <p className="mt-2 text-[12px] leading-6 text-ink-muted">Every product must belong to a category. Add at least one category before creating catalogue items.</p>
        <a href="/admin/categories" className="mt-4 inline-flex h-9 items-center bg-signal px-4 text-[11.5px] font-semibold text-white">Go to categories</a>
      </div>
    );
  }

  return (
    <ProductForm
      categories={categories}
      canPublish={hasPermission(user, "product:publish")}
      canDelete={hasPermission(user, "product:delete")}
    />
  );
}
