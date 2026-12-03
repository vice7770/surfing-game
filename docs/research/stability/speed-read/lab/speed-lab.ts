// 3.9a (Q4): 3.8x's lab run straight, over the point rider's place along the board (REGISTRATION.md §5). 3.8y's
// `place-lab.ts` procedure for its straight settle, step for step, then held on and read; then a free coast.
// A plain script (bundled with rolldown, run with node), not a vitest probe, so the run queue counts it like a game process.
//
// For each rider height y, place z (the point rider's board-frame z: 0 at mid-length, the tail at -L/2) and speed v:
// - `st25`: 3.8y's `st` exactly (the same place, tow and hold: speed v, roll 0, yaw rate 0, slip 0; the means of the
//   settle's last 0.5 s of its first 2.5 s): the control against 3.8y's saved lab rows;
// - the hold continued to HELD s in all, and its last READ s read: the board's pitch to the water (deg, nose up +) and its
//   peak to peak, the hull's pressure-weighted local attack (`pitchCentres.attack`, deg), wetted area (m²) and length (m),
//   the pressure's centre `Lz` (m from the tail), the tail's draft (m), and **the drag**: the water's force on the board
//   along the path, by group as the solver applied it (3.8x's ledger: pressure, buoyancy, friction, water inertia,
//   radiation, fins, rails), N, positive against the motion; `D` their sum (what the tow supplies at a steady held speed);
//   `Lv` the water's vertical force (N; the weight W = M g at steady state);
// - with v in COAST: from that held state the speed hold is let go (roll, yaw rate and slip still held, so the path stays
//   straight and level) and the board coasts on flat water: its level speed at +0.5, +1, +2 and +3 s (`coast`), or the
//   time it fell under 2 m/s.
//   HEIGHTS=0.915,0.61 PLACES=-0.35,...,0.05 SPEEDS=4,...,10 COAST=6,8 HELD=5 READ=2 OUT=<rows>
import { appendFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { DEG, Flat, G, GROUPS, Lab, RIDER_POINT, STEP, euler, r, sum } from '../../rail-pull/lab/plant';
import { BoardBody } from '../../../../../src/physics/BoardBody';
import { deckHeight } from '../../../../../src/physics/riderPosture';

const env = process.env;
const HEIGHTS = (env.HEIGHTS ?? '0.915').split(',').map(Number);
const PLACES = (env.PLACES ?? '-0.25').split(',').map(Number);
const SPEEDS = (env.SPEEDS ?? '6').split(',').map(Number);
const COAST = (env.COAST ?? '6,8').split(',').filter(Boolean).map(Number);
const HELD = Number(env.HELD ?? 5);
const READ = Number(env.READ ?? 2);
BoardBody.pitchLedger = env.LEDGER !== 'off';
const OUT = env.OUT;
if (OUT) writeFileSync(OUT, '');
const emit = (line: unknown): void => {
  if (OUT) appendFileSync(OUT, `${JSON.stringify(line)}\n`);
  else process.stdout.write(`${JSON.stringify(line)}\n`);
};
const water = new Flat();
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, x) => a + x, 0) / xs.length : Number.NaN);
const spread = (xs: number[]) => (xs.length ? Math.max(...xs) - Math.min(...xs) : 0);
const wall = Date.now();
const GROUP_NAMES = ['pressure', 'buoyancy', 'friction', 'waterInertia', 'radiation', 'fins', 'rails'] as const;

interface Place { Cz: number; hC: number; Gz: number; Lz: number; pitch: number }
const avg = (xs: Place[]) => ({
  Cz: r(mean(xs.map((x) => x.Cz)), 4), hC: r(mean(xs.map((x) => x.hC)), 4), Gz: r(mean(xs.map((x) => x.Gz).filter(Number.isFinite)), 4),
  Lz: r(mean(xs.map((x) => x.Lz).filter(Number.isFinite)), 4), pitch: r(mean(xs.map((x) => x.pitch)), 2), n: xs.length,
});

