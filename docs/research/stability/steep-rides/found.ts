/**
 * The found ride of step 3 (`claude/vertical-turn` 38ff3ddfc, `docs/research/stability/vertical-turn/step3-answers.jsonl`, line 1), every tick of it read as the rides here are (`look.ts`), for what a surfer needs at the foot of the wall.
 * It belongs beside that branch's scripts: copy this file and `look.ts` (its imports one folder up) into `scripts/` there, and `src/wave/steepMap.ts` with `SteepFaceTracker.ts` of `claude/canyon-steep`, which `look.ts` names. Env: ADDRESS, LOOK (the answers), LINE, OUT.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { FaceRide, FACE_STEP as STEP } from '../src/dev/faceRide';
import { driveBody } from '../src/dev/bodyPlan';
import type { SteepStrip } from '../src/wave/pool/SteepStrip';
import { COLS, LIMITS, look, type Wall } from './look';
import { options, wave } from './vertical-turn-plan';

const one = readFileSync(process.env.LOOK!, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as any).filter((l) => l.spec)[Number(process.env.LINE ?? 0)], spec = one.spec, base = { ...spec, trials: { ...spec.trials } };
delete base.trials.body;
const ride = new FaceRide(base, options, wave), face = ride.face as SteepStrip, rows: (number | null)[][] = [];
driveBody(ride, { plan: spec.trials.body });
let fell: number | undefined;
(ride.session.rider as any).separate = (): void => { fell ??= ride.time; };
/** The test wall where the board is: the whole shape everywhere, its section by how far along from the foam the place is. */
const wallHere = (): Wall => {
  const { x, z } = ride.session.board.centerOfMass, crestZ = face.crestAt(ride.time), s = Math.max(0, ride.along), k = Math.min(face.faces.length - 1, Math.round((s + 2) / 0.25)), footZ = crestZ + face.faces[k].foot;
  return { slot: 0, share: 1, height: face.height, low: 0, crestZ, footZ, ahead: face.along(x, ride.time), toCrest: z - crestZ, toFoot: z - footZ, pace: face.speed };
};
while (ride.time < 6 && fell === undefined) { ride.step(); rows.push(look(ride.session, ride.water as any, ride.time, { valid: true, aheadOfCrest: ride.ahead, crestSpeed: face.speed }, ride.input as any, wallHere(), null, ride.side)); }
writeFileSync(process.env.OUT!, `${JSON.stringify({ kind: 'found', step: STEP, side: ride.side, height: face.height, speed: face.speed, peel: face.peel, foot: face.faces[8].foot, start: { ahead: spec.ahead, along: spec.along, speed: spec.speed, heading: spec.heading }, fell: fell ?? null, cols: COLS, limits: LIMITS })}\n${rows.map((p) => JSON.stringify({ kind: 'p', p })).join('\n')}\n`);
