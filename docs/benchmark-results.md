# ParcelPack Benchmark Results: Greedy vs. 0/1 Knapsack DP

Generated automatically by [`server/benchmark/benchmark.js`](../server/benchmark/benchmark.js) using real `performance.now()` measurements.

## Run Configuration

- **Executed At:** 2026-12-25T04:25:25.964Z
- **Node.js Version:** v24.20.0
- **Platform:** win32 (x64)
- **PRNG Seed:** `20261211` (Mulberry32, reproducible)
- **Warmup Runs per Algorithm:** 25
- **Timed Repetitions per Algorithm:** 200
- **Brute Force Verification Limit:** `n <= 15` (exponential `O(2^n)` is never run on larger datasets)

## Benchmark Methodology

1. **Reproducible Synthetic Data:** A deterministic Mulberry32 PRNG generates parcels with integer weights (`20–140` kg), fee-scaled values (`1.25x–2.20x + 0–24` ₹), and constrained van weight limits set to `55%` of total parcel weight.
2. **Greedy-Trap & Divergent Datasets:** Includes a hand-crafted 6-parcel trap (`weight limit = 100` kg) plus deterministic seed searches (`findDivergentDataset`) for `n = 10, 20, 30` alongside identical inputs for both algorithms.
3. **Timing Protocol:** Each algorithm runs `25` warmup iterations (for V8 JIT stabilization) followed by `200` timed repetitions measured via Node.js `performance.now()`, reporting `totalElapsedMs / 200`.
4. **Small-Dataset Verification:** Datasets with `n <= 15` are verified once against `bruteForce()` to confirm `DP === BruteForce` and `totalCost <= budget`. Exponential `O(2^n)` Brute Force is skipped on larger datasets.
5. **500-Trial Loss Rate & Weight-Limit Scaling Sweeps:** Evaluates `500` random seeds (`1..500`) for `n = 10, 20, 30` to measure overall Greedy loss frequency, and fixes `n = 30` across weight limits `100, 500, 1000, 2000, 5000, 10000, 20000` kg to isolate `O(n * B)` scaling.
6. **Deterministic DP Memory Reporting:** Reports exact `(n + 1) x (B + 1)` DP table dimensions and estimated numeric slot footprint (`cells * 8` bytes) instead of GC-sensitive `heapUsed` deltas.

## Summary Comparison Table

| Dataset | Parcels | Weight Limit (kg) | Greedy Fee (₹) | DP Fee (₹) | Fee Diff (₹) | Improvement | Greedy Avg (ms) | DP Avg (ms) | DP Table Memory (Cells / Est. KB) | Brute Force Check |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| Greedy-Trap Parcel Dataset (Deliberate) | 6 | 100 | 158 | 190 | +32 | 20.25% | 0.0153 | 0.0514 | 707 cells (~5.52 KB) | Verified (DP == BF = 190) |
| Synthetic 10 Parcels | 10 | 492 | 1015 | 1061 | +46 | 4.53% | 0.0060 | 0.0467 | 5,423 cells (~42.37 KB) | Verified (DP == BF = 1061) |
| Synthetic 20 Parcels | 20 | 876 | 1837 | 1872 | +35 | 1.91% | 0.0025 | 0.0939 | 18,417 cells (~143.88 KB) | Skipped (n=20 > 15; avoids O(2^n)) |
| Synthetic 30 Parcels | 30 | 1237 | 2685 | 2720 | +35 | 1.30% | 0.0029 | 0.2039 | 38,378 cells (~299.83 KB) | Skipped (n=30 > 15; avoids O(2^n)) |

## Dataset Details

### Greedy-Trap Parcel Dataset (Deliberate)
- **Notes:** Hand-crafted 6-parcel dataset where Greedy's highest-ratio pick blocks the optimal 100 kg pair.
- **Greedy Selection:** 2 parcels, weight `85/100` kg, delivery fee `₹158`
- **DP Selection:** 2 parcels, weight `100/100` kg, delivery fee `₹190`
- **DP Table Dimensions:** `7 x 101` = `707` cells (~5.52 KB numeric array footprint)
- **Correctness Check:** Verified (DP == BF = 190)

### Synthetic 10 Parcels
- **Notes:** Seeded random dataset (10 parcels, van weight limit set to 55% of total weight). Seed 101001, the first seed where DP beats Greedy (found after 1 attempts).
- **Greedy Selection:** 5 parcels, weight `463/492` kg, delivery fee `₹1015`
- **DP Selection:** 5 parcels, weight `492/492` kg, delivery fee `₹1061`
- **DP Table Dimensions:** `11 x 493` = `5,423` cells (~42.37 KB numeric array footprint)
- **Correctness Check:** Verified (DP == BF = 1061)

