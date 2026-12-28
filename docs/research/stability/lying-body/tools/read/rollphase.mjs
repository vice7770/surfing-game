// When in the right arm's cycle is the right rail lowest? Flat water, still sea level 0. The right hand's entry = its height crossing 0 downward.
import { load, angles, DEG, mean } from './lib.mjs';
const T = [];
for (const path of process.argv.slice(2)) for (const name of ['cruise', 'sprint']) {
  const s = load(path).segs.find((x) => x.name === name), a = angles(s, 'bq'), n = s.n, i0 = Math.floor(n * 0.5), h = s.c('handR.y'), z = s.c('handR.z');
  const m = mean(a.roll.slice(i0));
  const enter = [], leave = []; for (let i = i0; i < n - 1; i += 1) { if (h[i] > 0 && h[i + 1] <= 0) enter.push(i); if (h[i] <= 0 && h[i + 1] > 0) leave.push(i); }
  const N = 24, bins = Array.from({ length: N }, () => []), hh = Array.from({ length: N }, () => []), load_ = Array.from({ length: N }, () => []);
  for (let k = 0; k + 1 < enter.length; k += 1) for (let i = enter[k]; i < enter[k + 1]; i += 1) { const b = Math.floor(((i - enter[k]) / (enter[k + 1] - enter[k])) * N); bins[b].push((a.roll[i] - m) * DEG); hh[b].push(h[i]); load_[b].push(s.c('handLoadR')[i]); }
  const r = bins.map((x) => mean(x)), top = r.indexOf(Math.max(...r)), low = r.indexOf(Math.min(...r));
  const cyc = (enter.at(-1) - enter[0]) / (enter.length - 1) / 60, out = leave.map((i) => { const e = enter.filter((x) => x < i).at(-1); return e == null ? NaN : (i - e) / 60 / cyc; }).filter(Number.isFinite);
  console.log(`${path.split('/').at(-1)} ${name}: cycle ${cyc.toFixed(2)} s, in water ${(100 * mean(out)).toFixed(0)} %; right rail lowest at ${(100 * (top + 0.5) / N).toFixed(0)} % of the right arm's cycle after its hand went in (${r[top].toFixed(1)} deg), highest at ${(100 * (low + 0.5) / N).toFixed(0)} % (${r[low].toFixed(1)}); pull felt from ${(100 * load_.findIndex((x) => mean(x) > 0.05) / N).toFixed(0)} % to ${(100 * (N - 1 - [...load_].reverse().findIndex((x) => mean(x) > 0.05) + 1) / N).toFixed(0)} %`);
}
