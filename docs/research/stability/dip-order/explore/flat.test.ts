// 3.8q development (3.8n's flat.test.ts, the arms changed): the dip's timeline on 3.8c's flat-water drive (8.5 m/s, the stance from 0.2 s, the stick 1.0-2.0 s), every
// arm and stance; rows to <scratch>/38n/explore/flat.jsonl. Not Canyon; read before the registration (disclosed there).
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { it } from 'vitest';
import { AttachedRider, type AttachedRiderOptions } from '../../../../../src/physics/AttachedRider';
import { BoardBody } from '../../../../../src/physics/BoardBody';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';

const STEP = 1 / 60;
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', legTwist: 'braced', flows: 'three' };
const DIR = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38q/explore';
const OUT = `${DIR}/${process.env.FLAT_OUT ?? 'flat'}.jsonl`;
const SPEED = Number(process.env.FLAT_SPEED ?? 8.5);
const STICK = Number(process.env.FLAT_STICK ?? 1.0);

it('flat-water dip timeline', () => {
  mkdirSync(DIR, { recursive: true });
  writeFileSync(OUT, '');
  for (const arm of [undefined, 'sink', 'sink-rail', 'sink-half', 'on', 'on-fast'] as const) {
    for (const stance of ['none', 'compress', 'crouch'] as const) {
      const board = new BoardBody();
      board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, SPEED));
      const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...(arm ? { turnDip: arm } : {}) });
      board.attach(rider);
      const water = new PlaneWater();
      for (let i = 0; i < 18; i += 1) board.step(STEP, water);
      const rd = rider as never as Record<string, any>;
      for (let n = 0; n < Math.round(3.5 / STEP) && rider.attached; n += 1) {
        const t = n * STEP;
        Object.assign(rider, { steer: t >= 1.0 && t < 1.0 + STICK ? 1 : 0, ...(stance === 'none' ? {} : { [stance]: t >= 0.2 ? 1 : 0 }) });
        board.step(STEP, water);
        const fwd = new Vector3(0, 0, 1).applyQuaternion(board.orientation);
        const up = new Vector3(0, 1, 0).applyQuaternion(board.orientation);
        appendFileSync(OUT, `${JSON.stringify({
          arm: arm ?? 'off', stance, t: +t.toFixed(4), rest: rd.leg.rest, ext: rd.leg.extension, held: rd.heldDepth, clock: rd.dipClock,
          share: rd.dipProbe.share, k: rd.dipProbe.k, low: rd.dipProbe.low, vS: rd.leanProbe.speedThrough, hdg: Math.atan2(fwd.x, fwd.z) * 180 / Math.PI, roll: Math.asin(Math.max(-1, Math.min(1, up.x))) * 180 / Math.PI,
          bank: rd.bank.angle * 180 / Math.PI, ask: rd.leanAsked * 180 / Math.PI, load: rd.legLoad, v: Math.hypot(board.velocity.x, board.velocity.z), at: rider.attached ? 1 : 0,
        })}\n`);
      }
    }
  }
});
