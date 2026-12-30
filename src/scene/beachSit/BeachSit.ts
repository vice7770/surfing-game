import { Euler, Quaternion, Vector3, type Bone, type Object3D } from 'three';
import type { SurferSex } from '../../game/SurferChoice';
import type { BeachWalkerTerrain } from '../BeachWalker';
import type { BeachFootContact, BeachFootPlacement } from '../BeachWalkRig';
import type { BeachRunStepper } from '../BeachRunStepper';
import { BONES } from '../rig/humanoidBones';
import type { SandFeet } from '../sand/sandFeet';
import { givesUnder } from '../sand/sandStamps';
import { reach } from './reach';
import { createHand, SIDES, SitBody } from './SitBody';
import { canSitAt, washComes, type WaterAt } from './sitPlace';
import { SitRest } from './sitRest';
import { createMoment, PALM, SIT, SitPlan, type Standing } from './sitPlan';

/** What the walker lends for sitting: its place, its board and its feet. */
export interface SitWalker {
  position: Vector3;
  heading: number;
  readonly group: Object3D;
  readonly carriedBoard: Object3D;
  readonly runner: BeachRunStepper | undefined;
  /** `?beachSand=deep`: how deep each foot stands. */
  readonly feetInSand: SandFeet | undefined;
}

type State = 'walk' | 'settle' | 'down' | 'seated' | 'up';

const placed = (): BeachFootPlacement => ({ x: 0, z: 0, heading: 0, pitch: 0, lift: 0 });

