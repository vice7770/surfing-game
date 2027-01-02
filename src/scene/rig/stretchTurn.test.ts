import { describe, expect, it } from 'vitest';
import { POSES, type BodyPose } from './bodyMoves';
import type { BoardNow } from './lipTurn';
import { turnStretchSwitch } from './stanceBlend';
import { StretchTurn } from './stretchTurn';

const DEG = Math.PI / 180;
/** A long turn back, as the drawing sees it: `side` 1 toward the heels, -1 toward the toes; the nose from along the wave past the beach in `lasts` s, the board `most` degrees over. */
function turn({ side = 1, stick = 1, most = 40, lasts = 2.4, hz = 60, lets = Infinity, leaves = 1, top = 0, nose = (_at: number): number => 0 } = {}) {
  const moves = new StretchTurn(), rows: { t: number; at: number; lean: number; share: number; pose: BodyPose }[] = [];
  for (let n = 0; n <= 4.4 * hz; n += 1) {
    const t = n / hz, u = Math.max(0, Math.min(1, (t - 0.3) / lasts)), lean = most * Math.min(1, u / 0.25, (1 - u) / 0.2), at = -85 + 140 * u;
    const board: BoardNow = { climb: 0, heading: side * at * DEG, points: side * at * DEG, nose: nose(at), lean: side * lean, out: 0, legs: 0.9, hang: 0 };
    if (n === 0) moves.reset(t);
    moves.update(t, board, -side * (t > 0.2 && t < lets && t < 0.3 + 0.8 * lasts ? stick : 0), leaves, top);
    const pose = structuredClone(POSES.normal);
    moves.apply(pose);
    rows.push({ t, at, lean, share: moves.share, pose });
  }
  return rows;
}
const up = ({ nose, toes }: { nose: number; toes: number }) => Math.hypot(nose, toes);
/** An arm's direction. */
const way = ({ nose, toes }: { nose: number; toes: number }) => { const a = Math.hypot(nose, toes), s = a < 1e-9 ? 0 : Math.sin(a * DEG) / a; return [nose * s, -Math.cos(a * DEG), toes * s]; };
const near = (rows: ReturnType<typeof turn>, at: number) => rows.reduce((a, b) => (Math.abs(b.at - at) < Math.abs(a.at - at) ? b : a));

