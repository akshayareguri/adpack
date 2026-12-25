import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";

import { bruteForce } from "../src/algorithms/bruteForce.js";
import { greedy } from "../src/algorithms/greedy.js";
import { knapsackDP } from "../src/algorithms/knapsackDP.js";

const RANDOM_SEED = 20261211;
const WARMUP_RUNS = 25;
const TIMED_REPETITIONS = 200;
const MAX_BRUTE_FORCE_VERIFY_SIZE = 15;

const PARCEL_LABELS = [
  "Electronics Crate",
  "Grocery Crate",
  "Medicine Cold Pack",
  "Appliance Box",
  "Hardware Toolkit Box",
  "Bookstore Carton",
  "Pharma Supply Pack",
  "Fresh Produce Basket",
  "Document Courier Pack",
  "Furniture Flat-Pack",
  "Fragile Glassware Box",
  "Apparel Shipping Bag",
  "Auto Parts Carton",
  "Kitchen Supply Box",
  "Office Stationery Pack",
];

/**
 * Mulberry32 deterministic pseudo-random number generator.
 * Produces identical sequences across runs for a fixed integer seed.
 */
function createSeededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deliberately constructed parcel dataset where Greedy (ratio-first) fails to find
 * the optimal load because its top-ratio pick leaves unusable van weight capacity.
 */
function createGreedyTrapDataset() {
  const campaigns = [
    {
      id: "TRAP-01",
      name: "Heavy Electronics Crate",
      cost: 55,
      revenue: 110, // ratio: 2.00
    },
    {
      id: "TRAP-02",
      name: "Medicine Cold Box A",
      cost: 50,
      revenue: 95, // ratio: 1.90
    },
    {
      id: "TRAP-03",
      name: "Medicine Cold Box B",
      cost: 50,
      revenue: 95, // ratio: 1.90
    },
    {
      id: "TRAP-04",
      name: "Grocery Crate",
      cost: 30,
      revenue: 48, // ratio: 1.60
    },
    {
      id: "TRAP-05",
      name: "Bookstore Carton",
      cost: 25,
      revenue: 35, // ratio: 1.40
    },
    {
      id: "TRAP-06",
      name: "Document Courier Pack",
      cost: 20,
      revenue: 24, // ratio: 1.20
    },
  ];

  // Van weight limit 100 kg: Greedy picks TRAP-01 (55) + TRAP-04 (30) = weight 85, fee 158.
  // DP picks TRAP-02 (50) + TRAP-03 (50) = weight 100, fee 190.
  return {
    name: "Greedy-Trap Parcel Dataset (Deliberate)",
    description:
      "Hand-crafted 6-parcel dataset where Greedy's highest-ratio pick blocks the optimal 100 kg pair.",
    campaigns,
    budget: 100,
  };
}

/**
 * Generates a reproducible synthetic dataset of n parcels with integer weights (kg)
 * and integer delivery fees (₹), plus a realistic van weight limit (~55% of total weight).
 */
function generateSyntheticDataset(count, rand) {
  const campaigns = [];
  let totalCostSum = 0;

  for (let i = 0; i < count; i++) {
    const label = PARCEL_LABELS[i % PARCEL_LABELS.length];
    const cost = 20 + Math.floor(rand() * 121); // integer weight in [20, 140] kg
    const multiplier = 1.25 + rand() * 0.95; // fee-to-weight ratio roughly 1.25x to 2.20x
    const bonus = Math.floor(rand() * 25);
    const revenue = Math.round(cost * multiplier + bonus);

    totalCostSum += cost;
    campaigns.push({
      id: `SYN-${count}-${String(i + 1).padStart(2, "0")}`,
      name: `${label} #${i + 1}`,
      cost,
      revenue,
    });
  }

  const budget = Math.floor(totalCostSum * 0.55);

  return {
    name: `Synthetic ${count} Parcels`,
    description: `Seeded random dataset (${count} parcels, van weight limit set to 55% of total weight).`,
    campaigns,
    budget,
  };
}

