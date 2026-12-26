import { Vector3 } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { PlaneWater } from '../../physics/PlaneWater';
import { RideSession, type RideInput } from '../../physics/RideSession';
import { RIDER_SNAPSHOT, writeRiderSnapshot } from '../../wave/SurfZoneRunner';
import { HumanoidRig, RIG_SWITCHES } from './HumanoidRig';
import { POINT, createRiderVisualState, readRiderSnapshot } from './riderVisualState';
import { HEAD_CENTRE, StanceGauge } from './stanceGauge';
import { createTestHumanoid } from './testHumanoid';

const STEP = 1 / 60;
const rest: RideInput = { paddle: false, popUp: false, steer: 0 };
interface Frame { fallen: boolean; holding: boolean; off: number; head: Vector3 }

/** A fall on still water, afloat, then to the board (the get-up button from 3 s), held by it for two seconds, then on it: each frame's drawn head against the physics'. */
function drawn(fallUp?: 'on'): Frame[] {
  RIG_SWITCHES.fallUp = fallUp;
  const water = new PlaneWater({ depth: 4 }), session = new RideSession({ climbUnder: 'on', climbWater: 'board' }), v = new Vector3();
  session.place({ x: 0, z: 0, heading: 0, speed: 3, phase: 'standing' }, water); session.separate('balance');
  const recovery = session.recovery as unknown as { align: (...a: unknown[]) => boolean }, align = recovery.align; let held = 0;
  recovery.align = function (...a) { held += STEP; const turned = align.apply(this, a); return held > 2 && turned; };
  const { bones } = createTestHumanoid(), rig = new HumanoidRig(bones), gauge = new StanceGauge(bones), state = createRiderVisualState();
  const rider = new Float64Array(RIDER_SNAPSHOT.length), board = new Float64Array(8), out: Frame[] = [];
  for (let i = 0; i < 600; i += 1) {
    session.step(STEP, water, { ...rest, popUp: i > 180 && !session.rider.attached, reel: i > 180 && !session.rider.attached });
    writeRiderSnapshot(session, false, rider, v); session.board.position.toArray(board, 0); session.board.orientation.toArray(board, 3);
    readRiderSnapshot(rider, board, state); state.clock = (i + 1) * STEP; state.swim.holding = !session.rider.attached && session.recovery.state !== 'free';
    rig.solve(state);
    const joints = gauge.joints(), neck = joints.head.clone().sub(joints.neck).normalize(), head = joints.head.clone().addScaledVector(neck, HEAD_CENTRE);
    out.push({ fallen: state.phase === 'fallen', holding: state.swim.holding, off: head.distanceTo(state.points[POINT.head]), head });
  }
  return out;
}
const most = (frames: Frame[], of: (f: Frame) => number) => Math.max(...frames.map(of));
/** The drawn head's fastest change of speed from one frame to the next, m/s: a jump shows here. */
const jump = (frames: Frame[]) => Math.max(...frames.slice(2).map((f, i) => f.head.clone().sub(frames[i + 1].head).sub(frames[i + 1].head.clone().sub(frames[i].head)).length() / STEP));

describe('the fallen body drawn with its head where the physics has it (`?fallUp=on`)', () => {
  afterEach(() => { RIG_SWITCHES.fallUp = undefined; });
  it('puts the drawn head at the one that breathes, in the water and at the board; without the switch it stands well over it', () => {
    const off = drawn(), on = drawn('on'), late = (f: Frame[]) => f.slice(20).filter((x) => x.fallen);
    expect(late(on).length).toBeGreaterThan(180); expect(late(on).some((f) => f.holding)).toBe(true);
    expect(most(late(off), (f) => f.off)).toBeGreaterThan(0.25);
    expect(most(late(on), (f) => f.off)).toBeLessThan(0.06);
  });
  it('comes in with the fall and goes with the climb: no jump, and it ends the same on the board', () => {
    const off = drawn(), on = drawn('on');
    expect(on.at(-1)!.fallen).toBe(false);
    expect(on.at(-1)!.head.distanceTo(off.at(-1)!.head)).toBeLessThan(1e-9);
    expect(jump(on)).toBeLessThan(1.5);
  });
});
