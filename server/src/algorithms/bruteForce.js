const MAX_BRUTE_FORCE_CAMPAIGNS = 20;

/**
 * Validates inputs for the Brute Force correctness checker.
 */
function validateBruteForceInputs(campaigns, budget) {
  if (!Array.isArray(campaigns)) {
    throw new TypeError("campaigns must be an array.");
  }

  if (campaigns.length > MAX_BRUTE_FORCE_CAMPAIGNS) {
    throw new RangeError(
      `Brute force supports at most ${MAX_BRUTE_FORCE_CAMPAIGNS} campaigns (received ${campaigns.length}) because 2^n subsets grow exponentially.`
    );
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
 * Brute Force Algorithm (Correctness Checker for Small Datasets)
 *
 * Enumerates all 2^n subsets of campaigns via recursion/backtracking and picks
 * the valid subset (total cost <= budget) with the highest total revenue.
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
export function bruteForce(campaigns, budget) {
  validateBruteForceInputs(campaigns, budget);

  if (campaigns.length === 0 || budget === 0) {
    return {
      selectedCampaigns: [],
      totalCost: 0,
      totalRevenue: 0,
      unusedBudget: budget,
    };
  }

  let bestRevenue = 0;
  let bestCost = 0;
  let bestSubset = [];

  // Recursively explore the two choices (exclude or include) for each campaign
  function exploreSubsets(index, currentSubset, currentCost, currentRevenue) {
    if (index === campaigns.length) {
      // Update best solution if this subset yields higher revenue,
      // or ties revenue while spending less budget.
      if (
        currentRevenue > bestRevenue ||
        (currentRevenue === bestRevenue && currentCost < bestCost)
      ) {
        bestRevenue = currentRevenue;
        bestCost = currentCost;
        bestSubset = [...currentSubset];
      }
      return;
    }

    const currentCampaign = campaigns[index];

    // Branch 1: Exclude currentCampaign
    exploreSubsets(index + 1, currentSubset, currentCost, currentRevenue);

    // Branch 2: Include currentCampaign if it stays within the budget
    if (currentCost + currentCampaign.cost <= budget) {
      currentSubset.push(currentCampaign);
      exploreSubsets(
        index + 1,
        currentSubset,
        currentCost + currentCampaign.cost,
        currentRevenue + currentCampaign.revenue
      );
      currentSubset.pop(); // Backtrack before exploring other branches
    }
  }

  exploreSubsets(0, [], 0, 0);

  return {
    selectedCampaigns: bestSubset,
    totalCost: bestCost,
    totalRevenue: bestRevenue,
    unusedBudget: budget - bestCost,
  };
}