/**
 * Measures average execution time (in ms) for fn(campaigns, budget)
 * using performance.now() after a warmup phase.
 */
function measureAverageRuntimeMs(fn, campaigns, budget) {
  let latestResult = null;

  for (let i = 0; i < WARMUP_RUNS; i++) {
    latestResult = fn(campaigns, budget);
  }

  const startTime = performance.now();
  for (let i = 0; i < TIMED_REPETITIONS; i++) {
    latestResult = fn(campaigns, budget);
  }
  const totalElapsedMs = performance.now() - startTime;

  return {
    averageMs: totalElapsedMs / TIMED_REPETITIONS,
    result: latestResult,
  };
}

/**
 * Calculates deterministic DP table cell count and estimated numeric array footprint.
 * Note: Raw V8 heapUsed deltas around small allocations can be skewed or negative due to GC,
 * so we report exact table cell dimensions alongside estimated 8-byte-per-cell storage.
 */
function computeDpTableFootprint(dpTable) {
  const rows = dpTable.length;
  const cols = rows > 0 ? dpTable[0].length : 0;
  const totalCells = rows * cols;
  // In 64-bit V8, each element slot in a standard JS number array uses 8 bytes.
  const estimatedBytes = totalCells * 8;
  const estimatedKB = estimatedBytes / 1024;

  return {
    rows,
    cols,
    totalCells,
    estimatedKB,
  };
}

/**
 * Runs Greedy, 0/1 Knapsack DP, and (for small datasets only) Brute Force verification.
 */
function benchmarkDataset(dataset) {
  const { name, description, campaigns, budget, seed } = dataset;

  const greedyRun = measureAverageRuntimeMs(greedy, campaigns, budget);
  const dpRun = measureAverageRuntimeMs(knapsackDP, campaigns, budget);

  const greedyRevenue = greedyRun.result.totalRevenue;
  const dpRevenue = dpRun.result.totalRevenue;
  const revenueDifference = dpRevenue - greedyRevenue;
  const improvementPercent =
    greedyRevenue > 0 ? (revenueDifference / greedyRevenue) * 100 : 0;

  const dpFootprint = computeDpTableFootprint(dpRun.result.dpResult.dpTable);

  // Only run exponential Brute Force on small datasets for correctness verification
  let bruteForceStatus = `Skipped (n=${campaigns.length} > ${MAX_BRUTE_FORCE_VERIFY_SIZE}; avoids O(2^n))`;
  if (campaigns.length <= MAX_BRUTE_FORCE_VERIFY_SIZE) {
    const bfResult = bruteForce(campaigns, budget);
    if (bfResult.totalRevenue !== dpRevenue) {
      throw new Error(
        `Verification failed on "${name}": DP=${dpRevenue}, BruteForce=${bfResult.totalRevenue}`
      );
    }
    if (dpRun.result.totalCost > budget) {
      throw new Error(
        `Budget constraint violated on "${name}": DP cost=${dpRun.result.totalCost} > ${budget}`
      );
    }
    bruteForceStatus = `Verified (DP == BF = ${bfResult.totalRevenue})`;
  }

  return {
    name,
    description,
    seed: seed ?? null,
    campaignCount: campaigns.length,
    budget,
    greedyRevenue,
    greedyCost: greedyRun.result.totalCost,
    greedySelectedCount: greedyRun.result.selectedCampaigns.length,
    dpRevenue,
    dpCost: dpRun.result.totalCost,
    dpSelectedCount: dpRun.result.selectedCampaigns.length,
    revenueDifference,
    improvementPercent,
    greedyAvgMs: greedyRun.averageMs,
    dpAvgMs: dpRun.averageMs,
    dpFootprint,
    bruteForceStatus,
  };
}


const DIVERGENCE_SEED_BASE = 1000;
const MAX_SEED_ATTEMPTS = 5000;
const RATE_TRIALS = 500;
const RATE_SIZES = [10, 20, 30];

/**
 * Sir's brief needs cases where Greedy and DP really differ. This tries seeds
 * one by one and keeps the first dataset where DP earns more than Greedy.
 * The seed is stored so the case can be repeated exactly.
 */
