import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Anchor,
  ArrowRight,
  BadgeCheck,
  ChevronRight,
  ClipboardCheck,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  Truck,
  Wrench,
} from "lucide-react";
import { getCompanySettings, whatsappHref } from "@/lib/site";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "PASTECH Global Technical Nig. supplies genuine industrial tools, fasteners, lubricants, chemicals, safety equipment and marine gear from Port Harcourt across Nigeria.",
};

const PROMISES = [
  {
    title: "Genuine & certified",
    description: "We supply original, standards-compliant materials you can trust on site, vessel or workshop.",
  },
  {
    title: "Safety first",
    description: "Every product recommendation considers HSE compliance and the conditions your team works in.",
  },
  {
    title: "Technical support",
    description: "We help you confirm the right specification, grade, size and quantity before you commit.",
  },
  {
    title: "Fast delivery",
    description: "Prompt delivery in Port Harcourt and dispatch to sites across Nigeria.",
  },
];

const SUPPLY_GROUPS = [
  {
    icon: Wrench,
    title: "Industrial & fasteners",
    description: "Bolts and nuts, hand tools, hardware, building materials, plumbing and general site consumables.",
  },
  {
    icon: Anchor,
    title: "Marine & oilfield",
    description: "Ropes, shackles, anchors, deck hardware, life-saving appliances, oil tools and marine equipment.",
  },
  {
    icon: ShieldCheck,
    title: "Maintenance & safety",
    description: "Lubricants, chemicals, protective coatings, safety PPE and electrical maintenance supplies.",
  },
];

const STANDARDS = [
  { icon: BadgeCheck, title: "Genuine materials", note: "Sourced through trusted manufacturers and suppliers." },
  { icon: ClipboardCheck, title: "Specification checked", note: "Grade, size and quantity confirmed before dispatch." },
  { icon: ShieldCheck, title: "HSE aware", note: "Recommendations made with workplace safety in mind." },
  { icon: PackageCheck, title: "Clear quotations", note: "Price, availability and delivery stated up front." },
];

