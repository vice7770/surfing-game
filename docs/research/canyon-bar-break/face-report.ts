/**
 * canyon-bar-break W1: reads `face-probe.ts`'s JSON rows and prints the round's bars, today, `vb` and `kennedy` side by side,
 * per size, the seeds pooled.
 *
 *   npx rolldown docs/research/canyon-bar-break/face-report.ts -o <scratch>/face-report.mjs --format esm --platform node
 *   node <scratch>/face-report.mjs <dir of JSON rows> > docs/research/canyon-bar-break/runs/bars.txt
 *
 * Held speed (the advisor's §2): riding at station on a face of slope θ at heading ψ from the fall line, the drive along the
 * heading balances the drag when sin θ cos ψ = k (k = drag / weight; 0.17–0.22 from the rider's 3.9f rows at 6–8 m/s), so
 * ψ_max = acos(k / sin θ); along the crest V_a = (c − u) tan ψ, over the ground √(c² + V_a²). θ: the hold's 2 m chord p50;
 * c: the onsets' crest speed p50; u: the depth-mean flow along the travel at the hold's faces, p50.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
if (!dir) throw new Error('usage: face-report <dir>');
type Row = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const rows: Row[] = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
const RULES = ['today', 'vb', 'kennedy'];
const TIP = -112;

const q = (values: number[], p: number) => {
  const v = values.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return Number.NaN;
  const at = p * (v.length - 1);
  const lo = Math.floor(at), hi = Math.ceil(at);
  return v[lo] + (v[hi] - v[lo]) * (at - lo);
};
const f1 = (x: number) => (Number.isFinite(x) ? x.toFixed(1) : '–');
const f2 = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : '–');
const dist = (v: number[]) => `${f1(q(v, 0.5))} (${f1(q(v, 0.1))}–${f1(q(v, 0.9))}, max ${f1(q(v, 1))}; n ${v.filter(Number.isFinite).length})`;
const pct = (a: number, b: number) => (b > 0 ? `${((100 * a) / b).toFixed(0)} %` : '–');

for (const size of ['medium', 'big']) {
  const bySize = rows.filter((r) => r.size === size);
  if (!bySize.length) continue;
  console.log(`\n=== ${size.toUpperCase()} ===`);
  const seedsOf = (rule: string) => bySize.filter((r) => r.rule === rule).map((r) => r.seed).sort().join(',');
  for (const rule of RULES) {
    const rs = bySize.filter((r) => r.rule === rule);
    if (!rs.length) continue;
    console.log(`\n--- ${rule} (seeds ${seedsOf(rule)}; ${rs.map((r) => `${(r.to - r.from).toFixed(0)} s`).join(', ')} of sea; rider ${rs[0].rider}) ---`);
    const onsets = rs.flatMap((r) => r.onsets);
    const curl = onsets.filter((o: Row) => o.curl && o.face);
    const all = onsets.filter((o: Row) => o.face);
    console.log(`face at onset, by the curl: local ${dist(curl.map((o: Row) => o.face.local))}°, chord2 ${dist(curl.map((o: Row) => o.face.chord2))}°, H ${f2(q(curl.map((o: Row) => o.face.H), 0.5))} m`);
    console.log(`face at onset, every arm onset: local ${dist(all.map((o: Row) => o.face.local))}°, chord2 ${dist(all.map((o: Row) => o.face.chord2))}°`);
    const inherited = curl.filter((o: Row) => o.inherited);
    const fresh = curl.filter((o: Row) => !o.inherited);
    console.log(`inherited onsets by the curl: ${inherited.length} of ${curl.length} = ${pct(inherited.length, curl.length)}; their chord2 ${f1(q(inherited.map((o: Row) => o.face.chord2), 0.5))}°, local ${f1(q(inherited.map((o: Row) => o.face.local), 0.5))}°; fresh ones chord2 ${f1(q(fresh.map((o: Row) => o.face.chord2), 0.5))}°, local ${f1(q(fresh.map((o: Row) => o.face.local), 0.5))}°; inherited age p50 ${f2(q(inherited.map((o: Row) => o.age), 0.5))} s`);
    const holds = rs.flatMap((r) => r.holds);
    const pick = (fn: (h: Row) => boolean) => holds.filter(fn).map((h: Row) => h.chord2);
    console.log(`hold 0.5–2 s, 2–6 m either side: chord2 ${dist(pick(() => true))}°; ahead ${f1(q(pick((h) => h.side === 'ahead'), 0.5))}°, behind ${f1(q(pick((h) => h.side === 'behind'), 0.5))}°; broken ${f1(q(pick((h) => h.broken), 0.5))}° (${pct(pick((h) => h.broken).length, holds.length)}), unbroken ${f1(q(pick((h) => !h.broken), 0.5))}°; p25–p75 ${f1(q(pick(() => true), 0.25))}–${f1(q(pick(() => true), 0.75))}°`);
    for (const tau of [0.5, 1, 1.5, 2]) {
      const v = holds.filter((h: Row) => Math.abs(h.tau - tau) < 0.01).map((h: Row) => h.chord2);
      process.stdout.write(`  τ ${tau} s: ${f1(q(v, 0.5))}°`);
    }
    console.log('');
    const withC = curl.filter((o: Row) => Number.isFinite(o.c) && o.c > 1 && Number.isFinite(o.uMean));
    const c = q(withC.map((o: Row) => o.c), 0.5);
    console.log(`crest water at onset: c ${f2(c)} m/s (n ${withC.length}); depth-mean u/c ${f2(q(withC.map((o: Row) => o.uMean / o.c), 0.5))} (${f2(q(withC.map((o: Row) => o.uMean / o.c), 0.1))}–${f2(q(withC.map((o: Row) => o.uMean / o.c), 0.9))}); surface u/c ${f2(q(withC.map((o: Row) => o.uSurface / o.c), 0.5))} (${f2(q(withC.map((o: Row) => o.uSurface / o.c), 0.1))}–${f2(q(withC.map((o: Row) => o.uSurface / o.c), 0.9))})`);
    // Stability.
    const caps = rs.reduce((s, r) => s + r.stability.froudeCaps, 0), capsWet = rs.reduce((s, r) => s + r.stability.froudeCapsInWater, 0);
    const sw = rs.reduce((s, r) => s + r.stability.switchedPerStep, 0) / rs.length, swArm = rs.reduce((s, r) => s + r.stability.switchedArmPerStep, 0) / rs.length;
    console.log(`stability: NaN ${rs.some((r) => r.stability.nan) ? 'YES' : 'none'}; Froude caps ${caps} (in water ${capsWet}); switched cells per step ${f1(sw)} (the arm ${f1(swArm)})`);
    // The line.
    for (const kind of ['drawn', 'solver', 'drawnWide', 'solverWide']) {
      const waves = rs.flatMap((r) => r.lines[kind]).filter((w: Row) => w.frames >= 4);
      const frames = rs.flatMap((r) => r.frameLines[kind]);
      if (!rs[0].lines[kind]) continue;
      console.log(`white line (${kind}${kind.endsWith('Wide') ? ', the arm and the bowl, x −122 to −24' : ', the arm, x −122 to −57'}): per wave, longest ${dist(waves.map((w: Row) => w.longest))} m over ${waves.length} waves; per frame p50 ${f1(q(frames, 0.5))} m, p90 ${f1(q(frames, 0.9))} m`);
    }
    // Take-off breaks: onsets in the take-off's columns, the most in any one of them, summed over seeds.
    const takeOff = rs.reduce((sum, r) => {
      const counts = new Map<number, number>();
      for (const o of r.onsets) if (o.x >= TIP - 2 && o.x <= TIP + 2) counts.set(o.x, (counts.get(o.x) ?? 0) + 1);
      return sum + Math.max(0, ...counts.values());
    }, 0);
    console.log(`take-off breaks (x −114 to −110, the most in one column, summed over seeds): ${takeOff}`);
    const floor = rs.map((r) => `${r.floor.cellSteps} cell-steps, ${r.floor.stepsWithAny} steps, longest ${r.floor.longestRun} m`);
    console.log(`the floor (breaking > 0.3 off the bars, still depth ≥ 4 m, z < −60): ${floor.join(' | ')}`);
    // The peel.
    const readout = rs.flatMap((r) => r.readoutPeel);
    const peels: { alpha: number; ask: number; v: number }[] = [];
    for (const r of rs) {
      const crests = new Map<number, Row[]>();
      for (const o of r.onsets) if (o.curl && o.direction > 0 && o.face && o.x >= TIP && o.x <= TIP + 25) (crests.get(o.crest) ?? crests.set(o.crest, []).get(o.crest)!).push(o);
      for (const list of crests.values()) {
        if (list.length < 5) continue;
        let dxm = 0, dzm = 0;
        for (const o of list) { dxm += o.face.dx; dzm += o.face.dz; }
        const n = Math.hypot(dxm, dzm);
        // The crest's tangent, pointing +x.
        let tx = -dzm / n, tz = dxm / n;
        if (tx < 0) { tx = -tx; tz = -tz; }
        const s = list.map((o: Row) => o.x * tx + o.z * tz), t = list.map((o: Row) => o.t);
        const ms = s.reduce((a, b) => a + b, 0) / s.length, mt = t.reduce((a, b) => a + b, 0) / t.length;
        let stt = 0, sst = 0, sss = 0;
        for (let k = 0; k < s.length; k += 1) { stt += (t[k] - mt) ** 2; sst += (s[k] - ms) * (t[k] - mt); sss += (s[k] - ms) ** 2; }
        const v = sst / stt;
        const r2 = (sst * sst) / (stt * sss);
        const cs = list.map((o: Row) => o.c).filter((x: number) => Number.isFinite(x) && x > 1);
        const cc = cs.length ? q(cs, 0.5) : c;
        if (!(v > 0) || r2 < 0.5) continue;
        const alpha = Math.atan(cc / v);
        peels.push({ alpha: (alpha * 180) / Math.PI, ask: cc / Math.sin(alpha), v });
      }
    }
    console.log(`peel at the take-off: readout (+x arm) ${dist(readout)}°; from the curl's speed along the crest (first 25 m) α ${dist(peels.map((p) => p.alpha))}°, curl ${f1(q(peels.map((p) => p.v), 0.5))} m/s, asks c / sin α ${dist(peels.map((p) => p.ask))} m/s`);
    // Held speed.
    const theta = q(pick(() => true), 0.5);
    const u = q(holds.map((h: Row) => h.u), 0.5);
    const parts = [0.17, 0.22].map((k) => {
      const s = Math.sin((theta * Math.PI) / 180);
      if (!(s > k)) return `k ${k}: none (sin θ ≤ k)`;
      const psi = Math.acos(k / s);
      const va = (c - u) * Math.tan(psi);
      return `k ${k}: ψ_max ${f1((psi * 180) / Math.PI)}°, V_a ${f2(va)} m/s, ground ${f2(Math.hypot(c, va))} m/s (${f1(3.6 * Math.hypot(c, va))} km/h)`;
    });
    console.log(`held speed on θ ${f1(theta)}° (hold chord2 p50), c ${f2(c)}, u ${f2(u)} m/s: ${parts.join('; ')}`);
    // The bots.
    for (const [psi, compress] of [[50, 0], [60, 0], [50, 1], [60, 1]]) {
      const lines = rs.flatMap((r) => r.bots).filter((b: Row) => b.psi === psi && (b.compress ?? 0) === compress);
      const good = lines.map((b: Row) => b.samples.filter((s: Row) => s.riding && s.share >= 0.3 && s.ground >= 6).length / 60);
      const onFace = lines.map((b: Row) => b.samples.filter((s: Row) => s.riding && s.share >= 0.3).length / 60);
      const fell = lines.filter((b: Row) => b.samples.some((s: Row) => !s.riding)).length;
      const at = (t: number) => lines.map((b: Row) => { const s = b.samples.find((x: Row) => x.t >= t - 1e-6); return s && s.riding ? s.ground : Number.NaN; });
      const psiHeld = lines.flatMap((b: Row) => b.samples.filter((s: Row) => s.riding && s.t >= 0.5).map((s: Row) => s.psiNow));
      const ends = new Map<string, number>();
      for (const b of lines) { const key = String(b.end ?? '?').replace(/ at [0-9.]+ s$/, ''); ends.set(key, (ends.get(key) ?? 0) + 1); }
      console.log(`bot ψ ${psi}°${compress ? ', Compress held' : ', tall'}: ends ${[...ends].map(([k, n]) => `${k} ${n}`).join(', ')}; ${lines.length} lines; pass (≥ 2 s on the face ≥ 0.3 H at ≥ 6 m/s) ${good.filter((g) => g >= 2).length} of ${lines.length}; that time p50 ${f2(q(good, 0.5))} s; on the face p50 ${f2(q(onFace, 0.5))} s; fell ${fell}; ground speed at 1/2/3 s p50 ${f2(q(at(1), 0.5))}/${f2(q(at(2), 0.5))}/${f2(q(at(2.98), 0.5))} m/s; ψ held p50 ${f1(q(psiHeld, 0.5))}° (${f1(q(psiHeld, 0.1))}–${f1(q(psiHeld, 0.9))})`);
    }
  }
}
