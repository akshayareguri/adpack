import { useCallback, useEffect, useRef, useState } from "react";
import {
  Clock,
  Cpu,
  Hourglass,
  IndianRupee,
  Percent,
  Play,
  Zap,
} from "lucide-react";
import { optimizeAds } from "../api/adpackApi.js";
import SelectedAdsTable from "../components/SelectedAdsTable.jsx";
import StatCard from "../components/StatCard.jsx";
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
} from "../components/StatusFeedback.jsx";
import UtilizationBar from "../components/UtilizationBar.jsx";
import { useAdPlanner } from "../context/AdPlannerContext.jsx";
import { LABELS } from "../labels.js";
import { validateBreakLength } from "../utils/validation.js";

export default function OptimizerPage() {
  const {
    campaigns,
    budget,
    setBudget,
    isBootstrapping,
    bootstrapError,
    loadInitialData,
  } = useAdPlanner();

  const [budgetInput, setBudgetInput] = useState(String(budget));
  const [algorithm, setAlgorithm] = useState("dp");
  const [formError, setFormError] = useState(null);
  const [apiError, setApiError] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState(null);
  const lastRunRef = useRef(null);

  useEffect(() => {
    setBudgetInput(String(budget));
  }, [budget]);

  const executeOptimize = useCallback(
    async (targetBudget, targetAlgo) => {
      if (isBootstrapping) return;

      const validation = validateBreakLength(targetBudget, campaigns.length);
      if (!validation.valid) {
        setFormError(validation.error);
        return;
      }

      lastRunRef.current = {
        budget: validation.value,
        algorithm: targetAlgo,
        campaigns,
      };
      setFormError(null);
      setApiError(null);
      setIsRunning(true);

      try {
        const data = await optimizeAds({
          budget: validation.value,
          campaigns,
          algorithm: targetAlgo,
        });
        setResult(data);
        if (validation.value !== budget) {
          setBudget(validation.value);
        }
      } catch (err) {
        setApiError(err.message);
      } finally {
        setIsRunning(false);
      }
    },
    [budget, campaigns, isBootstrapping, setBudget]
  );

  useEffect(() => {
    const prev = lastRunRef.current;
    if (
      prev &&
      prev.budget === budget &&
      prev.algorithm === algorithm &&
      prev.campaigns === campaigns
    ) {
      return;
    }
    executeOptimize(budget, algorithm);
  }, [campaigns, algorithm, budget, executeOptimize]);

  const handleSelectAlgorithm = (nextAlgo) => {
    setAlgorithm(nextAlgo);
    executeOptimize(budgetInput, nextAlgo);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    executeOptimize(budgetInput, algorithm);
  };

  if (isBootstrapping) {
    return <LoadingState message="Loading optimizer..." />;
  }

  if (bootstrapError) {
    return (
      <ErrorBanner
        message={bootstrapError}
        onRetry={() => loadInitialData({ resetBudget: true })}
      />
    );
  }

  const activeAlgoMeta =
    LABELS.algorithms[result?.algorithm ?? algorithm] ?? LABELS.algorithms.dp;

  return (
    <div className="space-y-6">
      {/* Configuration panel */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-4">
            <label
              htmlFor="optimizer-budget"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              {LABELS.fields.budget}
            </label>
            <input
              id="optimizer-budget"
              type="number"
              min="0"
              max="100000"
              step="1"
              value={budgetInput}
              onChange={(e) => {
                setBudgetInput(e.target.value);
                if (formError) setFormError(null);
              }}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-medium tabular-nums focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="lg:col-span-5">
            <span className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Algorithm
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleSelectAlgorithm("dp")}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors ${
                  algorithm === "dp"
                    ? "border-blue-600 bg-blue-50 text-blue-700 ring-1 ring-blue-600"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Cpu className="h-4 w-4" />
                <span>{LABELS.algorithms.dp.shortName}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectAlgorithm("greedy")}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors ${
                  algorithm === "greedy"
                    ? "border-red-600 bg-red-50 text-red-700 ring-1 ring-red-600"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Zap className="h-4 w-4" />
                <span>{LABELS.algorithms.greedy.shortName}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-3">
            <button
              type="submit"
              disabled={isRunning}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 disabled:opacity-60"
            >
              <Play className="h-4 w-4" />
              {isRunning ? "Optimizing..." : "Run Optimizer"}
            </button>
          </div>
        </div>

        {formError && (
          <p className="mt-3 text-xs font-medium text-red-600">{formError}</p>
        )}
      </form>

      <ErrorBanner
        message={apiError}
        onRetry={() => executeOptimize(budgetInput, algorithm)}
      />

      {campaigns.length === 0 ? (
        <EmptyState
          title={`No ${LABELS.entities.plural} available to optimize`}
          description={`Add ${LABELS.entities.plural} in ${LABELS.nav.ads} before running the optimizer.`}
        />
      ) : isRunning && !result ? (
        <LoadingState message={`Running ${activeAlgoMeta.name}...`} />
      ) : result ? (
        <div className="space-y-6">
          {/* Algorithm identity banner */}
          <div
            className={`flex flex-col gap-2 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
              result.algorithm === "dp"
                ? "border-blue-200 bg-blue-50/70"
                : "border-red-200 bg-red-50/70"
            }`}
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-slate-900">
                  Algorithm Used: {activeAlgoMeta.name}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    result.algorithm === "dp"
                      ? "bg-blue-600 text-white"
                      : "bg-red-600 text-white"
                  }`}
                >
                  {activeAlgoMeta.badge}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {activeAlgoMeta.description}
              </p>
            </div>
            <div className="text-xs font-medium text-slate-700 tabular-nums">
              {LABELS.fields.selectedCampaigns}:{" "}
              <strong>{result.selectedCount}</strong> / {campaigns.length}
            </div>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title={LABELS.fields.revenue}
              value={`₹${result.totalRevenue}L`}
              subtitle="Total generated revenue"
              icon={IndianRupee}
              accent={result.algorithm === "dp" ? "blue" : "red"}
              highlight
            />
            <StatCard
              title={LABELS.fields.totalCost}
              value={`${result.totalCost} sec`}
              subtitle={`Out of ${result.budget} sec available`}
              icon={Clock}
              accent="slate"
            />
            <StatCard
              title={LABELS.fields.unusedBudget}
              value={`${result.unusedBudget} sec`}
              subtitle="Remaining airtime"
              icon={Hourglass}
              accent="amber"
            />
            <StatCard
              title={LABELS.fields.budgetUtilization}
              value={`${result.budgetUtilization}%`}
              subtitle={`${result.selectedCount} ${LABELS.entities.plural} scheduled`}
              icon={Percent}
              accent="emerald"
            />
          </div>

          <UtilizationBar
            budget={result.budget}
            totalCost={result.totalCost}
            unusedBudget={result.unusedBudget}
            budgetUtilization={result.budgetUtilization}
            accent={result.algorithm === "dp" ? "blue" : "red"}
          />

          <div className="space-y-2.5">
            <h3 className="text-base font-semibold text-slate-900">
              {LABELS.fields.selectedCampaigns}
            </h3>
            <SelectedAdsTable
              selectedCampaigns={result.selectedCampaigns}
              totalCost={result.totalCost}
              totalRevenue={result.totalRevenue}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
