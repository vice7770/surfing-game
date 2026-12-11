import { describe, expect, it } from 'vitest';
import { AttachedRider } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { FACE_GRIP, FACE_RIGHTING_15, FACE_RIGHTING_FLAT, FACE_SLIP_YAW, FACE_SPEEDS, faceRighting, facePictureScales, faceShare } from './facePicture';
import { MEASURED_WATER } from './measuredPicture';
import { DEFAULT_WEIGHTS, PLANT_SPEEDS, SCHEDULE_DEPTHS_DEEP, SCHEDULE_RAILS, SCHEDULE_SPEEDS, plantAt, scheduledDesign, type DesignWeights } from './predictiveBalance';

// Step 3.9q phase 22 (docs/research/stability/held-line/README.md, REGISTRATION.md amendment AE): the face picture's
// scales, where they act, and that below 9 m/s (and with the switch off) every design is today's, bit for bit.
const HIS: DesignWeights = { ...DEFAULT_WEIGHTS, riderBody: 'two', plantFloor: 6 };
const P2: DesignWeights = { ...HIS, picture: 'face' };
const P1: DesignWeights = { ...HIS, picture: 'faceRighting' };
const DEG = Math.PI / 180;
const at = (k: string) => MEASURED_WATER.indexOf(k as (typeof MEASURED_WATER)[number]);

describe('the face picture (3.9q phase 22)', () => {
  it('acts from 9 m/s, not at 8.5 m/s or below, and holds above 12 m/s', () => {
    expect(faceShare(8.5)).toBe(0);
    expect(faceShare(8.75)).toBeCloseTo(0.5, 12);
    expect(faceShare(9)).toBe(1);
    expect(facePictureScales(8.5, 0, 'face')).toBeUndefined();
    expect(facePictureScales(6, 0.1, 'faceRighting')).toBeUndefined();
    expect(facePictureScales(13, 0, 'face')).toEqual(facePictureScales(12, 0, 'face'));
  });

  it('scales the righting x0.85 to 10 deg, the 15 deg row from 15 deg, and the grip only with P2', () => {
    const p2 = facePictureScales(10, 0, 'face')!;
    const p1 = facePictureScales(10, 0, 'faceRighting')!;
    expect(p2[at('rollK')]).toBe(FACE_RIGHTING_FLAT);
    expect(p2[at('slipY')]).toBe(FACE_GRIP);
    expect(p2[at('slipN')]).toBe(FACE_SLIP_YAW);
    expect(p2.filter((_, i) => ![at('rollK'), at('slipY'), at('slipN')].includes(i))).toEqual(new Array(9).fill(1));
    expect(p1[at('rollK')]).toBe(FACE_RIGHTING_FLAT);
    expect(p1.filter((_, i) => i !== at('rollK'))).toEqual(new Array(11).fill(1));
    expect(facePictureScales(10, SCHEDULE_RAILS[1], 'face')![at('rollK')]).toBe(FACE_RIGHTING_FLAT);
    FACE_SPEEDS.forEach((v, i) => {
      expect(faceRighting(v, 15 * DEG)).toBeCloseTo(FACE_RIGHTING_15[i], 12);
      expect(faceRighting(v, 20 * DEG)).toBeCloseTo(FACE_RIGHTING_15[i], 12);
    });
    expect(faceRighting(11, 12.5 * DEG)).toBeCloseTo((FACE_RIGHTING_FLAT + FACE_RIGHTING_15[4]) / 2, 12);
    expect(facePictureScales(11, 15 * DEG, 'face')![at('slipY')]).toBe(FACE_GRIP);
  });

  it('builds the plant with the righting and the grip so scaled', () => {
    const today = plantAt(10, 0.3, { rail: 0 });
    const face = plantAt(10, 0.3, { rail: 0, scales: facePictureScales(10, 0, 'face') });
    expect(face.y.heelRoll).toBeCloseTo(today.y.heelRoll * FACE_RIGHTING_FLAT, 9);
    expect(face.y.heelRoll).toBeCloseTo(PLANT_SPEEDS['10'].roll[2] * FACE_RIGHTING_FLAT, 9);
    expect(face.y.slipSide).toBeCloseTo(today.y.slipSide * FACE_GRIP, 9);
    expect(face.y.heelSide).toBe(today.y.heelSide);
    expect(face.y.heelYaw).toBe(today.y.heelYaw);
    // The yaw rate's own rows are x1, but at the composite they carry the slip's sweep over `ahead` (`boardDerivatives`),
    // so the yaw damping moves with the grip, as 3.6e's and 3.6m's multipliers move it.
    expect(face.y.yawDamping).not.toBe(today.y.yawDamping);
    expect(face.y.rollDamping).toBe(today.y.rollDamping);
  });

  it('leaves every knot below 9 m/s today\'s design bit for bit, and moves the knots from 9 m/s', () => {
    for (const v of SCHEDULE_SPEEDS.filter((s) => s < 9 && s >= 6)) {
      for (const d of [SCHEDULE_DEPTHS_DEEP[0], SCHEDULE_DEPTHS_DEEP[2]]) {
        for (const r of SCHEDULE_RAILS.slice(0, 3)) {
          const a = scheduledDesign(v, d, r, P2), b = scheduledDesign(v, d, r, HIS);
          expect(a.phi).toEqual(b.phi);
          expect(a.k).toEqual(b.k);
          expect(a.l).toEqual(b.l);
        }
      }
    }
    for (const w of [P1, P2]) expect(scheduledDesign(10, 0.3, 0, w).k).not.toEqual(scheduledDesign(10, 0.3, 0, HIS).k);
    expect(scheduledDesign(10, 0.3, 0, P1).k).not.toEqual(scheduledDesign(10, 0.3, 0, P2).k);
  });

  it('reaches the balance only through the switch, and the deep picture keeps its own', () => {
    const weights = (opts: Record<string, unknown>) => (new AttachedRider(new BoardBody().shape, opts as never) as unknown as { predictor?: { weights?: DesignWeights } }).predictor?.weights;
    expect(weights({})?.picture).toBeUndefined();
    expect(weights({ facePicture: 'on' })?.picture).toBe('face');
    expect(weights({ facePicture: 'righting' })?.picture).toBe('faceRighting');
    expect(weights({ facePicture: 'on', deepPicture: 'on' })?.picture).toBe('deep');
    expect(weights({ facePicture: 'off' })?.picture).toBeUndefined();
  });
});
