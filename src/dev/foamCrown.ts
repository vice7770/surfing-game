/**
 * Dev only: how the foam's top stands along a breaking wave (`foamFilm.ts`, `crown`), read from the pieces themselves. The owner's
 * clip 53 shows a closed wall there, 0.1 to 0.25 m over the crest beside it, with lobes of 0.2 to 0.3 m and hardly a gap.
 */
import { FOAM_FRONT_FIELD as R, FOAM_FRONT_STRIDE } from '../wave/foamEngine/foamBirths';

/** One stretch of crest: where it is, how high the water's crest is there, and how far the foam's top stands over it, m. */
export interface CrownColumn { x: number; z: number; way: number; crest: number; over: number; foam: number }

const at = (sorted: number[], q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] ?? Number.NaN;
const sorted = (list: number[]) => [...list].sort((a, b) => a - b);

/**
 * `place`, `move`: the ring read back. `front`: the fronts' rows. `height`: the drawn water. From `from` to `to`, m along the beach,
 * the front that lies nearest to `z`. The top of a stretch is where a hundredth of its foam lies above; drops and mist are no foam.
 */
export function crownColumns(place: Float32Array, move: Float32Array, front: Float32Array, fronts: number, height: (x: number, z: number) => number, from: number, to: number, z: number, step = 0.25): CrownColumn[] {
  const count = Math.round((to - from) / step);
  const rows = Array.from({ length: count }, (_, n) => {
    const x = from + (n + 0.5) * step;
    let best = -1;
    let far = 5;
    for (let k = 0; k < fronts; k += 1) {
      const o = k * FOAM_FRONT_STRIDE;
      if (front[o + R.since] < 0 || front[o + R.foam] < 0.03 || Math.abs(front[o + R.x] - x) > 0.5 * front[o + R.width] + 0.05) continue;
      const off = Math.abs(front[o + R.z] - z);
      if (off < far) { far = off; best = o; }
    }
    return best;
  });
  const pieces: [number, number][][] = rows.map(() => []);
  for (let n = 0; n < place.length; n += 4) {
    if (place[n + 3] < 0 || move[n + 3] >= 3) continue;
    const column = Math.floor((place[n] - from) / step);
    const o = rows[column] ?? -1;
    if (o < 0) continue;
    const ahead = (place[n + 2] - front[o + R.z]) * Math.sign(front[o + R.normalZ]);
    if (ahead < -0.3 * front[o + R.length] || ahead > 1.3 * front[o + R.length]) continue;
    const radius = 0.5 * (move[n + 3] % 1);
    pieces[column].push([place[n + 1] + radius, radius ** 3]);
  }
  const crests = rows.map((o, n) => {
    if (o < 0) return Number.NaN;
    let top = -Infinity;
    for (let off = -1.5; off <= 1; off += 0.1) { const y = height(from + (n + 0.5) * step, front[o + R.z] + off); if (y > top) top = y; }
    return top;
  });
  return rows.flatMap((o, n) => {
    if (o < 0) return [];
    // The crest beside it: over two metres, so that a wrinkle of the water isn't taken for one of the foam.
    const beside = crests.slice(Math.max(0, n - 4), n + 5).filter((y) => y === y);
    const crest = beside.reduce((a, b) => a + b, 0) / beside.length;
    const list = pieces[n].sort((a, b) => b[0] - a[0]);
    const foam = list.reduce((sum, [, own]) => sum + own, 0);
    let above = 0;
    const top = list.find(([, own]) => (above += own) >= 0.01 * foam)?.[0] ?? crest - front[o + R.height];
    return [{ x: from + (n + 0.5) * step, z: front[o + R.z], way: Math.sign(front[o + R.normalZ]), crest, over: top - crest, foam: (4.18879 / 1.25) * foam / step }];
  });
}

/** Its numbers, cm: lowest tenth, middle, highest tenth and highest over the crest; how much it changes over a metre; how far it stands over what lies within a metre of it; gaps: the share of the crest where no foam reaches over the water. */
export function crownNumbers(columns: readonly CrownColumn[], step = 0.25): Record<string, string | number> {
  const cm = (v: number) => Math.round(100 * v);
  const over = sorted(columns.map((c) => c.over));
  const metre = Math.round(1 / step);
  const changes: number[] = [];
  const stands: number[] = [];
  columns.forEach((c, n) => {
    const next = columns[n + metre];
    if (next && Math.abs(next.x - c.x - 1) < 0.01) changes.push(Math.abs(next.over - c.over));
    const beside = columns.filter((o) => o !== c && Math.abs(o.x - c.x) < 1.01);
    if (beside.length >= metre) stands.push(c.over - beside.reduce((sum, o) => sum + o.over, 0) / beside.length);
  });
  const change = sorted(changes);
  const stand = sorted(stands);
  return {
    metres: +(columns.length * step).toFixed(1),
    'over the crest: 10 %, middle, 90 %, most': [0.1, 0.5, 0.9, 1].map((q) => cm(at(over, q))).join(' / '),
    'changes in a metre: middle, 90 %, most': [0.5, 0.9, 1].map((q) => cm(at(change, q))).join(' / '),
    'stands over its neighbours: 90 %, most': [0.9, 1].map((q) => cm(at(stand, q))).join(' / '),
    'gaps, %': Math.round((100 * columns.filter((c) => c.over < 0.02).length) / Math.max(1, columns.length)),
    'foam, m3 a metre': +(columns.reduce((sum, c) => sum + c.foam, 0) / Math.max(1, columns.length)).toFixed(2),
  };
}

