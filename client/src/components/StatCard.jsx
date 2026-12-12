const ACCENT_STYLES = {
  blue: "bg-blue-50 text-blue-600 ring-blue-100",
  red: "bg-red-50 text-red-600 ring-red-100",
  emerald: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  amber: "bg-amber-50 text-amber-600 ring-amber-100",
  slate: "bg-slate-100 text-slate-700 ring-slate-200",
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = "blue",
  highlight = false,
}) {
  return (
    <div
      className={`rounded-xl border bg-white p-5 shadow-xs transition-shadow hover:shadow-sm ${
        highlight
          ? "border-blue-200 ring-1 ring-blue-100"
          : "border-slate-200/90"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            {title}
          </p>
          <p className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1.5 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 ${
              ACCENT_STYLES[accent] ?? ACCENT_STYLES.blue
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
