import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { LABELS } from "../labels.js";
import { generateNextAdId, validateAdForm } from "../utils/validation.js";

export default function AdFormModal({
  isOpen,
  editingAd,
  existingAds,
  currentBudget,
  onClose,
  onSave,
}) {
  const [formValues, setFormValues] = useState({
    id: "",
    name: "",
    slot: "",
    category: "Standard",
    cost: "",
    revenue: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingAd) {
      setFormValues({
        id: editingAd.id ?? "",
        name: editingAd.name ?? "",
        slot: editingAd.slot ?? "",
        category: editingAd.category ?? "Standard",
        cost: String(editingAd.cost ?? ""),
        revenue: String(editingAd.revenue ?? ""),
      });
    } else {
      setFormValues({
        id: generateNextAdId(existingAds),
        name: "",
        slot: "",
        category: "Standard",
        cost: "",
        revenue: "",
      });
    }
    setErrors({});
  }, [isOpen, editingAd, existingAds]);

  if (!isOpen) return null;

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field] || errors.form) {
      setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validation = validateAdForm(
      formValues,
      existingAds,
      editingAd?.id ?? null,
      currentBudget
    );
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    onSave(validation.sanitized, editingAd?.id ?? null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ad-form-modal-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2
            id="ad-form-modal-title"
            className="text-base font-semibold text-slate-900"
          >
            {editingAd
              ? `Edit ${LABELS.entities.singularTitle}`
              : `Add New ${LABELS.entities.singularTitle}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5" noValidate>
          {errors.form && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {errors.form}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                {LABELS.fields.adId}
              </label>
              <input
                type="text"
                value={formValues.id}
                onChange={handleChange("id")}
                placeholder="parcel-11"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              {errors.id && (
                <p className="mt-1 text-xs text-red-600">{errors.id}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                {LABELS.fields.adCategory}
              </label>
              <select
                value={formValues.category}
                onChange={handleChange("category")}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="Electronics">Electronics</option>
                <option value="Grocery">Grocery</option>
                <option value="Medical">Medical</option>
                <option value="Hardware">Hardware</option>
                <option value="Retail">Retail</option>
                <option value="Standard">Standard</option>
                <option value="Custom">Custom</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              {LABELS.fields.adName}
            </label>
            <input
              type="text"
              value={formValues.name}
              onChange={handleChange("name")}
              placeholder="e.g., Fragile Glassware Box"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              {LABELS.fields.adSlot} (optional)
            </label>
            <input
              type="text"
              value={formValues.slot}
              onChange={handleChange("slot")}
              placeholder="e.g., Morning Van Run"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                {LABELS.fields.cost}
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={formValues.cost}
                onChange={handleChange("cost")}
                placeholder="Whole number > 0"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              {errors.cost && (
                <p className="mt-1 text-xs text-red-600">{errors.cost}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                {LABELS.fields.revenue}
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={formValues.revenue}
                onChange={handleChange("revenue")}
                placeholder="0 or more"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              {errors.revenue && (
                <p className="mt-1 text-xs text-red-600">{errors.revenue}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              {editingAd ? "Save Changes" : `Add ${LABELS.entities.singularTitle}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
