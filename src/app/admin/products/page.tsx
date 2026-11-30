import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Filter, PackagePlus, Plus, Search, Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePagePermission } from "@/lib/authz";
import { hasPermission } from "@/lib/auth-user";
import { changeProductStatus } from "@/app/actions/products";
import { StatusBadge } from "@/components/admin/status-badge";
import { formatDate, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Products" };

const PAGE_SIZE = 12;
const NOTICES: Record<string, { message: string; tone: string }> = {
  created: { message: "Product created.", tone: "emerald" },
  updated: { message: "Product updated.", tone: "emerald" },
  deleted: { message: "Product deleted.", tone: "amber" },
  "status-published": { message: "Product published to the public catalogue.", tone: "emerald" },
  "status-draft": { message: "Product unpublished and returned to draft.", tone: "amber" },
  "status-archived": { message: "Product archived.", tone: "amber" },
  missing: { message: "That product no longer exists.", tone: "red" },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function AdminProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requirePagePermission("product:view");
  const params = await searchParams;
  const q = first(params.q).slice(0, 120);
  const statusRaw = first(params.status);
  const status = ["PUBLISHED", "DRAFT", "ARCHIVED"].includes(statusRaw) ? (statusRaw as "PUBLISHED" | "DRAFT" | "ARCHIVED") : undefined;
  const categorySlug = first(params.category);
  const page = Math.max(1, Number.parseInt(first(params.page) || "1", 10) || 1);
  const notice = NOTICES[first(params.notice)];

  const where = {
    ...(status ? { status } : {}),
    ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { sku: { contains: q, mode: "insensitive" as const } },
            { brand: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, products, categories, statusCounts] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        category: { select: { name: true, slug: true } },
        images: { take: 1, orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        _count: { select: { enquiries: true } },
      },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { name: true, slug: true } }),
    prisma.product.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const canPublish = hasPermission(user, "product:publish");
  const canCreate = hasPermission(user, "product:create");
  const canEdit = hasPermission(user, "product:edit");

  const countFor = (value: string) => statusCounts.find((row) => row.status === value)?._count._all ?? 0;

  const queryFor = (overrides: Record<string, string | undefined>) => {
    const search = new URLSearchParams();
    const merged = { q: q || undefined, status, category: categorySlug || undefined, ...overrides };
    for (const [key, value] of Object.entries(merged)) if (value) search.set(key, value);
    const string = search.toString();
    return string ? `?${string}` : "";
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-faint">Catalogue management</p>
          <h1 className="mt-1 font-display text-[26px] font-bold tracking-tight text-navy-900">Products &amp; inventory</h1>
          <p className="mt-1 text-[11.5px] text-ink-muted">Create, publish and maintain the technical catalogue. {countFor("PUBLISHED")} products are live.</p>
        </div>
        {canCreate ? (
          <Link href="/admin/products/new" className="inline-flex h-9 items-center gap-1.5 bg-signal px-3.5 text-[11.5px] font-semibold text-white hover:bg-signal-strong">
            <Plus className="h-3.5 w-3.5" /> New product
          </Link>
        ) : null}
      </div>

      {notice ? (
        <div className={cn(
          "flex items-center gap-2 border px-3 py-2 text-[11.5px]",
          notice.tone === "emerald" && "border-emerald-200 bg-emerald-50 text-emerald-800",
          notice.tone === "amber" && "border-amber-200 bg-amber-50 text-amber-800",
          notice.tone === "red" && "border-red-200 bg-red-50 text-red-700",
        )}>
          <CheckCircle2 className="h-3.5 w-3.5" /> {notice.message}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { value: "PUBLISHED", label: "Published", tone: "text-emerald-700" },
          { value: "DRAFT", label: "Drafts", tone: "text-slate-600" },
          { value: "ARCHIVED", label: "Archived", tone: "text-amber-700" },
        ].map((item) => (
          <Link key={item.value} href={`/admin/products${queryFor({ status: item.value, page: undefined })}`} className={cn("admin-card flex items-center justify-between px-4 py-3 transition-colors hover:border-signal/30", status === item.value && "border-signal/40 bg-signal-soft/30")}>
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">{item.label}</span>
            <span className={cn("font-display text-xl font-bold", item.tone)}>{countFor(item.value)}</span>
          </Link>
        ))}
      </div>

      <form action="/admin/products" method="get" className="admin-card flex flex-col gap-2 p-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
          <input name="q" defaultValue={q} placeholder="Search product name, SKU or brand…" aria-label="Search products" className="admin-input h-9 pl-8 text-[11.5px]" />
        </div>
        <select name="status" defaultValue={status ?? ""} aria-label="Filter by status" className="admin-input h-9 lg:w-[150px] text-[11px]">
          <option value="">All statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
          <option value="ARCHIVED">Archived</option>
        </select>
        <select name="category" defaultValue={categorySlug} aria-label="Filter by category" className="admin-input h-9 lg:w-[210px] text-[11px]">
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>{category.name}</option>
          ))}
        </select>
        <button type="submit" className="inline-flex h-9 items-center justify-center gap-1.5 border border-line bg-white px-3 text-[11px] font-semibold text-navy-900 hover:bg-slate-50">
          <Filter className="h-3.5 w-3.5" /> Apply
        </button>
        {q || status || categorySlug ? (
          <Link href="/admin/products" className="inline-flex h-9 items-center justify-center px-2 text-[10.5px] text-ink-faint hover:text-navy-900">Clear</Link>
        ) : null}
      </form>

      <div className="admin-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">{total} product{total === 1 ? "" : "s"} · quotation-driven catalogue</p>
          <span className="hidden items-center gap-1 font-mono text-[8.5px] uppercase tracking-wide text-ink-faint sm:inline-flex"><Star className="h-2.5 w-2.5" /> Featured shown on home</span>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table min-w-[900px]">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Status</th>
                <th>Availability</th>
                <th>Enquiries</th>
                <th>Updated</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 shrink-0 overflow-hidden rounded border border-line bg-canvas">
                        {product.images[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={product.images[0].url} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <span className="flex h-full items-center justify-center"><PackagePlus className="h-3.5 w-3.5 text-ink-faint" /></span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Link href={`/admin/products/${product.id}`} className="max-w-[240px] truncate text-[11.5px] font-medium text-navy-900 hover:text-signal">{product.name}</Link>
                          {product.featured ? <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" /> : null}
                        </div>
                        <p className="font-mono text-[8.5px] uppercase tracking-wide text-ink-faint">{product.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-[11px] text-ink-muted">{product.category.name}</td>
                  <td><StatusBadge status={product.status} /></td>
                  <td><StatusBadge status={product.availability} dot={false} /></td>
                  <td className="font-mono text-[10px] text-ink-muted">{product._count.enquiries}</td>
                  <td className="whitespace-nowrap font-mono text-[9.5px] text-ink-faint">{formatDate(product.updatedAt)}</td>
                  <td>
                    <div className="flex items-center justify-end gap-1.5">
                      {canEdit ? (
                        <Link href={`/admin/products/${product.id}`} className="inline-flex h-7 items-center border border-line bg-white px-2 text-[10px] font-medium text-navy-900 hover:bg-slate-50">Edit</Link>
                      ) : (
                        <Link href={`/admin/products/${product.id}`} className="text-[10px] text-ink-faint hover:text-navy-900">View</Link>
                      )}
                      {product.status === "PUBLISHED" ? (
                        <Link href={`/products/${product.slug}`} target="_blank" className="text-[10px] text-signal hover:underline">Live</Link>
                      ) : null}
                      {canPublish ? (
                        <form action={changeProductStatus} className="inline">
                          <input type="hidden" name="id" value={product.id} />
                          <input type="hidden" name="status" value={product.status === "PUBLISHED" ? "DRAFT" : product.status === "ARCHIVED" ? "DRAFT" : "PUBLISHED"} />
                          <button type="submit" className="h-7 border border-line bg-white px-2 text-[10px] text-ink-muted hover:text-navy-900">
                            {product.status === "PUBLISHED" ? "Unpublish" : product.status === "ARCHIVED" ? "Restore" : "Publish"}
                          </button>
                        </form>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <PackagePlus className="mx-auto h-6 w-6 text-ink-faint" />
                    <p className="mt-2 text-[12px] font-medium text-navy-900">No products match these filters</p>
                    <p className="mt-0.5 text-[10.5px] text-ink-faint">Clear the filters or create a new catalogue item.</p>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        {totalPages > 1 ? (
          <div className="flex items-center justify-between border-t border-line px-4 py-2.5">
            <p className="font-mono text-[9px] uppercase tracking-wide text-ink-faint">Page {page} of {totalPages}</p>
            <div className="flex items-center gap-1">
              <Link href={`/admin/products${queryFor({ page: page > 2 ? String(page - 1) : undefined })}`} className={cn("inline-flex h-7 items-center gap-1 border border-line px-2 text-[10px]", page === 1 ? "pointer-events-none opacity-40" : "hover:bg-slate-50")}>
                <ArrowLeft className="h-3 w-3" /> Prev
              </Link>
              <Link href={`/admin/products${queryFor({ page: page < totalPages ? String(page + 1) : undefined })}`} className={cn("inline-flex h-7 items-center gap-1 border border-line px-2 text-[10px]", page === totalPages ? "pointer-events-none opacity-40" : "hover:bg-slate-50")}>
                Next <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
