import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { knapsackDP } from "../src/algorithms/knapsackDP.js";
import { assertValidSelectionResult } from "./helpers.js";

const names = (result) => result.selectedCampaigns.map((ad) => ad.name);

describe("knapsackDP algorithm", () => {
  test("Example 1: picks P and Q, revenue 7, uses 5 of 5", () => {
    const ads = [
      { name: "P", cost: 2, revenue: 3 },
      { name: "Q", cost: 3, revenue: 4 },
      { name: "R", cost: 4, revenue: 5 },
    ];
    const result = knapsackDP(ads, 5);
    assertValidSelectionResult(result, ads, 5);
    assert.deepEqual(names(result), ["P", "Q"]);
    assert.equal(result.totalRevenue, 7);
    assert.equal(result.totalCost, 5);
    assert.equal(result.unusedBudget, 0);
  });

  test("Example 2: picks B and C, revenue 12, uses 10 of 10", () => {
    const ads = [
      { name: "A", cost: 6, revenue: 10 },
      { name: "B", cost: 5, revenue: 6 },
      { name: "C", cost: 5, revenue: 6 },
    ];
    const result = knapsackDP(ads, 10);
    assertValidSelectionResult(result, ads, 10);
    assert.deepEqual(names(result), ["B", "C"]);
    assert.equal(result.totalRevenue, 12);
    assert.equal(result.totalCost, 10);
    assert.equal(result.unusedBudget, 0);
  });

  test("Exercise: picks M and O, revenue 13", () => {
    const ads = [
      { name: "M", cost: 3, revenue: 5 },
      { name: "N", cost: 4, revenue: 6 },
      { name: "O", cost: 5, revenue: 8 },
    ];
    const result = knapsackDP(ads, 8);
    assertValidSelectionResult(result, ads, 8);
    assert.deepEqual(names(result), ["M", "O"]);
    assert.equal(result.totalRevenue, 13);
    assert.equal(result.totalCost, 8);
  });

  test("returns complete dpResult with (n+1) x (budget+1) dpTable", () => {
    const ads = [
      { name: "X", cost: 2, revenue: 5 },
      { name: "Y", cost: 3, revenue: 7 },
    ];
    const result = knapsackDP(ads, 4);
    assert.equal(result.dpResult.maxRevenue, 7);
    assert.equal(result.dpResult.dpTable.length, 3);
    for (const row of result.dpResult.dpTable) {
      assert.equal(row.length, 5);
    }
    assert.deepEqual(result.dpResult.dpTable[0], [0, 0, 0, 0, 0]);
    assert.deepEqual(result.dpResult.dpTable[2], [0, 0, 5, 7, 7]);
  });

  test("rejects non-integer weight limit and non-integer parcel weight", () => {
    const validAds = [{ name: "X", cost: 2, revenue: 5 }];
    assert.throws(() => knapsackDP(validAds, 4.5), RangeError);

    const floatCostAds = [{ name: "X", cost: 2.5, revenue: 5 }];
    assert.throws(() => knapsackDP(floatCostAds, 5), RangeError);
  });
});
