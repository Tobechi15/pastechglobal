"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Save, ShieldCheck, UserRound } from "lucide-react";
import { createStaff, updateStaff } from "@/app/actions/staff";
import { PermissionsEditor } from "@/components/admin/permissions-editor";

type Role = { id: string; name: string; slug: string; description: string | null };
type Permission = { key: string; label: string; group: string };

export type StaffInitial = {
  id: string;
  name: string;
  email: string;
  jobTitle: string;
  department: string;
  phone: string;
  roleId: string;
  isActive: boolean;
  overrides: Record<string, boolean>;
};

export function StaffForm({
  roles,
  permissions,
  rolePermissionsByRole,
  initial,
  canManageOverrides,
  saved,
}: {
  roles: Role[];
  permissions: Permission[];
  rolePermissionsByRole: Record<string, string[]>;
  initial?: StaffInitial;
  canManageOverrides: boolean;
  saved?: boolean;
}) {
  const isEdit = Boolean(initial);
  const [state, formAction, pending] = useActionState(isEdit ? updateStaff : createStaff, { status: "idle" });
  const [roleId, setRoleId] = useState(initial?.roleId ?? roles[0]?.id ?? "");
  const selectedRole = roles.find((role) => role.id === roleId);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/admin/staff" className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-faint hover:text-navy-900">
            <ArrowLeft className="h-3 w-3" /> Staff &amp; permissions
          </Link>
          <h1 className="mt-1.5 font-display text-[26px] font-bold tracking-tight text-navy-900">{isEdit ? initial!.name : "Invite staff member"}</h1>
          <p className="mt-1 text-[11.5px] text-ink-muted">{isEdit ? `${initial!.email} · access is enforced server-side` : "Create a staff account with a role and minimum password length of 10 characters."}</p>
        </div>
        <button type="submit" form="staff-form" disabled={pending} className="inline-flex h-9 items-center gap-1.5 bg-signal px-4 text-[11.5px] font-semibold text-white hover:bg-signal-strong disabled:opacity-60">
          <Save className="h-3.5 w-3.5" /> {pending ? "Saving…" : isEdit ? "Save changes" : "Create staff account"}
        </button>
      </div>

      {saved ? (
        <div className="flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11.5px] text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5" /> Staff record updated.
        </div>
      ) : null}
      {state.status === "error" && state.message ? (
        <div className="flex items-start gap-2 border border-red-200 bg-red-50 px-3 py-2.5 text-[11.5px] text-red-700">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {state.message}
        </div>
      ) : null}

      <form id="staff-form" action={formAction} className="grid gap-4 xl:grid-cols-[1fr_360px]">
        {isEdit ? <input type="hidden" name="userId" value={initial!.id} /> : null}

        <div className="space-y-4">
          <section className="admin-card">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <UserRound className="h-3.5 w-3.5 text-ink-faint" />
              <h2 className="text-[12.5px] font-semibold text-navy-900">Staff details</h2>
            </div>
            <div className="grid gap-4 p-4 sm:grid-cols-2">
              <div>
                <label htmlFor="staff-name" className="field-label">Full name *</label>
                <input id="staff-name" name="name" required defaultValue={initial?.name} maxLength={120} className="admin-input" />
                {state.errors?.name ? <p className="mt-1 text-[10px] text-red-600">{state.errors.name[0]}</p> : null}
              </div>
              <div>
                <label htmlFor="staff-email" className="field-label">Email *</label>
                <input id="staff-email" name="email" type="email" required={!isEdit} readOnly={isEdit} defaultValue={initial?.email} maxLength={200} className="admin-input read-only:bg-slate-50 read-only:text-ink-muted" />
                {isEdit ? <p className="mt-1 font-mono text-[8.5px] uppercase tracking-wide text-ink-faint">Email changes require a new account</p> : null}
                {state.errors?.email ? <p className="mt-1 text-[10px] text-red-600">{state.errors.email[0]}</p> : null}
              </div>
              <div>
                <label htmlFor="staff-job" className="field-label">Job title</label>
                <input id="staff-job" name="jobTitle" defaultValue={initial?.jobTitle} maxLength={120} className="admin-input" />
              </div>
              <div>
                <label htmlFor="staff-department" className="field-label">Department</label>
                <input id="staff-department" name="department" defaultValue={initial?.department} maxLength={120} className="admin-input" />
              </div>
              <div>
                <label htmlFor="staff-phone" className="field-label">Phone</label>
                <input id="staff-phone" name="phone" defaultValue={initial?.phone} maxLength={60} className="admin-input" />
              </div>
              <div>
                <label htmlFor="staff-role" className="field-label">Role *</label>
                <select
                  id="staff-role"
                  name="roleId"
                  required
                  value={roleId}
                  onChange={(event) => setRoleId(event.target.value)}
                  className="admin-input"
                >
                  {roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
                </select>
                {selectedRole?.description ? <p className="mt-1 text-[9px] leading-4 text-ink-faint">{selectedRole.description}</p> : null}
              </div>
            </div>
          </section>

          <section className="admin-card">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <KeyRound className="h-3.5 w-3.5 text-ink-faint" />
              <h2 className="text-[12.5px] font-semibold text-navy-900">{isEdit ? "Reset password" : "Initial password"}</h2>
            </div>
            <div className="p-4">
              <label htmlFor="newPassword" className="field-label">{isEdit ? "New password (optional)" : "Password *"}</label>
              <input
                id="newPassword"
                name={isEdit ? "newPassword" : "password"}
                type="password"
                required={!isEdit}
                minLength={10}
                autoComplete="new-password"
                className="admin-input max-w-md"
                placeholder="At least 10 characters"
              />
              {state.errors?.password ? <p className="mt-1 text-[10px] text-red-600">{state.errors.password[0]}</p> : null}
              <p className="mt-1.5 text-[9.5px] text-ink-faint">
                {isEdit ? "Leave blank to keep the current password. Resetting signs the user out at their next request." : "Share credentials through a secure channel. Passwords are hashed with bcrypt."}
              </p>
            </div>
          </section>

          <section className="admin-card">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <ShieldCheck className="h-3.5 w-3.5 text-ink-faint" />
              <h2 className="text-[12.5px] font-semibold text-navy-900">Permission overrides</h2>
            </div>
            <div className="p-4">
              <PermissionsEditor
                permissions={permissions}
                rolePermissionsByRole={rolePermissionsByRole}
                selectedRoleId={roleId}
                initialOverrides={initial?.overrides ?? {}}
                editable={canManageOverrides}
              />
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          {isEdit ? (
            <section className="admin-card">
              <div className="border-b border-line px-4 py-3"><h2 className="text-[12.5px] font-semibold text-navy-900">Account status</h2></div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-medium text-navy-900">Active account</p>
                    <p className="text-[9.5px] text-ink-faint">Inactive accounts cannot sign in</p>
                  </div>
                  <input type="checkbox" name="isActive" value="true" defaultChecked={initial!.isActive} className="h-4 w-4 accent-[#2563EB]" />
                </div>
                <div className="mt-4 border-t border-line pt-3 text-[9.5px] leading-5 text-ink-faint">
                  Deactivating a staff member immediately invalidates their session on the next server check. Historical activity and assignment records are retained.
                </div>
              </div>
            </section>
          ) : (
            <section className="admin-card p-4">
              <p className="text-[10px] leading-5 text-ink-muted">
                New accounts are active immediately. The user signs in at <span className="font-mono text-[9.5px] text-signal">/login</span> with the email and password you set here.
              </p>
            </section>
          )}

          <section className="admin-card">
            <div className="border-b border-line px-4 py-3"><h2 className="text-[12.5px] font-semibold text-navy-900">Role baseline</h2></div>
            <div className="p-4">
              <p className="text-[11px] font-semibold text-navy-900">{selectedRole?.name}</p>
              <p className="mt-0.5 text-[9.5px] leading-4 text-ink-faint">{selectedRole?.description}</p>
              <p className="mt-2 font-mono text-[8.5px] uppercase tracking-wide text-ink-faint">{(rolePermissionsByRole[roleId] ?? []).length} inherited permissions</p>
              <div className="mt-2 max-h-[220px] space-y-1 overflow-y-auto">
                {(rolePermissionsByRole[roleId] ?? []).map((key) => (
                  <p key={key} className="border-b border-line/70 py-1 font-mono text-[8.5px] text-ink-muted">{key}</p>
                ))}
              </div>
            </div>
          </section>
        </aside>
      </form>
    </div>
  );
}
