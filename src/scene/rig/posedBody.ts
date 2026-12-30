import type { Bone } from 'three';
import { BodyInertia } from './bodyInertia';
import { CauseFilter } from './causeFilter';
import { DeepBody } from './deepBody';
import { FallenSides } from './fallenSides';
import { takeOwnRise } from './getUp';
import { RIG_SWITCHES } from './stanceBlend';
import { HumanoidRig } from './HumanoidRig';
import { PointInertia } from './pointInertia';
import type { RiderVisualState } from './riderVisualState';

export interface PosedBodyOptions {
  /** Blend the switches out: the physics' points' jumps before the rig (`PointInertia`) and the rig's own after it (`BodyInertia`); on by default. */
  inertia?: boolean;
  /** Each layer alone (for the body film): the points', and the bones'. */
  points?: boolean;
  bones?: boolean;
  /** The motion filter (`CauseFilter`, the animation-realism plan's §4): the board's wobble kept out of the trunk; on by default. */
  filter?: boolean;
  /** The fallen body's limbs taken by side (`FallenSides`, the animation-realism plan's phase 4); on by default. */
  sides?: boolean;
}

/**
 * The drawn body's posing from a visual state (the riding-body plan): the
 * physics' points blended where they jump, the motion filter keeping the
 * board's fast wobble in the legs, the rig solving the skeleton from them, and
 * the rig's own switches blended out; fallen, the limbs' points taken by side
 * first (`FallenSides`). The page's surfers (local and online)
 * and the body film pose through this, so the film measures what the page
 * draws. The points are blended and filtered in place: whatever else draws
 * from the state after it (the leash) follows the drawn body.
 */
export class PosedBody {
  readonly rig: HumanoidRig;
  private readonly sides?: FallenSides;
  private readonly points?: PointInertia;
  private readonly filter?: CauseFilter;
  private readonly inertia?: BodyInertia;
  /** `?deepBody=on`: the inside arm and the knees out of the water in a deep turn. */
  readonly deep: DeepBody;

  constructor(bones: Map<string, Bone>, options: PosedBodyOptions = {}) {
    this.rig = new HumanoidRig(bones);
    if (options.sides ?? true) this.sides = new FallenSides();
    const inertia = options.inertia ?? true;
    if (options.points ?? inertia) this.points = new PointInertia();
    if (options.filter ?? true) this.filter = new CauseFilter();
    if (options.bones ?? inertia) this.inertia = new BodyInertia(bones);
    this.deep = new DeepBody(bones);
  }

  /** Forgets the motion: the next state is drawn as the rig solves it (a new tile of the surfer sheet, a teleport). */
  reset(): void {
    this.rig.reset();
    this.sides?.reset();
    this.points?.reset();
    this.filter?.reset();
    this.inertia?.reset();
    this.deep.reset();
  }

  update(state: RiderVisualState): void {
    takeOwnRise(state);
    // With muscles (`?fallBody=muscles`) each limb's point is on its own side already.
    if (RIG_SWITCHES.fallBody !== 'muscles') this.sides?.apply(state);
    this.points?.apply(state);
    const cues = this.filter?.apply(state);
    this.rig.solve(state, cues);
    if (this.inertia) this.rig.markFeet(state);
    // `?topBody=on`: the board throws the legs round with it, and that is no jump of theirs.
    const thrown = this.rig.gettingUp === undefined && this.filter?.top.carries;
    this.inertia?.apply(state, thrown ? 'board' : this.rig.gettingUp);
    this.rig.settleArms(state);
    if (this.inertia) {
      this.rig.shareNeck(state.clock);
      this.rig.holdFeet(state, !thrown);
    }
    this.rig.drawHands(state);
    if (RIG_SWITCHES.deepBody === 'on') this.deep.apply(state);
  }
}
