import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Anchor,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Download,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AVAILABILITY_LABELS, productOrderHref } from "@/lib/site";
import { ProductGallery } from "@/components/public/product-gallery";
import { QuoteForm } from "@/components/public/quote-form";
import { ProductCard } from "@/components/public/product-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 } },
  });
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.summary ?? `Request a quotation for ${product.name} from PASTECH Global Technical Nig.`,
    openGraph: {
      title: product.name,
      description: product.summary ?? undefined,
      images: product.images[0]?.url ? [{ url: product.images[0].url }] : undefined,
    },
  };
}

const APPLICATIONS: Record<string, { icon: typeof Anchor; title: string; description: string }[]> = {
  "industrial-automotive-lubricants": [
    { icon: Anchor, title: "Marine deck machinery", description: "Rudder stocks, hatch cover hinges, davits and open-deck winches exposed to saltwater spray." },
    { icon: Truck, title: "Heavy mobile equipment", description: "Bucket pins, kingpins, wheel bearings and chassis points in port tractors and quarry haulers." },
    { icon: Package, title: "Plant & production lines", description: "Conveyor drives, pump bearings and gearboxes under continuous load and washdown." },
  ],
  "marine-offshore-maintenance": [
    { icon: Anchor, title: "Engine room & bilges", description: "Bilge wells, sludge tanks and oily-water separator systems under planned maintenance." },
    { icon: ShieldCheck, title: "Deck & accommodation", description: "Routine deck washing, sanitary systems and enclosed-space cleaning with low-odour chemistry." },
    { icon: ClipboardCheck, title: "Planned drydock works", description: "Tank cleaning and surface preparation ahead of coating application or survey." },
  ],
  "protective-coatings-chemicals": [
    { icon: Anchor, title: "Hull & splash zones", description: "Anti-fouling and barrier systems for workboats, barges and supply vessels." },
    { icon: ShieldCheck, title: "Ballast & process tanks", description: "High-build epoxy systems for immersion service and chloride exposure." },
    { icon: Package, title: "Structural steel", description: "Primers and topcoats for decks, frames and fabricated modules." },
  ],
  "rigging-deck-hardware": [
    { icon: Anchor, title: "Mooring & towing", description: "Bow and anchor shackles for commercial mooring, towing and offshore transfer." },
    { icon: ClipboardCheck, title: "Lifting operations", description: "Certified hardware for multi-leg slings, spreader beams and crane rigging." },
    { icon: Package, title: "Deck fittings", description: "Load-rated connections where traceability and proof testing are mandatory." },
  ],
  "structural-steel-pipes": [
    { icon: Anchor, title: "Marine piping systems", description: "Ballast, bilge, steam and utility lines on vessels and offshore units." },
    { icon: Package, title: "Process plants", description: "High-pressure process and utility pipework with mill certification." },
    { icon: Truck, title: "Fabrication projects", description: "Cut-to-length and bevelled pipe delivered against project schedules." },
  ],
  "ppe-marine-safety": [
    { icon: Anchor, title: "Deck crews", description: "Certified head, hand, eye and hearing protection for daily deck operations." },
    { icon: ShieldCheck, title: "Enclosed spaces", description: "PPE for tank entry, inspection and maintenance under permit-to-work." },
    { icon: Truck, title: "Visitor & contractor issue", description: "Labelled kits simplify induction, issue tracking and audit." },
  ],
};

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await prisma.product.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      category: true,
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
      specifications: { orderBy: { sortOrder: "asc" } },
      variations: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
    },
  });

  if (!product) notFound();

  const related = await prisma.product.findMany({
    where: { status: "PUBLISHED", categoryId: product.categoryId, id: { not: product.id } },
    take: 3,
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
    include: {
      category: { select: { name: true, slug: true } },
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
    },
  });

  const applications = APPLICATIONS[product.category.slug] ?? APPLICATIONS["industrial-automotive-lubricants"];
  const inStock = product.availability === "IN_STOCK";
  const descriptionParagraphs = (product.description ?? product.summary ?? "").split(/\n{2,}/).filter(Boolean);

  return (
    <>
      <div className="border-b border-line bg-white">
        <div className="container-page flex h-11 items-center gap-1.5 overflow-x-auto font-mono text-[9.5px] uppercase tracking-[0.08em] text-ink-faint">
          <Link href="/" className="whitespace-nowrap transition-colors hover:text-navy-900">Home</Link>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <Link href="/products" className="whitespace-nowrap transition-colors hover:text-navy-900">Catalogue</Link>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <Link href={`/products?category=${product.category.slug}`} className="whitespace-nowrap transition-colors hover:text-navy-900">
            {product.category.name}
          </Link>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <span className="truncate text-navy-900">{product.name}</span>
        </div>
      </div>

      <section className="bg-white py-8 lg:py-12">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1fr] xl:gap-16">
          <div className="lg:sticky lg:top-6 lg:self-start">
            <ProductGallery images={product.images.map((image) => ({ url: image.url, alt: image.alt }))} name={product.name} />
            <div className="mt-4 grid grid-cols-3 divide-x divide-line border border-line">
              {[
                { icon: ShieldCheck, top: "Batch traceable", bottom: "COA on dispatch" },
                { icon: Truck, top: "Nationwide", bottom: "delivery available" },
                { icon: ClipboardCheck, top: "TDS / SDS", bottom: "Included" },
              ].map((item) => (
                <div key={item.top} className="flex flex-col items-center px-2 py-3 text-center">
                  <item.icon className="h-4 w-4 text-navy-900/60" />
                  <span className="mt-1.5 text-[10.5px] font-semibold text-navy-900">{item.top}</span>
                  <span className="mt-0.5 font-mono text-[8px] uppercase tracking-wide text-ink-faint">{item.bottom}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-safety">{product.category.name}</span>
              <span className="h-3 w-px bg-line" />
              <span className={cn("inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em]", inStock ? "text-emerald-700" : "text-amber-700")}>
                <span className={cn("h-1.5 w-1.5 rounded-full", inStock ? "bg-emerald-500" : "bg-amber-500")} />
                {AVAILABILITY_LABELS[product.availability]}
              </span>
            </div>

            <h1 className="mt-3 font-display text-[32px] font-bold leading-[1.1] tracking-[-0.02em] text-navy-900 sm:text-[40px]">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-y border-line py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
              <span>SKU: <span className="text-navy-900">{product.sku}</span></span>
              {product.brand ? <span>Brand: <span className="text-navy-900">{product.brand}</span></span> : null}
              {product.origin ? <span>Origin: <span className="text-navy-900">{product.origin}</span></span> : null}
            </div>

            <p className="mt-4 text-[14px] leading-7 text-ink-muted">{product.summary}</p>

            <div className="mt-6 grid grid-cols-2 gap-px border border-line bg-line">
              {[
                ["Standard packaging", product.packaging || "Quoted per order"],
                ["Minimum order", product.moq || "1 unit"],
                ["Hazard classification", product.hazmatClass || "Non-hazardous"],
                ["Shelf / lead time", product.variations[0]?.leadTime || "In stock"],
                ...product.specifications.slice(0, 2).map((spec) => [spec.label, spec.value] as [string, string]),
              ].map(([label, value]) => (
                <div key={label} className="bg-white px-3 py-3">
                  <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-faint">{label}</p>
                  <p className="mt-1 text-[12px] font-medium leading-4 text-navy-900">{value}</p>
                </div>
              ))}
            </div>

            {product.variations.length > 0 ? (
              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-navy-900">Available packaging &amp; variations</h2>
                  <span className="font-mono text-[9px] text-ink-faint">{product.variations.length} options</span>
                </div>
                <div className="mt-2.5 divide-y divide-line border border-line">
                  {product.variations.map((variation) => (
                    <div key={variation.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <CheckCircle2 className={cn("h-3.5 w-3.5", variation.availability === "IN_STOCK" ? "text-emerald-600" : "text-amber-500")} />
                        <span className="text-[12px] font-medium text-navy-900">{variation.size}</span>
                        {variation.packagingType ? <span className="text-[10.5px] text-ink-faint">· {variation.packagingType}</span> : null}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[9px] uppercase tracking-wide text-ink-muted">
                          {AVAILABILITY_LABELS[variation.availability]?.split(" /")[0]}
                        </span>
                        <span className="text-[10px] text-ink-faint">{variation.leadTime}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-7 flex flex-wrap gap-2">
              <Link href="#quote" className="inline-flex h-11 min-w-[165px] flex-1 items-center justify-center gap-2 bg-safety px-4 text-[12px] font-semibold text-white transition-colors hover:bg-safety-dark">
                Request a quote <ChevronRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href={productOrderHref(product.name, product.sku)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 min-w-[165px] flex-1 items-center justify-center gap-2 bg-emerald-600 px-4 text-[12px] font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" /> Order on WhatsApp
              </a>
              {product.datasheetUrl ? (
                <a
                  href={product.datasheetUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 border border-line px-4 text-[12px] font-semibold text-navy-900 transition-colors hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" /> TDS / SDS
                </a>
              ) : null}
            </div>
            <p className="mt-2.5 flex items-center gap-1.5 text-[10px] text-ink-faint">
              <MapPin className="h-3 w-3" /> Delivered from Port Harcourt. Nationwide dispatch and pickup quoted per order.
            </p>
          </div>
        </div>
      </section>

      {/* Technical dossier */}
      <section className="border-y border-line bg-canvas py-10 lg:py-14">
        <div className="container-page">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="label-caps text-safety">01 / Technical dossier</p>
              <h2 className="mt-1.5 font-display text-[26px] font-bold tracking-tight text-navy-900 sm:text-[32px]">
                Engineering specifications &amp; compliance
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 border border-line bg-white px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Specification checked
            </span>
          </div>

          <Tabs defaultValue="specifications" className="mt-6">
            <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-none border border-line bg-white p-1 sm:w-auto">
              <TabsTrigger value="specifications" className="rounded-none px-4 py-2 text-[11.5px]">Technical specs</TabsTrigger>
              <TabsTrigger value="composition" className="rounded-none px-4 py-2 text-[11.5px]">Composition &amp; storage</TabsTrigger>
              <TabsTrigger value="applications" className="rounded-none px-4 py-2 text-[11.5px]">Applications</TabsTrigger>
            </TabsList>

            <TabsContent value="specifications" className="mt-0">
              <div className="grid gap-6 lg:grid-cols-[1.6fr_0.9fr]">
                <div className="border border-line bg-white">
                  <div className="flex items-center justify-between border-b border-line px-4 py-3">
                    <h3 className="font-display text-[14px] font-semibold text-navy-900">Typical physical &amp; chemical properties</h3>
                    <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-faint">Values are typical</span>
                  </div>
                  <table className="w-full text-left text-[12px]">
                    <thead>
                      <tr className="border-b border-line bg-[#F8FAFC]">
                        <th className="px-4 py-2.5 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Property / parameter</th>
                        <th className="px-4 py-2.5 text-right font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Typical value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {product.specifications.length > 0 ? (
                        product.specifications.map((spec, index) => (
                          <tr key={spec.id} className={index % 2 ? "bg-[#FBFCFE]" : "bg-white"}>
                            <td className="border-b border-line/70 px-4 py-3 text-ink-muted">{spec.label}</td>
                            <td className="border-b border-line/70 px-4 py-3 text-right font-mono text-[11px] font-medium text-navy-900">
                              {spec.value}{spec.unit ? ` ${spec.unit}` : ""}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr><td colSpan={2} className="px-4 py-8 text-center text-[12px] text-ink-faint">Specification sheet available on request.</td></tr>
                      )}
                    </tbody>
                  </table>
                  <div className="border-t border-line px-4 py-2.5 text-[10px] text-ink-faint">
                    Full TDS and batch-specific COA supplied with every quotation.
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="border border-line bg-white p-4">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      <h3 className="font-display text-[13px] font-semibold text-navy-900">Compliance &amp; documentation</h3>
                    </div>
                    <ul className="mt-3 space-y-2 text-[11.5px] text-ink-muted">
                      {["Batch certificate of analysis (COA)", "Technical data sheet (TDS)", "Safety data sheet (SDS)", "UN-certified packaging"].map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" /> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="border border-line bg-navy-900 p-4 text-white">
                    <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/40">Technical desk</p>
                    <p className="mt-1.5 text-[13px] font-semibold">Need an OEM cross-reference?</p>
                    <p className="mt-1 text-[11px] leading-5 text-white/55">Send the equipment make, model and current lubricant. We confirm the equivalent and issue documentation.</p>
                    <Link href="/contact" className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-safety">
                      Contact engineering <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="composition" className="mt-0">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="border border-line bg-white p-5">
                  <h3 className="font-display text-[14px] font-semibold text-navy-900">Material composition</h3>
                  <div className="mt-3 space-y-3 text-[12.5px] leading-6 text-ink-muted">
                    {descriptionParagraphs.length > 0 ? descriptionParagraphs.map((paragraph) => <p key={paragraph.slice(0, 40)}>{paragraph}</p>) : <p>Full composition and technical detail available on request.</p>}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {[product.brand, product.origin, product.hazmatClass].filter(Boolean).map((tag) => (
                      <span key={String(tag)} className="border border-line px-2 py-0.5 font-mono text-[9px] uppercase tracking-wide text-ink-muted">{tag}</span>
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="border border-line bg-white p-5">
                    <h3 className="font-display text-[14px] font-semibold text-navy-900">Packaging &amp; storage</h3>
                    <ul className="mt-3 space-y-2.5 text-[12px] text-ink-muted">
                      <li className="flex gap-2"><Package className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-faint" /> Standard packaging: {product.packaging || "Quoted per order"}</li>
                      <li className="flex gap-2"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-faint" /> Store upright, dry and ventilated, away from ignition sources.</li>
                      <li className="flex gap-2"><ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-faint" /> Factory-sealed containers prevent moisture and particulate ingress.</li>
                      <li className="flex gap-2"><Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-faint" /> Origin: {product.origin || "Multi-source, quoted per batch"}.</li>
                    </ul>
                  </div>
                  <div className="border border-line bg-white p-5">
                    <h3 className="font-display text-[14px] font-semibold text-navy-900">Ordering &amp; delivery</h3>
                    <p className="mt-2 text-[12px] leading-6 text-ink-muted">
                      Minimum order: {product.moq || "1 unit"}. Quotations include packaging, lead time and delivery terms to your named port.
                    </p>
                    <Link href="#quote" className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-safety">
                      Request pricing <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="applications" className="mt-0">
              <div className="grid gap-4 md:grid-cols-3">
                {applications.map((application) => (
                  <div key={application.title} className="border border-line bg-white p-5">
                    <application.icon className="h-5 w-5 text-safety" />
                    <h3 className="mt-3 font-display text-[14px] font-semibold text-navy-900">{application.title}</h3>
                    <p className="mt-1.5 text-[12px] leading-5 text-ink-muted">{application.description}</p>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Quote */}
      <section id="quote" className="scroll-mt-6 bg-white py-10 lg:py-14">
        <div className="container-page grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="label-caps text-safety">Direct B2B desk</p>
            <h2 className="mt-2 font-display text-[28px] font-bold leading-tight tracking-tight text-navy-900 sm:text-[34px]">
              Request a quotation for {product.name}
            </h2>
            <p className="mt-3 max-w-md text-[13px] leading-6 text-ink-muted">
              Send your quantity, delivery location and any specification details. Our desk replies with price,
              availability and the next dispatch window.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                { icon: Truck, title: "Nationwide dispatch", note: "Port Harcourt pickup or delivery to your site" },
                { icon: ShieldCheck, title: "Genuine materials", note: "Correct specification, grade and quantity confirmed" },
                { icon: ClipboardCheck, title: "No fixed online prices", note: "Every quote reflects volume and delivery" },
              ].map((item) => (
                <li key={item.title} className="flex gap-3 border-t border-line pt-3">
                  <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-safety" />
                  <div>
                    <p className="text-[12.5px] font-semibold text-navy-900">{item.title}</p>
                    <p className="text-[11px] text-ink-faint">{item.note}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-center gap-3 border border-line bg-canvas p-3">
              <Image src="/images/reference/02.jpg" alt="PASTECH Global Technical supply desk" width={48} height={48} className="h-12 w-12 object-cover" />
              <div>
                <p className="text-[11px] font-semibold text-navy-900">Supply desk · Port Harcourt</p>
                <p className="font-mono text-[9px] uppercase tracking-wide text-ink-faint">Call or WhatsApp for a faster reply</p>
              </div>
            </div>
            <a
              href={productOrderHref(product.name, product.sku)}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-emerald-700 hover:text-emerald-800"
            >
              <MessageCircle className="h-3.5 w-3.5" /> Order this product on WhatsApp
            </a>
          </div>

          <div className="border border-line bg-canvas p-5 sm:p-7">
            <QuoteForm
              products={[{ id: product.id, name: product.name }]}
              defaultProductId={product.id}
              sourcePage={`Product detail — ${product.name}`}
            />
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="border-t border-line bg-canvas py-12">
          <div className="container-page">
            <div className="flex items-end justify-between">
              <div>
                <p className="label-caps text-safety">Same division</p>
                <h2 className="mt-1.5 font-display text-[24px] font-bold tracking-tight text-navy-900">Related inventory</h2>
              </div>
              <Link href={`/products?category=${product.category.slug}`} className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-navy-900">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
