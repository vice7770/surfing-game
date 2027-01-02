/**
 * Dev only: the bench of the long turns (`stability/wall-glide/tools/ride.ts`, its env as there) with a surfer who goes toward the front foot on purpose in the
 * second half of a turn back: ASK m forward of where they stand, from the moment the nose is ASK_FROM degrees off the wave's line toward the beach
 * (default 45) and still turning, until it has come to rest. On the road the Snap uses toward the tail (`StandingBody.goPlace`: a spring of 9 a second,
 * no swing). A question to the water, not a change of the game: nothing of this is in `src/`. ASK=0 is today, to the last digit.
 */
import { Vector3 } from 'three';
import { StandingBody } from '../../../../src/physics/standingBody';

const ask = Number(process.env.ASK ?? 0), from = Number(process.env.ASK_FROM ?? 45), DEG = 180 / Math.PI;
let steps = 0, most = 0;
// Said at the end, so that a run whose ask never came can't pass for one without effect.
process.on('exit', () => console.log(`asked ${ask} m from ${from} deg: ${steps} steps, at most ${most.toFixed(3)} m`));
if (ask !== 0) {
  const body = StandingBody.prototype as any, prepare = body.prepare, nose = new Vector3(), ways = new WeakMap<object, { nose: number; rate: number; place: number; pace: number }>();
  body.prepare = function asked(h: number, ...rest: any[]) {
    nose.set(0, 0, 1).applyQuaternion(rest[5]);
    // 0 along the wave, -90 straight to the beach, -180 back to the white water.
    const at = Math.atan2(-nose.z, -nose.x) * DEG, way = ways.get(this) ?? { nose: at, rate: 0, place: 0, pace: 0 };
    ways.set(this, way);
    const step = ((at - way.nose + 540) % 360) - 180;
    way.nose = at; way.rate += (step / h - way.rate) * (1 - Math.exp(-h / 0.1));
    const beyond = at > 90 ? at - 360 : at, goal = beyond < -from && way.rate < -25 ? ask : 0;
    if (goal !== 0) steps += 1;
    way.pace += (81 * (goal - way.place) - 18 * way.pace) * h; way.place += way.pace * h; most = Math.max(most, Math.abs(way.place));
    if (Math.abs(way.place) < 1e-4 && goal === 0) return prepare.call(this, h, ...rest);
    const was = [this.goPlace, this.goPace];
    this.goPlace += way.place; this.goPace += way.pace;
    prepare.call(this, h, ...rest);
    [this.goPlace, this.goPace] = was;
  };
}
