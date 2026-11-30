import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CircleAlert,
  Inbox,
  Layers,
  PackagePlus,
  Plus,
  TrendingUp,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePageUser } from "@/lib/authz";
import { hasPermission } from "@/lib/auth-user";
import { formatDateTime, truncate } from "@/lib/utils";
import { StatusBadge } from "@/components/admin/status-badge";

export const dynamic = "force-dynamic";

const PIPELINE = ["NEW", "PENDING", "CONTACTED", "QUOTATION_SENT", "COMPLETED", "REJECTED"] as const;

export default async function AdminDashboardPage() {
  const user = await requirePageUser();
  const weekAgo = new Date(Date.now() - 7 * 86_400_000);

  const [
    publishedCount,
    draftCount,
    archivedCount,
    categoryCount,
    staffCount,
    openEnquiries,
    newThisWeek,
    pipelineRows,
    recentEnquiries,
    recentActivity,
    recentProducts,
    enquiriesByDay,
    missingImages,
  ] = await Promise.all([
    prisma.product.count({ where: { status: "PUBLISHED" } }),
    prisma.product.count({ where: { status: "DRAFT" } }),
    prisma.product.count({ where: { status: "ARCHIVED" } }),
    prisma.category.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.enquiry.count({ where: { status: { in: ["NEW", "PENDING", "CONTACTED", "QUOTATION_SENT"] } } }),
    prisma.enquiry.count({ where: { createdAt: { gte: weekAgo } } }),
    prisma.enquiry.groupBy({ by: ["status"], _count: { _all: true } }),
    hasPermission(user, "enquiry:view")
      ? prisma.enquiry.findMany({
          orderBy: { createdAt: "desc" },
          take: 6,
          include: { assignedTo: { select: { name: true } }, product: { select: { name: true } } },
        })
      : Promise.resolve([]),
    hasPermission(user, "activity:view")
      ? prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { user: { select: { name: true } } } })
      : Promise.resolve([]),
    prisma.product.findMany({
      where: { status: { in: ["DRAFT", "PUBLISHED"] } },
      orderBy: { updatedAt: "desc" },
      take: 4,
      include: { category: { select: { name: true } }, images: { take: 1, orderBy: [{ isPrimary: "desc" }] } },
    }),
    prisma.enquiry.findMany({ where: { createdAt: { gte: weekAgo } }, select: { createdAt: true } }),
    prisma.product.count({ where: { images: { none: {} } } }),
  ]);

  const pipeline = PIPELINE.map((status) => ({
    status,
    count: pipelineRows.find((row) => row.status === status)?._count._all ?? 0,
  }));
  const maxPipeline = Math.max(1, ...pipeline.map((item) => item.count));

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(Date.now() - (6 - index) * 86_400_000);
    const key = date.toISOString().slice(0, 10);
    return {
      key,
      label: date.toLocaleDateString("en-GB", { weekday: "short" }),
      count: enquiriesByDay.filter((enquiry) => enquiry.createdAt.toISOString().slice(0, 10) === key).length,
    };
  });
  const maxDay = Math.max(1, ...days.map((day) => day.count));

  const stats = [
    {
      label: "Published products",
      value: publishedCount,
      detail: `${draftCount} draft${draftCount === 1 ? "" : "s"} · ${archivedCount} archived`,
      icon: Boxes,
      href: "/admin/products",
      show: hasPermission(user, "product:view"),
    },
    {
      label: "Open enquiries",
      value: openEnquiries,
      detail: `${newThisWeek} received this week`,
      icon: Inbox,
      href: "/admin/enquiries",
      show: hasPermission(user, "enquiry:view"),
    },
    {
      label: "Supply categories",
      value: categoryCount,
      detail: `${missingImages} product${missingImages === 1 ? "" : "s"} without imagery`,
      icon: Layers,
      href: "/admin/categories",
      show: hasPermission(user, "category:view"),
    },
    {
      label: "Active staff",
      value: staffCount,
      detail: "Role-based access enforced",
      icon: Users,
      href: "/admin/staff",
      show: hasPermission(user, "user:view"),
    },
  ].filter((stat) => stat.show);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-faint">
            {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
          <h1 className="mt-1 font-display text-[26px] font-bold tracking-tight text-navy-900">Operations overview</h1>
          <p className="mt-1 text-[12px] text-ink-muted">Good to see you, {user.name.split(" ")[0]}. Here is today&apos;s supply desk position.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {hasPermission(user, "product:create") ? (
            <Link href="/admin/products/new" className="inline-flex h-9 items-center gap-1.5 bg-signal px-3.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-signal-strong">
              <Plus className="h-3.5 w-3.5" /> New product
            </Link>
          ) : null}
          {hasPermission(user, "enquiry:view") ? (
            <Link href="/admin/enquiries" className="inline-flex h-9 items-center gap-1.5 border border-line bg-white px-3.5 text-[11.5px] font-semibold text-navy-900 transition-colors hover:bg-slate-50">
              <Inbox className="h-3.5 w-3.5" /> Enquiry desk
            </Link>
          ) : null}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="group admin-card p-4 transition-colors hover:border-signal/30">
            <div className="flex items-start justify-between">
              <span className="font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-ink-faint">{stat.label}</span>
              <span className="flex h-7 w-7 items-center justify-center rounded bg-canvas text-ink-muted transition-colors group-hover:bg-signal-soft group-hover:text-signal">
                <stat.icon className="h-3.5 w-3.5" />
              </span>
            </div>
            <p className="mt-2 font-display text-[30px] font-bold leading-none tracking-tight text-navy-900">{stat.value}</p>
            <div className="mt-2 flex items-center justify-between">
              <p className="text-[10.5px] text-ink-faint">{stat.detail}</p>
              <ArrowUpRight className="h-3 w-3 text-ink-faint opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <div className="admin-card">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div>
              <h2 className="text-[13px] font-semibold text-navy-900">Enquiry pipeline</h2>
              <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-faint">Live status distribution</p>
            </div>
            <Link href="/admin/enquiries" className="inline-flex items-center gap-1 text-[10.5px] font-medium text-signal hover:underline">
              Open desk <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid gap-4 p-4 sm:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-2.5">
              {pipeline.map((item) => (
                <div key={item.status}>
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="text-ink-muted"><StatusBadge status={item.status} dot={false} /></span>
                    <span className="font-mono text-[10px] font-medium text-navy-900">{item.count}</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                    <div
                      className="h-full rounded-full bg-signal/70"
                      style={{ width: `${Math.max(3, (item.count / maxPipeline) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="border-l border-line pl-4">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-faint">Last 7 days</p>
                <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
              </div>
              <div className="mt-3 flex h-[104px] items-end gap-1.5">
                {days.map((day) => (
                  <div key={day.key} className="group flex flex-1 flex-col items-center gap-1">
                    <span className="font-mono text-[8px] text-ink-faint">{day.count || ""}</span>
                    <div
                      className="w-full rounded-sm bg-navy-800/85 transition-colors group-hover:bg-signal"
                      style={{ height: `${Math.max(4, (day.count / maxDay) * 76)}px` }}
                      title={`${day.count} enquiries on ${day.key}`}
                    />
                    <span className="font-mono text-[7.5px] uppercase text-ink-faint">{day.label}</span>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[10px] text-ink-faint">{newThisWeek} total enquiries this week</p>
            </div>
          </div>
        </div>

        <div className="admin-card">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div>
              <h2 className="text-[13px] font-semibold text-navy-900">Catalogue watchlist</h2>
              <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-faint">Recently updated</p>
            </div>
            {hasPermission(user, "product:view") ? (
              <Link href="/admin/products" className="text-[10.5px] font-medium text-signal hover:underline">All products</Link>
            ) : null}
          </div>
          <div className="divide-y divide-line">
            {recentProducts.map((product) => (
              <div key={product.id} className="flex items-center gap-3 px-4 py-2.5">
                <div className="h-9 w-9 shrink-0 overflow-hidden rounded border border-line bg-canvas">
                  {product.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={product.images[0].url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex h-full items-center justify-center"><PackagePlus className="h-3.5 w-3.5 text-ink-faint" /></span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] font-medium text-navy-900">{product.name}</p>
                  <p className="truncate font-mono text-[8.5px] uppercase tracking-wide text-ink-faint">{product.category.name} · {product.sku}</p>
                </div>
                <StatusBadge status={product.status} dot={false} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {hasPermission(user, "enquiry:view") ? (
        <div className="admin-card">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div>
              <h2 className="text-[13px] font-semibold text-navy-900">Recent enquiries</h2>
              <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-faint">Newest first</p>
            </div>
            <Link href="/admin/enquiries" className="inline-flex items-center gap-1 text-[10.5px] font-medium text-signal hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table min-w-[760px]">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Company / contact</th>
                  <th>Interest</th>
                  <th>Status</th>
                  <th>Assignee</th>
                  <th>Received</th>
                </tr>
              </thead>
              <tbody>
                {recentEnquiries.map((enquiry) => (
                  <tr key={enquiry.id}>
                    <td>
                      <Link href={`/admin/enquiries/${enquiry.id}`} className="font-mono text-[10.5px] font-medium text-signal hover:underline">
                        {enquiry.reference}
                      </Link>
                    </td>
                    <td>
                      <p className="text-[11.5px] font-medium text-navy-900">{enquiry.company}</p>
                      <p className="text-[10px] text-ink-faint">{enquiry.fullName}</p>
                    </td>
                    <td className="max-w-[220px]">
                      <p className="truncate text-[11px] text-ink-muted">{truncate(enquiry.productName ?? enquiry.message ?? "General enquiry", 52)}</p>
                    </td>
                    <td><StatusBadge status={enquiry.status} /></td>
                    <td className="text-[11px] text-ink-muted">{enquiry.assignedTo?.name ?? <span className="text-amber-600">Unassigned</span>}</td>
                    <td className="whitespace-nowrap font-mono text-[9.5px] text-ink-faint">{formatDateTime(enquiry.createdAt)}</td>
                  </tr>
                ))}
                {recentEnquiries.length === 0 ? (
                  <tr><td colSpan={6} className="py-10 text-center text-[11.5px] text-ink-faint">No enquiries yet. Public submissions appear here in real time.</td></tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {hasPermission(user, "activity:view") ? (
          <div className="admin-card">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy-900"><Activity className="h-3.5 w-3.5 text-ink-faint" /> Recent activity</h2>
              <Link href="/admin/activity" className="text-[10.5px] font-medium text-signal hover:underline">Audit log</Link>
            </div>
            <ul className="divide-y divide-line">
              {recentActivity.map((entry) => (
                <li key={entry.id} className="flex gap-3 px-4 py-2.5">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-signal/60" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] leading-5 text-ink">{entry.summary}</p>
                    <p className="font-mono text-[8.5px] uppercase tracking-wide text-ink-faint">
                      {entry.user?.name ?? "System"} · {formatDateTime(entry.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="admin-card p-5">
            <h2 className="text-[13px] font-semibold text-navy-900">Quick actions</h2>
            <p className="mt-1 text-[11px] text-ink-muted">Your role does not include audit access.</p>
          </div>
        )}

        <div className="admin-card p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[13px] font-semibold text-navy-900">Catalogue integrity</h2>
            <CircleAlert className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { label: "Published", value: publishedCount, tone: "text-emerald-700 bg-emerald-50 border-emerald-200" },
              { label: "Drafts", value: draftCount, tone: "text-slate-600 bg-slate-50 border-slate-200" },
              { label: "Archived", value: archivedCount, tone: "text-amber-700 bg-amber-50 border-amber-200" },
            ].map((item) => (
              <div key={item.label} className={`border px-3 py-2.5 ${item.tone}`}>
                <p className="font-display text-xl font-bold">{item.value}</p>
                <p className="font-mono text-[8px] uppercase tracking-[0.1em] opacity-70">{item.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-start gap-2 border border-line bg-canvas p-3">
            <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            <p className="text-[10.5px] leading-5 text-ink-muted">
              {missingImages > 0
                ? `${missingImages} product${missingImages === 1 ? "" : "s"} have no imagery. Published products without a primary image fall back to a neutral placeholder.`
                : "All products have at least one image. Draft products remain hidden from the public catalogue until published."}
            </p>
          </div>
          {hasPermission(user, "product:create") ? (
            <Link href="/admin/products/new" className="mt-3 inline-flex h-8 items-center gap-1.5 border border-line px-3 text-[10.5px] font-semibold text-navy-900 hover:bg-slate-50">
              <PackagePlus className="h-3 w-3" /> Add product
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
