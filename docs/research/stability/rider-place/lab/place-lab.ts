// 3.8y: 3.8x's lab (its `railpull.probe.ts` procedure, step for step: the same place, tow, settle, ramp, hold and read window)
// run over the point rider's place along the board, with the place read the way the game's rider's is read (REGISTRATION.md §2-3).
// A plain script (bundled with rolldown, run with node), not a vitest probe, so the run queue counts it like a game process.
//
// For each place z (the point rider's board-frame z, `RIDERZ` in 3.8x: 0 at mid-length, the tail at -L/2), speed and rail:
// - 3.8x's columns: lost / lostAfter, state (steady / ringing), G, the yaw rate, the supported lean, the skid, pitch, draft,
//   the yaw rate's peak to peak, and `rise` (G from the path's turn rate at 0.1, 0.25, 0.5, 1, 2 s after the rail is reached);
// - the place, as the game reads its rider (`AttachedRider.finish`'s pitch-ledger lines): `Cz` the rider's centre of mass
//   along the board from the tail (`board.alongOf` less the tail's z), `hC` its height over the deck (`board.heightOf` less
//   `deckHeight`), `Gz` its weight line along the effective gravity (g less the point's acceleration) where it meets the
//   deck, from the tail; `Lz` the planing pressure's centre from the tail (`BoardBody.pitchCentres.liftAt`, the pitch ledger,
//   read only); `pitch` the board's (deg, nose up +); each a mean over three windows: `st` the straight settle's last 0.5 s,
//   `e` the hold's first 0.5 s (or up to the loss), `s` the read window (the last 2 s; held cells only).
// - `PROOF=1`: the first hold frame of the first cell also writes a `proof` row (the payload point, its world place, and
//   `alongOf` / `heightOf` of it), the mapping's check on one lab frame.
//   ARM=<label> RAILWET=on PLACES=-0.35,-0.30,... SPEEDS=5,6,7 RAILS=30,40,45 RIDERY=<m> TRIM=8 RAMP=80 OUT=<rows>
import { appendFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { DEG, Flat, G, Lab, RIDER_POINT, STEP, euler, r } from '../../rail-pull/lab/plant';
import { BoardBody } from '../../../../../src/physics/BoardBody';
import { deckHeight } from '../../../../../src/physics/riderPosture';

const env = process.env;
const PLACES = (env.PLACES ?? '-0.30').split(',').map(Number);
const SPEEDS = (env.SPEEDS ?? '5,6,7').split(',').map(Number);
const RAILS = (env.RAILS ?? '30,40,45').split(',').map(Number);
const TRIM = Number(env.TRIM ?? 8);
const RAMP = Number(env.RAMP ?? 80);
const PROOF = env.PROOF === '1';
// The pitch ledger only reads (BoardBody's own note); the controls check that the lab's rows are 3.8x's with it on.
BoardBody.pitchLedger = env.LEDGER !== 'off';
// The point rider's height (shape y, m): 3.8x's 0.915 unless RIDERY is set (the height check, REGISTRATION.md §6).
if (env.RIDERY) (RIDER_POINT as { y: number }).y = Number(env.RIDERY);
const OUT = env.OUT;
if (OUT) writeFileSync(OUT, '');
const emit = (line: unknown): void => {
  if (OUT) appendFileSync(OUT, `${JSON.stringify(line)}\n`);
  else process.stdout.write(`${JSON.stringify(line)}\n`);
};
const water = new Flat();
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, x) => a + x, 0) / xs.length : Number.NaN);
const spread = (xs: number[]) => (xs.length ? Math.max(...xs) - Math.min(...xs) : 0);
const wrap = (a: number) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
const RISE = [0.1, 0.25, 0.5, 1, 2];
const wall = Date.now();
let proofDone = false;

interface Place { Cz: number; hC: number; Gz: number; Lz: number; pitch: number }
const avg = (xs: Place[]) => ({
  Cz: r(mean(xs.map((x) => x.Cz)), 4), hC: r(mean(xs.map((x) => x.hC)), 4), Gz: r(mean(xs.map((x) => x.Gz).filter(Number.isFinite)), 4),
  Lz: r(mean(xs.map((x) => x.Lz).filter(Number.isFinite)), 4), pitch: r(mean(xs.map((x) => x.pitch)), 2), n: xs.length,
});

