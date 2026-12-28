import { describe, expect, it } from 'vitest';
import { clockOf, fall, joinReaders, middle, readClip, readReal, share, trackIn, type ClipFile, type Drop } from './timing-clips';
import { ABOVE_WORDS, TIMES } from './timing-moments';

/** A drop thrown up at `v` m/s, filmed `slow` times slower at 24 pictures a second and `scale` pixels a metre; `y` grows downward, as in a picture. */
const drop = (slow: number, scale = 400, v = 1.5, n = 20, shake = 0): Drop => ({
  scale, track: Array.from({ length: n }, (_, i) => { const clip = i / 24, t = clip / slow; return [5 + clip, 900 - scale * (v * t - 4.905 * t * t) + shake * Math.sin(37 * i)] as [number, number]; }),
});
const file = (more: Partial<ClipFile> & Pick<ClipFile, 'moves'>): ClipFile => ({ clip: 99, reader: 'A', grid: 24, speed: { claim: 'real time', drops: [] }, ...more });

describe('the clip\'s clock', () => {
  it('reads from one falling drop how much a clip is slowed', () => {
    expect(fall(drop(5))).toBeCloseTo(0.2, 6); expect(fall(drop(1, 400, 1.5, 10))).toBeCloseTo(1, 6); expect(fall(drop(4, 300, 1.5, 20, 1))!).toBeCloseTo(0.25, 1);
    expect(fall({ scale: null, track: drop(5).track })).toBeNull(); expect(fall({ scale: 400, track: drop(5).track.slice(0, 5) })).toBeNull();
    expect(fall({ scale: 400, track: drop(5).track.map(([t, y]) => [t, -y!]) })).toBeNull();
  });
  it('takes the camera\'s own way out', () => {
    const d = drop(5), pan = (t: number): number => 60 * (t - 5) ** 2;
    expect(fall({ ...d, track: d.track.map(([t, y]) => [t, y! + pan(t)]), horizon_track: d.track.map(([t]) => [t, 300 + pan(t)]) })).toBeCloseTo(0.2, 6);
  });
  it('takes the middle of many drops, and gives no clock where they are too few or disagree', () => {
    const c = clockOf({ claim: 'slowed', drops: [drop(5), drop(4.8), drop(5.3), drop(2)] });
    expect(c.drops).toBe(4); expect(c.factor).toBeCloseTo((1 / 5 + 1 / 4.8) / 2, 3);
    expect(clockOf({ claim: 'slowed', drops: [drop(5), drop(5)] }).factor).toBeNull();
    expect(clockOf({ claim: 'slowed', drops: [drop(5), drop(2), drop(8), drop(3)] }).factor).toBeNull();
    expect(clockOf({ claim: 'unknown' }).factor).toBeNull();
  });
  it('holds real time against the drops, and lets the one who checked settle it', () => {
    expect(clockOf({ claim: 'real time' })).toMatchObject({ factor: 1, drops: 0 }); expect(clockOf({ claim: 'real time', drops: [drop(1.1, 400, 1.5, 10)] }).factor).toBe(1);
    expect(clockOf({ claim: 'real time', drops: [drop(4)] }).factor).toBeNull();
    expect(clockOf({ claim: 'slowed', drops: [drop(4.3)], settled: { factor: 0.25, why: 'shown twice' } })).toMatchObject({ factor: 0.25, how: 'shown twice' });
    expect(clockOf({ claim: 'slowed', drops: [drop(5), drop(5), drop(5)], settled: { factor: null, why: 'not pinned' } }).factor).toBeNull();
  });
});

