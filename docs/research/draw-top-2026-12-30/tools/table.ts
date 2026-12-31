/** Dev only: prints what `lay.ts` measures. Args: a states file, from and to (s after the stand), every n-th picture; PLAN (JSON, a `Plan`). */
import '../../../../scripts/stability-location';
import { lay, statesOf, type Plan } from './lay';
const [, , file, from = '10.4', to = '11.5', step = '4'] = process.argv, plan: Plan = JSON.parse(process.env.PLAN ?? '{}');
const { stand, fell, name, frames } = statesOf(file), t0 = frames[0].t + stand, p = lay(file, plan), f = (x: number, d = 2) => x.toFixed(d).padStart(5);
console.log(`${name}: fell ${fell ? (fell - stand).toFixed(2) : '-'} s after the stand; plan ${JSON.stringify(plan)}`);
console.log('    t  load | nose deck spin/s | foot off cm (L R): smoothed, drawn | gap cm | sole deg | hips over deck: ride solve drawn | hips from ride, from solve | ride legs trunk head fold | knees | along | fastest joint');
p.filter((q) => q.t - t0 >= +from - 1e-6 && q.t - t0 <= +to + 1e-6).forEach((q, i) => {
  if (i % +step) return;
  const top = Object.entries(q.fast).sort((a, b) => b[1] - a[1])[0] ?? ['', 0];
  console.log(`${f(q.t - t0)} ${f(q.load)} | ${f(q.nose, 0)} ${f(q.deck, 0)} ${f(q.spin * 57.3, 0)} | ${q.smoothed.map((x) => f(x * 100, 1)).join(' ')}  ${q.off.map((x) => f(x * 100, 1)).join(' ')} | ${q.gap.map((x) => f(x * 100, 1)).join(' ')} | ${q.sole.map((x) => f(x, 0)).join(' ')} | ${q.high.map((x) => f(x)).join(' ')} | ${f(q.hips)} ${f(q.hipsLag)} | ${[q.ride, q.legs, q.trunk, q.head, q.fold].map((x) => f(x, 0)).join(' ')} | ${q.knee.map((x) => f(x, 0)).join(' ')} | ${f(q.along)} | ${top[0]} ${f(top[1], 1)} ${q.phase}`);
});