function findDivergentDataset(count) {
  for (let attempt = 1; attempt <= MAX_SEED_ATTEMPTS; attempt++) {
    const seed = DIVERGENCE_SEED_BASE + count * 10000 + attempt;
    const dataset = generateSyntheticDataset(count, createSeededRandom(seed));
    const g = greedy(dataset.campaigns, dataset.budget).totalRevenue;
    const d = knapsackDP(dataset.campaigns, dataset.budget).totalRevenue;
    if (d > g) {
      return {
        ...dataset,
        seed,
        description: `Seeded random dataset (${count} parcels, van weight limit set to 55% of total weight). Seed ${seed}, the first seed where DP beats Greedy (found after ${attempt} attempts).`,
      };
    }
  }
  throw new Error(`No divergent dataset found for n=${count}`);
}

/**
 * Counts how often Greedy loses over many random datasets, so the reported
 * gain is not based only on hand-picked lucky cases.
 */
function measureDivergenceRates() {
  return RATE_SIZES.map((n) => {
    let losses = 0;
    let gainSum = 0;
    let maxGain = 0;
    for (let seed = 1; seed <= RATE_TRIALS; seed++) {
      const { campaigns, budget } = generateSyntheticDataset(
        n,
        createSeededRandom(seed)
      );
      const g = greedy(campaigns, budget).totalRevenue;
      const d = knapsackDP(campaigns, budget).totalRevenue;
      const gain = g > 0 ? ((d - g) / g) * 100 : 0;
      if (d > g) losses++;
      gainSum += gain;
      maxGain = Math.max(maxGain, gain);
    }
    return {
      campaignCount: n,
      trials: RATE_TRIALS,
      greedyLossPercent: (losses / RATE_TRIALS) * 100,
      avgGainAllPercent: gainSum / RATE_TRIALS,
      maxGainPercent: maxGain,
    };
  });
}

const SCALING_CAMPAIGN_COUNT = 30;
const SCALING_BUDGETS = [100, 500, 1000, 2000, 5000, 10000, 20000];

/**
 * Keeps the parcels fixed and only grows the van weight limit, so any change in DP
 * runtime is caused by the weight limit alone (DP is O(n * B)).
 */
function runBudgetScaling() {
  const base = generateSyntheticDataset(
    SCALING_CAMPAIGN_COUNT,
    createSeededRandom(RANDOM_SEED)
  );
  return SCALING_BUDGETS.map((budget) => {
    const greedyRun = measureAverageRuntimeMs(greedy, base.campaigns, budget);
    const dpRun = measureAverageRuntimeMs(knapsackDP, base.campaigns, budget);
    return {
      budget,
      cells: (SCALING_CAMPAIGN_COUNT + 1) * (budget + 1),
      greedyAvgMs: greedyRun.averageMs,
      dpAvgMs: dpRun.averageMs,
    };
  });
}

function formatMs(value) {
  return value.toFixed(4);
}

function formatPct(value) {
  return `${value.toFixed(2)}%`;
}

/**
 * Builds the markdown report saved to docs/benchmark-results.md from measured results.
 */
