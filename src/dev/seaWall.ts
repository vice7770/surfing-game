/** Dev only: a surfer in the running sea, with the wall read from the sea's own lanes, so that the tables of `docs/research/stability/wall-turn/answers.ts` read them as they read a surfer on the bench (`sense` in `rideTable.ts`). It only reads. */
import type { RideSession } from '../physics/RideSession';
import type { SurfWater } from '../physics/SurfWater';
import type { SurfZoneSimulation } from '../wave/SurfZoneSimulation';
import { STEEP_SLOTS, STEEP_SLOT_FLOATS, emptyLane, steepFoot } from '../wave/steepMap';

/** The wall of one wave of the sea: found by where the wave's crest is, and followed by the wave's number. */
export class SeaWall {
  time = 0;
  /** The wave's number, 0 while none is followed. */
  id = 0;
  low = 0;
  private slot = -1;
  private readonly lane = emptyLane();
  constructor(readonly sim: SurfZoneSimulation) {}
  /** Looks for a wall whose crest lies within 4 m of `crest` at `x` (or, where the wall doesn't reach, at its nearest end). */
  find(x: number, crest: number): boolean {
    const { lanes, map } = this.sim.steep!; let near = 4; this.id = 0; this.slot = -1;
    for (let s = 0; s < STEEP_SLOTS; s += 1) { const o = s * STEEP_SLOT_FLOATS; if (!(lanes[o + 1] > 0)) continue; const at = Math.max(Math.min(map.from(s), map.to(s)), Math.min(Math.max(map.from(s), map.to(s)), x)); if (!map.laneAt(s, at, this.lane)) continue; const off = Math.abs(this.lane.zc + this.lane.d - crest); if (off < near) { near = off; this.slot = s; this.id = Math.round(lanes[o + 6]); } }
    return this.id > 0;
  }
  /** Whether the wave still has a wall; its place in the list may change from step to step. */
  follow(): boolean {
    if (!this.id) return false; const { lanes } = this.sim.steep!; for (let s = 0; s < STEEP_SLOTS; s += 1) if (lanes[s * STEEP_SLOT_FLOATS + 1] > 0 && Math.round(lanes[s * STEEP_SLOT_FLOATS + 6]) === this.id) { this.slot = s; return true; } this.id = 0; this.slot = -1; return false;
  }
  private at(x: number): boolean { return this.slot >= 0 && this.sim.steep!.map.laneAt(this.slot, x, this.lane); }
  /** Where the white's end is along the shore, and which way it runs. */
  get front(): number { return this.sim.steep!.lanes[this.slot * STEEP_SLOT_FLOATS + 4]; }
  get way(): 1 | -1 { return this.sim.steep!.lanes[this.slot * STEEP_SLOT_FLOATS + 5] < 0 ? -1 : 1; }
  crestAt(_time: number, x: number): number { return this.at(x) ? this.lane.zc + this.lane.d : NaN; }
  footAt(x: number): number { return this.at(x) ? this.lane.zc + this.lane.d + steepFoot(this.lane) : NaN; }
  highAt(x: number): number { return this.at(x) ? this.lane.top - this.lane.low : NaN; }
  /** How much of its full shape the wall has at a place, 0 to 1. */
  shareAt(x: number): number { return this.at(x) ? this.lane.g : 0; }
  highOf(x: number, y: number): number { if (!this.at(x)) return NaN; this.low = this.lane.low; return (y - this.lane.low) / Math.max(0.3, this.lane.top - this.lane.low); }
}
/** What `sense` asks of a ride (`FaceRide`), told of a surfer in the sea. */
export class SeaRide {
  constructor(readonly session: RideSession, readonly water: SurfWater, readonly face: SeaWall) {}
  get side(): 1 | -1 { return this.face.way; }
  get ahead(): number { const { x, z } = this.session.board.centerOfMass; return z - this.face.crestAt(0, x); }
  get along(): number { return this.face.way * (this.session.board.centerOfMass.x - this.face.front); }
}