describe('the long turn back, stretched', () => {
  it('toward the heels the rear arm goes over and the front one down to the water, then the front one is thrown out where the board goes', () => {
    const rows = turn(), first = near(rows, -50), then = near(rows, 20);
    expect(first.share).toBeGreaterThan(0.95);
    expect(up(first.pose.rear)).toBeGreaterThan(100);
    expect(up(first.pose.front)).toBeLessThan(45);
    expect(first.pose.trunk.toes).toBeLessThan(-15);
    expect(up(then.pose.front)).toBeGreaterThan(75);
    expect(then.pose.front.toes).toBeLessThan(-70);
    for (const { pose } of [first, then]) {
      expect(pose.front.reach).toBeGreaterThan(0.97);
      expect(pose.rear.reach).toBeGreaterThan(0.85);
    }
  });

  it('toward the heels both arms have a moment before that: the front one long ahead, clear of the knee, the rear one up over the head', () => {
    const rows = turn({ lasts: 3.6 }), begun = near(rows, -77), first = near(rows, -50);
    expect(begun.pose.front.nose).toBeGreaterThan(40);
    expect(first.pose.front.nose).toBeLessThan(5);
    expect(first.pose.front.toes).toBeLessThan(-35);
    const highest = Math.max(...rows.filter(({ at }) => at < -55).map(({ pose }) => way(pose.rear)[1]));
    expect(highest).toBeGreaterThan(0.65);
    expect(highest).toBeGreaterThan(way(first.pose.rear)[1] + 0.05);
  });

  it('toward the toes the front arm is level ahead, then up and out on the other side, the rear one straight down to the water', () => {
    const rows = turn({ side: -1 }), first = near(rows, -66), then = near(rows, 10);
    expect(first.pose.front.nose).toBeGreaterThan(50);
    expect(then.pose.front.toes).toBeLessThan(-90);
    for (const { pose } of [first, then]) expect(up(pose.rear)).toBeLessThan(45);
    expect(up(then.pose.rear)).toBeLessThan(30);
  });

  it('is the same again in a second turn soon after the first, and no arm jumps between them', () => {
    for (const side of [1, -1]) {
      const moves = new StretchTurn(), rows: { t: number; pose: BodyPose }[] = [];
      // Round in 2 s, back the other way in 1.2 s, and round again.
      for (let n = 0; n <= 5.6 * 60; n += 1) {
        const t = n / 60, [u, back] = t < 2.2 ? [Math.max(0, (t - 0.2) / 2), false] : t < 3.4 ? [(t - 2.2) / 1.2, true] : [Math.min(1, (t - 3.4) / 2), false];
        const at = back ? 55 - 140 * u : -85 + 140 * u, over = (back ? -24 : 40) * Math.min(1, u / 0.25, (1 - u) / 0.2);
        const board: BoardNow = { climb: 0, heading: side * at * DEG, points: side * at * DEG, nose: 0, lean: side * over, out: 0, legs: 0.9, hang: 0 };
        if (n === 0) moves.reset(t);
        moves.update(t, board, -side * (t < 0.1 || u > 0.85 ? 0 : back ? -0.9 : 1), 1, 0);
        const pose = structuredClone(POSES.normal);
        moves.apply(pose);
        rows.push({ t, pose });
      }
      const turned = (a: readonly number[], b: readonly number[]) => Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) / DEG;
      for (const arm of ['front', 'rear'] as const) {
        for (let t = 0.7; t < 1.8; t += 0.1) expect(turned(way(rows[Math.round(t * 60)].pose[arm]), way(rows[Math.round((t + 3.2) * 60)].pose[arm]))).toBeLessThan(12);
        for (let n = 1; n < rows.length; n += 1) expect(turned(way(rows[n - 1].pose[arm]), way(rows[n].pose[arm]))).toBeLessThan(14);
      }
    }
  });

  it('is nothing in a gentle turn, and less in a smaller one', () => {
    for (const side of [1, -1]) {
      expect(Math.max(...turn({ side, stick: 0.5, most: 24 }).map((row) => row.share))).toBeLessThan(0.02);
      expect(Math.max(...turn({ side, most: 14 }).map((row) => row.share))).toBeLessThan(Math.max(...turn({ side }).map((row) => row.share)));
    }
  });

  it('goes on with the stick let go while the board comes round, and is home as it is flat', () => {
    for (const side of [1, -1]) {
      const rows = turn({ side, lets: 1.2 });
      expect(near(rows, 15).share).toBeGreaterThan(0.9);
      expect(rows.at(-1)!.share).toBe(0);
    }
  });

  it('does nothing where the Snap or a turn at the top has the body, and in a low turn', () => {
    expect(Math.max(...turn({ leaves: 0 }).map((row) => row.share))).toBe(0);
    const low = new StretchTurn();
    low.reset(0);
    for (let n = 0; n < 120; n += 1) low.update(n / 60, { climb: 0, heading: (-n * DEG), points: -n * DEG, nose: 0, lean: -Math.min(40, n), out: 0, legs: 0.9, hang: 0 }, 1, 1);
    expect(low.share).toBe(0);
  });

  it('takes a turn the wave lifts a little, leaves one that begins steep to the turn at the top, and gives back one that gets steep', () => {
    const most = (rows: ReturnType<typeof turn>) => Math.max(...rows.map((row) => row.share));
    for (const side of [1, -1]) {
      expect(most(turn({ side, top: 1, nose: () => 8 }))).toBeGreaterThan(0.95);
      expect(most(turn({ side, top: 1, nose: () => 15 }))).toBeLessThan(0.02);
      const later = turn({ side, top: 1, nose: (at) => (at < -20 ? 6 : 27) });
      expect(near(later, -25).share).toBeGreaterThan(0.9);
      expect(near(later, 20).share).toBeLessThan(0.1);
    }
  });

  it('turns no arm by more than 40 degrees from one picture to the next, at 60, 30 and 20 a second, in today’s slow turn and a quick one', () => {
    for (const side of [1, -1]) for (const hz of [60, 30, 20]) for (const [lasts, most] of [[2.4, 40], [1.3, 58]]) {
      const rows = turn({ side, hz, lasts, most });
      for (const arm of ['front', 'rear'] as const) rows.slice(1).forEach((row, i) => {
        const [a, b] = [way(rows[i].pose[arm]), way(row.pose[arm])];
        expect(Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) / DEG).toBeLessThan(40);
      });
    }
  });
});

describe('?turnStretch=long', () => {
  it('is off without its word, and with the dev tools off', () => {
    expect(turnStretchSwitch('?turnStretch=long')).toEqual({ turnStretch: 'long' });
    for (const search of ['', '?turnStretch=off', '?turnStretch=']) expect(turnStretchSwitch(search)).toEqual({});
    expect(turnStretchSwitch('?turnStretch=long', false)).toEqual({});
  });
});
