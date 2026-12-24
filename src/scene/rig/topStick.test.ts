import { describe, expect, it } from 'vitest';
import type { BoardNow } from './lipTurn';
import { TopStick } from './topStick';

const DEG = Math.PI / 180;
const smooth = (x: number) => { const s = Math.max(0, Math.min(1, x)); return s * s * (3 - 2 * s); };
/**
 * A climb straight up and round at the top, 2 s in: the nose up to `nose`, the hips from the wave's side over to the drop's by `hang` degrees and back at 3 s. `side`: 1 the back to the wave (the drop on the toes' side),
 * -1 the chest to it; `dip` degrees less for a moment at 2.56 s. `stick(t)`: what the player holds, + toward the toes.
 */
function play(stick: (t: number) => number, { side = 1, nose = 45, climb = 3.8, hang = 55, rate = 60, shake = 0, dip = 0 }: { side?: 1 | -1; nose?: number; climb?: number; hang?: number; rate?: number; shake?: number; dip?: number } = {}) {
  const top = new TopStick();
  return Array.from({ length: 4 * rate }, (_, n) => {
    const t = n / rate;
    const up = smooth((t - 1.75) / 0.5) - smooth((t - 2.25) / 0.45);
    const board: BoardNow = {
      climb: climb * up, nose: nose * up, heading: side * 90 * DEG, points: side * 90 * DEG, lean: 0, out: 0, legs: 0.7,
      hang: side * (-17 + (17 + hang) * smooth((t - 1.75) / 0.6) - (hang + 10) * smooth((t - 2.7) / 0.5)) + shake * (n % 2 ? 1 : -1)
        - side * dip * (smooth((t - 2.5) / 0.06) - smooth((t - 2.56) / 0.12)),
    };
    return { t, asked: stick(t), held: top.update(t, board, stick(t)) };
  });
}
const first = (ride: ReturnType<typeof play>, way: number) => ride.find(({ held }) => Math.sign(held) === way && held !== 0)?.t ?? Number.NaN;

describe('the turn at the top, whatever the stick says', () => {
  for (const side of [1, -1] as const) {
    it(`${side > 0 ? 'back' : 'chest'} to the wave, the stick held up the wave: goes over as the hips cross to the drop's side, and back as they do`, () => {
      const ride = play((t) => (t > 1 ? -side : 0), { side });
      const at = first(ride, side);
      expect(at).toBeGreaterThan(1.85);
      expect(at).toBeLessThan(2.05);
      for (const { t, held } of ride) if (t > at && t < 2.9) expect(held, `at ${t}`).toBe(side);
      for (const { t, held } of ride) if (t < at || t > 3.3) expect(held, `at ${t}`).toBe(t > 1 ? -side : 0);
    });
    it(`${side > 0 ? 'back' : 'chest'} to the wave, the stick let go on the way up: the same`, () => {
      const at = first(play((t) => (t > 1 && t < 1.8 ? -side : 0), { side }), side);
      expect(at).toBeGreaterThan(1.85);
      expect(at).toBeLessThan(2.05);
    });
    it(`${side > 0 ? 'back' : 'chest'} to the wave: the player's own stick has the word from where it goes over`, () => {
      for (const from of [1.8, 2.1, 2.4]) {
        const ride = play((t) => (t < 1 ? 0 : t < from ? -side : t < 2.6 ? 0.6 * side : 0), { side });
        for (const { t, asked, held } of ride) if (t >= from) expect(held, `${from}, at ${t}`).toBe(asked);
      }
    });
  }
  it('is the stick itself on the face, however far the hips are out, and on a small climb', () => {
    for (const stick of [() => 1, () => -1, () => 0, (t: number) => Math.sin(9 * t)]) for (const [nose, climb] of [[0, 0], [8, 3], [12, 0.6], [45, 0.3]]) {
      for (const { asked, held } of play(stick, { nose, climb })) expect(held).toBe(asked);
    }
    // Up the wave with the hips on its side all along.
    for (const { asked, held } of play((t) => (t > 1 ? -1 : 0), { hang: -17 })) expect(held).toBe(asked);
  });
  it('isn\'t over for a dip of the hips, however few pictures it is seen in', () => {
    // A whole ride by our own surfer: from 31 to 15 degrees and back to 23 within 0.15 s, as the legs take the weight again.
    for (const rate of [60, 30, 20]) for (const { t, held } of play((t) => (t > 1 ? -1 : 0), { rate, dip: 38 })) if (t > 2.1 && t < 2.8) expect(held, `${rate}, at ${t}`).toBe(1);
  });
  it('goes over once and back once, the hips shaking by a degree, at 60, 30 and 20 pictures a second', () => {
    for (const rate of [60, 30, 20]) {
      const ride = play((t) => (t > 1 ? -1 : 0), { rate, shake: 1 });
      expect(ride.filter(({ held }, i) => i > 0 && t(ride[i]) > 1.1 && held !== ride[i - 1].held)).toHaveLength(2);
      expect(Math.abs(first(ride, 1) - first(play((t) => (t > 1 ? -1 : 0), { rate: 240 }), 1))).toBeLessThan(0.06);
    }
  });
});
const t = (f: { t: number }) => f.t;