function buildMarkdownReport(results, metadata, scaling, rates) {
  const lines = [];

  lines.push("# ParcelPack Benchmark Results: Greedy vs. 0/1 Knapsack DP");
  lines.push("");
  lines.push(
    "Generated automatically by [`server/benchmark/benchmark.js`](../server/benchmark/benchmark.js) using real `performance.now()` measurements."
  );
  lines.push("");
  lines.push("## Run Configuration");
  lines.push("");
  lines.push(`- **Executed At:** ${metadata.executedAt}`);
  lines.push(`- **Node.js Version:** ${metadata.nodeVersion}`);
  lines.push(`- **Platform:** ${metadata.platform} (${metadata.arch})`);
  lines.push(`- **PRNG Seed:** \`${metadata.seed}\` (Mulberry32, reproducible)`);
  lines.push(`- **Warmup Runs per Algorithm:** ${metadata.warmupRuns}`);
  lines.push(`- **Timed Repetitions per Algorithm:** ${metadata.timedRepetitions}`);
  lines.push(
    `- **Brute Force Verification Limit:** ` +
      `\`n <= ${MAX_BRUTE_FORCE_VERIFY_SIZE}\` (exponential \`O(2^n)\` is never run on larger datasets)`
  );
  lines.push("");
  lines.push("## Benchmark Methodology");
  lines.push("");
  lines.push(
    "1. **Reproducible Synthetic Data:** A deterministic Mulberry32 PRNG generates parcels with integer weights (`20–140` kg), fee-scaled values (`1.25x–2.20x + 0–24` ₹), and constrained van weight limits set to `55%` of total parcel weight."
  );
  lines.push(
    "2. **Greedy-Trap & Divergent Datasets:** Includes a hand-crafted 6-parcel trap (`weight limit = 100` kg) plus deterministic seed searches (`findDivergentDataset`) for `n = 10, 20, 30` alongside identical inputs for both algorithms."
  );
  lines.push(
    `3. **Timing Protocol:** Each algorithm runs \`${WARMUP_RUNS}\` warmup iterations (for V8 JIT stabilization) followed by \`${TIMED_REPETITIONS}\` timed repetitions measured via Node.js \`performance.now()\`, reporting \`totalElapsedMs / ${TIMED_REPETITIONS}\`.`
  );
  lines.push(
    `4. **Small-Dataset Verification:** Datasets with \`n <= ${MAX_BRUTE_FORCE_VERIFY_SIZE}\` are verified once against \`bruteForce()\` to confirm \`DP === BruteForce\` and \`totalCost <= budget\`. Exponential \`O(2^n)\` Brute Force is skipped on larger datasets.`
  );
  lines.push(
    `5. **500-Trial Loss Rate & Weight-Limit Scaling Sweeps:** Evaluates \`${RATE_TRIALS}\` random seeds (\`1..${RATE_TRIALS}\`) for \`n = 10, 20, 30\` to measure overall Greedy loss frequency, and fixes \`n = ${SCALING_CAMPAIGN_COUNT}\` across weight limits \`${SCALING_BUDGETS.join(", ")}\` kg to isolate \`O(n * B)\` scaling.`
  );
  lines.push(
    "6. **Deterministic DP Memory Reporting:** Reports exact `(n + 1) x (B + 1)` DP table dimensions and estimated numeric slot footprint (`cells * 8` bytes) instead of GC-sensitive `heapUsed` deltas."
  );
  lines.push("");
  lines.push("## Summary Comparison Table");
  lines.push("");
  lines.push(
    "| Dataset | Parcels | Weight Limit (kg) | Greedy Fee (₹) | DP Fee (₹) | Fee Diff (₹) | Improvement | Greedy Avg (ms) | DP Avg (ms) | DP Table Memory (Cells / Est. KB) | Brute Force Check |"
  );
  lines.push(
    "| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |"
  );

  for (const r of results) {
    lines.push(
      `| ${r.name} | ${r.campaignCount} | ${r.budget} | ${r.greedyRevenue} | ${r.dpRevenue} | +${r.revenueDifference} | ${formatPct(r.improvementPercent)} | ${formatMs(r.greedyAvgMs)} | ${formatMs(r.dpAvgMs)} | ${r.dpFootprint.totalCells.toLocaleString("en-US")} cells (~${r.dpFootprint.estimatedKB.toFixed(2)} KB) | ${r.bruteForceStatus} |`
    );
  }

  lines.push("");
  lines.push("## Dataset Details");
  lines.push("");

  for (const r of results) {
    lines.push(`### ${r.name}`);
    lines.push(`- **Notes:** ${r.description}`);
    lines.push(
      `- **Greedy Selection:** ${r.greedySelectedCount} parcels, weight \`${r.greedyCost}/${r.budget}\` kg, delivery fee \`₹${r.greedyRevenue}\``
    );
    lines.push(
      `- **DP Selection:** ${r.dpSelectedCount} parcels, weight \`${r.dpCost}/${r.budget}\` kg, delivery fee \`₹${r.dpRevenue}\``
    );
    lines.push(
      `- **DP Table Dimensions:** \`${r.dpFootprint.rows} x ${r.dpFootprint.cols}\` = \`${r.dpFootprint.totalCells.toLocaleString("en-US")}\` cells (~${r.dpFootprint.estimatedKB.toFixed(2)} KB numeric array footprint)`
    );
    lines.push(`- **Correctness Check:** ${r.bruteForceStatus}`);
    lines.push("");
  }

  const trap = results[0];
  const syn10 = results.find((r) => r.campaignCount === 10);
  const syn30 = results.find((r) => r.campaignCount === 30);

  lines.push("## How Often Greedy Loses (all random datasets, not only the ones above)");
  lines.push("");
  lines.push(
    `Each row uses ${RATE_TRIALS} random datasets (seeds 1 to ${RATE_TRIALS}). Use these averages, not the single cases above, when quoting an overall improvement.`
  );
  lines.push("");
  lines.push("| Parcels | Greedy loses | Avg DP gain (all datasets) | Max DP gain |");
  lines.push("| :---: | :---: | :---: | :---: |");
  for (const r of rates) {
    lines.push(
      `| ${r.campaignCount} | ${formatPct(r.greedyLossPercent)} | ${formatPct(r.avgGainAllPercent)} | ${formatPct(r.maxGainPercent)} |`
    );
  }
  lines.push("");

  lines.push("## DP Runtime as the Van Weight Limit Grows (parcels fixed)");
  lines.push("");
  lines.push(
    `Same ${SCALING_CAMPAIGN_COUNT} parcels every row. Only the van weight limit changes, so the change in DP time is caused by the weight limit alone.`
  );
  lines.push("");
  lines.push("| Weight Limit (kg) | DP Table Cells | Greedy Avg (ms) | DP Avg (ms) |");
  lines.push("| :---: | :---: | :---: | :---: |");
  for (const row of scaling) {
    lines.push(
      `| ${row.budget} | ${row.cells.toLocaleString("en-US")} | ${formatMs(row.greedyAvgMs)} | ${formatMs(row.dpAvgMs)} |`
    );
  }
  lines.push("");
  lines.push(
    "DP time rises roughly in step with the van weight limit (O(n * B)), while Greedy stays flat because it only depends on n."
  );
  lines.push("");

  lines.push("## Key Trade-Offs Observed");
  lines.push("");
  lines.push("### 1. Solution Quality (Exactness vs. Heuristic)");
  lines.push(
    `- **0/1 Knapsack DP** guarantees the mathematically optimal delivery fee on every integer weight-limit dataset (verified against Brute Force on small datasets).`
  );
  lines.push(
    `- On **${trap.name}**, Greedy achieved \`₹${trap.greedyRevenue}\` while DP achieved \`₹${trap.dpRevenue}\` (+₹${trap.revenueDifference}, a **${formatPct(trap.improvementPercent)}** gain) because Greedy's highest-ratio pick left van capacity that could not accommodate better paired combinations.`
  );
  lines.push("");
  lines.push("### 2. Execution Time (Measured Runtime)");
  if (syn10 && syn30) {
    lines.push(
      `- **Greedy** stayed very fast across all sizes: \`${formatMs(syn10.greedyAvgMs)} ms\` at 10 parcels and \`${formatMs(syn30.greedyAvgMs)} ms\` at 30 parcels.`
    );
    lines.push(
      `- **DP** took \`${formatMs(syn10.dpAvgMs)} ms\` at 10 parcels (weight limit \`${syn10.budget}\` kg) and \`${formatMs(syn30.dpAvgMs)} ms\` at 30 parcels (weight limit \`${syn30.budget}\` kg). DP is an **exact** algorithm, not a faster one—it trades extra CPU work and memory to inspect every \`(parcel, weight limit)\` subproblem.`
    );
  }
  lines.push("");
  lines.push("### 3. Time & Space Complexity");
  lines.push(
    "- **Greedy:** `O(n log n)` time, `O(n)` space — runtime depends only on the number of parcels `n`, completely independent of van weight limit `B`."
  );
  lines.push(
    "- **0/1 Knapsack DP:** `O(n * B)` time and `O(n * B)` space — as both `n` and `B` grow, both runtime and DP table memory scale proportionally (pseudo-polynomial complexity)."
  );
  lines.push(
    "- **Brute Force:** `O(2^n)` time, `O(n)` space — practical only for small correctness checks (`n <= 15` in this benchmark)."
  );
  lines.push("");
  lines.push("### Note on Memory Measurement");
  lines.push(
    "- Node.js `process.memoryUsage().heapUsed` fluctuates with V8 garbage collection and can even appear negative around small allocations. Therefore, DP memory usage is reported deterministically using the exact `(n + 1) x (B + 1)` DP table cell count and estimated 8-byte slot footprint (`cells * 8` bytes)."
  );
  lines.push("");

  return lines.join("\n");
}

