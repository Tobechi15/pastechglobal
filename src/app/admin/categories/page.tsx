import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, CheckCircle2, Layers, Package, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePagePermission } from "@/lib/authz";
import { hasPermission } from "@/lib/auth-user";
import { StatusBadge } from "@/components/admin/status-badge";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Categories" };

const NOTICES: Record<string, string> = {
  created: "Category created.",
  updated: "Category updated.",
  deleted: "Category deleted.",
  "in-use": "That category still contains products. Move or delete them first.",
  missing: "That category no longer exists.",
};

export default async function AdminCategoriesPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const user = await requirePagePermission("category:view");
  const { notice } = await searchParams;
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });
  const canCreate = hasPermission(user, "category:create");
  const canEdit = hasPermission(user, "category:edit");
  const published = categories.filter((category) => category.isPublished).length;
  const totalProducts = categories.reduce((sum, category) => sum + category._count.products, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-faint">Catalogue structure</p>
          <h1 className="mt-1 font-display text-[26px] font-bold tracking-tight text-navy-900">Categories &amp; divisions</h1>
          <p className="mt-1 text-[11.5px] text-ink-muted">Public supply divisions, cover imagery and catalogue grouping.</p>
        </div>
        {canCreate ? (
          <Link href="/admin/categories/new" className="inline-flex h-9 items-center gap-1.5 bg-signal px-3.5 text-[11.5px] font-semibold text-white hover:bg-signal-strong">
            <Plus className="h-3.5 w-3.5" /> New category
          </Link>
        ) : null}
      </div>

      {notice ? (
        <div className={cn("flex items-center gap-2 border px-3 py-2 text-[11.5px]", notice === "in-use" || notice === "missing" ? "border-amber-200 bg-amber-50 text-amber-800" : "border-emerald-200 bg-emerald-50 text-emerald-800")}>
          <CheckCircle2 className="h-3.5 w-3.5" /> {NOTICES[notice] ?? "Done."}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Total divisions", value: categories.length, icon: Layers },
          { label: "Published", value: published, icon: CheckCircle2 },
          { label: "Grouped products", value: totalProducts, icon: Package },
        ].map((item) => (
          <div key={item.label} className="admin-card flex items-center justify-between px-4 py-3">
            <div>
              <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-faint">{item.label}</p>
              <p className="mt-0.5 font-display text-xl font-bold text-navy-900">{item.value}</p>
            </div>
            <item.icon className="h-4 w-4 text-ink-faint" />
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => (
          <article key={category.id} className="admin-card overflow-hidden">
            <div className="relative aspect-[16/8] bg-canvas">
              {category.imageUrl ? (
                <Image src={category.imageUrl} alt={category.name} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
              ) : (
                <span className="flex h-full items-center justify-center font-mono text-[9px] uppercase tracking-wider text-ink-faint">No cover image</span>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 to-transparent" />
              <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
                <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-white/70">{category._count.products} products</span>
                <StatusBadge status={category.isPublished ? "PUBLISHED" : "DRAFT"} dot={false} />
              </div>
            </div>
            <div className="p-4">
              <h2 className="font-display text-[14px] font-semibold leading-snug text-navy-900">{category.name}</h2>
              <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-wide text-ink-faint">/{category.slug} · order {category.sortOrder}</p>
              <p className="mt-2 line-clamp-2 text-[10.5px] leading-5 text-ink-muted">{category.description}</p>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5">
                {canEdit ? (
                  <Link href={`/admin/categories/${category.id}`} className="text-[10.5px] font-semibold text-signal hover:underline">Edit category</Link>
                ) : <span />}
                <Link href={`/products?category=${category.slug}`} target="_blank" className="inline-flex items-center gap-1 text-[10px] text-ink-faint hover:text-navy-900">
                  View public <ArrowUpRight className="h-2.5 w-2.5" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
