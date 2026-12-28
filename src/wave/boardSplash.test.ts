import { describe, expect, it } from 'vitest';
import { SPLASH_SHEETS, createBoardSpraySheet, createHullSprayBuffers } from '../physics/boardSpray';
import { BoardSplash, SPLASH, SPLASH_DENSE, SPLASH_FAN, SPLASH_FILM, SPLASH_LIES, splashClosed, splashDense, SPLASH_AT, SPLASH_BIRTH_STRIDE, SPLASH_BORN, SPLASH_FOOT, SPLASH_KIND, SPLASH_STEPS, SPLASH_STRIDE, boardSplashConfig, snapSplashConfig, splashAmountSwitch, splashBirths, splashDrag, splashFeed, splashLanding } from './boardSplash';

const DT = 1 / 60;

/**
 * The hull's own sheets on flat water under one body weight (the design's turn table, section 1): speed m/s, tilt, kg/s, root m, the launch in
 * the middle, aft and fore, m/s, thickness m; and what the table says: the middle and the top height over the edge, m.
 */
const TURNS = [
  ['5 soft 30', 5, 26.6, 0.24, [-2.2, 2.23, 1.63], [-2.38, 2.43, 1.82], [-1.88, 1.87, 1.28], 0.0347, 0.09, 0.21],
  ['5 hard 30', 5, 49, 0.32, [-2.48, 2.71, 2.28], [-2.86, 3.19, 2.8], [-1.93, 2.01, 1.53], 0.0433, 0.12, 0.31],
  ['8 soft 30', 8, 74.8, 0.75, [-4.04, 3.89, 2.78], [-4.32, 4.2, 3.08], [-3.61, 3.43, 2.32], 0.019, 0.25, 0.58],
  ['8 hard 45', 8, 142.8, 0.5, [-2.92, 4.79, 2.39], [-3.59, 6.07, 3.33], [-2.26, 3.53, 1.46], 0.0561, 0.35, 0.95],
  ['12 soft 30', 12, 53.1, 0.57, [-5.09, 4.45, 2.51], [-5.33, 4.68, 2.69], [-4.79, 4.17, 2.28], 0.0149, 0.33, 0.78],
  ['12 hard 45', 12, 97.5, 0.49, [-3.57, 5.36, 2.09], [-4.21, 6.39, 2.7], [-2.74, 4, 1.29], 0.034, 0.43, 1.11],
] as const;

/** Rows of a board that runs at `speed` along +z, one a step, its tail `deep` m under the water, one side `tilt` m deeper than that and the other higher. */
function ride(speed: number, sheet: Partial<ReturnType<typeof createBoardSpraySheet>> | undefined, steps: number, deep = 0.1, surfer: 'loose' | 'lying' | 'up' = 'up', tilt = 0): Float32Array {
  const splash = new BoardSplash();
  const hull = createHullSprayBuffers(2, 2, 0.1);
  for (let n = 0; n < steps; n += 1) {
    const z = speed * n * DT;
    for (let i = 0; i < 2; i += 1) for (let j = 0; j < 2; j += 1) {
      const k = 2 * i + j;
      hull.width[k] = 0.2; hull.across[k] = j ? 0.1 : -0.1; hull.along[k] = 0.1 * i; hull.sea[k] = 1; hull.depth[k] = deep + (j ? tilt : -tilt);
      hull.point.set([hull.across[k], -deep, z + 0.1 * i], 3 * k);
      hull.hull.set([0, 0, speed], 3 * k);
    }
    const s = { ...createBoardSpraySheet(), ...sheet, z: (sheet?.z ?? 0) + z, boardZ: speed };
    splash.step(n * DT, hull, [s], sheet ? 1 : 0, surfer);
  }
  const out = new Float32Array(SPLASH_STEPS * SPLASH_STRIDE);
  expect(splash.pack(out)).toBe(Math.min(steps, SPLASH_STEPS));
  return out;
}
const sheetOf = ([, , flux, length, v, aft, fore, thickness]: (typeof TURNS)[number]) => ({
  x: -0.2, y: 0.04, z: -0.75, alongX: 0, alongZ: 1, length, flux, thickness, vx: v[0], vy: v[1], vz: v[2],
  aftVX: aft[0], aftVY: aft[1], aftVZ: aft[2], foreVX: fore[0], foreVY: fore[1], foreVZ: fore[2],
});

