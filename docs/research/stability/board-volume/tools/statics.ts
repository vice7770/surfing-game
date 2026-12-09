// 3.9m (docs/research/stability/board-volume/REGISTRATION.md §3): 3.9k's static float (one-physics/tools/statics.ts) with the
// probe-only board volume knobs. The board is `buildBoardShape(volumeBoard(litres, split))`, the board every `BoardBody`
// builds with `WOBBLE.boardVolume` on; the prone place is moved by the `proneShift` knob itself (`riderPose`). Still water,
// the game's own parts and wet law (AttachedRider.applyWater: each sphere wet between the surface and the deck). It solves the
// heave and pitch where the weight equals the buoyancy and the moments close. Not a game process: no stepping.
//
// It adds to 3.9k's: the place that keeps today's resting nose height; the weight split at rest (the board's buoyancy, and the
// body's own buoyancy by part group against the weight each carries); and the Q4 what-if, the same rest with Dempster's
// segment masses (Winter 2009, Table 4.1: trunk 49.7 %, head and neck 8.1 %, arm 5.0 %, leg 16.1 %; the trunk split between
// the game's pelvis and torso in the game's own 20 : 23), each part's volume in proportion to its mass at the game's density.
//
// usage: rolldown statics.ts -o statics.mjs --format esm --platform node && node statics.mjs
import { buildBoardShape, volumeBoard, type BoardShape } from '../../../../../src/physics/boardShape';
import { riderPose, riderPartMasses, riderPartVolumes, deckHeight, RIDER_BODY_DENSITY } from '../../../../../src/physics/riderPosture';
import { REFERENCE_RIDER } from '../../../../../src/physics/boardReference';
import { WOBBLE } from '../../../../../src/physics/wobbleKnobs';

