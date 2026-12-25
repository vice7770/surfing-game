import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { BACK, NECK, backBend, neckLook } from './backShape';
import { backShapeSwitch } from './stanceBlend';

const DEG = 180 / Math.PI;

describe('the back\'s curve (`?backShape=human`)', () => {
  // The owner's clips 42, 52, 53 and 54 from the side, riding: the fold between the trunk and the thighs, and the back's whole bend, degrees.
  const READ: [number, number][] = [
    [117, 42], [69, 22], [66, 10], [74, 31], [98, 40], [80, 27], [93, 22], [95, 16], [95, 26], [104, 38], [99, 32], [143, 58],
    // Going straight in a normal stance, and up out of it.
    [61, 28], [62, 40], [66, 25], [93, 43], [102, 42], [123, 47], [98, 40], [86, 44],
  ];
  const off = (list: [number, number][]) => list.map(([fold, bend]) => backBend(fold) - bend);
  const mean = (list: number[]) => list.reduce((sum, x) => sum + x, 0) / list.length;

  it('is as round as the surfers\' in the clips, within 10 degrees (one standard deviation), and no flatter where they stand up more', () => {
    expect(Math.sqrt(mean(off(READ).map((x) => x * x)))).toBeLessThan(10);
    expect(Math.abs(mean(off(READ)))).toBeLessThan(3);
    expect(Math.abs(mean(off(READ.filter(([fold]) => fold < 85))))).toBeLessThan(5);
  });

  it('is the body\'s own upright, grows without a step and has an end', () => {
    expect(backBend(-20)).toBe(0);
    expect(backBend(0)).toBe(0);
    for (let fold = 0; fold < 180; fold += 1) {
      const more = backBend(fold + 1) - backBend(fold);
      expect(more).toBeGreaterThan(0);
      expect(more).toBeLessThanOrEqual(BACK.share + 1e-9);
    }
    expect(backBend(180)).toBeLessThan(BACK.most);
  });

  it('is read from the address, with the dev tools on', () => {
    expect(backShapeSwitch('?backShape=human')).toEqual({ backShape: 'human' });
    expect(backShapeSwitch('?backShape=human', false)).toEqual({});
    expect(backShapeSwitch('?backShape=on')).toEqual({});
    expect(backShapeSwitch('')).toEqual({});
  });
});

describe('the neck and the head together', () => {
  const turned = (axis: Vector3, degrees: number) => new Quaternion().setFromAxisAngle(axis.normalize(), degrees / DEG);
  const left = new Vector3(1, 0, 0), up = new Vector3(0, 1, 0), ahead = new Vector3(0, 0, 1);

  it('look where they are told within what they can', () => {
    for (const look of [turned(up.clone(), 40), turned(left.clone(), -30), turned(left.clone(), 25), turned(ahead.clone(), 15), turned(up.clone(), 50).multiply(turned(left.clone(), -20))]) {
      expect(neckLook(look.clone(), new Quaternion()).angleTo(look) * DEG).toBeLessThan(0.01);
    }
  });

  it('and no further, however far they are told to', () => {
    for (let a = 0; a <= 175; a += 5) {
      expect(neckLook(turned(up.clone(), a), new Quaternion()).angleTo(new Quaternion()) * DEG).toBeLessThanOrEqual(NECK.twist);
      expect(neckLook(turned(left.clone(), -a), new Quaternion()).angleTo(new Quaternion()) * DEG).toBeLessThanOrEqual(NECK.back);
      expect(neckLook(turned(ahead.clone(), a), new Quaternion()).angleTo(new Quaternion()) * DEG).toBeLessThanOrEqual(NECK.side);
    }
    // Turned, bent back and to a side at once: all of it together has an end too.
    for (let a = 0; a <= 175; a += 5) expect(neckLook(turned(new Vector3(-1, 1, 0.3), a), new Quaternion()).angleTo(new Quaternion()) * DEG).toBeLessThanOrEqual(NECK.whole);
  });
});
