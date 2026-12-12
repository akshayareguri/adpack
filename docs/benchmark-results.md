# AdPack Benchmark Results: Greedy vs. 0/1 Knapsack DP

Generated automatically by [`server/benchmark/benchmark.js`](../server/benchmark/benchmark.js) using real `performance.now()` measurements.

## Run Configuration

- **Executed At:** 2026-12-12T02:52:19.796Z
- **Node.js Version:** v24.20.0
- **Platform:** win32 (x64)
- **PRNG Seed:** `20261211` (Mulberry32, reproducible)
- **Warmup Runs per Algorithm:** 25
- **Timed Repetitions per Algorithm:** 200
- **Brute Force Verification Limit:** `n <= 15` (exponential `O(2^n)` is never run on larger datasets)

## Benchmark Methodology

1. **Reproducible Synthetic Data:** A deterministic Mulberry32 PRNG generates campaigns with integer costs (`20–140`), efficiency-scaled revenues (`1.25x–2.20x + 0–24`), and constrained budgets set to `55%` of total campaign cost.
2. **Greedy-Trap & Divergent Datasets:** Includes a hand-crafted 6-campaign trap (`budget = 100`) plus deterministic seed searches (`findDivergentDataset`) for `n = 10, 20, 30` alongside identical inputs for both algorithms.
3. **Timing Protocol:** Each algorithm runs `25` warmup iterations (for V8 JIT stabilization) followed by `200` timed repetitions measured via Node.js `performance.now()`, reporting `totalElapsedMs / 200`.
4. **Small-Dataset Verification:** Datasets with `n <= 15` are verified once against `bruteForce()` to confirm `DP === BruteForce` and `totalCost <= budget`. Exponential `O(2^n)` Brute Force is skipped on larger datasets.
5. **500-Trial Loss Rate & Budget-Scaling Sweeps:** Evaluates `500` random seeds (`1..500`) for `n = 10, 20, 30` to measure overall Greedy loss frequency, and fixes `n = 30` across budgets `100, 500, 1000, 2000, 5000, 10000, 20000` to isolate `O(n * B)` scaling.
6. **Deterministic DP Memory Reporting:** Reports exact `(n + 1) x (B + 1)` DP table dimensions and estimated numeric slot footprint (`cells * 8` bytes) instead of GC-sensitive `heapUsed` deltas.

## Summary Comparison Table

| Dataset | Campaigns | Budget | Greedy Revenue | DP Revenue | Revenue Diff | Improvement | Greedy Avg (ms) | DP Avg (ms) | DP Table Memory (Cells / Est. KB) | Brute Force Check |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| Greedy-Trap IPL Dataset (Deliberate) | 6 | 100 | 158 | 190 | +32 | 20.25% | 0.0106 | 0.0300 | 707 cells (~5.52 KB) | Verified (DP == BF = 190) |
| Synthetic 10 Campaigns | 10 | 492 | 1015 | 1061 | +46 | 4.53% | 0.0033 | 0.0356 | 5,423 cells (~42.37 KB) | Verified (DP == BF = 1061) |
| Synthetic 20 Campaigns | 20 | 876 | 1837 | 1872 | +35 | 1.91% | 0.0023 | 0.1340 | 18,417 cells (~143.88 KB) | Skipped (n=20 > 15; avoids O(2^n)) |
| Synthetic 30 Campaigns | 30 | 1237 | 2685 | 2720 | +35 | 1.30% | 0.0043 | 0.2540 | 38,378 cells (~299.83 KB) | Skipped (n=30 > 15; avoids O(2^n)) |

## Dataset Details

### Greedy-Trap IPL Dataset (Deliberate)
- **Notes:** Hand-crafted 6-campaign dataset where Greedy's highest-ratio pick blocks the optimal 100-unit pair.
- **Greedy Selection:** 2 campaigns, cost `85/100`, revenue `158`
- **DP Selection:** 2 campaigns, cost `100/100`, revenue `190`
- **DP Table Dimensions:** `7 x 101` = `707` cells (~5.52 KB numeric array footprint)
- **Correctness Check:** Verified (DP == BF = 190)

### Synthetic 10 Campaigns
- **Notes:** Seeded random dataset (10 campaigns, budget set to 55% of total cost). Seed 101001, the first seed where DP beats Greedy (found after 1 attempts).
- **Greedy Selection:** 5 campaigns, cost `463/492`, revenue `1015`
- **DP Selection:** 5 campaigns, cost `492/492`, revenue `1061`
- **DP Table Dimensions:** `11 x 493` = `5,423` cells (~42.37 KB numeric array footprint)
- **Correctness Check:** Verified (DP == BF = 1061)

