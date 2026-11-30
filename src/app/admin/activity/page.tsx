import Link from "next/link";
import { Activity, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePagePermission } from "@/lib/authz";
import { formatDateTime, initials, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Activity log" };

const PAGE_SIZE = 25;

const CATEGORIES = [
  { value: "", label: "All activity" },
  { value: "product", label: "Products" },
  { value: "category", label: "Categories" },
  { value: "enquiry", label: "Enquiries" },
  { value: "staff", label: "Staff" },
  { value: "settings", label: "Settings" },
  { value: "auth", label: "Authentication" },
];

function tone(action: string) {
  if (action.includes("delete") || action.includes("archived") || action.includes("rejected")) return "bg-red-500";
  if (action.includes("created") || action.includes("published") || action.includes("completed")) return "bg-emerald-500";
  if (action.startsWith("auth.")) return "bg-sky-500";
  return "bg-signal";
}

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}) {
  const user = await requirePagePermission("activity:view");
  const query = await searchParams;
  const q = (query.q ?? "").trim();
  const category = CATEGORIES.some((item) => item.value === query.category) ? (query.category ?? "") : "";
  const page = Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1);

  const where = {
    ...(category ? { action: { startsWith: `${category}.` } } : {}),
    ...(q
      ? {
          OR: [
            { summary: { contains: q, mode: "insensitive" as const } },
            { action: { contains: q, mode: "insensitive" as const } },
            { entityType: { contains: q, mode: "insensitive" as const } },
            { user: { name: { contains: q, mode: "insensitive" as const } } },
          ],
        }
      : {}),
  };

  const [logs, total] = await Promise.all([
    prisma.activityLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.activityLog.count({ where }),
  ]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-4">
      <div>
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-faint">System · audit trail</p>
        <h1 className="mt-1 font-display text-[26px] font-bold tracking-tight text-navy-900">Activity log</h1>
        <p className="mt-1 text-[11.5px] text-ink-muted">Immutable record of catalogue, enquiry, staff and account changes.</p>
      </div>

      <div className="admin-card">
        <form className="flex flex-col gap-2 border-b border-line p-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
            <input name="q" defaultValue={q} placeholder="Search summary, action, entity or staff…" className="admin-input pl-8" />
          </div>
          <select name="category" defaultValue={category} className="admin-input sm:w-[180px]">
            {CATEGORIES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          <button type="submit" className="h-9 bg-navy-900 px-4 text-[11px] font-semibold text-white hover:bg-navy-800">Filter</button>
          {q || category ? <Link href="/admin/activity" className="inline-flex h-9 items-center px-2 text-[10.5px] text-ink-faint hover:text-navy-900">Clear</Link> : null}
        </form>

        <div className="flex items-center justify-between border-b border-line bg-canvas px-4 py-2">
          <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-faint">{total} event{total === 1 ? "" : "s"}</span>
          <span className="inline-flex items-center gap-1 font-mono text-[8px] uppercase tracking-wide text-ink-faint"><Activity className="h-3 w-3" /> Newest first</span>
        </div>

        {logs.length > 0 ? (
          <ol className="divide-y divide-line">
            {logs.map((log) => (
              <li key={log.id} className="flex gap-3 px-4 py-3 hover:bg-canvas/60">
                <div className="relative flex flex-col items-center">
                  <span className={cn("mt-1 h-2 w-2 rounded-full", tone(log.action))} />
                  <span className="mt-1 w-px flex-1 bg-line" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-[11.5px] font-medium text-navy-900">{log.summary}</p>
                    <time className="shrink-0 font-mono text-[8.5px] uppercase tracking-wide text-ink-faint">{formatDateTime(log.createdAt)}</time>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9.5px] text-ink-faint">
                    <span className="inline-flex items-center gap-1">
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-navy-800 font-display text-[6px] font-semibold text-white">{initials(log.user?.name ?? "System")}</span>
                      {log.user?.name ?? "System"}
                    </span>
                    <span className="font-mono text-[8.5px] text-signal">{log.action}</span>
                    <span>{log.entityType}{log.entityId ? ` · ${log.entityId.slice(0, 10)}…` : ""}</span>
                    {log.ipAddress ? <span className="font-mono text-[8.5px]">{log.ipAddress}</span> : null}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <div className="px-4 py-14 text-center">
            <Activity className="mx-auto h-5 w-5 text-ink-faint" />
            <p className="mt-2 text-[12px] font-medium text-navy-900">No activity matches this filter</p>
            <p className="mt-1 text-[10.5px] text-ink-faint">Try a broader search or clear the filters.</p>
          </div>
        )}

        {pages > 1 ? (
          <div className="flex items-center justify-between border-t border-line px-4 py-2.5">
            <span className="font-mono text-[9px] uppercase tracking-wide text-ink-faint">Page {page} of {pages}</span>
            <div className="flex gap-1.5">
              {page > 1 ? <Link href={`/admin/activity?page=${page - 1}${q ? `&q=${encodeURIComponent(q)}` : ""}${category ? `&category=${category}` : ""}`} className="border border-line bg-white px-3 py-1.5 text-[10px] font-medium hover:bg-slate-50">Previous</Link> : null}
              {page < pages ? <Link href={`/admin/activity?page=${page + 1}${q ? `&q=${encodeURIComponent(q)}` : ""}${category ? `&category=${category}` : ""}`} className="border border-line bg-white px-3 py-1.5 text-[10px] font-medium hover:bg-slate-50">Next</Link> : null}
            </div>
          </div>
        ) : null}
      </div>

      <p className="text-[9px] leading-4 text-ink-faint">Audit entries are append-only from the application. Signed in as {user.name}.</p>
    </div>
  );
}
