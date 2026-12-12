import { Router } from "express";
import { greedy } from "../algorithms/greedy.js";
import { knapsackDP } from "../algorithms/knapsackDP.js";

const SUPPORTED_ALGORITHMS = new Set(["greedy", "dp"]);
const MAX_CAMPAIGNS = 1000;
const MAX_DP_BUDGET = 100000;
const MAX_DP_CELLS = 5000000;

const router = Router();

function createValidationError(message) {
  const err = new Error(message);
  err.status = 400;
  err.expose = true;
  return err;
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * Validates incoming optimization or comparison request payloads.
 * Enforces integer budget and costs whenever 2D Knapsack DP will execute.
 */
function validateRequestPayload(body, { requireAlgorithm }) {
  if (!isPlainObject(body)) {
    throw createValidationError("Request body must be a JSON object.");
  }

  const { budget, campaigns, algorithm } = body;

  if (requireAlgorithm) {
    if (typeof algorithm !== "string" || !SUPPORTED_ALGORITHMS.has(algorithm)) {
      throw createValidationError('algorithm must be either "greedy" or "dp".');
    }
  }

  const usesDP = !requireAlgorithm || algorithm === "dp";

  if (!Array.isArray(campaigns)) {
    throw createValidationError("campaigns must be an array.");
  }

  if (campaigns.length > MAX_CAMPAIGNS) {
    throw createValidationError(
      `campaigns cannot exceed ${MAX_CAMPAIGNS} items.`
    );
  }

  if (typeof budget !== "number" || !Number.isFinite(budget) || budget < 0) {
    throw createValidationError("budget must be a non-negative finite number.");
  }

  if (usesDP) {
    if (!Number.isInteger(budget)) {
      throw createValidationError(
        "budget must be a non-negative integer for dp."
      );
    }
    if (budget > MAX_DP_BUDGET) {
      throw createValidationError(
        `budget cannot exceed ${MAX_DP_BUDGET} for dp.`
      );
    }
    if (campaigns.length * (budget + 1) > MAX_DP_CELLS) {
      throw createValidationError(
        "Input size exceeds the maximum supported DP table limit."
      );
    }
  }

  for (let i = 0; i < campaigns.length; i++) {
    const campaign = campaigns[i];
    if (!isPlainObject(campaign)) {
      throw createValidationError(`campaigns[${i}] must be an object.`);
    }

    if (
      campaign.id !== undefined &&
      (typeof campaign.id !== "string" || campaign.id.trim().length === 0)
    ) {
      throw createValidationError(
        `campaigns[${i}].id must be a non-empty string when provided.`
      );
    }

    if (
      campaign.name !== undefined &&
      (typeof campaign.name !== "string" || campaign.name.trim().length === 0)
    ) {
      throw createValidationError(
        `campaigns[${i}].name must be a non-empty string when provided.`
      );
    }

    if (
      typeof campaign.cost !== "number" ||
      !Number.isFinite(campaign.cost) ||
      campaign.cost <= 0
    ) {
      throw createValidationError(
        `campaigns[${i}].cost must be a finite number greater than 0.`
      );
    }

    if (usesDP && !Number.isInteger(campaign.cost)) {
      throw createValidationError(
        `campaigns[${i}].cost must be an integer greater than 0 for dp.`
      );
    }

    if (
      typeof campaign.revenue !== "number" ||
      !Number.isFinite(campaign.revenue) ||
      campaign.revenue < 0
    ) {
      throw createValidationError(
        `campaigns[${i}].revenue must be a non-negative finite number.`
      );
    }
  }

  return { budget, campaigns, algorithm };
}

function roundToTwo(value) {
  return Number(value.toFixed(2));
}

function calculateBudgetUtilization(totalCost, budget) {
  if (budget === 0) {
    return 0;
  }
  return roundToTwo((totalCost / budget) * 100);
}

function normalizeFloat(value) {
  return Number(value.toPrecision(12));
}

function formatAlgorithmResult(result, budget) {
  return {
    selectedCampaigns: result.selectedCampaigns,
    selectedCount: result.selectedCampaigns.length,
    totalCost: normalizeFloat(result.totalCost),
    totalRevenue: normalizeFloat(result.totalRevenue),
    unusedBudget: normalizeFloat(result.unusedBudget),
    budgetUtilization: calculateBudgetUtilization(result.totalCost, budget),
  };
}

/**
 * POST /api/optimize
 * Executes either Greedy or 0/1 Knapsack DP on the provided campaigns and budget.
 */
router.post("/optimize", (req, res, next) => {
  try {
    const { budget, campaigns, algorithm } = validateRequestPayload(req.body, {
      requireAlgorithm: true,
    });

    const rawResult =
      algorithm === "greedy"
        ? greedy(campaigns, budget)
        : knapsackDP(campaigns, budget);

    res.status(200).json({
      algorithm,
      budget,
      ...formatAlgorithmResult(rawResult, budget),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/compare
 * Executes both Greedy and 0/1 Knapsack DP on the same input and compares results.
 */
router.post("/compare", (req, res, next) => {
  try {
    const { budget, campaigns } = validateRequestPayload(req.body, {
      requireAlgorithm: false,
    });

    const greedyFormatted = formatAlgorithmResult(
      greedy(campaigns, budget),
      budget
    );
    const dpFormatted = formatAlgorithmResult(
      knapsackDP(campaigns, budget),
      budget
    );

    const revenueDifference = roundToTwo(
      dpFormatted.totalRevenue - greedyFormatted.totalRevenue
    );

    let percentageImprovement;
    if (greedyFormatted.totalRevenue === 0) {
      percentageImprovement = dpFormatted.totalRevenue === 0 ? 0 : null;
    } else {
      percentageImprovement = roundToTwo(
        (revenueDifference / greedyFormatted.totalRevenue) * 100
      );
    }

    res.status(200).json({
      budget,
      greedy: greedyFormatted,
      dp: dpFormatted,
      comparison: {
        revenueComparison: {
          greedy: greedyFormatted.totalRevenue,
          dp: dpFormatted.totalRevenue,
        },
        budgetUtilization: {
          greedy: greedyFormatted.budgetUtilization,
          dp: dpFormatted.budgetUtilization,
        },
        revenueDifference,
        percentageImprovement,
        optimalAlgorithm: revenueDifference > 0 ? "dp" : "tie",
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
