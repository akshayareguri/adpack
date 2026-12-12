import { useMemo, useState } from "react";
import {
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import AdFormModal from "../components/AdFormModal.jsx";
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
} from "../components/StatusFeedback.jsx";
import { useAdPlanner } from "../context/AdPlannerContext.jsx";
import { LABELS } from "../labels.js";

export default function AdManagementPage() {
  const {
    campaigns,
    budget,
    isBootstrapping,
    bootstrapError,
    loadInitialData,
    addCampaign,
    updateCampaign,
    deleteCampaign,
    resetCampaigns,
  } = useAdPlanner();

  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAd, setEditingAd] = useState(null);
  const [isResetting, setIsResetting] = useState(false);
  const [resetError, setResetError] = useState(null);

  const filteredAds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return campaigns;
    return campaigns.filter(
      (ad) =>
        (ad.name ?? "").toLowerCase().includes(q) ||
        (ad.id ?? "").toLowerCase().includes(q) ||
        (ad.category ?? "").toLowerCase().includes(q) ||
        (ad.slot ?? "").toLowerCase().includes(q)
    );
  }, [campaigns, searchQuery]);

  const handleOpenAdd = () => {
    setEditingAd(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (ad) => {
    setEditingAd(ad);
    setModalOpen(true);
  };

  const handleSaveAd = (sanitizedAd, originalId) => {
    if (originalId) {
      updateCampaign(originalId, sanitizedAd);
    } else {
      addCampaign(sanitizedAd);
    }
  };

  const handleReset = async () => {
    setIsResetting(true);
    setResetError(null);
    try {
      await resetCampaigns();
    } catch (err) {
      setResetError(err.message);
    } finally {
      setIsResetting(false);
    }
  };

  if (isBootstrapping) {
    return <LoadingState message={`Loading ${LABELS.entities.plural}...`} />;
  }

  if (bootstrapError) {
    return (
      <ErrorBanner
        message={bootstrapError}
        onRetry={() => loadInitialData({ resetBudget: true })}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header toolbar */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            IPL {LABELS.entities.singularTitle} Inventory
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Changes apply immediately across Dashboard,{" "}
            {LABELS.nav.optimizer}, and {LABELS.nav.comparison} (stored in
            React state starting from the backend dataset).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            disabled={isResetting}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RotateCcw
              className={`h-3.5 w-3.5 ${isResetting ? "animate-spin" : ""}`}
            />
            {LABELS.common.resetAds}
          </button>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Add {LABELS.entities.singularTitle}
          </button>
        </div>
      </div>

      <ErrorBanner message={resetError} onRetry={handleReset} />

      {/* Search bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${LABELS.entities.plural} by name, ID, or slot...`}
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        <p className="text-xs font-medium text-slate-500 tabular-nums">
          Showing {filteredAds.length} of {campaigns.length}{" "}
          {LABELS.entities.plural}
        </p>
      </div>

      {/* Table or Empty state */}
      {campaigns.length === 0 ? (
        <EmptyState
          title={`No ${LABELS.entities.plural} available`}
          description={`Add a new ${LABELS.entities.singular} or restore the default IPL ${LABELS.entities.plural} from the backend.`}
          actionLabel={`Add ${LABELS.entities.singularTitle}`}
          onAction={handleOpenAdd}
        />
      ) : filteredAds.length === 0 ? (
        <EmptyState
          title={`No matching ${LABELS.entities.plural}`}
          description="Try clearing your search filter."
          actionLabel="Clear filter"
          onAction={() => setSearchQuery("")}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-4 py-3">{LABELS.fields.adId}</th>
                  <th className="px-4 py-3">{LABELS.fields.adName}</th>
                  <th className="px-4 py-3">{LABELS.fields.adCategory}</th>
                  <th className="px-4 py-3">{LABELS.fields.cost}</th>
                  <th className="px-4 py-3">{LABELS.fields.revenue}</th>
                  <th className="px-4 py-3">{LABELS.fields.revenuePerSecond}</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredAds.map((ad) => {
                  const rate = ad.cost > 0 ? (ad.revenue / ad.cost).toFixed(2) : "0.00";
                  return (
                    <tr key={ad.id} className="hover:bg-slate-50/80">
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-500">
                        {ad.id}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">
                          {ad.name}
                        </div>
                        {ad.slot && (
                          <div className="text-xs text-slate-500">
                            {ad.slot}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          {ad.category || "Custom"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700 tabular-nums">
                        {ad.cost}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900 tabular-nums">
                        ₹{ad.revenue}L
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-blue-700 tabular-nums">
                        {rate}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(ad)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                            aria-label={`Edit ${ad.name}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCampaign(ad.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
                            aria-label={`Delete ${ad.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AdFormModal
        isOpen={modalOpen}
        editingAd={editingAd}
        existingAds={campaigns}
        currentBudget={budget}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveAd}
      />
    </div>
  );
}
