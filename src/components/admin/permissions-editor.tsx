"use client";

import { useState } from "react";
import { Check, Minus, ShieldAlert, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

type PermissionItem = { key: string; label: string; group: string };

export function PermissionsEditor({
  permissions,
  rolePermissionsByRole,
  selectedRoleId,
  initialOverrides,
  editable,
}: {
  permissions: PermissionItem[];
  rolePermissionsByRole: Record<string, string[]>;
  selectedRoleId: string;
  initialOverrides: Record<string, boolean>;
  editable: boolean;
}) {
  const [overrides, setOverrides] = useState<Record<string, "allow" | "deny">>(
    Object.fromEntries(Object.entries(initialOverrides).map(([key, allowed]) => [key, allowed ? "allow" : "deny"])),
  );

  const rolePermissions = new Set(rolePermissionsByRole[selectedRoleId] ?? []);
  const groups = Array.from(new Set(permissions.map((permission) => permission.group)));

  const setOverride = (key: string, value: "allow" | "deny" | "inherit") => {
    setOverrides((current) => {
      const next = { ...current };
      if (value === "inherit") delete next[key];
      else next[key] = value;
      return next;
    });
  };

  return (
    <div>
      {editable ? <input type="hidden" name="overrides" value={JSON.stringify(overrides)} /> : null}
      <div className="mb-3 flex items-start gap-2 border border-line bg-canvas px-3 py-2">
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
        <p className="text-[10px] leading-5 text-ink-muted">
          Role permissions are inherited automatically. {editable ? "An explicit allow adds a permission; an explicit deny always wins." : "Only the owner can customise individual overrides."}
        </p>
      </div>

      <div className="space-y-3">
        {groups.map((group) => {
          const items = permissions.filter((permission) => permission.group === group);
          const overrideCount = items.filter((permission) => overrides[permission.key]).length;
          return (
            <details key={group} open className="group border border-line bg-white">
              <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2.5">
                <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-navy-900">{group}</span>
                <span className="font-mono text-[8px] uppercase tracking-wide text-ink-faint">{items.length} permissions{overrideCount ? ` · ${overrideCount} override${overrideCount === 1 ? "" : "s"}` : ""}</span>
              </summary>
              <div className="divide-y divide-line border-t border-line">
                {items.map((permission) => {
                  const override = overrides[permission.key];
                  const inherited = rolePermissions.has(permission.key);
                  const effective = override === "allow" ? true : override === "deny" ? false : inherited;
                  return (
                    <div key={permission.key} className="flex flex-col gap-2 px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-[10.5px] font-medium text-navy-900">{permission.label}</p>
                        <p className="font-mono text-[8px] text-ink-faint">{permission.key} · {effective ? "effective" : "not granted"}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <span className={cn("mr-1 inline-flex h-4 w-4 items-center justify-center rounded-full", effective ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400")}>
                          {effective ? <Check className="h-2.5 w-2.5" /> : <Minus className="h-2.5 w-2.5" />}
                        </span>
                        {(["inherit", "allow", "deny"] as const).map((value) => {
                          const active = value === "inherit" ? !override : override === value;
                          return (
                            <button
                              key={value}
                              type="button"
                              disabled={!editable}
                              onClick={() => setOverride(permission.key, value)}
                              className={cn(
                                "h-6 border px-2 font-mono text-[8px] uppercase tracking-wide transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                                active
                                  ? value === "allow"
                                    ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                                    : value === "deny"
                                      ? "border-red-300 bg-red-50 text-red-600"
                                      : "border-navy-800 bg-navy-900 text-white"
                                  : "border-line bg-white text-ink-muted hover:bg-slate-50",
                              )}
                            >
                              {value}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </details>
          );
        })}
      </div>

      <p className="mt-2 inline-flex items-center gap-1.5 text-[9.5px] text-ink-faint">
        <ShieldCheck className="h-3 w-3 text-emerald-600" /> Permissions are enforced on the server for every action — not just hidden in the UI.
      </p>
    </div>
  );
}
