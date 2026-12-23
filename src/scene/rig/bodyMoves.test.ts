import { describe, expect, it } from 'vitest';
import { BodyMoves, MOVEMENTS, POSES, channelsOf, type BodyPose, type HeldInput } from './bodyMoves';

type Hold = (t: number) => Partial<HeldInput>;
interface Frame { t: number; all: number[]; pose: BodyPose }
/** The upper body every frame for what is held, from 0 s. */
function play(hold: Hold, seconds: number, { stance = 'regular' as 'regular' | 'goofy', rate = 120 } = {}): Frame[] {
  const body = new BodyMoves();
  const out: Frame[] = [];
  for (let n = 0; n <= Math.round(seconds * rate); n += 1) {
    const t = n / rate;
    const pose = structuredClone(body.update(t, { stick: 0, crouch: 0, compress: 0, ...hold(t) }, stance));
    out.push({ t, pose, all: channelsOf(pose) });
  }
  return out;
}
/** When a number has made `share` of its way from its first value to its furthest one, s. */
function reached(frames: Frame[], of: (pose: BodyPose) => number, share: number): number {
  const first = of(frames[0].pose);
  const far = frames.reduce((best, f) => (Math.abs(of(f.pose) - first) > Math.abs(best - first) ? of(f.pose) : best), first);
  return frames.find((f) => (of(f.pose) - first) / (far - first) >= share)!.t;
}
const last = (frames: Frame[]) => frames.at(-1)!.pose;
const R2: Hold = (t) => (t >= 0.5 ? { compress: 1 } : {});

describe('the upper body from what is held', () => {
  it('holds each stance\'s own shape, still', () => {
    for (const [held, pose] of [[{}, POSES.normal], [{ crouch: 1 }, POSES.crouch], [{ compress: 1 }, POSES.compress]] as const) {
      const frames = play(() => held, 2);
      expect(channelsOf(last(frames))).toEqual(channelsOf(pose));
      expect(channelsOf(frames[10].pose)).toEqual(channelsOf(pose));
    }
  });
  it('a button half down folds half as far', () => {
    const half = last(play((t) => (t >= 0.5 ? { compress: 0.5 } : {}), 3));
    expect(half.trunk.nose).toBeCloseTo((POSES.normal.trunk.nose + POSES.compress.trunk.nose) / 2, 6);
  });
  it('half the stick turns half as far', () => {
    const half = last(play((t) => ({ compress: 1, stick: t >= 0.5 ? -0.5 : 0 }), 3));
    expect(half.trunk.toes).toBeCloseTo((POSES.compress.trunk.toes + POSES.toesDeep.trunk.toes) / 2, 6);
  });
  it('is the same body for both stances, the stick the other way', () => {
    const regular = play((t) => ({ compress: 1, stick: t >= 0.5 && t < 1.4 ? -1 : 0 }), 3);
    const goofy = play((t) => ({ compress: 1, stick: t >= 0.5 && t < 1.4 ? 1 : 0 }), 3, { stance: 'goofy' });
    regular.forEach((f, i) => expect(goofy[i].all).toEqual(f.all));
  });
  it('toward the heels the trunk never folds away from the turn', () => {
    const frames = play((t) => ({ compress: 1, stick: t >= 0.5 ? 1 : 0 }), 2);
    // Toes' side of the ride's lean (+) is away from a heels' turn: gone once the turn is in.
    expect(last(frames).trunk.toes).toBeLessThanOrEqual(0);
    expect(last(frames).trunk.nose).toBeGreaterThan(35);
  });
});

