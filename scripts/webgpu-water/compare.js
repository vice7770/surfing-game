/** How far two pictures lie apart, 0 to 255, over the points of `where` (the largest of red, green and blue counts). */
export function compare(a, b, where) {
  const counts = new Uint32Array(256); let n = 0;
  for (let i = 0, p = 0; i < a.length; i += 4, p += 1) if (!where || where[p]) { counts[Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]))] += 1; n += 1; }
  const within = (d) => { let s = 0; for (let i = 0; i <= d; i += 1) s += counts[i]; return n ? s / n : 1; }; let most = 255; while (most > 0 && !counts[most]) most -= 1;
  let middle = 0; for (let s = 0; middle < 255; middle += 1) { s += counts[middle]; if (s * 2 >= n) break; } let sum = 0; counts.forEach((c, d) => { sum += c * d; });
  return { points: n, same: within(0), within1: within(1), within3: within(3), beyond3: n - Math.round(within(3) * n), beyond10: n - Math.round(within(10) * n), middle, mean: n ? sum / n : 0, most };
}
/** The points a row of draws changed in the game's own picture. */
export function changed(before, after) { const out = new Uint8Array(before.length / 4); for (let i = 0, p = 0; i < before.length; i += 4, p += 1) out[p] = before[i] !== after[i] || before[i + 1] !== after[i + 1] || before[i + 2] !== after[i + 2] ? 1 : 0; return out; }
