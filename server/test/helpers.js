import assert from "node:assert/strict";

/**
 * Verifies universal invariants that every algorithm output must satisfy
 * regardless of whether the algorithm finds the global optimum.
 */
export function assertValidSelectionResult(result, campaigns, budget) {
  assert.ok(result && typeof result === "object", "result must be an object");
  assert.ok(
    Array.isArray(result.selectedCampaigns),
    "selectedCampaigns must be an array"
  );

  // Selected campaigns must come from the input list and never be selected twice
  const inputSet = new Set(campaigns);
  const seenCampaigns = new Set();

  let computedCost = 0;
  let computedRevenue = 0;

  for (const campaign of result.selectedCampaigns) {
    assert.ok(
      inputSet.has(campaign),
      `Selected campaign ${campaign?.name ?? JSON.stringify(campaign)} is not from the input array`
    );
    assert.ok(
      !seenCampaigns.has(campaign),
      `Campaign ${campaign?.name ?? JSON.stringify(campaign)} was selected more than once`
    );
    seenCampaigns.add(campaign);
    computedCost += campaign.cost;
    computedRevenue += campaign.revenue;
  }

  assert.equal(
    result.totalCost,
    computedCost,
    "totalCost must equal sum of selected campaign costs"
  );
  assert.equal(
    result.totalRevenue,
    computedRevenue,
    "totalRevenue must equal sum of selected campaign revenues"
  );
  assert.ok(
    result.totalCost <= budget,
    `totalCost (${result.totalCost}) must not exceed budget (${budget})`
  );
  assert.equal(
    result.unusedBudget,
    budget - result.totalCost,
    "unusedBudget must equal budget - totalCost"
  );
}