for (const z of PLACES) for (const v of SPEEDS) for (const rail of RAILS) {
  const lab = new Lab(water, 'point', { z });
  const board = lab.board as any;
  const L: number = board.shape.length;
  const tail = -L / 2;
  const point = { x: RIDER_POINT.x, y: RIDER_POINT.y, z };
  const pw = new Vector3();
  let vPrev: Vector3 | null = null;
  // The rider's place this frame, read as `AttachedRider.finish` reads the game's rider.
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
  const m = Math.ceil(rail / RAMP / STEP);
  for (let i = 1; i <= m; i += 1) { lab.hold = { speed: v, roll: Math.min(rail, RAMP * i * STEP) / DEG }; lab.frame(); placeNow(); }
  lab.hold = { speed: v, roll: rail / DEG };
  const n = Math.round(TRIM / STEP);
  const paths: number[] = []; const yaw: number[] = []; const slip: number[] = []; const pitch: number[] = []; const draft: number[] = [];
  const early: Place[] = []; const steady: Place[] = [];
  let prevPath = Math.atan2(lab.board.velocity.x, lab.board.velocity.z);
  let lostAt = -1;
  for (let i = 0; i < n; i += 1) {
    lab.frame();
    const rd = lab.read();
    const d = euler(lab.board.orientation).heading - Math.atan2(lab.board.velocity.x, lab.board.velocity.z);
    const s = wrap(d);
    const pathNow = Math.atan2(lab.board.velocity.x, lab.board.velocity.z);
    paths.push(wrap(pathNow - prevPath) / STEP);
    prevPath = pathNow;
    if (!Number.isFinite(rd.yawRate) || rd.draft > 1 || Math.abs(s * DEG) > 30) { lostAt = i * STEP; break; }
    const p = placeNow();
    if (PROOF && !proofDone) {
      proofDone = true;
      emit({ kind: 'proof', z, v, rail, L, point, world: [r(pw.x, 6), r(pw.y, 6), r(pw.z, 6)], alongOf: r(board.alongOf(pw), 6), heightOf: r(board.heightOf(pw), 6),
        deck: r(deckHeight(board.shape, board.alongOf(pw)), 6), Cz: r(p.Cz, 6), zLab: r(p.Cz + tail, 6), hC: r(p.hC, 6), Gz: r(p.Gz, 6), Lz: r(p.Lz, 6), pitch: r(p.pitch, 3) });
    }
    if (i < Math.round(0.5 / STEP)) early.push(p);
    if (i >= n - Math.round(2 / STEP)) {
      steady.push(p);
      yaw.push(rd.yawRate); pitch.push(rd.pitch); draft.push(rd.draft); slip.push(s);
    }
  }
  const sense = Math.sign(mean(paths)) || 1;
  const rise: Record<string, number | null> = {};
  for (const t of RISE) {
    const a = Math.round((t - 0.05) / STEP); const b = Math.round((t + 0.05) / STEP);
    rise[`G${t}`] = b < paths.length ? r((v * sense * mean(paths.slice(a, b + 1))) / (G * Math.tan(rail / DEG)), 3) : null;
  }
  const base = { kind: 'cell', arm: env.ARM ?? 'off', railWet: env.RAILWET === 'on', riderY: RIDER_POINT.y, z, zLab: z, v, rail, L, rise, st: avg(straight), e: avg(early) };
  if (lostAt >= 0) { emit({ ...base, lost: true, lostAfter: r(lostAt, 2) }); continue; }
  const r0 = mean(yaw);
  const yawPP = spread(yaw);
  const tan = Math.tan(rail / DEG);
  emit({
    ...base, lost: false, state: yawPP < 0.1 ? 'steady' : 'ringing', G: r(Math.abs(v * r0) / (G * tan), 3), yawDegS: r(Math.abs(r0) * DEG, 2),
    leanSupportedDeg: r(Math.atan(Math.abs(v * r0) / G) * DEG, 2), skidDeg: r(mean(slip) * DEG, 2), pitch: r(mean(pitch), 2), draft: r(mean(draft), 4), yawPP: r(yawPP, 3),
    s: avg(steady),
  });
}
emit({ kind: 'done', seconds: (Date.now() - wall) / 1000 });
