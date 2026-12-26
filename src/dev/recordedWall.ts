/**
 * Dev only (step 3): a recorded wave of the Canyon with its steep part (`src/dev/steepWave.ts` of `claude/canyon-steep`), put in the place of the test strip for the stiff surfer and the game's: the same names for the
 * crest, the place along from the white and the height, with the start of the ride at x = 0 and the crest there at z = 0.
 */
import type { SurfWater, WaterSample } from '../physics/SurfWater';

/** What is used of `SteepWave`. */
export interface RecordedWave extends SurfWater { readonly from: number; readonly to: number; readonly front: number; readonly way: 1 | -1; readonly pace?: number; time: number; seek(time: number): void; crestAt(x: number): number; footAt(x: number): number; highAt(x: number): number; shareAt(x: number): number; goesWith?(velocity?: { x: number; y: number; z: number }): void }

/** What a ride asks of the wave it is on; `SteepStrip` has it all but `highOf`. */
export interface Wall { time: number; foam: number; side: 1 | -1; readonly height: number; crestAt(time: number, x?: number): number; along(x: number, time: number): number; highOf?(x: number, y: number): number;
  /** The wall's height at a place now, m. */
  highAt?(x: number): number;
  /** The recording has come to its end. */
  readonly over?: boolean }

export class RecordedWall implements Wall, SurfWater {
  foam = 0;
  readonly side: 1 | -1;
  /** Where the ride starts in the recording: x and z of its own zero, and the time, s. */
  private readonly x0: number;
  private readonly z0: number;
  /** The wall's height beside the white where the ride begins, m; `highOf` goes by the height a place has at its own time. */
  readonly height: number;
  private low = 0;
  private top = 1;
  private now = 0;
  /** `along`: how far from the white the ride starts, m. */
  constructor(readonly wave: RecordedWave, readonly start: number, along: number) {
    wave.seek(start);
    this.side = wave.way;
    this.x0 = wave.front + wave.way * along;
    const crest = wave.crestAt(this.x0), high = wave.highAt(wave.front + wave.way);
    this.z0 = Number.isFinite(crest) ? crest : wave.crestAt(wave.front + wave.way);
    this.height = Number.isFinite(high) ? high : 1.7;
  }
  /** How fast the wave runs to the beach beside the white, m/s. */
  get speed(): number { const pace = this.wave.pace; return pace !== undefined && Number.isFinite(pace) ? pace : 8; }
  get time(): number { return this.now; }
  set time(t: number) { this.now = t; this.wave.seek(this.start + t); }
  /** Whether the recording still has a moment. */
  get over(): boolean { return this.start + this.now >= this.wave.to - 1e-6; }
  /** The wall's height at a place, m. */
  highAt(x: number): number { return this.wave.highAt(x + this.x0); }
  crestAt(_time: number, x = 0): number { const z = this.wave.crestAt(x + this.x0); return (Number.isFinite(z) ? z : this.wave.crestAt(this.wave.front + this.side)) - this.z0; }
  along(x: number, _time: number): number { return this.side * (x + this.x0 - this.wave.front); }
  /** How high up the wall a place is, 0 at its foot to 1 at its crest. */
  highOf(x: number, y: number): number {
    const at = x + this.x0, h = this.wave.highAt(at), z = this.wave.crestAt(at);
    if (Number.isFinite(h) && Number.isFinite(z)) { this.top = this.wave.surfaceAt(at, z); this.low = this.top - h; }
    return (y - this.low) / Math.max(0.3, this.top - this.low);
  }
  setSampleTime(offset: number): void { this.wave.setSampleTime?.(offset); }
  /** The small recording takes no push, a sea kept whole may (`seaKeep.ts`). */
  addReaction(x: number, z: number, jx: number, jy: number, jz: number): void { this.wave.addReaction(x + this.x0, z + this.z0, jx, jy, jz); }
  /** Before a tick: how fast the board goes, for a wave that answers as the game's runner does; without a speed: the surfer is being put on it. */
  goesWith(velocity?: { x: number; y: number; z: number }): void { this.wave.goesWith?.(velocity); }
  surfaceAt(x: number, z: number): number { return this.wave.surfaceAt(x + this.x0, z + this.z0); }
  sampleAt(x: number, y: number, z: number, out: WaterSample): WaterSample { return this.wave.sampleAt(x + this.x0, y, z + this.z0, out); }
}
