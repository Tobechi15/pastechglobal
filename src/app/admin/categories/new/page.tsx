import { requirePagePermission } from "@/lib/authz";
import { hasPermission } from "@/lib/auth-user";
import { CategoryForm } from "@/components/admin/category-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "New category" };

export default async function NewCategoryPage() {
  const user = await requirePagePermission("category:create");
  return <CategoryForm canDelete={hasPermission(user, "category:delete")} />;
}