function printConsoleSummary(results) {
  console.log("\n=== ParcelPack Benchmark: Greedy vs. 0/1 Knapsack DP ===");
  console.log(
    `Seed: ${RANDOM_SEED} | Warmup: ${WARMUP_RUNS} | Repetitions: ${TIMED_REPETITIONS}\n`
  );

  const tableRows = results.map((r) => ({
    Dataset: r.name,
    n: r.campaignCount,
    "Limit (kg)": r.budget,
    "Greedy Fee": r.greedyRevenue,
    "DP Fee": r.dpRevenue,
    "Diff (+)": r.revenueDifference,
    "Gain %": formatPct(r.improvementPercent),
    "Greedy (ms)": formatMs(r.greedyAvgMs),
    "DP (ms)": formatMs(r.dpAvgMs),
    "DP Table KB": Number(r.dpFootprint.estimatedKB.toFixed(2)),
    "Brute Force": r.bruteForceStatus,
  }));

  console.table(tableRows);
}

async function main() {
  const datasets = [
    createGreedyTrapDataset(),
    findDivergentDataset(10),
    findDivergentDataset(20),
    findDivergentDataset(30),
  ];

  const results = datasets.map(benchmarkDataset);
  const scaling = runBudgetScaling();
  const rates = measureDivergenceRates();

  const metadata = {
    executedAt: new Date().toISOString(),
    nodeVersion: process.version,
    platform: process.platform,
    arch: process.arch,
    seed: RANDOM_SEED,
    warmupRuns: WARMUP_RUNS,
    timedRepetitions: TIMED_REPETITIONS,
  };

  printConsoleSummary(results);
  console.log("DP runtime as the van weight limit grows (30 parcels fixed):");
  console.table(
    scaling.map((r) => ({
      "Limit (kg)": r.budget,
      Cells: r.cells,
      "Greedy (ms)": formatMs(r.greedyAvgMs),
      "DP (ms)": formatMs(r.dpAvgMs),
    }))
  );

  const currentFilePath = fileURLToPath(import.meta.url);
  const currentDir = path.dirname(currentFilePath);
  const docsDir = path.resolve(currentDir, "../../docs");
  const outputPath = path.join(docsDir, "benchmark-results.md");

  await mkdir(docsDir, { recursive: true });
  const markdownReport = buildMarkdownReport(results, metadata, scaling, rates);
  await writeFile(outputPath, markdownReport, "utf8");

  // JSON copy of the same measurements, for the website's Benchmark page.
  const jsonPath = path.join(docsDir, "benchmark-results.json");
  await writeFile(
    jsonPath,
    JSON.stringify({ metadata, results, divergenceRates: rates, budgetScaling: scaling }, null, 2),
    "utf8"
  );

  console.log(`Saved benchmark report to: ${outputPath}`);
  console.log(`Saved benchmark JSON to: ${jsonPath}\n`);
}

main().catch((err) => {
  console.error("Benchmark failed:", err);
  process.exitCode = 1;
});