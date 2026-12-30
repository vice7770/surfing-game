/** Dev only: the turn at the top with parts of the drawing taken away, one line each. Args: states, from, to (s after the stand); PLANS (JSON: name to `Plan`). */
import '../../../../scripts/stability-location';
import { lay, statesOf, type Picture, type Plan } from './lay';
const [, , file, from, to] = process.argv, { stand, frames, name } = statesOf(file), t0 = frames[0].t + stand;
const plans: Record<string, Plan> = process.env.PLANS ? JSON.parse(process.env.PLANS) : {
  today: {}, 'no buttons (as filmed)': { filmed: true }, '30 pictures/s': { every: 2 }, '20 pictures/s': { every: 3 },
  'no bone smoothing': { options: { bones: false } }, 'no point smoothing': { options: { points: false } }, 'no motion filter': { options: { filter: false } }, 'no smoothing at all': { options: { inertia: false } },
  'feet not held': { held: 'none' }, 'feet always held': { held: 'all' }, 'no clip shapes': { switches: { bodyMoves: undefined } }, 'straight back': { switches: { backShape: undefined } }, 'neither': { switches: { bodyMoves: undefined, backShape: undefined } },
};
const f = (x: number, d = 0, w = 5) => (Number.isFinite(x) ? x.toFixed(d) : '-').padStart(w);
console.log(`${name}, ${from} to ${to} s after the stand\n${''.padEnd(24)} foot off cm L R | smoothing cm | hips from ride cm mean max | drawn-ride height cm | knee least L R | shin off deck least L R | heel up most L R | trunk most least | head most | fastest rad/s`);
for (const [what, plan] of Object.entries(plans)) {
  const p = lay(file, plan).filter((q) => q.phase === 'standing' && q.t - t0 >= +from - 1e-6 && q.t - t0 <= +to + 1e-6), most = (g: (q: Picture) => number) => Math.max(...p.map(g)), least = (g: (q: Picture) => number) => Math.min(...p.map(g)), mean = (g: (q: Picture) => number) => p.reduce((s, q) => s + g(q), 0) / p.length;
  let top: [string, number, number] = ['', 0, 0];
  for (const q of p) for (const [k, v] of Object.entries(q.fast)) if (v > top[1]) top = [k, v, q.t - t0];
  console.log(`${what.padEnd(24)} ${f(most((q) => q.off[0]) * 100, 1)} ${f(most((q) => q.off[1]) * 100, 1)} | ${f(most((q) => Math.max(...q.smoothed)) * 100, 1)} | ${f(mean((q) => q.hips) * 100)} ${f(most((q) => q.hips) * 100)} | ${f(mean((q) => q.high[2] - q.high[0]) * 100)} | ${f(least((q) => q.knee[0]))} ${f(least((q) => q.knee[1]))} | ${f(least((q) => q.shin[0]))} ${f(least((q) => q.shin[1]))} | ${f(most((q) => q.heel[0]))} ${f(most((q) => q.heel[1]))} | ${f(most((q) => q.trunk))} ${f(least((q) => q.trunk))} | ${f(most((q) => q.head))} | ${top[0]} ${f(top[1], 1)} at ${top[2].toFixed(2)}`);
}
