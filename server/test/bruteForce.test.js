import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { bruteForce } from "../src/algorithms/bruteForce.js";
import { assertValidSelectionResult } from "./helpers.js";

const names = (result) => result.selectedCampaigns.map((ad) => ad.name);

describe("bruteForce algorithm", () => {
  test("finds optimal combination across all 2^n subsets", () => {
    const ads = [
      { name: "A", cost: 6, revenue: 10 },
      { name: "B", cost: 5, revenue: 6 },
      { name: "C", cost: 5, revenue: 6 },
    ];
    const result = bruteForce(ads, 10);
    assertValidSelectionResult(result, ads, 10);
    assert.deepEqual(names(result), ["B", "C"]);
    assert.equal(result.totalRevenue, 12);
    assert.equal(result.totalCost, 10);
    assert.equal(result.unusedBudget, 0);
  });

  test("prefers lower cost when two subsets tie on maximum revenue", () => {
    const ads = [
      { name: "Expensive", cost: 6, revenue: 10 },
      { name: "Cheaper", cost: 4, revenue: 10 },
    ];
    const result = bruteForce(ads, 6);
    assertValidSelectionResult(result, ads, 6);
    assert.deepEqual(names(result), ["Cheaper"]);
    assert.equal(result.totalRevenue, 10);
    assert.equal(result.totalCost, 4);
    assert.equal(result.unusedBudget, 2);
  });

  test("throws RangeError when more than 20 parcels are passed", () => {
    const ads = Array.from({ length: 21 }, (_, idx) => ({
      name: `Parcel-${idx}`,
      cost: 1,
      revenue: 1,
    }));
    assert.throws(() => bruteForce(ads, 10), RangeError);
  });

  test("handles boundary of exactly 20 parcels", () => {
    const ads = Array.from({ length: 20 }, (_, idx) => ({
      name: `Parcel-${idx}`,
      cost: 1,
      revenue: 2,
    }));
    const result = bruteForce(ads, 5);
    assertValidSelectionResult(result, ads, 5);
    assert.equal(result.selectedCampaigns.length, 5);
    assert.equal(result.totalCost, 5);
    assert.equal(result.totalRevenue, 10);
  });
});
