import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { greedy } from "../src/algorithms/greedy.js";
import { assertValidSelectionResult } from "./helpers.js";

const names = (result) => result.selectedCampaigns.map((ad) => ad.name);

describe("greedy algorithm", () => {
  test("Example 1: picks P and Q for budget 5, revenue 7", () => {
    const ads = [
      { name: "P", cost: 2, revenue: 3 },
      { name: "Q", cost: 3, revenue: 4 },
      { name: "R", cost: 4, revenue: 5 },
    ];
    const result = greedy(ads, 5);
    assertValidSelectionResult(result, ads, 5);
    assert.deepEqual(names(result), ["P", "Q"]);
    assert.equal(result.totalRevenue, 7);
    assert.equal(result.totalCost, 5);
    assert.equal(result.unusedBudget, 0);
  });

  test("Example 2: picks only A (ratio 1.67) and misses B+C optimum", () => {
    const ads = [
      { name: "A", cost: 6, revenue: 10 },
      { name: "B", cost: 5, revenue: 6 },
      { name: "C", cost: 5, revenue: 6 },
    ];
    const result = greedy(ads, 10);
    assertValidSelectionResult(result, ads, 10);
    assert.deepEqual(names(result), ["A"]);
    assert.equal(result.totalRevenue, 10);
    assert.equal(result.totalCost, 6);
    assert.equal(result.unusedBudget, 4);
  });

  test("Exercise: picks M and O for budget 8, revenue 13", () => {
    const ads = [
      { name: "M", cost: 3, revenue: 5 },
      { name: "N", cost: 4, revenue: 6 },
      { name: "O", cost: 5, revenue: 8 },
    ];
    const result = greedy(ads, 8);
    assertValidSelectionResult(result, ads, 8);
    assert.deepEqual(names(result), ["M", "O"]);
    assert.equal(result.totalRevenue, 13);
    assert.equal(result.totalCost, 8);
  });

  test("does not mutate input campaigns array", () => {
    const ads = [
      { name: "Low", cost: 4, revenue: 4 },
      { name: "High", cost: 2, revenue: 6 },
    ];
    const snapshot = ads.map((ad) => ({ ...ad }));
    greedy(ads, 5);
    assert.deepEqual(ads, snapshot);
  });

  test("tie-breaking: with equal ratio, prefers higher revenue then original order", () => {
    const ads = [
      { name: "Small", cost: 2, revenue: 4 },
      { name: "Large", cost: 4, revenue: 8 },
      { name: "OtherSmall", cost: 2, revenue: 4 },
    ];
    const result = greedy(ads, 6);
    assertValidSelectionResult(result, ads, 6);
    assert.deepEqual(names(result), ["Large", "Small"]);
    assert.equal(result.totalRevenue, 12);
    assert.equal(result.totalCost, 6);
  });

  test("supports positive fractional costs and budget", () => {
    const ads = [
      { name: "F1", cost: 1.5, revenue: 4 },
      { name: "F2", cost: 2.5, revenue: 5 },
    ];
    const result = greedy(ads, 4);
    assertValidSelectionResult(result, ads, 4);
    assert.deepEqual(names(result), ["F1", "F2"]);
    assert.equal(result.totalRevenue, 9);
  });
});
