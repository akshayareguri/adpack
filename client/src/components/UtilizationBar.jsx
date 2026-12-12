import { LABELS } from "../labels.js";

export default function UtilizationBar({
  budget,
  totalCost,
  unusedBudget,
  budgetUtilization,
  accent = "blue",
}) {
  const clamped = Math.max(0, Math.min(100, Number(budgetUtilization) || 0));
  const barColor =
    accent === "red"
      ? "bg-gradient-to-r from-red-500 to-red-600"
      : "bg-gradient-to-r from-blue-600 to-indigo-600";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-medium text-slate-700">
          {LABELS.fields.budgetUtilization}
        </span>
        <span className="font-bold text-slate-900 tabular-nums">
          {clamped}%
        </span>
      </div>
      <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span className="tabular-nums">
          {LABELS.fields.totalCost}:{" "}
          <strong className="text-slate-700">{totalCost}</strong> / {budget}
        </span>
        <span className="tabular-nums">
          {LABELS.fields.unusedBudget}:{" "}
          <strong className="text-slate-700">{unusedBudget}</strong>
        </span>
      </div>
    </div>
  );
}
