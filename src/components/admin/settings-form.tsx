"use client";

import { useActionState } from "react";
import { AlertCircle, Building2, CheckCircle2, Globe2, Save, Share2 } from "lucide-react";
import { saveSettings } from "@/app/actions/settings";

type SettingsValues = {
  companyName: string;
  tagline: string | null;
  email: string;
  phone: string;
  emergencyPhone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  linkedin: string | null;
  twitter: string | null;
  about: string | null;
  mission: string | null;
  vision: string | null;
};

export function SettingsForm({ initial, canEdit, saved }: { initial: SettingsValues; canEdit: boolean; saved?: boolean }) {
  const [state, formAction, pending] = useActionState(saveSettings, { status: "idle" });

  return (
    <form action={formAction} className="space-y-4">
      {saved ? (
        <div className="flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11.5px] text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5" /> Company settings saved and published to the public site.
        </div>
      ) : null}
      {state.status === "error" ? (
        <div className="flex items-start gap-2 border border-red-200 bg-red-50 px-3 py-2.5 text-[11.5px] text-red-700">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {state.message}
        </div>
      ) : null}
      {!canEdit ? (
        <div className="border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">You have read-only access to settings.</div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <section className="admin-card">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <Building2 className="h-3.5 w-3.5 text-ink-faint" />
              <h2 className="text-[12.5px] font-semibold text-navy-900">Company &amp; contact</h2>
            </div>
            <div className="grid gap-4 p-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="companyName" className="field-label">Company name *</label>
                <input id="companyName" name="companyName" required disabled={!canEdit} defaultValue={initial.companyName} className="admin-input" />
                {state.errors?.companyName ? <p className="mt-1 text-[10px] text-red-600">{state.errors.companyName[0]}</p> : null}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="tagline" className="field-label">Tagline</label>
                <input id="tagline" name="tagline" disabled={!canEdit} defaultValue={initial.tagline ?? ""} className="admin-input" />
              </div>
              <div>
                <label htmlFor="email" className="field-label">Public email *</label>
                <input id="email" name="email" type="email" required disabled={!canEdit} defaultValue={initial.email} className="admin-input" />
                {state.errors?.email ? <p className="mt-1 text-[10px] text-red-600">{state.errors.email[0]}</p> : null}
              </div>
              <div>
                <label htmlFor="phone" className="field-label">Phone *</label>
                <input id="phone" name="phone" required disabled={!canEdit} defaultValue={initial.phone} className="admin-input" />
              </div>
              <div>
                <label htmlFor="emergencyPhone" className="field-label">Emergency line</label>
                <input id="emergencyPhone" name="emergencyPhone" disabled={!canEdit} defaultValue={initial.emergencyPhone ?? ""} className="admin-input" />
              </div>
              <div>
                <label htmlFor="country" className="field-label">Country</label>
                <input id="country" name="country" disabled={!canEdit} defaultValue={initial.country ?? ""} className="admin-input" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="address" className="field-label">Address</label>
                <input id="address" name="address" disabled={!canEdit} defaultValue={initial.address ?? ""} className="admin-input" />
              </div>
              <div>
                <label htmlFor="city" className="field-label">City</label>
                <input id="city" name="city" disabled={!canEdit} defaultValue={initial.city ?? ""} className="admin-input" />
              </div>
              <div>
                <label htmlFor="linkedin" className="field-label">LinkedIn URL</label>
                <input id="linkedin" name="linkedin" type="url" disabled={!canEdit} defaultValue={initial.linkedin ?? ""} className="admin-input" placeholder="https://" />
              </div>
              <div>
                <label htmlFor="twitter" className="field-label">X / Twitter URL</label>
                <input id="twitter" name="twitter" type="url" disabled={!canEdit} defaultValue={initial.twitter ?? ""} className="admin-input" placeholder="https://" />
              </div>
            </div>
          </section>

          <section className="admin-card">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <Globe2 className="h-3.5 w-3.5 text-ink-faint" />
              <h2 className="text-[12.5px] font-semibold text-navy-900">Public site copy</h2>
            </div>
            <div className="space-y-4 p-4">
              <div>
                <label htmlFor="about" className="field-label">About summary</label>
                <textarea id="about" name="about" rows={4} disabled={!canEdit} defaultValue={initial.about ?? ""} className="admin-input resize-y" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="mission" className="field-label">Mission</label>
                  <textarea id="mission" name="mission" rows={4} disabled={!canEdit} defaultValue={initial.mission ?? ""} className="admin-input resize-y" />
                </div>
                <div>
                  <label htmlFor="vision" className="field-label">Vision</label>
                  <textarea id="vision" name="vision" rows={4} disabled={!canEdit} defaultValue={initial.vision ?? ""} className="admin-input resize-y" />
                </div>
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="admin-card p-4">
            <p className="text-[11px] font-semibold text-navy-900">Publish changes</p>
            <p className="mt-1 text-[10px] leading-5 text-ink-muted">Company details feed the public header, footer, contact page and quote confirmations. Saving updates the live site immediately.</p>
            {canEdit ? (
              <button type="submit" disabled={pending} className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 bg-signal text-[11.5px] font-semibold text-white hover:bg-signal-strong disabled:opacity-60">
                <Save className="h-3.5 w-3.5" /> {pending ? "Saving…" : "Save settings"}
              </button>
            ) : null}
          </section>

          <section className="admin-card">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <Share2 className="h-3.5 w-3.5 text-ink-faint" />
              <h2 className="text-[12.5px] font-semibold text-navy-900">Integration status</h2>
            </div>
            <dl className="divide-y divide-line text-[10px]">
              {[
                ["Database", "PostgreSQL · connected"],
                ["Media", "Neon Object Storage · presigned"],
                ["Auth", "Auth.js credentials · JWT"],
                ["Audit", "Activity logging enabled"],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between px-4 py-2.5">
                  <dt className="text-ink-faint">{label}</dt>
                  <dd className="font-medium text-navy-900">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </aside>
      </div>
    </form>
  );
}
