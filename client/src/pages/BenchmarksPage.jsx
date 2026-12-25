import { useCallback, useEffect, useState } from "react";
import { Clock, Info, TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fetchBenchmarkResults } from "../api/adpackApi.js";
import { ErrorBanner, LoadingState } from "../components/StatusFeedback.jsx";
import { LABELS } from "../labels.js";

export default function BenchmarksPage() {
  const [benchmarkData, setBenchmarkData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadBenchmarks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchBenchmarkResults();
      setBenchmarkData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBenchmarks();
  }, [loadBenchmarks]);

  if (isLoading) {
    return <LoadingState message="Loading benchmark measurements..." />;
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={loadBenchmarks} />;
  }

  const results = benchmarkData?.results ?? [];
  const divergenceRates = benchmarkData?.divergenceRates ?? [];
  const budgetScaling = benchmarkData?.budgetScaling ?? [];
  const metadata = benchmarkData?.metadata ?? {};

  const timeChartData = results.map((row) => ({
    label: `${row.campaignCount} ${LABELS.entities.plural}`,
    campaignCount: row.campaignCount,
    greedyAvgMs: Number(row.greedyAvgMs.toFixed(4)),
    dpAvgMs: Number(row.dpAvgMs.toFixed(4)),
  }));

  const revenueChartData = results.map((row) => ({
    name: row.name.replace(/Campaigns?/gi, "Parcels"),
    shortName: row.seed
      ? `Synthetic ${row.campaignCount}`
      : `Greedy-Trap (${row.campaignCount})`,
    greedyRevenue: row.greedyRevenue,
    dpRevenue: row.dpRevenue,
    revenueDifference: row.revenueDifference,
  }));

  const scalingChartData = budgetScaling.map((row) => ({
    budget: row.budget,
    greedyAvgMs: Number(row.greedyAvgMs.toFixed(4)),
    dpAvgMs: Number(row.dpAvgMs.toFixed(4)),
  }));

  return (
    <div className="space-y-6">
      {/* Header & core explanation */}
      <section className="rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-slate-50 p-5 shadow-xs sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Info className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {LABELS.benchmarks.keyTakeawayTitle}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              {LABELS.benchmarks.keyTakeawayBody}
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
              {metadata.nodeVersion && (
                <span className="rounded-md bg-white px-2.5 py-1 ring-1 ring-slate-200">
                  Node: <strong>{metadata.nodeVersion}</strong>
                </span>
              )}
              {metadata.timedRepetitions && (
                <span className="rounded-md bg-white px-2.5 py-1 ring-1 ring-slate-200">
                  Repetitions: <strong>{metadata.timedRepetitions}</strong>{" "}
                  (warmup: {metadata.warmupRuns})
                </span>
              )}
              {metadata.seed && (
                <span className="rounded-md bg-white px-2.5 py-1 ring-1 ring-slate-200">
                  Seed: <strong className="font-mono">{metadata.seed}</strong>
                </span>
              )}
              {metadata.executedAt && (
                <span className="rounded-md bg-white px-2.5 py-1 ring-1 ring-slate-200">
                  Measured:{" "}
                  <strong>
                    {new Date(metadata.executedAt).toLocaleDateString()}
                  </strong>
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Charts: Parcel Count vs Execution Time & Fee Gap */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              {LABELS.benchmarks.timeChartTitle}
            </h3>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={timeChartData}
                margin={{ top: 10, right: 20, left: 4, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#334155", fontSize: 12 }}
                />
                <YAxis tick={{ fill: "#475569", fontSize: 12 }} unit=" ms" />
                <Tooltip
                  formatter={(val) => [`${val} ms`]}
                  contentStyle={{
                    borderRadius: "0.75rem",
                    borderColor: "#E2E8F0",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="greedyAvgMs"
                  name={`${LABELS.algorithms.greedy.shortName} (ms)`}
                  stroke="#DC2626"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="dpAvgMs"
                  name={`${LABELS.algorithms.dp.shortName} (ms)`}
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            DP takes longer as both {LABELS.entities.plural} and{" "}
            {LABELS.fields.budget.toLowerCase()} increase, whereas Greedy stays
            nearly flat across all dataset sizes.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-red-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              {LABELS.benchmarks.revenueChartTitle}
            </h3>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={revenueChartData}
                margin={{ top: 10, right: 20, left: 8, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="shortName"
                  tick={{ fill: "#334155", fontSize: 11 }}
                  interval={0}
                />
                <YAxis
                  tick={{ fill: "#475569", fontSize: 12 }}
                  tickFormatter={(val) => `₹${val}`}
                />
                <Tooltip
                  labelFormatter={(_label, payload) =>
                    payload?.[0]?.payload?.name ?? _label
                  }
                  formatter={(val) => [`₹${val}`]}
                  contentStyle={{
                    borderRadius: "0.75rem",
                    borderColor: "#E2E8F0",
                  }}
                />
                <Legend />
                <Bar
                  dataKey="greedyRevenue"
                  name={LABELS.algorithms.greedy.shortName}
                  fill="#DC2626"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="dpRevenue"
                  name={LABELS.algorithms.dp.shortName}
                  fill="#2563EB"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            DP consistently closes the delivery fee gap where Greedy&apos;s ratio
            heuristic leaves van capacity poorly packed.
          </p>
        </div>
      </section>

      {/* Table 1: Per-dataset comparison */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="text-base font-semibold text-slate-900">
            {LABELS.benchmarks.datasetTableTitle}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Dataset</th>
                <th className="px-4 py-3">{LABELS.entities.pluralTitle}</th>
                <th className="px-4 py-3">{LABELS.fields.budget}</th>
                <th className="px-4 py-3">Greedy Fee</th>
                <th className="px-4 py-3">DP Fee</th>
                <th className="px-4 py-3">Fee Gap</th>
                <th className="px-4 py-3">Greedy Avg</th>
                <th className="px-4 py-3">DP Avg</th>
                <th className="px-4 py-3">Brute Force Check</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {results.map((row) => (
                <tr key={row.name} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">
                      {row.name.replace(/Campaigns?/gi, "Parcels")}
                    </div>
                    <div className="max-w-xs text-xs text-slate-500">
                      {row.description.replace(/campaigns?/gi, "parcels")}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums">
                    {row.campaignCount}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums">
                    {row.budget}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-red-600 tabular-nums">
                    ₹{row.greedyRevenue}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold text-blue-600 tabular-nums">
                    ₹{row.dpRevenue}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold text-emerald-700 tabular-nums">
                    +₹{row.revenueDifference} (
                    {row.improvementPercent.toFixed(2)}%)
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600 tabular-nums">
                    {row.greedyAvgMs.toFixed(4)} ms
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600 tabular-nums">
                    {row.dpAvgMs.toFixed(4)} ms
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                    {row.bruteForceStatus}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Table 2 & 3: Weight limit growth + How often Greedy loses */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Weight limit growth table + mini chart */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-200 px-5 py-4">
            <h3 className="text-base font-semibold text-slate-900">
              {LABELS.benchmarks.budgetGrowthTableTitle}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Fixed 30 {LABELS.entities.plural}: DP runtime scales linearly
              with {LABELS.fields.budget.toLowerCase()} (O(n × B)), while Greedy
              remains flat.
            </p>
          </div>
          <div className="px-4 pt-4">
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={scalingChartData}
                  margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="budget"
                    tick={{ fill: "#334155", fontSize: 11 }}
                  />
                  <YAxis tick={{ fill: "#475569", fontSize: 11 }} unit=" ms" />
                  <Tooltip formatter={(val) => [`${val} ms`]} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="dpAvgMs"
                    name="DP Avg (ms)"
                    stroke="#2563EB"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="greedyAvgMs"
                    name="Greedy Avg (ms)"
                    stroke="#DC2626"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-4 py-2.5">{LABELS.fields.budget}</th>
                  <th className="px-4 py-2.5">DP Table Cells</th>
                  <th className="px-4 py-2.5">Greedy Avg</th>
                  <th className="px-4 py-2.5">DP Avg</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {budgetScaling.map((row) => (
                  <tr key={row.budget} className="hover:bg-slate-50/80">
                    <td className="px-4 py-2.5 font-medium text-slate-900 tabular-nums">
                      {row.budget.toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600 tabular-nums">
                      {row.cells.toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 text-red-600 tabular-nums">
                      {row.greedyAvgMs.toFixed(4)} ms
                    </td>
                    <td className="px-4 py-2.5 font-medium text-blue-600 tabular-nums">
                      {row.dpAvgMs.toFixed(4)} ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* How often greedy loses */}
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-200 px-5 py-4">
            <h3 className="text-base font-semibold text-slate-900">
              {LABELS.benchmarks.greedyLossTableTitle}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Aggregated over 500 random datasets per size (seeds 1–500). Shows
              real-world suboptimality frequency of Greedy.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-4 py-3">{LABELS.entities.pluralTitle}</th>
                  <th className="px-4 py-3">Trials</th>
                  <th className="px-4 py-3">Greedy Loses</th>
                  <th className="px-4 py-3">Avg DP Gain</th>
                  <th className="px-4 py-3">Max DP Gain</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {divergenceRates.map((row) => (
                  <tr key={row.campaignCount} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-medium text-slate-900 tabular-nums">
                      {row.campaignCount} {LABELS.entities.plural}
                    </td>
                    <td className="px-4 py-3 text-slate-600 tabular-nums">
                      {row.trials}
                    </td>
                    <td className="px-4 py-3 font-semibold text-red-600 tabular-nums">
                      {row.greedyLossPercent.toFixed(2)}%
                    </td>
                    <td className="px-4 py-3 font-medium text-blue-600 tabular-nums">
                      +{row.avgGainAllPercent.toFixed(2)}%
                    </td>
                    <td className="px-4 py-3 font-semibold text-emerald-700 tabular-nums">
                      +{row.maxGainPercent.toFixed(2)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-auto border-t border-slate-100 bg-slate-50/80 p-5 text-xs leading-relaxed text-slate-600">
            <strong className="text-slate-900">Interpretation:</strong> As the
            number of {LABELS.entities.plural} grows from 10 to 30, Greedy fails
            to find the optimal van load in{" "}
            <strong>
              {divergenceRates[0]?.greedyLossPercent.toFixed(1)}%
            </strong>{" "}
            to{" "}
            <strong>
              {divergenceRates[divergenceRates.length - 1]?.greedyLossPercent.toFixed(1)}%
            </strong>{" "}
            of random cases, with individual cases losing up to{" "}
            <strong>
              {divergenceRates[0]?.maxGainPercent.toFixed(2)}%
            </strong>{" "}
            potential delivery fee.
          </div>
        </div>
      </section>
    </div>
  );
}
