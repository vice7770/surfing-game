// 3.8x: the steady turn at a held rail, with the water's force split by direction (REGISTRATION.md §2). The procedure is
// 3.8m's `rollwet.probe.ts` step for step (the same place, tow, ramp, hold and read window), so its G, turn and righting
// columns are 3.8m's; this probe adds, over the same last 2 s:
// - for each group of the ledger (pressure = the planing pressure along each patch's bottom normal, i.e. the dynamic
//   lift; buoyancy = the slab's hydrostatic support; friction; water inertia; radiation; fins; rails): its vertical force
//   over the weight (`v_<g>`), its force toward the turn's centre over W·tan(rail) (`g_<g>`: the group's share of G), and
//   its yaw moment about the centre of mass, + into the turn (`m_<g>`, N·m);
// - the buoyancy's component along the hull's up axis over W (`buoyUp`), and the pressure's own tilt ratio
//   (`pressTilt` = its lateral over its vertical × tan(rail): 1 if it lies along a normal rolled by the rail);
// - `sumG`, the groups' lateral sum over W·tan(rail) (equal to G in a steady turn: the ledger's check);
// and for a lost run, the time it was lost after the hold began and the same split over the last 1 s before it (or the
// whole hold if shorter), with the path's turn rate against the yaw rate.
// Amendment A (REGISTRATION.md §5), added columns and options; the registered procedure is unchanged without them:
// `rise` (G from the path's turn rate at 0.1, 0.25, 0.5, 1, 2 s after the rail is reached, ±0.05 s); TRACE=<frames> the
// lost runs' trace stride (15 as registered); ROLLHOLD=torque the rail reached and held by a PD couple (`Hold.rollTorque`)
// instead of the constraint, G then on the mean roll held (`rollHeld`) and the couple's mean (`couple`, N·m); RIDERZ=<m>
// the point rider's place along the board (−0.30 as registered).
//   ARM=<label> RAILWET=on|off BUOYFRAME=hull BUOYGATE=none SPEEDS=3,4,5,6,7,8,9 RAILS=20,30,40,45 TRIM=8 RAMP=80 OUT=<rows>
import { appendFileSync } from 'node:fs';
import { it } from 'vitest';
import { Vector3 } from 'three';
import { DEG, Flat, G, GROUPS, Lab, PARTS, STEP, euler, r, sum } from './plant';
import { WOBBLE } from '../../../../../src/physics/wobbleKnobs';

const env = process.env;
const SPEEDS = (env.SPEEDS ?? '3,4,5,6,7,8,9').split(',').map(Number);
const RAILS = (env.RAILS ?? '20,30,40,45').split(',').map(Number);
const TRIM = Number(env.TRIM ?? 8);
const RAMP = Number(env.RAMP ?? 80);
const DECK = { x: 0, y: 0.07, z: -0.30 };
const TORQUE = env.ROLLHOLD === 'torque';
const STRIDE = Number(env.TRACE ?? 15);
const RISE = [0.1, 0.25, 0.5, 1, 2];
const NAMES = ['pressure', 'buoyancy', 'friction', 'waterInertia', 'radiation', 'fins', 'rails'] as const;
WOBBLE.buoyUngated = env.BUOYGATE === 'none' ? 1 : 0;
const water = new Flat();
const mean = (xs: number[]) => xs.reduce((a, x) => a + x, 0) / Math.max(1, xs.length);
const spread = (xs: number[]) => (xs.length ? Math.max(...xs) - Math.min(...xs) : 0);
function emit(line: unknown): void {
  if (env.OUT) appendFileSync(env.OUT, `${JSON.stringify(line)}\n`);
  else process.stdout.write(`${JSON.stringify(line)}\n`);
}
const wrap = (a: number) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));

/** One frame's split: per group the vertical force, the force along ŷ × v̂ (unsigned), the yaw moment (unsigned). */
interface Split { vert: Record<string, number>; lat: Record<string, number>; yaw: Record<string, number>; buoyUp: number }

