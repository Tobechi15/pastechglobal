import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Mail,
  MessageSquare,
  Package,
  Phone,
  Ship,
  UserRound,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePagePermission } from "@/lib/authz";
import { hasPermission } from "@/lib/auth-user";
import { updateEnquiryStatus, assignEnquiry } from "@/app/actions/enquiries";
import { EnquiryNoteForm } from "@/components/admin/enquiry-note-form";
import { StatusBadge } from "@/components/admin/status-badge";
import { SubmitButton } from "@/components/admin/submit-button";
import { STATUS_LABELS } from "@/lib/site";
import { formatDateTime, initials, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Enquiry detail" };

const NOTICES: Record<string, string> = {
  status: "Enquiry status updated and recorded in the history.",
  assigned: "Enquiry assignment updated.",
  "invalid-assignee": "That staff member is not active and cannot be assigned.",
};

export default async function EnquiryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const user = await requirePagePermission("enquiry:view");
  const { id } = await params;
  const { notice } = await searchParams;

  const [enquiry, staff] = await Promise.all([
    prisma.enquiry.findUnique({
      where: { id },
      include: {
        product: { select: { id: true, name: true, slug: true, sku: true, images: { take: 1, orderBy: [{ isPrimary: "desc" }] } } },
        assignedTo: { select: { id: true, name: true, email: true } },
        notes: { orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } },
        history: { orderBy: { createdAt: "desc" }, include: { changedBy: { select: { name: true } } } },
        assignments: { orderBy: { assignedAt: "desc" }, include: { user: { select: { name: true } }, assignedBy: { select: { name: true } } } },
      },
    }),
    hasPermission(user, "enquiry:assign")
      ? prisma.user.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } })
      : Promise.resolve([]),
  ]);

  if (!enquiry) notFound();

  const canEdit = hasPermission(user, "enquiry:edit");
  const canAssign = hasPermission(user, "enquiry:assign");

  return (
    <div className="space-y-4">
      <div>
        <Link href="/admin/enquiries" className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-faint hover:text-navy-900">
          <ArrowLeft className="h-3 w-3" /> Enquiries
        </Link>
        <div className="mt-2 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] font-semibold text-signal">{enquiry.reference}</span>
              <span className="border border-line bg-white px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-wide text-ink-muted">{enquiry.type === "QUOTATION" ? "Quotation request" : "Contact message"}</span>
              <StatusBadge status={enquiry.status} />
            </div>
            <h1 className="mt-1.5 font-display text-[25px] font-bold tracking-tight text-navy-900">{enquiry.company ?? enquiry.fullName}</h1>
            <p className="mt-0.5 text-[11.5px] text-ink-muted">
              {enquiry.fullName} · received {formatDateTime(enquiry.createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <a href={`mailto:${enquiry.email}?subject=${encodeURIComponent(`Re: ${enquiry.reference} — PASTECH Global Technical`)}`} className="inline-flex h-9 items-center gap-1.5 border border-line bg-white px-3 text-[10.5px] font-semibold text-navy-900 hover:bg-slate-50">
              <Mail className="h-3.5 w-3.5" /> Email
            </a>
            <a href={`tel:${enquiry.phone.replace(/[^+\d]/g, "")}`} className="inline-flex h-9 items-center gap-1.5 bg-navy-800 px-3 text-[10.5px] font-semibold text-white hover:bg-navy-700">
              <Phone className="h-3.5 w-3.5" /> Call
            </a>
          </div>
        </div>
      </div>

      {notice && NOTICES[notice] ? (
        <div className={cn("flex items-center gap-2 border px-3 py-2 text-[11.5px]", notice === "invalid-assignee" ? "border-amber-200 bg-amber-50 text-amber-800" : "border-emerald-200 bg-emerald-50 text-emerald-800")}>
          <CheckCircle2 className="h-3.5 w-3.5" /> {NOTICES[notice]}
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[1fr_330px]">
        <div className="space-y-4">
          <section className="admin-card">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-navy-900"><MessageSquare className="h-3.5 w-3.5 text-ink-faint" /> Enquiry detail</h2>
              <span className="font-mono text-[8.5px] uppercase tracking-wide text-ink-faint">Source: {enquiry.sourcePage ?? "Website"}</span>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { label: "Quantity", value: enquiry.quantity ?? "Not specified", icon: Package },
                  { label: "Delivery port", value: enquiry.deliveryPort ?? "Not specified", icon: Ship },
                  { label: "Phone", value: enquiry.phone, icon: Phone },
                  { label: "Email", value: enquiry.email, icon: Mail },
                ].map((item) => (
                  <div key={item.label} className="border border-line bg-canvas px-2.5 py-2">
                    <p className="inline-flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.08em] text-ink-faint"><item.icon className="h-2.5 w-2.5" /> {item.label}</p>
                    <p className="mt-0.5 truncate text-[10.5px] font-medium text-navy-900" title={item.value}>{item.value}</p>
                  </div>
                ))}
              </div>

              {enquiry.product ? (
                <div className="mt-3 flex items-center gap-3 border border-line bg-white p-2.5">
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded border border-line bg-canvas">
                    {enquiry.product.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={enquiry.product.images[0].url} alt="" className="h-full w-full object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-semibold text-navy-900">{enquiry.product.name}</p>
                    <p className="font-mono text-[8.5px] uppercase tracking-wide text-ink-faint">{enquiry.product.sku}</p>
                  </div>
                  <Link href={`/products/${enquiry.product.slug}`} target="_blank" className="inline-flex items-center gap-1 text-[9.5px] font-medium text-signal hover:underline">
                    Public page <ExternalLink className="h-2.5 w-2.5" />
                  </Link>
                </div>
              ) : enquiry.productName ? (
                <p className="mt-3 border border-line bg-canvas px-3 py-2 text-[11px] text-ink-muted">Requested product: <span className="font-medium text-navy-900">{enquiry.productName}</span></p>
              ) : null}

              <div className="mt-4">
                <p className="field-label">Message</p>
                <div className="whitespace-pre-line border-l-2 border-signal/40 bg-canvas px-3 py-2.5 text-[12px] leading-6 text-ink">
                  {enquiry.message || "No message supplied."}
                </div>
              </div>
            </div>
          </section>

          <section className="admin-card">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-navy-900"><UserRound className="h-3.5 w-3.5 text-ink-faint" /> Internal notes</h2>
              <span className="font-mono text-[8.5px] uppercase tracking-wide text-ink-faint">{enquiry.notes.length} note{enquiry.notes.length === 1 ? "" : "s"}</span>
            </div>
            <div className="p-4">
              {enquiry.notes.length > 0 ? (
                <ul className="space-y-3">
                  {enquiry.notes.map((note) => (
                    <li key={note.id} className="flex gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-800 font-display text-[8px] font-semibold text-white">{initials(note.author.name)}</span>
                      <div className="min-w-0 flex-1 border-b border-line pb-2.5 last:border-0 last:pb-0">
                        <div className="flex flex-wrap items-center gap-x-2">
                          <p className="text-[10.5px] font-semibold text-navy-900">{note.author.name}</p>
                          <span className="font-mono text-[8px] uppercase tracking-wide text-ink-faint">{formatDateTime(note.createdAt)}</span>
                          <span className="border border-line px-1 py-0.5 font-mono text-[7px] uppercase tracking-wide text-ink-faint">Internal</span>
                        </div>
                        <p className="mt-1 text-[11.5px] leading-5 text-ink-muted">{note.body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="border border-dashed border-line bg-canvas px-3 py-5 text-center text-[10.5px] text-ink-faint">No internal notes yet.</p>
              )}

              {canEdit ? <EnquiryNoteForm enquiryId={enquiry.id} /> : null}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          {canEdit ? (
            <section className="admin-card">
              <div className="border-b border-line px-4 py-3"><h2 className="text-[12.5px] font-semibold text-navy-900">Update status</h2></div>
              <form action={updateEnquiryStatus} className="space-y-2.5 p-4">
                <input type="hidden" name="enquiryId" value={enquiry.id} />
                <label htmlFor="status" className="field-label">Pipeline stage</label>
                <select id="status" name="status" defaultValue={enquiry.status} className="admin-input">
                  {Object.entries(STATUS_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
                <SubmitButton className="w-full">Update status</SubmitButton>
                <p className="text-[9px] leading-4 text-ink-faint">Status changes create an audit entry with your name and timestamp.</p>
              </form>
            </section>
          ) : null}

          {canAssign ? (
            <section className="admin-card">
              <div className="border-b border-line px-4 py-3"><h2 className="text-[12.5px] font-semibold text-navy-900">Assignment</h2></div>
              <form action={assignEnquiry} className="space-y-2.5 p-4">
                <input type="hidden" name="enquiryId" value={enquiry.id} />
                <label htmlFor="assignedToId" className="field-label">Assigned staff</label>
                <select id="assignedToId" name="assignedToId" defaultValue={enquiry.assignedToId ?? ""} className="admin-input">
                  <option value="">Unassigned queue</option>
                  {staff.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
                </select>
                <SubmitButton className="w-full">Save assignment</SubmitButton>
                {enquiry.assignedTo ? (
                  <p className="text-[9px] leading-4 text-ink-faint">Currently assigned to {enquiry.assignedTo.name} · {enquiry.assignedTo.email}</p>
                ) : null}
              </form>
            </section>
          ) : null}

          <section className="admin-card">
            <div className="border-b border-line px-4 py-3"><h2 className="text-[12.5px] font-semibold text-navy-900">Record</h2></div>
            <dl className="divide-y divide-line text-[10.5px]">
              {[
                ["Reference", enquiry.reference],
                ["Created", formatDateTime(enquiry.createdAt)],
                ["Last updated", formatDateTime(enquiry.updatedAt)],
                ["Type", enquiry.type === "QUOTATION" ? "Quotation" : "Contact"],
                ["Source", enquiry.sourcePage ?? "Website"],
              ].map(([label, value]) => (
                <div key={label} className="flex items-start justify-between gap-3 px-4 py-2">
                  <dt className="text-ink-faint">{label}</dt>
                  <dd className="text-right font-medium text-navy-900">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="admin-card">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="text-[12.5px] font-semibold text-navy-900">Status history</h2>
              <Clock3 className="h-3.5 w-3.5 text-ink-faint" />
            </div>
            <ol className="p-4">
              {enquiry.history.map((entry, index) => (
                <li key={entry.id} className="relative border-l border-line pb-4 pl-4 last:pb-0">
                  <span className="absolute -left-[3.5px] top-1 h-[7px] w-[7px] rounded-full bg-signal" />
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge status={entry.status} dot={false} />
                    {index === 0 ? <span className="font-mono text-[7.5px] uppercase tracking-wide text-emerald-600">Current</span> : null}
                  </div>
                  {entry.note ? <p className="mt-1 text-[10px] leading-5 text-ink-muted">{entry.note}</p> : null}
                  <p className="mt-0.5 font-mono text-[8px] uppercase tracking-wide text-ink-faint">
                    {entry.changedBy?.name ?? "System"} · {formatDateTime(entry.createdAt)}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {enquiry.assignments.length > 0 ? (
            <section className="admin-card">
              <div className="border-b border-line px-4 py-3"><h2 className="text-[12.5px] font-semibold text-navy-900">Assignment trail</h2></div>
              <ul className="divide-y divide-line">
                {enquiry.assignments.map((assignment) => (
                  <li key={assignment.id} className="px-4 py-2 text-[10px]">
                    <p className="font-medium text-navy-900">{assignment.user.name}</p>
                    <p className="text-ink-faint">
                      {formatDateTime(assignment.assignedAt)} · by {assignment.assignedBy?.name ?? "System"}
                      {assignment.unassignedAt ? " · reassigned" : ""}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <div className="flex items-start gap-2 border border-line bg-white p-3 text-[9.5px] leading-4 text-ink-faint">
            <Building2 className="mt-0.5 h-3 w-3 shrink-0" />
            <span>Contact details are held for the purpose of this enquiry only. Do not export or share externally.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
