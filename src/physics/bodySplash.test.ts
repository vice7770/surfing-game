import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createBoardSpraySheet } from './boardSpray';
import { BODY_SHEETS, bodySplashes } from './bodySplash';
import { DetachedSurfer, type BodyWaterField } from './DetachedSurfer';
import { FallMuscles } from './fallMuscles';

const STEP = 1 / 60;
const still: BodyWaterField = { sampleAt: (_p, out) => { out.surfaceY = 0; out.bedY = -20; out.wet = true; out.outsideDomain = false; out.breaking = 0; out.voidFraction = 0; out.flow.set(0, 0, 0); } };
/** A body dropped flat from 1.5 m up at `level` m/s; the water thrown and the water's push over the first half second. */
function drop(level: number, muscles = true) {
  const surfer = new DetachedSurfer(), sheets = Array.from({ length: BODY_SHEETS }, createBoardSpraySheet);
  if (muscles) surfer.muscles = new FallMuscles();
  expect(surfer.nodes.length).toBe(BODY_SHEETS);
  surfer.start({ center: new Vector3(0, 1.5, 0), orientation: new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2), velocity: new Vector3(0, -1, level), angularVelocity: new Vector3() });
  let litres = 0, thrown = 0, pushed = 0, highest = 0, on = 0, after = 0;
  for (let t = 0; t < 2; t += STEP) {
    surfer.step(STEP, still, { stroke: false, steer: 0 });
    const n = bodySplashes(surfer, sheets);
    if (t < 1.1) pushed += surfer.lastForces.drag.length() * STEP;
    // No rail and no tear: the page throws it as drops, with no curtain and no line on the water.
    for (const s of sheets.slice(0, n)) if (s.side !== 0 || s.breakup !== 0) throw new Error('a body has no rail');
    // At every speed, down to nearly none: the drops do not leave the water all together (the water is still here, so these are the throws themselves).
    for (const s of sheets.slice(0, n)) if (!(s.foreVY > 0 && s.aftVY < 0.2 * s.foreVY)) throw new Error('all of it as fast');
    for (const s of sheets.slice(0, n)) { const kg = s.flux * STEP; litres += kg; thrown += kg * Math.hypot(s.vx, s.vy, s.vz); highest = Math.max(highest, s.vy); on += kg * s.vz; if (t > 1.5) after += kg; }
  }
  return { litres, thrown, pushed, highest, on, after };
}

describe('the water a falling body throws up', () => {
  it("leaves with the push that stops the body at the surface, up and on the body's way", () => {
    const { litres, thrown, pushed, highest, on, after } = drop(6);
    expect(litres).toBeGreaterThan(20);
    expect(litres).toBeLessThan(200);
    // Not all of the push is at the surface, some comes once the parts are under; and what is thrown leaves with 0.6 of it in the middle.
    expect(thrown).toBeGreaterThan(0.3 * pushed);
    expect(thrown).toBeLessThan(1.1 * pushed);
    expect(highest).toBeGreaterThan(3);
    expect(on).toBeGreaterThan(0);
    expect(after).toBeLessThan(0.05 * litres);
  });

  it('is less for a slower fall, and none without muscles', () => {
    expect(drop(0).litres).toBeLessThan(drop(8).litres);
    expect(drop(6, false).litres).toBe(0);
  });
});
