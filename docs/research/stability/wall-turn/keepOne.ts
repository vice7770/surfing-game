/** The Canyon's sea as the game runs it, and its waves with a steep wall kept as small files for `src/dev/steepWave.ts`, ten times a second (`keep.ts`, `keepWalk.ts`). */
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
import { STEEP_HEAD, STEEP_LANES, STEEP_LANE_STRIDE, STEEP_SLOTS, STEEP_SLOT_FLOATS } from '../../../../src/wave/steepMap';
import { WAVE } from '../../../../src/dev/steepWave';
import { pack, type Frame } from '../../canyon-steep-2026-12-23/probe/pack';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const { w: W, d: D, dx: DX, side: SIDE, behind: BACK } = WAVE, STEP = 1 / 60;
/**
 * One of the Canyon's seas at the player's address, reckoned on the processor. `start`: 'warm' runs from the sea's first second in steps of 1/60 s; 'spun-up' takes the first two periods (28 s on Big) at once in the sea's own shorter steps, as the
 * game does before it shows anything: no player ever sees a wave of those seconds.
 */
export function seaOf(swell: string, seed: number, address: string, start: 'warm' | 'spun-up' = 'warm'): SurfZoneSimulation {
  (globalThis as Any).location = { search: address }; const settings = physicalSettingsFor('canyon', { swell, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
  return new SurfZoneSimulation({ ...surfZoneConfigFor(settings as Any, seed, true), compute: 'cpu' } as Any, start);
}
/** Writes down the waves of a sea that have a steep wall: `look` every sixth step (the first, the seventh, …), `files` at the end. */
export class WaveKeeper {
  private readonly waves = new Map<number, Frame[]>();
  constructor(private readonly sim: SurfZoneSimulation, private readonly swell: string, private readonly seed: number) {}
  look(): void {
    const { sim } = this, s = sim.solver as Any, t = s.time as number, at = (field: ArrayLike<number>, x: number, z: number): number => s.sampleCentered(field, x, z); if (!sim.steep?.live) return; const { lanes } = sim.steep;
    for (let slot = 0; slot < STEEP_SLOTS; slot += 1) {
      const o = slot * STEEP_SLOT_FLOATS; if (!(lanes[o + 1] > 0)) continue;
      const x = lanes[o] - SIDE, middle = lanes[o + STEEP_HEAD + (STEEP_LANES >> 1) * STEEP_LANE_STRIDE], z = Math.round(middle) - BACK, field = new Int16Array(W * D * 3), id = Math.round(lanes[o + 6]);
      for (let k = 0; k < D; k += 1) for (let i = 0; i < W; i += 1) {
        const px = x + DX * i, pz = z + k, h = Math.max(0.05, at(s.h, px, pz)), c = 3 * (k * W + i);
        field[c] = Math.round(1000 * (at(s.h, px, pz) + at(s.bed, px, pz) - s.restLevel)); field[c + 1] = Math.round((1000 * at(s.qx, px, pz)) / h); field[c + 2] = Math.round((1000 * at(s.qz, px, pz)) / h);
      }
      if (!this.waves.has(id)) this.waves.set(id, []); this.waves.get(id)!.push({ time: t, lanes: Float32Array.from(lanes.subarray(o, o + STEEP_SLOT_FLOATS)), x, z, field });
    }
  }
  files(): { id: number; bytes: Buffer; from: number; to: number }[] {
    const s = this.sim.solver as Any, bed = { x: -80, z: -200, w: 46, d: 46, step: 4 }, still: number[] = [], out: { id: number; bytes: Buffer; from: number; to: number }[] = []; for (let k = 0; k < bed.d; k += 1) for (let i = 0; i < bed.w; i += 1) still.push(Math.round(1000 * (s.restLevel - s.sampleCentered(s.bed, bed.x + bed.step * i, bed.z + bed.step * k))));
    for (const [id, list] of this.waves) {
      // The longest run without a gap, and only a wave whose wall stood for a second or longer.
      let best: Frame[] = [], now: Frame[] = []; for (const f of list) { if (now.length && f.time - now[now.length - 1].time > 0.11) now = []; now.push(f); if (now.length > best.length) best = now; }
      const stands = best.filter((f) => { for (let l = 0; l < STEEP_LANES; l += 1) if (f.lanes[STEEP_HEAD + l * STEEP_LANE_STRIDE + 6] >= 0.8) return true; return false; }).length; if (stands < 10) continue;
      out.push({ id, bytes: pack({ swell: this.swell, seed: this.seed, every: 6 * STEP, pace: 'half' } as Any, best, bed, still), from: best[0].time, to: best[best.length - 1].time });
    }
    return out;
  }
}
