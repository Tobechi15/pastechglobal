import Link from "next/link";
import { ArrowLeft, ShieldX } from "lucide-react";

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="max-w-md border border-line bg-white p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
          <ShieldX className="h-5 w-5 text-red-600" />
        </div>
        <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.16em] text-red-600">403 / Access denied</p>
        <h1 className="mt-1.5 font-display text-2xl font-bold text-navy-900">You do not have this permission</h1>
        <p className="mt-2 text-[12.5px] leading-6 text-ink-muted">
          Your role does not include access to this area. If you believe this is wrong, ask the owner to review your
          role permissions.
        </p>
        <Link href="/admin" className="mt-5 inline-flex h-9 items-center gap-1.5 bg-navy-800 px-4 text-[11.5px] font-semibold text-white hover:bg-navy-700">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to dashboard
        </Link>
      </div>
    </div>
  );
}
