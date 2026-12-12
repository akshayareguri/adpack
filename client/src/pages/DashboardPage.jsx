import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Clock,
  Gauge,
  IndianRupee,
  ListVideo,
  Percent,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Tv,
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

export default function DashboardPage({ onNavigate }) {
  const {
    campaigns,
    budget,
    setBudget,
    isBootstrapping,
    bootstrapError,
    loadInitialData,
  } = useAdPlanner();

  const [budgetDraft, setBudgetDraft] = useState(String(budget));
  const [budgetError, setBudgetError] = useState(null);
  const [dpResult, setDpResult] = useState(null);
  const [isLoadingDp, setIsLoadingDp] = useState(false);
  const [dpError, setDpError] = useState(null);

  useEffect(() => {
    setBudgetDraft(String(budget));
  }, [budget]);

  const computeDashboardDp = useCallback(async () => {
    if (isBootstrapping) return;

    const validation = validateBreakLength(budget, campaigns.length);
    if (!validation.valid) {
      setDpError(validation.error);
      setDpResult(null);
      return;
    }

    setIsLoadingDp(true);
    setDpError(null);
    try {
      const response = await optimizeAds({
        budget,
        campaigns,
        algorithm: "dp",
      });
      setDpResult(response);
    } catch (err) {
      setDpError(err.message);
      setDpResult(null);
    } finally {
      setIsLoadingDp(false);
    }
  }, [budget, campaigns, isBootstrapping]);

  useEffect(() => {
    computeDashboardDp();
  }, [computeDashboardDp]);

  const handleApplyBudget = (event) => {
    event.preventDefault();
    const validation = validateBreakLength(budgetDraft, campaigns.length);
    if (!validation.valid) {
      setBudgetError(validation.error);
      return;
    }
    setBudgetError(null);
    setBudget(validation.value);
  };

  if (isBootstrapping) {
    return <LoadingState message="Loading IPL ads and planner configuration..." />;
  }

  if (bootstrapError) {
    return (
      <ErrorBanner
        message={bootstrapError}
        onRetry={() => loadInitialData({ resetBudget: true })}
      />
    );
  }

  const quickLinks = [
    {
      id: "ads",
      title: LABELS.nav.ads,
      description: `Add, edit, or remove IPL ${LABELS.entities.plural} and inspect revenue per second.`,
      icon: ListVideo,
      accent: "bg-blue-50 text-blue-600",
    },
    {
      id: "optimizer",
      title: LABELS.nav.optimizer,
      description: `Run ${LABELS.algorithms.greedy.shortName} or ${LABELS.algorithms.dp.name} for any ${LABELS.fields.budget.toLowerCase()}.`,
      icon: SlidersHorizontal,
      accent: "bg-red-50 text-red-600",
    },
    {
      id: "comparison",
      title: LABELS.nav.comparison,
      description:
        "Compare Greedy vs. DP side by side with revenue gap charts.",
      icon: BarChart3,
      accent: "bg-indigo-50 text-indigo-600",
    },
    {
      id: "benchmarks",
      title: LABELS.nav.benchmarks,
      description:
        "Review real Node.js runtime scaling and greedy loss statistics.",
      icon: Gauge,
      accent: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero overview card */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1426] via-[#122240] to-[#1B2F56] p-6 text-white shadow-md sm:p-8">
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-200 ring-1 ring-white/15">
              <Tv className="h-3.5 w-3.5 text-red-400" />
              <span>{LABELS.app.subtitle}</span>
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              {LABELS.app.name} Broadcast Analytics
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {LABELS.app.tagline}
            </p>
          </div>

          {/* Break length quick adjuster */}
          <form
            onSubmit={handleApplyBudget}
            noValidate
            className="w-full rounded-xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur-xs lg:w-80 shrink-0"
          >
            <label
              htmlFor="dashboard-budget"
              className="block text-xs font-medium text-slate-200"
            >
              {LABELS.fields.budget}
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="dashboard-budget"
                type="number"
                min="0"
                max="100000"
                step="1"
                value={budgetDraft}
                onChange={(e) => {
                  setBudgetDraft(e.target.value);
                  if (budgetError) setBudgetError(null);
                }}
                className="w-full rounded-lg border border-white/20 bg-slate-950/60 px-3 py-2 text-sm text-white tabular-nums placeholder:text-slate-400 focus:border-blue-400 focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-500"
              >
                Update
              </button>
            </div>
            {budgetError && (
              <p className="mt-2 text-xs text-red-300">{budgetError}</p>
            )}
          </form>
        </div>
      </section>

      <ErrorBanner message={dpError} onRetry={computeDashboardDp} />

      {/* Primary KPI cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={LABELS.fields.airtimeAvailable}
          value={`${budget} sec`}
          subtitle={LABELS.fields.budget}
          icon={Clock}
          accent="blue"
        />
        <StatCard
          title={LABELS.fields.availableAdsCount}
          value={campaigns.length}
          subtitle={`Active IPL ${LABELS.entities.plural} in planner`}
          icon={ListVideo}
          accent="slate"
        />
        <StatCard
          title={LABELS.fields.maxPossibleRevenue}
          value={
            isLoadingDp
              ? "..."
              : dpResult
                ? `₹${dpResult.totalRevenue}L`
                : LABELS.common.notAvailable
          }
          subtitle={`Computed live via ${LABELS.algorithms.dp.name}`}
          icon={IndianRupee}
          accent="red"
          highlight
        />
        <StatCard
          title={LABELS.fields.optimalBreakFilled}
          value={
            isLoadingDp
              ? "..."
              : dpResult
                ? `${dpResult.budgetUtilization}%`
                : LABELS.common.notAvailable
          }
          subtitle={
            dpResult
              ? `${dpResult.totalCost} sec used • ${dpResult.unusedBudget} sec unused`
              : "Awaiting DP calculation"
          }
          icon={Percent}
          accent="emerald"
        />
      </section>

      {/* Quick navigation */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
            Quick Navigation
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
              >
                <div>
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${item.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h4 className="mt-3.5 text-sm font-semibold text-slate-900 group-hover:text-blue-600">
                    {item.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {item.description}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                  <span>Open</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Live DP schedule snapshot */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-600" />
            <h3 className="text-base font-semibold text-slate-900">
              Optimal Schedule Preview ({LABELS.algorithms.dp.name})
            </h3>
          </div>
          <button
            type="button"
            onClick={computeDashboardDp}
            disabled={isLoadingDp}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoadingDp ? "animate-spin" : ""}`}
            />
            {LABELS.common.refresh}
          </button>
        </div>

        {campaigns.length === 0 ? (
          <EmptyState
            title={`No ${LABELS.entities.plural} in inventory`}
            description={`Add ${LABELS.entities.plural} in ${LABELS.nav.ads} to calculate optimal break revenue.`}
            actionLabel={`Go to ${LABELS.nav.ads}`}
            onAction={() => onNavigate("ads")}
          />
        ) : isLoadingDp ? (
          <LoadingState
            message={`Calculating maximum possible revenue via ${LABELS.algorithms.dp.name}...`}
          />
        ) : dpResult ? (
          <div className="space-y-4">
            <UtilizationBar
              budget={dpResult.budget}
              totalCost={dpResult.totalCost}
              unusedBudget={dpResult.unusedBudget}
              budgetUtilization={dpResult.budgetUtilization}
            />
            <SelectedAdsTable
              selectedCampaigns={dpResult.selectedCampaigns}
              totalCost={dpResult.totalCost}
              totalRevenue={dpResult.totalRevenue}
            />
          </div>
        ) : null}
      </section>
    </div>
  );
}
