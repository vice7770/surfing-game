// Optional exit after the shoulder lead on a steep Snap. Press forward
// while the rail is loading, then ease back as the board levels.
const MAX_WAIT = 0.75;
const MIN_BANK = 48 * Math.PI / 180;
const MAX_LOAD = 4 / 3; // body weights
const LOADED = 1.2; // body weights
const PRESS = 0.5;
const LIGHT_PRESS = 0.6;
const TWIST_START = 8 / 60;
const TWIST_END = 18 / 60;
const FOLLOW_THROUGH = 30; // N·m before the normal strength and grip limits

export class SnapCatch {
  private side = 0;
  private waiting = 0;
  private elapsed = 0;
  private previousLoad = Number.NaN;
  private duration = 0;
  forward = false;
  twist = 0;

  reset(): void {
    this.side = this.waiting = this.elapsed = this.duration = this.twist = 0;
    this.forward = false;
    this.previousLoad = Number.NaN;
  }

  arm(side: number): void {
    this.reset();
    this.side = Math.sign(side);
    this.waiting = MAX_WAIT;
  }

  /** Once per board step. Load is the last step's foot force in body weights. */
  step(dt: number, steer: number, bank: number, load: number, ready: boolean): void {
    if (!this.side) return;
    if (!ready || this.side * steer < 0 || (this.forward && steer !== 0)) {
      this.reset();
      return;
    }
    if (!this.forward) {
      this.waiting -= dt;
      if (this.waiting < -1e-9) {
        this.reset();
        return;
      }
      if (steer !== 0) {
        this.previousLoad = load;
        return;
      }
      // Decide once at stick centre. Leave heavy or unloading exits alone.
      if (!(this.side * bank >= MIN_BANK && load >= 1 && load <= MAX_LOAD && load > this.previousLoad)) {
        this.reset();
        return;
      }
      // On lighter entries the feet take longer to load. Sustain the
      // forward pressure a little longer, without increasing the torque.
      this.duration = load < LOADED ? LIGHT_PRESS : PRESS;
      this.forward = true;
    }
    if (this.elapsed >= this.duration - 1e-9) {
      this.reset();
      return;
    }
    // Controller signs. The physical board feels the opposite reaction.
    this.twist = this.elapsed >= TWIST_START - 1e-9 && this.elapsed < TWIST_END - 1e-9
      ? this.side * FOLLOW_THROUGH : 0;
    this.elapsed += dt;
  }
}