it('the steady turn at a held rail, the support split by direction', () => {
  for (const v of SPEEDS) for (const rail of RAILS) {
    const lab = new Lab(water, 'point', env.RIDERZ ? { z: Number(env.RIDERZ) } : {});
    // The couple's gains (C): 3 Hz on the rigid rider's roll inertia about the board's axis, damping ratio 0.7.
    const Iroll = 73 * 0.915 * 0.915 + 2;
    const wn = 2 * Math.PI * 3;
    const hold = (roll: number) => (TORQUE ? { speed: v, rollTorque: { target: roll, kp: Iroll * wn * wn, kd: 2 * 0.7 * Iroll * wn } } : { speed: v, roll });
    const mass: number = (lab.board as any).mass;
    const W = mass * G;
    lab.place(v);
    lab.hold = { speed: v, roll: 0, yawRate: 0, slip: 0 };
    for (let i = 0; i < Math.round(2.5 / STEP); i += 1) lab.frame();
    const m = Math.ceil(rail / RAMP / STEP);
    for (let i = 1; i <= m; i += 1) { lab.hold = hold(Math.min(rail, RAMP * i * STEP) / DEG); lab.frame(); }
    lab.hold = hold(rail / DEG);
    const paths: number[] = []; const rolls: number[] = []; const couples: number[] = [];
    const n = Math.round(TRIM / STEP);
    const yaw: number[] = []; const slip: number[] = []; const pitch: number[] = []; const draft: number[] = []; const area: number[] = [];
    const K: number[] = []; const Kp: number[] = [];
    const splits: Split[] = []; const all: { split: Split; yaw: number; path: number; slip: number; draft: number }[] = [];
    let prevPath = Math.atan2(lab.board.velocity.x, lab.board.velocity.z);
    let bad = false;
    let lostAt = -1;
    for (let i = 0; i < n; i += 1) {
      const t0 = lab.torqueSum;
      const book = lab.frame();
      const couple = (lab.torqueSum - t0) / STEP;
      const rd = lab.read();
      const d = euler(lab.board.orientation).heading - Math.atan2(lab.board.velocity.x, lab.board.velocity.z);
      const s = d - 2 * Math.PI * Math.round(d / (2 * Math.PI));
      const pathNow = Math.atan2(lab.board.velocity.x, lab.board.velocity.z);
      const pathRate = wrap(pathNow - prevPath) / STEP;
      prevPath = pathNow;
      paths.push(pathRate);
      if (!Number.isFinite(rd.yawRate) || rd.draft > 1 || Math.abs(s * DEG) > 30) { bad = true; lostAt = i * STEP; break; }
      // The split, unsigned (the turn's sense is applied once at the end, so the means are exact).
      const vel = lab.board.velocity;
      const h = Math.hypot(vel.x, vel.z) || 1;
      const cx = vel.z / h; const cz = -vel.x / h; // ŷ × v̂
      const { up } = lab.axes();
      const split: Split = { vert: {}, lat: {}, yaw: {}, buoyUp: 0 };
      for (const g of NAMES) {
        const F = sum(book.force, GROUPS[g] as any);
        const M = sum(book.moment, GROUPS[g] as any);
        split.vert[g] = F.y; split.lat[g] = F.x * cx + F.z * cz; split.yaw[g] = M.y;
        if (g === 'buoyancy') split.buoyUp = F.dot(up);
      }
      all.push({ split, yaw: rd.yawRate, path: pathRate, slip: s * DEG, draft: rd.draft });
      if (i >= n - Math.round(2 / STEP)) {
        rolls.push(rd.roll); couples.push(couple);
        yaw.push(rd.yawRate); pitch.push(rd.pitch); draft.push(rd.draft); slip.push(s);
        area.push((lab.board as any).wettedArea);
        splits.push(split);
        const { fwd } = lab.axes();
        const deck = lab.board.toWorld(DECK as any, new Vector3());
        const arm = lab.board.centerOfMass.clone().sub(deck);
        const at = (g: readonly any[]) => { const F = sum(book.force, g as any); const Mo = sum(book.moment, g as any); return Mo.clone().add(arm.clone().cross(F)).dot(fwd); };
        K.push(at(PARTS)); Kp.push(at(GROUPS.pressure));
      }
    }
    const rollHeld = TORQUE && rolls.length ? Math.abs(mean(rolls)) : rail;
    const tan = Math.tan(rollHeld / DEG);
    const senseAll = Math.sign(mean(paths)) || 1;
    const rise: Record<string, number | null> = {};
    for (const t of RISE) {
      const a = Math.round((t - 0.05) / STEP); const b = Math.round((t + 0.05) / STEP);
      rise[`G${t}`] = b < paths.length ? r((v * senseAll * mean(paths.slice(a, b + 1))) / (G * Math.tan(rail / DEG)), 3) : null;
    }
    const reduce = (list: Split[], sense: number) => {
      const out: Record<string, number | null> = {};
      let latSum = 0;
      for (const g of NAMES) {
        const vert = mean(list.map((x) => x.vert[g]));
        const lat = sense * mean(list.map((x) => x.lat[g]));
        latSum += lat;
        out[`v_${g}`] = r(vert / W, 3);
        out[`g_${g}`] = r(lat / (W * tan), 3);
        out[`m_${g}`] = r(sense * mean(list.map((x) => x.yaw[g])), 2);
      }
      const vp = mean(list.map((x) => x.vert.pressure));
      const lp = sense * mean(list.map((x) => x.lat.pressure));
      out.buoyUp = r(mean(list.map((x) => x.buoyUp)) / W, 3);
      out.pressTilt = r(lp / (vp * tan), 3);
      out.sumG = r(latSum / (W * tan), 3);
      out.vertSum = r(NAMES.reduce((a, g) => a + mean(list.map((x) => x.vert[g])), 0) / W, 3);
      return out;
    };
    const base = { rollHold: TORQUE ? 'torque' : 'constraint', riderZ: env.RIDERZ ? Number(env.RIDERZ) : -0.3, rise, arm: env.ARM ?? 'off', railWet: env.RAILWET === 'on', buoyFrame: env.BUOYFRAME === 'hull', ungated: WOBBLE.buoyUngated === 1, v, rail, mass: r(mass, 2) };
    if (bad) {
      const sense = Math.sign(mean(all.map((x) => x.yaw))) || 1;
      const tail = all.slice(-Math.round(1 / STEP));
      const trace = all.filter((_, i) => i % STRIDE === 0).map((x, i) => ({ t: r(i * STRIDE * STEP, 3), slip: r(x.slip, 1), yaw: r(sense * x.yaw, 3), path: r(sense * x.path, 3), draft: r(x.draft, 3) }));
      emit({
        ...base, lost: true, lostAfter: r(lostAt, 2),
        tail: { slip: r(mean(tail.map((x) => x.slip)), 2), yawRate: r(sense * mean(tail.map((x) => x.yaw)), 3), pathRate: r(sense * mean(tail.map((x) => x.path)), 3), draft: r(mean(tail.map((x) => x.draft)), 4), ...reduce(tail.map((x) => x.split), sense) },
        trace,
      });
      continue;
    }
    const r0 = mean(yaw);
    const sr = Math.sign(rail) || 1;
    const sense = Math.sign(r0) || 1;
    const yawPP = spread(yaw);
    emit({
      ...base, lost: false, state: yawPP < 0.1 ? 'steady' : 'ringing',
      degPerSecPerDeg: r((Math.abs(r0) * DEG) / rail, 3), yawDegS: r(Math.abs(r0) * DEG, 2),
      G: r(Math.abs(v * r0) / (G * tan), 3), leanSupportedDeg: r(Math.atan(Math.abs(v * r0) / G) * DEG, 2),
      skidDeg: r(mean(slip) * DEG, 2), pitch: r(mean(pitch), 2), draft: r(mean(draft), 4), yawPP: r(yawPP, 3),
      wetArea: r(mean(area), 4), rollHeld: r(rollHeld, 2), couple: r(mean(couples), 1),
      rightingDeck: r(-sr * mean(K), 2), rightingPressDeck: r(-sr * mean(Kp), 2),
      ...reduce(splits, sense),
    });
  }
});