### Synthetic 20 Campaigns
- **Notes:** Seeded random dataset (20 campaigns, budget set to 55% of total cost). Seed 201001, the first seed where DP beats Greedy (found after 1 attempts).
- **Greedy Selection:** 13 campaigns, cost `851/876`, revenue `1837`
- **DP Selection:** 12 campaigns, cost `873/876`, revenue `1872`
- **DP Table Dimensions:** `21 x 877` = `18,417` cells (~143.88 KB numeric array footprint)
- **Correctness Check:** Skipped (n=20 > 15; avoids O(2^n))

### Synthetic 30 Campaigns
- **Notes:** Seeded random dataset (30 campaigns, budget set to 55% of total cost). Seed 301001, the first seed where DP beats Greedy (found after 1 attempts).
- **Greedy Selection:** 19 campaigns, cost `1218/1237`, revenue `2685`
- **DP Selection:** 18 campaigns, cost `1237/1237`, revenue `2720`
- **DP Table Dimensions:** `31 x 1238` = `38,378` cells (~299.83 KB numeric array footprint)
- **Correctness Check:** Skipped (n=30 > 15; avoids O(2^n))

## How Often Greedy Loses (all random datasets, not only the ones above)

Each row uses 500 random datasets (seeds 1 to 500). Use these averages, not the single cases above, when quoting an overall improvement.

| Campaigns | Greedy loses | Avg DP gain (all datasets) | Max DP gain |
| :---: | :---: | :---: | :---: |
| 10 | 69.60% | 2.90% | 21.07% |
| 20 | 76.00% | 1.26% | 7.00% |
| 30 | 80.60% | 0.85% | 4.97% |

## DP Runtime as the Budget Grows (campaigns fixed)

Same 30 campaigns every row. Only the budget changes, so the change in DP time is caused by the budget alone.

| Budget | DP Table Cells | Greedy Avg (ms) | DP Avg (ms) |
| :---: | :---: | :---: | :---: |
| 100 | 3,131 | 0.0076 | 0.0233 |
| 500 | 15,531 | 0.0046 | 0.1021 |
| 1000 | 31,031 | 0.0048 | 0.2076 |
| 2000 | 62,031 | 0.0055 | 0.7569 |
| 5000 | 155,031 | 0.0096 | 1.0414 |
| 10000 | 310,031 | 0.0039 | 2.4022 |
| 20000 | 620,031 | 0.0112 | 6.3009 |

DP time rises roughly in step with the budget (O(n * B)), while Greedy stays flat because it only depends on n.

## Key Trade-Offs Observed

### 1. Solution Quality (Exactness vs. Heuristic)
- **0/1 Knapsack DP** guarantees the mathematically optimal revenue on every integer-budget dataset (verified against Brute Force on small datasets).
- On **Greedy-Trap IPL Dataset (Deliberate)**, Greedy achieved `158` while DP achieved `190` (+32, a **20.25%** gain) because Greedy's highest-ratio pick left budget that could not accommodate better paired combinations.

### 2. Execution Time (Measured Runtime)
- **Greedy** stayed very fast across all sizes: `0.0033 ms` at 10 campaigns and `0.0043 ms` at 30 campaigns.
- **DP** took `0.0356 ms` at 10 campaigns (budget `492`) and `0.2540 ms` at 30 campaigns (budget `1237`). DP is an **exact** algorithm, not a faster one—it trades extra CPU work and memory to inspect every `(campaign, budget)` subproblem.

### 3. Time & Space Complexity
- **Greedy:** `O(n log n)` time, `O(n)` space — runtime depends only on the number of campaigns `n`, completely independent of budget size `B`.
- **0/1 Knapsack DP:** `O(n * B)` time and `O(n * B)` space — as both `n` and `B` grow, both runtime and DP table memory scale proportionally (pseudo-polynomial complexity).
- **Brute Force:** `O(2^n)` time, `O(n)` space — practical only for small correctness checks (`n <= 15` in this benchmark).

### Note on Memory Measurement
- Node.js `process.memoryUsage().heapUsed` fluctuates with V8 garbage collection and can even appear negative around small allocations. Therefore, DP memory usage is reported deterministically using the exact `(n + 1) x (B + 1)` DP table cell count and estimated 8-byte slot footprint (`cells * 8` bytes).
