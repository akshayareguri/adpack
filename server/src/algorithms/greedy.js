/**
 * Validates the campaigns list and available budget.
 * Ensures every campaign has a positive finite cost and non-negative finite revenue.
 */
function validateInputs(campaigns, budget) {
  if (!Array.isArray(campaigns)) {
    throw new TypeError("campaigns must be an array.");
  }

  if (typeof budget !== "number" || !Number.isFinite(budget) || budget < 0) {
    throw new RangeError("budget must be a non-negative finite number.");
  }

  for (let i = 0; i < campaigns.length; i++) {
    const campaign = campaigns[i];
    if (!campaign || typeof campaign !== "object") {
      throw new TypeError(`Campaign at index ${i} must be an object.`);
    }

    if (
      typeof campaign.cost !== "number" ||
      !Number.isFinite(campaign.cost) ||
      campaign.cost <= 0
    ) {
      throw new RangeError(
        `Campaign at index ${i} must have a finite cost greater than 0.`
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
 * Greedy Algorithm (Revenue-to-Cost Ratio)
 *
 * Ranks campaigns by (revenue / cost) in descending order and picks each
 * campaign once if it fits in the remaining budget.
 *
 * @param {Array<{ id?: string, name?: string, cost: number, revenue: number }>} campaigns
 * @param {number} budget
 * @returns {{
 *   selectedCampaigns: Array,
 *   totalCost: number,
 *   totalRevenue: number,
 *   unusedBudget: number
 * }}
 */
export function greedy(campaigns, budget) {
  validateInputs(campaigns, budget);

  if (campaigns.length === 0 || budget === 0) {
    return {
      selectedCampaigns: [],
      totalCost: 0,
      totalRevenue: 0,
      unusedBudget: budget,
    };
  }

  // Compute each campaign's efficiency ratio without mutating the input array
  const rankedCampaigns = campaigns
    .map((campaign, index) => ({
      campaign,
      index,
      ratio: campaign.revenue / campaign.cost,
    }))
    .sort((a, b) => {
      // Highest revenue/cost ratio comes first
      if (b.ratio !== a.ratio) {
        return b.ratio - a.ratio;
      }
      // Tie-breaker: higher revenue, then original order
      if (b.campaign.revenue !== a.campaign.revenue) {
        return b.campaign.revenue - a.campaign.revenue;
      }
      return a.index - b.index;
    });

  const selectedCampaigns = [];
  let remainingBudget = budget;
  let totalCost = 0;
  let totalRevenue = 0;

  // Iterate once so no campaign can ever be selected more than once
  for (const item of rankedCampaigns) {
    const { campaign } = item;

    if (campaign.cost <= remainingBudget) {
      selectedCampaigns.push(campaign);
      remainingBudget -= campaign.cost;
      totalCost += campaign.cost;
      totalRevenue += campaign.revenue;
    }
  }

  return {
    selectedCampaigns,
    totalCost,
    totalRevenue,
    unusedBudget: budget - totalCost,
  };
}