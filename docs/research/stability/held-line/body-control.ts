/**
 * 3.9q 1c's still-frame control (REGISTRATION.md, the coordinator's amendment 1, 1c.4): for `trim` and
 * `compress-frontside`, Regular, on surfer1, the stance report's reading (`scripts/stance-report.ts`: a fresh skeleton, its
 * gauge at rest, `PosedBody`, `drawnStance` → `gauge.measure`) against the 1c tap's own rig and measuring function
 * (`body-measure.ts`) on the same stance drawn the same way. Every measure the tap writes from the gauge must be equal at
 * zero tolerance (the tap's are rounded as it writes them, so the stance report's are rounded the same way first).
 * usage: node body-control.mjs   (from the worktree's root: it reads public/assets/surfers/surfer1.glb)
 */
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { drawnStance } from '../../../../src/dev/ridingPoses';
import { readGlbSkeleton } from '../../../../src/scene/rig/glbSkeleton';
import { PosedBody } from '../../../../src/scene/rig/posedBody';
import { StanceGauge } from '../../../../src/scene/rig/stanceGauge';
import { bodyMeasures, bodyRig } from './body-measure';

const bytes = readFileSync('public/assets/surfers/surfer1.glb');
const buffer = () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
const at = new Vector3(0, 0.03, 0);
const r = (x: number, n: number): number | null => (Number.isFinite(x) ? Number(x.toFixed(n)) : null);
let ok = true;
for (const id of ['trim', 'compress-frontside']) {
  // The stance report's reading, exactly as `scripts/stance-report.ts` takes it.
  const { bones } = readGlbSkeleton(buffer());
  const gauge = new StanceGauge(bones);
  const body = new PosedBody(bones);
  const report = drawnStance(id, 'regular', at, (step) => body.update(step));
  const a = gauge.measure(report.state, 'regular');
  const want: Record<string, number | null> = {
    kF: r(180 - a.kneeFront, 3), kR: r(180 - a.kneeRear, 3), hD: r(a.hipsDeck, 4), tF: r(a.trunkFlexion, 3), tP: r(a.trunkPitch, 3),
    tT: r(a.trunkTilt, 3), lean: r(a.lean, 3), cT: r(a.chestTwist, 3), hT: r(a.hipTwist, 3), tw: r(a.chestTwist - a.hipTwist, 3),
    hY: r(a.headYaw, 3), hP: r(a.headPitch, 3), lA: r(a.leadArm, 3), tA: r(a.trailArm, 3), lE: r(a.leadElbow, 3), tE: r(a.trailElbow, 3),
    sD: r(a.shoulderDrop, 3),
  };
  // The 1c tap's rig and measuring function on the same stance, drawn the same way.
  const rig = bodyRig(buffer());
  const tapped = drawnStance(id, 'regular', at, (step) => rig.body.update(step));
  const got = bodyMeasures(rig, tapped.state, 'regular');
  const diff = Object.keys(want).filter((k) => want[k] !== got[k]);
  ok = ok && diff.length === 0 && report.reached === tapped.reached;
  console.log(`${id} regular surfer1: reached ${report.reached}/${tapped.reached}; ${Object.keys(want).length} measures, `
    + `${diff.length ? `DIFFER ${diff.map((k) => `${k} ${want[k]} vs ${got[k]}`).join(', ')}` : 'all equal'}; `
    + `knees ${want.kF}/${want.kR} deg flexed, hips over the deck ${want.hD} m (${got.hDh} head lengths of ${rig.headLength.toFixed(4)} m), `
    + `trunk ${want.tF}/${want.tP} deg, twist ${want.tw} deg`);
}
console.log(ok ? 'CONTROL PASSES' : 'CONTROL FAILS');
process.exit(ok ? 0 : 1);
