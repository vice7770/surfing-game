// For moments.mjs --script=... --timed --rounds=0: what one held picture costs at the widths the sea guard goes through (ms, middle of `--sizes` rounds of six pictures).
// The last row is the whole picture cut to one point: only the corners and the helper pictures are left.
const gl = R.getContext(), ratio = R.getPixelRatio(), widths = [1, 0.85, 0.72, 0.61, 0.52], reads = new Map(widths.map((w) => [w, []]));
const middle = (v) => [...v].sort((a, b) => a - b)[v.length >> 1], out = {};
try {
  for (let round = 0; round < Number(options.sizes ?? 3); round += 1) for (const w of widths) { R.setPixelRatio(ratio * w); H.time(1); reads.get(w).push(H.time(6)[0]); }
} finally { R.setPixelRatio(ratio); H.time(1); }
for (const w of widths) out[`${Math.round(100 * w)} % wide`] = `${middle(reads.get(w)).toFixed(1)} ms  (${reads.get(w).map((r) => r.toFixed(1)).join(', ')})`;
// price = a + b * width^2, by the least squares over the five widths
const xs = widths.map((w) => w * w), ys = widths.map((w) => middle(reads.get(w))), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, mx = mean(xs), my = mean(ys);
const b = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0);
out['does not go by the size'] = `${(my - b * mx).toFixed(1)} ms, by the size ${b.toFixed(1)} ms at the full width`;
return out;
