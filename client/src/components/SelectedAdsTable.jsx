import { LABELS } from "../labels.js";
import { EmptyState } from "./StatusFeedback.jsx";

export default function SelectedAdsTable({
  selectedCampaigns = [],
  totalCost = 0,
  totalRevenue = 0,
  emptyTitle = `No ${LABELS.entities.plural} selected`,
  emptyDescription = `Increase ${LABELS.fields.budget.toLowerCase()} or add lighter ${LABELS.entities.plural} to fit within the van weight limit.`,
}) {
  if (!selectedCampaigns.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
            <tr>
              <th className="px-4 py-3">{LABELS.fields.adId}</th>
              <th className="px-4 py-3">{LABELS.fields.adName}</th>
              <th className="px-4 py-3">{LABELS.fields.cost}</th>
              <th className="px-4 py-3">{LABELS.fields.revenue}</th>
              <th className="px-4 py-3">{LABELS.fields.revenuePerSecond}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {selectedCampaigns.map((ad, index) => {
              const rate = ad.cost > 0 ? (ad.revenue / ad.cost).toFixed(2) : "0.00";
              return (
                <tr
                  key={ad.id ?? `${ad.name}-${index}`}
                  className="hover:bg-slate-50/80"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-500">
                    {ad.id ?? `parcel-${index + 1}`}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">
                      {ad.name ?? `Parcel ${index + 1}`}
                    </div>
                    {ad.slot && (
                      <div className="text-xs text-slate-500">{ad.slot}</div>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700 tabular-nums">
                    {ad.cost}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900 tabular-nums">
                    ₹{ad.revenue}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600 tabular-nums">
                    {rate}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="border-t border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
            <tr>
              <td colSpan={2} className="px-4 py-3">
                Total ({selectedCampaigns.length} {LABELS.entities.plural})
              </td>
              <td className="px-4 py-3 tabular-nums">{totalCost} kg</td>
              <td className="px-4 py-3 text-slate-900 tabular-nums">
                ₹{totalRevenue}
              </td>
              <td className="px-4 py-3 text-slate-500">—</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
