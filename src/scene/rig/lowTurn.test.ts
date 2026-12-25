import { describe, expect, it } from 'vitest';
import { BodyMoves, channelsOf, type HeldInput } from './bodyMoves';
import type { BoardNow } from './lipTurn';
import { LowTurn } from './lowTurn';
import { inBothRests } from './testRestPoses';

const DEG = Math.PI / 180;
const smooth = (x: number) => { const s = Math.max(0, Math.min(1, x)); return s * s * (3 - 2 * s); };
/** An ordinary board, its nose 7 degrees up, along the wave with the toes' side to it, leaning `toes` degrees that way. */
const board = (toes: number, heading = -80): BoardNow => ({ climb: 0, heading: heading * DEG, points: heading * DEG, nose: 7, lean: -toes, out: 0, legs: 0.6, hang: 0 });
/** The board held at `deep` degrees, shaking by `shake`, comes back from 1 s on within `lasts` s (a recorded ride: 35 to none in 0.35 s), to `to`. */
const lean = (t: number, { deep = 35, lasts = 0.35, to = 0, shake = 0 }) => deep + (to - deep) * smooth((t - 1) / lasts) + shake * Math.sin(2 * Math.PI * 2 * t);
function play({ rate = 60, heading = -80, stick = (t: number) => (t < 0.8 ? 1 : 0), until = 4, ...way }: { rate?: number; heading?: number; stick?: (t: number) => number; until?: number; deep?: number; lasts?: number; to?: number; shake?: number } = {}) {
  const low = new LowTurn();
  low.reset(0);
  return Array.from({ length: Math.round(until * rate) }, (_, n) => {
    const t = n / rate;
    low.update(t, board(lean(t, way), heading), stick(t));
    return { t, arms: low.arms, lets: low.lets, head: low.head };
  });
}
const most = (ride: ReturnType<typeof play>) => Math.max(...ride.map(({ arms }) => arms));
const when = (ride: ReturnType<typeof play>, share: number) => ride.find(({ arms }) => arms >= share)?.t ?? Number.NaN;

describe('the way out of the low turn', () => {
  it('begins as the board begins to come back, is wide as it is level, and is over by itself', () => {
    const ride = play();
    // The board is a tenth of its way back at 1.07 s, half at 1.18.
    expect(when(ride, 0.1)).toBeGreaterThan(1.02);
    expect(when(ride, 0.1)).toBeLessThan(1.16);
    expect(when(ride, 0.5)).toBeLessThan(1.26);
    expect(most(ride)).toBeGreaterThan(0.85);
    const at = ride.find(({ arms }) => arms === most(ride))!.t;
    expect(at).toBeLessThan(1.5);
    for (const { t, arms } of ride) if (t > at + 1.3) expect(arms).toBeLessThan(0.1);
    // Up once and down once.
    ride.slice(1).forEach(({ t, arms }, i) => { if (t < at) expect(arms).toBeGreaterThanOrEqual(ride[i].arms - 0.01); else expect(arms).toBeLessThanOrEqual(ride[i].arms + 0.01); });
  });
  it('is nothing while the turn is held, the board shaking by 2 degrees, whatever the stick does', () => {
    for (const stick of [() => 1, () => 0, (t: number) => (t % 0.5 < 0.25 ? 1 : 0)]) for (const { t, arms } of play({ shake: 2, stick })) if (t > 0.2 && t < 0.95) expect(arms).toBeLessThan(0.03);
    // Still asked for, the board only eases off a little.
    expect(most(play({ to: 24, lasts: 0.8, stick: () => 1 }))).toBeLessThan(0.05);
  });
  it('a hand leaves the water as the turn is let go, not while it is held', () => {
    const ride = play();
    for (const { t, lets } of ride) if (t > 0.5 && t < 0.8) expect(lets).toBeLessThan(0.01);
    expect(ride.find(({ t }) => t >= 1)!.lets).toBeGreaterThan(0.7);
    for (const { t, lets } of play({ heading: 60 })) expect(lets, `at ${t}`).toBeLessThan(0.01);
  });
  it('is as big as the turn was', () => {
    const [small, middle, whole] = [10, 20, 35].map((deep) => most(play({ deep })));
    expect(small).toBeLessThan(0.05);
    expect(middle).toBeGreaterThan(0.2);
    expect(middle).toBeLessThan(0.7 * whole);
  });
  it('is only out of a turn with the toes to the wave', () => {
    for (const heading of [0, 60, 100]) expect(most(play({ heading }))).toBeLessThan(0.01);
    for (const heading of [-70, -90, -140]) expect(most(play({ heading }))).toBeGreaterThan(0.85);
  });
  it('is the same at 60, 30 and 20 pictures a second, and with one late picture', () => {
    const fine = play({ rate: 240 });
    for (const rate of [60, 30, 20]) {
      const ride = play({ rate });
      expect(Math.abs(when(ride, 0.5) - when(fine, 0.5))).toBeLessThan(1 / rate + 0.02);
      for (const { t, arms } of ride) expect(Math.abs(arms - fine[Math.round(t * 240)].arms)).toBeLessThan(0.09);
    }
    const late = new LowTurn();
    late.reset(0);
    let was = 0;
    for (let n = 0; n < 240; n += 1) {
      const t = n / 60;
      if (t > 1.05 && t < 1.2) continue;
      late.update(t, board(lean(t, {})), t < 0.8 ? 1 : 0);
      if (t >= 1.2 && was === 0) was = late.arms;
    }
    expect(Math.abs(was - fine[288].arms)).toBeLessThan(0.15);
  });
  it('the head goes with a turn to the other side at once; the arms fade', () => {
    const on = play();
    const over = play({ stick: (t) => (t < 0.8 ? 1 : t < 1.3 ? 0 : -1) });
    const at = (ride: ReturnType<typeof play>, t: number) => ride[Math.round(t * 60)];
    expect(at(over, 1.6).head).toBeLessThan(0.3 * at(on, 1.6).head);
    expect(at(over, 1.6).arms).toBeCloseTo(at(on, 1.6).arms, 6);
  });
});

