/**
 * The hands of the time map's rides (`report:timing`, docs/research/timing/README.md): what a player holds, decided from what a player sees. A hand looks at the ride as it was
 * `REACTION` s ago and holds the stick full over or not at all; nothing in it knows the wave to come. The stick: + toward the wave, - toward the beach.
 */
export const REACTION = 0.2;
/** What the player sees: seconds since the stand, the nose as the beach sees it and from above (`noseSeen`, `noseRound`, deg), and how high on the face (0 the foot, 1 the crest; null: no wave there). */
export interface Eyes { since: number; seen: number; round: number; face: number | null }
export interface Held { stick: number; crouch?: 1; compress?: 1 }
/** `trims`: leans forward from the stand until the board is fast enough, as the owner does. */
export interface Hand { words: string; trims: boolean; held: (eyes: Eyes) => Held }

/** A hand that goes from one part to the next; `part` says what is held and what ends it. */
type Part = { stick: number; compress?: boolean; until: (eyes: Eyes, inPart: number) => boolean; next: number };
function parts(words: string, list: Part[], from: number, first = 0.2): Hand {
  let at = 0, began = 0;
  return {
    words, trims: true,
    held: (eyes) => {
      // Along the wave's foot, or down to it, until the first turn.
      if (eyes.since < from) return { stick: 0, ...(eyes.since >= first ? { compress: 1 as const } : {}) };
      if (began === 0) began = eyes.since;
      if (list[at].until(eyes, eyes.since - began)) { at = list[at].next; began = eyes.since; }
      return { stick: list[at].stick, ...(list[at].compress ? { compress: 1 as const } : {}) };
    },
  };
}
/**
 * The low turn into the turn at the top: stick and R2 through the low turn, both let go for the way up once the nose is `round` from along the wave, the stick back and R2 again at the top,
 * R2 alone for the landing, and again. (Tried on 27 December on five waves of Medium: with the stick held to 20 before the wave's line or longer no surfer came back from the low turn;
 * let go at 45 before it three of five did. So both are ridden.)
 */
const topTurn = (from: number, round: number): Hand => parts(`stick to the wave and R2 ${from.toFixed(1)} s after the stand, both let go ${-round} degrees before the board points along the wave, 0.3 s later stick back and R2`, [
  { stick: 1, compress: true, until: (e, t) => e.round >= round || t > 2.5, next: 1 },
  { stick: 0, until: (_, t) => t >= 0.3, next: 2 },
  { stick: -1, compress: true, until: (e, t) => e.seen <= -20 || e.round <= -60 || t > 1.2, next: 3 },
  { stick: 0, compress: true, until: (_, t) => t >= 0.5, next: 0 },
], from);
/** Round into the wave's line, tall along it for a moment, back to the white water, and round again. */
const back = (): Hand => parts('along the wave, stick to the beach and R2 until the nose points back at the white water, then round again', [
  { stick: 1, compress: true, until: (e, t) => e.round >= -45 || t > 2.5, next: 1 },
  { stick: 0, until: (_, t) => t >= 0.5, next: 2 },
  { stick: -1, compress: true, until: (e, t) => e.round <= -135 || t > 2.5, next: 3 },
  { stick: 1, compress: true, until: (e, t) => (e.round >= -30 && e.round < 90) || t > 2.5, next: 1 },
], 0.6);
/** The owner's pump: L2 held, R2 pulsed, along the wave. */
const pump = (): Hand => {
  let along = false;
  return {
    words: 'L2 held, R2 half a second on and half a second off, along the wave', trims: true,
    held: (e) => {
      along ||= e.round >= -45;
      return { stick: e.since >= 0.6 && !along ? 1 : 0, ...(e.since >= 0.2 ? { crouch: 1 as const } : {}), ...(e.since >= 0.6 && (e.since - 0.6) % 1 < 0.5 ? { compress: 1 as const } : {}) };
    },
  };
};
/** Every hand by its name; each ride takes a new one. */
export const HANDS: Record<string, () => Hand> = {
  stand: () => ({ words: 'nothing held', trims: false, held: () => ({ stick: 0 }) }),
  own: () => ({ words: 'the owner\'s start: lean forward at the stand, R2 held from 0.2 s', trims: true, held: (e) => ({ stick: 0, ...(e.since >= 0.2 ? { compress: 1 as const } : {}) }) }),
  'top-0.3-45': () => topTurn(0.3, -45), 'top-0.3-20': () => topTurn(0.3, -20), 'top-0.6-45': () => topTurn(0.6, -45), 'top-0.6-20': () => topTurn(0.6, -20), 'top-1.0-45': () => topTurn(1, -45), 'top-1.0-20': () => topTurn(1, -20),
  back, pump,
};
