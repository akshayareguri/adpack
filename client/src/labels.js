/**
 * Centralized user-facing labels for ParcelPack (Delivery-Van Load Optimiser).
 * API payload keys and internal state variables stay untouched;
 * only UI-facing labels live here.
 */
export const LABELS = {
  app: {
    name: "ParcelPack",
    subtitle: "Delivery-Van Load Optimiser",
    tagline:
      "Maximize delivery fee earnings per van trip using 0/1 Knapsack Dynamic Programming vs. Greedy load selection.",
    footerNote: "Delivery-Van Load Analytics • 0/1 Knapsack DP vs. Greedy",
  },

  nav: {
    dashboard: "Dashboard",
    ads: "Parcel Management",
    optimizer: "Load Optimizer",
    comparison: "Algorithm Comparison",
    benchmarks: "Benchmarks",
  },

  fields: {
    budget: "Van weight limit (kg)",
    airtimeAvailable: "Capacity available",
    cost: "Parcel weight (kg)",
    revenue: "Delivery fee (₹)",
    revenuePerSecond: "Fee / kg (₹/kg)",
    selectedCampaigns: "Selected parcels",
    totalCost: "Weight used (kg)",
    unusedBudget: "Capacity unused (kg)",
    budgetUtilization: "Van filled (%)",
    adId: "Parcel ID",
    adName: "Parcel name",
    adSlot: "Delivery route",
    adCategory: "Category",
    availableAdsCount: "Available parcels",
    maxPossibleRevenue: "Maximum delivery fee",
    optimalBreakFilled: "Van filled (%)",
  },

  entities: {
    singular: "parcel",
    plural: "parcels",
    singularTitle: "Parcel",
    pluralTitle: "Parcels",
  },

  algorithms: {
    dp: {
      id: "dp",
      name: "0/1 Knapsack DP",
      shortName: "DP (Optimal)",
      badge: "Exact Optimal",
      description:
        "Evaluates every weight capacity subproblem to guarantee the highest possible total delivery fee.",
    },
    greedy: {
      id: "greedy",
      name: "Greedy (Ratio Heuristic)",
      shortName: "Greedy",
      badge: "Fast Heuristic",
      description:
        "Sorts parcels by delivery fee per kg and loads each fitting parcel once. Fast, but can miss optimal combinations.",
    },
    tie: {
      name: "Tie (Same Delivery Fee)",
    },
  },

  comparison: {
    revenueDifference: "Delivery fee difference (DP − Greedy)",
    percentageImprovement: "Percentage improvement",
    optimalAlgorithm: "Best algorithm",
    chartTitle: "Delivery fee comparison: Greedy vs. 0/1 Knapsack DP",
    tieBanner:
      "Greedy found the optimal load at this van weight limit. DP is guaranteed to be optimal, and here Greedy happened to match it.",
    dpAdvantageBanner: (difference, percentText) =>
      `DP earns ₹${difference} more (${percentText}) than Greedy at this van weight limit.`,
  },

  benchmarks: {
    title: "Algorithm Benchmarks",
    subtitle:
      "Real Node.js measurements comparing Greedy and 0/1 Knapsack DP across datasets, van weight limits, and 1,500 random trials.",
    keyTakeawayTitle: "Key Takeaway: Why Use DP?",
    keyTakeawayBody:
      "DP is NOT faster than Greedy. Its advantage is the highest delivery fee: Greedy runs in O(n log n) time independent of van weight limit, while 0/1 Knapsack DP runs in O(n × B) time to guarantee the mathematically optimal parcel selection.",
    datasetTableTitle: "Per-Dataset Comparison (Greedy vs. DP)",
    budgetGrowthTableTitle: "Weight-Limit Scaling (DP Time vs. Van Weight Limit)",
    greedyLossTableTitle: "How Often Greedy Loses (500 Random Trials per Size)",
    timeChartTitle: "Parcel Count vs. Average Execution Time (ms)",
    revenueChartTitle: "Delivery Fee Gap Between Greedy and DP (₹)",
  },

  common: {
    notAvailable: "n/a",
    loading: "Loading...",
    retry: "Retry",
    resetAds: "Reset default parcels",
    refresh: "Refresh",
  },
};
