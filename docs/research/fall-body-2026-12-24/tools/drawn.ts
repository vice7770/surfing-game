/** The drawn body of a session without a page: the game's own skeleton posed step by step as the page poses it (`PhysicalMode`), so the drawing can be measured beside the physics. Env: BODY=old and BACK=old, without the clips' movements and the round back. */
import { readFileSync } from 'node:fs';
import { type Bone, Quaternion, Vector3 } from 'three';
import { readGlbSkeleton } from '../../../../src/scene/rig/glbSkeleton';
import { BONES } from '../../../../src/scene/rig/humanoidBones';
import { PosedBody } from '../../../../src/scene/rig/posedBody';
import { RiderMotion } from '../../../../src/scene/rig/riderMotion';
import { createRiderVisualState, NO_STROKE, readRiderSnapshot } from '../../../../src/scene/rig/riderVisualState';
import { RIG_SWITCHES } from '../../../../src/scene/rig/stanceBlend';
import { RIDER_SNAPSHOT, writeRiderSnapshot } from '../../../../src/wave/SurfZoneRunner';
import { standRiseTime } from '../../../../src/physics/AttachedRider';

type Any = any;
const bytes = readFileSync(process.env.GLB ?? 'public/assets/surfers/surfer1.glb');
Object.assign(RIG_SWITCHES, { twistHips: 'whole', turnLead: 'on', turnTrunk: 'into', bodyMoves: process.env.BODY === 'old' ? undefined : 'clips' });
export const NAMES = { hips: BONES.hips, chest: BONES.spine[2], neck: BONES.neck, head: BONES.head, leftArm: BONES.arm.left, rightArm: BONES.arm.right, leftElbow: BONES.foreArm.left, rightElbow: BONES.foreArm.right, leftHand: BONES.hand.left, rightHand: BONES.hand.right, leftHip: BONES.upLeg.left, rightHip: BONES.upLeg.right, leftKnee: BONES.leg.left, rightKnee: BONES.leg.right, leftFoot: BONES.foot.left, rightFoot: BONES.foot.right } as const;
export type Drawing = Record<keyof typeof NAMES | 'top', number[]>;

export class DrawnSurfer {
  readonly bones: Map<string, Bone>;
  readonly turn = new Quaternion();
  readonly state = createRiderVisualState();
  private readonly body: PosedBody;
  private readonly motion = new RiderMotion();
  private readonly rider = new Float64Array(RIDER_SNAPSHOT.length);
  private readonly top?: Bone;
  constructor(private readonly session: Any, options: Any = {}) {
    RIG_SWITCHES.fallUp ??= options.fallUp; RIG_SWITCHES.fallBody = options.fallBody; RIG_SWITCHES.fallStart = options.fallStart; RIG_SWITCHES.backShape = options.backShape ?? (process.env.BACK === 'old' ? undefined : 'human');
    this.bones = readGlbSkeleton(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer).bones;
    this.body = new PosedBody(this.bones, { inertia: process.env.INERTIA !== 'off' });
    this.top = [...this.bones.values()].find((b) => /HeadTop|Head_end|HeadEnd/i.test(b.name));
    this.state.rise = standRiseTime(options.standRise); this.state.riseGentle = options.standRise === 'gentle';
  }
  /** Draws the session as it is now, at `t` s. */
  draw(t: number, input: Any = {}): Drawing {
    const { session, state } = this, { rider, board } = session, v = new Vector3(), on = rider.attached;
    writeRiderSnapshot(session, false, this.rider, v);
    const p = board.position, q = board.orientation;
    readRiderSnapshot(this.rider, [p.x, p.y, p.z, q.x, q.y, q.z, q.w], state);
    state.separation = on ? undefined : session.separation; state.stance = 'regular';
    state.look = state.steer = on ? rider.flowLook ?? 0 : 0;
    Object.assign(state.held, { stick: input.steer ?? 0, crouch: input.crouch ?? 0, compress: input.compress ?? 0 });
    state.touch[0] = on ? rider.handTouch(0) : 0; state.touch[1] = on ? rider.handTouch(1) : 0;
    state.pumpSwing = 0; state.phaseBegan = on ? t - rider.inPhase : Number.NaN;
    Object.assign(state.stroke, on ? rider.paddleStroke : NO_STROKE);
    state.swim.holding = !on && session.recovery.state !== 'free';
    state.stroking = input.paddle && state.phase === 'prone' ? 1 : 0;
    this.motion.update(state, t); state.clock = t; this.body.update(state);
    const out = {} as Drawing;
    for (const [k, name] of Object.entries(NAMES)) out[k as keyof Drawing] = this.bones.get(name)!.getWorldPosition(v).toArray();
    // The crown, or 0.18 m on from the head's joint along the head's own up.
    if (this.top) out.top = this.top.getWorldPosition(v).toArray();
    else { const head = this.bones.get(BONES.head)!; out.top = head.localToWorld(v.set(0, 0.18, 0)).toArray(); }
    return out;
  }
}