describe('each part at its own time', () => {
  // A part has visibly started at 2 % of its way (the least jerk curve is there after a tenth of its time).
  const started = (frames: Frame[], of: (pose: BodyPose) => number) => reached(frames, of, 0.02);
  it('going down: the front hand first, then the hips\' start, the trunk after it, all down half a second later', () => {
    const frames = play(R2, 3);
    const zero = 0.5 + MOVEMENTS.down.zero;
    const hand = started(frames, (p) => p.front.nose) - zero;
    const trunk = started(frames, (p) => p.trunk.nose) - zero;
    expect(hand).toBeGreaterThan(-0.2);
    expect(hand).toBeLessThan(0);
    expect(trunk).toBeGreaterThan(-0.07);
    expect(trunk).toBeLessThan(0.2);
    const end = reached(frames, (p) => p.trunk.nose, 0.98) - zero;
    expect(end).toBeGreaterThan(0.35);
    expect(end).toBeLessThan(0.8);
  });
  it('coming up: the trunk after the legs, the rear arm last', () => {
    const frames = play((t) => (t < 0.5 ? { compress: 1 } : {}), 3);
    const trunk = reached(frames, (p) => p.trunk.nose, 0.5);
    const rear = reached(frames, (p) => p.rear.nose, 0.5);
    expect(trunk - 0.5 - MOVEMENTS.up.zero).toBeGreaterThan(0.07);
    expect(trunk - 0.5 - MOVEMENTS.up.zero).toBeLessThan(0.25);
    expect(rear).toBeGreaterThan(trunk);
  });
  it('into a turn: head, then trunk, and a rear arm that goes out behind last', () => {
    for (const [stick, held] of [[1, { compress: 1 }], [-1, { crouch: 1 }]] as const) {
      const frames = play((t) => ({ ...held, stick: t >= 0.5 ? stick : 0 }), 3);
      const head = reached(frames, (p) => p.head, 0.5);
      const trunk = reached(frames, (p) => p.trunk.nose, 0.5);
      const rear = reached(frames, (p) => p.rear.nose, 0.5);
      expect(head).toBeLessThan(0.65);
      if (stick < 0) expect(trunk).toBeGreaterThan(head);
      expect(rear).toBeGreaterThan(0.5 + 0.34);
      expect(rear).toBeGreaterThan(trunk);
    }
  });
  it('out of a turn: the trunk half up, a wait, then upright; the rear arm out at shoulder height before it comes in', () => {
    const frames = play((t) => (t < 0.5 ? { compress: 1, stick: -1 } : {}), 3);
    const at = (t: number) => frames.reduce((best, f) => (Math.abs(f.t - t) < Math.abs(best.t - t) ? f : best)).pose;
    const from = POSES.toesDeep.trunk.toes;
    const to = POSES.normal.trunk.toes;
    expect((at(0.84).trunk.toes - from) / (to - from)).toBeCloseTo(0.55, 1);
    expect(at(1.4).trunk.toes).toBeCloseTo(to, 0);
    // About level, a quarter of a second after the trunk began, and for a moment.
    expect(Math.hypot(at(1.05).rear.nose, at(1.05).rear.toes)).toBeGreaterThan(75);
    expect(Math.hypot(at(2.2).rear.nose, at(2.2).rear.toes)).toBeLessThan(45);
  });
});

describe('nothing waits, nothing jumps, nothing is random', () => {
  it('a new button takes over at once', () => {
    const body = new BodyMoves();
    const none = { stick: 0, crouch: 0, compress: 0 };
    body.update(0, none, 'regular');
    body.update(0.01, { ...none, compress: 1 }, 'regular');
    for (let t = 0.02; t < 0.4; t += 0.01) body.update(t, { ...none, compress: 1 }, 'regular');
    expect(body.movement).toBe('down');
    body.update(0.4, { ...none, compress: 1, stick: -1 }, 'regular');
    expect(body.movement).toBe('turn');
    expect(body.since).toBe(0.4);
  });
  it('the stick and the button let go some frames apart are one movement', () => {
    const together = play((t) => (t < 0.5 ? { compress: 1, stick: -1 } : {}), 3);
    const apart = play((t) => ({ compress: t < 0.55 ? 1 : 0, stick: t < 0.5 ? -1 : 0 }), 3);
    // The rear arm still swings through at shoulder height.
    const most = (frames: Frame[]) => Math.max(...frames.filter((f) => f.t > 0.7).map((f) => Math.hypot(f.pose.rear.nose, f.pose.rear.toes)));
    expect(most(apart)).toBeGreaterThan(0.9 * most(together));
  });
  it('a trigger pressed over a tenth of a second is one movement, as long as a full press', () => {
    const quick = reached(play(R2, 3), (p) => p.trunk.nose, 0.98);
    const eased = reached(play((t) => ({ compress: Math.max(0, Math.min(1, (t - 0.5) / 0.1)) }), 3), (p) => p.trunk.nose, 0.98);
    expect(Math.abs(eased - quick)).toBeLessThan(0.06);
  });
  it('whatever is pressed and whenever, every number moves without a jump, and twice the same is the same', () => {
    // A fixed list of presses at odd times, some within a movement (a small generator, not chance).
    let x = 1234;
    const next = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
    const presses = Array.from({ length: 60 }, (_, i) => ({ t: 0.3 + i * 0.21 + 0.15 * next(), stick: [0, 0, 1, -1, 0.5, -0.5][Math.floor(6 * next())], crouch: next() > 0.7 ? 1 : 0, compress: next() > 0.5 ? 1 : 0 }));
    const hold: Hold = (t) => presses.filter((p) => p.t <= t).at(-1) ?? {};
    const frames = play(hold, 14);
    expect(play(hold, 14).at(-1)!.all).toEqual(frames.at(-1)!.all);
    const h = 1 / 120;
    for (let i = 2; i < frames.length; i += 1) {
      for (const [n, value] of frames[i].all.entries()) {
        const speed = (value - frames[i - 1].all[n]) / h;
        const before = (frames[i - 1].all[n] - frames[i - 2].all[n]) / h;
        const scale = [1, 1, 35, 24, 14, 1, 1, 100, 100, 1, 1, 100, 100][n];
        expect(Math.abs(speed) * scale, `${n} at ${frames[i].t}`).toBeLessThan(1100);
        // A frame at 120 a second changes no part's speed by more than the clips' quickest arm does (90 deg in 0.24 s).
        expect(Math.abs(speed - before) * scale, `${n} at ${frames[i].t}`).toBeLessThan(170);
      }
    }
  });
});
