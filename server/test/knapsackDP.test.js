import { test } from "node:test";
import assert from "node:assert/strict";
import { knapsackDP } from "../src/algorithms/knapsackDP.js";

const names = (result) => result.selected.map((ad) => ad.name);

test("Example 1: DP picks P and Q, revenue 7, uses 5 of 5", () => {
  const ads = [
    { name: "P", cost: 2, revenue: 3 },
    { name: "Q", cost: 3, revenue: 4 },
    { name: "R", cost: 4, revenue: 5 },
  ];
  const result = knapsackDP(ads, 5);
  assert.deepEqual(names(result), ["P", "Q"]);
  assert.equal(result.totalRevenue, 7);
  assert.equal(result.timeUsed, 5);
});

test("Example 2: DP picks B and C, revenue 12, uses 10 of 10", () => {
  const ads = [
    { name: "A", cost: 6, revenue: 10 },
    { name: "B", cost: 5, revenue: 6 },
    { name: "C", cost: 5, revenue: 6 },
  ];
  const result = knapsackDP(ads, 10);
  assert.deepEqual(names(result), ["B", "C"]);
  assert.equal(result.totalRevenue, 12);
  assert.equal(result.timeUsed, 10);
});

test("Exercise: DP picks M and O, revenue 13", () => {
  const ads = [
    { name: "M", cost: 3, revenue: 5 },
    { name: "N", cost: 4, revenue: 6 },
    { name: "O", cost: 5, revenue: 8 },
  ];
  const result = knapsackDP(ads, 8);
  assert.deepEqual(names(result), ["M", "O"]);
  assert.equal(result.totalRevenue, 13);
});

test("Edge: budget 0, or every ad longer than the budget, picks nothing", () => {
  const ads = [{ name: "X", cost: 5, revenue: 9 }];
  assert.equal(knapsackDP(ads, 0).selected.length, 0);
  assert.equal(knapsackDP(ads, 4).totalRevenue, 0);
});