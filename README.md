# AdPack — IPL Ad-Break Planner

AdPack is an IPL advertising break planner that compares **Greedy (revenue-per-second heuristic)** against **0/1 Knapsack Dynamic Programming** to maximize commercial break revenue under airtime constraints.

## Project Structure

- `server/` — Express API, Greedy / 0/1 Knapsack DP / Brute Force algorithms, synthetic IPL ads dataset, benchmarks, and Node.js test suite.
- `client/` — React + Vite + Tailwind CSS + Recharts + Lucide React analytics dashboard.
- `docs/` — Generated benchmark measurements (`benchmark-results.json` and `benchmark-results.md`).

## Running the Backend (`server/`)

```bash
cd server
npm install
npm test      # Run algorithm & API tests
npm start     # Starts API on http://localhost:5000
```

## Running the Frontend (`client/`)

> **Note on Benchmark Data:** Because the Vite client cannot import files outside `client/`, `docs/benchmark-results.json` is copied to `client/public/benchmark-results.json` and fetched at `/benchmark-results.json` on the Benchmarks page. If you re-run `server/benchmark/benchmark.js`, re-copy `docs/benchmark-results.json` to `client/public/benchmark-results.json`.

Configure the API URL if needed via `client/.env` (defaults to `http://localhost:5000`; see `client/.env.example`):

```env
VITE_API_URL=http://localhost:5000
```

Start Vite on port `5173` (required by backend CORS allowlist):

```bash
cd client
npm install
npm run dev
```

Build for production:

```bash
cd client
npm run build
```
