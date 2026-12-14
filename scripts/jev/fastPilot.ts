import type { Decider, Verdict } from '../../src/dev/jev/answers';
import { IDLE_PLAN, Motor, type Plan } from '../../src/dev/jev/motor';
import { Observer, type Observation, type Phase, type Senses } from '../../src/dev/jev/observe';
import { questionsFor } from '../../src/dev/jev/questions';
import type { RideRequest } from '../../src/wave/SurfZoneRunner';

interface Options {
  limit: number;
  hz: number;
  pocketReflex: boolean;
  onAnswer?: (time: number, obs: Observation, verdict: Verdict) => void;
  now?: () => number;
}

/** Decisions select a line, the game motor closes the steering loop at 60 Hz.
 * The simulation never waits for the network. The prompt, losing balance and
 * getting back to the board are local even while an answer is in flight. */
export class FastPilot {
  private readonly observer = new Observer();
  private readonly motor: Motor;
  private plan: Plan = IDLE_PLAN;
  private phase?: Phase;
  private pending?: Promise<void>;
  private generation = 0;
  private nextTime = -Infinity;
  private nextWall = -Infinity;
  private expires = -Infinity;
  private simulationTime = -Infinity;
  private failures = 0;
  private disabled = false;
  private lastState = '';
  private pressed = false;
  private lastRetry = -Infinity;
  private holding = 0;
  calls = 0;
  applied = 0;
  stale = 0;
  readonly latencies: number[] = [];

  constructor(private readonly client: Decider | undefined, private readonly options: Options) {
    if (!Number.isSafeInteger(options.limit) || options.limit < 0 || !(options.hz > 0 && options.hz <= 2)) {
      throw new Error('Use an integer --max-calls >= 0 and a --hz rate above 0 and at most 2.');
    }
    this.motor = new Motor({ pocketReflex: options.pocketReflex });
  }

  step(t: number, dt: number, s: Senses): RideRequest {
    this.simulationTime = t;
    if (s.phase !== this.phase) {
      this.phase = s.phase;
      this.generation++;
      this.lastState = '';
      this.expires = -Infinity;
      this.holding = 0;
    }
    const obs = this.observer.observe(s, t);
    const prone = s.phase === 'prone' || s.phase === 'recover';
    const pop = prone && s.cue && !this.pressed;
    this.pressed = s.cue;
    if ((prone && !s.cue) || s.phase === 'standing') this.consult(t, obs);

    const available = t < this.expires && this.plan.phase === s.phase;
    const plan: Plan = available ? { ...this.plan } : {
      ...IDLE_PLAN, open: obs.open, travel: obs.travel, phase: s.phase,
      paddle: s.rising || (s.wave.valid && s.wave.aheadOfCrest > 0 && s.wave.aheadOfCrest < 14),
      line: s.wave.faceFraction > 0.7 || s.speed < 4 ? 'drop' : obs.open ? 'along' : 'straight',
    };
    const reset = (s.phase === 'fallen' && !s.boardInReach) || (prone && obs.inside && plan.reset);
    // Never replay a one-shot command from a prior observation.
    plan.reset = false;
    plan.pop = false;
    plan.swim = s.phase === 'fallen' && s.boardInReach;
    if (prone && (s.rising || s.cue)) plan.paddle = true;
    if (s.phase === 'standing' && s.balance < 0.4) {
      plan.line = 'straight';
      plan.stance = 'low';
      plan.trim = 0;
    }
    const request = this.motor.act(plan, s, dt);
    if (pop) {
      this.generation++;
      request.paddle = false;
      request.popUp = true;
    } else if (reset && t - this.lastRetry >= 3) {
      this.lastRetry = t;
      this.generation++;
      this.expires = -Infinity;
      return { paddle: false, popUp: false, steer: 0, retry: true };
    }
    // A brief release then a second paddle press asks for the ordinary sprint.
    this.holding = request.paddle ? this.holding + 1 : 0;
    if (this.holding === 5) request.paddle = false;
    if (this.holding > 5) request.sprint = true;
    return request;
  }

  async settle(): Promise<void> { await this.pending; }

  private consult(t: number, obs: Observation): void {
    const { client, options } = this;
    if (!client || this.pending || this.calls >= options.limit || this.disabled || this.failures >= 3 || t < this.nextTime) return;
    const now = (options.now ?? Date.now)();
    if (now < this.nextWall) return;
    const state = JSON.stringify(obs.state);
    if (this.lastState === state && t < this.expires) return;
    const questions = questionsFor(obs);
    const generation = this.generation;
    this.calls++;
    this.nextTime = t + 1 / options.hz;
    this.nextWall = now + 1000 / options.hz;
    this.pending = client.decide(obs.state, questions).then(verdict => {
      options.onAnswer?.(t, obs, verdict);
      if (verdict.error) {
        this.failures++;
        this.disabled = /HTTP (400|401|403|404|429)\b/.test(verdict.error);
        return;
      }
      this.failures = 0;
      this.latencies.push(verdict.latencyMs);
      if (generation !== this.generation || this.simulationTime >= t + 2) {
        this.stale++;
        return;
      }
      this.lastState = state;
      this.plan = this.motor.plan(verdict, obs, IDLE_PLAN, Object.keys(questions));
      this.expires = t + 2;
      this.applied++;
    }).finally(() => { this.pending = undefined; });
  }
}
