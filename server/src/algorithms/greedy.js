// Greedy: take ads in order of best revenue-per-second while they still fit.
export function greedy(ads, budget) {
  // Step 1 and 2: sort by ratio (revenue / cost), best first.
  // [...ads] makes a copy, so we don't change the caller's list.
  const sorted = [...ads].sort(
    (a, b) => b.revenue / b.cost - a.revenue / a.cost
  );

  // Step 3: start with all the time free and nothing chosen.
  const selected = [];
  let remaining = budget;
  let totalRevenue = 0;

  // Step 4: go through the sorted ads one by one.
  for (const ad of sorted) {
    if (ad.cost <= remaining) {   // does it fit in the time left?
      selected.push(ad);          // take it
      remaining -= ad.cost;       // use up its time
      totalRevenue += ad.revenue; // earn its money
    }
    // if it doesn't fit, skip it and try the next ad
  }

  // Step 5: return everything the app needs to show.
  return { selected, totalRevenue, timeUsed: budget - remaining };
}