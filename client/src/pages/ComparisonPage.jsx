import { useCallback, useEffect, useRef, useState } from "react";
import {
  Award,
  GitCompare,
  IndianRupee,
  Info,
  Play,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { compareAlgorithms } from "../api/adpackApi.js";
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

export default function ComparisonPage() {
  const {
    campaigns,
    budget,
    setBudget,
    isBootstrapping,
    bootstrapError,
    loadInitialData,
  } = useAdPlanner();

  const [budgetInput, setBudgetInput] = useState(String(budget));
  const [formError, setFormError] = useState(null);
  const [apiError, setApiError] = useState(null);
  const [isComparing, setIsComparing] = useState(false);
  const [comparisonData, setComparisonData] = useState(null);
  const lastComparedRef = useRef(null);

  useEffect(() => {
    setBudgetInput(String(budget));
  }, [budget]);

  const executeCompare = useCallback(
    async (targetBudget) => {
      if (isBootstrapping) return;

      const validation = validateBreakLength(targetBudget, campaigns.length);
      if (!validation.valid) {
        setFormError(validation.error);
        return;
      }

      lastComparedRef.current = {
        budget: validation.value,
        campaigns,
      };
      setFormError(null);
      setApiError(null);
      setIsComparing(true);

      try {
        const data = await compareAlgorithms({
          budget: validation.value,
          campaigns,
        });
        setComparisonData(data);
        if (validation.value !== budget) {
          setBudget(validation.value);
        }
      } catch (err) {
        setApiError(err.message);
      } finally {
        setIsComparing(false);
      }
    },
    [budget, campaigns, isBootstrapping, setBudget]
  );

  useEffect(() => {
    const prev = lastComparedRef.current;
    if (prev && prev.budget === budget && prev.campaigns === campaigns) {
      return;
    }
    executeCompare(budget);
  }, [budget, campaigns, executeCompare]);

  const handleSubmit = (event) => {
    event.preventDefault();
    executeCompare(budgetInput);
  };

  if (isBootstrapping) {
    return <LoadingState message="Loading comparison workspace..." />;
  }

  if (bootstrapError) {
    return (
      <ErrorBanner
        message={bootstrapError}
        onRetry={() => loadInitialData({ resetBudget: true })}
      />
    );
  }

  const greedy = comparisonData?.greedy;
  const dp = comparisonData?.dp;
  const summary = comparisonData?.comparison;

  const chartData = comparisonData
    ? [
        {
          algorithm: LABELS.algorithms.greedy.shortName,
          revenue: greedy.totalRevenue,
          fill: "#DC2626",
        },
        {
          algorithm: LABELS.algorithms.dp.shortName,
          revenue: dp.totalRevenue,
          fill: "#2563EB",
        },
      ]
    : [];

  const improvementDisplay =
    summary?.percentageImprovement === null ||
    summary?.percentageImprovement === undefined
      ? LABELS.common.notAvailable
      : `${summary.percentageImprovement}%`;

  const winnerLabel =
    summary?.optimalAlgorithm === "dp"
      ? LABELS.algorithms.dp.name
      : LABELS.algorithms.tie.name;

  const isTie =
    summary?.revenueDifference === 0 || summary?.optimalAlgorithm === "tie";
  const comparisonBannerMessage = summary
    ? isTie
      ? LABELS.comparison.tieBanner
      : LABELS.comparison.dpAdvantageBanner(
          summary.revenueDifference,
          improvementDisplay
        )
    : null;

  return (
    <div className="space-y-6">
      {/* Van weight limit bar */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="w-full sm:max-w-xs">
          <label
            htmlFor="compare-budget"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            {LABELS.fields.budget}
          </label>
          <input
            id="compare-budget"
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
          {formError && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {formError}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isComparing}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 disabled:opacity-60"
        >
          <Play className="h-4 w-4" />
          {isComparing ? "Comparing..." : "Compare Algorithms"}
        </button>
      </form>

      <ErrorBanner
        message={apiError}
        onRetry={() => executeCompare(budgetInput)}
      />

      {campaigns.length === 0 ? (
        <EmptyState
          title={`No ${LABELS.entities.plural} available`}
          description={`Add ${LABELS.entities.plural} in ${LABELS.nav.ads} to compare Greedy vs. DP.`}
        />
      ) : isComparing && !comparisonData ? (
        <LoadingState message="Comparing Greedy and 0/1 Knapsack DP..." />
      ) : comparisonData ? (
        <div className="space-y-6">
          {/* Summary KPI cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              title={LABELS.comparison.revenueDifference}
              value={`${summary.revenueDifference >= 0 ? "+" : ""}₹${summary.revenueDifference}`}
              subtitle={`DP: ₹${dp.totalRevenue} vs. Greedy: ₹${greedy.totalRevenue}`}
              icon={IndianRupee}
              accent={summary.revenueDifference > 0 ? "blue" : "slate"}
              highlight={summary.revenueDifference > 0}
            />
            <StatCard
              title={LABELS.comparison.percentageImprovement}
              value={improvementDisplay}
              subtitle="Relative gain over Greedy"
              icon={TrendingUp}
              accent="emerald"
            />
            <StatCard
              title={LABELS.comparison.optimalAlgorithm}
              value={winnerLabel}
              subtitle={
                summary.optimalAlgorithm === "dp"
                  ? "DP found a strictly higher delivery fee"
                  : "Both algorithms achieved equal delivery fee"
              }
              icon={Award}
              accent={summary.optimalAlgorithm === "dp" ? "red" : "slate"}
            />
          </div>

          {/* Revenue comparison bar chart */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center gap-2">
              <GitCompare className="h-4 w-4 text-blue-600" />
              <h3 className="text-base font-semibold text-slate-900">
                {LABELS.comparison.chartTitle}
              </h3>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 24, left: 8, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="algorithm"
                    tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }}
                  />
                  <YAxis
                    tick={{ fill: "#475569", fontSize: 12 }}
                    tickFormatter={(value) => `₹${value}`}
                  />
                  <Tooltip
                    formatter={(value) => [`₹${value}`, LABELS.fields.revenue]}
                    contentStyle={{
                      borderRadius: "0.75rem",
                      borderColor: "#E2E8F0",
                    }}
                  />
                  <Bar dataKey="revenue" radius={[8, 8, 0, 0]} maxBarSize={96}>
                    {chartData.map((entry) => (
                      <Cell key={entry.algorithm} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Comparison outcome banner */}
          {comparisonBannerMessage && (
            <div
              role="status"
              className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 text-sm ${
                isTie
                  ? "border-slate-200 bg-slate-100/90 text-slate-800"
                  : "border-blue-200 bg-blue-50 text-blue-900"
              }`}
            >
              <Info
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  isTie ? "text-slate-600" : "text-blue-600"
                }`}
              />
              <span className="font-medium">{comparisonBannerMessage}</span>
            </div>
          )}

          {/* Side-by-side results */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Greedy side */}
            <div className="space-y-4 rounded-2xl border border-red-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="inline-flex rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700 ring-1 ring-red-200">
                    {LABELS.algorithms.greedy.badge}
                  </span>
                  <h3 className="mt-1.5 text-base font-bold text-slate-900">
                    {LABELS.algorithms.greedy.name}
                  </h3>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">
                    {LABELS.fields.revenue}
                  </p>
                  <p className="text-xl font-bold text-red-600 tabular-nums">
                    ₹{greedy.totalRevenue}
                  </p>
                </div>
              </div>

              <UtilizationBar
                budget={comparisonData.budget}
                totalCost={greedy.totalCost}
                unusedBudget={greedy.unusedBudget}
                budgetUtilization={greedy.budgetUtilization}
                accent="red"
              />

              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {LABELS.fields.selectedCampaigns} ({greedy.selectedCount})
                </h4>
                <SelectedAdsTable
                  selectedCampaigns={greedy.selectedCampaigns}
                  totalCost={greedy.totalCost}
                  totalRevenue={greedy.totalRevenue}
                />
              </div>
            </div>

            {/* DP side */}
            <div className="space-y-4 rounded-2xl border border-blue-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-blue-200">
                    {LABELS.algorithms.dp.badge}
                  </span>
                  <h3 className="mt-1.5 text-base font-bold text-slate-900">
                    {LABELS.algorithms.dp.name}
                  </h3>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">
                    {LABELS.fields.revenue}
                  </p>
                  <p className="text-xl font-bold text-blue-600 tabular-nums">
                    ₹{dp.totalRevenue}
                  </p>
                </div>
              </div>

              <UtilizationBar
                budget={comparisonData.budget}
                totalCost={dp.totalCost}
                unusedBudget={dp.unusedBudget}
                budgetUtilization={dp.budgetUtilization}
                accent="blue"
              />

              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {LABELS.fields.selectedCampaigns} ({dp.selectedCount})
                </h4>
                <SelectedAdsTable
                  selectedCampaigns={dp.selectedCampaigns}
                  totalCost={dp.totalCost}
                  totalRevenue={dp.totalRevenue}
                />
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