interface Piece { x: number; y: number; z: number; radius: number; v: number[]; kind: number; flies: number; lies: number; age: number; own: number }
function births(rows: Float32Array, n: number, amount?: Parameters<typeof splashBirths>[5]): Piece[] {
  const out = new Float32Array(SPLASH.most * SPLASH_BIRTH_STRIDE);
  const count = splashBirths(rows, n * SPLASH_STRIDE, DT, () => 0, out, amount);
  return Array.from({ length: count }, (_, k) => { const [x, y, z, radius, vx, vy, vz, kind, flies, lies, age, own] = out.subarray(k * SPLASH_BIRTH_STRIDE); return { x, y, z, radius, v: [vx, vy, vz], kind: Math.floor(kind + 1e-4), flies, lies, age, own }; });
}
/** How high it comes over the place it left. */
function height({ v, own }: Piece): number {
  const tau = splashDrag(own);
  let up = v[1], y = 0, top = 0;
  for (let n = 0; n < 240 && up > 0; n += 1) { up += (-up / tau - 9.81) * DT; y += up * DT; top = Math.max(top, y); }
  return top;
}
const quantile = (list: number[], q: number) => [...list].sort((a, b) => a - b)[Math.floor(q * (list.length - 1))];

describe('the splash of the board from single pieces', () => {
  it('is asked for on the Canyon only', () => {
    expect(boardSplashConfig('canyon', '?boardSplash=engine')).toEqual({ boardSplash: 'engine' });
    expect(boardSplashConfig('pool', '?boardSplash=engine')).toEqual({});
    expect(boardSplashConfig('canyon', '')).toEqual({});
    expect([splashAmountSwitch('?splashAmount=less'), splashAmountSwitch('?splashAmount=full'), splashAmountSwitch('')]).toEqual(['less', 'full', undefined]);
  });

  it('asks for what goes over a leading rail only beside the splash itself, and off by default', () => {
    expect(snapSplashConfig('canyon', '?boardSplash=engine&snapSplash=on')).toEqual({ snapSplash: 'on' }); expect(snapSplashConfig('canyon', '?boardSplash=engine&snapSplash=foam')).toEqual({ snapSplash: 'foam' }); expect(snapSplashConfig('canyon', '?boardSplash=engine&snapSplash=yes')).toEqual({}); expect(snapSplashConfig('canyon', '?snapSplash=foam')).toEqual({}); expect(snapSplashConfig('canyon', '?boardSplash=engine')).toEqual({}); expect(snapSplashConfig('canyon', '?snapSplash=on')).toEqual({}); expect(snapSplashConfig('pool', '?boardSplash=engine&snapSplash=on')).toEqual({});
  });
  it('stands closed on less water where it goes over a leading rail, thin as that sheet is, and keeps its pieces whole', () => {
    const s = { ...sheetOf(TURNS[5]), flux: 25, thickness: 0.004, vx: 3, vy: 6, vz: 3, aftVX: 3, aftVY: 6, aftVZ: 3, foreVX: 3, foreVY: 6, foreVZ: 3 }, dense = (fan: number) => splashDense(25, 6, 5, Math.hypot(3, 6, 3), fan), of = (fan: number) => births(ride(5, { ...s, fan }, 1), 0).filter((p) => p.kind === SPLASH_KIND.flies || p.kind === SPLASH_KIND.lands);
    expect(dense(0)).toBe(0); expect(dense(1)).toBeGreaterThan(0.2);
    const [film, rail] = [of(0), of(1)]; expect(rail.length).toBeGreaterThan(1.3 * film.length); expect(quantile(rail.map((p) => p.radius), 0.5)).toBeGreaterThan(1.3 * quantile(film.map((p) => p.radius), 0.5));
  });
  it('stands as closed as its own kilos say where a pressed bottom throws it off a steep wall, toward the beach and not up', () => {
    // The turn at the top of the ride `holds`, 0.02 s after its highest nose: 5.1 kg a second over 0.41 m, at 5.9 m/s, a seventh of it upward: 1.7 kg on a square metre hide 0.46 of it. The board's flat film along the water stays spray.
    const s = { ...sheetOf(TURNS[5]), flux: 5.1, length: 0.41, thickness: 0.027, vx: -3.2, vy: 0.9, vz: 4.9, aftVX: -3.2, aftVY: 0.9, aftVZ: 4.9, foreVX: -3.2, foreVY: 0.9, foreVZ: 4.9 };
    const closed = (x: Parameters<typeof ride>[1]) => { const flying = births(ride(20, x, 1), 0).filter((p) => p.kind === SPLASH_KIND.flies || p.kind === SPLASH_KIND.lands); return [...new Set(flying.map((p) => (Math.floor(p.own) % SPLASH_LIES) / SPLASH_DENSE))]; };
    expect(splashClosed(5.1, 0.41, 5.92)).toBeCloseTo(0.46, 1); expect(closed({ ...s, fan: 1 })).toEqual([3 / 7]); expect(closed({ ...s, fan: 0 })).toEqual([0]);
    expect(splashClosed(1.2, 0.41, 5.92)).toBeLessThan(0.15); expect(splashClosed(0, 0.41, 5.92)).toBe(0);
  });
  it('has slow water under the fan, born on the water along the whole root, that goes with the wave, and takes no piece from the fan', () => {
    const v = [3, 6, 3], flow = [0.5, 3, 4], base = { ...sheetOf(TURNS[5]), flux: 60, fan: 1, length: 0.6, thickness: 0.004, vx: 3, vy: 6, vz: 3, aftVX: 3, aftVY: 6, aftVZ: 3, foreVX: 3, foreVY: 6, foreVZ: 3 };
    const at = (foot: number) => { const rows = ride(5, { ...base, foot, waterX: flow[0], waterY: flow[1], waterZ: flow[2] }, 1), out = new Float32Array(SPLASH_BORN * SPLASH_BIRTH_STRIDE), count = splashBirths(rows, 0, DT, () => 0, out); return Array.from({ length: count }, (_, k) => [...out.subarray(k * SPLASH_BIRTH_STRIDE, (k + 1) * SPLASH_BIRTH_STRIDE)]); };
    const without = at(0), all = at(60), slow = all.filter((b) => b[11] >= SPLASH_FOOT), fan = all.filter((b) => b[11] < SPLASH_FOOT);
    expect(fan).toEqual(without); expect(slow.length).toBeGreaterThan(10); expect(slow.length).toBeLessThanOrEqual(SPLASH.foot.most);
    for (const b of slow) {
      expect(Math.abs(b[1] - b[5] * b[10])).toBeLessThan(1e-3);
      // Between the water's own speed and the slowest of the fan's.
      expect(b[5]).toBeGreaterThan(Math.min(flow[1], SPLASH.fan.speed[0] * v[1]) - 0.05); expect(b[5]).toBeLessThan(Math.max(flow[1], SPLASH.fan.speed[0] * v[1]) + 0.05);
      expect(splashDrag(b[11])).toBeGreaterThan(SPLASH.drag[1]* 0.8);
    }
  });
  it('opens what a turning board throws like a fan, its water of every speed at once, the air slow to stop it, and leaves every other sheet as it was', () => {
    const v = [3, 6, 0] as const, s = { ...sheetOf(TURNS[5]), flux: 60, thickness: 0.03, vx: v[0], vy: v[1], vz: v[2], aftVX: v[0], aftVY: v[1], aftVZ: v[2], foreVX: v[0], foreVY: v[1], foreVZ: v[2] };
    const of = (fan: number) => births(ride(5, { ...s, fan }, 1), 0).filter((p) => p.kind === SPLASH_KIND.flies || p.kind === SPLASH_KIND.lands), [sheet, fan] = [of(0), of(1)];
    expect(sheet.every((p) => p.own < SPLASH_FAN)).toBe(true); expect(fan.every((p) => p.own >= SPLASH_FAN)).toBe(true);
    // Level and square to its way it goes to both sides, by up to what the fan opens.
    const aside = (p: Piece) => Math.atan2(p.v[2], Math.hypot(p.v[0], p.v[1])), both = fan.map(aside);
    expect(Math.max(...both)).toBeGreaterThan(0.7 * SPLASH.fan.opens); expect(Math.min(...both)).toBeLessThan(-0.7 * SPLASH.fan.opens); expect(Math.abs(both.reduce((a, x) => a + x, 0) / both.length)).toBeLessThan(0.1);
    const pace = (p: Piece) => Math.hypot(...p.v) / Math.hypot(...v); expect(quantile(fan.map(pace), 0.02)).toBeGreaterThan(0.6 * SPLASH.fan.speed[0]); expect(quantile(fan.map(pace), 0.98)).toBeLessThan(1.5 * SPLASH.fan.speed[1]);
    // Told from the number a piece carries: the program that flies it reads the same.
    for (const p of fan) expect(splashDrag(p.own)).toBeCloseTo(SPLASH.fan.heavy * splashDrag(p.own - SPLASH_FAN), 4);
    // It hides by its kilos, not by how high it goes: a fuller sheet of it never has fewer pieces than one that is none.
    expect(fan.length).toBeGreaterThanOrEqual(sheet.length);
  });
  it('shows a thin film thrown up as a wall by its kilos where the row says so, and leaves a film along the water and a thick jet as they were', () => {
    const film = { ...sheetOf(TURNS[5]), flux: 12, thickness: 0.003, vx: 2, vy: 4, vz: 2, aftVX: 2, aftVY: 4, aftVZ: 2, foreVX: 2, foreVY: 4, foreVZ: 2 }, flat = { ...film, vx: 5, vy: 0.5, vz: 2, aftVX: 5, aftVY: 0.5, aftVZ: 2, foreVX: 5, foreVY: 0.5, foreVZ: 2 }, jet = { ...film, flux: 60, thickness: 0.03 };
    const area = (s: Parameters<typeof ride>[1], kilos: boolean) => { const rows = ride(5, s, 1); if (kilos) rows[SPLASH_AT.kilos] = 1; return births(rows, 0).filter((p) => p.kind < SPLASH_KIND.lies).reduce((q, p) => q + Math.PI * p.radius ** 2, 0); };
    // 12 kg a second hide 12 / 60 / 2.7 = 0.074 m2 a step, and a round piece counts for half its circle; as specks they were less than a tenth of that.
    expect(area(film, true)).toBeGreaterThan(0.11); expect(area(film, true)).toBeLessThan(0.2); expect(area(film, false)).toBeLessThan(0.015);
    expect(area(flat, true)).toBeCloseTo(area(flat, false), 6); expect(area(jet, true)).toBeCloseTo(area(jet, false), 6);
    // Its pieces say so (all of them open into drops), the others don't: what the game draws today keeps its numbers.
    const said = (x: Parameters<typeof ride>[1], kilos: boolean) => { const rows = ride(5, x, 1); if (kilos) rows[SPLASH_AT.kilos] = 1; return births(rows, 0).filter((p) => p.kind < SPLASH_KIND.lies).map((p) => p.own >= SPLASH_FILM); };
    expect(said(film, true).every(Boolean)).toBe(true); expect([...said(film, false), ...said(flat, true), ...said(jet, true)].some(Boolean)).toBe(false);
  });
  it('has room for a sheet over each rail beside the two that were there', () => {
    const splash = new BoardSplash(), hull = createHullSprayBuffers(2, 2, 0.1), out = new Float32Array(SPLASH_STEPS * SPLASH_STRIDE); hull.sea.fill(1); hull.depth.fill(0.1); hull.width.fill(0.2);
    splash.step(0, hull, Array.from({ length: SPLASH_SHEETS }, () => ({ ...createBoardSpraySheet(), flux: 5 })), SPLASH_SHEETS, 'up'); splash.pack(out);
    expect(out[SPLASH_AT.sheets]).toBe(SPLASH_SHEETS); expect(SPLASH_SHEETS).toBe(4);
  });
  it('comes as high as the turn table says, within a quarter', () => {
    for (const turn of TURNS) {
      const rows = ride(turn[1], sheetOf(turn), 30), flying = Array.from({ length: 30 }, (_, n) => births(rows, n)).flat().filter((p) => p.kind !== SPLASH_KIND.lies);
      const heights = flying.map(height), [slow, fast] = SPLASH.speed;
      // The table's middle is that of the water that rises; what leaves slower than a third of the law's speed stands at the wall's foot.
      const middle = quantile(heights, 1 - (0.5 * (fast - 0.35)) / (fast - slow));
      expect(middle / turn[8], `${turn[0]} middle`).toBeGreaterThan(0.75);
      expect(middle / turn[8], `${turn[0]} middle`).toBeLessThan(1.25);
      expect(quantile(heights, 0.97) / turn[9], `${turn[0]} top`).toBeGreaterThan(0.75);
      expect(quantile(heights, 0.97) / turn[9], `${turn[0]} top`).toBeLessThan(1.25);
    }
  });

  it('keeps the foot of the wall on the water: a part of every step rises less than 10 cm', () => {
    const rows = ride(8, sheetOf(TURNS[3]), 30);
    for (let n = 0; n < 30; n += 1) {
      const heights = births(rows, n).filter((p) => p.kind !== SPLASH_KIND.lies).map(height);
      expect(heights.filter((h) => h < 0.1).length / heights.length).toBeGreaterThan(0.03);
    }
  });

  it('never bears more than there is room for in a step, and Less is fewer and larger with the same height', () => {
    for (const turn of TURNS) {
      const rows = ride(turn[1], sheetOf(turn), 40);
      const all = (amount?: Parameters<typeof splashBirths>[5]) => Array.from({ length: 40 }, (_, n) => births(rows, n, amount));
      const full = all(), less = all(SPLASH.less);
      expect(Math.max(...full.map((step) => step.length))).toBeLessThanOrEqual(SPLASH.most);
      const flying = (steps: Piece[][]) => steps.flat().filter((p) => p.kind !== SPLASH_KIND.lies);
      expect(flying(less).length / flying(full).length).toBeLessThan(0.55);
      expect(quantile(flying(less).map((p) => p.radius), 0.5)).toBeGreaterThan(1.2 * quantile(flying(full).map((p) => p.radius), 0.5));
      expect(quantile(flying(less).map(height), 0.97) / quantile(flying(full).map(height), 0.97)).toBeCloseTo(1, 0);
    }
  });

  it('knows a closed wall from the spray of a ridden turn, and changes nothing else of a piece with it', () => {
    // A soft turn at 12 m/s has 4 kg on a square metre, the hard one at 8 m/s 13, the turn of clip 56 up to 100.
    const dense = ([, speed, flux, , v]: (typeof TURNS)[number]) => splashDense(flux, v[1], speed, Math.hypot(...v));
    expect(dense(TURNS[4])).toBe(0);
    expect(dense(TURNS[3])).toBeGreaterThan(0.7);
    expect(splashDense(512, 3.2, 8.6, 6)).toBe(1);
    // As the board comes out of that turn it throws as much, but flat over the water: no wall, or its pieces are single white balls ahead of the nose.
    expect(splashDense(445, 1.8, 8.6, 8.3)).toBeLessThan(0.05);
    // Every throw of the table goes up steeply enough to be one.
    for (const [, , , , v] of TURNS) expect(v[1] / Math.hypot(...v)).toBeGreaterThan(SPLASH.flat[1]);
    const own = 0.7312;
    // The largest whole part there is, in the 32 bits it travels in.
    const largest = Math.fround(SPLASH_DENSE + SPLASH_LIES * SPLASH_DENSE + SPLASH_FILM + own);
    for (const times of [7, 23, 29, 31, 37, 47, 53, 57, 131]) expect(Math.abs(((largest * times) % 1) - ((own * times) % 1))).toBeLessThan(0.001);
  });

  it('lets the foam that lies thin out where little comes down: thinner pieces that stay shorter, not a few whole ones far apart', () => {
    const hard = sheetOf(TURNS[3]), landed = (flux: number) => { const rows = ride(8, { ...hard, flux }, 120); return Array.from({ length: 120 }, (_, n) => births(rows, n)).flat().filter((p) => p.kind === SPLASH_KIND.lands); };
    const full = (list: Piece[]) => list.reduce((sum, p) => sum + Math.floor(p.own / SPLASH_LIES) / SPLASH_DENSE, 0) / list.length, stays = (list: Piece[]) => quantile(list.map((p) => p.lies), 0.5);
    const cover = (flux: number) => splashLanding(flux, [hard.vx, hard.vy, hard.vz], 0, 8).cover;
    // The flux at which a fifth of the water is covered.
    let little = hard.flux; while (cover(little) > 0.2) little *= 0.97;
    const thin = landed(little), thick = landed(hard.flux);
    expect(thin.length).toBeGreaterThan(20);
    expect(full(thin)).toBeLessThan(0.45);
    expect(full(thick)).toBeGreaterThan(1.5 * full(thin));
    expect(stays(thin) / stays(thick)).toBeLessThan(0.75);
    // And toward both sides of the trail: the slowest and the fastest tenth come down nearest and farthest (the ropes mix them a little with the rest).
    const far = [...thick].sort((a, b) => Math.hypot(...a.v) - Math.hypot(...b.v)), tenth = Math.floor(far.length / 10), middle = full(far.slice(3 * tenth, 7 * tenth));
    for (const side of [far.slice(0, tenth), far.slice(-tenth)]) expect(full(side)).toBeLessThan(0.75 * middle);
  });

  it('is of a surfer on their feet: nothing is born under a lying one, however fast the board, or a lost one', () => {
    const born = (speed: number, surfer: 'loose' | 'lying' | 'up') => { const rows = ride(speed, sheetOf(TURNS[3]), 40, 0.1, surfer); return Array.from({ length: 40 }, (_, n) => births(rows, n).length).reduce((sum, n) => sum + n, 0); };
    for (const speed of [1.5, 8]) expect([born(speed, 'loose'), born(speed, 'lying')]).toEqual([0, 0]);
    expect(born(8, 'up')).toBeGreaterThan(100);
  });

  it('gives the same pieces for the same step, whoever asks and when', () => {
    const rows = ride(8, sheetOf(TURNS[3]), 60);
    expect(births(rows, 5)).toEqual(births(rows, 5));
    const later = rows.slice(5 * SPLASH_STRIDE);
    expect(births(later, 0)).toEqual(births(rows, 5));
  });

  it('feeds the groove with what it throws in a tilted turn, the more the more kilos lie on a metre of way, and never straight on or from a loose, lying or slow board', () => {
    const hard = sheetOf(TURNS[3]), feed = (...run: Parameters<typeof ride>) => splashFeed(ride(...run), 3 * SPLASH_STRIDE);
    expect(feed(8, hard, 5, 0.15, 'up', 0.06)).toBeGreaterThan(0.9);
    const little = feed(8, { ...hard, flux: 20 }, 5, 0.15, 'up', 0.06);
    expect(little).toBeGreaterThan(0.2);
    expect(little).toBeLessThan(0.7);
    expect(feed(8, hard, 5, 0.15)).toBe(0);
    expect(feed(8, undefined, 5, 0.15, 'up', 0.06)).toBe(0);
    expect(feed(8, hard, 5, 0.15, 'loose', 0.06)).toBe(0);
    expect(feed(8, hard, 5, 0.15, 'lying', 0.06)).toBe(0);
    expect(feed(2, hard, 5, 0.15, 'up', 0.06)).toBe(0);
    expect(births(ride(8, hard, 5, 0.1, 'loose'), 3)).toEqual([]);
  });

  it('makes nothing but small drops of the film a flat board throws, and lays none of them on the water one by one', () => {
    // Straight at 10.6 m/s down a Big wave, 2026-12-25: 1.4 kg/s to each side, 1 mm thick, 5 m/s upward.
    const flat = { ...sheetOf(TURNS[3]), length: 0.15, flux: 1.4, thickness: 0.001, vx: -2.6, vy: 5.1, vz: 1.4, aftVX: 0, aftVY: 0, aftVZ: 0, foreVX: 0, foreVY: 0, foreVZ: 0 };
    const pieces = (sheet: Parameters<typeof ride>[1], speed: number) => { const rows = ride(speed, sheet, 40); return Array.from({ length: 40 }, (_, n) => births(rows, n)).flat(); };
    const thin = pieces(flat, 10.6), turn = pieces(sheetOf(TURNS[3]), 8);
    expect(thin.length).toBeGreaterThan(20);
    expect(thin.some((p) => p.kind === SPLASH_KIND.lands)).toBe(false);
    expect(Math.max(...thin.map((p) => p.radius))).toBeLessThan(0.3 * quantile(turn.map((p) => p.radius), 0.5));
  });

  it('covers the water where enough of a hard turn comes down, whatever the speed', () => {
    for (const turn of TURNS.filter(([name]) => name.includes('hard'))) {
      const { cover, rate } = splashLanding(turn[2], turn[4], 0, turn[1]);
      const rows = ride(turn[1], sheetOf(turn), 40), lying = Array.from({ length: 40 }, (_, n) => births(rows, n)).flat().filter((p) => p.kind === SPLASH_KIND.lands).length;
      expect(cover, turn[0]).toBeGreaterThan(0.3);
      expect((lying * 60) / 40 / (rate * cover), turn[0]).toBeGreaterThan(0.6);
      expect((lying * 60) / 40 / (rate * cover), turn[0]).toBeLessThan(1.5);
    }
    expect(splashLanding(1.4, [-2.6, 5.1, 1.4], 0, 10.6).cover).toBe(0);
  });

  it('lays only part of what lands on the water', () => {
    const rows = ride(8, sheetOf(TURNS[3]), 40), flying = Array.from({ length: 40 }, (_, n) => births(rows, n)).flat().filter((p) => p.kind !== SPLASH_KIND.lies);
    const share = flying.filter((p) => p.kind === SPLASH_KIND.lands).length / flying.length;
    expect(share).toBeGreaterThan(0.01);
    expect(share).toBeLessThan(0.25);
    expect(rows[SPLASH_AT.width]).toBeCloseTo(0.4);
  });
});
