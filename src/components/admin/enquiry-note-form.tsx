"use client";

import { useActionState, useEffect, useRef } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { addEnquiryNote } from "@/app/actions/enquiries";

export function EnquiryNoteForm({ enquiryId }: { enquiryId: string }) {
  const [state, formAction, pending] = useActionState(addEnquiryNote, { status: "idle" });
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state.status]);

  return (
    <form ref={formRef} action={formAction} className="mt-4 border-t border-line pt-4">
      <input type="hidden" name="enquiryId" value={enquiryId} />
      <label htmlFor="note-body" className="field-label">Add internal note</label>
      <textarea
        id="note-body"
        name="body"
        required
        minLength={2}
        maxLength={4000}
        rows={3}
        placeholder="Log a call, confirm stock, record a customer response…"
        className="admin-input h-auto py-2 text-[11.5px] leading-5"
      />
      {state.status === "error" ? (
        <p className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] text-red-600"><AlertCircle className="h-3 w-3" /> {state.message}</p>
      ) : null}
      {state.status === "success" ? (
        <p className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] text-emerald-700"><CheckCircle2 className="h-3 w-3" /> {state.message}</p>
      ) : null}
      <div className="mt-2 flex items-center justify-between">
        <p className="text-[9.5px] text-ink-faint">Notes are internal and visible to authorised staff only.</p>
        <button type="submit" disabled={pending} className="inline-flex h-8 items-center gap-1.5 bg-navy-800 px-3 text-[10.5px] font-semibold text-white hover:bg-navy-700 disabled:opacity-60">
          {pending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
          {pending ? "Saving…" : "Add note"}
        </button>
      </div>
    </form>
  );
}
