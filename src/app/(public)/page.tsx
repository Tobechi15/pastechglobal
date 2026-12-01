import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  Factory,
  FileCheck2,
  Fuel,
  MessageCircle,
  Mountain,
  Phone,
  Ship,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ADVANTAGES, INDUSTRIES, whatsappHref } from "@/lib/site";
import { ProductCard } from "@/components/public/product-card";

export const dynamic = "force-dynamic";

const INDUSTRY_ICONS = { oil: Fuel, ship: Ship, factory: Factory, mountain: Mountain, truck: Truck } as const;

const STATS = [
  { value: "7+", label: "Product lines", note: "One trusted supplier" },
  { value: "100%", label: "Genuine materials", note: "Standards-compliant stock" },
  { value: "Nationwide", label: "Delivery", note: "Dispatch across Nigeria" },
  { value: "PHC", label: "Port Harcourt based", note: "Local supply desk" },
];

export default async function HomePage() {
  const [categories, featured, productCount] = await Promise.all([
    prisma.category.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: { where: { status: "PUBLISHED" } } } } },
    }),
    prisma.product.findMany({
      where: { status: "PUBLISHED", featured: true },
      orderBy: { sortOrder: "asc" },
      take: 4,
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
      },
    }),
    prisma.product.count({ where: { status: "PUBLISHED" } }),
  ]);

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-navy-900 text-white">
        <Image
          src="/images/reference/20.jpg"
          alt="Cargo vessel receiving a dockside supply delivery at dusk"
          fill
          priority
          sizes="100vw"
          className="absolute inset-0 -z-10 object-cover object-center opacity-70"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950 via-navy-950/92 to-navy-900/35" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-navy-950/80 to-transparent" />

        <div className="container-page relative pb-14 pt-16 sm:pt-20 lg:pb-20 lg:pt-24">
          <div className="grid items-end gap-12 lg:grid-cols-[1.5fr_0.8fr]">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 border border-white/20 bg-white/5 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/75 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-safety" />
                Industrial · Marine · Oil &amp; Gas Supply tobe
              </div>
              <h1 className="mt-6 font-display text-[38px] font-bold leading-[1.06] tracking-[-0.02em] sm:text-[50px] lg:text-[56px]">
                Reliable supplies. Uncompromising safety. Technical excellence.
              </h1>
              <p className="mt-5 max-w-xl text-[14px] leading-7 text-white/65 sm:text-[15px]">
                From high-tensile bolts and nuts to marine equipment, PASTECH Global Technical delivers genuine,
                certified materials to sites, vessels and workshops across Port Harcourt and Nigeria — on time, every time.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/products"
                  className="group inline-flex h-11 items-center gap-2 bg-safety px-5 text-[12.5px] font-semibold text-white transition-colors hover:bg-safety-dark"
                >
                  Browse product catalogue
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <a
                  href={whatsappHref("Hello PASTECH Global Technical, I would like to place an order.")}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 items-center gap-2 bg-emerald-600 px-5 text-[12.5px] font-semibold text-white transition-colors hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Order on WhatsApp
                </a>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[10.5px] text-white/50">
                <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> 100% genuine materials</span>
                <span className="inline-flex items-center gap-1.5"><FileCheck2 className="h-3.5 w-3.5 text-emerald-400" /> Fast nationwide delivery</span>
                <a href="tel:+2349035035769" className="inline-flex items-center gap-1.5 transition-colors hover:text-white">
                  <Phone className="h-3.5 w-3.5 text-safety" /> Port Harcourt supply desk
                </a>
              </div>
            </div>

            <div className="hidden lg:block">
              <div className="ml-auto w-full max-w-[300px] border border-white/15 bg-navy-950/70 p-5 backdrop-blur">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/45">Supply desk status</span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Active
                  </span>
                </div>
                <dl className="mt-4 space-y-3.5">
                  <div className="flex items-end justify-between gap-3">
                    <dt className="text-[11.5px] text-white/55">Quotation desk</dt>
                    <dd className="font-mono text-[11px] text-white">Same day</dd>
                  </div>
                  <div className="flex items-end justify-between gap-3">
                    <dt className="text-[11.5px] text-white/55">Stocked SKUs</dt>
                    <dd className="font-mono text-[11px] text-white">{productCount} live</dd>
                  </div>
                  <div className="flex items-end justify-between gap-3">
                    <dt className="text-[11.5px] text-white/55">Delivery</dt>
                    <dd className="font-mono text-[11px] text-white">Nationwide</dd>
                  </div>
                </dl>
                <div className="mt-5 border border-white/10 bg-white/[0.04] px-3 py-2.5">
                  <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/40">Store</p>
                  <p className="mt-1 text-[11.5px] leading-5 text-white/80">Block H, Shop No. 6, Building Material Line, Mile 3, Port Harcourt</p>
                  <p className="mt-1.5 font-mono text-[9px] text-safety">PICKUP &amp; NATIONWIDE DISPATCH</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative border-t border-white/10">
          <div className="container-page grid grid-cols-2 divide-x divide-white/10 max-w-none px-0 lg:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="px-5 py-5 lg:px-8">
                <p className="font-display text-xl font-bold text-white sm:text-2xl">{stat.value}</p>
                <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/50">{stat.label}</p>
                <p className="mt-0.5 text-[10.5px] text-white/30">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Category divisions */}
      <section className="border-b border-line bg-white py-16 lg:py-20">
        <div className="container-page">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="label-caps text-safety">What we supply</p>
              <h2 className="mt-2 font-display text-[30px] font-bold leading-tight tracking-[-0.015em] text-navy-900 sm:text-[36px]">
                Everything your project needs, from one trusted supplier
              </h2>
              <p className="mt-3 max-w-xl text-[13.5px] leading-6 text-ink-muted">
                We serve oil &amp; gas, marine, construction, manufacturing and facility maintenance clients with
                genuine stock and dependable local supply.
              </p>
            </div>
            <Link href="/categories" className="inline-flex items-center gap-1.5 border-b border-navy-900 pb-1 text-[12px] font-semibold text-navy-900">
              All divisions <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="group relative flex min-h-[260px] flex-col justify-end overflow-hidden bg-navy-900 p-5 text-white"
              >
                {category.imageUrl ? (
                  <Image
                    src={category.imageUrl}
                    alt={category.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover opacity-65 transition-all duration-500 group-hover:scale-105 group-hover:opacity-80"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/55 to-navy-950/10" />
                <div className="relative">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-safety">
                    Division {String(index + 1).padStart(2, "0")} · {category._count.products} SKUs
                  </span>
                  <h3 className="mt-2 max-w-[85%] font-display text-[19px] font-semibold leading-snug">{category.name}</h3>
                  <p className="mt-2 line-clamp-2 text-[11.5px] leading-5 text-white/55">{category.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/80">
                    View division <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section className="bg-canvas py-16 lg:py-20">
        <div className="container-page">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="label-caps text-safety">Popular stock</p>
              <h2 className="mt-2 font-display text-[30px] font-bold tracking-[-0.015em] text-navy-900 sm:text-[36px]">
                Products teams order most
              </h2>
              <p className="mt-2 text-[13px] text-ink-muted">Genuine materials with clear specifications. Prices are quoted against your quantity and delivery location.</p>
            </div>
            <Link href="/products" className="inline-flex h-9 items-center gap-1.5 border border-navy-800 px-4 text-[11.5px] font-semibold text-navy-900 transition-colors hover:bg-navy-800 hover:text-white">
              Browse all {productCount} products <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 2} />
            ))}
          </div>
        </div>
      </section>

      {/* Why partner */}
      <section className="border-y border-line bg-white py-16 lg:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="label-caps text-safety">Why PASTECH</p>
            <h2 className="mt-2 font-display text-[30px] font-bold leading-tight tracking-[-0.015em] text-navy-900 sm:text-[36px]">
              Built on reliability, safety and technical know-how
            </h2>
            <p className="mt-4 max-w-md text-[13.5px] leading-6 text-ink-muted">
              We remove the uncertainty from technical procurement — from a single box of fasteners to a bulk order
              for an active site or vessel.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {["Genuine stock", "HSE focused", "Technical support", "Nationwide delivery"].map((tag) => (
                <span key={tag} className="border border-line px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-muted">
                  {tag}
                </span>
              ))}
            </div>
            <Link href="/about" className="mt-7 inline-flex items-center gap-1.5 border-b border-navy-900 pb-1 text-[12px] font-semibold text-navy-900">
              More about our approach <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {ADVANTAGES.map((item, index) => (
              <div key={item.title} className="border-t border-line pt-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-safety">{String(index + 1).padStart(2, "0")}</span>
                  <CheckCircle2 className="h-4 w-4 text-navy-900/20" />
                </div>
                <h3 className="mt-2 font-display text-[15px] font-semibold text-navy-900">{item.title}</h3>
                <p className="mt-1.5 text-[12px] leading-5 text-ink-muted">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Industries */}
      <section className="bg-navy-900 py-14 text-white lg:py-16">
        <div className="container-page">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="label-caps text-safety">Sector coverage</p>
              <h2 className="mt-2 font-display text-[26px] font-bold tracking-tight sm:text-[32px]">Industries served</h2>
            </div>
            <p className="max-w-md text-[12px] leading-5 text-white/45">
              Practical supply for teams that need the right item, in the right grade, without a long procurement
              trail.
            </p>
          </div>
          <div className="mt-8 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-5">
            {INDUSTRIES.map((industry) => {
              const Icon = INDUSTRY_ICONS[industry.icon as keyof typeof INDUSTRY_ICONS] ?? Boxes;
              return (
                <div key={industry.name} className="bg-navy-900 p-5 transition-colors hover:bg-navy-800">
                  <Icon className="h-5 w-5 text-safety" />
                  <h3 className="mt-3 font-display text-[13.5px] font-semibold leading-snug">{industry.name}</h3>
                  <p className="mt-1.5 text-[11px] leading-5 text-white/45">{industry.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quote CTA */}
      <section className="bg-safety">
        <div className="container-page flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/65">Can&apos;t find it?</p>
            <h2 className="mt-1.5 font-display text-[24px] font-bold leading-tight text-white sm:text-[28px]">
              Need bulk pricing or a hard-to-find technical item?
            </h2>
            <p className="mt-1.5 max-w-xl text-[12.5px] leading-5 text-white/75">
              We source and deliver hard-to-find items. Send the specification, quantity and delivery location for a
              prompt response.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link href="/quote" className="inline-flex h-10 items-center gap-2 bg-navy-900 px-5 text-[12px] font-semibold text-white transition-colors hover:bg-navy-950">
              Submit an RFQ <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <a
              href={whatsappHref("Hello PASTECH Global Technical, I need help sourcing a technical item. Here are the details:")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 border border-white/40 px-5 text-[12px] font-semibold text-white transition-colors hover:bg-white/10"
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp the desk
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