describe('one clip', () => {
  const moments = { B0: null, C0: { t: 10 }, T1: { t: 13, angle: 70 }, T3: { t: 14 }, T5: { t: 14.5 }, L1: { t: 16 } };
  it('turns clip seconds into real ones and leaves out what nobody saw', () => {
    const { moves: [m] } = readClip(file({ speed: { claim: 'slowed', drops: [drop(5), drop(5), drop(5)] }, moves: [{ move: 'bottom-top', moments, why_not: { B0: 'spray' } }] }));
    expect(m.measures['C0-T1']).toBeCloseTo(0.6, 4); expect(m.measures['T1-T5']).toBeCloseTo(0.3, 4); expect(m.measures['B0-C0']).toBeNull(); expect(m.why.B0).toBe('spray'); expect(m.measures.noseUp).toBe(70);
    expect(m.measures.climbed).toBeUndefined();
  });
  it('gives the order and no seconds without a clock', () => {
    const { moves: [m], between } = readClip(file({ speed: { claim: 'slowed' }, moves: [{ move: 'bottom-top', moments }], between: [{ from: 'L2', to: 'B0', seconds: 2, what: 'trim' }] }));
    expect(m.measures).toEqual({}); expect(m.moments.T1!.t).toBe(13); expect(between).toEqual([]);
  });
  it('times nothing across a cut or a frozen stretch', () => {
    const { moves: [m] } = readClip(file({ cuts: [[13.5, 13.6, 'frozen']], moves: [{ move: 'bottom-top', moments }] }));
    expect(m.measures['C0-T1']).toBeCloseTo(3, 9); expect(m.measures['T1-T5']).toBeNull(); expect(m.measures['T3-T5']).toBeCloseTo(0.5, 9);
  });
  it('reads the body\'s heights over a line that holds still, and none over one that moves with the water', () => {
    // Pushed up with 2 g from 11 to 13.5 clip seconds (0.5 real ones), then free; five times slowed, 400 pixels a metre, the camera tilting.
    const G = 9.81, up = (t: number): number => { const s = (t - 11) / 5; return s < 0 ? 0 : s < 0.3 ? 0.5 * G * s * s : 0.5 * G * 0.09 + G * 0.3 * (s - 0.3) - 0.5 * G * (s - 0.3) ** 2; };
    const track = Array.from({ length: 60 }, (_, i) => { const t = 10 + i / 8, y = 300 + 20 * Math.sin(t); return { t, hips: [500, y + 400 - 400 * up(t)] as [number, number], head: [500, y + 200 - 400 * up(t)] as [number, number], nose: [700, y + 500] as [number, number], tail: [300, y + 500] as [number, number], line: { what: 'horizon', y }, scale: 400 }; });
    const one = (still_line: boolean) => readClip(file({ still_line, speed: { claim: 'slowed', settled: { factor: 0.2, why: 'x' } }, moves: [{ move: 'bottom-top', moments: { C0: { t: 11 }, T1: { t: 13, angle: 70 }, T5: { t: 14.5 } }, track }] })).moves[0].measures;
    const m = one(true);
    expect(m.rise!).toBeGreaterThan(2.5); expect(m['up-0.2']!).toBeGreaterThan(1.6); expect(m['up+0.2']!).toBeCloseTo(0, 1); expect(m.seenT1).not.toBeNull();
    expect(one(false).rise).toBeUndefined(); expect(one(false)['up-0.2']).toBeUndefined(); expect(one(false).seenT1).not.toBeNull();
    expect(trackIn([{ t: 1, hips: [0, 5], head: null, line: null, scale: 400 }], 1).t).toEqual([]);
  });
  it('takes a pump\'s strokes in their order', () => {
    const { moves } = readClip(file({ moves: [{ move: 'pump', moments: { D1: { t: 1 }, U1: { t: 1.4 }, D2: { t: 2.1 }, U2: { t: 2.6 } } }] }));
    expect(moves.length).toBe(2); expect(moves[0].measures['D-U2']).toBeCloseTo(0.4, 9); expect(moves[0].measures['U1-D']).toBeNull(); expect(moves[1].measures['U1-U2']).toBeCloseTo(1.2, 9);
  });
  it('counts a turn that two readers read once, and two turns of one reader twice', () => {
    const a = readClip(file({ moves: [{ move: 'bottom-top', moments }, { move: 'bottom-top', moments: { C0: { t: 20 }, T1: { t: 21 } } }] })), b = readClip(file({ reader: 'B', moves: [{ move: 'bottom-top', moments: { ...moments, C0: { t: 10.4 }, T1: { t: 13.2 } } }] })), both = joinReaders([a, b]);
    expect(both.length).toBe(2); expect(both[0].readers).toEqual(['A', 'B']); expect(both[0].measures['C0-T1']).toBeCloseTo((3 + 2.8) / 2, 9);
  });
  it('knows its middles', () => { expect(middle([3, 1, 2])).toBe(2); expect(middle([1, 2, 3, 4])).toBe(2.5); expect(share([1, 2, 3, 4, 5], 0.25)).toBe(2); expect(middle([7])).toBe(7); });
});

describe('the files in the repository', () => {
  const real = readReal('docs/research/timing'), keys = new Set([...Object.values(TIMES).flat().map((x) => x.key), ...Object.keys(ABOVE_WORDS)]);
  it('counts only clips that somebody has checked, and says what each clock rests on', () => {
    expect(real.clips.length).toBeGreaterThan(0); expect(new Set(real.waiting.map((w) => w.why))).toEqual(new Set(real.waiting.length ? ['nobody has checked it yet'] : []));
    for (const c of real.clips) { expect(c.checked!.by).toBeTruthy(); expect(c.clock.how).toBeTruthy(); }
    // The drops alone say what the checked clocks say, within the tenth they are good for.
    for (const c of real.clips) if (c.clock.factor && c.clock.factor < 1) expect(Math.abs(c.clock.middle! / c.clock.factor - 1), `clip ${c.clip}`).toBeLessThan(0.1);
    expect(real.moves.filter((m) => m.clip === 56).every((m) => Object.keys(m.measures).length === 0)).toBe(true);
  });
  it('has published numbers and older reads only for measures the report knows', () => { for (const x of [...real.published, ...real.older]) expect(keys.has(x.key), x.key).toBe(true); });
});
