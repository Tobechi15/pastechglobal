import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Filter, Inbox, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePagePermission } from "@/lib/authz";
import { StatusBadge } from "@/components/admin/status-badge";
import { formatDateTime, cn } from "@/lib/utils";
import { STATUS_LABELS } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata = { title: "Enquiries" };

const PAGE_SIZE = 15;
const STATUSES = ["NEW", "PENDING", "CONTACTED", "QUOTATION_SENT", "COMPLETED", "REJECTED"] as const;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function AdminEnquiriesPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requirePagePermission("enquiry:view");
  const params = await searchParams;
  const q = first(params.q).slice(0, 120);
  const statusRaw = first(params.status);
  const status = STATUSES.includes(statusRaw as (typeof STATUSES)[number]) ? statusRaw : "";
  const type = ["QUOTATION", "CONTACT"].includes(first(params.type)) ? first(params.type) : "";
  const assignedFilter = ["unassigned", "me"].includes(first(params.assigned)) ? first(params.assigned) : "";
  const page = Math.max(1, Number.parseInt(first(params.page) || "1", 10) || 1);
  const notice = first(params.notice);

  const where = {
    ...(status ? { status: status as (typeof STATUSES)[number] } : {}),
    ...(type ? { type: type as "QUOTATION" | "CONTACT" } : {}),
    ...(assignedFilter === "unassigned" ? { assignedToId: null } : {}),
    ...(assignedFilter === "me" ? { assignedToId: user.id } : {}),
    ...(q
      ? {
          OR: [
            { reference: { contains: q, mode: "insensitive" as const } },
            { fullName: { contains: q, mode: "insensitive" as const } },
            { company: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
            { productName: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, enquiries, counts] = await Promise.all([
    prisma.enquiry.count({ where }),
    prisma.enquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { assignedTo: { select: { name: true } }, product: { select: { name: true, slug: true } } },
    }),
    prisma.enquiry.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const countFor = (value: string) => counts.find((row) => row.status === value)?._count._all ?? 0;
  const allCount = counts.reduce((sum, row) => sum + row._count._all, 0);

  const queryFor = (overrides: Record<string, string | undefined>) => {
    const search = new URLSearchParams();
    const merged = { q: q || undefined, status: status || undefined, type: type || undefined, assigned: assignedFilter || undefined, ...overrides };
    for (const [key, value] of Object.entries(merged)) if (value) search.set(key, value);
    const string = search.toString();
    return string ? `?${string}` : "";
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-faint">Sales desk</p>
          <h1 className="mt-1 font-display text-[26px] font-bold tracking-tight text-navy-900">Enquiries &amp; quotations</h1>
          <p className="mt-1 text-[11.5px] text-ink-muted">Every website submission, quotation request and contact message in one queue.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 border border-line bg-white px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-wide text-ink-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Live intake
          </span>
        </div>
      </div>

      {notice ? (
        <div className={cn("flex items-center gap-2 border px-3 py-2 text-[11.5px]", notice === "invalid" || notice === "missing" ? "border-amber-200 bg-amber-50 text-amber-800" : "border-emerald-200 bg-emerald-50 text-emerald-800")}>
          <CheckCircle2 className="h-3.5 w-3.5" />
          {notice === "invalid" ? "The request was invalid. No changes were made." : notice === "missing" ? "That enquiry no longer exists." : "Enquiry updated."}
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7">
        <Link href={`/admin/enquiries${queryFor({ status: undefined, page: undefined })}`} className={cn("admin-card px-3 py-2.5 transition-colors hover:border-signal/30", !status && "border-signal/40 bg-signal-soft/30")}>
          <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-ink-faint">All</p>
          <p className="font-display text-lg font-bold text-navy-900">{allCount}</p>
        </Link>
        {STATUSES.map((value) => (
          <Link key={value} href={`/admin/enquiries${queryFor({ status: value, page: undefined })}`} className={cn("admin-card px-3 py-2.5 transition-colors hover:border-signal/30", status === value && "border-signal/40 bg-signal-soft/30")}>
            <p className="truncate font-mono text-[8px] uppercase tracking-[0.08em] text-ink-faint">{STATUS_LABELS[value]}</p>
            <p className="font-display text-lg font-bold text-navy-900">{countFor(value)}</p>
          </Link>
        ))}
      </div>

      <form action="/admin/enquiries" method="get" className="admin-card flex flex-col gap-2 p-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
          <input name="q" defaultValue={q} placeholder="Search reference, company, contact, email or product…" aria-label="Search enquiries" className="admin-input h-9 pl-8 text-[11.5px]" />
        </div>
        <select name="status" defaultValue={status} aria-label="Filter by status" className="admin-input h-9 lg:w-[150px] text-[11px]">
          <option value="">All statuses</option>
          {STATUSES.map((value) => <option key={value} value={value}>{STATUS_LABELS[value]}</option>)}
        </select>
        <select name="type" defaultValue={type} aria-label="Filter by type" className="admin-input h-9 lg:w-[140px] text-[11px]">
          <option value="">All types</option>
          <option value="QUOTATION">Quotation</option>
          <option value="CONTACT">Contact</option>
        </select>
        <select name="assigned" defaultValue={assignedFilter} aria-label="Filter by assignee" className="admin-input h-9 lg:w-[150px] text-[11px]">
          <option value="">Any assignee</option>
          <option value="me">Assigned to me</option>
          <option value="unassigned">Unassigned</option>
        </select>
        <button type="submit" className="inline-flex h-9 items-center justify-center gap-1.5 border border-line bg-white px-3 text-[11px] font-semibold text-navy-900 hover:bg-slate-50">
          <Filter className="h-3.5 w-3.5" /> Apply
        </button>
        {q || status || type || assignedFilter ? (
          <Link href="/admin/enquiries" className="inline-flex h-9 items-center justify-center px-2 text-[10.5px] text-ink-faint hover:text-navy-900">Clear</Link>
        ) : null}
      </form>

      <div className="admin-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">{total} enquir{total === 1 ? "y" : "ies"} in view</p>
          <span className="font-mono text-[8.5px] uppercase tracking-wide text-ink-faint">Newest first</span>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table min-w-[900px]">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Contact</th>
                <th>Type</th>
                <th>Interest</th>
                <th>Status</th>
                <th>Assignee</th>
                <th>Received</th>
              </tr>
            </thead>
            <tbody>
              {enquiries.map((enquiry) => (
                <tr key={enquiry.id}>
                  <td>
                    <Link href={`/admin/enquiries/${enquiry.id}`} className="font-mono text-[10px] font-medium text-signal hover:underline">{enquiry.reference}</Link>
                  </td>
                  <td>
                    <p className="text-[11.5px] font-medium text-navy-900">{enquiry.company ?? "—"}</p>
                    <p className="text-[10px] text-ink-faint">{enquiry.fullName} · {enquiry.email}</p>
                  </td>
                  <td>
                    <span className={cn("border px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-wide", enquiry.type === "QUOTATION" ? "border-navy-800/20 bg-navy-800/[0.04] text-navy-800" : "border-line bg-slate-50 text-ink-muted")}>
                      {enquiry.type === "QUOTATION" ? "RFQ" : "Contact"}
                    </span>
                  </td>
                  <td className="max-w-[210px]">
                    <p className="truncate text-[11px] text-ink-muted">{enquiry.productName ?? enquiry.product?.name ?? (enquiry.message ? enquiry.message.slice(0, 48) : "General")}</p>
                    {enquiry.quantity ? <p className="font-mono text-[8.5px] text-ink-faint">{enquiry.quantity}</p> : null}
                  </td>
                  <td><StatusBadge status={enquiry.status} /></td>
                  <td>
                    {enquiry.assignedTo?.name ? (
                      <span className="text-[10.5px] text-ink-muted">{enquiry.assignedTo.name}</span>
                    ) : (
                      <span className="text-[10px] text-amber-600">Unassigned</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap font-mono text-[9px] text-ink-faint">{formatDateTime(enquiry.createdAt)}</td>
                </tr>
              ))}
              {enquiries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <Inbox className="mx-auto h-6 w-6 text-ink-faint" />
                    <p className="mt-2 text-[12px] font-medium text-navy-900">No enquiries match this view</p>
                    <p className="mt-0.5 text-[10.5px] text-ink-faint">Adjust the filters or wait for new website submissions.</p>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        {totalPages > 1 ? (
          <div className="flex items-center justify-between border-t border-line px-4 py-2.5">
            <p className="font-mono text-[9px] uppercase tracking-wide text-ink-faint">Page {page} of {totalPages}</p>
            <div className="flex items-center gap-1">
              <Link href={`/admin/enquiries${queryFor({ page: page > 2 ? String(page - 1) : undefined })}`} className={cn("inline-flex h-7 items-center gap-1 border border-line px-2 text-[10px]", page === 1 ? "pointer-events-none opacity-40" : "hover:bg-slate-50")}>
                <ArrowLeft className="h-3 w-3" /> Prev
              </Link>
              <Link href={`/admin/enquiries${queryFor({ page: page < totalPages ? String(page + 1) : undefined })}`} className={cn("inline-flex h-7 items-center gap-1 border border-line px-2 text-[10px]", page === totalPages ? "pointer-events-none opacity-40" : "hover:bg-slate-50")}>
                Next <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
