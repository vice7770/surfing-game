import { describe, expect, it } from 'vitest';
import { LYING, LyingStill, type LyingBody, type LyingInput } from './lyingStill';

const STEP = 1 / 60;
const CALM: LyingInput = { clock: 0, strokes: false, height: 0, roll: 0, pitch: 0, sea: 170, slow: true, white: { time: Infinity, from: 0 } };

/** Runs the lying body for `seconds`; `input` changes what it is told. */
function run(seconds: number, input: (t: number) => Partial<LyingInput>, step = STEP) {
  const still = new LyingStill();
  const out: (LyingBody & { t: number })[] = [];
  for (let n = 0; n * step < seconds; n += 1) {
    const t = n * step;
    out.push({ ...still.update({ ...CALM, clock: t, ...input(t) }), t });
  }
  return out;
}
const fastest = (frames: (LyingBody & { t: number })[], key: 'chest' | 'roll' | 'hips' | 'look' | 'brace') => Math.max(...frames.slice(1).map((f, i) => Math.abs(f[key] - frames[i][key]) / (f.t - frames[i].t)));

describe('lying still', () => {
  it('on still water only the head moves', () => {
    for (const f of run(12, () => ({}))) {
      expect(f.chest).toBeCloseTo(0, 9);
      expect(f.roll).toBeCloseTo(0, 9);
      expect(f.brace).toBe(0);
    }
  });

  it('looks over the shoulder toward the sea now and then: turned in 0.4 s, held, and no two alike in a row', () => {
    const frames = run(40, () => ({}));
    const looks: { peak: number; from: number; held: number }[] = [];
    for (const f of frames) {
      if (Math.abs(f.look) > 1 && !(Math.abs(frames[Math.max(0, frames.indexOf(f) - 1)].look) > 1)) looks.push({ peak: 0, from: f.t, held: 0 });
      const last = looks.at(-1);
      if (last && Math.abs(f.look) > Math.abs(last.peak)) last.peak = f.look;
    }
    expect(looks.length).toBeGreaterThan(6);
    for (const look of looks) {
      expect(look.peak).toBeGreaterThan(45);
      expect(look.peak).toBeLessThanOrEqual(LYING.look.most);
    }
    looks.slice(1).forEach((look, i) => expect(Math.abs(look.peak - looks[i].peak)).toBeGreaterThan(3));
    const gaps = looks.slice(1).map((look, i) => look.from - looks[i].from);
    gaps.slice(1).forEach((gap, i) => expect(Math.abs(gap - gaps[i])).toBeGreaterThan(0.3));
    const [first] = looks;
    const turned = frames.find((f) => f.t > first.from && f.look > 0.97 * first.peak)!;
    expect(turned.t - first.from).toBeGreaterThan(0.25);
    expect(turned.t - first.from).toBeLessThan(0.45);
  });

  it('a player who taps the stroke gets no look in every gap: the pause runs on through the strokes', () => {
    const frames = run(20, (t) => ({ strokes: t % 2.2 < 1.1 }));
    const starts = frames.filter((f, i) => i > 0 && Math.abs(f.look) > 1 && !(Math.abs(frames[i - 1].look) > 1)).map((f) => f.t);
    expect(starts.length).toBeGreaterThan(2);
    starts.slice(1).forEach((t, i) => expect(t - starts[i]).toBeGreaterThan(Math.min(...LYING.look.pauses)));
  });

  it('the look goes to the sea\'s side; with the nose to the sea the eyes stay ahead; on a moving board too', () => {
    const most = (sea: number, slow = true) => run(4, () => ({ sea, slow })).reduce((a, f) => (Math.abs(f.look) > Math.abs(a) ? f.look : a), 0);
    expect(most(-150)).toBeLessThan(-45);
    expect(most(150)).toBeGreaterThan(45);
    expect(Math.abs(most(10))).toBeLessThan(12);
    expect(most(150, false)).toBe(0);
  });

  it('the first stroke brings the head back at once, without a jump', () => {
    const frames = run(3, (t) => ({ strokes: t > 1.1 }));
    expect(Math.abs(frames.find((f) => f.t > 1.08)!.look)).toBeGreaterThan(30);
    expect(Math.abs(frames.find((f) => f.t > 1.6)!.look)).toBeLessThan(5);
    expect(fastest(frames, 'look')).toBeLessThan(430);
  });

  it('the board rolls under the shoulders, which stay nearer level and come after; the hips follow it closer', () => {
    const roll = (t: number) => 10 * Math.sin((2 * Math.PI * t) / 3);
    const frames = run(12, (t) => ({ roll: roll(t) })).filter((f) => f.t > 6);
    const world = (key: 'roll' | 'hips') => Math.max(...frames.map((f) => Math.abs(f[key] + roll(f.t))));
    expect(world('roll')).toBeGreaterThan(4);
    expect(world('roll')).toBeLessThan(7);
    expect(world('hips')).toBeGreaterThan(world('roll') + 1);
    expect(world('hips')).toBeLessThan(10);
    // Late: the shoulders' own top comes after the board's.
    const top = (value: (f: LyingBody & { t: number }) => number) => frames.filter((f) => f.t < 9).reduce((a, f) => (value(f) > value(a) ? f : a)).t;
    expect(top((f) => f.roll + roll(f.t)) - top((f) => roll(f.t))).toBeGreaterThan(0.05);
  });

  it('a bump gives in the chest: down as the board comes up under it, up again, and settled within a second', () => {
    // The board is thrown up 12 cm in a quarter of a second.
    const height = (t: number) => {
      const s = Math.min(1, Math.max(0, (t - 1) / 0.25));
      return 0.12 * s * s * (3 - 2 * s);
    };
    const frames = run(4, (t) => ({ height: height(t) }));
    expect(Math.min(...frames.map((f) => f.chest))).toBeLessThan(-1.2);
    expect(Math.max(...frames.map((f) => f.chest))).toBeGreaterThan(1);
    for (const f of frames.filter((x) => x.t > 2.1)) expect(Math.abs(f.chest)).toBeLessThan(0.5);
    expect(fastest(frames, 'chest')).toBeLessThan(80);
    // A steady climb is no bump.
    for (const f of run(4, (t) => ({ height: t })).filter((x) => x.t > 1.5)) expect(Math.abs(f.chest)).toBeLessThan(0.1);
  });

  it('on a board that rears up in it the chest goes down to the deck, and comes up again after', () => {
    const slope = (t: number) => 45 * Math.sin(Math.PI * Math.max(0, Math.min(1, (t - 1.6) / 1.2)));
    const frames = run(4, (t) => ({ white: { time: t < 0.5 ? Infinity : 0, from: 1 }, pitch: slope(t) }));
    const chest = (t: number) => frames[Math.round(t * 60)].chest;
    expect(chest(1.5)).toBeGreaterThan(LYING.brace.ahead - 2);
    expect(Math.abs(chest(2.2))).toBeLessThan(2);
    expect(chest(3.2)).toBeGreaterThan(LYING.brace.ahead - 2);
  });
  it('white water from ahead: the arms stroke until 0.3 s before it, the hands go down and the chest is up in 0.35 s, and it all goes on when it has passed', () => {
    // It comes at 1 s, is on the board until 1.8 s.
    const white = (t: number) => (t < 0.3 ? { time: Infinity, from: 0 } : t < 1 ? { time: 1 - t, from: 1 } : t < 1.8 ? { time: 0, from: 1 } : { time: Infinity, from: 0 }) as LyingInput['white'];
    const frames = run(4, (t) => ({ strokes: true, white: white(t) }));
    const at = (t: number) => frames.find((f) => f.t >= t - 1e-6)!;
    expect(at(0.68).brace).toBe(0);
    expect(at(0.72 + LYING.brace.in).brace).toBeGreaterThan(0.95);
    expect(at(1.1).chest).toBeGreaterThan(LYING.brace.ahead * 0.9);
    expect(at(1.75).brace).toBe(1);
    expect(at(3).brace).toBe(0);
    expect(fastest(frames, 'chest')).toBeLessThan(180);
  });

  it('white water from behind: the hands go down, the chest only a little up, the eyes ahead', () => {
    const frames = run(3, (t) => ({ white: t < 0.5 ? { time: Infinity, from: 0 } : t < 1 ? { time: 1 - t, from: -1 } : { time: 0, from: -1 } }));
    const last = frames.at(-1)!;
    expect(last.brace).toBe(1);
    expect(last.chest).toBeCloseTo(LYING.brace.behind, 1);
    expect(last.look).toBeCloseTo(0, 6);
  });

  it('at 30 and at 144 pictures a second the same', () => {
    const height = (t: number) => 0.15 * Math.sin(3 * t);
    const roll = (t: number) => 8 * Math.sin(2 * t);
    const at = (step: number) => run(5, (t) => ({ height: height(t), roll: roll(t) }), step).filter((f) => Math.abs(f.t - 4) < 0.51 * step)[0];
    const [a, b] = [at(1 / 30), at(1 / 144)];
    expect(Math.abs(a.chest - b.chest)).toBeLessThan(0.6);
    expect(Math.abs(a.roll - b.roll)).toBeLessThan(0.3);
  });
});
