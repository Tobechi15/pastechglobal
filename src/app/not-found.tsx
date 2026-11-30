import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Logo } from "@/components/public/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center">
      <Logo />
      <div className="mt-12 flex h-14 w-14 items-center justify-center rounded-full border border-line bg-white">
        <Compass className="h-6 w-6 text-ink-faint" />
      </div>
      <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-safety">404 / route not found</p>
      <h1 className="mt-2 font-display text-[32px] font-bold tracking-tight text-navy-900">This page is not in the manifest</h1>
      <p className="mt-3 max-w-md text-[13px] leading-6 text-ink-muted">
        The page or product you requested may have been moved, archived or renamed. Return to the catalogue to continue.
      </p>
      <div className="mt-6 flex gap-2">
        <Link href="/" className="inline-flex h-10 items-center gap-2 border border-line bg-white px-4 text-[12px] font-semibold text-navy-900 hover:bg-slate-50">
          <ArrowLeft className="h-3.5 w-3.5" /> Home
        </Link>
        <Link href="/products" className="inline-flex h-10 items-center gap-2 bg-navy-800 px-4 text-[12px] font-semibold text-white hover:bg-navy-700">
          Product catalogue
        </Link>
      </div>
    </div>
  );
}
