// Frame-gap round (2026-12-12): replay the game's 60 fps cap (src/game/frameLimit.ts: frameDue and advanceFrameClock,
// copied below) on the raw rAF callbacks frame-gaps.mjs saved, one sample at a time.
// For each sample it finds every value of the cap's clock that reproduces exactly which callbacks drew, and from it the
// threshold's place between the display's frames (the "phase": how long after the threshold the drawing callback's
// timestamp came, ms; near 0 or near one display frame is the edge where timestamp jitter flips the cap's decision).
// It also fits the display's frame period and each timestamp's jitter about that grid, and runs the same timestamps
// through candidate caps, so a fix can be judged on the same callbacks.
//   node docs/research/frame-gaps-2026-12-12/replay.mjs <run.raw.jsonl> [--out=<summary.json>] [--from=0] [--to=999]
//     [--grid: the samples are one page's; place every sample on the grid of the best-pinned one]
import { readFileSync, writeFileSync } from 'node:fs';

const argv = process.argv.slice(2);
const args = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), 'true'] : [a.slice(2, i), a.slice(i + 1)]; }));
const RAW = argv.find((a) => !a.startsWith('--'));
const I = 1000 / 60;

// src/game/frameLimit.ts at 6f761ac1, verbatim in JS.
export function frameDue(now, lastFrame, interval) {
  return interval <= 0 || now - lastFrame >= interval - 1;
}
export function advanceFrameClock(now, lastFrame, interval) {
  if (interval <= 0 || lastFrame === 0) return now;
  const periods = Math.max(1, Math.floor((now - lastFrame + 1) / interval));
  return lastFrame + periods * interval;
}

const q = (v, p) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : null; };
const r3 = (v) => (v === null || v === undefined ? null : +v.toFixed(3));

/** One sample's callbacks, one per display frame (callbacks sharing a timestamp merged), and whether each drew. */
export function frames(raw) {
  const t = [];
  const drew = [];
  for (let i = 0; i < raw.t.length; i += 1) {
    if (t.length && raw.t[i] === t.at(-1)) { drew[drew.length - 1] ||= raw.draws[i] > 0; continue; }
    t.push(raw.t[i]);
    drew.push(raw.draws[i] > 0);
  }
  return { t, drew };
}

/** Replay a cap from clock `L` (the value before callback `from`) over t[from..]; mismatches against `drew`. */
function replay(t, drew, from, L) {
  let bad = 0;
  for (let i = from; i < t.length; i += 1) {
    const due = frameDue(t[i], L, I);
    if (due !== drew[i]) bad += 1;
    if (due) L = advanceFrameClock(t[i], L, I);
  }
  return bad;
}

/** Every threshold x = L + I - 1 for the first drawn callback that reproduces the sample (scanned at `step` ms). */
export function fitClock(t, drew, step = 0.001) {
  const i1 = drew.findIndex((d, i) => d && i > 0);
  if (i1 < 0) return null;
  let lo = null, hi = null, best = Infinity;
  for (let x = t[i1 - 1] + step; x <= t[i1] + 1e-9; x += step) {
    const bad = replay(t, drew, i1, x - (I - 1));
    best = Math.min(best, bad);
    if (bad === 0) { lo ??= x; hi = x; }
  }
  if (lo === null) return { i1, exact: false, bestMismatch: best };
  // The phase of each drawn callback past its threshold, with the band's middle as the clock.
  let L = (lo + hi) / 2 - (I - 1);
  const phase = [];
  for (let i = i1; i < t.length; i += 1) {
    if (!frameDue(t[i], L, I)) continue;
    phase.push(t[i] - (L + I - 1));
    L = advanceFrameClock(t[i], L, I);
  }
  return { i1, exact: true, band: [r3(lo - t[i1]), r3(hi - t[i1])], bandWidth: r3(hi - lo), phaseMin: r3(Math.min(...phase)), phaseP05: r3(q(phase, 0.05)), phaseP50: r3(q(phase, 0.5)), phaseP95: r3(q(phase, 0.95)), phaseMax: r3(Math.max(...phase)) };
}

/** The display's frame period over the sample (least squares on frame index) and each timestamp's jitter about it. */
export function grid(t) {
  const d = t.slice(1).map((x, i) => x - t[i]);
  const v = q(d, 0.5);
  const k = [0];
  for (const g of d) k.push(k.at(-1) + Math.max(1, Math.round(g / v)));
  const n = t.length, mk = k.reduce((a, b) => a + b, 0) / n, mt = t.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0;
  for (let i = 0; i < n; i += 1) { sxy += (k[i] - mk) * (t[i] - mt); sxx += (k[i] - mk) ** 2; }
  const T = sxy / sxx;
  const res = t.map((x, i) => x - (mt + (k[i] - mk) * T));
  return { T, k, res, missed: k.at(-1) + 1 - n };
}

