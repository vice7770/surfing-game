import { Euler, Quaternion, Vector3, type Bone, type Object3D } from 'three';
import type { SurferSex } from '../../game/SurferChoice';
import type { BeachWalkerTerrain } from '../BeachWalker';
import type { BeachFootContact } from '../BeachWalkRig';
import type { BeachRunStepper } from '../BeachRunStepper';
import { BONES } from '../rig/humanoidBones';
import { givesUnder } from '../sand/sandStamps';
import { reach } from './reach';
import { createHand, SIDES, SitBody } from './SitBody';
import { createMoment, SIT, SitPlan, type Standing } from './sitPlan';

/** What the walker lends for sitting: its place, its board and its feet. */
export interface SitWalker {
  position: Vector3;
  heading: number;
  readonly group: Object3D;
  readonly carriedBoard: Object3D;
  readonly runner: BeachRunStepper | undefined;
}

type State = 'walk' | 'settle' | 'down' | 'seated' | 'up';

/** The sea of a beach that names no way to it (the Canyon's). */
const SEA = Math.PI;
/** Facing the sea this nearly is facing it, rad: people don't square up to it. */
const FACING = 30 * (Math.PI / 180);
const TURN_PACE = 0.02;
/** What the seat carries, of a body of 70 kg with its feet on the sand, and a hand leaned on, N. */
const SEAT_LOAD = 550;
const HAND_LOAD = 100;
/** The walk's own pose and the sitting's go over into each other this long, s. */
const OVER = 0.5;
/** Until this far into the way down a change of mind turns it round where it is, s: until the hips go back to sit. */
const TURNS_BACK = 2.3;

/**
 * `?beachSit=on`: at the press of the button the surfer comes to a stand, lays the board on the sand beside them, sits down and looks at the sea; at the next press, or
 * at the stick, they get up with it and walk on. The movement itself is `SitPlan`'s; this says when, and hands the body over from the walk and back.
 */
export class BeachSit {
  state: State = 'walk';
  /** Where in the movement they are, s: in the way down, seated or in the way up. */
  t = 0;
  readonly body: SitBody;
  plan?: SitPlan;
  readonly moment = createMoment();
  private rate = 1;
  private pressed = false;
  private rise = false;
  private readonly bones: Bone[];
  private readonly was: Quaternion[];
  private readonly hips: Bone;
  private readonly hipsWas = new Vector3();
  private readonly boardWas = { position: new Vector3(), quaternion: new Quaternion() };
  private readonly from = new Vector3();
  private readonly to = new Vector3();
  private readonly q = new Quaternion();
  private readonly still = new Vector3();
  private readonly landed: BeachFootContact[] = [];

  constructor(private readonly avatar: Object3D, sex: SurferSex) {
    this.body = new SitBody(avatar, sex);
    this.bones = this.body.drawn;
    this.was = this.bones.map(() => new Quaternion());
    this.hips = this.body.bone(BONES.hips);
  }

  /** The button: sit down, or get up. */
  press(): void {
    this.pressed = true;
  }

  reset(): void {
    this.state = 'walk';
    this.pressed = false;
    this.rise = false;
  }

  /** One frame in the walk's stead: `walk` draws the walk's own, for the input given. Returns the feet that came down. */
  update(dt: number, input: Vector3, terrain: BeachWalkerTerrain, walker: SitWalker, walkOn: (input: Vector3) => readonly BeachFootContact[]): readonly BeachFootContact[] {
    this.landed.length = 0;
    this.go(dt, input, terrain, walker, (stick) => { this.landed.push(...walkOn(stick)); });
    return this.landed;
  }

  private go(dt: number, input: Vector3, terrain: BeachWalkerTerrain, walker: SitWalker, walk: (input: Vector3) => void): void {
    const pressed = this.pressed;
    this.pressed = false;
    const stick = Math.hypot(input.x, input.z) > 0.15;
    if (this.state === 'walk') {
      if (pressed) this.state = 'settle';
      else { walk(input); return; }
    }
    if (this.state === 'settle') {
      if (stick && !pressed) { this.state = 'walk'; walk(input); return; }
      if (!this.settled(dt, terrain, walker, walk)) return;
      this.begin(terrain, walker);
    }
    if (pressed || stick) this.rise = true;
    if (this.state === 'down') {
      // Until the seat is on its way to the sand the movement turns round where it is; after that they sit first.
      const back = this.rise && this.t < TURNS_BACK;
      this.rate += ((back ? -1 : 1) - this.rate) * (1 - Math.exp(-dt / 0.12));
      this.t += dt * this.rate;
      if (this.t <= 0) { this.state = 'walk'; this.rise = false; walk(this.still.set(0, 0, 0)); return; }
      if (this.t < OVER) this.keepWalk(walk, walker);
      this.plan!.down(this.t, this.moment);
      this.lay(walker);
      if (this.t < OVER) this.over(reach(this.t / OVER), walker);
      if (this.t >= SIT.down) { this.state = 'seated'; this.t = 0; }
    } else if (this.state === 'seated') {
      this.t += dt;
      this.plan!.down(SIT.down, this.moment);
      this.lay(walker);
      if (this.rise) this.getUp(terrain, walker);
    } else if (this.state === 'up') {
      this.t += dt;
      walker.position.lerpVectors(this.from, this.to, reach((this.t - 0.5) / (SIT.up - OVER - 0.7)));
      walker.position.y = terrain.heightAt(walker.position.x, walker.position.z);
      walker.group.updateMatrixWorld(true);
      const left = SIT.up - this.t;
      if (left <= 0) { this.state = 'walk'; this.rise = false; walk(stick ? input : this.still.set(0, 0, 0)); return; }
      if (left < OVER) this.keepWalk(walk, walker);
      this.plan!.up(this.t, this.moment);
      this.lay(walker);
      if (left < OVER) this.over(reach(left / OVER), walker);
    }
  }

