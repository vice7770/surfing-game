/** December's two surfers who steer by the wave (`recorded-sea/sea-probe.ts` on `claude/recorded-sea`, header items 10 and 11, its lines 2268 to 2313), rewritten for `turn.ts`: only a stick comes out, + toward the open face, -1 to 1.
 * `surf<t0>-<deg>-<near>`: from t0 s on full stick until the nose, carried on by its own rate over 0.4 s, reaches deg; then that heading is held; with the crest near m behind, or there within half a second, down to 15 deg; more than 7 m ahead and a second later, up again.
 * `line<gain>-<most>-<per>`: aims the path at the course that keeps pace with the crest, per deg more for each metre over 4 m ahead of it and less under, 0 to most deg. */
import type { WaveFrame } from '../../../../src/physics/waveFrame';
const RAD = Math.PI / 180, clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export interface Drive { mode: number; downAt: number; h: number; rate: number; slow: number; c: number }
export const drive = (): Drive => ({ mode: 0, downAt: NaN, h: NaN, rate: 0, slow: 0, c: 7 });
/** `nose` and `course` (the way the board travels) in rad off the beach, + toward the open face; `speed` over the ground. */
export function driveStick(name: string, D: Drive, since: number, nose: number, course: number, speed: number, f: WaveFrame, STEP: number): number {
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
