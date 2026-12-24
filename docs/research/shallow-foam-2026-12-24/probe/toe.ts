/**
 * The drawn white on the beach's shallow water: where the drawn band's toe, the drawn whitewater and the foam end in each column, and how often that end jumps
 * between two columns. The owner's sea (`ADDRESS`, a file), its whole step on the processor.
 * STAMPS (s, comma): one table each, a line a column from X0 to X1: every lens (crest, toe, trough, depth there, strength), the drawn band, the drawn white, the foam.
 * From FROM for LONG s, 30 times a second: pairs of neighbouring columns on one crest whose toes lie more than JUMP m apart, inside (the farther toe over water
 * shallower than SHALLOW m at rest) and outside; and strips: at most WIDE columns whose toe lies more than JUMP m ahead of the band on both their sides, with how long each stays.
 * Each jump is laid to one of: `memory` (the farther toe lies over 2 m past every lens of its crest in that column: the reach the drawn band remembered), `clip` (the
 * nearer one was cut over 2 m back at the water's edge), `turned` (its lens's crest runs over 60 degrees off the shore,
 * so its length across shore is over twice its own), `lens` (the lenses themselves differ so).
 * Env: ADDRESS, SWELL, SEED, FROM, LONG, STAMPS, X0, X1, JUMP, SHALLOW, WIDE, OUT.
 */
