import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { bruteForce } from "../src/algorithms/bruteForce.js";
import { greedy } from "../src/algorithms/greedy.js";
import { knapsackDP } from "../src/algorithms/knapsackDP.js";
import { assertValidSelectionResult } from "./helpers.js";

const ALGORITHMS = [
  { name: "greedy", fn: greedy },
  { name: "knapsackDP", fn: knapsackDP },
  { name: "bruteForce", fn: bruteForce },
];

/**
 * Runs all three algorithms on a dataset, asserts universal invariants on all
 * of them, and asserts that DP matches Brute Force's optimal revenue.
 */
function runAndVerifyAll(campaigns, budget) {
  const results = {
    greedy: greedy(campaigns, budget),
    knapsackDP: knapsackDP(campaigns, budget),
    bruteForce: bruteForce(campaigns, budget),
  };

  for (const { name } of ALGORITHMS) {
    assertValidSelectionResult(results[name], campaigns, budget);
  }

  assert.equal(
    results.knapsackDP.totalRevenue,
    results.bruteForce.totalRevenue,
    "DP totalRevenue must always equal Brute Force totalRevenue"
  );
  assert.ok(
    results.greedy.totalRevenue <= results.bruteForce.totalRevenue,
    "Greedy revenue cannot exceed optimal Brute Force revenue"
  );

  return results;
}

