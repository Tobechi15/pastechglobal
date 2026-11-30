import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ChevronRight, Clock3, FileCheck2, Headset, MessageCircle, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCompanySettings, whatsappHref } from "@/lib/site";
import { QuoteForm } from "@/components/public/quote-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Request a Quote",
  description:
    "Request pricing for industrial, marine and oilfield supplies from PASTECH Global Technical Nig. in Port Harcourt. Bulk orders and nationwide delivery quoted per requirement.",
};

type SearchParams = Promise<{ product?: string; category?: string }>;

export default async function QuotePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [products, settings] = await Promise.all([
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ featured: "desc" }, { name: "asc" }],
      select: { id: true, name: true, slug: true },
    }),
    getCompanySettings(),
  ]);

  const defaultProduct = params.product ? products.find((product) => product.slug === params.product) : undefined;
  const category = params.category
    ? await prisma.category.findUnique({ where: { slug: params.category }, select: { name: true } })
    : null;

  return (
    <>
      <section className="border-b border-line bg-navy-900 text-white">
        <div className="container-page py-10 lg:py-14">
          <nav className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/40" aria-label="Breadcrumb">
            <Link href="/" className="transition-colors hover:text-white">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-white/70">Request a quote</span>
          </nav>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">
            <div>
              <p className="label-caps text-safety">Bulk orders &amp; technical procurement</p>
              <h1 className="mt-3 max-w-2xl font-display text-[32px] font-bold leading-tight tracking-[-0.02em] sm:text-[42px]">
                Request a quotation
              </h1>
              <p className="mt-4 max-w-xl text-[13px] leading-6 text-white/55">
                Tell us the product, quantity and delivery location. We confirm stock, price and the next dispatch
                window for your site or vessel.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 font-mono text-[9px] uppercase tracking-[0.1em] text-white/55">
              <span className="inline-flex items-center gap-1.5 border border-white/20 px-2.5 py-1.5"><Clock3 className="h-3 w-3 text-safety" /> Same-day response</span>
              <span className="inline-flex items-center gap-1.5 border border-white/20 px-2.5 py-1.5"><ShieldCheck className="h-3 w-3 text-emerald-400" /> No obligation</span>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-canvas py-10 lg:py-14">
        <div className="container-page grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="border border-line bg-white p-5 sm:p-7">
            <div className="flex flex-col gap-2 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-faint">Quotation desk · Port Harcourt</p>
                <h2 className="mt-1 font-display text-[21px] font-semibold text-navy-900">
                  {defaultProduct ? `Quotation for ${defaultProduct.name}` : category ? `${category.name} quotation` : "Material quotation request"}
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 border border-line bg-canvas px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Desk online
              </span>
            </div>

            <div className="mt-5">
              <QuoteForm products={products} defaultProductId={defaultProduct?.id} sourcePage={defaultProduct ? `Quote page — ${defaultProduct.name}` : "Request a quote"} />
            </div>
          </div>

          <aside className="space-y-4">
            <div className="border border-line bg-white p-5">
              <p className="label-caps text-safety">What happens next</p>
              <ol className="mt-4 space-y-4">
                {[
                  { title: "Request logged", note: "You receive a reference immediately and our supply desk is notified." },
                  { title: "Technical review", note: "We confirm specification, grade, packaging and stock against your requirement." },
                  { title: "Quotation", note: "We reply with price, availability, lead time and delivery cost." },
                  { title: "Dispatch", note: "Pickup from Port Harcourt or delivery to your site, with available documentation." },
                ].map((step, index) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-line font-mono text-[9px] font-semibold text-navy-900">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="text-[12px] font-semibold text-navy-900">{step.title}</p>
                      <p className="mt-0.5 text-[11px] leading-5 text-ink-muted">{step.note}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="border border-line bg-navy-900 p-5 text-white">
              <Headset className="h-5 w-5 text-safety" />
              <h3 className="mt-3 font-display text-[15px] font-semibold">Prefer to order on WhatsApp?</h3>
              <p className="mt-1.5 text-[11.5px] leading-5 text-white/55">Send your product list, quantity and delivery location for the fastest response.</p>
              <a
                href={whatsappHref("Hello PASTECH Global Technical, I would like a quotation for the following items:")}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex h-9 items-center gap-2 bg-emerald-600 px-3 text-[11px] font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-3.5 w-3.5" /> Open WhatsApp
              </a>
              <div className="mt-3 space-y-1 font-mono text-[10.5px] text-white/80">
                <a href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`} className="block hover:text-white">{settings.phone}</a>
                <a href={`mailto:${settings.email}`} className="block break-all hover:text-white">{settings.email}</a>
              </div>
              <Link href="/contact" className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-safety">
                All contact details <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="border border-line bg-white p-4">
              <div className="flex items-center gap-2 text-[11px] font-medium text-navy-900">
                <FileCheck2 className="h-4 w-4 text-emerald-600" /> Documentation included
              </div>
              <ul className="mt-2.5 space-y-1.5 text-[10.5px] text-ink-muted">
                {["Manufacturer documentation where available", "Technical data sheet", "Safety data sheet", "Correct packaging for dispatch"].map((item) => (
                  <li key={item} className="flex items-center gap-1.5"><CheckCircle2 className="h-3 w-3 text-emerald-600" /> {item}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
