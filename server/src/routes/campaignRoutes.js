import { readFile } from "node:fs/promises";
import { Router } from "express";

const DEFAULT_BUDGET = 100;
const DATA_FILE_URL = new URL("../data/iplAds.json", import.meta.url);

const router = Router();

/**
 * GET /api/campaigns
 * Returns the synthetic IPL advertising campaign dataset.
 */
router.get("/", async (_req, res, next) => {
  try {
    const raw = await readFile(DATA_FILE_URL, "utf8");
    const campaigns = JSON.parse(raw);

    res.status(200).json({
      campaigns,
      count: campaigns.length,
      defaultBudget: DEFAULT_BUDGET,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
