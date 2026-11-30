"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[admin] view error", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-md border border-line bg-white p-6 text-center shadow-soft">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertTriangle className="h-5 w-5" />
        </span>
        <h1 className="mt-3 font-display text-xl font-bold text-navy-900">This view could not load</h1>
        <p className="mt-1.5 text-[11.5px] leading-5 text-ink-muted">
          The server returned an error while loading this admin screen. Your data has not been changed.
        </p>
        {error.digest ? <p className="mt-2 font-mono text-[8.5px] uppercase tracking-wide text-ink-faint">Reference: {error.digest}</p> : null}
        <div className="mt-4 flex justify-center gap-2">
          <button onClick={reset} type="button" className="inline-flex h-9 items-center gap-1.5 bg-signal px-3.5 text-[11.5px] font-semibold text-white hover:bg-signal-strong">
            <RefreshCw className="h-3.5 w-3.5" /> Try again
          </button>
          <Link href="/admin" className="inline-flex h-9 items-center border border-line bg-white px-3.5 text-[11.5px] font-medium text-navy-900 hover:bg-slate-50">Dashboard</Link>
        </div>
      </div>
    </div>
  );
}