for (const y of HEIGHTS) {
  (RIDER_POINT as { y: number }).y = y;
  for (const z of PLACES) for (const v of SPEEDS) {
    const lab = new Lab(water, 'point', { z });
    const board = lab.board as any;
    const L: number = board.shape.length;
    const tail = -L / 2;
    const point = { x: RIDER_POINT.x, y: RIDER_POINT.y, z };
    const pw = new Vector3();
    let vPrev: Vector3 | null = null;
    // 3.8y's `placeNow`, verbatim (the control's columns).
    const placeNow = (): Place => {
      lab.board.toWorld(point as any, pw);
      const along: number = board.alongOf(pw);
      const hC = board.heightOf(pw) - deckHeight(board.shape, along);
      const c = lab.board.centerOfMass;
      const w = lab.board.angularVelocity;
      const vp = lab.board.velocity.clone().add(w.clone().cross(pw.clone().sub(c)));
      let Gz = Number.NaN;
      if (vPrev) {
        const a = vp.clone().sub(vPrev).multiplyScalar(1 / STEP);
        const load = new Vector3(0, -G, 0).sub(a);
        const { fwd, up } = lab.axes();
        const gUp = load.dot(up);
        const gAhead = load.dot(fwd);
        Gz = gUp < 0 ? along + (hC * gAhead) / -gUp - tail : Number.NaN;
      }
      vPrev = vp;
      const c2 = board.pitchCentres;
      return { Cz: along - tail, hC, Gz, Lz: c2.liftAt, pitch: euler(lab.board.orientation).pitch * DEG };
    };
    lab.place(v);
    lab.hold = { speed: v, roll: 0, yawRate: 0, slip: 0 };
    const settle = Math.round(2.5 / STEP);
    const straight: Place[] = [];
    for (let i = 0; i < settle; i += 1) { lab.frame(); const p = placeNow(); if (i >= settle - Math.round(0.5 / STEP)) straight.push(p); }
    // The hold continued to HELD s in all; its last READ s read.
    const more = Math.round((HELD - 2.5) / STEP);
    const from = more - Math.round(READ / STEP);
    const pitch: number[] = []; const attack: number[] = []; const area: number[] = []; const wlen: number[] = []; const lz: number[] = []; const draft: number[] = [];
    const drag: Record<string, number[]> = {}; for (const g of GROUP_NAMES) drag[g] = [];
    const vert: number[] = [];
    let ok = true;
    for (let i = 0; i < more; i += 1) {
      const book = lab.frame();
      placeNow();
      const rd = lab.read();
      if (!Number.isFinite(rd.pitch) || rd.draft > 1) { ok = false; break; }
      if (i < from) continue;
      const vel = lab.board.velocity;
      const path = new Vector3(vel.x, 0, vel.z).normalize();
      for (const g of GROUP_NAMES) drag[g].push(-sum(book.force, GROUPS[g]).dot(path));
      vert.push(sum(book.force, GROUPS.all).y);
      const c = board.pitchCentres;
      pitch.push(rd.pitch); attack.push(c.attack); area.push(c.wetArea); wlen.push(c.wetLength); lz.push(c.liftAt); draft.push(rd.draft);
    }
    const W = lab.board.mass * G;
    const base = { kind: 'cell', y, z, v, L, W: r(W, 2), st25: avg(straight) };
    if (!ok) { emit({ ...base, ok: false }); continue; }
    const D: Record<string, number | null> = {};
    let total = 0;
    for (const g of GROUP_NAMES) { const m = mean(drag[g]); D[g] = r(m, 2); total += m; }
    const cell: Record<string, unknown> = {
      ...base, ok: true, pitch: r(mean(pitch), 3), pitchPP: r(spread(pitch), 3), attack: r(mean(attack), 3), wetArea: r(mean(area), 4), wetLength: r(mean(wlen), 4),
      Lz: r(mean(lz), 4), draft: r(mean(draft), 4), drag: D, D: r(total, 2), Lv: r(mean(vert), 1), DW: r(total / W, 4),
    };
    if (COAST.includes(v)) {
      // The coast: the speed hold let go; roll, yaw rate and slip still held (the path straight and level).
      lab.hold = { roll: 0, yawRate: 0, slip: 0 };
      const marks = [0.5, 1, 2, 3];
      const coast: Record<string, number | null> = {};
      let under = -1;
      const n = Math.round(3 / STEP);
      for (let i = 1; i <= n; i += 1) {
        lab.frame();
        const sp = Math.hypot(lab.board.velocity.x, lab.board.velocity.z);
        if (under < 0 && sp < 2) under = i * STEP;
        for (const m of marks) if (i === Math.round(m / STEP)) coast[`v${m}`] = r(sp, 3);
      }
      cell.coast = coast;
      cell.under2 = under < 0 ? null : r(under, 3);
    }
    emit(cell);
  }
}
emit({ kind: 'done', seconds: (Date.now() - wall) / 1000 });