/** Drawn-gap histogram in display frames, p95 and count over 25 ms, for a list of drawn timestamps. */
export function gapStats(drawn, vsync) {
  const gaps = drawn.slice(1).map((x, i) => x - drawn[i]);
  const hist = { 1: 0, 2: 0, 3: 0, '4+': 0 };
  for (const g of gaps) { const k = Math.round(g / vsync); hist[k >= 4 ? '4+' : Math.max(1, k)] += 1; }
  return { n: drawn.length, hist, p95: r3(q(gaps, 0.95)), over25: gaps.filter((g) => g > 25).length };
}

/** Run a cap over timestamps from a starting clock; the drawn timestamps. */
export function simulate(t, cap, L0) {
  const s = cap.init(L0);
  const out = [];
  for (const now of t) if (cap.step(s, now)) out.push(now);
  return out;
}

/** Today's cap, as a state machine. */
export const todayCap = {
  name: 'today (1 ms slack, rigid clock)',
  init: (L0) => ({ L: L0 }),
  step: (s, now) => { if (!frameDue(now, s.L, I)) return false; s.L = advanceFrameClock(now, s.L, I); return true; },
};

/**
 * The cap's clock is one rigid grid for a page's life (each drawn frame moves it on by whole intervals), so a threshold
 * pinned in one sample (`ref`: the absolute threshold of its first drawn frame) fixes it in every other sample of the
 * same page, even clean ones, where no timestamp comes near it. Returns the sample's phases on that grid (each drawing
 * callback's timestamp less its threshold, ms) and whether replaying from it reproduces the sample exactly.
 */
export function phaseOnGrid(t, drew, ref) {
  const i1 = drew.findIndex((d, i) => d && i > 0);
  if (i1 < 0) return null;
  const k = Math.floor((t[i1] - ref) / I + 1e-9);
  const theta = ref + k * I;
  if (!(theta > t[i1 - 1])) return { exact: false, reason: 'no grid threshold before the first drawn callback' };
  let L = theta - (I - 1);
  const start = L;
  const phase = [];
  let bad = 0;
  for (let i = i1; i < t.length; i += 1) {
    const due = frameDue(t[i], L, I);
    if (due !== drew[i]) bad += 1;
    if (due) { phase.push(t[i] - (L + I - 1)); L = advanceFrameClock(t[i], L, I); }
  }
  void start;
  return { exact: bad === 0, mismatches: bad, phaseP05: r3(q(phase, 0.05)), phaseP50: r3(q(phase, 0.5)), phaseP95: r3(q(phase, 0.95)) };
}

/** `?frameCap=lock`'s cap (src/game/frameLimit.ts LockedFrameCap on claude/frame-gaps), in JS. */
export const lockedCap = {
  name: 'locked (counts display frames, half-frame slack)',
  init: () => ({ clock: 0, last: 0, intervals: [] }),
  step: (s, now, interval = I) => {
    const since = now - s.last;
    if (s.last > 0 && since > 0 && since < 50) { s.intervals.push(since); if (s.intervals.length > 61) s.intervals.shift(); }
    s.last = now;
    let frame = 0;
    if (s.intervals.length >= 8) {
      const median = [...s.intervals].sort((a, b) => a - b)[s.intervals.length >> 1];
      let sum = 0, count = 0;
      for (const d of s.intervals) if (Math.abs(d - median) < 0.35 * median) { sum += d; count += 1; }
      frame = sum / count;
    }
    const frames = frame > 0 ? interval / frame : 0;
    const whole = Math.round(frames);
    if (interval > 0 && whole >= 1 && Math.abs(frames - whole) <= 0.08) {
      if (s.clock !== 0 && now - s.clock < (whole - 0.5) * frame) return false;
      s.clock = now;
      return true;
    }
    if (!frameDue(now, s.clock, interval)) return false;
    s.clock = advanceFrameClock(now, s.clock, interval);
    return true;
  },
};

