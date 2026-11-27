// Pure formatting and scoring helpers for the deal board. No DOM here, so the
// same rules can be tested without a browser. The verdict is the board's
// "is it really a deal" signal, computed only from the discount against the
// usual price the source showed — never from adjectives.

export const usd = (n) =>
  "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => d.was - d.price;

// Verdict bands. A deal earns REAL DEAL only at half price or better, against the
// usual price the store or deals source itself showed. The bands are the same
// for every deal, so a weak discount cannot be dressed up as a bargain.
export function verdict(d) {
  const pct = percentOff(d);
  if (pct >= 50) return { key: "real", label: "REAL DEAL", blurb: "Half price or better — buy it." };
  if (pct >= 30) return { key: "good", label: "Good deal", blurb: "A solid cut — worth buying." };
  if (pct >= 20) return { key: "fair", label: "Fair — check first", blurb: "A real cut, but not a rush." };
  return { key: "weak", label: "Weak — wait", blurb: "Barely a discount — wait for better." };
}

export const checkTime = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  }) + " UTC";

export function boardStats(deals) {
  const pcts = deals.map(percentOff).sort((a, b) => a - b);
  const mid = Math.floor(pcts.length / 2);
  const median = pcts.length % 2 ? pcts[mid] : Math.round((pcts[mid - 1] + pcts[mid]) / 2);
  const totalSaved = deals.reduce((sum, d) => sum + saved(d), 0);
  const counts = { real: 0, good: 0, fair: 0, weak: 0 };
  for (const d of deals) counts[verdict(d).key] += 1;
  const stores = new Set(deals.map((d) => d.store)).size;
  return { count: deals.length, median, totalSaved, counts, stores };
}

export const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
