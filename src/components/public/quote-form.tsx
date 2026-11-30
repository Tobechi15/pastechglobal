"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2, Lock, ShieldCheck } from "lucide-react";
import { submitQuote } from "@/app/actions/public";
import { cn } from "@/lib/utils";

type ProductOption = { id: string; name: string };

type QuoteFormProps = {
  products: ProductOption[];
  defaultProductId?: string;
  defaultQuantity?: string;
  sourcePage?: string;
  variant?: "panel" | "page";
};

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1 text-[11px] font-medium text-red-600">{errors[0]}</p>;
}

export function QuoteForm({ products, defaultProductId, defaultQuantity, sourcePage, variant = "page" }: QuoteFormProps) {
  const [state, formAction, pending] = useActionState(submitQuote, { status: "idle" });

  if (state.status === "success") {
    return (
      <div className="border border-emerald-200 bg-emerald-50/60 p-6">
        <CheckCircle2 className="h-7 w-7 text-emerald-600" />
        <h3 className="mt-3 font-display text-xl font-semibold text-navy-900">Quotation request logged</h3>
        <p className="mt-1.5 text-[13px] leading-6 text-ink-muted">{state.message}</p>
        <div className="mt-4 border border-emerald-200 bg-white px-4 py-3">
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-faint">Your reference</span>
          <p className="mt-1 font-mono text-sm font-semibold tracking-wide text-navy-900">{state.reference}</p>
        </div>
        <p className="mt-3 text-[11.5px] leading-5 text-ink-muted">
          Keep this reference for follow-up. Our supply desk will confirm price, availability and delivery.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/products" className="inline-flex h-9 items-center gap-1.5 bg-navy-800 px-4 text-[12px] font-semibold text-white hover:bg-navy-700">
            Continue browsing <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link href="/" className="inline-flex h-9 items-center border border-line bg-white px-4 text-[12px] font-semibold text-navy-900 hover:bg-slate-50">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className={cn("space-y-4", variant === "panel" && "text-left")} noValidate>
      <input type="hidden" name="sourcePage" value={sourcePage ?? "Request a quote"} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {state.status === "error" && state.message ? (
        <div className="border border-red-200 bg-red-50 px-3 py-2.5 text-[12px] text-red-700" role="alert">
          {state.message}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="quote-fullName" className="field-label">Full name *</label>
          <input id="quote-fullName" name="fullName" required maxLength={120} autoComplete="name" className="admin-input" placeholder="e.g. Anita Bhola" />
          <FieldError errors={state.errors?.fullName} />
        </div>
        <div>
          <label htmlFor="quote-company" className="field-label">Company *</label>
          <input id="quote-company" name="company" required maxLength={160} autoComplete="organization" className="admin-input" placeholder="Company / vessel operator" />
          <FieldError errors={state.errors?.company} />
        </div>
        <div>
          <label htmlFor="quote-email" className="field-label">Work email *</label>
          <input id="quote-email" name="email" type="email" required maxLength={200} autoComplete="email" className="admin-input" placeholder="procurement@company.com" />
          <FieldError errors={state.errors?.email} />
        </div>
        <div>
          <label htmlFor="quote-phone" className="field-label">Phone *</label>
          <input id="quote-phone" name="phone" type="tel" required maxLength={60} autoComplete="tel" className="admin-input" placeholder="+234 800 000 0000" />
          <FieldError errors={state.errors?.phone} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="quote-product" className="field-label">Product of interest</label>
          <select id="quote-product" name="productId" defaultValue={defaultProductId ?? ""} className="admin-input">
            <option value="">General / multiple products</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>
          <FieldError errors={state.errors?.productId} />
        </div>
        <div>
          <label htmlFor="quote-quantity" className="field-label">Quantity &amp; packaging *</label>
          <input
            id="quote-quantity"
            name="quantity"
            required
            maxLength={120}
            defaultValue={defaultQuantity}
            className="admin-input"
            placeholder="e.g. 12 x 16 kg pails"
          />
          <FieldError errors={state.errors?.quantity} />
        </div>
      </div>

      <div>
        <label htmlFor="quote-port" className="field-label">Delivery port / location</label>
        <input id="quote-port" name="deliveryPort" maxLength={160} className="admin-input" placeholder="e.g. Port Harcourt, or your site/delivery address" />
        <FieldError errors={state.errors?.deliveryPort} />
      </div>

      <div>
        <label htmlFor="quote-message" className="field-label">Specification notes</label>
        <textarea
          id="quote-message"
          name="message"
          rows={4}
          maxLength={4000}
          className="admin-input h-auto min-h-[104px] py-2.5"
          placeholder="Required delivery date, OEM specification, datasheet or compliance requirements…"
        />
        <FieldError errors={state.errors?.message} />
      </div>

      <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 text-[10px] text-ink-faint">
          <span className="inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> NDA protected</span>
          <span className="inline-flex items-center gap-1"><Lock className="h-3.5 w-3.5" /> Secure routing</span>
        </div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center justify-center gap-2 bg-safety px-6 text-[12.5px] font-semibold text-white transition-colors hover:bg-safety-dark disabled:opacity-60"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {pending ? "Submitting…" : "Submit quotation request"}
          {!pending ? <ArrowRight className="h-3.5 w-3.5" /> : null}
        </button>
      </div>
      <p className="text-[10.5px] leading-5 text-ink-faint">
        By submitting you agree to be contacted about this enquiry. We never share commercial details with third parties.
      </p>
    </form>
  );
}