### Synthetic 20 Parcels
- **Notes:** Seeded random dataset (20 parcels, van weight limit set to 55% of total weight). Seed 201001, the first seed where DP beats Greedy (found after 1 attempts).
- **Greedy Selection:** 13 parcels, weight `851/876` kg, delivery fee `₹1837`
- **DP Selection:** 12 parcels, weight `873/876` kg, delivery fee `₹1872`
- **DP Table Dimensions:** `21 x 877` = `18,417` cells (~143.88 KB numeric array footprint)
- **Correctness Check:** Skipped (n=20 > 15; avoids O(2^n))

### Synthetic 30 Parcels
- **Notes:** Seeded random dataset (30 parcels, van weight limit set to 55% of total weight). Seed 301001, the first seed where DP beats Greedy (found after 1 attempts).
- **Greedy Selection:** 19 parcels, weight `1218/1237` kg, delivery fee `₹2685`
- **DP Selection:** 18 parcels, weight `1237/1237` kg, delivery fee `₹2720`
- **DP Table Dimensions:** `31 x 1238` = `38,378` cells (~299.83 KB numeric array footprint)
- **Correctness Check:** Skipped (n=30 > 15; avoids O(2^n))

## How Often Greedy Loses (all random datasets, not only the ones above)

Each row uses 500 random datasets (seeds 1 to 500). Use these averages, not the single cases above, when quoting an overall improvement.

| Parcels | Greedy loses | Avg DP gain (all datasets) | Max DP gain |
| :---: | :---: | :---: | :---: |
| 10 | 69.60% | 2.90% | 21.07% |
| 20 | 76.00% | 1.26% | 7.00% |
| 30 | 80.60% | 0.85% | 4.97% |

## DP Runtime as the Van Weight Limit Grows (parcels fixed)

Same 30 parcels every row. Only the van weight limit changes, so the change in DP time is caused by the weight limit alone.

| Weight Limit (kg) | DP Table Cells | Greedy Avg (ms) | DP Avg (ms) |
| :---: | :---: | :---: | :---: |
| 100 | 3,131 | 0.0026 | 0.0185 |
| 500 | 15,531 | 0.0023 | 0.0757 |
| 1000 | 31,031 | 0.0031 | 0.1587 |
| 2000 | 62,031 | 0.0041 | 0.3281 |
| 5000 | 155,031 | 0.0030 | 0.7866 |
| 10000 | 310,031 | 0.0024 | 1.5841 |
| 20000 | 620,031 | 0.0077 | 5.0495 |

DP time rises roughly in step with the van weight limit (O(n * B)), while Greedy stays flat because it only depends on n.

## Key Trade-Offs Observed

### 1. Solution Quality (Exactness vs. Heuristic)
- **0/1 Knapsack DP** guarantees the mathematically optimal delivery fee on every integer weight-limit dataset (verified against Brute Force on small datasets).
- On **Greedy-Trap Parcel Dataset (Deliberate)**, Greedy achieved `₹158` while DP achieved `₹190` (+₹32, a **20.25%** gain) because Greedy's highest-ratio pick left van capacity that could not accommodate better paired combinations.

### 2. Execution Time (Measured Runtime)
- **Greedy** stayed very fast across all sizes: `0.0060 ms` at 10 parcels and `0.0029 ms` at 30 parcels.
- **DP** took `0.0467 ms` at 10 parcels (weight limit `492` kg) and `0.2039 ms` at 30 parcels (weight limit `1237` kg). DP is an **exact** algorithm, not a faster one—it trades extra CPU work and memory to inspect every `(parcel, weight limit)` subproblem.

### 3. Time & Space Complexity
- **Greedy:** `O(n log n)` time, `O(n)` space — runtime depends only on the number of parcels `n`, completely independent of van weight limit `B`.
- **0/1 Knapsack DP:** `O(n * B)` time and `O(n * B)` space — as both `n` and `B` grow, both runtime and DP table memory scale proportionally (pseudo-polynomial complexity).
- **Brute Force:** `O(2^n)` time, `O(n)` space — practical only for small correctness checks (`n <= 15` in this benchmark).

### Note on Memory Measurement
- Node.js `process.memoryUsage().heapUsed` fluctuates with V8 garbage collection and can even appear negative around small allocations. Therefore, DP memory usage is reported deterministically using the exact `(n + 1) x (B + 1)` DP table cell count and estimated 8-byte slot footprint (`cells * 8` bytes).