import '../../../../scripts/stability-location';
import { appendFileSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
import { ROLLER_FIELD as R, ROLLER_SLOTS, ROLLER_STRIDE } from '../../../../src/wave/rollerTable';
import { DRAWN_BAND } from '../../../../src/wave/drawnBand';
import { DRAWN_LOBES } from '../../../../src/wave/drawnEdges';
import { BAND_LOOK_STRIDE } from '../../../../src/wave/SpillingCurl';
const E = process.env, n = (key: string, other: number) => Number(E[key] ?? other), OUT = E.OUT!;
(globalThis as any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
const swell = E.SWELL ?? 'big', settings = physicalSettingsFor('canyon', { swell, tide: 'mid', wind: 'calm', time: 'midday' } as any, { stage: 2, compute: 'auto' } as any);
const config: any = { ...surfZoneConfigFor(settings as any, n('SEED', 1), E.LEVEL !== 'medium'), compute: 'cpu' };
const sim: any = new SurfZoneSimulation(config), s = sim.solver, nx = s.nx, nz = s.nz, zs = s.zCenters, xs = s.xCenters;
const FROM = n('FROM', 40), TO = FROM + n('LONG', 60), JUMP = n('JUMP', 5), SHALLOW = n('SHALLOW', 1), WIDE = n('WIDE', 12), X0 = n('X0', 50), X1 = n('X1', 70);
const stamps = (E.STAMPS ?? '').split(',').filter(Boolean).map(Number), f1 = (v: number) => (v === v ? v.toFixed(1) : '-'), f2 = (v: number) => (v === v ? v.toFixed(2) : '-');
const emit = (line: string) => appendFileSync(OUT, `${line}\n`);
writeFileSync(OUT, `${JSON.stringify({ swell, seed: config.seed, line: config.canyonLine, band: config.foamBody, reach: config.bandReach, layer: config.foamLayer, dx: s.dx, nx, nz, x: [xs[0], xs[nx - 1]], z: [zs[0], zs[nz - 1]], components: config.componentCount, pageClockLess: Number((sim.seaTime - s.time).toFixed(3)) })}\n`);
/** ARMS: today's drawing (`before`), the remembered reach cured alone (`reach`) and with the lobed edge (`after`), the last with a reach that goes over four times slower (`slow`), of the same sea, each with a band memory of its own. */
const RISE = DRAWN_LOBES.rise, BAND = DRAWN_BAND as unknown as { reachRelax: number }, RELAX = BAND.reachRelax, ARMS = (E.ARMS ?? 'before,reach,after,slow').split(','), builders: Record<string, any> = {};
/** What each drawing of the table took, ms, by arm (the arms take turns at going first). */
const price: Record<string, number[]> = {};
const draw = (arm: string) => { const o = sim.curl.options, now = o.raggedShoulder; sim.bandBuilder = builders[arm]; if (arm === 'before') o.raggedShoulder = false; DRAWN_LOBES.rise = arm === 'after' || arm === 'slow' ? RISE : 1e9; if (arm === 'slow') BAND.reachRelax = 4 * RELAX; const a = performance.now(); sim.writeRoller(table, look); (price[arm] ??= []).push(performance.now() - a); DRAWN_LOBES.rise = RISE; BAND.reachRelax = RELAX; o.raggedShoulder = now; builders[arm] = sim.bandBuilder; };
const table = new Float32Array(nx * ROLLER_SLOTS * ROLLER_STRIDE), look = new Float32Array(nx * ROLLER_SLOTS * BAND_LOOK_STRIDE);
const row = (z: number) => { let k = 0; while (k < nz - 1 && zs[k + 1] <= z) k += 1; return k; };
const deep = (c: number, z: number) => s.h[row(z) * nx + c], still = (c: number, z: number) => s.restLevel - s.bed[row(z) * nx + c];
/** The stretches of `field` over `least` in column c, seaward to shoreward, as "z0..z1", gaps of a row closed. */
const stretches = (field: ArrayLike<number>, c: number, least: number) => {
  const out: string[] = []; let from = -1, last = -9;
  for (let r = 0; r < nz; r += 1) if (field[r * nx + c] > least) { if (r > last + 2) { if (from >= 0) out.push(`${f1(zs[from])}..${f1(zs[last])}`); from = r; } last = r; }
  if (from >= 0) out.push(`${f1(zs[from])}..${f1(zs[last])}`);
  return out.slice(-3).join(' ');
};
/** What the band's builder holds of column c near `crest`: the toe before the cut at the water's edge, the farthest toe of the lenses themselves, and whether every piece took the memory's clock. */
const lensEntry = new Float32Array(ROLLER_STRIDE);
const origin = (c: number, crest: number) => {
  const b = sim.bandBuilder, out = { merged: NaN, lens: NaN, taken: true, pieces: 0, normal: 1 };
  if (!b) return out;
  for (let k = 0; k < b.crestCount[c]; k += 1) { const o = (c * b.per + k) * ROLLER_STRIDE; if (Math.abs(b.crest[o + R.crest] - crest) < 3) out.merged = b.crest[o + R.crest] + b.crest[o + R.length]; }
  for (let k = 0; k < b.pieceCount[c]; k += 1) { const p = c * b.per + k; if (Math.abs(b.pBase[p] - crest) < 4) { out.pieces += 1; if (!b.pInherited[p]) out.taken = false; } }
  for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) if (sim.roller.lensEntry(c, slot, lensEntry, 0) >= 0 && Math.abs(lensEntry[R.crest] - crest) < 4) { const toe = lensEntry[R.crest] + lensEntry[R.length]; if (!(out.lens >= toe)) { out.lens = toe; out.normal = sim.roller.normalZ[slot * nx + c]; } }
  return out;
};
const STATE = ['-', 'on', 'shed'];
const stamp = (arm: string, from = X0, to = X1, why = '') => {
  draw(arm); const t = s.time, r = sim.roller, lens = new Float32Array(ROLLER_STRIDE);
  emit(`\n== ${t.toFixed(2)} s, ${arm}${why}: x | lens: wave state crest>toe (trough) depth at toe, at trough; H; strength; length kept / the crest's normal across shore; scale | drawn band: crest>toe scale since; depth at toe now, still | white | dense`);
  for (let c = 0; c < nx; c += 1) {
    if (xs[c] < from || xs[c] > to) continue;
    const lenses: string[] = [], bands: string[] = [];
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      const l = slot * nx + c, o = l * ROLLER_STRIDE, id = r.lensEntry(c, slot, lens, 0);
      if (id >= 0) lenses.push(`#${id} ${STATE[r.state[l]] ?? r.state[l]}${r.found[l] ? '' : ' LOST'} ${f1(r.crest[l])}>${f1(r.toe[l])} d${f2(deep(c, r.toe[l]))},${f2(r.troughDepth[l])} H${f2(r.height[l])} B${f2(r.strength[l])} L${f1(r.length[l])}/n${f2(r.normalZ[l])} g${f2(lens[R.scale])}`);
      if (table[o + R.scale] > 0) { const toe = table[o + R.crest] + table[o + R.length], own = origin(c, table[o + R.crest]); bands.push(`${f1(table[o + R.crest])}>${f1(toe)} g${f2(table[o + R.scale])} s${f1(look[l * BAND_LOOK_STRIDE])} [lens ${f1(own.lens)} before the cut ${f1(own.merged)}${own.taken ? ' REMEMBERED' : ''}] d${f2(deep(c, toe))},${f2(still(c, toe))}`); }
    }
    emit(`${f1(xs[c])} | ${lenses.join('; ')} | ${bands.join('; ')} | ${stretches(sim.drawnWhitewater, c, 0.15)} | ${stretches(sim.foam.dense, c, 0.35)}`);
  }
};
// The count, one an arm.
interface Strip { x: number; crest: number; from: number; last: number; wide: number; far: number; inside: boolean; shown?: boolean }
const CELL = 0.5, DEEP = -60, KS = Math.round((zs[nz - 1] - DEEP) / CELL), SIDE = n('SIDE', 4), EDGE = n('EDGE', 0.6), LONE = n('LONE', 20);
let shown = 0;
const counter = (arm: string) => {
  const open: Strip[] = [], done: Strip[] = [], alone: Strip[] = [], over: Strip[] = [], pairs = { in: 0, out: 0 }, places = new Set<string>(), spots = { in: 0, out: 0 }, sizes: number[] = [];
  const why = { memory: 0, clip: 0, turned: 0, lens: 0 }, show: number[][] = [], mask = new Uint8Array(nx * KS); const past: Float32Array[] = [], back = { deep: 0, shallow: 0, gone: 0 }, backPlaces = { deep: new Set<string>(), shallow: new Set<string>() }, backs: number[][] = [], far5: number[][] = []; let looks = 0, withIn = 0, sides = 0, white = 0, inWhite = 0;
  const follow = (list: Strip[], x: number, z: number, t: number, wide: number, far: number, inside: boolean) => {
    const known = list.find((o) => Math.abs(o.x - x) < 5 && Math.abs(o.crest - z) < 6);
    if (!known) { const strip: Strip = { x, crest: z, from: t, last: t, wide, far, inside }; list.push(strip); return strip; }
    known.last = t; known.x = x; known.crest = z; known.wide = Math.max(known.wide, wide); known.far = Math.max(known.far, far); known.inside ||= inside; return known;
  };
  const look1 = () => {
    looks += 1; const t = s.time, inBefore = pairs.in;
    for (const [list, end] of [[open, done], [alone, over]]) for (const strip of [...list]) if (t - strip.last > 0.25) { list.splice(list.indexOf(strip), 1); end.push(strip); }
    mask.fill(0);
    for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) {
      const at = (c: number, field: number) => table[(slot * nx + c) * ROLLER_STRIDE + field], live = (c: number) => c >= 0 && c < nx && at(c, R.scale) > 0.05, toe = (c: number) => at(c, R.crest) + at(c, R.length);
      const same = (a: number, b: number) => live(a) && live(b) && Math.abs(at(a, R.crest) - at(b, R.crest)) < 4;
      for (let c = 0; c < nx; c += 1) {
        if (!live(c)) continue;
        const area = at(c, R.scale) * at(c, R.length); white += area; if (still(c, toe(c)) < SHALLOW) inWhite += area;
        if (at(c, R.scale) >= 0.5) for (let q = Math.max(0, Math.ceil((at(c, R.crest) - DEEP) / CELL)); q < KS && DEEP + q * CELL <= toe(c); q += 1) mask[c * KS + q] = 1;
      }
      for (let c = 1; c < nx; c += 1) {
        if (!same(c - 1, c)) continue;
        const step = toe(c) - toe(c - 1); if (!(Math.abs(step) > JUMP)) continue;
        const far = step > 0 ? c : c - 1, near = step > 0 ? c - 1 : c, inside = still(far, toe(far)) < SHALLOW; pairs[inside ? 'in' : 'out'] += 1; sizes.push(Math.abs(step));
        const a = origin(far, at(far, R.crest)), b = origin(near, at(near, R.crest)); why[toe(far) > a.lens + 2 ? 'memory' : b.merged > toe(near) + 2 ? 'clip' : a.normal < 0.5 ? 'turned' : 'lens'] += 1;
        const key = `${inside}:${Math.round(xs[c] / 2)}:${Math.floor(t)}`; if (!places.has(key)) { places.add(key); spots[inside ? 'in' : 'out'] += 1; }
        if (step < 0) continue; // A strip starts where the toe leaps out and ends where it falls back.
        let end = c; while (end - c < WIDE && same(end, end + 1) && toe(end) - toe(end + 1) <= JUMP) end += 1;
        if (!(end - c < WIDE)) continue;
        const known = follow(open, xs[c], at(c, R.crest), t, end - c + 1, step, inside);
        if (known.inside && !known.shown && known.last - known.from > 0.5 && shown < n('SHOW', 4)) { known.shown = true; shown += 1; show.push([xs[c] - 3, xs[end] + 3]); }
      }
    }
    // As the eye sees it: straight sides across shore, white in one column and none in the next for SIDE m and more, and what lies between two of them (LONE m wide at most) at the water's edge.
    const side = (a: number, b: number) => { let m = 0, first = -1, last = -1; for (let q = 0; q < KS; q += 1) if (mask[a * KS + q] && !(b >= 0 && b < nx && mask[b * KS + q])) { m += 1; if (first < 0) first = q; last = q; } return { m: m * CELL, first, last }; };
    for (let c = 1; c < nx; c += 1) {
      if (side(c - 1, c).m >= SIDE && still(c - 1, DEEP + side(c - 1, c).last * CELL) < SHALLOW) sides += 1;
      const left = side(c, c - 1); if (!(left.m >= SIDE)) continue;
      if (still(c, DEEP + left.last * CELL) < SHALLOW) sides += 1;
      for (let d = c; d < nx && d - c < LONE; d += 1) {
        const right = side(d, d + 1); if (!(right.m >= SIDE) || right.first > left.last || left.first > right.last) continue;
        const toe = DEEP + left.last * CELL; if (!(still(c, toe) < EDGE)) break;
        follow(alone, xs[c], toe, t, d - c + 1, Math.min(left.m, right.m), true); break;
      }
    }
    // The other way: a column's drawn reach below its own crest over BACK m shorter than BACKTIME s before (the crest followed at its water's speed), by the depth at rest there.
    const kept = table.slice(), gap = Math.round(n('BACKTIME', 0.3) * 30); past.push(kept);
    if (past.length > gap) {
      const old = past.shift()!;
      for (let slot = 0; slot < ROLLER_SLOTS; slot += 1) for (let c = 0; c < nx; c += 1) {
        const o = (slot * nx + c) * ROLLER_STRIDE; if (!(old[o + R.scale] > 0.3) || !(old[o + R.length] > n('BACK', 2))) continue;
        const now = old[o + R.crest] + old[o + R.flowZ] * (gap / 30), deepHere = still(c, old[o + R.crest] + old[o + R.length]) > 1 ? 'deep' : 'shallow'; let reach = Number.NaN, off = 2.5;
        for (let q = 0; q < ROLLER_SLOTS; q += 1) { const p = (q * nx + c) * ROLLER_STRIDE; if (!(table[p + R.scale] > 0)) continue; const d = Math.abs(table[p + R.crest] - now); if (d < off) { off = d; reach = table[p + R.length] + table[p + R.crest] - now; } }
        if (!(reach === reach)) { back.gone += 1; continue; }
        const lost = old[o + R.length] - reach; if (!(lost > n('BACK', 2))) continue; if (lost > 5) far5.push([Number(t.toFixed(2)), xs[c], Number(now.toFixed(1)), Number(old[o + R.length].toFixed(1)), Number(reach.toFixed(1))]);
        back[deepHere] += 1; backPlaces[deepHere].add(`${Math.round(xs[c] / 2)}:${Math.floor(t)}`);
        if (deepHere === 'deep') backs.push([Number(t.toFixed(2)), xs[c], Number(now.toFixed(1)), Number(old[o + R.length].toFixed(1)), Number(reach.toFixed(1))]);
      }
    }
    if (pairs.in > inBefore) withIn += 1;
  };
  const say = () => {
    done.push(...open); over.push(...alone); sizes.sort((a, b) => a - b); const minutes = (TO - FROM) / 60;
    const said = (list: Strip[]) => ({ strips: list.length, aMinute: Number((list.length / minutes).toFixed(1)), over: Object.fromEntries([0.25, 0.5, 1, 2, 4].map((m) => [m, list.filter((o) => o.last - o.from >= m).length])), longest: list.length ? Number(Math.max(...list.map((o) => o.last - o.from)).toFixed(2)) : 0 });
    emit(JSON.stringify({ kind: 'count', arm, swell, from: FROM, to: TO, looks, looksWithAJumpInside: withIn, pairsInside: pairs.in, pairsOutside: pairs.out, placesInside: spots.in, placesOutside: spots.out, why, middle: f1(sizes[sizes.length >> 1] ?? NaN), most: f1(sizes[sizes.length - 1] ?? NaN), inside: said(done.filter((o) => o.inside)), outside: said(done.filter((o) => !o.inside)), straightSidesALook: Number((sides / looks).toFixed(2)), atTheEdge: said(over), back: { ...back, deepPlaces: backPlaces.deep.size, shallowPlaces: backPlaces.shallow.size, most: Math.max(0, ...backs.map((b) => b[3] - b[4])).toFixed(1) }, whiteALook: Number((white / looks).toFixed(1)), whiteInside: Number((inWhite / looks).toFixed(1)) }));
    emit(JSON.stringify({ arm, name: 'backDeep [time, x, crest, reach before, reach after]', all: backs.length, first: backs.sort((a, b) => b[3] - b[4] - a[3] + a[4]).slice(0, 14) }));
    for (const [name, list] of [['jump', done], ['edge', over]] as [string, Strip[]][]) for (const o of list.filter((o) => o.last - o.from > 0.3).sort((a, b) => b.last - b.from - a.last + a.from).slice(0, 12)) emit(JSON.stringify({ arm, name, x: o.x, z: f1(o.crest), from: f1(o.from), long: f2(o.last - o.from), wide: o.wide, far: f1(o.far), inside: o.inside }));
  };
  return { look1, say, show, far5 };
};
/** What the cured drawing leaves bare of today's band in the shallows (cells of 1 m by CELL): all of it, and the share where the sea's own foam lies (its field over 0.3, and over 0.1), once a second with the 40 m of beach where most is lost. */
const bare = { all: 0, foam3: 0, foam1: 0, thin: 0 }, bareLines: string[] = [], masks: Record<string, Uint8Array> = {}; let bareNext = 0;
const cover = (arm: string) => { const m = (masks[arm] ??= new Uint8Array(nx * KS)); m.fill(0); for (let e = 0; e < nx * ROLLER_SLOTS; e += 1) { const o = e * ROLLER_STRIDE, c = e % nx; if (!(table[o + R.scale] >= 0.3)) continue; for (let q = Math.max(0, Math.ceil((table[o + R.crest] - DEEP) / CELL)); q < KS && DEEP + q * CELL <= table[o + R.crest] + table[o + R.length]; q += 1) m[c * KS + q] = 1; } };
const compare = () => {
  if (!masks.before || !masks.after) return; const at = new Float32Array(nx), now = { all: 0, foam3: 0, foam1: 0, thin: 0 };
  for (let c = 0; c < nx; c += 1) for (let q = 0; q < KS; q += 1) {
    if (!masks.before[c * KS + q] || masks.after[c * KS + q]) continue; const z = DEEP + q * CELL, r = row(z), i = r * nx + c; if (!(s.restLevel - s.bed[i] < SHALLOW)) continue;
    const foam = Math.max(sim.foam.dense[i], sim.foam.residual[i]); now.all += CELL; at[c] += CELL; if (foam > 0.3) now.foam3 += CELL; if (foam > 0.1) now.foam1 += CELL; if (s.h[i] < 0.05) now.thin += CELL;
  }
  for (const key of ['all', 'foam3', 'foam1', 'thin'] as const) bare[key] += now[key];
  if (s.time < bareNext) return; bareNext = Math.max(s.time, bareNext) + 1; let best = 0, from = 0; for (let c = 0; c + 40 < nx; c += 5) { let sum = 0; for (let d = 0; d < 40; d += 1) sum += at[c + d]; if (sum > best) { best = sum; from = c; } }
  bareLines.push(JSON.stringify({ name: 'bare', t: Number(s.time.toFixed(2)), m2: Math.round(now.all), foamOver3: Math.round(now.foam3), foamOver1: Math.round(now.foam1), waterUnder5cm: Math.round(now.thin), most40m: [xs[from], Math.round(best)] }));
};
const counters = ARMS.map((arm) => [arm, counter(arm)] as const);
let turn = 0; const swapped = [...counters].reverse();
const count = () => { for (const [arm, one] of REC || ++turn % 2 ? counters : swapped) { kept(arm); one.look1(); cover(arm); for (const [a, b] of one.show.splice(0)) stamp(arm, a, b, ' (a strip that has stayed over half a second)'); } compare(); };
const warm = () => { for (const arm of ARMS) draw(arm); };
/** REC (a file): once a look, today's drawn table, the cured one before its edge is lobed, its scales as drawn, and the ages: to try the lobed edge again without the sea (`lobes.ts`). */
const REC = E.REC ? openSync(E.REC, 'w') : 0, KEEP = [R.crest, R.length, R.scale, R.flowZ], cells = nx * ROLLER_SLOTS; let raw: Float32Array | undefined;
if (REC) { writeFileSync(`${E.REC}.json`, JSON.stringify({ nx, nz, slots: ROLLER_SLOTS, xs: [...xs], zs: [...zs], depth: Array.from(s.bed as ArrayLike<number>, (b) => Number((s.restLevel - b).toFixed(4))) })); const rise = DRAWN_LOBES.rise; let now = rise; Object.defineProperty(DRAWN_LOBES, 'rise', { get: () => { if (raw) raw.set(table); return now; }, set: (v: number) => { now = v; } }); }
const frame = new Float32Array(1 + cells * 11), four = (at: number, from: Float32Array) => { for (let e = 0; e < cells; e += 1) for (let f = 0; f < 4; f += 1) frame[at + 4 * e + f] = from[e * ROLLER_STRIDE + KEEP[f]]; };
/** An arm drawn, and its part of the recording: today's, the cured one before and after its fray, and the toes of `after` to prove the second try-out on. */
const kept = (arm: string) => {
  if (REC && arm === 'reach') raw = new Float32Array(table.length);
  draw(arm); if (!REC) return;
  if (arm === 'before') { frame[0] = s.time; four(1, table); }
  if (arm === 'reach') { four(1 + 4 * cells, raw!); raw = undefined; for (let e = 0; e < cells; e += 1) { frame[1 + 8 * cells + e] = table[e * ROLLER_STRIDE + R.scale]; frame[1 + 9 * cells + e] = sim.curl.bandAge[e]; } }
  if (arm === 'after') { for (let e = 0; e < cells; e += 1) frame[1 + 10 * cells + e] = table[e * ROLLER_STRIDE + R.length]; writeSync(REC, new Uint8Array(frame.buffer)); }
};
let k = 0, steps = 0; const waits = [...stamps].sort((a, b) => a - b);
while (s.time < (E.LONG === '0' ? waits[waits.length - 1] ?? 0 : TO)) {
  sim.step(1 / 60);
  if (++steps % 2 === 0) { if (E.LONG !== '0' && s.time >= FROM) count(); else if (s.time >= (E.LONG === '0' ? waits[0] : FROM) - 25) warm(); } // The band's memory runs as in the game.
  if (k < waits.length && s.time >= waits[k]) { for (const arm of ARMS) stamp(arm); k += 1; }
}
if (E.LONG !== '0') { for (const [, one] of counters) one.say();
  // Ways back over 5 m within 0.3 s, by column and second: today's, and each other arm's that today's has not (at the column or one beside it, within a second).
  const today = counters.find(([arm]) => arm === 'before')?.[1].far5 ?? [];
  for (const [arm, one] of counters) { const own = one.far5.filter((a) => !today.some((b) => Math.abs(a[1] - b[1]) < 1.5 && Math.abs(a[0] - b[0]) < 1)), places = (list: number[][]) => new Set(list.map((a) => `${a[1]}:${Math.floor(a[0])}`)).size; emit(JSON.stringify({ arm, name: 'over5', looks: one.far5.length, places: places(one.far5), notToday: own.length, notTodayPlaces: places(own), those: own.sort((a, b) => b[3] - b[4] - a[3] + a[4]).filter((a, i, all) => all.findIndex((b) => b[1] === a[1] && Math.abs(b[0] - a[0]) < 1) === i).slice(0, 20) })); }
  emit(JSON.stringify({ name: 'bareAll', aLook: Object.fromEntries(Object.entries(bare).map(([key, v]) => [key, Number((v / Math.round((TO - FROM) * 30)).toFixed(1))])) })); for (const line of bareLines) emit(line);
  for (const [arm, list] of Object.entries(price)) { const s1 = [...list].sort((a, b) => a - b), at = (q: number) => Number(s1[Math.floor(q * (s1.length - 1))].toFixed(4)); emit(JSON.stringify({ arm, name: 'price of drawing the table, ms', draws: list.length, tenth: at(0.1), median: at(0.5), nineTenths: at(0.9) })); } }