  /** Comes to a stand with the walk's own steps, facing the sea. */
  private settled(dt: number, terrain: BeachWalkerTerrain, walker: SitWalker, walk: (input: Vector3) => void): boolean {
    const sea = terrain.sea ?? SEA;
    const off = Math.atan2(Math.sin(sea - walker.heading), Math.cos(sea - walker.heading));
    const { runner } = walker;
    const turning = Math.abs(off) > (runner!.idle ? FACING : 0.05) && runner!.speed < 0.3;
    walk(turning ? this.still.set(Math.sin(sea), 0, Math.cos(sea)).multiplyScalar(TURN_PACE) : this.still.set(0, 0, 0));
    if (turning || !runner!.idle || runner!.speed > 0) { this.t = 0; return false; }
    this.t += dt;
    return this.t > 0.15 && SIDES.every((side) => Math.abs(runner!.feet[side].pitch) < 0.01 && Math.abs(runner!.feet[side].lift) < 0.002);
  }

  private begin(terrain: BeachWalkerTerrain, walker: SitWalker): void {
    const { body } = this;
    const { x, y, z } = walker.position;
    body.stand(x, y, z, walker.heading);
    walker.group.updateMatrixWorld(true);
    const cos = Math.cos(walker.heading);
    const sin = Math.sin(walker.heading);
    const sand = (a: number, b: number) => terrain.heightAt(x + a * cos + b * sin, z - a * sin + b * cos) - y;
    const firm = terrain.sand?.under(x, z).firm ?? terrain.firmnessAt?.(x, z) ?? 1;
    this.plan = new SitPlan(body, this.standing(walker, sand), sand, firm, { seat: givesUnder('seat', SEAT_LOAD, firm), hand: givesUnder('hand', HAND_LOAD, firm) });
    this.state = 'down';
    this.t = 0;
    this.rate = 1;
    this.rise = false;
  }

  private standing(walker: SitWalker, sand: (x: number, z: number) => number): Standing {
    const { body } = this;
    const hips = new Vector3();
    const pelvis = new Quaternion();
    const chest = { position: body.at(BONES.spine[2], new Vector3()), quaternion: new Quaternion() };
    const head = new Quaternion();
    body.readTrunk(hips, pelvis, chest.quaternion, head);
    const on = (turn: Quaternion) => new Euler().setFromQuaternion(turn, 'YXZ');
    const [low, high, seen] = [on(pelvis), on(pelvis.clone().invert().multiply(chest.quaternion)), on(head)];
    const board = { position: new Vector3(), quaternion: new Quaternion() };
    body.toPlace(walker.carriedBoard, board.position, board.quaternion);
    return {
      hips, board, chest, shoulder: body.shoulder('left', new Vector3()),
      trunk: { tip: low.x, turn: low.y, tilt: low.z, bend: high.x, twist: high.y, side: high.z, nod: seen.x, look: seen.y, cant: seen.z },
      feet: { left: this.footAt(walker, 'left', sand), right: this.footAt(walker, 'right', sand) },
      hands: { left: body.readHand('left', createHand()), right: body.readHand('right', createHand()) },
    };
  }

  private footAt(walker: SitWalker, side: 'left' | 'right', sand: (x: number, z: number) => number) {
    const foot = walker.runner!.feet[side];
    const { x, z } = this.body.flat(foot.x, foot.z);
    return { x, z, ground: sand(x, z), heading: foot.heading - this.body.heading, pitch: 0, lift: 0, slope: 0 };
  }

  private getUp(terrain: BeachWalkerTerrain, walker: SitWalker): void {
    this.state = 'up';
    this.t = 0;
    this.rise = false;
    this.from.copy(walker.position);
    const back = this.plan!.feetIn;
    this.to.set(this.from.x - Math.sin(walker.heading) * back, 0, this.from.z - Math.cos(walker.heading) * back);
    this.to.y = terrain.heightAt(this.to.x, this.to.z);
    walker.runner!.reset(this.to, walker.heading);
  }

  /** The board where the moment has it. */
  private lay(walker: SitWalker): void {
    const { position, quaternion } = this.moment.board;
    const board = walker.carriedBoard;
    board.position.copy(position).applyMatrix4(this.body.place);
    board.parent!.worldToLocal(board.position);
    this.body.placeQuaternion(quaternion, board.quaternion).premultiply(board.parent!.getWorldQuaternion(this.q).invert());
    board.updateMatrixWorld(true);
  }

  /** The walk's own pose this frame, kept to go over from it or to it. */
  private keepWalk(walk: (input: Vector3) => void, walker: SitWalker): void {
    walk(this.still.set(0, 0, 0));
    this.bones.forEach((bone, i) => this.was[i].copy(bone.quaternion));
    this.hipsWas.copy(this.hips.position);
    this.boardWas.position.copy(walker.carriedBoard.position);
    this.boardWas.quaternion.copy(walker.carriedBoard.quaternion);
  }

  /** `k` of the way from the walk's pose to the sitting's. */
  private over(k: number, walker: SitWalker): void {
    walker.carriedBoard.position.lerp(this.boardWas.position, 1 - k);
    walker.carriedBoard.quaternion.slerp(this.boardWas.quaternion, 1 - k);
    this.bones.forEach((bone, i) => bone.quaternion.slerp(this.was[i], 1 - k));
    this.hips.position.lerp(this.hipsWas, 1 - k);
    this.avatar.updateMatrixWorld(true);
  }
}
