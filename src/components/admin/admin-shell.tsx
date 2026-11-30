"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ArrowUpRight,
  Boxes,
  ChevronDown,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/public/logo";
import { logoutAction } from "@/app/actions/auth";
import { cn, initials } from "@/lib/utils";

const ICONS = {
  dashboard: LayoutDashboard,
  products: Package,
  categories: Layers,
  enquiries: Inbox,
  staff: Users,
  roles: UserCog,
  activity: Activity,
  settings: Settings,
  boxes: Boxes,
} as const;

export type AdminNavItem = { label: string; href: string; icon: keyof typeof ICONS; count?: number };
export type AdminNavGroup = { label: string; items: AdminNavItem[] };

type AdminShellProps = {
  children: React.ReactNode;
  nav: AdminNavGroup[];
  user: { name: string; email: string; role: string };
};

export function AdminShell({ children, nav, user }: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const currentLabel =
    nav.flatMap((group) => group.items).find((item) => isActive(item.href))?.label ?? "Control panel";

  const sidebar = (
    <div className="flex h-full flex-col bg-navy-900">
      <div className="flex h-[64px] shrink-0 items-center justify-between border-b border-white/10 px-5">
        <Logo variant="light" />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="text-white/60 lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="border-b border-white/10 px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/40">Operations control</span>
        </div>
        <p className="mt-1 text-[11.5px] font-medium text-white/75">Supply desk · Port Harcourt</p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {nav.map((group) => (
          <div key={group.label} className="mb-5 last:mb-0">
            <p className="px-2.5 pb-1.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.16em] text-white/30">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = ICONS[item.icon];
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative flex items-center gap-2.5 rounded-[3px] px-2.5 py-2 text-[12px] transition-colors",
                      active ? "bg-white/[0.08] font-medium text-white" : "text-white/55 hover:bg-white/[0.04] hover:text-white/85",
                    )}
                  >
                    {active ? <span className="absolute -left-3 top-1/2 h-4 w-[2px] -translate-y-1/2 bg-safety" /> : null}
                    <Icon className={cn("h-4 w-4", active ? "text-safety" : "text-white/35")} />
                    <span className="flex-1">{item.label}</span>
                    {item.count ? (
                      <span className={cn("rounded-full px-1.5 py-0.5 font-mono text-[9px]", active ? "bg-safety text-white" : "bg-white/10 text-white/60")}>
                        {item.count}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="mb-2 flex items-center gap-2 px-1.5">
          <ShieldCheck className="h-3 w-3 text-emerald-400" />
          <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-white/30">Genuine materials · nationwide</span>
        </div>
        <div className="group relative rounded-[3px] bg-white/[0.04] px-2.5 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 font-display text-[11px] font-semibold text-white">
              {initials(user.name)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11.5px] font-medium text-white">{user.name}</p>
              <p className="truncate font-mono text-[8.5px] uppercase tracking-wide text-white/35">{user.role}</p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-white/30" />
          </div>
          <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2">
            <Link href="/" className="inline-flex items-center gap-1 text-[9.5px] text-white/40 hover:text-white">
              Public site <ArrowUpRight className="h-2.5 w-2.5" />
            </Link>
            <form action={logoutAction}>
              <button type="submit" className="inline-flex items-center gap-1 text-[9.5px] text-white/40 hover:text-safety">
                <LogOut className="h-2.5 w-2.5" /> Sign out
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] lg:block">{sidebar}</aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} aria-label="Close navigation overlay" />
          <div className="absolute inset-y-0 left-0 w-[270px] shadow-lift">{sidebar}</div>
        </div>
      ) : null}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-[64px] items-center gap-3 border-b border-line bg-white/95 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            className="flex h-9 w-9 items-center justify-center rounded border border-line text-navy-900 lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="hidden items-center gap-2 sm:flex">
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-faint">Admin</span>
            <span className="text-ink-faint">/</span>
            <span className="text-[11.5px] font-medium text-navy-900">{currentLabel}</span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <form action="/admin/products" className="hidden md:block">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
                <input
                  name="q"
                  placeholder="Search catalogue…"
                  aria-label="Search products"
                  className="h-8 w-[210px] rounded border border-line bg-canvas pl-8 pr-3 text-[11px] text-ink outline-none placeholder:text-ink-faint focus:border-signal focus:bg-white focus:ring-2 focus:ring-signal/10"
                />
              </div>
            </form>
            <Link
              href="/"
              target="_blank"
              className="hidden h-8 items-center gap-1.5 border border-line px-2.5 text-[10.5px] font-medium text-ink-muted transition-colors hover:text-navy-900 sm:inline-flex"
            >
              View site <ArrowUpRight className="h-3 w-3" />
            </Link>
            <div className="flex items-center gap-2 border-l border-line pl-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-800 font-display text-[10px] font-semibold text-white">
                {initials(user.name)}
              </span>
              <div className="hidden text-left leading-tight xl:block">
                <p className="text-[10.5px] font-medium text-navy-900">{user.name}</p>
                <p className="font-mono text-[8px] uppercase tracking-wide text-ink-faint">{user.role}</p>
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 sm:py-6">{children}</div>
      </div>
    </div>
  );
}
