import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";
import { bruteForce } from "../src/algorithms/bruteForce.js";
import { greedy } from "../src/algorithms/greedy.js";
import { knapsackDP } from "../src/algorithms/knapsackDP.js";

let server;
let baseUrl;

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const text = await response.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { response, body, rawText: text };
}

function jsonPost(path, payload) {
  return request(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

describe("ParcelPack Backend API", () => {
  before(
    () =>
      new Promise((resolve) => {
        server = app.listen(0, "127.0.0.1", () => {
          const { port } = server.address();
          baseUrl = `http://127.0.0.1:${port}`;
          resolve();
        });
      })
  );

  after(
    () =>
      new Promise((resolve, reject) => {
        if (!server) {
          resolve();
          return;
        }
        server.close((err) => (err ? reject(err) : resolve()));
      })
  );

  describe("GET /api/health", () => {
    test("returns 200 with service health metadata", async () => {
      const { response, body } = await request("/api/health");
      assert.equal(response.status, 200);
      assert.equal(body.status, "ok");
      assert.equal(body.service, "parcelpack-api");
      assert.ok(Number.isFinite(Date.parse(body.timestamp)));
    });
  });

  describe("CORS configuration", () => {
    test("allows React frontend dev origins and omits disallowed origins", async () => {
      const viteRes = await fetch(`${baseUrl}/api/health`, {
        headers: { Origin: "http://localhost:5173" },
      });
      assert.equal(viteRes.status, 200);
      assert.equal(
        viteRes.headers.get("access-control-allow-origin"),
        "http://localhost:5173"
      );

      const craRes = await fetch(`${baseUrl}/api/health`, {
        headers: { Origin: "http://localhost:3000" },
      });
      assert.equal(craRes.status, 200);
      assert.equal(
        craRes.headers.get("access-control-allow-origin"),
        "http://localhost:3000"
      );

      const disallowedRes = await fetch(`${baseUrl}/api/health`, {
        headers: { Origin: "https://untrusted.example" },
      });
      assert.equal(disallowedRes.status, 200);
      assert.equal(
        disallowedRes.headers.get("access-control-allow-origin"),
        null
      );
    });

    test("handles CORS preflight OPTIONS request", async () => {
      const preflight = await fetch(`${baseUrl}/api/optimize`, {
        method: "OPTIONS",
        headers: {
          Origin: "http://localhost:5173",
          "Access-Control-Request-Method": "POST",
          "Access-Control-Request-Headers": "Content-Type",
        },
      });
      assert.equal(preflight.status, 204);
      assert.equal(
        preflight.headers.get("access-control-allow-origin"),
        "http://localhost:5173"
      );
    });
  });

  describe("GET /api/campaigns", () => {
    test("returns default parcel dataset that demonstrates DP > Greedy", async () => {
      const { response, body } = await request("/api/campaigns");
      assert.equal(response.status, 200);
      assert.ok(Array.isArray(body.campaigns));
      assert.equal(body.count, body.campaigns.length);
      assert.equal(body.campaigns.length, 10);
      assert.equal(body.defaultBudget, 100);

      for (const campaign of body.campaigns) {
        assert.equal(typeof campaign.id, "string");
        assert.equal(typeof campaign.name, "string");
        assert.ok(Number.isInteger(campaign.cost) && campaign.cost > 0);
        assert.ok(
          typeof campaign.revenue === "number" && campaign.revenue >= 0
        );
      }

      const greedyRes = greedy(body.campaigns, body.defaultBudget);
      const dpRes = knapsackDP(body.campaigns, body.defaultBudget);
      const bfRes = bruteForce(body.campaigns, body.defaultBudget);

      assert.equal(dpRes.totalRevenue, bfRes.totalRevenue);
      assert.ok(dpRes.totalRevenue > greedyRes.totalRevenue);
    });
  });

  describe("POST /api/optimize", () => {
    test("optimizes default parcels using greedy algorithm", async () => {
      const { body: campaignPayload } = await request("/api/campaigns");
      const { response, body } = await jsonPost("/api/optimize", {
        budget: 100,
        campaigns: campaignPayload.campaigns,
        algorithm: "greedy",
      });

      assert.equal(response.status, 200);
      assert.equal(body.algorithm, "greedy");
      assert.equal(body.budget, 100);
      assert.deepEqual(
        body.selectedCampaigns.map((c) => c.id),
        ["parcel-01", "parcel-04", "parcel-07"]
      );
      assert.equal(body.selectedCount, 3);
      assert.equal(body.totalCost, 97);
      assert.equal(body.totalRevenue, 190);
      assert.equal(body.unusedBudget, 3);
      assert.equal(body.budgetUtilization, 97);
    });

    test("optimizes default parcels using dp algorithm", async () => {
      const { body: campaignPayload } = await request("/api/campaigns");
      const { response, body } = await jsonPost("/api/optimize", {
        budget: 100,
        campaigns: campaignPayload.campaigns,
        algorithm: "dp",
      });

      assert.equal(response.status, 200);
      assert.equal(body.algorithm, "dp");
      assert.equal(body.budget, 100);
      assert.deepEqual(
        body.selectedCampaigns.map((c) => c.id),
        ["parcel-02", "parcel-03"]
      );
      assert.equal(body.selectedCount, 2);
      assert.equal(body.totalCost, 100);
      assert.equal(body.totalRevenue, 208);
      assert.equal(body.unusedBudget, 0);
      assert.equal(body.budgetUtilization, 100);
      assert.equal(body.dpResult, undefined);
    });

    test("supports fractional cost and budget for greedy", async () => {
      const { response, body } = await jsonPost("/api/optimize", {
        budget: 4.5,
        algorithm: "greedy",
        campaigns: [
          { id: "f1", name: "Light Parcel", cost: 1.5, revenue: 4 },
          { id: "f2", name: "Medium Parcel", cost: 3, revenue: 6 },
        ],
      });

      assert.equal(response.status, 200);
      assert.equal(body.totalCost, 4.5);
      assert.equal(body.totalRevenue, 10);
      assert.equal(body.budgetUtilization, 100);
    });

    test("normalizes floating-point revenue precision artifacts", async () => {
      const { response, body } = await jsonPost("/api/optimize", {
        budget: 10,
        algorithm: "dp",
        campaigns: [
          { id: "d1", name: "Decimal A", cost: 4, revenue: 10.1 },
          { id: "d2", name: "Decimal B", cost: 6, revenue: 20.2 },
        ],
      });

      assert.equal(response.status, 200);
      assert.equal(body.totalCost, 10);
      assert.equal(body.totalRevenue, 30.3);
      assert.equal(body.unusedBudget, 0);
    });

    test("handles empty campaigns and zero budget cleanly", async () => {
      const emptyRes = await jsonPost("/api/optimize", {
        budget: 50,
        algorithm: "dp",
        campaigns: [],
      });
      assert.equal(emptyRes.response.status, 200);
      assert.deepEqual(emptyRes.body.selectedCampaigns, []);
      assert.equal(emptyRes.body.totalRevenue, 0);
      assert.equal(emptyRes.body.unusedBudget, 50);
      assert.equal(emptyRes.body.budgetUtilization, 0);

      const zeroBudgetRes = await jsonPost("/api/optimize", {
        budget: 0,
        algorithm: "greedy",
        campaigns: [{ id: "c1", name: "Box", cost: 10, revenue: 20 }],
      });
      assert.equal(zeroBudgetRes.response.status, 200);
      assert.deepEqual(zeroBudgetRes.body.selectedCampaigns, []);
      assert.equal(zeroBudgetRes.body.budgetUtilization, 0);
    });

    test("returns 400 for invalid optimize inputs without stack traces", async () => {
      const invalidCases = [
        {
          label: "unsupported algorithm",
          payload: {
            budget: 10,
            algorithm: "bruteforce",
            campaigns: [{ cost: 2, revenue: 5 }],
          },
        },
        {
          label: "missing algorithm",
          payload: {
            budget: 10,
            campaigns: [{ cost: 2, revenue: 5 }],
          },
        },
        {
          label: "negative budget",
          payload: {
            budget: -5,
            algorithm: "greedy",
            campaigns: [{ cost: 2, revenue: 5 }],
          },
        },
        {
          label: "fractional budget for dp",
          payload: {
            budget: 10.5,
            algorithm: "dp",
            campaigns: [{ cost: 2, revenue: 5 }],
          },
        },
        {
          label: "fractional cost for dp",
          payload: {
            budget: 10,
            algorithm: "dp",
            campaigns: [{ cost: 2.5, revenue: 5 }],
          },
        },
        {
          label: "excessive dp budget",
          payload: {
            budget: 100001,
            algorithm: "dp",
            campaigns: [{ cost: 2, revenue: 5 }],
          },
        },
        {
          label: "non-array campaigns",
          payload: {
            budget: 10,
            algorithm: "greedy",
            campaigns: "not-an-array",
          },
        },
        {
          label: "zero campaign cost",
          payload: {
            budget: 10,
            algorithm: "greedy",
            campaigns: [{ cost: 0, revenue: 5 }],
          },
        },
        {
          label: "negative campaign revenue",
          payload: {
            budget: 10,
            algorithm: "greedy",
            campaigns: [{ cost: 2, revenue: -1 }],
          },
        },
        {
          label: "empty string campaign name",
          payload: {
            budget: 10,
            algorithm: "greedy",
            campaigns: [{ name: "   ", cost: 2, revenue: 5 }],
          },
        },
        {
          label: "array body instead of object",
          payload: [],
        },
      ];

      for (const { label, payload } of invalidCases) {
        const { response, body, rawText } = await jsonPost(
          "/api/optimize",
          payload
        );
        assert.equal(response.status, 400, `Expected 400 for ${label}`);
        assert.equal(typeof body.error, "string", `Missing error for ${label}`);
        assert.equal(body.stack, undefined);
        assert.ok(!rawText.includes("node_modules"));
      }
    });
  });

  describe("POST /api/compare", () => {
    test("compares greedy and dp on default parcels and returns improvement metrics", async () => {
      const { body: campaignPayload } = await request("/api/campaigns");
      const { response, body } = await jsonPost("/api/compare", {
        budget: 100,
        campaigns: campaignPayload.campaigns,
      });

      assert.equal(response.status, 200);
      assert.equal(body.budget, 100);

      assert.deepEqual(
        body.greedy.selectedCampaigns.map((c) => c.id),
        ["parcel-01", "parcel-04", "parcel-07"]
      );
      assert.equal(body.greedy.totalCost, 97);
      assert.equal(body.greedy.totalRevenue, 190);
      assert.equal(body.greedy.unusedBudget, 3);
      assert.equal(body.greedy.budgetUtilization, 97);

      assert.deepEqual(
        body.dp.selectedCampaigns.map((c) => c.id),
        ["parcel-02", "parcel-03"]
      );
      assert.equal(body.dp.totalCost, 100);
      assert.equal(body.dp.totalRevenue, 208);
      assert.equal(body.dp.unusedBudget, 0);
      assert.equal(body.dp.budgetUtilization, 100);

      assert.deepEqual(body.comparison, {
        revenueComparison: {
          greedy: 190,
          dp: 208,
        },
        budgetUtilization: {
          greedy: 97,
          dp: 100,
        },
        revenueDifference: 18,
        percentageImprovement: 9.47,
        optimalAlgorithm: "dp",
      });
    });

    test("handles tie and zero-revenue edge cases", async () => {
      const tieRes = await jsonPost("/api/compare", {
        budget: 5,
        campaigns: [
          { id: "p", name: "P", cost: 2, revenue: 3 },
          { id: "q", name: "Q", cost: 3, revenue: 4 },
          { id: "r", name: "R", cost: 4, revenue: 5 },
        ],
      });
      assert.equal(tieRes.response.status, 200);
      assert.equal(tieRes.body.comparison.revenueDifference, 0);
      assert.equal(tieRes.body.comparison.percentageImprovement, 0);
      assert.equal(tieRes.body.comparison.optimalAlgorithm, "tie");

      const zeroRes = await jsonPost("/api/compare", {
        budget: 0,
        campaigns: [{ id: "a", name: "A", cost: 2, revenue: 10 }],
      });
      assert.equal(zeroRes.response.status, 200);
      assert.equal(zeroRes.body.comparison.revenueDifference, 0);
      assert.equal(zeroRes.body.comparison.percentageImprovement, 0);
      assert.deepEqual(zeroRes.body.comparison.budgetUtilization, {
        greedy: 0,
        dp: 0,
      });
    });

    test("returns 400 when compare receives non-integer budget or cost", async () => {
      const badBudget = await jsonPost("/api/compare", {
        budget: 10.5,
        campaigns: [{ cost: 5, revenue: 10 }],
      });
      assert.equal(badBudget.response.status, 400);
      assert.equal(typeof badBudget.body.error, "string");

      const badCost = await jsonPost("/api/compare", {
        budget: 10,
        campaigns: [{ cost: 2.5, revenue: 10 }],
      });
      assert.equal(badCost.response.status, 400);
      assert.equal(typeof badCost.body.error, "string");
    });
  });

  describe("Error handling and 404 responses", () => {
    test("returns 400 for malformed JSON without exposing stack traces", async () => {
      const { response, body, rawText } = await request("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{ invalid-json",
      });

      assert.equal(response.status, 400);
      assert.deepEqual(body, { error: "Invalid JSON payload." });
      assert.equal(body.stack, undefined);
      assert.ok(!rawText.includes("SyntaxError"));
    });

    test("returns 404 for unknown endpoints", async () => {
      const { response, body } = await request("/api/does-not-exist");
      assert.equal(response.status, 404);
      assert.deepEqual(body, { error: "Endpoint not found." });
    });
  });
});
