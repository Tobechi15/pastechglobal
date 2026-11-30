"use client";

import { useActionState } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { submitContact } from "@/app/actions/public";

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1 text-[11px] font-medium text-red-600">{errors[0]}</p>;
}

export function ContactForm({ sourcePage = "Contact" }: { sourcePage?: string }) {
  const [state, formAction, pending] = useActionState(submitContact, { status: "idle" });

  if (state.status === "success") {
    return (
      <div className="border border-emerald-200 bg-emerald-50/60 p-6">
        <CheckCircle2 className="h-7 w-7 text-emerald-600" />
        <h3 className="mt-3 font-display text-xl font-semibold text-navy-900">Message received</h3>
        <p className="mt-1.5 text-[13px] leading-6 text-ink-muted">{state.message}</p>
        <div className="mt-4 border border-emerald-200 bg-white px-4 py-3">
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-faint">Reference</span>
          <p className="mt-1 font-mono text-sm font-semibold tracking-wide text-navy-900">{state.reference}</p>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <input type="hidden" name="sourcePage" value={sourcePage} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {state.status === "error" && state.message ? (
        <div className="border border-red-200 bg-red-50 px-3 py-2.5 text-[12px] text-red-700" role="alert">
          {state.message}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="field-label">Full name *</label>
          <input id="contact-name" name="fullName" required maxLength={120} autoComplete="name" className="admin-input" placeholder="Your name" />
          <FieldError errors={state.errors?.fullName} />
        </div>
        <div>
          <label htmlFor="contact-company" className="field-label">Company *</label>
          <input id="contact-company" name="company" required maxLength={160} autoComplete="organization" className="admin-input" placeholder="Company / vessel" />
          <FieldError errors={state.errors?.company} />
        </div>
        <div>
          <label htmlFor="contact-email" className="field-label">Email *</label>
          <input id="contact-email" name="email" type="email" required maxLength={200} autoComplete="email" className="admin-input" placeholder="you@company.com" />
          <FieldError errors={state.errors?.email} />
        </div>
        <div>
          <label htmlFor="contact-phone" className="field-label">Phone *</label>
          <input id="contact-phone" name="phone" type="tel" required maxLength={60} autoComplete="tel" className="admin-input" placeholder="+234 800 000 0000" />
          <FieldError errors={state.errors?.phone} />
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="field-label">How can we help? *</label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          minLength={10}
          maxLength={4000}
          className="admin-input h-auto min-h-[128px] py-2.5"
          placeholder="Product specifications, delivery location, timeline or a general question…"
        />
        <FieldError errors={state.errors?.message} />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 w-full items-center justify-center gap-2 bg-navy-800 px-6 text-[12.5px] font-semibold text-white transition-colors hover:bg-navy-700 disabled:opacity-60 sm:w-auto"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {pending ? "Sending…" : "Send message"}
        {!pending ? <ArrowRight className="h-3.5 w-3.5" /> : null}
      </button>
    </form>
  );
}