export default async function AboutPage() {
  const [settings, productCount, lineCount] = await Promise.all([
    getCompanySettings(),
    prisma.product.count({ where: { status: "PUBLISHED" } }),
    prisma.category.count({ where: { isPublished: true } }),
  ]);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-navy-900 text-white">
        <Image src="/images/reference/03.jpg" alt="Industrial terminal and storage facility" fill priority sizes="100vw" className="absolute inset-0 -z-10 object-cover opacity-45" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950 via-navy-950/90 to-navy-900/40" />
        <div className="container-page py-12 lg:py-16">
          <nav className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/40" aria-label="Breadcrumb">
            <Link href="/" className="transition-colors hover:text-white">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-white/70">About us</span>
          </nav>
          <div className="mt-5 grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
            <div>
              <p className="label-caps text-safety">Industrial · Marine · Oil &amp; Gas Supply</p>
              <h1 className="mt-3 max-w-2xl font-display text-[32px] font-bold leading-tight tracking-[-0.02em] sm:text-[44px]">
                Genuine materials and technical supply, based in Port Harcourt
              </h1>
              <p className="mt-4 max-w-xl text-[13.5px] leading-6 text-white/60">
                {settings.about ??
                  "PASTECH Global Technical Nig. supplies industrial tools, fasteners, lubricants, chemicals, safety equipment and marine gear to teams across Port Harcourt and Nigeria."}
              </p>
              <div className="mt-6 flex flex-wrap gap-2 text-[10px] text-white/50">
                <span className="inline-flex items-center gap-1.5 border border-white/20 px-2.5 py-1.5 font-mono uppercase tracking-wide"><ShieldCheck className="h-3 w-3 text-emerald-400" /> 100% genuine materials</span>
                <span className="inline-flex items-center gap-1.5 border border-white/20 px-2.5 py-1.5 font-mono uppercase tracking-wide"><Truck className="h-3 w-3 text-emerald-400" /> Nationwide delivery</span>
                <span className="inline-flex items-center gap-1.5 border border-white/20 px-2.5 py-1.5 font-mono uppercase tracking-wide"><BadgeCheck className="h-3 w-3 text-emerald-400" /> Technical support</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-px border border-white/10 bg-white/10">
              {[
                { value: `${lineCount}`, label: "Supply divisions" },
                { value: `${productCount}`, label: "Products listed" },
                { value: "100%", label: "Genuine focus" },
                { value: "PHC", label: "Local base" },
              ].map((item) => (
                <div key={item.label} className="bg-navy-950/80 p-4 backdrop-blur">
                  <p className="font-display text-xl font-bold">{item.value}</p>
                  <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/40">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-14 lg:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image src="/images/reference/19.jpg" alt="Stocked drums and industrial supplies in a warehouse" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-4 -right-3 hidden w-56 border border-line bg-white p-4 shadow-card sm:block">
              <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-ink-faint">Port Harcourt supply desk</p>
              <p className="mt-1.5 text-[12px] font-semibold leading-5 text-navy-900">Technical stock for sites, vessels and workshops</p>
              <p className="mt-2 font-mono text-[9px] text-safety">PICKUP &amp; NATIONWIDE DISPATCH</p>
            </div>
          </div>
          <div>
            <p className="label-caps text-safety">Who we are</p>
            <h2 className="mt-2 font-display text-[28px] font-bold leading-tight tracking-tight text-navy-900 sm:text-[34px]">A practical supply partner for technical teams</h2>
            <p className="mt-3 text-[13px] leading-6 text-ink-muted">
              From high-tensile bolts to marine equipment, we deliver genuine, certified materials to sites, vessels
              and workshops across Port Harcourt and Nigeria. We serve oil &amp; gas, marine, construction,
              manufacturing and facility maintenance clients.
            </p>
            <div className="mt-6 space-y-0">
              {PROMISES.map((promise, index) => (
                <div key={promise.title} className="relative grid grid-cols-[56px_1fr] gap-3 border-l border-line pb-5 pl-4 last:pb-0">
                  <span className="absolute -left-[3.5px] top-1 h-[7px] w-[7px] rounded-full bg-safety" />
                  <span className="font-mono text-[10px] font-semibold text-safety">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="text-[13.5px] font-semibold text-navy-900">{promise.title}</h3>
                    <p className="mt-1 text-[11.5px] leading-5 text-ink-muted">{promise.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-canvas py-14">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="label-caps text-safety">Our direction</p>
            <h2 className="mt-2 font-display text-[28px] font-bold tracking-tight text-navy-900 sm:text-[34px]">Mission &amp; vision</h2>
          </div>
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            <div className="border border-line bg-white p-5">
              <BadgeCheck className="h-5 w-5 text-safety" />
              <h3 className="mt-3 font-display text-[16px] font-semibold text-navy-900">Our mission</h3>
              <p className="mt-2 text-[12px] leading-6 text-ink-muted">
                {settings.mission ??
                  "To make technical procurement reliable — the right specification, genuine materials and delivery that meets your site or vessel window."}
              </p>
            </div>
            <div className="border border-line bg-navy-900 p-5 text-white">
              <Anchor className="h-5 w-5 text-safety" />
              <h3 className="mt-3 font-display text-[16px] font-semibold">Our vision</h3>
              <p className="mt-2 text-[12px] leading-6 text-white/60">
                {settings.vision ?? "To be the trusted supply partner for industrial, marine and oilfield teams across Nigeria."}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-14 lg:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="label-caps text-safety">Built around your schedule</p>
            <h2 className="mt-2 font-display text-[28px] font-bold leading-tight tracking-tight text-navy-900 sm:text-[34px]">
              Local stock. Straight answers. Dependable delivery.
            </h2>
            <p className="mt-3 text-[13px] leading-6 text-ink-muted">
              Our Port Harcourt base lets us confirm stock quickly, prepare your order and dispatch it without a long
              procurement chain. Need something unusual? We source hard-to-find technical items against your part
              number, size or specification.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-px border border-line bg-line">
              {[
                ["7+", "product lines"],
                ["100%", "genuine focus"],
                ["Nationwide", "delivery"],
                ["Same-day", "quote response"],
              ].map(([value, label]) => (
                <div key={label} className="bg-white p-4">
                  <p className="font-display text-[20px] font-bold text-navy-900">{value}</p>
                  <p className="mt-0.5 text-[10.5px] text-ink-muted">{label}</p>
                </div>
              ))}
            </div>
            <Link href="/contact" className="mt-6 inline-flex items-center gap-1.5 border-b border-navy-900 pb-1 text-[12px] font-semibold text-navy-900">
              Contact the supply desk <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image src="/images/reference/16.jpg" alt="Technical supplies being checked before dispatch" fill sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />
            <div className="absolute bottom-3 left-3 bg-white/95 px-3 py-2">
              <span className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-ink-faint">Before dispatch</span>
              <p className="text-[11px] font-semibold text-navy-900">Specification, grade and quantity checked</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-canvas py-14">
        <div className="container-page">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="label-caps text-safety">What we supply</p>
              <h2 className="mt-2 font-display text-[28px] font-bold tracking-tight text-navy-900 sm:text-[34px]">One supplier for the whole job</h2>
            </div>
            <p className="max-w-sm text-[12px] leading-5 text-ink-muted">From a single box of fasteners to a scheduled bulk delivery, we help keep your team working.</p>
          </div>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {SUPPLY_GROUPS.map((group) => (
              <div key={group.title} className="border border-line bg-white p-5">
                <group.icon className="h-5 w-5 text-safety" />
                <h3 className="mt-3 font-display text-[15px] font-semibold text-navy-900">{group.title}</h3>
                <p className="mt-1.5 text-[11.5px] leading-5 text-ink-muted">{group.description}</p>
                <Link href="/products" className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-safety">
                  Browse products <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="container-page">
          <div className="max-w-xl">
            <p className="label-caps text-safety">Our supply standards</p>
            <h2 className="mt-2 font-display text-[28px] font-bold tracking-tight text-navy-900 sm:text-[34px]">What you can expect</h2>
            <p className="mt-2 text-[13px] leading-6 text-ink-muted">Simple commitments that keep technical procurement predictable.</p>
          </div>
          <div className="mt-7 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {STANDARDS.map((item) => (
              <div key={item.title} className="bg-white p-5">
                <item.icon className="h-5 w-5 text-navy-900/50" />
                <p className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-navy-900">{item.title}</p>
                <p className="mt-1 text-[11.5px] leading-5 text-ink-muted">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-navy-900 py-12 text-white">
        <div className="container-page flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">Ready to order?</p>
            <h2 className="mt-1.5 font-display text-[24px] font-bold sm:text-[28px]">Partner with PASTECH Global Technical</h2>
            <p className="mt-1.5 max-w-xl text-[12px] leading-5 text-white/50">
              Send your product list, quantities and delivery location. We will confirm price and availability.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={whatsappHref("Hello PASTECH Global Technical, I would like to place an order.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 bg-emerald-600 px-5 text-[12px] font-semibold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-3.5 w-3.5" /> Order on WhatsApp
            </a>
            <Link href="/quote" className="inline-flex h-10 items-center gap-2 bg-safety px-5 text-[12px] font-semibold text-white hover:bg-safety-dark">
              Request a quote <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
