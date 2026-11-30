import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, PackageSearch, Search, SlidersHorizontal, X } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/public/product-card";
import { AVAILABILITY_LABELS } from "@/lib/site";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Product Catalogue",
  description:
    "Browse genuine bolts and nuts, lubricants, chemicals, coatings, safety PPE, marine equipment and industrial tools supplied from Port Harcourt across Nigeria.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const PAGE_SIZE = 9;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

function buildQuery(params: Record<string, string | undefined>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) query.set(key, value);
  }
  const string = query.toString();
  return string ? `?${string}` : "";
}

const SORTS = [
  { value: "featured", label: "Featured first" },
  { value: "newest", label: "Newest published" },
  { value: "name", label: "Alphabetical (A–Z)" },
  { value: "availability", label: "Availability" },
];

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = first(params.q).slice(0, 120);
  const categorySlug = first(params.category);
  const availabilityRaw = first(params.availability);
  const sort = first(params.sort) || "featured";
  const page = Math.max(1, Number.parseInt(first(params.page) || "1", 10) || 1);

  const availabilityValues = ["IN_STOCK", "BULK_ORDER", "MADE_TO_ORDER", "DISCONTINUED"] as const;
  const availability = availabilityValues.includes(availabilityRaw as (typeof availabilityValues)[number])
    ? (availabilityRaw as (typeof availabilityValues)[number])
    : undefined;

  const where = {
    status: "PUBLISHED" as const,
    ...(categorySlug ? { category: { slug: categorySlug, isPublished: true } } : {}),
    ...(availability ? { availability } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { sku: { contains: q, mode: "insensitive" as const } },
            { brand: { contains: q, mode: "insensitive" as const } },
            { summary: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const orderBy =
    sort === "name"
      ? [{ name: "asc" as const }]
      : sort === "newest"
        ? [{ publishedAt: "desc" as const }, { createdAt: "desc" as const }]
        : sort === "availability"
          ? [{ availability: "asc" as const }, { name: "asc" as const }]
          : [{ featured: "desc" as const }, { sortOrder: "asc" as const }];

  const [categories, total, products] = await Promise.all([
    prisma.category.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: { where: { status: "PUBLISHED" } } } } },
    }),
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
      },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const activeCategory = categories.find((category) => category.slug === categorySlug);
  const hasFilters = Boolean(q || categorySlug || availability);
  const baseParams = { q: q || undefined, category: categorySlug || undefined, availability: availability || undefined, sort: sort !== "featured" ? sort : undefined };

  return (
    <>
      <section className="border-b border-line bg-navy-900 text-white">
        <div className="container-page py-10 lg:py-14">
          <nav className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/40" aria-label="Breadcrumb">
            <Link href="/" className="transition-colors hover:text-white">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-white/70">Product catalogue</span>
          </nav>
          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-white/50">
                <span className="border border-white/20 px-2 py-1">{total} products listed</span>
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> 100% genuine materials
                </span>
              </div>
              <h1 className="mt-4 font-display text-[32px] font-bold leading-tight tracking-[-0.02em] sm:text-[40px]">
                Industrial, marine &amp; oilfield supply catalogue
              </h1>
              <p className="mt-3 max-w-xl text-[13px] leading-6 text-white/55">
                Bolts and nuts, lubricants, chemicals, coatings, safety equipment, marine gear and general
                procurement — supplied from Port Harcourt with nationwide delivery. Prices are quoted per order.
              </p>
            </div>
            <div className="hidden shrink-0 items-center gap-2 border border-white/15 bg-white/[0.04] px-4 py-3 text-[11px] text-white/60 lg:flex">
              <PackageSearch className="h-4 w-4 text-safety" />
              <span>Delivery status: <span className="text-white">Port Harcourt · nationwide</span></span>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-canvas py-8 lg:py-10">
        <div className="container-page">
          <div className="grid gap-8 lg:grid-cols-[248px_1fr]">
            {/* Filters */}
            <aside className="h-fit border border-line bg-white">
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-navy-900">
                  <SlidersHorizontal className="h-3.5 w-3.5" /> Product filters
                </span>
                {hasFilters ? (
                  <Link href="/products" className="text-[10px] font-medium text-safety hover:underline">Reset</Link>
                ) : null}
              </div>

              <form action="/products" method="get" className="space-y-4 p-4">
                <div>
                  <label htmlFor="catalogue-q" className="field-label">Search products</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
                    <input
                      id="catalogue-q"
                      name="q"
                      defaultValue={q}
                      placeholder="Name, SKU or brand"
                      className="admin-input pl-8 pr-8 text-[12px]"
                    />
                    {q ? (
                      <Link href={`/products${buildQuery({ ...baseParams, q: undefined, page: undefined })}`} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-faint hover:text-ink" aria-label="Clear search">
                        <X className="h-3.5 w-3.5" />
                      </Link>
                    ) : null}
                  </div>
                </div>

                <div>
                  <span className="field-label">Category</span>
                  <div className="space-y-0.5">
                    <Link
                      href={`/products${buildQuery({ ...baseParams, category: undefined, page: undefined })}`}
                      className={cn(
                        "flex items-center justify-between rounded px-2 py-1.5 text-[11.5px] transition-colors",
                        !categorySlug ? "bg-navy-900 font-medium text-white" : "text-ink-muted hover:bg-slate-50 hover:text-navy-900",
                      )}
                    >
                      All categories <span className="font-mono text-[9px] opacity-60">{categories.reduce((sum, c) => sum + c._count.products, 0)}</span>
                    </Link>
                    {categories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/products${buildQuery({ ...baseParams, category: category.slug, page: undefined })}`}
                        className={cn(
                          "flex items-start justify-between gap-2 rounded px-2 py-1.5 text-[11.5px] leading-4 transition-colors",
                          category.slug === categorySlug ? "bg-navy-900 font-medium text-white" : "text-ink-muted hover:bg-slate-50 hover:text-navy-900",
                        )}
                      >
                        <span>{category.name}</span>
                        <span className="mt-0.5 shrink-0 font-mono text-[9px] opacity-60">{category._count.products}</span>
                      </Link>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="catalogue-availability" className="field-label">Availability</label>
                  <select id="catalogue-availability" name="availability" defaultValue={availability ?? ""} className="admin-input text-[12px]">
                    <option value="">Any availability</option>
                    {Object.entries(AVAILABILITY_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="catalogue-sort-side" className="field-label">Sort results</label>
                  <select id="catalogue-sort-side" name="sort" defaultValue={sort} className="admin-input text-[12px]">
                    {SORTS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>

                {categorySlug ? <input type="hidden" name="category" value={categorySlug} /> : null}
                <button type="submit" className="inline-flex h-9 w-full items-center justify-center gap-1.5 bg-navy-800 text-[11.5px] font-semibold text-white transition-colors hover:bg-navy-700">
                  Apply filters
                </button>
              </form>

              <div className="border-t border-line bg-canvas p-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-faint">Technical supply desk</p>
                <p className="mt-1.5 text-[12px] font-semibold text-navy-900">Need bulk pricing or a rare item?</p>
                <p className="mt-1 text-[11px] leading-5 text-ink-muted">Our team helps confirm specifications, grades and quantities, and sources hard-to-find technical items.</p>
                <Link href="/quote" className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-safety">
                  Request pricing <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </aside>

            {/* Results */}
            <div>
              <div className="flex flex-col gap-3 border border-line bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-ink-muted">
                  <span>
                    Showing <span className="font-medium text-navy-900">{products.length}</span> of{" "}
                    <span className="font-medium text-navy-900">{total}</span> products
                  </span>
                  {activeCategory ? (
                    <span className="inline-flex items-center gap-1 border border-line bg-canvas px-2 py-0.5 text-[10.5px]">
                      {activeCategory.name}
                      <Link href={`/products${buildQuery({ ...baseParams, category: undefined, page: undefined })}`} aria-label="Remove category filter">
                        <X className="h-3 w-3 text-ink-faint hover:text-ink" />
                      </Link>
                    </span>
                  ) : null}
                  {q ? (
                    <span className="inline-flex items-center gap-1 border border-line bg-canvas px-2 py-0.5 font-mono text-[10px]">
                      “{q}”
                      <Link href={`/products${buildQuery({ ...baseParams, q: undefined, page: undefined })}`} aria-label="Remove search terms">
                        <X className="h-3 w-3 text-ink-faint hover:text-ink" />
                      </Link>
                    </span>
                  ) : null}
                </div>
                <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-faint">Genuine stock · nationwide delivery</p>
              </div>

              {products.length > 0 ? (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {products.map((product, index) => (
                    <ProductCard key={product.id} product={product} priority={index < 3} />
                  ))}
                </div>
              ) : (
                <div className="mt-4 flex flex-col items-center justify-center border border-line bg-white px-6 py-20 text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-canvas">
                    <PackageSearch className="h-5 w-5 text-ink-faint" />
                  </span>
                  <h2 className="mt-4 font-display text-xl font-semibold text-navy-900">No matching products found</h2>
                  <p className="mt-1.5 max-w-sm text-[12.5px] leading-6 text-ink-muted">
                    Try adjusting the filters or clearing the search. We can also source items that are not listed in
                    the online catalogue.
                  </p>
                  <div className="mt-5 flex gap-2">
                    <Link href="/products" className="inline-flex h-9 items-center border border-line px-4 text-[11.5px] font-semibold text-navy-900 hover:bg-slate-50">
                      Reset all filters
                    </Link>
                    <Link href="/quote" className="inline-flex h-9 items-center bg-safety px-4 text-[11.5px] font-semibold text-white hover:bg-safety-dark">
                      Request sourcing
                    </Link>
                  </div>
                </div>
              )}

              {totalPages > 1 ? (
                <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-line pt-5 sm:flex-row">
                  <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-faint">
                    Page {page} of {totalPages} · {total} products
                  </p>
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/products${buildQuery({ ...baseParams, page: page > 2 ? String(page - 1) : undefined })}`}
                      aria-disabled={page === 1}
                      className={cn(
                        "inline-flex h-8 items-center gap-1 border border-line bg-white px-2.5 text-[11px] font-medium",
                        page === 1 ? "pointer-events-none opacity-40" : "text-navy-900 hover:bg-slate-50",
                      )}
                    >
                      <ArrowLeft className="h-3 w-3" /> Prev
                    </Link>
                    {Array.from({ length: totalPages }, (_, index) => index + 1)
                      .filter((number) => number === 1 || number === totalPages || Math.abs(number - page) <= 1)
                      .map((number, index, list) => (
                        <span key={number} className="flex items-center">
                          {index > 0 && number - list[index - 1] > 1 ? <span className="px-1.5 font-mono text-[10px] text-ink-faint">…</span> : null}
                          <Link
                            href={`/products${buildQuery({ ...baseParams, page: number > 1 ? String(number) : undefined })}`}
                            className={cn(
                              "inline-flex h-8 min-w-8 items-center justify-center border px-2 text-[11px] font-medium",
                              number === page ? "border-navy-900 bg-navy-900 text-white" : "border-line bg-white text-ink-muted hover:text-navy-900",
                            )}
                          >
                            {number}
                          </Link>
                        </span>
                      ))}
                    <Link
                      href={`/products${buildQuery({ ...baseParams, page: String(page + 1) })}`}
                      aria-disabled={page === totalPages}
                      className={cn(
                        "inline-flex h-8 items-center gap-1 border border-line bg-white px-2.5 text-[11px] font-medium",
                        page === totalPages ? "pointer-events-none opacity-40" : "text-navy-900 hover:bg-slate-50",
                      )}
                    >
                      Next <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
