import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createBoardSpraySheet } from '../src/physics/boardSpray';
import { SplashFlight } from './splash-flight';
import { kindTables, readWater } from './timing-kinds';
import { noseTold } from './timing-clips';
import { G } from './timing-moments';
import { BODY, KINDS, LINES_AT, MEASURES, clipWay, dropSpeed, speeds, examplesOf, gained, kindOf, likelyReal, linesOf, said, thaw, thinned, tied, upward, waterMeasures, type AnyClip, type WaterFile, type WaterRead } from './timing-water';
import { thrownIn } from './timing-water-ours';

const FOLDER = 'docs/research/timing', scale = [{ t: 0, pixels_a_metre: 400 }];
/** A turn at the top five times slowed: highest nose at clip second 10, water from 10 to 12.5. */
const water = (more: Partial<WaterRead> = {}): WaterRead => ({ move: 'turn at the top', near: 10, moments: { A0: { t: 10 }, A1: { t: 10.2 }, A2: { t: 12, height: '2.0+' }, A3: { t: 12.5 }, A4: { t: 13 }, A5: null }, sheet: [{ t: 10, height: 0, length: 0.5, closed: 1 }, { t: 11, height: 1, length: 1.5, closed: 0.5 }, { t: 12, height: '2.0+', length: 2.5, closed: 0.5 }], scale, ...more });
const body = (more: Partial<AnyClip> = {}): AnyClip => ({ clip: 99, reader: 'A', grid: 24, checked: { by: 'x', moments: [] }, speed: { claim: 'slowed', settled: { factor: 0.2, why: 'x' } }, moves: [{ move: 'bottom-top', moments: { C0: { t: 7.5 }, T1: { t: 10, angle: 80 }, T3: { t: 11 } } }], ...more });
const alone = (reader: string, read: WaterRead): WaterFile => ({ clip: 99, reader, factor: 0.2, moves: [read] });

describe('what a reader wrote', () => {
  it('takes numbers as they are written', () => { expect(said('1.7+')).toEqual({ v: 1.7, more: true }); expect(said('60 to 120')).toEqual({ v: 90, more: false }); expect(said(0.5)).toEqual({ v: 0.5, more: false }); expect(said(null)).toBeNull(); });
  it('knows the kinds of moves by their words', () => {
    for (const [words, kind] of [['bottom-top', 'top'], ['turn at the top (second)', 'top'], ['low turn', 'low'], ['turn back to the white water', 'cutback'], ['pump', 'pump'], ['tube', 'tube'], ['stand-up', 'stand-up'], ['air', 'air'], ['fall', 'fall'], ['the hand in the wave', null], ['other', null]] as const) expect(kindOf(words), words).toBe(kind);
  });
  it('counts a clip as real time only where its reader says so', () => {
    expect(likelyReal({ claim: 'unknown', why: 'no drop followed; nothing looks slowed (playback 1)' })).toBe(true);
    expect(likelyReal({ claim: 'likely real', why: 'no drop followed' })).toBe(true); expect(likelyReal({ claim: 'real time', why: 'NOT proven on the picture' })).toBe(true); expect(likelyReal({ claim: 'real time', why: 'drops fall as gravity says; 9.2 to 18.7 not proved' })).toBe(false);
    expect(likelyReal({ claim: 'unknown', why: 'held frames, moving parts look slowed; no drops' })).toBe(false); expect(likelyReal({ claim: 'slowed', why: 'looks like real time before' })).toBe(false);
  });
  it('takes held pictures out of the time', () => {
    const t = thaw(body({ cuts: [[8, 9, 'frozen'], [10.5, 12.5, 'frozen under words']] }));
    expect(t.moves[0].moments.C0!.t).toBe(7.5); expect(t.moves[0].moments.T1!.t).toBe(9); expect(t.moves[0].moments.T3!.t).toBeCloseTo(9.5, 9); expect(t.cuts).toEqual([]);
  });
  it('reads a drop\'s speed against a far still thing, and none against the wave\'s own water', () => {
    const track = [10, 10.1, 10.2, 10.3].map((t) => [t, 100 + 200 * (t - 10), 900 - 400 * (t - 10)] as [number, number, number]), still = [10, 10.3].map((t) => [t, 500 - 200 * (t - 10), 200 + 80 * (t - 10)] as [number, number, number]);
    const v = dropSpeed({ track, still: 'the far shore', still_track: still }, scale, 0.2)!;
    expect(v.up).toBeCloseTo((400 + 80) / 400 / 0.2, 6); expect(v.across!).toBeCloseTo(400 / 400 / 0.2, 6);
    expect(dropSpeed({ track, still: 'NO far still thing: a foam hole', still_track: still }, scale, 0.2)).toBeNull();
  });
});

