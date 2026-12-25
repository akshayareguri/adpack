const DEFAULT_API_URL = "http://localhost:5000";

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || DEFAULT_API_URL
).replace(/\/+$/, "");

async function requestJson(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch {
    throw new Error(
      `Unable to reach the ParcelPack API at ${API_BASE_URL}. Verify the backend server is running.`
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload && typeof payload.error === "string"
        ? payload.error
        : `Request failed with status ${response.status}.`;
    throw new Error(message);
  }

  return payload;
}

/**
 * GET /api/health
 */
export function fetchHealth() {
  return requestJson("/api/health");
}

/**
 * GET /api/campaigns -> { campaigns, count, defaultBudget }
 */
export function fetchCampaigns() {
  return requestJson("/api/campaigns");
}

/**
 * POST /api/optimize -> { algorithm, budget, selectedCampaigns, selectedCount, totalCost, totalRevenue, unusedBudget, budgetUtilization }
 */
export function optimizeAds({ budget, campaigns, algorithm }) {
  return requestJson("/api/optimize", {
    method: "POST",
    body: JSON.stringify({ budget, campaigns, algorithm }),
  });
}

/**
 * POST /api/compare -> { budget, greedy, dp, comparison }
 */
export function compareAlgorithms({ budget, campaigns }) {
  return requestJson("/api/compare", {
    method: "POST",
    body: JSON.stringify({ budget, campaigns }),
  });
}

/**
 * Fetches the static benchmark results JSON copied from docs/benchmark-results.json.
 */
export async function fetchBenchmarkResults() {
  let response;
  try {
    response = await fetch("/benchmark-results.json");
  } catch {
    throw new Error("Failed to load benchmark-results.json.");
  }

  if (!response.ok) {
    throw new Error(
      `Could not load /benchmark-results.json (HTTP ${response.status}).`
    );
  }

  return response.json();
}
