/** Dev only: the last pictures on the board and the first in the water, one plan after the other: how far the drawn feet are from their places on the deck, the hips from the ride's, and the fastest joint. Args: states, from, to (s after the stand); PLANS as `parts.ts`. */
import '../../../../scripts/stability-location';
import { lay, statesOf, type Plan } from './lay';
const HIPS = [0, 1, 2], [, , file, from, to, step = '2'] = process.argv, { stand, frames, name } = statesOf(file), t0 = frames[0].t + stand;
const PLANS: Record<string, Plan> = JSON.parse(process.env.PLANS ?? '{"today":{},"topBody":{"switches":{"topBody":"on"}}}');
const laid = Object.entries(PLANS).map(([what, plan]) => [what, lay(file, plan)] as const), today = laid[0][1];
/** The joint that goes fastest through the world since the picture before, m/s. */
const moved = (p: ReturnType<typeof lay>, i: number) => { if (!i) return ''; const dt = p[i].t - p[i - 1].t, [k, v] = Object.keys(p[i].at).map((n) => [n, Math.hypot(...HIPS.map((x) => p[i].at[n][x] - p[i - 1].at[n][x])) / dt] as const).sort((a, b) => b[1] - a[1])[0]; return `${k.padEnd(14)}${v.toFixed(0).padStart(3)}`; };
console.log(`${name}; per plan: feet off cm L R | hips from the ride cm, from ${laid[0][0]}'s | knees | fastest joint rad/s | fastest place m/s`);
today.forEach((q, i) => {
  if (q.t - t0 < +from - 1e-6 || q.t - t0 > +to + 1e-6 || i % +step) return;
  console.log(`${(q.t - t0).toFixed(2)} ${q.phase.padEnd(8)}${laid.map(([what, p]) => { const r = p.find((x) => Math.abs(x.t - q.t) < 1e-6); if (!r) return `  ${what}: -`; const [j, v] = Object.entries(r.fast).sort((a, b) => b[1] - a[1])[0] ?? ['', 0], apart = Math.hypot(...HIPS.map((k) => r.at.hips[k] - q.at.hips[k])); return `  ${what}: ${r.off.map((x) => (x * 100).toFixed(0).padStart(3)).join('')} |${(r.hips * 100).toFixed(0).padStart(4)}${(apart * 100).toFixed(0).padStart(4)} |${r.knee.map((x) => x.toFixed(0).padStart(4)).join('')} | ${j.padEnd(14)}${v.toFixed(0).padStart(3)} | ${moved(p, p.indexOf(r))}`; }).join('')}`);
});