describe('the water of a move', () => {
  it('is timed in real seconds from the move\'s own moment', () => {
    const { measures: m, more } = waterMeasures(water(), 0.2, 2);
    expect(m.first).toBeCloseTo(0, 9); expect(m.shut).toBeCloseTo(0.04, 9); expect(m.last).toBeCloseTo(0.5, 9); expect(m.throws).toBeCloseTo(0.5, 9); expect(m.h1).toBeCloseTo(0.5, 9); expect(m.h3).toBeCloseTo(1.5, 9); expect(m.highest).toBe(2); expect(more).toContain('highest'); expect(m.down).toBeNull();
  });
  it('joins two readers into one move, and keeps both numbers where they don\'t agree', () => {
    const [e, ...rest] = examplesOf([body()], [alone('F', water()), alone('G', water({ moments: { ...water().moments, A1: { t: 11 }, A3: { t: 12.6 } } }))]).filter((x) => x.kind === 'top');
    expect(rest).toEqual([]); expect(e.readers).toEqual(['A', 'F', 'G']); expect(e.measures.last).toBeCloseTo(0.51, 9); expect(e.both.last).toBeUndefined(); expect(e.both.shut).toHaveLength(2); expect(e.measures['C0-T1']).toBeCloseTo(0.5, 9);
  });
  it('gives the order and no seconds without a clock', () => {
    const [e] = examplesOf([body({ speed: { claim: 'slowed' } })], [alone('F', water())]).filter((x) => x.kind === 'top');
    expect(e.seconds).toBe(false); expect(e.measures.first ?? null).toBeNull(); expect(e.measures['C0-T1']).toBeNull(); expect(e.measures.highest).toBe(2); expect(e.order.A0).toBe(10);
  });
  it('throws a stretch out that no body can go', () => {
    const track = (drop: number) => Array.from({ length: 101 }, (_, i) => { const t = 5 + i * 0.1, s = (t - 10) * 0.2; return { t, hips: [500, 900 - 400 * (1 - 0.5 * drop * G * s * s)] as [number, number], head: null, line: null, scale: 400, still: [500, 200] as [number, number] }; });
    const out = (drop: number): number | null => examplesOf([body({ moves: [{ ...body().moves[0], track: track(drop) }] })], []).find((x) => x.kind === 'top')!.measures.pushOut ?? null;
    expect(out(0.5)).toBeCloseTo(0.5, 2); expect(out(-BODY.least + 1)).toBeNull();
  });
  it('says how much water a push can throw', () => {
    const m: Record<string, number | null> = { leaves: 5 }, t = Array.from({ length: 60 }, (_, i) => i / 60 - 0.3), still = t.map(() => 1);
    tied(m, { t, hips: still, head: still }, 0, 0.4); expect(m.pushTime).toBeCloseTo(0.4, 6); expect(m.mostKg).toBeCloseTo((0.4 * 75 * G) / 5, 4);
  });
  it('takes the height the hips gain, by its ends', () => {
    const t = Array.from({ length: 21 }, (_, i) => (i - 11) / 10), up = t.map((x) => Math.max(0, Math.min(2, 1 + 2 * x))), way = { t, along: t.map(() => null), up };
    expect(gained(way)!.gains).toBeCloseTo(2, 6); expect(gained(way)!.gainsIn).toBeCloseTo(1, 6); expect(gained(way)!.more).toBe(false);
    // One bad point in the middle changes nothing, one at an end that nobody can check throws it out.
    expect(gained({ ...way, up: up.map((v, i) => (i === 9 ? 1.4 : v)) })!.gains).toBeCloseTo(2, 6); expect(gained({ ...way, up: up.map((v, i) => (i % 2 ? v + 0.8 : v)) })).toBeNull();
    expect(gained({ t: t.slice(8), along: [], up: up.slice(8) })!.more).toBe(true);
  });
  it('reads the push on the way up from a thin track, and says when it can\'t', () => {
    // 1.5 body weights for 0.4 s from the lowest point, then free; a point each 0.08 s, 4 cm rough.
    const height = (t: number): number => { const s = Math.max(0, Math.min(0.4, t + 0.4)), v = 0.5 * G * s; return Math.max(0, -0.4 - t) + 0.25 * G * s * s + (t > 0 ? v * t - 0.5 * G * t * t : 0); }, t = Array.from({ length: 21 }, (_, i) => -1 + i * 0.08), way = { t, along: t.map(() => null), up: t.map((x, i) => height(x) + (i % 3 - 1) * 0.02) };
    const u = upward(way)!;
    expect(u.out).toBeNull(); expect(u.push).toBeGreaterThan(1.3); expect(u.push).toBeLessThan(1.6); expect(u.rise).toBeGreaterThan(1.3); expect(u.rise).toBeLessThan(2.1); expect(u.error!).toBeGreaterThan(0); expect(u.error!).toBeLessThan(0.3);
    expect(upward({ ...way, up: way.up.map((y) => 5 * y) })!.out).toContain('camera'); expect(upward({ ...way, t: way.t.map((x) => x + 0.5) })!.out).toContain('hardly');
  });
  it('takes no speed along the wave from a line that holds only the height', () => {
    const at = [0, 0.1, 0.2, 0.3], hips = at.map((t) => [600 - 200 * t, 300 - 100 * t] as [number, number]), one = (): number => 100;
    const whole = clipWay(at.map((t, i) => ({ t, hips: hips[i], still: [1100, 320] })), one, 1, 0)!, line = clipWay(at.map((t, i) => ({ t, hips: hips[i], still: [null, 320] })), one, 1, 0)!;
    expect(speeds(whole, 0, 0.3).along).toBeCloseTo(-2, 6); expect(speeds(whole, 0, 0.3).up).toBeCloseTo(1, 6);
    expect(speeds(line, 0, 0.3).along).toBeNull(); expect(speeds(line, 0, 0.3).up).toBeCloseTo(1, 6);
    // A point left wholly open is no point: the way goes on from the one before it to the one after it.
    const open = clipWay(at.map((t, i) => ({ t, hips: hips[i], still: i === 1 ? [null, null] : [1100, 320] })), one, 1, 0)!;
    expect(open.t).toEqual([0, 0.2, 0.3]); expect(speeds(open, 0, 0.3).along).toBeCloseTo(-2, 6);
  });
  it('doesn\'t time by the nose where the camera isn\'t at the side', () => {
    expect(noseTold('long lens from the beach, trees far behind the wave')).toBe(true); expect(noseTold('follow camera, a few metres behind and above the surfer')).toBe(false); expect(noseTold('drone; nose angles are as seen from above')).toBe(false);
    const [e] = examplesOf([{ ...body(), camera: 'close behind the surfer' }], [alone('F', water())]).filter((x) => x.kind === 'top');
    expect(e.side).toBe(false); expect(e.measures['C0-T1']).toBeNull(); expect(e.measures.first).toBeNull(); expect(e.measures.highest).toBe(2); expect(e.measures.throws).toBeCloseTo(0.5, 9); expect(e.order.A0).toBeUndefined();
  });
  it('counts a second whole file of a clip as a second read', () => {
    const second = body({ reader: 'T', moves: [{ ...body().moves[0], moments: { T1: { t: 10.3 } }, water: water({ near: 11 }) }] }), tops = examplesOf([body({ moves: [{ ...body().moves[0], water: water() }] }), second], []).filter((x) => x.kind === 'top');
    expect(tops).toHaveLength(1); expect(tops[0].readers).toEqual(['A', 'A', 'T']);
  });
  it('draws the nose folded, as the beach sees it', () => { const l = linesOf([[-0.1, 100], [0, 248], [0.1, 248]], null, null, []); expect(l.nose[LINES_AT.indexOf(0)]).toBeCloseTo(-68, 6); expect(l.nose[LINES_AT.indexOf(-0.1)]).toBeCloseTo(80, 6); });
});

