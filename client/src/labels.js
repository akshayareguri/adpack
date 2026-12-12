/**
 * Centralized user-facing labels for AdPack (IPL Ad-Break Planner).
 * API payload keys and internal state variables stay untouched;
 * only UI-facing labels live here.
 */
export const LABELS = {
  app: {
    name: "AdPack",
    subtitle: "IPL Ad-Break Planner",
    tagline:
      "Maximize commercial break revenue across live IPL overs using 0/1 Knapsack Dynamic Programming vs. Greedy scheduling.",
    footerNote: "IPL Ad-Break Analytics • 0/1 Knapsack DP vs. Greedy",
  },

  nav: {
    dashboard: "Dashboard",
    ads: "Ad Management",
    optimizer: "Ad Optimizer",
    comparison: "Algorithm Comparison",
    benchmarks: "Benchmarks",
  },

  fields: {
    budget: "Break length (sec)",
    airtimeAvailable: "Airtime available",
    cost: "Ad duration (sec)",
    revenue: "Revenue (₹ lakh)",
    revenuePerSecond: "Revenue / sec (₹ lakh/s)",
    selectedCampaigns: "Selected ads",
    totalCost: "Airtime used (sec)",
    unusedBudget: "Airtime unused (sec)",
    budgetUtilization: "Break filled (%)",
    adId: "Ad ID",
    adName: "Ad name",
    adSlot: "Match slot",
    adCategory: "Category",
    availableAdsCount: "Available ads",
    maxPossibleRevenue: "Maximum possible revenue",
    optimalBreakFilled: "Break filled (%)",
  },

  entities: {
    singular: "ad",
    plural: "ads",
    singularTitle: "Ad",
    pluralTitle: "Ads",
  },

  algorithms: {
    dp: {
      id: "dp",
      name: "0/1 Knapsack DP",
      shortName: "DP (Optimal)",
      badge: "Exact Optimal",
      description:
        "Evaluates every airtime capacity subproblem to guarantee the highest possible total revenue.",
    },
    greedy: {
      id: "greedy",
      name: "Greedy (Ratio Heuristic)",
      shortName: "Greedy",
      badge: "Fast Heuristic",
      description:
        "Sorts ads by revenue per second and picks each fitting ad once. Fast, but can miss optimal combinations.",
    },
    tie: {
      name: "Tie (Same Revenue)",
    },
  },

  comparison: {
    revenueDifference: "Revenue difference (DP − Greedy)",
    percentageImprovement: "Percentage improvement",
    optimalAlgorithm: "Best algorithm",
    chartTitle: "Revenue comparison: Greedy vs. 0/1 Knapsack DP",
    tieBanner:
      "Greedy found the optimal combination at this break length. DP is guaranteed to be optimal, and here Greedy happened to match it.",
    dpAdvantageBanner: (difference, percentText) =>
      `DP earns ₹${difference} lakh more (${percentText}) than Greedy at this break length.`,
  },

  benchmarks: {
    title: "Algorithm Benchmarks",
    subtitle:
      "Real Node.js measurements comparing Greedy and 0/1 Knapsack DP across datasets, break lengths, and 1,500 random trials.",
    keyTakeawayTitle: "Key Takeaway: Why Use DP?",
    keyTakeawayBody:
      "DP is NOT faster than Greedy. Its advantage is the best revenue: Greedy runs in O(n log n) time independent of break length, while 0/1 Knapsack DP runs in O(n × B) time to guarantee the mathematically optimal ad selection.",
    datasetTableTitle: "Per-Dataset Comparison (Greedy vs. DP)",
    budgetGrowthTableTitle: "Break-Length Scaling (DP Time vs. Break Length)",
    greedyLossTableTitle: "How Often Greedy Loses (500 Random Trials per Size)",
    timeChartTitle: "Ad Count vs. Average Execution Time (ms)",
    revenueChartTitle: "Revenue Gap Between Greedy and DP (₹ lakh)",
  },

  common: {
    notAvailable: "n/a",
    loading: "Loading...",
    retry: "Retry",
    resetAds: "Reset default IPL ads",
    refresh: "Refresh",
  },
};
