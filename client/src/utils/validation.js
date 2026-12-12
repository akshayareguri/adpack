import { LABELS } from "../labels.js";

export const MAX_BREAK_LENGTH = 100000;
export const MAX_DP_CELLS = 5000000;
export const MAX_ADS = 1000;

/**
 * Parses and validates break length (budget) against backend constraints:
 * - Whole number from 0 to 100,000
 * - ads * (break length + 1) < 5,000,000
 */
export function validateBreakLength(rawValue, adCount = 0) {
  const trimmed = String(rawValue ?? "").trim();
  if (trimmed === "") {
    return { valid: false, error: `${LABELS.fields.budget} is required.` };
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || !Number.isInteger(parsed)) {
    return {
      valid: false,
      error: `${LABELS.fields.budget} must be a whole number.`,
    };
  }

  if (parsed < 0 || parsed > MAX_BREAK_LENGTH) {
    return {
      valid: false,
      error: `${LABELS.fields.budget} must be between 0 and ${MAX_BREAK_LENGTH.toLocaleString()}.`,
    };
  }

  if (adCount * (parsed + 1) >= MAX_DP_CELLS) {
    return {
      valid: false,
      error: `${LABELS.entities.pluralTitle} × (${LABELS.fields.budget.toLowerCase()} + 1) must stay under ${MAX_DP_CELLS.toLocaleString()}.`,
    };
  }

  return { valid: true, value: parsed, error: null };
}

/**
 * Validates an ad form payload before adding or updating an ad in React state.
 */
export function validateAdForm(
  formValues,
  existingAds = [],
  editingAdId = null,
  currentBudget = 0
) {
  const errors = {};

  const id = String(formValues.id ?? "").trim();
  const name = String(formValues.name ?? "").trim();
  const slot = String(formValues.slot ?? "").trim();
  const category = String(formValues.category ?? "").trim();

  if (!id) {
    errors.id = `${LABELS.fields.adId} is required.`;
  } else {
    const duplicate = existingAds.some(
      (ad) => ad.id === id && ad.id !== editingAdId
    );
    if (duplicate) {
      errors.id = `An ${LABELS.entities.singular} with ID "${id}" already exists.`;
    }
  }

  if (!name) {
    errors.name = `${LABELS.fields.adName} is required.`;
  }

  const costRaw = String(formValues.cost ?? "").trim();
  const cost = Number(costRaw);
  if (costRaw === "" || !Number.isFinite(cost) || !Number.isInteger(cost) || cost <= 0) {
    errors.cost = `${LABELS.fields.cost} must be a whole number greater than 0.`;
  }

  const revenueRaw = String(formValues.revenue ?? "").trim();
  const revenue = Number(revenueRaw);
  if (revenueRaw === "" || !Number.isFinite(revenue) || revenue < 0) {
    errors.revenue = `${LABELS.fields.revenue} must be a number of 0 or more.`;
  }

  if (!editingAdId && existingAds.length >= MAX_ADS) {
    errors.form = `Cannot exceed ${MAX_ADS} ${LABELS.entities.plural}.`;
  }

  const nextCount = editingAdId ? existingAds.length : existingAds.length + 1;
  if (
    Number.isInteger(currentBudget) &&
    currentBudget >= 0 &&
    nextCount * (currentBudget + 1) >= MAX_DP_CELLS
  ) {
    errors.form = `Adding this ${LABELS.entities.singular} would exceed the ${MAX_DP_CELLS.toLocaleString()} DP cell limit for the current ${LABELS.fields.budget.toLowerCase()}.`;
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    errors,
    sanitized: valid
      ? {
          id,
          name,
          slot: slot || "Custom Slot",
          category: category || "Custom",
          cost,
          revenue,
        }
      : null,
  };
}

/**
 * Generates a unique ad ID such as "ipl-11" based on existing ads.
 */
export function generateNextAdId(existingAds = []) {
  const usedIds = new Set(existingAds.map((ad) => ad.id));
  let index = existingAds.length + 1;
  while (usedIds.has(`ipl-${String(index).padStart(2, "0")}`)) {
    index += 1;
  }
  return `ipl-${String(index).padStart(2, "0")}`;
}
