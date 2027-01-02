/**
 * The new tube's broken wave (`tubeRun=on`): what it pays its foam, where the foam lies on it, and where its water is white. The
 * numbers are the water-physics advisor's (docs/research/pool-tube-2027-01-02/advice-pile.md); (P) marks what was settled by eye.
 * Times are for a wave of 1.8 m and go with the root of its height, lengths go with its height.
 */
import { GRAVITY } from '../dispersion';
import { SEA_WATER_DENSITY } from './breakingPower';
import { FOAM_LAWS } from './foamBirths';
import type { TubeRun } from '../pool/TubeRun';

export const TUBE_PILE = {
  /** It breaks no longer than so many s. It ends before that where the water behind the bar is too deep for it (`TUBE_POWER.breaks`). */
  most: 8,
  /** Its row of foam leaves the landing and settles on the pile's front between these, s after the landing. */
  settles: [0.3, 1.2] as const,
  /** White at the landing from and whole by, s. */
  lands: [0.05, 0.2] as const,
  /** From the landing its white runs out to the pile's toe in so many s, the time the ridge needs to stand. */
  out: 0.5,
  /** Its edges are soft over so many m, here and there: the page's map of the white has a node a metre (P). */
  soft: 0.6,
  /** From the first its front opens from the toe up, and at the second it is closed on its upper half alone, s. */
  opens: [3, 8] as const,
  /** What the crest has left behind it is closed for the first, and lace no thicker than the sea's own by the second, s (P inside 8 to 12 m). */
  mat: [1.5, 3.2] as const,
  /** The whole of it fades between these, s: before the next wave lets its lip go in the same lane. */
  fades: [5, 8.6] as const,
  /** A lip thrown with less than this share of its wave leaves less white (P). */
  thrown: 0.3,
} as const;

const smooth = (from: number, to: number, v: number) => { const t = Math.min(1, Math.max(0, (v - from) / (to - from))); return t * t * (3 - 2 * t); };

/** What a standing bore loses, W a metre along the pool: `height` m over water `ahead` m deep, running at `speed` m/s along z. */
export function borePower(speed: number, height: number, ahead: number): number {
  return height > 0 ? (SEA_WATER_DENSITY * GRAVITY * speed * height ** 3) / (4 * (Math.max(0, ahead) + height)) : 0;
}

/** Where the pile's front ends on the water ahead, m before its crest. */
export const pileToe = (run: TubeRun): number => run.center + run.fall;

/** How long a front's foam lies, m, when it carries all that a crest of this height can (`FOAM_LAWS`). */
const LONG = FOAM_LAWS.length * Math.sqrt(FOAM_LAWS.carried / FOAM_LAWS.water);

/** Where the pile's row of foam stands, m ahead of its crest: at the landing while the lip pours, then so far up the front that its foam ends at the toe. */
export function pileRow(run: TubeRun, since: number, landed: number, height: number): number {
  const on = smooth(TUBE_PILE.settles[0], TUBE_PILE.settles[1], since / run.tau);
  return landed + on * (Math.max(0, pileToe(run) - LONG * height) - landed);
}

/** One lane's broken wave: s since its landing, where it lands and its void's white ends, m ahead of the crest, for how long that has been at the crest, s, and its lip's share of its wave. */
export interface PileThere { since: number; reach: number; back: number; closed: number; open: number }

/** How white the water is `ahead` m before the crest, 0 to 1: closed, torn open, clean. */
export function pileWhite(run: TubeRun, at: PileThere, ahead: number): number {
  const P = TUBE_PILE, { s, tau, speed } = run;
  const since = at.since / tau;
  if (!(since > P.lands[0]) || since > P.fades[1]) return 0;
  const soft = P.soft * s, toe = pileToe(run);
  const there = smooth(P.lands[0], P.lands[1], since) * (1 - smooth(P.fades[0], P.fades[1], since)) * Math.min(1, at.open / P.thrown);
  if (ahead < 0) {
    // What the crest has run over lies still: how long ago it passed there, and whether it was white then.
    const passed = -ahead / speed;
    return there * (1 - smooth(P.mat[0], P.mat[1], passed / tau)) * (1 - smooth(at.closed - soft / speed, at.closed + soft / speed, passed));
  }
  const out = at.reach + soft + (toe - at.reach - soft) * smooth(0, P.out, since);
  const old = smooth(P.opens[0], P.opens[1], since);
  const end = out - old * 0.5 * toe, torn = soft + old * 0.5 * toe;
  const front = 1 - smooth(end - soft, end + torn, ahead);
  // The void's white comes from the landing back, and the crest's own edge has gone by once it is there.
  return there * front * Math.max(at.closed > 0 ? smooth(0, 0.1, at.closed / tau) : 0, smooth(at.back - 2 * soft, at.back, ahead));
}
