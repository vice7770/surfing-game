/** December's two surfers who steer by the wave (`recorded-sea/sea-probe.ts` on `claude/recorded-sea`, header items 10 and 11, its lines 2268 to 2313), rewritten for `turn.ts`: only a stick comes out, + toward the open face, -1 to 1.
 * `surf<t0>-<deg>-<near>`: from t0 s on full stick until the nose, carried on by its own rate over 0.4 s, reaches deg; then that heading is held; with the crest near m behind, or there within half a second, down to 15 deg; more than 7 m ahead and a second later, up again.
 * The others are a person's hand (order 22's second step): the first push is decided beforehand (at t0 s, all the way), from then on the hand decides every 0.2 s from what was to be seen 0.2 s ago, and reckons with where the board will have turned to 0.4 s on.
 * `play<t0>-<deg>-<near>-<low>` has the stick all the way over or in the middle and goes for a nose of deg; once the nose has been 40 deg round, with the crest less than near m behind it goes for low instead, until the crest is a metre farther. near 0: never. `soft<t0>-<deg>-<near>-<low>`: the same with the stick in five places (all the way from 30 deg still to go, half from 10).
 * `pace<t0>-<most>-<per>-<places>`: the course of `line`, with this person's eyes and a stick of three or five places.
 * `fast<t0>-<most>-<pace>-<places>`: only the own speed counts: the course on which a board this fast goes toward the beach at `pace` m/s; slower than that, straight to the beach.
 * A name ending in `e<x>`: a slower hand that decides only every x s and reckons as much further on. Ending in `p<x>`: the first push lasts x s whatever is seen, and only then the hand begins to decide (`pace0.2-70-6-5e0.4p1`).
 * `pace` and `gap` need the crest: when it wasn't to be seen at the moment they look at, the stick stays as it is until the next decision.
 * `once<t0>-<deg>`: one push, held until the nose is about to be deg round, and then the stick is left alone for good.
 * `gap<t0>-<most>-<per>-<zero>`: only the wave behind the board counts: the nose per deg along the wave for each metre the crest is behind, over the first zero m, 0 to most deg. Five places.
 * `snake<amp>-<half>-<from>` (order 23): `line0.8-50-4`, and from `from` s on the stick `amp` more toward the open face for `half` s, then as much toward the beach, and so on: turns from rail to rail about the same course.
 * `weave<amp>-<half>-<from>-<d|u>` (order 23): the same, but the first push is half as long, so that the turns lie on both sides of the course, and goes toward the beach (d) or toward the open face (u).
 * `line<gain>-<most>-<per>`: aims the path at the course that keeps pace with the crest, per deg more for each metre over 4 m ahead of it and less under, 0 to most deg. */