describe("All three algorithms - required scenarios", () => {
  test("1. Empty parcel list", () => {
    const { greedy: g, knapsackDP: dp, bruteForce: bf } = runAndVerifyAll([], 10);

    for (const res of [g, dp, bf]) {
      assert.deepEqual(res.selectedCampaigns, []);
      assert.equal(res.totalCost, 0);
      assert.equal(res.totalRevenue, 0);
      assert.equal(res.unusedBudget, 10);
    }
  });

  test("2. Weight limit of zero", () => {
    const campaigns = [
      { id: "c1", name: "Electronics", cost: 3, revenue: 12 },
      { id: "c2", name: "Appliances", cost: 5, revenue: 20 },
    ];
    const { greedy: g, knapsackDP: dp, bruteForce: bf } = runAndVerifyAll(
      campaigns,
      0
    );

    for (const res of [g, dp, bf]) {
      assert.deepEqual(res.selectedCampaigns, []);
      assert.equal(res.totalCost, 0);
      assert.equal(res.totalRevenue, 0);
      assert.equal(res.unusedBudget, 0);
    }
  });

  test("3. One parcel (fits within weight limit and exact weight limit)", () => {
    const single = [{ id: "c1", name: "GroceryCrate", cost: 4, revenue: 15 }];

    const fitResults = runAndVerifyAll(single, 10);
    for (const res of Object.values(fitResults)) {
      assert.deepEqual(res.selectedCampaigns, single);
      assert.equal(res.totalCost, 4);
      assert.equal(res.totalRevenue, 15);
      assert.equal(res.unusedBudget, 6);
    }

    const exactResults = runAndVerifyAll(single, 4);
    for (const res of Object.values(exactResults)) {
      assert.deepEqual(res.selectedCampaigns, single);
      assert.equal(res.totalCost, 4);
      assert.equal(res.totalRevenue, 15);
      assert.equal(res.unusedBudget, 0);
    }
  });

  test("4. Parcel weight greater than weight limit", () => {
    const singleTooExpensive = [{ id: "c1", name: "HeavyCrate", cost: 12, revenue: 50 }];
    const singleResults = runAndVerifyAll(singleTooExpensive, 10);
    for (const res of Object.values(singleResults)) {
      assert.deepEqual(res.selectedCampaigns, []);
      assert.equal(res.totalCost, 0);
      assert.equal(res.totalRevenue, 0);
      assert.equal(res.unusedBudget, 10);
    }

    const mixed = [
      { id: "c1", name: "Oversized", cost: 15, revenue: 100 },
      { id: "c2", name: "FittingA", cost: 4, revenue: 12 },
      { id: "c3", name: "FittingB", cost: 5, revenue: 14 },
    ];
    const mixedResults = runAndVerifyAll(mixed, 10);
    assert.equal(mixedResults.knapsackDP.totalRevenue, 26);
    assert.equal(mixedResults.bruteForce.totalRevenue, 26);
    assert.equal(mixedResults.greedy.totalRevenue, 26);
  });

  test("5. Multiple parcels with the same ratio", () => {
    // All campaigns have revenue/cost ratio = 2.
    // Greedy breaks ties by higher revenue, picking SameRatio-Large (cost 4, rev 8)
    // and leaving 2 unused, whereas DP & Brute Force pick B + C (cost 6, rev 12).
    const sameRatio = [
      { id: "c1", name: "SameRatio-Large", cost: 4, revenue: 8 },
      { id: "c2", name: "SameRatio-B", cost: 3, revenue: 6 },
      { id: "c3", name: "SameRatio-C", cost: 3, revenue: 6 },
    ];

    const { greedy: g, knapsackDP: dp, bruteForce: bf } = runAndVerifyAll(
      sameRatio,
      6
    );
    assert.equal(dp.totalRevenue, 12);
    assert.equal(bf.totalRevenue, 12);
    assert.equal(g.totalRevenue, 8);
    assert.ok(g.totalRevenue < dp.totalRevenue);
  });

  test("6. Two or more parcels that produce an optimal combination", () => {
    const campaigns = [
      { id: "c1", name: "SingleBig", cost: 9, revenue: 18 },
      { id: "c2", name: "Combo1", cost: 3, revenue: 7 },
      { id: "c3", name: "Combo2", cost: 4, revenue: 9 },
      { id: "c4", name: "Combo3", cost: 3, revenue: 7 },
    ];

    const { knapsackDP: dp, bruteForce: bf } = runAndVerifyAll(campaigns, 10);
    assert.equal(dp.totalRevenue, 23);
    assert.equal(bf.totalRevenue, 23);
    assert.equal(dp.selectedCampaigns.length, 3);
    assert.equal(bf.selectedCampaigns.length, 3);
  });

  test("7. Greedy failing while DP succeeds", () => {
    // Classic 0/1 knapsack trap: high-ratio item blocks two lower-ratio items that fill the budget
    const trapA = [
      { id: "c1", name: "HighRatioTrap", cost: 6, revenue: 10 }, // ratio 1.67
      { id: "c2", name: "Pair1", cost: 5, revenue: 6 }, // ratio 1.2
      { id: "c3", name: "Pair2", cost: 5, revenue: 6 }, // ratio 1.2
    ];
    const resA = runAndVerifyAll(trapA, 10);
    assert.equal(resA.greedy.totalRevenue, 10);
    assert.equal(resA.knapsackDP.totalRevenue, 12);
    assert.equal(resA.bruteForce.totalRevenue, 12);
    assert.ok(resA.greedy.totalRevenue < resA.knapsackDP.totalRevenue);

    // Extreme ratio trap: greedy picks tiny high-ratio item, missing full-budget high-revenue item
    const trapB = [
      { id: "c1", name: "TinyHighRatio", cost: 1, revenue: 2 }, // ratio 2.0
      { id: "c2", name: "FullBudget", cost: 10, revenue: 10 }, // ratio 1.0
    ];
    const resB = runAndVerifyAll(trapB, 10);
    assert.equal(resB.greedy.totalRevenue, 2);
    assert.equal(resB.knapsackDP.totalRevenue, 10);
    assert.equal(resB.bruteForce.totalRevenue, 10);
  });

  test("8. All parcels fitting within the weight limit", () => {
    const campaigns = [
      { id: "c1", name: "Parcel1", cost: 2, revenue: 5 },
      { id: "c2", name: "Parcel2", cost: 3, revenue: 8 },
      { id: "c3", name: "Parcel3", cost: 4, revenue: 9 },
    ];
    const { greedy: g, knapsackDP: dp, bruteForce: bf } = runAndVerifyAll(
      campaigns,
      12
    );

    for (const res of [g, dp, bf]) {
      assert.equal(res.selectedCampaigns.length, 3);
      assert.equal(res.totalCost, 9);
      assert.equal(res.totalRevenue, 22);
      assert.equal(res.unusedBudget, 3);
    }

    // Subcase: all fit, including a 0-fee parcel
    const withZeroRev = [
      { id: "c1", name: "Useful", cost: 2, revenue: 5 },
      { id: "c2", name: "ZeroRev", cost: 3, revenue: 0 },
    ];
    const zeroRevRes = runAndVerifyAll(withZeroRev, 10);
    assert.equal(zeroRevRes.knapsackDP.totalRevenue, 5);
    assert.equal(zeroRevRes.bruteForce.totalRevenue, 5);
    assert.equal(zeroRevRes.greedy.totalRevenue, 5);
  });

  test("9. Parcels with equal delivery fee", () => {
    const campaigns = [
      { id: "c1", name: "ExpensiveSameRev", cost: 6, revenue: 10 },
      { id: "c2", name: "CheapSameRevA", cost: 3, revenue: 10 },
      { id: "c3", name: "CheapSameRevB", cost: 4, revenue: 10 },
    ];
    const { greedy: g, knapsackDP: dp, bruteForce: bf } = runAndVerifyAll(
      campaigns,
      7
    );

    assert.equal(dp.totalRevenue, 20);
    assert.equal(bf.totalRevenue, 20);
    assert.equal(g.totalRevenue, 20);
    assert.equal(dp.totalCost, 7);
    assert.equal(bf.totalCost, 7);
  });

  test("10. Invalid inputs (negative cost, zero cost, negative revenue, invalid budget, bad types)", () => {
    const validCampaigns = [{ id: "c1", name: "Valid", cost: 2, revenue: 5 }];

    for (const { name, fn } of ALGORITHMS) {
      // Negative cost
      assert.throws(
        () => fn([{ name: "NegCost", cost: -2, revenue: 5 }], 10),
        RangeError,
        `${name} must reject negative cost`
      );

      // Zero cost
      assert.throws(
        () => fn([{ name: "ZeroCost", cost: 0, revenue: 5 }], 10),
        RangeError,
        `${name} must reject zero cost`
      );

      // Non-finite or non-number cost
      assert.throws(
        () => fn([{ name: "NaNCost", cost: Number.NaN, revenue: 5 }], 10),
        RangeError,
        `${name} must reject NaN cost`
      );
      assert.throws(
        () => fn([{ name: "InfCost", cost: Infinity, revenue: 5 }], 10),
        RangeError,
        `${name} must reject Infinity cost`
      );
      assert.throws(
        () => fn([{ name: "StrCost", cost: "2", revenue: 5 }], 10),
        RangeError,
        `${name} must reject string cost`
      );

      // Negative revenue
      assert.throws(
        () => fn([{ name: "NegRev", cost: 2, revenue: -1 }], 10),
        RangeError,
        `${name} must reject negative revenue`
      );

      // Non-finite or non-number revenue
      assert.throws(
        () => fn([{ name: "NaNRev", cost: 2, revenue: Number.NaN }], 10),
        RangeError,
        `${name} must reject NaN revenue`
      );
      assert.throws(
        () => fn([{ name: "InfRev", cost: 2, revenue: Infinity }], 10),
        RangeError,
        `${name} must reject Infinity revenue`
      );
      assert.throws(
        () => fn([{ name: "StrRev", cost: 2, revenue: "5" }], 10),
        RangeError,
        `${name} must reject string revenue`
      );

      // Invalid budget
      for (const badBudget of [-1, -100, Number.NaN, Infinity, -Infinity, "10", null, undefined]) {
        assert.throws(
          () => fn(validCampaigns, badBudget),
          RangeError,
          `${name} must reject invalid budget: ${String(badBudget)}`
        );
      }

      // Invalid campaigns container or element
      assert.throws(
        () => fn(null, 10),
        TypeError,
        `${name} must reject non-array campaigns`
      );
      assert.throws(
        () => fn("not-an-array", 10),
        TypeError,
        `${name} must reject string campaigns`
      );
      assert.throws(
        () => fn([null], 10),
        TypeError,
        `${name} must reject null campaign element`
      );
      assert.throws(
        () => fn(["bad"], 10),
        TypeError,
        `${name} must reject primitive campaign element`
      );

      // Invalid campaign must still fail even when budget is 0
      assert.throws(
        () => fn([{ name: "BadEvenAtZeroBudget", cost: -5, revenue: 10 }], 0),
        RangeError,
        `${name} must validate campaigns even when budget is 0`
      );
    }
  });
});

describe("DP vs Brute Force differential comparison on small datasets", () => {
  test("DP always achieves the exact same optimal revenue as Brute Force across 100 generated datasets", () => {
    // Simple deterministic LCG PRNG so tests are 100% reproducible
    let seed = 42;
    const nextInt = (min, max) => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return min + (seed % (max - min + 1));
    };

    for (let trial = 0; trial < 100; trial++) {
      const count = nextInt(0, 10);
      const budget = nextInt(0, 25);
      const campaigns = Array.from({ length: count }, (_, idx) => ({
        id: `t${trial}-c${idx}`,
        name: `Parcel-${idx}`,
        cost: nextInt(1, 12),
        revenue: nextInt(0, 30),
      }));

      runAndVerifyAll(campaigns, budget);
    }
  });
});
