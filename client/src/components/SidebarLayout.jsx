import { useState } from "react";
import {
  Activity,
  BarChart3,
  Gauge,
  LayoutDashboard,
  Package,
  Menu,
  SlidersHorizontal,
  Truck,
  X,
} from "lucide-react";
import { LABELS } from "../labels.js";
import { useAdPlanner } from "../context/AdPlannerContext.jsx";

const NAV_ITEMS = [
  { id: "dashboard", label: LABELS.nav.dashboard, icon: LayoutDashboard },
  { id: "ads", label: LABELS.nav.ads, icon: Package },
  { id: "optimizer", label: LABELS.nav.optimizer, icon: SlidersHorizontal },
  { id: "comparison", label: LABELS.nav.comparison, icon: BarChart3 },
  { id: "benchmarks", label: LABELS.nav.benchmarks, icon: Gauge },
];

export default function SidebarLayout({ activePage, onNavigate, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { campaigns, budget, apiOnline } = useAdPlanner();

  const handleSelectPage = (pageId) => {
    onNavigate(pageId);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0B1426] text-slate-100">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-red-600 shadow-md shadow-blue-950/50">
            <Truck className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-white">
                {LABELS.app.name}
              </span>
              <span className="rounded bg-red-600/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-red-300 ring-1 ring-red-500/30">
                VAN
              </span>
            </div>
            <p className="text-xs text-slate-400">{LABELS.app.subtitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5 px-3 py-5" aria-label="Primary">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activePage === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelectPage(id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-950/60"
                  : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? "text-white" : "text-slate-400"
                }`}
              />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Live state & API footer */}
      <div className="border-t border-slate-800/80 p-4">
        <div className="rounded-xl bg-slate-900/80 p-3.5 ring-1 ring-slate-800">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Backend API</span>
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${
                apiOnline === true
                  ? "text-emerald-400"
                  : apiOnline === false
                    ? "text-red-400"
                    : "text-slate-400"
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              {apiOnline === true
                ? "Connected"
                : apiOnline === false
                  ? "Offline"
                  : "Checking"}
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-slate-800 pt-2.5 text-xs">
            <div>
              <p className="text-slate-400">{LABELS.entities.pluralTitle}</p>
              <p className="font-semibold text-white tabular-nums">
                {campaigns.length}
              </p>
            </div>
            <div>
              <p className="text-slate-400">{LABELS.fields.airtimeAvailable}</p>
              <p className="font-semibold text-white tabular-nums">
                {budget} kg
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const activeNav = NAV_ITEMS.find((item) => item.id === activePage);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] shrink-0 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3.5 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-semibold text-slate-900 sm:text-lg">
                {activeNav?.label ?? LABELS.app.name}
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                {LABELS.app.footerNote}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-blue-700 ring-1 ring-blue-200">
              {LABELS.fields.budget}:{" "}
              <strong className="tabular-nums">{budget}</strong>
            </span>
            <span className="hidden items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-slate-700 ring-1 ring-slate-200 sm:inline-flex">
              {LABELS.fields.availableAdsCount}:{" "}
              <strong className="tabular-nums">{campaigns.length}</strong>
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