import type { WaveFrame } from '../../../../src/physics/waveFrame';
const RAD = Math.PI / 180, clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export interface Drive { mode: number; downAt: number; h: number; rate: number; slow: number; c: number; seen: number[][]; stick: number; from: number }
export const drive = (): Drive => ({ mode: 0, downAt: NaN, h: NaN, rate: 0, slow: 0, c: 7, seen: [], stick: 0, from: 0 });
/** `nose` and `course` (the way the board travels) in rad off the beach, + toward the open face; `speed` over the ground. */
export function driveStick(name: string, D: Drive, since: number, nose: number, course: number, speed: number, f: WaveFrame, STEP: number): number {
  const Y = /^(play|soft)([\d.]+)-(\d+)-([\d.]+)-(-?\d+)$/.exec(name), Z = /^(?:pace|fast)([\d.]+)-(\d+)-([\d.]+)-(3|5)(?:e([\d.]+))?(?:p([\d.]+))?$/.exec(name), G = /^gap([\d.]+)-(\d+)-([\d.]+)-([\d.]+)$/.exec(name);
  const O = /^once([\d.]+)-(\d+)$/.exec(name), S = /^(?:snake|weave)([\d.]+)-([\d.]+)-([\d.]+)(?:-(d|u))?$/.exec(name);
  if (S) { const [amp, half, from] = S.slice(1, 4).map(Number), W = S[4], base = driveStick('line0.8-50-4', D, since, nose, course, speed, f, STEP); return since < from - 1e-9 ? base : clamp(base + (W === 'd' ? -1 : 1) * amp * (Math.floor((since - from) / half + (W ? 0.5 : 0) + 1e-9) % 2 ? -1 : 1), -1, 1); }
  if (Y || Z || G || O) {
    const [t0, deg, near, low] = Y ? Y.slice(2).map(Number) : (Z ?? G ?? O)!.slice(1, 5).map(Number), LATE = 12, n = Math.round(since / STEP);
    const every = Z?.[5] ? Math.round(Number(Z[5]) / STEP) : LATE, on = 0.3 + (every * STEP) / 2;
    D.seen.push([nose, f.valid ? f.aheadOfCrest : NaN, course, speed, f.crestSpeed]); if (D.seen.length > LATE + 7) D.seen.shift();
    if (since < t0 - 1e-9) return 0;
    if (D.mode === 0) { D.mode = 1; D.stick = 1; D.from = n + Math.round(Number(Z?.[6] ?? 0) / STEP); } // the first push is decided beforehand
    else if (n >= D.from && (n - D.from) % every === 0 && D.seen.length === LATE + 7) {
      const [then, ahead, path, v, c] = D.seen[6], turning = (then - D.seen[0][0]) / (6 * STEP); // what was to be seen 0.2 s ago, and the turning over the tenth of a second before it
      if (!Number.isFinite(ahead) && (G || name.startsWith('pace'))) return D.stick; // the crest wasn't to be seen at that moment: the thumb stays where it is (without this line the stick was NaN, and the ride broke off)
      let want = deg, at = (then + on * turning) / RAD;
      if (O) { if (D.mode === 1 && at >= deg) D.mode = 3; D.stick = D.mode === 1 ? 1 : 0; return D.stick; }
      if (Y) {
        if (then >= 40 * RAD) D.slow = 1; // the first turn has come round: only from here on the crest counts (at the stand it is close behind too)
        if (near > 0 && D.slow === 1 && ahead < near) D.mode = 2; else if (D.mode === 2 && ahead > near + 1) D.mode = 1;
        if (D.mode === 2) want = low;
      } else if (G) want = clamp(near * (ahead - low), 0, deg);
      else { want = name.startsWith('fast') ? clamp(Math.acos(clamp(near / Math.max(0.1, v), -1, 1)) / RAD, 0, deg) : clamp(Math.acos(clamp(c / Math.max(0.1, v), -1, 1)) / RAD + clamp(near * (ahead - 4), -40, 40), 0, deg); at = (path + on * turning) / RAD; }
      D.stick = Y?.[1] === 'play' || low === 3 && Z ? (at < want - 8 ? 1 : at > want + 8 ? -1 : 0) : clamp(Math.round((want - at) / 20) / 2, -1, 1);
    }
    return D.stick;
  }
  const P = /^(surf|line)([\d.]+)-(\d+)-([\d.]+)$/.exec(name); if (!P) throw new Error(`no such drive: ${name}`);
  const x = Number(P[2]), deg = Number(P[3]) * RAD, z = Number(P[4]);
  if (P[1] === 'surf') {
    if (Number.isFinite(D.h)) D.rate += ((nose - D.h) / STEP - D.rate) * (1 - Math.exp(-STEP / 0.1));
    D.h = nose;
    const soon = nose + 0.4 * D.rate, ahead = f.valid ? f.aheadOfCrest : NaN, closing = f.valid ? f.crestSpeed - f.speedShoreward : NaN;
    const caught = ahead <= z || (closing > 0.5 && (ahead - z) / closing <= 0.5);
    if (D.mode === 0 && since >= x - 1e-9) D.mode = 1;
    else if (D.mode === 2 && ahead > 7 && since - D.downAt >= 1 - 1e-9) D.mode = 1;
    else if (D.mode === 1 && soon >= deg) D.mode = 3;
    else if (D.mode === 3 && caught) { D.mode = 2; D.downAt = since; }
    if (D.mode < 2) return D.mode;
    const cap = D.mode === 2 ? 1 : 0.6; return clamp(1.2 * ((D.mode === 2 ? 15 * RAD : deg) - soon), -cap, cap);
  }
  if (f.valid && f.crestSpeed > 2) D.c = f.crestSpeed;
  const pace = Math.acos(clamp(D.c / Math.max(0.1, speed), -1, 1)), far = f.valid ? z * RAD * (f.aheadOfCrest - 4) : 0, aim = clamp(pace + clamp(far, -40 * RAD, 40 * RAD), 0, deg);
  D.slow = clamp(D.slow + 0.4 * (aim - course) * STEP, -0.5, 0.5);
  return clamp(x * (aim - course) + D.slow, -1, 1);
}
