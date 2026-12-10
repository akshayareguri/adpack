import { test } from "node:test";
import assert from "node:assert/strict";
import { greedy } from "../src/algorithms/greedy.js";

const names = (result) => result.selected.map((ad) => ad.name);

test("Example 1: greedy picks P and Q, revenue 7", () => {
  const ads = [
    { name: "P", cost: 2, revenue: 3 },
    { name: "Q", cost: 3, revenue: 4 },
    { name: "R", cost: 4, revenue: 5 },
  ];
  const result = greedy(ads, 5);
  assert.deepEqual(names(result), ["P", "Q"]);
  assert.equal(result.totalRevenue, 7);
});

test("Example 2: greedy picks only A, revenue 10, uses 6 of 10", () => {
  const ads = [
    { name: "A", cost: 6, revenue: 10 },
    { name: "B", cost: 5, revenue: 6 },
    { name: "C", cost: 5, revenue: 6 },
  ];
  const result = greedy(ads, 10);
  assert.deepEqual(names(result), ["A"]);
  assert.equal(result.totalRevenue, 10);
  assert.equal(result.timeUsed, 6);
});

test("Exercise: greedy picks M and O, revenue 13", () => {
  const ads = [
    { name: "M", cost: 3, revenue: 5 },
    { name: "N", cost: 4, revenue: 6 },
    { name: "O", cost: 5, revenue: 8 },
  ];
  const result = greedy(ads, 8);
  assert.deepEqual(names(result), ["M", "O"]);
  assert.equal(result.totalRevenue, 13);
});