if (RAW && import.meta.url === `file://${process.argv[1]}`) {
  const from = Number(args.from ?? 0), to = Number(args.to ?? 1e9);
  const lines = readFileSync(RAW, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((r) => r.i >= from && r.i <= to);
  const rows = [];
  // --grid: one page's samples; the best-pinned threshold anchors the grid for all of them (see phaseOnGrid).
  let ref = null;
  if (args.grid) {
    // Every sample's band of exact thresholds, moved by whole intervals onto the best one's, and intersected.
    const bands = [];
    for (const raw of lines) {
      const { t, drew } = frames(raw);
      const fit = fitClock(t, drew);
      if (fit?.exact) bands.push([t[fit.i1] + fit.band[0], t[fit.i1] + fit.band[1]]);
    }
    bands.sort((a, b) => (a[1] - a[0]) - (b[1] - b[0]));
    let [lo, hi] = bands[0] ?? [NaN, NaN];
    for (const [a, b] of bands.slice(1)) {
      const k = Math.round((lo - a) / I) * I;
      lo = Math.max(lo, a + k);
      hi = Math.min(hi, b + k);
    }
    ref = (lo + hi) / 2;
    console.log(`grid anchor: a threshold at ${ref.toFixed(4)} ms (the ${bands.length} samples' bands intersect over ${(hi - lo).toFixed(4)} ms)`);
  }
  for (const raw of lines) {
    const { t, drew } = frames(raw);
    const g = grid(t);
    const fit = fitClock(t, drew);
    const drawn = t.filter((_, i) => drew[i]);
    const stats = gapStats(drawn, g.T);
    const absRes = g.res.map(Math.abs);
    // The same timestamps through the locked cap (from a cold start; its first 10 frames left out of the gaps).
    const lockedDrawn = simulate(t, lockedCap);
    const locked = gapStats(lockedDrawn.slice(10), g.T);
    // Where the jitter sits: each timestamp's offset from the sample's grid, against the bulk of on-time ones.
    const center = q(g.res, 0.5);
    const early = g.res.map((r) => r - center);
    const row = { i: raw.i, wallStart: raw.wallStart, frames: t.length, duplicates: raw.t.length - t.length, missedVsyncs: g.missed, periodMs: +g.T.toFixed(5), jitterP50: r3(q(absRes, 0.5)), jitterP99: r3(q(absRes, 0.99)), jitterMax: r3(Math.max(...absRes)), earlyOver03: early.filter((e) => e < -0.3).length, earliest: r3(Math.min(...early)), latest: r3(Math.max(...early)), ...stats, fit, locked };
    // Survey lines carry the game loop's first callbacks: the first one sets the cap's clock (lastRender 0 -> now).
    if (raw.first?.length && fit?.exact) {
      const t0 = raw.first[0][0];
      const theta = t[fit.i1] + (fit.band[0] + fit.band[1]) / 2;
      const offGrid = ((theta - (t0 + I - 1)) % I + I) % I;
      // The first callback against this sample's display grid (extrapolated back), less the on-time bulk.
      const k = Math.round((t0 - t[0]) / g.T);
      const first = t0 - (t[0] - g.res[0] + k * g.T) - center;
      Object.assign(row, { load: raw.load, firstClock: t0, firstOffset: r3(first), anchorCheck: r3(Math.min(offGrid, I - offGrid)), secondsSinceFirst: r3((t[0] - t0) / 1000) });
    }
    if (ref !== null) row.grid = phaseOnGrid(t, drew, ref);
    rows.push(row);
    if (row.firstOffset !== undefined) console.log(`load ${raw.load}: first callback ${row.firstOffset} ms from the on-time bulk; the clock's grid ${row.anchorCheck} ms off the first callback's; ${row.secondsSinceFirst} s later`);
    console.log(`#${raw.i} ${new Date(raw.wallStart).toISOString().slice(11, 19)} gaps ${JSON.stringify(stats.hist)} p95 ${stats.p95} >25 ${stats.over25} | period ${row.periodMs} missed ${g.missed} early>0.3 ${row.earlyOver03} earliest ${row.earliest} latest ${row.latest} | fit ${fit?.exact ? `band ${fit.bandWidth} phase min/p50/max ${fit.phaseMin}/${fit.phaseP50}/${fit.phaseMax}` : `NO EXACT FIT (best ${fit?.bestMismatch})`} | locked ${JSON.stringify(locked.hist)} p95 ${locked.p95}${row.grid ? ` | grid ${row.grid.exact ? 'exact' : `MISMATCH ${row.grid.mismatches ?? row.grid.reason}`} phase p05/p50/p95 ${row.grid.phaseP05}/${row.grid.phaseP50}/${row.grid.phaseP95}` : ''}`);
  }
  if (args.out) writeFileSync(args.out, JSON.stringify(rows, null, 1));
}
