import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ variant = "dark", className }: { variant?: "dark" | "light"; className?: string }) {
  const light = variant === "light";
  return (
    <Link href="/" className={cn("group flex items-center gap-2.5", className)} aria-label="PASTECH Global Technical home">
      <Image
        src="/images/logo-mark.png"
        alt="PASTECH Global Technical Nig. logo"
        width={44}
        height={44}
        priority
        className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11"
      />
      <span className="flex flex-col leading-none">
        <span className={cn("font-display text-[15px] font-bold tracking-tight sm:text-[16px]", light ? "text-white" : "text-navy-900")}>
          PASTECH GLOBAL
        </span>
        <span className={cn("mt-1 hidden font-mono text-[7.5px] font-medium uppercase tracking-[0.16em] sm:block", light ? "text-white/55" : "text-ink-faint")}>
          Technical Nig. · Port Harcourt
        </span>
      </span>
    </Link>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-display text-lg font-bold uppercase tracking-[0.18em] text-white", className)}>
      PASTECH Global
    </span>
  );
}