/** The sea of a beach that names no way to it (the Canyon's). */
const SEA = Math.PI;
/** Facing the sea this nearly is facing it, rad: people don't square up to it. */
const FACING = 30 * (Math.PI / 180);
const TURN_PACE = 0.02;
/** The run's top pace, m/s (`beachRunGait.ts`). */
const FULL_RUN = 3.6;
/** What the seat carries, of a body of 70 kg with its feet on the sand, and a hand leaned on, N. */
const SEAT_LOAD = 550;
const HAND_LOAD = 150;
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
  private water?: WaterAt;
  private rest?: SitRest;
  /** How hard they came, 0 (standing) to 1 (a full run): what they still breathe for. */
  private work = 0;
  private readonly bones: Bone[];
  private readonly was: Quaternion[];
  private readonly stood: Quaternion[];
  private readonly hips: Bone;
  private readonly hipsWas = new Vector3();
  private readonly boardWas = { position: new Vector3(), quaternion: new Quaternion() };
  private readonly from = new Vector3();
  private readonly to = new Vector3();
  private readonly q = new Quaternion();
  private readonly still = new Vector3();
  private readonly landed: BeachFootContact[] = [];
  /** The walk has drawn this picture's feet, and pressed them. */
  private walked = false;
  private readonly spot = new Vector3();
  private readonly along = new Vector3();
  private readonly foot = { left: placed(), right: placed() };
  private readonly down = { left: true, right: true };

  constructor(private readonly avatar: Object3D, sex: SurferSex) {
    this.body = new SitBody(avatar, sex);
    this.bones = this.body.drawn;
    this.was = this.bones.map(() => new Quaternion());
    this.stood = this.bones.map(() => new Quaternion());
    this.hips = this.body.bone(BONES.hips);
  }

  /** The button: sit down, or get up. `water` is the depth over the sand at a place, m. */
  press(water?: WaterAt): void {
    this.pressed = true;
    this.water = water;
  }

  reset(): void {
    this.state = 'walk';
    this.t = 0;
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
      const { x, z } = walker.position;
      if (!pressed || !canSitAt(terrain, x, z, this.facing(terrain, walker), this.water)) { walk(input); return; }
      this.state = 'settle';
      this.t = 0;
      this.work = Math.min(1, walker.runner!.speed / FULL_RUN);
    }
    if (this.state === 'settle') {
      if (stick && !pressed) { this.state = 'walk'; walk(input); return; }
      if (!this.settled(dt, terrain, walker, walk)) return;
      // They have come some way since the press: the place must still do.
      if (!canSitAt(terrain, walker.position.x, walker.position.z, walker.heading, this.water)) { this.state = 'walk'; return; }
      this.begin(terrain, walker);
    }
    if (pressed || stick || (this.state !== 'up' && washComes(this.from.x, this.from.z, walker.heading, terrain.sea ?? SEA, this.water))) this.rise = true;
    this.walked = false;
    if (this.state === 'down') {
      // Until the seat is on its way to the sand the movement turns round where it is; after that they sit first.
      const back = this.rise && this.t < TURNS_BACK;
      this.rate += ((back ? -1 : 1) - this.rate) * (1 - Math.exp(-dt / 0.12));
      this.t += dt * this.rate;
      if (this.t <= 0) { this.leave(input, walk); return; }
      if (this.t < OVER) this.keepWalk(walk, walker);
      this.sink(walker);
      this.plan!.down(this.t, this.moment);
      this.lay(walker);
      if (this.t < OVER) this.over(reach(this.t / OVER), walker);
      this.print(dt, terrain, walker);
      if (this.t >= SIT.down) { this.state = 'seated'; this.t = 0; }
    } else if (this.state === 'seated') {
      this.t += dt;
      this.sink(walker);
      this.plan!.seated(this.rest!.step(dt), this.moment);
      this.lay(walker);
      this.print(dt, terrain, walker);
      if (this.rise) this.getUp(terrain, walker);
    } else if (this.state === 'up') {
      this.t += dt;
      walker.position.lerpVectors(this.from, this.to, reach((this.t - 0.5) / (SIT.up - OVER - 0.7)));
      walker.position.y = terrain.heightAt(walker.position.x, walker.position.z);
      walker.group.updateMatrixWorld(true);
      const left = SIT.up - this.t;
      if (left <= 0) { this.leave(input, walk); return; }
      if (left < OVER) this.keepWalk(walk, walker);
      this.sink(walker);
      this.plan!.up(this.t, this.moment);
      this.lay(walker);
      if (left < OVER) this.over(reach(left / OVER), walker);
      this.print(dt, terrain, walker);
    }
  }

  /** Which way they will face, sitting where they are now. */
  private facing(terrain: BeachWalkerTerrain, walker: SitWalker): number {
    const sea = terrain.sea ?? SEA;
    const off = Math.atan2(Math.sin(sea - walker.heading), Math.cos(sea - walker.heading));
    return Math.abs(off) > FACING ? sea : walker.heading;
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
    this.bones.forEach((bone, i) => this.stood[i].copy(bone.quaternion));
    const firm = terrain.sand?.under(x, z).firm ?? terrain.firmnessAt?.(x, z) ?? 1;
    const gives = (kind: 'seat' | 'hand', newtons: number) => terrain.sand?.gives(kind, newtons, x, z) ?? givesUnder(kind, newtons, firm);
    this.plan = new SitPlan(body, this.standing(walker, sand), sand, firm, { seat: gives('seat', SEAT_LOAD), hand: gives('hand', HAND_LOAD) });
    this.rest = new SitRest(x + z * 3.7, this.work);
    this.from.copy(walker.position);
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
    const sunk = walker.feetInSand ? walker.feetInSand.body - walker.feetInSand.raise[side] : 0;
    return { x, z, ground: sand(x, z) - sunk, heading: foot.heading - this.body.heading, pitch: 0, lift: 0, slope: 0 };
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

  /** `?beachSand=deep`: how deep the feet stand, for the pose. */
  private sink({ feetInSand }: SitWalker): void {
    if (feetInSand) for (const side of SIDES) this.plan!.sunk[side] = feetInSand.body - feetInSand.raise[side];
  }

  /** `?beachSand=deep`: what of the body and the board is on the sand this picture, as it is drawn. */
  private print(dt: number, { sand, heightAt }: BeachWalkerTerrain, walker: SitWalker): void {
    if (!sand) return;
    const { body, moment, spot, along, foot: feet, down } = this;
    sand.layBoard(walker.carriedBoard.matrixWorld);
    // The feet, unless the walk has pressed them already.
    if (!this.walked && walker.feetInSand) {
      for (const side of SIDES) {
        const { x, z, heading, pitch, lift } = moment.pose.feet[side];
        spot.set(x, 0, z).applyMatrix4(body.place);
        Object.assign(feet[side], { x: spot.x, z: spot.z, heading: heading + body.heading, pitch, lift });
        down[side] = lift < 1e-3;
      }
      walker.feetInSand.step(dt, feet, down, 0, sand.under);
      walker.feetInSand.soles(feet, body, (sole) => sand.press(sole, dt));
    }
    // The seat, its lowest skin under the hip joints.
    spot.copy(moment.pose.hips).applyMatrix4(body.place);
    const seat = spot.y - body.seat;
    if (seat < heightAt(spot.x, spot.z)) sand.lay({ kind: 'seat', x: spot.x, z: spot.z, heading: body.heading + moment.pose.turn, depth: heightAt(spot.x, spot.z) - seat });
    // A hand with its palm down, by its wrist as drawn: lowest at its heel or, that raised, at its fingertips.
    for (const side of SIDES) {
      if (this.along.set(0, 1, 0).applyQuaternion(moment.hands[side].turn).y < 0.7 || along.set(0, 0, 1).applyQuaternion(moment.hands[side].turn).y < -0.75) continue;
      const wrist = body.at(BONES.hand[side], spot);
      const low = Math.min(wrist.y - PALM.wrist, wrist.y + along.y * PALM.long - PALM.tips);
      const flat = Math.atan2(along.x, along.z);
      wrist.addScaledVector(along, 0.07).applyMatrix4(body.place);
      const depth = heightAt(wrist.x, wrist.z) - body.place.elements[13] - low;
      if (depth <= 0) continue;
      sand.lay({ kind: 'hand', side, x: wrist.x, z: wrist.z, heading: flat + body.heading, depth, pitch: Math.min(0, Math.asin(along.y) + PALM.lies) });
    }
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

  /** The walk leaves some bones as they are (shoulder blades, toes, fingers): puts them back to how it had them. */
  private giveBack(): void {
    this.bones.forEach((bone, i) => bone.quaternion.copy(this.stood[i]));
  }

  private leave(input: Vector3, walk: (input: Vector3) => void): void {
    this.state = 'walk';
    this.t = 0;
    this.rise = false;
    this.giveBack();
    walk(input);
  }

  /** The walk's own pose this frame, kept to go over from it or to it. */
  private keepWalk(walk: (input: Vector3) => void, walker: SitWalker): void {
    this.giveBack();
    walk(this.still.set(0, 0, 0));
    this.walked = true;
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
