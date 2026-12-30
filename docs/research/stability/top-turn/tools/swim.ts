/** The surfer who paddles in before a wave, as the stability report's organic drive does it: sprints 2 s before the crest and pops up at the game's cue. */
import { RideSession } from '../../../../../src/physics/RideSession';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../../src/physics/takeOffCue';
import { WaveFrameGauge } from '../../../../../src/physics/waveFrame';
import { STEP, type Any, type Sea } from './sea';

const sample = createWaterSample();
export class Swimmer {
  readonly session: RideSession;
  readonly gauge: WaveFrameGauge;
  private sprinting = false;
  private behind = false;
  constructor(private readonly sea: Sea, options: Any = sea.options, placed = true) {
    this.session = new RideSession(options);
    if (placed) this.place();
    this.gauge = new WaveFrameGauge({ directionX: Math.sin(sea.direction), directionZ: Math.cos(sea.direction) });
  }
  place(): void { this.session.place({ x: this.sea.startX, z: this.sea.startZ, heading: 0, speed: 0, phase: 'prone' }, this.sea.water); }
  /** One step at `t` s after the placement: `'pop'` at the cue (the step itself is the caller's, with `popUp`), `'lost'` when it is over, else it paddles on. */
  step(t: number): 'pop' | 'lost' | undefined {
    const { session, gauge, sea } = this, { board } = session, f = gauge.update(sea.water, board.centerOfMass, board.velocity, STEP, 55);
    if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) this.behind = true;
    const closing = f.crestSpeed - f.speedShoreward, toCrest = this.behind && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity;
    if (session.phase !== 'prone' || !session.rider.attached || t > 19) return 'lost';
    const today = !!(session.rider as Any).popUpCue || inTakeOffWindow(f), cue = playerCue(today, today && sea.later ? speedThroughWater(board, sea.water, sample) : 0, sea.later);
    if (this.behind && toCrest <= 2) this.sprinting = true;
    if (this.behind && cue) return 'pop';
    session.step(STEP, sea.water, { paddle: true, sprint: this.sprinting, popUp: false, steer: 0 });
    return undefined;
  }
}
/** Finds the swells as the report does: a crest passing 36 m out from the start. */
export class Watch {
  private readonly history: number[] = [];
  private last = -Infinity;
  private readonly span: number;
  constructor(private readonly sea: Sea) { this.span = Math.round((0.5 * sea.config.peakPeriod) / STEP); }
  crest(now: number): boolean {
    const { history: h, sea } = this;
    h.push(sea.water.surfaceAt(sea.startX, sea.startZ - 36));
    if (h.length > this.span) h.shift();
    const n = h.length;
    if (!(n >= 3 && h[n - 2] > h[n - 3] && h[n - 2] >= h[n - 1] && h[n - 2] - Math.min(...h) >= 0.3 * sea.config.significantHeight && now - this.last > 0.4 * sea.config.peakPeriod)) return false;
    this.last = now;
    return true;
  }
}
