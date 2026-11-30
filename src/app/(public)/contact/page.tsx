import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronRight, Clock3, Headset, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { CONTACT_EMAIL, WHATSAPP_DISPLAY, getCompanySettings, whatsappHref } from "@/lib/site";
import { ContactForm } from "@/components/public/contact-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact PASTECH Global Technical Nig. in Port Harcourt for industrial, marine and oilfield supplies, bulk pricing and nationwide delivery.",
};

const DESKS = [
  {
    label: "Sales & quotations",
    value: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
    note: "Bulk pricing, stock availability and delivery",
  },
  {
    label: "Technical support",
    value: "+234 907 663 6693",
    href: "tel:+2349076636693",
    note: "Product selection, grades and specifications",
  },
  {
    label: "WhatsApp orders",
    value: WHATSAPP_DISPLAY,
    href: whatsappHref("Hello PASTECH Global Technical, I would like to place an order."),
    note: "Fastest way to confirm price and availability",
  },
];

const HUBS = [
  {
    code: "PHC",
    title: "Port Harcourt store",
    detail: "Block H, Shop No. 6, Building Material Line, Mile 3, Port Harcourt.",
    note: "Pickup available during business hours",
    primary: true,
  },
  {
    code: "NIG",
    title: "Nationwide delivery",
    detail: "Dispatch to sites, vessels and workshops across Nigeria.",
    note: "Delivery cost confirmed with your quote",
    primary: false,
  },
  {
    code: "WA",
    title: "Order on WhatsApp",
    detail: "Send the product name, size, grade and quantity you need.",
    note: "We confirm stock, price and delivery",
    primary: false,
  },
];

export default async function ContactPage() {
  const settings = await getCompanySettings();
  const address = [settings.address, settings.city, settings.country].filter(Boolean).join(", ");

  return (
    <>
      <section className="border-b border-line bg-navy-900 text-white">
        <div className="container-page py-10 lg:py-14">
          <nav className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-white/40" aria-label="Breadcrumb">
            <Link href="/" className="transition-colors hover:text-white">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-white/70">Contact us</span>
          </nav>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">
            <div>
              <p className="label-caps text-safety">Port Harcourt · Industrial, marine &amp; oilfield supply</p>
              <h1 className="mt-3 max-w-2xl font-display text-[32px] font-bold leading-tight tracking-[-0.02em] sm:text-[42px]">
                Talk to the PASTECH supply desk
              </h1>
              <p className="mt-4 max-w-xl text-[13px] leading-6 text-white/55">
                Tell us what you need and where it is going. Our team helps with product selection, bulk pricing,
                stock checks and delivery across Port Harcourt and Nigeria.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <span className="inline-flex items-center gap-2 border border-white/15 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.1em] text-white/60">
                <Clock3 className="h-3.5 w-3.5 text-safety" /> Same-day response in business hours
              </span>
              <a href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-2 border border-white/15 px-3 py-2 text-[12px] text-white/80 hover:bg-white/5">
                <Phone className="h-3.5 w-3.5 text-safety" /> {settings.phone}
              </a>
              <a
                href={whatsappHref("Hello PASTECH Global Technical, I would like to place an order.")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-[12px] font-medium text-emerald-200 hover:bg-emerald-400/20"
              >
                <MessageCircle className="h-3.5 w-3.5" /> Order on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-canvas py-10 lg:py-14">
        <div className="container-page grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="border border-line bg-white p-5 sm:p-7">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-faint">Quotations &amp; general enquiries</p>
                <h2 className="mt-1 font-display text-[21px] font-semibold text-navy-900">Send an operational message</h2>
              </div>
              <span className="hidden items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-wide text-emerald-700 sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Desk online
              </span>
            </div>
            <div className="mt-5">
              <ContactForm />
            </div>
          </div>

          <aside className="space-y-4">
            <div className="border border-line bg-navy-900 p-5 text-white">
              <Headset className="h-5 w-5 text-safety" />
              <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-white/40">Priority order line</p>
              <h3 className="mt-1 font-display text-[16px] font-semibold">Urgent site requirement?</h3>
              <a href="tel:+2349076636693" className="mt-3 block font-display text-[19px] font-bold tracking-tight text-white">
                +234 907 663 6693
              </a>
              <p className="mt-1 text-[10.5px] text-white/45">Call or WhatsApp with the item, size and quantity.</p>
              <div className="mt-4 border-t border-white/10 pt-3">
                <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/40">Email</p>
                <a href={`mailto:${settings.email}`} className="mt-0.5 block break-all text-[11.5px] text-white/80 hover:text-white">{settings.email}</a>
              </div>
            </div>

            <div className="border border-line bg-white p-5">
              <p className="label-caps text-safety">Direct contacts</p>
              <ul className="mt-3 divide-y divide-line">
                {DESKS.map((desk) => (
                  <li key={desk.label} className="py-2.5 first:pt-1 last:pb-0">
                    <p className="text-[11.5px] font-semibold text-navy-900">{desk.label}</p>
                    <a
                      href={desk.href}
                      target={desk.href.startsWith("http") ? "_blank" : undefined}
                      rel={desk.href.startsWith("http") ? "noreferrer" : undefined}
                      className="mt-0.5 block break-all text-[10.5px] text-signal hover:underline"
                    >
                      {desk.value}
                    </a>
                    <p className="text-[9.5px] text-ink-faint">{desk.note}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-line bg-white p-5">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-safety" />
                <div>
                  <p className="text-[11.5px] font-semibold text-navy-900">Store &amp; head office</p>
                  <p className="mt-1 text-[11px] leading-5 text-ink-muted">{address || "Block H, Shop No. 6, Building Material Line, Mile 3, Port Harcourt, Nigeria"}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 border-t border-line pt-3 text-[10px] text-ink-faint">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> 100% genuine materials
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="border-t border-line bg-white py-12">
        <div className="container-page">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="label-caps text-safety">How to get your order</p>
              <h2 className="mt-2 font-display text-[26px] font-bold tracking-tight text-navy-900 sm:text-[30px]">Visit, call or order online</h2>
            </div>
            <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-emerald-700">Port Harcourt · nationwide delivery</p>
          </div>
          <div className="mt-6 grid gap-px border border-line bg-line md:grid-cols-3">
            {HUBS.map((hub) => (
              <div key={hub.code} className="bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="bg-navy-900 px-2 py-1 font-mono text-[10px] font-semibold tracking-[0.08em] text-white">{hub.code}</span>
                  {hub.primary ? <span className="font-mono text-[8px] uppercase tracking-wide text-safety">Head office</span> : <span className="font-mono text-[8px] uppercase tracking-wide text-ink-faint">Service</span>}
                </div>
                <h3 className="mt-3 font-display text-[16px] font-semibold text-navy-900">{hub.title}</h3>
                <p className="mt-1 text-[11px] leading-5 text-ink-muted">{hub.detail}</p>
                <p className="mt-2 border-t border-line pt-2 font-mono text-[8.5px] uppercase tracking-wide text-ink-faint">{hub.note}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-3 border border-line bg-canvas px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5 text-[12px] text-ink-muted">
              <Mail className="h-4 w-4 text-safety" />
              Looking for pricing rather than general contact?
            </div>
            <Link href="/quote" className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-safety">
              Send a quotation request <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
