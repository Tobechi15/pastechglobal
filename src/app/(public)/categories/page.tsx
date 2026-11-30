import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ChevronRight, FileText, Layers, ShieldCheck, Truck } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Product Categories",
  description:
    "Browse PASTECH Global Technical supply divisions: fasteners and hardware, lubricants, chemicals and coatings, marine equipment, safety PPE and industrial tools.",
};

const SUB_CATEGORIES: Record<string, string[]> = {
  "marine-offshore-maintenance": ["Bilge & tank cleaners", "Biological treatments", "Rust converters", "Solvent emulsions"],
  "industrial-automotive-lubricants": ["Extreme-pressure greases", "Hydraulic oils", "Turbine & cylinder oils", "Compressor fluids"],
  "protective-coatings-chemicals": ["Hull anti-fouling", "Heavy-duty epoxies", "Barrier primers", "Thinners & blast media"],
  "rigging-deck-hardware": ["Forged bow shackles", "Wire rope slings", "Turnbuckles & blocks", "Mooring hardware"],
  "structural-steel-pipes": ["Seamless A106 pipe", "Weld-neck flanges", "Butt-weld fittings", "Valves & gaskets"],
  "ppe-marine-safety": ["PPE kits", "Eye & hearing", "Impact gloves", "Immersion & fall arrest"],
};

const STANDARDS: Record<string, string> = {
  "marine-offshore-maintenance": "Marine grade",
  "industrial-automotive-lubricants": "Branded stock",
  "protective-coatings-chemicals": "Industrial grade",
  "rigging-deck-hardware": "Load-rated hardware",
  "structural-steel-pipes": "Mill certified",
  "ppe-marine-safety": "HSE compliant",
};

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    where: { isPublished: true },
    orderBy: { sortOrder: "asc" },
    include: {
      _count: { select: { products: { where: { status: "PUBLISHED" } } } },
      products: {
        where: { status: "PUBLISHED" },
        orderBy: { sortOrder: "asc" },
        take: 3,
        include: { images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 } },
      },
    },
  });

  const totalSkus = categories.reduce((sum, category) => sum + category._count.products, 0);

  return (
    <>
      <section className="border-b border-line bg-navy-900 text-white">
        <div className="container-page py-10 lg:py-14">
          <nav className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/40" aria-label="Breadcrumb">
            <Link href="/" className="transition-colors hover:text-white">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-white/70">Product categories</span>
          </nav>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">
            <div>
              <p className="label-caps text-safety">Industrial · Marine · Oil &amp; Gas Supply</p>
              <h1 className="mt-3 max-w-2xl font-display text-[32px] font-bold leading-tight tracking-[-0.02em] sm:text-[42px]">
                What your project needs, from one trusted supplier
              </h1>
              <p className="mt-4 max-w-xl text-[13px] leading-6 text-white/55">
                Browse our current divisions — from fasteners, lubricants and chemicals to marine equipment and safety
                PPE. Every item is sourced for genuine specification and dependable site use.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-px border border-white/10 bg-white/10">
              {[
                [String(categories.length), "Divisions"],
                [`${totalSkus}`, "Products listed"],
                ["100%", "Genuine materials"],
              ].map(([value, label]) => (
                <div key={label} className="bg-navy-900 px-4 py-4">
                  <p className="font-display text-xl font-bold">{value}</p>
                  <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/40">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-canvas py-10 lg:py-14">
        <div className="container-page">
          <div className="flex flex-col gap-3 border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-faint">Filter matrix:</span>
              <span className="border border-navy-900 bg-navy-900 px-2.5 py-1 text-[10.5px] font-medium text-white">All divisions</span>
              <Link href="/products" className="border border-line px-2.5 py-1 text-[10.5px] text-ink-muted transition-colors hover:border-navy-900 hover:text-navy-900">
                All products
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-4 font-mono text-[9px] uppercase tracking-[0.08em] text-ink-faint">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Genuine materials</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Technical support</span>
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            {categories.map((category, index) => (
              <article key={category.id} className="group border border-line bg-white">
                <div className="grid sm:grid-cols-[220px_1fr]">
                  <Link href={`/products?category=${category.slug}`} className="relative min-h-[180px] overflow-hidden bg-navy-900 sm:min-h-full">
                    {category.imageUrl ? (
                      <Image
                        src={category.imageUrl}
                        alt={category.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 220px"
                        className="object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : null}
                    <span className="absolute left-3 top-3 bg-white/95 px-2 py-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-navy-900">
                      Division {String(index + 1).padStart(2, "0")}
                    </span>
                  </Link>
                  <div className="flex flex-col p-5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-faint">
                      <span>{STANDARDS[category.slug] ?? "Genuine supply"}</span>
                      <span className="text-navy-900">{category._count.products} SKUs</span>
                    </div>
                    <h2 className="mt-1.5 font-display text-[18px] font-semibold leading-snug text-navy-900">
                      <Link href={`/products?category=${category.slug}`} className="transition-colors hover:text-safety">{category.name}</Link>
                    </h2>
                    <p className="mt-1.5 line-clamp-3 text-[11.5px] leading-5 text-ink-muted">{category.description}</p>

                    <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1">
                      {(SUB_CATEGORIES[category.slug] ?? []).map((sub) => (
                        <span key={sub} className="truncate text-[10px] text-ink-faint">· {sub}</span>
                      ))}
                    </div>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                      <Link href={`/products?category=${category.slug}`} className="inline-flex items-center gap-1 text-[11px] font-semibold text-navy-900">
                        Explore category <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                      <Link href={`/quote?category=${category.slug}`} className="inline-flex items-center gap-1 text-[10.5px] font-medium text-safety">
                        <FileText className="h-3 w-3" /> Request pricing
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-white py-12">
        <div className="container-page grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="label-caps text-safety">Supply standards</p>
            <h2 className="mt-2 font-display text-[26px] font-bold tracking-tight text-navy-900 sm:text-[32px]">Genuine materials, checked before dispatch</h2>
            <p className="mt-3 max-w-xl text-[13px] leading-6 text-ink-muted">
              We understand that the wrong grade, size or specification can stop a site or vessel. Our team confirms
              product details against your requirement and supplies original, standards-compliant materials wherever
              documentation is available.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, title: "Genuine stock", note: "Trusted supply channels" },
                { icon: Truck, title: "Nationwide dispatch", note: "Port Harcourt and beyond" },
                { icon: Layers, title: "Technical guidance", note: "Right grade and quantity" },
              ].map((item) => (
                <div key={item.title} className="border border-line p-3">
                  <item.icon className="h-4 w-4 text-safety" />
                  <p className="mt-2 text-[11.5px] font-semibold text-navy-900">{item.title}</p>
                  <p className="text-[10px] text-ink-faint">{item.note}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="border border-line bg-canvas p-5">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-faint">Expedited sourcing desk</p>
            <h3 className="mt-1.5 font-display text-[20px] font-semibold text-navy-900">Can&apos;t find it in the catalogue?</h3>
            <p className="mt-2 text-[12px] leading-5 text-ink-muted">
              Send us the part number, size, grade or product description. We source and deliver hard-to-find technical
              items for projects across Nigeria.
            </p>
            <Link href="/quote" className="mt-4 inline-flex h-10 items-center gap-2 bg-safety px-4 text-[11.5px] font-semibold text-white hover:bg-safety-dark">
              Open a sourcing request <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
