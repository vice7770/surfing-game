// 3.8m: the roll-plant steady turn with the switch off and on (the water-physics advisor's `rollwet-lab.ts`, 3.8m, read
// through this folder's `plant.ts`; RAILWET=on for the switch, in place of its WOBBLE.rollWet). The board with the rigid
// point rider (73 kg) on flat water; the speed held; the rail reached at RAMP deg/s and then held, with the yaw and the
// slip free, TRIM s; the last 2 s read: the turn per degree of rail (deg/s per deg), G = |v r| / (g tan rail), the lean that
// turn supports (atan(v r / g)), the skid, pitch and draft, the yaw rate's peak to peak over those 2 s (rad/s), the wetted
// area, and the water's righting moment about the deck under the rider (−K about the deck point (0, 0.07, −0.30), the
// lab's `Kdeck`, every water part and the foils), N·m. One JSON line per (speed, rail) to OUT.
//   RAILWET=on|off SPEEDS=6,7,8,9 RAILS=20,30,40,45 TRIM=8 RAMP=80
import { appendFileSync } from 'node:fs';
import { it } from 'vitest';
import { Vector3 } from 'three';
import { DEG, Flat, G, GROUPS, Lab, PARTS, STEP, euler, r, sum } from './plant';

const env = process.env;
const SPEEDS = (env.SPEEDS ?? '6,7,8,9').split(',').map(Number);
const RAILS = (env.RAILS ?? '20,30,40,45').split(',').map(Number);
const TRIM = Number(env.TRIM ?? 8);
const RAMP = Number(env.RAMP ?? 80);
const DECK = { x: 0, y: 0.07, z: -0.30 };
const water = new Flat();
const mean = (xs: number[]) => xs.reduce((a, x) => a + x, 0) / Math.max(1, xs.length);
const spread = (xs: number[]) => (xs.length ? Math.max(...xs) - Math.min(...xs) : 0);
function emit(line: unknown): void {
  if (env.OUT) appendFileSync(env.OUT, `${JSON.stringify(line)}\n`);
  else process.stdout.write(`${JSON.stringify(line)}\n`);
}

it('the steady turn at a held rail, the switch off or on', () => {
  for (const v of SPEEDS) for (const rail of RAILS) {
    const lab = new Lab(water, 'point');
    lab.place(v);
    lab.hold = { speed: v, roll: 0, yawRate: 0, slip: 0 };
    for (let i = 0; i < Math.round(2.5 / STEP); i += 1) lab.frame();
    const m = Math.ceil(rail / RAMP / STEP);
    for (let i = 1; i <= m; i += 1) { lab.hold = { speed: v, roll: Math.min(rail, RAMP * i * STEP) / DEG }; lab.frame(); }
    lab.hold = { speed: v, roll: rail / DEG };
    const n = Math.round(TRIM / STEP);
    const yaw: number[] = []; const slip: number[] = []; const pitch: number[] = []; const draft: number[] = []; const area: number[] = [];
    const K: number[] = []; const Kp: number[] = []; const lift: number[] = [];
    let bad = false;
    for (let i = 0; i < n; i += 1) {
      const book = lab.frame();
      const rd = lab.read();
      const d = euler(lab.board.orientation).heading - Math.atan2(lab.board.velocity.x, lab.board.velocity.z);
      const s = d - 2 * Math.PI * Math.round(d / (2 * Math.PI));
      if (!Number.isFinite(rd.yawRate) || rd.draft > 1 || Math.abs(s * DEG) > 30) { bad = true; break; }
      if (i >= n - Math.round(2 / STEP)) {
        yaw.push(rd.yawRate); pitch.push(rd.pitch); draft.push(rd.draft); slip.push(s);
        area.push((lab.board as any).wettedArea);
        lift.push(Math.max(...(lab.board as any).wetLift));
        const { fwd } = lab.axes();
        const deck = lab.board.toWorld(DECK as any, new Vector3());
        const arm = lab.board.centerOfMass.clone().sub(deck);
        const at = (g: readonly any[]) => { const F = sum(book.force, g as any); const M = sum(book.moment, g as any); return M.clone().add(arm.clone().cross(F)).dot(fwd); };
        K.push(at(PARTS)); Kp.push(at(GROUPS.pressure));
      }
    }
    if (bad) { emit({ railWet: env.RAILWET === 'on', v, rail, lost: true }); continue; }
    const r0 = mean(yaw);
    const sr = Math.sign(rail) || 1;
    emit({
      railWet: env.RAILWET === 'on', v, rail,
      degPerSecPerDeg: r((Math.abs(r0) * DEG) / rail, 3), yawDegS: r(Math.abs(r0) * DEG, 2),
      G: r(Math.abs(v * r0) / (G * Math.tan(rail / DEG)), 3), leanSupportedDeg: r(Math.atan(Math.abs(v * r0) / G) * DEG, 2),
      skidDeg: r(mean(slip) * DEG, 2), pitch: r(mean(pitch), 2), draft: r(mean(draft), 4), yawPP: r(spread(yaw), 3),
      wetArea: r(mean(area), 4), liftMax: r(mean(lift), 4),
      rightingDeck: r(-sr * mean(K), 2), rightingPressDeck: r(-sr * mean(Kp), 2),
    });
  }
});
