"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Mail, Menu, MessageCircle, Phone, Search, ShieldCheck, X } from "lucide-react";
import { Logo } from "@/components/public/logo";
import { cn } from "@/lib/utils";
import { PUBLIC_NAV, whatsappHref } from "@/lib/site";

type HeaderProps = {
  phone: string;
  email: string;
  emergencyPhone?: string | null;
};

export function SiteHeader({ phone, email, emergencyPhone }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const close = () => setOpen(false);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="relative z-40">
      <div className="bg-navy-900 text-white">
        <div className="container-page flex h-9 items-center justify-between gap-6 text-[11px]">
          <div className="flex min-w-0 items-center gap-5">
            <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-1.5 whitespace-nowrap text-white/80 transition-colors hover:text-white">
              <Phone className="h-3 w-3 text-safety" />
              <span className="font-medium">Orders &amp; support:</span>
              <span className="hidden font-mono sm:inline">{phone}</span>
            </a>
            <a href={`mailto:${email}`} className="hidden items-center gap-1.5 text-white/70 transition-colors hover:text-white md:inline-flex">
              <Mail className="h-3 w-3" />
              {email}
            </a>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={whatsappHref("Hello PASTECH Global Technical, I would like to place an order.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap text-emerald-300 transition-colors hover:text-white"
            >
              <MessageCircle className="h-3 w-3" />
              <span className="hidden sm:inline">Order on WhatsApp</span>
              <span className="sm:hidden">WhatsApp</span>
            </a>
            <span className="hidden items-center gap-1.5 text-white/55 md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Nationwide delivery
            </span>
            <span className="hidden items-center gap-1.5 text-white/70 lg:inline-flex">
              <ShieldCheck className="h-3 w-3 text-emerald-400" />
              100% genuine
            </span>
          </div>
        </div>
      </div>

      <div className="border-b border-line bg-white">
        <div className="container-page flex h-[72px] items-center justify-between gap-4">
          <Logo />

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative py-2 text-[13.5px] font-medium transition-colors",
                  isActive(item.href) ? "text-navy-900" : "text-ink-muted hover:text-navy-900",
                )}
              >
                {item.label}
                {isActive(item.href) ? <span className="absolute -bottom-[11px] left-0 h-[2px] w-full bg-safety" /> : null}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/products"
              aria-label="Search the catalogue"
              className="hidden h-9 w-9 items-center justify-center rounded border border-line text-ink-muted transition-colors hover:border-navy-800 hover:text-navy-900 sm:inline-flex"
            >
              <Search className="h-4 w-4" />
            </Link>
            <a
              href={whatsappHref("Hello PASTECH Global Technical, I would like to place an order.")}
              target="_blank"
              rel="noreferrer"
              aria-label="Order on WhatsApp"
              className="hidden h-9 w-9 items-center justify-center rounded border border-emerald-200 bg-emerald-50 text-emerald-700 transition-colors hover:bg-emerald-100 sm:inline-flex"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
            <Link
              href="/login"
              className="hidden items-center gap-1.5 border-l border-line px-3 py-2 text-[12.5px] font-medium text-ink-muted transition-colors hover:text-navy-900 md:inline-flex"
            >
              Portal
            </Link>
            <Link
              href="/quote"
              className="group inline-flex h-10 items-center gap-2 rounded-[3px] bg-safety px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-safety-dark sm:px-5"
            >
              <span className="hidden sm:inline">Request a Quote</span>
              <span className="sm:hidden">Quote</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="inline-flex h-10 w-10 items-center justify-center rounded border border-line text-navy-900 lg:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {open ? (
        <div className="absolute inset-x-0 top-full border-b border-line bg-white shadow-lift lg:hidden">
          <nav className="container-page flex flex-col py-2" aria-label="Mobile navigation">
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={close}
                className={cn(
                  "border-b border-line/70 py-3.5 text-sm font-medium",
                  isActive(item.href) ? "text-safety" : "text-navy-900",
                )}
              >
                {item.label}
              </Link>
            ))}
            <Link href="/quote" onClick={close} className="py-3.5 text-sm font-medium text-navy-900">
              Request a Quote
            </Link>
            <a
              href={whatsappHref("Hello PASTECH Global Technical, I would like to place an order.")}
              target="_blank"
              rel="noreferrer"
              onClick={close}
              className="inline-flex items-center gap-2 border-t border-line/70 py-3.5 text-sm font-semibold text-emerald-700"
            >
              <MessageCircle className="h-4 w-4" /> Order on WhatsApp
            </a>
            <div className="flex flex-col gap-2 py-4 text-xs text-ink-muted">
              <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-safety" /> {phone}
              </a>
              <a href={`mailto:${email}`} className="inline-flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-safety" /> {email}
              </a>
              {emergencyPhone ? <span className="tech uppercase tracking-wider text-ink-faint">Alternate line: {emergencyPhone}</span> : null}
              <Link href="/login" onClick={close} className="mt-1 inline-flex font-semibold text-signal">
                Staff portal
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
