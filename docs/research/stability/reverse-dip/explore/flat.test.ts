// 3.8r: flat water (PlaneWater, 10 m/s), the unit test's harness, before any Canyon row. A turn of TURN s with the full
// stick from 0.5 s, then the other side for TURN s; each arm of `?reverseDip` against off; per frame the leg's rest and
// target, the leg's force (the feet's load), the body's bank and the board's roll and heading, the lean asked and the probe.
// Writes <scratch>/38r/explore/<stance>-<arm>.jsonl. Run: npx vitest run --config docs/research/stability/reverse-dip/vitest.probe.config.ts
import { writeFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { it } from 'vitest';
import { AttachedRider, type AttachedRiderOptions } from '../../../../../src/physics/AttachedRider';
import { BoardBody } from '../../../../../src/physics/BoardBody';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';

const OUT = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38r/explore';
const STEP = 1 / 60;
const HIS: AttachedRiderOptions = { rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', deepen: 'on', plantFloor: '6', flows: 'three', legTwist: 'braced' };
const TURN = Number(process.env.TURN ?? 0.75);
type Any = Record<string, any>;

function ride(stance: string, arm?: 'sink' | 'sink-pace' | 'up-pace'): string[] {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, 10));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...HIS, ...(arm ? { reverseDip: arm } : {}) });
  board.attach(rider);
  const water = new PlaneWater();
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  const rows: string[] = [];
  let h0 = NaN;
  for (let n = 0; n < Math.round((0.5 + 2 * TURN + 1.5) / STEP) && rider.attached; n += 1) {
    const t = n * STEP;
    const steer = t >= 0.5 && t < 0.5 + TURN ? 1 : t >= 0.5 + TURN && t < 0.5 + 2 * TURN ? -1 : 0;
    const on = t >= 0.2 ? 1 : 0;
    Object.assign(rider, { steer, compress: stance === 'compress' ? on : 0, crouch: stance === 'crouch' ? on : 0 });
    board.step(STEP, water);
    const rd = rider as unknown as Any;
    const fwd = new Vector3(0, 0, 1).applyQuaternion(board.orientation);
    const hdg = Math.atan2(fwd.x, fwd.z) * 180 / Math.PI;
    if (Number.isNaN(h0)) h0 = hdg;
    rows.push(JSON.stringify({ t: +t.toFixed(4), st: steer, lr: +rd.leg.rest.toFixed(4), lf: +rd.leg.force.toFixed(1), lL: +rd.legLoad.toFixed(1),
      yd: +(rd.yawDepth ?? 0).toFixed(4), bank: +(rd.bank.angle * 57.2958).toFixed(2), ask: +(rd.leanAsked * 57.2958).toFixed(2), hdg: +(hdg - h0).toFixed(2),
      v: +board.velocity.length().toFixed(2), rp: { ...rd.reverseDipProbe }, att: rider.attached ? 1 : 0 }));
  }
  return rows;
}

it('flat water: the arms against off', () => {
  for (const stance of ['none', 'compress', 'crouch']) {
    for (const arm of [undefined, 'sink', 'sink-pace', 'up-pace'] as const) {
      const rows = ride(stance, arm);
      writeFileSync(`${OUT}/${stance}-${arm ?? 'off'}-${TURN}.jsonl`, rows.join('\n') + '\n');
    }
  }
});
