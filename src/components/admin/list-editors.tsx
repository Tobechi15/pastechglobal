"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

type SpecRow = { label: string; value: string; unit?: string | null };

export function SpecificationsEditor({ initial }: { initial: SpecRow[] }) {
  const [rows, setRows] = useState<SpecRow[]>(() =>
    initial.length
      ? initial.map((row) => ({
          label: row.label,
          value: [row.value, row.unit].filter(Boolean).join(" "),
          unit: "",
        }))
      : [{ label: "", value: "", unit: "" }],
  );

  const update = (index: number, patch: Partial<SpecRow>) => {
    setRows((current) => current.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  };

  return (
    <div>
      <input type="hidden" name="specifications" value={JSON.stringify(rows.filter((row) => row.label.trim() && row.value.trim()))} />
      <div className="space-y-2">
        {rows.map((row, index) => (
          <div key={index} className="flex items-start gap-2">
            <input
              value={row.label}
              onChange={(event) => update(index, { label: event.target.value })}
              placeholder="Property (e.g. NLGI grade)"
              aria-label={`Specification ${index + 1} label`}
              className="admin-input h-9 flex-1 text-[11.5px]"
            />
            <input
              value={row.value}
              onChange={(event) => update(index, { value: event.target.value })}
              placeholder="Value (e.g. 2 or 16 kg)"
              aria-label={`Specification ${index + 1} value`}
              className="admin-input h-9 flex-1 text-[11.5px]"
            />
            <button
              type="button"
              onClick={() => setRows((current) => current.filter((_, i) => i !== index))}
              aria-label="Remove specification"
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-line text-ink-faint hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setRows((current) => [...current, { label: "", value: "", unit: "" }])}
        className="mt-2 inline-flex h-8 items-center gap-1.5 border border-line bg-white px-2.5 text-[10.5px] font-medium text-navy-900 hover:bg-slate-50"
      >
        <Plus className="h-3 w-3" /> Add specification
      </button>
    </div>
  );
}

type VariationRow = {
  size: string;
  packagingType?: string | null;
  availability: string;
  leadTime?: string | null;
};

const AVAILABILITY_OPTIONS = [
  { value: "IN_STOCK", label: "In stock" },
  { value: "BULK_ORDER", label: "Bulk order" },
  { value: "MADE_TO_ORDER", label: "Made to order" },
  { value: "DISCONTINUED", label: "Discontinued" },
];

export function VariationsEditor({ initial }: { initial: VariationRow[] }) {
  const [rows, setRows] = useState<VariationRow[]>(
    initial.length ? initial : [{ size: "", packagingType: "", availability: "IN_STOCK", leadTime: "" }],
  );

  const update = (index: number, patch: Partial<VariationRow>) => {
    setRows((current) => current.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  };

  return (
    <div>
      <input
        type="hidden"
        name="variations"
        value={JSON.stringify(
          rows
            .filter((row) => row.size.trim())
            .map((row) => ({
              size: row.size,
              packagingType: row.packagingType || null,
              availability: row.availability,
              leadTime: row.leadTime || null,
              isActive: true,
            })),
        )}
      />
      <div className="space-y-2">
        {rows.map((row, index) => (
          <div key={index} className="grid grid-cols-[1fr_1fr_0.8fr_1fr_auto] items-start gap-2">
            <input
              value={row.size}
              onChange={(event) => update(index, { size: event.target.value })}
              placeholder="Size (e.g. 16 kg)"
              aria-label={`Variation ${index + 1} size`}
              className="admin-input h-9 text-[11.5px]"
            />
            <input
              value={row.packagingType ?? ""}
              onChange={(event) => update(index, { packagingType: event.target.value })}
              placeholder="Packaging type"
              aria-label={`Variation ${index + 1} packaging`}
              className="admin-input h-9 text-[11.5px]"
            />
            <select
              value={row.availability}
              onChange={(event) => update(index, { availability: event.target.value })}
              aria-label={`Variation ${index + 1} availability`}
              className="admin-input h-9 text-[11px]"
            >
              {AVAILABILITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            <input
              value={row.leadTime ?? ""}
              onChange={(event) => update(index, { leadTime: event.target.value })}
              placeholder="Lead time"
              aria-label={`Variation ${index + 1} lead time`}
              className="admin-input h-9 text-[11.5px]"
            />
            <button
              type="button"
              onClick={() => setRows((current) => current.filter((_, i) => i !== index))}
              aria-label="Remove variation"
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-line text-ink-faint hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setRows((current) => [...current, { size: "", packagingType: "", availability: "IN_STOCK", leadTime: "" }])}
        className="mt-2 inline-flex h-8 items-center gap-1.5 border border-line bg-white px-2.5 text-[10.5px] font-medium text-navy-900 hover:bg-slate-50"
      >
        <Plus className="h-3 w-3" /> Add variation
      </button>
    </div>
  );
}
