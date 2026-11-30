import Link from "next/link";
import { CheckCircle2, Plus, ShieldCheck, UserCog, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePagePermission } from "@/lib/authz";
import { hasPermission } from "@/lib/auth-user";
import { formatDateTime, cn, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Staff & permissions" };

const NOTICES: Record<string, string> = {
  created: "Staff account created.",
  updated: "Staff account updated.",
};

export default async function AdminStaffPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const user = await requirePagePermission("user:view");
  const { notice } = await searchParams;

  const [staff, roles] = await Promise.all([
    prisma.user.findMany({
      orderBy: [{ isActive: "desc" }, { name: "asc" }],
      include: {
        roles: { include: { role: true } },
        _count: { select: { permissionOverrides: true, assignedEnquiries: true } },
      },
    }),
    prisma.role.findMany({
      orderBy: { rank: "asc" },
      include: { _count: { select: { users: true, permissions: true } } },
    }),
  ]);

  const canCreate = hasPermission(user, "user:create");
  const canEdit = hasPermission(user, "user:edit");

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-faint">Team &amp; access</p>
          <h1 className="mt-1 font-display text-[26px] font-bold tracking-tight text-navy-900">Staff &amp; permissions</h1>
          <p className="mt-1 text-[11.5px] text-ink-muted">Accounts, assigned roles and per-user overrides. All access is verified server-side.</p>
        </div>
        {canCreate ? (
          <Link href="/admin/staff/new" className="inline-flex h-9 items-center gap-1.5 bg-signal px-3.5 text-[11.5px] font-semibold text-white hover:bg-signal-strong">
            <Plus className="h-3.5 w-3.5" /> Invite staff
          </Link>
        ) : null}
      </div>

      {notice && NOTICES[notice] ? (
        <div className="flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11.5px] text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5" /> {NOTICES[notice]}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Total accounts", value: staff.length, icon: Users },
          { label: "Active staff", value: staff.filter((person) => person.isActive).length, icon: ShieldCheck },
          { label: "Defined roles", value: roles.length, icon: UserCog },
        ].map((item) => (
          <div key={item.label} className="admin-card flex items-center justify-between px-4 py-3">
            <div>
              <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-faint">{item.label}</p>
              <p className="mt-0.5 font-display text-xl font-bold text-navy-900">{item.value}</p>
            </div>
            <item.icon className="h-4 w-4 text-ink-faint" />
          </div>
        ))}
      </div>

      <div className="admin-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">Accounts</p>
          <span className="font-mono text-[8.5px] uppercase tracking-wide text-ink-faint">Owner-controlled overrides</span>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table min-w-[820px]">
            <thead>
              <tr>
                <th>Staff member</th>
                <th>Role</th>
                <th>Department</th>
                <th>Status</th>
                <th>Overrides</th>
                <th>Last sign-in</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((person) => {
                const primaryRole = person.roles.sort((a, b) => a.role.rank - b.role.rank)[0]?.role;
                return (
                  <tr key={person.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-800 font-display text-[9px] font-semibold text-white">{initials(person.name)}</span>
                        <div>
                          <p className="text-[11.5px] font-medium text-navy-900">{person.name}{person.id === user.id ? <span className="ml-1.5 font-mono text-[7.5px] uppercase tracking-wide text-signal">You</span> : null}</p>
                          <p className="text-[9.5px] text-ink-faint">{person.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="border border-navy-800/15 bg-navy-800/[0.04] px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-wide text-navy-800">{primaryRole?.name ?? "No role"}</span>
                    </td>
                    <td className="text-[10.5px] text-ink-muted">{person.department ?? "—"}<br /><span className="text-[9px] text-ink-faint">{person.jobTitle ?? ""}</span></td>
                    <td>
                      <span className={cn("status-pill", person.isActive ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-100 text-slate-500")}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" /> {person.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="font-mono text-[10px] text-ink-muted">
                      {person._count.permissionOverrides > 0 ? <span className="text-amber-700">{person._count.permissionOverrides}</span> : "—"}
                    </td>
                    <td className="font-mono text-[9px] text-ink-faint">{person.lastLoginAt ? formatDateTime(person.lastLoginAt) : "Never"}</td>
                    <td className="text-right">
                      {canEdit ? (
                        <Link href={`/admin/staff/${person.id}`} className="inline-flex h-7 items-center border border-line bg-white px-2.5 text-[10px] font-medium text-navy-900 hover:bg-slate-50">Manage</Link>
                      ) : (
                        <span className="font-mono text-[8px] uppercase tracking-wide text-ink-faint">View only</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {roles.map((role) => (
          <div key={role.id} className="admin-card p-3.5">
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-semibold text-navy-900">{role.name}</p>
              <span className="font-mono text-[8px] text-ink-faint">rank {role.rank}</span>
            </div>
            <p className="mt-1 line-clamp-2 text-[9.5px] leading-4 text-ink-faint">{role.description}</p>
            <div className="mt-2 flex items-center justify-between border-t border-line pt-2 font-mono text-[8px] uppercase tracking-wide text-ink-muted">
              <span>{role._count.permissions} permissions</span>
              <span>{role._count.users} users</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
