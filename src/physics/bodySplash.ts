import type { BoardSpraySheet } from '../wave/SprayCloud';
import { STRUCK_STRIDE, type DetachedSurfer } from './DetachedSurfer';

/**
 * The water a falling body throws up (`?fallBody=muscles`), drawn only: while a part goes through the surface, the push the water stops it with
 * (`DetachedSurfer.struck`) is the most the thrown water leaves with: its kilograms a second are that push over the part's speed. Its fastest
 * leaves as fast as the part struck, the rest slower, mostly up and on the way the part went. Provisional but for the push. The page throws them
 * as the board's drops (`throwFan`); a body has no rail (`side` 0), so no curtain and no white line.
 */
export const BODY_SPLASH = {
  /** A part striking slower than this throws nothing, faster than the second all of it, m/s. */
  strike: [1.5, 3],
  /** Thrown up by this share of its speed and on by the rest of it; its drops' spread, of its speed. */
  up: 0.85, spread: 0.35,
  /**
   * Its slowest water leaves with this share of that, evenly on to all of it: all of it as fast, the drops rose off the water together once a part was through, and their cloud hung over it with a hard round underside
   * (a nose dive, 2026-12-25).
   */
  slowest: 0.15,
} as const;
/** Sheets a body throws at most: one off each of its seven parts. */
export const BODY_SHEETS = 7;

/** This step's thrown water, a sheet a part, into `out`; returns how many. */
export function bodySplashes(surfer: DetachedSurfer, out: BoardSpraySheet[]): number {
  if (!surfer.active || !surfer.muscles) return 0;
  const S = BODY_SPLASH, { struck, nodes } = surfer, on = Math.sqrt(1 - S.up * S.up);
  let count = 0;
  for (let i = 0; i < nodes.length && count < out.length; i += 1) {
    const at = i * STRUCK_STRIDE, push = struck[at], x = struck[at + 1], y = struck[at + 2], z = struck[at + 3], surface = struck[at + 4], speed = Math.hypot(x, y, z);
    if (!(push > 0) || speed <= S.strike[0]) continue;
    const { position, velocity, radius } = nodes[i], level = Math.max(1e-6, Math.hypot(x, z)), share = Math.min(1, (speed - S.strike[0]) / (S.strike[1] - S.strike[0]));
    // The way the part goes over the water, as far as it goes level at all: struck straight down, all of it goes up and about.
    const ahead = (speed * on * Math.min(1, level / speed / on)) / level, sheet = out[count];
    sheet.length = 2 * radius;
    sheet.alongX = -z / level; sheet.alongZ = x / level;
    sheet.x = position.x - sheet.alongX * radius; sheet.y = surface + 0.03; sheet.z = position.z - sheet.alongZ * radius;
    // Over the ground: the water's own speed there and the throw.
    const wx = struck[at + 5], wy = struck[at + 6], wz = struck[at + 7], tx = x * ahead, ty = S.up * speed, tz = z * ahead, mean = (1 + S.slowest) / 2;
    sheet.vx = wx + mean * tx; sheet.vy = wy + mean * ty; sheet.vz = wz + mean * tz;
    sheet.aftVX = wx + S.slowest * tx; sheet.aftVY = wy + S.slowest * ty; sheet.aftVZ = wz + S.slowest * tz;
    sheet.foreVX = wx + tx; sheet.foreVY = wy + ty; sheet.foreVZ = wz + tz; sheet.fluxMean = 0.5;
    sheet.flux = (share * push) / speed;
    sheet.spread = S.spread * speed;
    sheet.boardX = velocity.x; sheet.boardY = velocity.y; sheet.boardZ = velocity.z;
    sheet.breakup = 0; sheet.side = 0; sheet.source = -1 - i;
    count += 1;
  }
  return count;
}
