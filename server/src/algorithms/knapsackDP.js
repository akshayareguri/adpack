// 0/1 Knapsack DP: finds the best possible revenue, always.
export function knapsackDP(ads, budget) {
  const n = ads.length;

  // table[i][w] = best revenue using only the first i ads with w seconds.
  // Row 0 (no ads) and column 0 (no time) stay 0.
  const table = Array.from({ length: n + 1 }, () =>
    new Array(budget + 1).fill(0)
  );

  // Fill the table row by row, one ad at a time.
  for (let i = 1; i <= n; i++) {
    const { cost, revenue } = ads[i - 1]; // the ad we are adding in this row
    for (let w = 0; w <= budget; w++) {
      // Choice 1: skip this ad, so copy the cell above.
      table[i][w] = table[i - 1][w];

      // Choice 2: take it, but only if it fits in w seconds.
      if (cost <= w) {
        const take = revenue + table[i - 1][w - cost];
        if (take > table[i][w]) {
          table[i][w] = take; // taking it is better, so keep that
        }
      }
    }
  }

  // Trace back from the bottom-right cell to find WHICH ads were taken.
  const selected = [];
  let w = budget;
  for (let i = n; i >= 1; i--) {
    // If the value changed versus the row above, ad i was taken.
    if (table[i][w] !== table[i - 1][w]) {
      selected.unshift(ads[i - 1]); // unshift keeps the original order
      w -= ads[i - 1].cost;         // use up its time and move left
    }
  }

  const totalRevenue = table[n][budget];
  const timeUsed = selected.reduce((sum, ad) => sum + ad.cost, 0);
  return { selected, totalRevenue, timeUsed };
}