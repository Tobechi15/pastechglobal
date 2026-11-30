import { cn } from "@/lib/utils";

const TONES: Record<string, string> = {
  NEW: "border-signal/25 bg-signal-soft text-signal",
  PENDING: "border-amber-200 bg-amber-50 text-amber-700",
  CONTACTED: "border-violet-200 bg-violet-50 text-violet-700",
  QUOTATION_SENT: "border-cyan-200 bg-cyan-50 text-cyan-700",
  COMPLETED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  REJECTED: "border-slate-200 bg-slate-100 text-slate-500",
  PUBLISHED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  DRAFT: "border-slate-200 bg-slate-100 text-slate-600",
  ARCHIVED: "border-amber-200 bg-amber-50 text-amber-700",
  IN_STOCK: "border-emerald-200 bg-emerald-50 text-emerald-700",
  BULK_ORDER: "border-amber-200 bg-amber-50 text-amber-700",
  MADE_TO_ORDER: "border-blue-200 bg-blue-50 text-blue-700",
  DISCONTINUED: "border-slate-200 bg-slate-100 text-slate-500",
};

const LABELS: Record<string, string> = {
  QUOTATION_SENT: "Quotation sent",
  IN_STOCK: "In stock",
  BULK_ORDER: "Bulk order",
  MADE_TO_ORDER: "Made to order",
};

export function StatusBadge({ status, dot = true, className }: { status: string; dot?: boolean; className?: string }) {
  return (
    <span className={cn("status-pill", TONES[status] ?? "border-line bg-slate-50 text-ink-muted", className)}>
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" /> : null}
      {LABELS[status] ?? status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}
