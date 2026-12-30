import type { BeachFootPlacement } from '../BeachWalkRig';
import type { SoleInSand } from './SandBed';

type Side = 'left' | 'right';
const SIDES = ['left', 'right'] as const;

/**
 * How deep a bare foot goes, m. Dry: 2.7 cm under the heel and 4.3 cm under the big toe walking on dry building sand, 4.1 and 5.2 cm on loose play sand
 * (21 people, Grant and others 2024, J. Exp. Biol. 227, jeb246787); the beach's dry sand stands between them. Firm: the packed sand a wave has just
 * left, which they didn't measure (their loosened damp sand gave 2.1 and 3.4 cm): a choice.
 */
export const SINK = {
  dry: { heel: 0.031, toes: 0.046 },
  firm: { heel: 0.01, toes: 0.015 },
  /** How much deeper a run presses than a walk, at full speed (faster steps go deeper on one sand, the same study; the size is a choice). */
  run: 0.25,
  /** How long a foot takes to go down, and to come out once it has let go, s. */
  down: 0.1, up: 0.16,
};

const smooth = (t: number) => { const c = t < 0 ? 0 : t > 1 ? 1 : t; return c * c * (3 - 2 * c); };

/** What the ground is like where a foot stands: `firm` 1 packed and damp, 0 loose and dry; `water` the depth over it, m. */
export interface SandUnderfoot { firm: number; water: number }

interface FootInSand { load: number; down: boolean; heel: number; toes: number; firm: number; water: number; still: number; x: number; z: number; turn: number; deep: number }

/** The walker's feet in the giving sand: how far each has gone in, for the body and for the sand. The walk itself is not touched: it is only stood lower. */
export class SandFeet {
  /** How far the whole body stands lower than on hard ground, m: the middle of what its feet do, so the hips' path keeps its shape. */
  body = 0;
  /** How far each ankle is over (+) that lowered stand, m: a swinging foot is out of the sand. */
  readonly raise: Record<Side, number> = { left: 0, right: 0 };
  private readonly state: Record<Side, FootInSand> = { left: SandFeet.fresh(), right: SandFeet.fresh() };
  private first = true;
  private speed = 0;

  private static fresh(): FootInSand {
    return { load: 0, down: false, heel: 0, toes: 0, firm: 0, water: 0, still: 0, x: NaN, z: NaN, turn: 0, deep: 0 };
  }

  reset(): void {
    this.body = 0;
    this.first = true;
    for (const side of SIDES) { Object.assign(this.state[side], SandFeet.fresh()); this.raise[side] = 0; }
  }

  /** Before the body is posed: how far each foot is in, `speed` m/s. */
  step(dt: number, feet: Readonly<Record<Side, BeachFootPlacement>>, down: Readonly<Record<Side, boolean>>, speed: number, ground: (x: number, z: number) => SandUnderfoot): void {
    let sum = 0, weight = 0;
    this.speed = speed;
    for (const side of SIDES) {
      const s = this.state[side], foot = feet[side];
      if (down[side] && (s.load === 0 || this.first)) {
        const { firm, water } = ground(foot.x, foot.z);
        const more = 1 + SINK.run * smooth((speed - 1.4) / 2.2);
        s.firm = firm;
        s.water = water;
        s.heel = (SINK.dry.heel + (SINK.firm.heel - SINK.dry.heel) * firm) * more;
        s.toes = (SINK.dry.toes + (SINK.firm.toes - SINK.dry.toes) * firm) * more;
      }
      s.down = down[side];
      s.load = this.first && down[side] ? 1 : Math.max(0, Math.min(1, s.load + dt * (down[side] ? 1 / SINK.down : -1 / SINK.up)));
      if (s.load > 0 || s.heel > 0) { sum += s.heel * (0.1 + s.load); weight += 0.1 + s.load; }
    }
    const aim = weight > 0 ? sum / weight : 0;
    this.body += (aim - this.body) * (this.first ? 1 : 1 - Math.exp(-dt / 0.25));
    this.first = false;
    for (const side of SIDES) {
      const s = this.state[side], push = smooth(feet[side].pitch / 0.7);
      this.raise[side] = this.body - (s.heel + (s.toes - s.heel) * push) * smooth(s.load);
    }
  }

  /** After the body is posed: the soles as they stand, for the sand. A foot that stands still and has settled is left out. */
  soles(feet: Readonly<Record<Side, BeachFootPlacement>>, foot: { ankleHeight: number; ballForward: number; toeHeight: number }, each: (sole: SoleInSand) => void): void {
    const { back: behind, length } = drawnFoot(foot.ballForward);
    for (const side of SIDES) {
      const s = this.state[side], f = feet[side];
      if (s.load <= 0) { s.still = 0; continue; }
      const c = Math.cos(f.pitch), n = Math.sin(f.pitch);
      // The ankle over the untouched beach, then the heel's back end and the ball (or, toes up, the toes' tip) under it.
      const ankle = foot.ankleHeight + f.lift + this.raise[side] - this.body;
      const heel = ankle - foot.ankleHeight * c + behind * n;
      const toes = f.pitch > 0 ? ankle - (foot.ankleHeight - foot.toeHeight) * c - foot.ballForward * n - foot.toeHeight : ankle - foot.ankleHeight * c - (length - behind) * n;
      const moved = Math.abs(f.x - s.x) + Math.abs(f.z - s.z) + Math.abs(f.heading - s.turn) + Math.abs(toes - s.deep);
      s.still = moved < 2e-4 ? s.still + 1 : 0;
      s.x = f.x; s.z = f.z; s.turn = f.heading; s.deep = toes;
      if (s.still > 12) continue;
      // The foot rolls about its ball (toes down) or its heel (toes up): the print stays where the flat foot stood, `BeachRunStepper.ankleAt` turned round.
      const rolled = f.pitch > 0 ? foot.ballForward * (1 - c) + (foot.ankleHeight - foot.toeHeight) * n : -HEEL_ROLL * (1 - c) + foot.ankleHeight * n;
      const back = behind + rolled;
      each({
        side, heading: f.heading, length, heel: -heel, toes: -toes, damp: s.firm, soaked: smooth((s.water - 0.01) / 0.03), push: smooth((f.pitch - 0.1) / 0.5) * s.load, leaving: !s.down, speed: this.speed,
        x: f.x - Math.sin(f.heading) * back, z: f.z - Math.cos(f.heading) * back,
      });
    }
  }
}

/** The drawn foot by how far its ball lies ahead of the ankle, m: measured on the five surfers (ball 0.126 to 0.146 ahead, heel 0.042 to 0.063 behind, 0.215 to 0.26 long). */
function drawnFoot(ball: number): { back: number; length: number } {
  return { back: 0.045 + (ball - 0.126) * 0.85, length: 0.218 + (ball - 0.126) * 2.1 };
}
/** The point of the heel it rolls about, behind the ankle, m (`BeachRunRig.heelBack`). */
const HEEL_ROLL = 0.055;
