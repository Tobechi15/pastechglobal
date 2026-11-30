import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/public/logo";
import { whatsappHref, type getCompanySettings } from "@/lib/site";

type Settings = Awaited<ReturnType<typeof getCompanySettings>>;

const LINKS = [
  {
    title: "Catalogue",
    links: [
      { label: "All products", href: "/products" },
      { label: "Marine maintenance", href: "/products?category=marine-offshore-maintenance" },
      { label: "Lubricants", href: "/products?category=industrial-automotive-lubricants" },
      { label: "Protective coatings", href: "/products?category=protective-coatings-chemicals" },
      { label: "Rigging & deck gear", href: "/products?category=rigging-deck-hardware" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "Categories", href: "/categories" },
      { label: "Contact", href: "/contact" },
      { label: "Request a quote", href: "/quote" },
      { label: "Staff portal", href: "/login" },
    ],
  },
];

export function SiteFooter({ settings }: { settings: Settings }) {
  const address = [settings.address, settings.city, settings.country].filter(Boolean).join(", ");
  return (
    <footer className="bg-navy-900 text-white">
      <div className="container-page">
        <div className="grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Logo variant="light" />
            <p className="mt-5 max-w-xs text-[13px] leading-6 text-white/55">
              {settings.tagline}. Genuine materials and technical supply for oil and gas, marine, construction and
              manufacturing teams across Nigeria.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {["Genuine materials", "HSE compliant", "Nationwide delivery"].map((tag) => (
                <span key={tag} className="border border-white/15 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-white/60">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {LINKS.map((group) => (
            <div key={group.title}>
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">{group.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-[13px] text-white/70 transition-colors hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">Operations desk</h3>
            <ul className="mt-4 space-y-3 text-[13px] text-white/70">
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-safety" />
                <span>{address || "Block H, Shop No. 6, Building Material Line, Mile 3, Port Harcourt, Nigeria"}</span>
              </li>
              <li>
                <a href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`} className="flex gap-2.5 transition-colors hover:text-white">
                  <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-safety" />
                  {settings.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${settings.email}`} className="flex gap-2.5 transition-colors hover:text-white">
                  <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-safety" />
                  {settings.email}
                </a>
              </li>
            </ul>
            <div className="mt-5 flex flex-col gap-2.5">
              <a
                href={whatsappHref("Hello PASTECH Global Technical, I would like to place an order.")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-emerald-300 hover:text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" /> Order on WhatsApp
              </a>
              <Link href="/quote" className="inline-flex w-fit items-center gap-1.5 border-b border-safety/60 pb-1 text-[12px] font-semibold text-safety">
                Request bulk pricing <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 py-5 text-[11px] text-white/35 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.companyName}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3 w-3" /> 100% genuine materials
            </span>
            <span className="font-mono uppercase tracking-[0.12em]">Port Harcourt · Nationwide delivery</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
