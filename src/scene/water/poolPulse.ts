import { POOL } from '../../wave/pool';
import type { PoolWave } from '../../wave/pool/PoolWave';

/**
 * Which pulse of the machine's train the place (x, z) belongs to. Along one column of the pool a pulse has one cross-section
 * (`PoolWave.at`): whoever goes down a column asks for it once a pulse, as `PoolWave.writeSurface` does, and not once a place.
 */
export const pulseAt = (wave: PoolWave, x: number, z: number, time: number): number =>
  wave.pulseAt(x - wave.focus.x, z, time);

/** Lanes a pulse, a metre apart from the pool's focus, and pulses kept at a time: the original train repeats every 50 m. */
const LANES = 512, PULSES = 16;
/** How far from a line, m or s, a place may be told by its lanes: between two of them, a metre apart, the crest is off by a millimetre at most. */
const SURE = 0.02;

/**
 * The age and the crest of the machine's pulse at any place, for a list of many: worked out once for each metre along the
 * crest and read between two of those. Next to a line that decides something the wave itself is asked (`sure`).
 */
export class PoolPulses {
  private readonly known = new Uint32Array(LANES * PULSES);
  private readonly ages = new Float64Array(LANES * PULSES);
  private readonly crests = new Float64Array(LANES * PULSES);
  private round = 0;
  private wave?: PoolWave;
  private time = Number.NaN;
  age = 0;
  crest = 0;

  /** The list to come is of this wave at this sea time. */
  begin(wave: PoolWave, time: number): this {
    if (wave !== this.wave || time !== this.time) this.round += 1;
    this.wave = wave;
    this.time = time;
    return this;
  }

  /** `age` and `crest` at (x, z), to `SURE`. */
  read(x: number, z: number): void {
    const wave = this.wave!, id = pulseAt(wave, x, z, this.time), lane = Math.floor(x - wave.focus.x), t = x - wave.focus.x - lane;
    if (wave.tube) {
      const dx = x - wave.focus.x, pass = this.time - POOL.period * (id + 0.5);
      this.age = pass - wave.release(dx);
      this.crest = wave.focus.z + wave.skew * dx + wave.speed * pass;
      return;
    }
    const a = this.lane(lane, id, x, z), b = this.lane(lane + 1, id, x, z);
    if (a < 0 || b < 0) { this.ask(x, z); return; }
    this.age = this.ages[a] + t * (this.ages[b] - this.ages[a]);
    this.crest = this.crests[a] + t * (this.crests[b] - this.crests[a]);
  }

  /** The same from the wave itself. */
  ask(x: number, z: number): void {
    const p = this.wave!['at'](x, z, this.time);
    this.age = p.age;
    this.crest = p.crest;
  }

  /** Whether `value` lies on its side of every one of `lines` by more than the lanes can be off. */
  static sure(value: number, ...lines: readonly number[]): boolean {
    for (const line of lines) if (Math.abs(value - line) < SURE) return false;
    return true;
  }

  private lane(lane: number, id: number, x: number, z: number): number {
    if (lane < -LANES / 2 || lane >= LANES / 2) return -1;
    const k = (((id % PULSES) + PULSES) % PULSES) * LANES + lane + LANES / 2;
    if (this.known[k] !== this.round) {
      const at = this.wave!.focus.x + lane;
      // As far along the lean of the crest line as along the crest: the same stretch of the train.
      const p = this.wave!['at'](at, z + this.wave!.skew * (at - x), this.time);
      if (p.id !== id) return -1;
      this.known[k] = this.round;
      this.ages[k] = p.age;
      this.crests[k] = p.crest;
    }
    return k;
  }
}