const RHO = 1025, G = 9.81;
const GROUPS = ['pelvis', 'torso', 'head', 'arms', 'legs'];
const GROUP = [0, 1, 2, 3, 3, 4, 4];
const GAME_MASSES = riderPartMasses(REFERENCE_RIDER.mass);
// Dempster via Winter: the trunk's 49.7 % split 20 : 23 between pelvis and torso, as the game splits its own.
const DEMPSTER_SHARE = [0.497 * 20 / 43, 0.497 * 23 / 43, 0.081, 0.05, 0.05, 0.161, 0.161];
const DEMPSTER_MASSES = DEMPSTER_SHARE.map((s) => s * REFERENCE_RIDER.mass);
function frac(depth: number, r: number) { if (depth <= -r) return 0; if (depth >= r) return 1; const w = depth + r; return (w * w * (3 * r - w)) / (4 * r * r * r); }
type Part = { y: number; z: number; m: number; v: number; deck: boolean };
function bodyParts(shape: BoardShape, shift: number, masses: number[]): Part[] {
  WOBBLE.proneShift = shift;
  const pose = riderPose(shape, 'prone', 'regular');
  WOBBLE.proneShift = 0;
  const out: Part[] = [];
  for (let i = 0; i < 7; i++) {
    const z = pose.parts[i * 3 + 2];
    out.push({ y: pose.parts[i * 3 + 1], z, m: masses[i], v: masses[i] / RIDER_BODY_DENSITY, deck: Math.abs(z) < shape.length / 2 });
  }
  return out;
}
function toWorld(p: { y: number; z: number }, th: number, y0: number) { const c = Math.cos(th), s = Math.sin(th); return { y: y0 + p.y * c + p.z * s, z: p.z * c - p.y * s }; }
function forces(shape: BoardShape, th: number, y0: number, parts: Part[]) {
  let F = 0, M = 0, Fb = 0, Fbody = 0;
  const byPart: number[] = [];
  const cb = toWorld({ y: shape.centerOfMass.y, z: shape.centerOfMass.z }, th, y0);
  F -= shape.mass * G; M -= shape.mass * G * cb.z;
  for (const p of parts) { const w = toWorld(p, th, y0); F -= p.m * G; M -= p.m * G * w.z; }
  let Mb = 0;
  for (const pa of shape.patches) {
    const bot = toWorld({ y: pa.position.y, z: pa.position.z }, th, y0), top = toWorld({ y: pa.position.y + pa.thickness, z: pa.position.z }, th, y0);
    const wet = Math.max(0, Math.min(1, (0 - bot.y) / Math.max(1e-9, top.y - bot.y)));
    const f = RHO * G * pa.volume * wet; F += f; Fb += f; M += f * (bot.z + top.z) / 2; Mb += f * pa.position.z;
  }
  for (const p of parts) {
    const w = toWorld(p, th, y0); const r = Math.cbrt((3 * p.v) / (4 * Math.PI));
    let deckY = -Infinity; if (p.deck) deckY = toWorld({ y: deckHeight(shape, p.z), z: p.z }, th, y0).y;
    const bottom = Math.min(0, deckY);
    const wet = frac(0 - w.y, r) - (Number.isFinite(bottom) ? frac(bottom - w.y, r) : 0);
    const f = RHO * G * p.v * wet; F += f; Fbody += f; M += f * w.z; byPart.push(f);
  }
  return { F, M, Fb, Fbody, byPart, boardAt: Fb > 0 ? Mb / Fb : NaN };
}
function solve(shape: BoardShape, parts: Part[]) {
  let th = 0.05, y0 = -0.1;
  for (let it = 0; it < 600; it++) {
    const e = 1e-5, a = forces(shape, th, y0, parts), b = forces(shape, th + e, y0, parts), c = forces(shape, th, y0 + e, parts);
    const J = [[(b.F - a.F) / e, (c.F - a.F) / e], [(b.M - a.M) / e, (c.M - a.M) / e]];
    const det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
    const dth = (-a.F * J[1][1] + a.M * J[0][1]) / det, dy = (-a.M * J[0][0] + a.F * J[1][0]) / det;
    const k = it < 100 ? 0.3 : 1; th += k * Math.max(-0.02, Math.min(0.02, dth)); y0 += k * Math.max(-0.02, Math.min(0.02, dy));
  }
  const f = forces(shape, th, y0, parts);
  const L = shape.length;
  const nose = toWorld({ y: shape.curves.rocker(1), z: L / 2 }, th, y0).y, tail = toWorld({ y: shape.curves.rocker(0), z: -L / 2 }, th, y0).y;
  const parts5 = [0, 0, 0, 0, 0], weight5 = [0, 0, 0, 0, 0];
  f.byPart.forEach((x, i) => { parts5[GROUP[i]] += x; weight5[GROUP[i]] += parts[i].m * G; });
  return {
    pit: th * 180 / Math.PI, nose: nose * 100, tail: tail * 100, board: f.Fb, body: f.Fbody, boardAt: f.boardAt, resF: f.F, resM: f.M,
    parts5, weight5,
  };
}
const fx = (x: number, n = 1) => (x >= 0 ? '+' : '') + x.toFixed(n);
type Arm = { name: string; litres: number; split: number };
const ARMS: Arm[] = [
  { name: 'today 25.75 L', litres: -1, split: 0 },
  { name: 'V28', litres: 28, split: 0 }, { name: 'V30', litres: 30, split: 0 }, { name: 'V32', litres: 32, split: 0 },
  { name: 'W28', litres: 28, split: 0.5 }, { name: 'W30', litres: 30, split: 0.5 }, { name: 'W32', litres: 32, split: 0.5 },
];
const shapeOf = (a: Arm) => (a.litres < 0 ? buildBoardShape() : buildBoardShape(volumeBoard(a.litres, a.split)));
const todayShape = buildBoardShape();
const todayRest = solve(todayShape, bodyParts(todayShape, 0, GAME_MASSES));
const NOSE = todayRest.nose;
console.log(`# 3.9m statics: still water, the flat section, the game's parts and wet law. Weight ${((REFERENCE_RIDER.mass + todayShape.mass) * G).toFixed(0)} N (rider ${REFERENCE_RIDER.mass} kg, board ${todayShape.mass} kg on every arm).`);
console.log(`today's resting nose: ${fx(NOSE, 2)} cm\n`);
console.log('| board | width cm, thickness cm, volume L | today\'s place: pitch, nose, tail | board / body support N | the board\'s support: its centre along the board from the tail, m | the place keeping today\'s nose: proneShift cm, pitch, nose, tail | board / body there N |');
console.log('| --- | --- | --- | --- | --- | --- | --- |');
const shifts: Record<string, number> = {};
for (const a of ARMS) {
  const shape = shapeOf(a);
  const r0 = solve(shape, bodyParts(shape, 0, GAME_MASSES));
  let lo = -0.02, hi = 0.15;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (solve(shape, bodyParts(shape, m, GAME_MASSES)).nose > NOSE) lo = m; else hi = m; }
  shifts[a.name] = lo;
  const r1 = solve(shape, bodyParts(shape, lo, GAME_MASSES));
  const thick = Math.max(...shape.patches.map((p) => p.thickness));
  console.log(`| ${a.name} | ${(shape.maxWidth * 100).toFixed(1)}, ${(thick * 100).toFixed(2)}, ${(shape.volume * 1000).toFixed(2)} | ${fx(r0.pit, 2)}°, ${fx(r0.nose)}, ${fx(r0.tail)} | ${r0.board.toFixed(0)} / ${r0.body.toFixed(0)} | ${(r0.boardAt + shape.length / 2).toFixed(3)} | ${(lo * 100).toFixed(2)}, ${fx(r1.pit, 2)}°, ${fx(r1.nose)}, ${fx(r1.tail)} | ${r1.board.toFixed(0)} / ${r1.body.toFixed(0)} |`);
}
console.log('\n## The weight split at rest, today\'s place (N): each part group\'s own buoyancy against the weight it carries; the board\'s against its own 25 N\n');
const split = (label: string, masses: number[], arms: Arm[], shiftOf?: (a: Arm) => number) => {
  console.log(`### ${label}\n`);
  console.log('| board | pitch, nose, tail | board: buoyancy / weight | ' + GROUPS.map((g) => `${g}: buoyancy / weight`).join(' | ') + ' | body: buoyancy / weight | the board carries of the body |');
  console.log('| --- | --- | --- |' + ' --- |'.repeat(GROUPS.length) + ' --- | --- |');
  for (const a of arms) {
    const shape = shapeOf(a);
    const r = solve(shape, bodyParts(shape, shiftOf ? shiftOf(a) : 0, masses));
    const bodyW = masses.reduce((x, y) => x + y, 0) * G;
    console.log(`| ${a.name} | ${fx(r.pit, 2)}°, ${fx(r.nose)}, ${fx(r.tail)} | ${r.board.toFixed(0)} / ${(shape.mass * G).toFixed(0)} | ` + r.parts5.map((b, i) => `${b.toFixed(0)} / ${r.weight5[i].toFixed(0)}`).join(' | ') + ` | ${r.body.toFixed(0)} / ${bodyW.toFixed(0)} | ${(r.board - shape.mass * G).toFixed(0)} |`);
  }
  console.log('');
};
split('the game\'s masses (pelvis 27.4 %, torso 31.5 %, head 6.8 %, arms 2 × 6.8 %, legs 2 × 10.3 %), today\'s place', GAME_MASSES, ARMS);
split('the game\'s masses, at the place keeping today\'s nose', GAME_MASSES, ARMS, (a) => shifts[a.name]);
const q4 = ARMS.filter((a) => ['today 25.75 L', 'V32', 'W32'].includes(a.name));
split('Q4 what-if: Dempster\'s masses (pelvis 23.1 %, torso 26.6 %, head 8.1 %, arms 2 × 5.0 %, legs 2 × 16.1 %), today\'s place; volume ∝ mass at 950 kg/m³', DEMPSTER_MASSES, q4);
// The level board with the nose out (3.9k §3), per board: what the pair is short of floating it.
console.log('## The level board, nose bottom at +2.5 cm, today\'s place: board / body support and shortfall (N)\n');
for (const a of ARMS) {
  const shape = shapeOf(a);
  const y0 = 0.025 - shape.curves.rocker(1);
  const f = forces(shape, 0, y0, bodyParts(shape, 0, GAME_MASSES));
  console.log(`- ${a.name}: board ${f.Fb.toFixed(0)}, body ${f.Fbody.toFixed(0)}, short by ${(-f.F).toFixed(0)}`);
}