describe('our water', () => {
  it('flies, stands as a wall and comes down', () => {
    const flight = new SplashFlight(() => 0), dt = 1 / 60, sheet = { ...createBoardSpraySheet(), x: -0.5, y: 0.04, alongX: 1, alongZ: 0, length: 1, vx: 1, vy: 6, vz: 1, aftVX: 1, aftVY: 6, aftVZ: 1, foreVX: 1, foreVY: 6, foreVZ: 1, flux: 60, thickness: 0.02 };
    const hull = { stations: 1, lanes: 2, stationLength: 1, width: [0.25, 0.25], across: [-0.125, 0.125], along: [0, 0], point: [0, 0, 0, 0, 0, 0], depth: [0.1, 0.1], water: [0, 0, 0, 0, 0, 0], hull: [1, 0, 0, 1, 0, 0], sea: [1, 1], axisX: [1, 0, 0], axisY: [0, 1, 0], axisZ: [0, 0, 1], lift: 0, wind: 0 };
    for (let n = 0; n <= 150; n += 1) flight.step(n * dt, dt, hull, [sheet], n >= 60 && n < 84 ? 1 : 0, true, { x: 0, y: 1, z: 0 });
    const { measures: m } = thrownIn(flight, 1, [-0.2, 1], 9, null);
    expect(m.first).toBeCloseTo(0, 6); expect(m.last).toBeCloseTo(23 / 60, 6); expect(m.kg).toBeCloseTo(24, 6); expect(m.leavesUp).toBeCloseTo(6, 6); expect(m.highest!).toBeGreaterThan(1); expect(m.highest!).toBeLessThan(6.6 ** 2 / 2 / G + 0.1); expect(m.down!).toBeGreaterThan(m.last!);
  });
});

describe('the files in the repository', () => {
  it('are read whole, and every number has its words', () => {
    const { examples, clips, ordinary } = readWater(FOLDER, undefined, true), names = new Set([...MEASURES.map((m) => m.key), ...KINDS.flatMap((k) => k.times.map((t) => t.key))]);
    expect(new Set(examples.filter((e) => e.readers.length > 2 && e.kind === 'top').map((e) => e.clip)).size).toBeGreaterThanOrEqual(4);
    for (const e of examples) for (const key of Object.keys(e.measures)) expect(names.has(key), key).toBe(true);
    expect(kindTables({ examples, clips, ours: [{ name: 'ours', note: 'none', water: [] }], ordinary: { real: ordinary, ours: [] } }).join('\n')).toContain('## The turn at the top');
  });
  it('hold no address and no path', () => { for (const folder of ['water', 'clips']) for (const f of readdirSync(`${FOLDER}/${folder}`)) expect(/https?:|\/private\/|\/Users\/|@\w/.test(readFileSync(`${FOLDER}/${folder}/${f}`, 'utf8')), f).toBe(false); });
});