inBothRests('the upper body on its way out of the low turn', (REST) => {
  type Hold = Partial<HeldInput>;
  /** R2 and the toes from 0.2 s, let go at 1.2, the board after it. `next`: what is held from 1.7 s. */
  function ride(next: Hold, { stance = 'regular' as 'regular' | 'goofy', on = true } = {}) {
    const body = new BodyMoves();
    const way = stance === 'regular' ? 1 : -1;
    return Array.from({ length: 240 }, (_, n) => {
      const t = n / 60;
      const toes = 35 * (smooth((t - 0.4) / 0.6) - smooth((t - 1.4) / 0.35));
      const b = board(toes);
      const held: Hold = t > 0.2 && t < 1.2 ? { compress: 1, stick: -way } : t > 1.7 ? { ...next, stick: way * (next.stick ?? 0) } : {};
      const pose = structuredClone(body.update(t, { stick: 0, crouch: 0, compress: 0, ...held, board: on ? { ...b, heading: way * b.heading, points: way * b.points } : undefined }, stance));
      return { t, pose, all: channelsOf(pose) };
    });
  }
  const at = (frames: ReturnType<typeof ride>, t: number) => frames[Math.round(t * 60)].pose;

  it('opens both arms along the board, the rear one to the tail, and the head stays up the wave', () => {
    const pose = at(ride({}), 1.75);
    expect(pose.rear.nose).toBeLessThan(-52);
    expect(Math.abs(pose.rear.toes)).toBeLessThan(30);
    expect(pose.front.nose).toBeGreaterThan(58);
    expect(pose.look!.share).toBeGreaterThan(0.7);
    expect(pose.look!.yaw).toBeGreaterThan(30);
  });
  it('the rear arm goes back from the start, never out before the chest first', () => {
    for (const { t, pose } of ride({})) if (t > 1.3 && t < 1.9) expect(pose.rear.toes).toBeLessThan(35);
  });
  it('ends as the surfer stands anyway, straight on; and nothing jumps with the next turn at once', () => {
    const on = ride({});
    channelsOf(REST).forEach((v, i) => expect(on.at(-1)!.all[i]).toBeCloseTo(v, i < 14 ? 0 : 1));
    for (const next of [{}, { compress: 1, stick: 1 }, { compress: 1, stick: -1 }, { stick: 1 }]) {
      const frames = ride(next);
      // Both arms by their hands, a share of the arm: under a quarter of it in a picture.
      const hand = ({ nose, toes, reach }: { nose: number; toes: number; reach: number }) => { const a = Math.hypot(nose, toes) || 1e-9; const s = Math.sin(a * DEG); return [(reach * s * nose) / a, -reach * Math.cos(a * DEG), (reach * s * toes) / a]; };
      for (const part of ['front', 'rear'] as const) frames.slice(1).forEach(({ t, pose }, i) => {
        const [a, b] = [hand(frames[i].pose[part]), hand(pose[part])];
        if (t > 1.25) expect(Math.hypot(...a.map((x, k) => x - b[k])), `${JSON.stringify(next)} ${part} at ${t.toFixed(2)}`).toBeLessThan(0.25);
      });
    }
  });
  it('is the same for a goofy surfer, and nothing where the board is not known', () => {
    const [regular, goofy] = [ride({}), ride({}, { stance: 'goofy' })];
    regular.forEach((f, i) => f.all.forEach((v, k) => expect(goofy[i].all[k]).toBeCloseTo(v, 9)));
    expect(at(ride({}, { on: false }), 1.75).rear.toes).toBeGreaterThan(40);
  });
});
