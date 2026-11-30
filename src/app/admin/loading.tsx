export default function AdminLoading() {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true" aria-label="Loading admin view">
      <div className="space-y-2">
        <div className="h-2.5 w-24 rounded bg-slate-200" />
        <div className="h-7 w-64 rounded bg-slate-200" />
        <div className="h-3 w-80 rounded bg-slate-100" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-[92px] rounded border border-line bg-white" />
        ))}
      </div>
      <div className="h-[320px] rounded border border-line bg-white" />
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="h-[240px] rounded border border-line bg-white" />
        <div className="h-[240px] rounded border border-line bg-white" />
      </div>
    </div>
  );
}