/**
 * The same foam cut across: every quarter metre from behind the crest down the front, over all the stretches at once. `sea`: the water
 * there against the crest; `deep`: loose foam, m3 over a square metre; `top`: how far the foam reaches over that water, in the middle
 * and in the highest tenth of the stretches. And of what stands over the crest by more than a quarter metre: how old, how fast up, how much.
 */
export function crownCut(place: Float32Array, move: Float32Array, columns: readonly CrownColumn[], height: (x: number, z: number) => number, step = 0.25): Record<string, unknown> {
  const from = -1;
  const bins = 20;
  const own = columns.map((c) => ({ c, at: { z: c.z, way: c.way }, foam: new Array<number>(bins).fill(0), top: new Array<number>(bins).fill(Number.NaN) }));
  const x0 = (columns[0]?.x ?? 0) - 0.5 * step;
  const byColumn = new Map(own.map((o) => [Math.round((o.c.x - x0) / step - 0.5), o]));
  const high: { age: number; up: number; foam: number }[] = [];
  let all = 0;
  for (let n = 0; n < place.length; n += 4) {
    if (place[n + 3] < 0 || move[n + 3] >= 3) continue;
    const o = byColumn.get(Math.floor((place[n] - x0) / step));
    if (!o) continue;
    const bin = Math.floor(((place[n + 2] - o.at.z) * o.at.way - from) / step);
    if (bin < 0 || bin >= bins) continue;
    const radius = 0.5 * (move[n + 3] % 1);
    const foam = (4.18879 / 1.25) * radius ** 3;
    all += foam;
    o.foam[bin] += foam;
    if (!(place[n + 1] + radius <= o.top[bin])) o.top[bin] = place[n + 1] + radius;
    if (place[n + 1] > o.c.crest + 0.25) high.push({ age: place[n + 3], up: move[n + 1], foam });
  }
  const middle = (list: number[], q = 0.5) => at(sorted(list.filter((v) => v === v)), q);
  const cm = (v: number) => (v === v ? Math.round(100 * v) : 0);
  const rows = Array.from({ length: bins }, (_, bin) => {
    const away = from + (bin + 0.5) * step;
    const seas = own.map((o) => height(o.c.x, o.at.z + away * o.at.way));
    const tops = own.map((o, n) => o.top[bin] - seas[n]);
    return [away, cm(middle(seas.map((y, n) => y - own[n].c.crest))), cm(own.reduce((sum, o) => sum + o.foam[bin], 0) / own.length / step / step), cm(middle(tops)), cm(middle(tops, 0.9))];
  });
  const up = high.filter((p) => p.up > 0.3);
  const sum = (list: { foam: number }[]) => list.reduce((total, p) => total + p.foam, 0);
  return { 'ahead m, sea, deep, top 50 %, top 90 % (cm)': rows.map((r) => r.join(' ')).join(' | '), 'over the crest by 25 cm': { 'of the foam, %': cm(sum(high) / Math.max(1e-9, all)), 'going up, %': cm(sum(up) / Math.max(1e-9, sum(high))), 'age s': +middle(high.map((p) => p.age)).toFixed(2), 'up m/s 10/50/90': [0.1, 0.5, 0.9].map((q) => +middle(high.map((p) => p.up), q).toFixed(2)).join(' / ') } };
}

/**
 * How many of the mass's pieces lie wholly under the water within `far` m of a place, and how many the drawing shows of them: a piece is
 * drawn `drawn` times its counted size. `skin`: those the surface cuts through.
 */
export function crownUnder(place: Float32Array, move: Float32Array, height: (x: number, z: number) => number, at: { x: number; z: number }, far: number, drawn = 2.4): Record<string, number> {
  let all = 0, counted = 0, seen = 0, skin = 0;
  for (let n = 0; n < place.length; n += 4) {
    if (place[n + 3] < 0 || move[n + 3] >= 3 || Math.hypot(place[n] - at.x, place[n + 2] - at.z) > far) continue;
    const radius = 0.5 * (move[n + 3] % 1);
    const over = place[n + 1] - height(place[n], place[n + 2]);
    all += 1;
    if (over < -radius) counted += 1;
    if (over < -drawn * radius) seen += 1;
    else if (over < drawn * radius) skin += 1;
  }
  const share = (v: number) => +((100 * v) / Math.max(1, all)).toFixed(1);
  return { pieces: all, 'wholly under, %': share(counted), 'and as drawn, %': share(seen), 'cut by the surface as drawn, %': share(skin) };
}
