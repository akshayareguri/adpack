# AdPack Benchmark Results: Greedy vs. 0/1 Knapsack DP

Generated automatically by [`server/benchmark/benchmark.js`](../server/benchmark/benchmark.js) using real `performance.now()` measurements.

## Run Configuration

- **Executed At:** 2026-12-11T14:29:41.302Z
- **Node.js Version:** v24.19.0
- **Platform:** win32 (x64)
- **PRNG Seed:** `20261211` (Mulberry32, reproducible)
- **Warmup Runs per Algorithm:** 25
- **Timed Repetitions per Algorithm:** 200
- **Brute Force Verification Limit:** `n <= 15` (exponential `O(2^n)` is never run on larger datasets)

## Summary Comparison Table

| Dataset | Campaigns | Budget | Greedy Revenue | DP Revenue | Revenue Diff | Improvement | Greedy Avg (ms) | DP Avg (ms) | DP Table Memory (Cells / Est. KB) | Brute Force Check |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| Greedy-Trap IPL Dataset (Deliberate) | 6 | 100 | 158 | 190 | +32 | 20.25% | 0.0076 | 0.0197 | 707 cells (~5.52 KB) | Verified (DP == BF = 190) |
| Synthetic 10 Campaigns | 10 | 515 | 938 | 1063 | +125 | 13.33% | 0.0036 | 0.0605 | 5,676 cells (~44.34 KB) | Verified (DP == BF = 1063) |
| Synthetic 20 Campaigns | 20 | 824 | 1789 | 1789 | +0 | 0.00% | 0.0032 | 0.1503 | 17,325 cells (~135.35 KB) | Skipped (n=20 > 15; avoids O(2^n)) |
| Synthetic 30 Campaigns | 30 | 1459 | 3111 | 3164 | +53 | 1.70% | 0.0047 | 0.3668 | 45,260 cells (~353.59 KB) | Skipped (n=30 > 15; avoids O(2^n)) |

## Dataset Details

### Greedy-Trap IPL Dataset (Deliberate)
- **Notes:** Hand-crafted 6-campaign dataset where Greedy's highest-ratio pick blocks the optimal 100-unit pair.
- **Greedy Selection:** 2 campaigns, cost `85/100`, revenue `158`
- **DP Selection:** 2 campaigns, cost `100/100`, revenue `190`
- **DP Table Dimensions:** `7 x 101` = `707` cells (~5.52 KB numeric array footprint)
- **Correctness Check:** Verified (DP == BF = 190)

### Synthetic 10 Campaigns
- **Notes:** Seeded random dataset (10 campaigns, budget set to 55% of total cost).
- **Greedy Selection:** 6 campaigns, cost `442/515`, revenue `938`
- **DP Selection:** 6 campaigns, cost `512/515`, revenue `1063`
- **DP Table Dimensions:** `11 x 516` = `5,676` cells (~44.34 KB numeric array footprint)
- **Correctness Check:** Verified (DP == BF = 1063)

### Synthetic 20 Campaigns
- **Notes:** Seeded random dataset (20 campaigns, budget set to 55% of total cost).
- **Greedy Selection:** 12 campaigns, cost `817/824`, revenue `1789`
- **DP Selection:** 12 campaigns, cost `817/824`, revenue `1789`
- **DP Table Dimensions:** `21 x 825` = `17,325` cells (~135.35 KB numeric array footprint)
- **Correctness Check:** Skipped (n=20 > 15; avoids O(2^n))

### Synthetic 30 Campaigns
- **Notes:** Seeded random dataset (30 campaigns, budget set to 55% of total cost).
- **Greedy Selection:** 18 campaigns, cost `1424/1459`, revenue `3111`
- **DP Selection:** 17 campaigns, cost `1459/1459`, revenue `3164`
- **DP Table Dimensions:** `31 x 1460` = `45,260` cells (~353.59 KB numeric array footprint)
- **Correctness Check:** Skipped (n=30 > 15; avoids O(2^n))

## Key Trade-Offs Observed

### 1. Solution Quality (Exactness vs. Heuristic)
- **0/1 Knapsack DP** guarantees the mathematically optimal revenue on every integer-budget dataset (verified against Brute Force on small datasets).
- On **Greedy-Trap IPL Dataset (Deliberate)**, Greedy achieved `158` while DP achieved `190` (+32, a **20.25%** gain) because Greedy's highest-ratio pick left budget that could not accommodate better paired combinations.

### 2. Execution Time (Measured Runtime)
- **Greedy** stayed very fast across all sizes: `0.0036 ms` at 10 campaigns and `0.0047 ms` at 30 campaigns.
- **DP** took `0.0605 ms` at 10 campaigns (budget `515`) and `0.3668 ms` at 30 campaigns (budget `1459`). DP is an **exact** algorithm, not a faster one—it trades extra CPU work and memory to inspect every `(campaign, budget)` subproblem.

### 3. Time & Space Complexity
- **Greedy:** `O(n log n)` time, `O(n)` space — runtime depends only on the number of campaigns `n`, completely independent of budget size `B`.
- **0/1 Knapsack DP:** `O(n * B)` time and `O(n * B)` space — as both `n` and `B` grow, both runtime and DP table memory scale proportionally (pseudo-polynomial complexity).
- **Brute Force:** `O(2^n)` time, `O(n)` space — practical only for small correctness checks (`n <= 15` in this benchmark).

### Note on Memory Measurement
- Node.js `process.memoryUsage().heapUsed` fluctuates with V8 garbage collection and can even appear negative around small allocations. Therefore, DP memory usage is reported deterministically using the exact `(n + 1) x (B + 1)` DP table cell count and estimated 8-byte slot footprint (`cells * 8` bytes).
