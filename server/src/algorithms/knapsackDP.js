/**
 * Validates inputs for 2D 0/1 Knapsack DP.
 * Budget and campaign costs must be whole numbers because they index the DP table.
 */
function validateDPInputs(campaigns, budget) {
  if (!Array.isArray(campaigns)) {
    throw new TypeError("campaigns must be an array.");
  }

  if (!Number.isInteger(budget) || budget < 0) {
    throw new RangeError(
      "budget must be a non-negative integer for 2D Knapsack DP."
    );
  }

  for (let i = 0; i < campaigns.length; i++) {
    const campaign = campaigns[i];
    if (!campaign || typeof campaign !== "object") {
      throw new TypeError(`Campaign at index ${i} must be an object.`);
    }

    if (!Number.isInteger(campaign.cost) || campaign.cost <= 0) {
      throw new RangeError(
        `Campaign at index ${i} must have an integer cost greater than 0.`
      );
    }

    if (
      typeof campaign.revenue !== "number" ||
      !Number.isFinite(campaign.revenue) ||
      campaign.revenue < 0
    ) {
      throw new RangeError(
        `Campaign at index ${i} must have a non-negative finite revenue.`
      );
    }
  }
}

/**
 * 0/1 Knapsack Dynamic Programming Algorithm
 *
 * Uses a 2D DP table where dpTable[i][w] stores the maximum revenue achievable
 * using only the first i campaigns within a budget of w.
 *
 * @param {Array<{ id?: string, name?: string, cost: number, revenue: number }>} campaigns
 * @param {number} budget
 * @returns {{
 *   selectedCampaigns: Array,
 *   totalCost: number,
 *   totalRevenue: number,
 *   unusedBudget: number,
 *   dpResult: { maxRevenue: number, dpTable: number[][] }
 * }}
 */
export function knapsackDP(campaigns, budget) {
  validateDPInputs(campaigns, budget);

  const n = campaigns.length;

  // Create (n + 1) x (budget + 1) table filled with 0.
  // Row 0 (0 campaigns) and column 0 (0 budget) remain 0 as base cases.
  const dpTable = Array.from({ length: n + 1 }, () =>
    new Array(budget + 1).fill(0)
  );

  // Fill the DP table row by row (one campaign at a time)
  for (let i = 1; i <= n; i++) {
    const currentCampaign = campaigns[i - 1];
    const { cost, revenue } = currentCampaign;

    for (let w = 0; w <= budget; w++) {
      // Case 1: Skip the current campaign
      const excludeRevenue = dpTable[i - 1][w];

      // Case 2: Take the current campaign (only if it fits within budget w)
      if (cost <= w) {
        const includeRevenue = revenue + dpTable[i - 1][w - cost];
        dpTable[i][w] = Math.max(excludeRevenue, includeRevenue);
      } else {
        dpTable[i][w] = excludeRevenue;
      }
    }
  }

  // Reconstruct which campaigns were selected by tracing back from dpTable[n][budget]
  const selectedCampaigns = [];
  let remainingBudget = budget;

  for (let i = n; i >= 1; i--) {
    // If the value differs from the row above, campaign (i - 1) was included
    if (dpTable[i][remainingBudget] !== dpTable[i - 1][remainingBudget]) {
      const chosenCampaign = campaigns[i - 1];
      selectedCampaigns.unshift(chosenCampaign); // Preserve original campaign order
      remainingBudget -= chosenCampaign.cost;
    }
  }

  const totalCost = selectedCampaigns.reduce(
    (sum, campaign) => sum + campaign.cost,
    0
  );
  const totalRevenue = dpTable[n][budget];

  return {
    selectedCampaigns,
    totalCost,
    totalRevenue,
    unusedBudget: budget - totalCost,
    dpResult: {
      maxRevenue: totalRevenue,
      dpTable,
    },
  };
}