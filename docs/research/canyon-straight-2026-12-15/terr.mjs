import base from './held.mjs';
import plain from './s.mjs';
import { sstep } from './lib.mjs';
/**
 * TERR (the orchestration's screen, 2026-12-16): the level bar with a nearly flat top. A held wave shrinks because the bottom comes up under it,
 * 2 cm a metre on the level plane. Here the bar's outer face is steep (1:T_OUT) up to its lip (T_D0 m deep at T_S0 m out), its top is nearly flat
 * (1:T_G) in to T_S1 m out, and from there the sand runs in to the waterline. The bowl and the channel stay as in `s.mjs`. HOLD=off: no held break.
 * Run with ANGLE=0 UP_REACH=95 DOWN_REACH=85.
 */
const E = process.env, num = (k, d) => (E[k] !== undefined && E[k] !== '' ? Number(E[k]) : d);
const T = { d0: num('T_D0', 2.4), s0: num('T_S0', 165), g: num('T_G', 130), s1: num('T_S1', 85), out: num('T_OUT', 30) };
const inner = T.d0 - (T.s0 - T.s1) / T.g;
const sharp = (s) => (s <= T.s1 ? (s * inner) / T.s1 : s <= T.s0 ? inner + (s - T.s1) / T.g : T.d0 + (s - T.s0) / T.out);
/** The profile with its corners rounded over 12 m. */
const top = (s) => { let sum = 0; for (let k = -6; k <= 6; k += 1) sum += sharp(Math.max(0, s + k)); return sum / 13; };
const from = E.HOLD === 'off' ? plain : base;
export default { ...from, name: 'terr', note: JSON.stringify({ ...plain.P, terrace: T, inner, hold: E.HOLD === 'off' ? null : num('HOLD_V', 6) }),
  bed(orig, x, z, c) {
    const d = plain.bed(orig, x, z, c);
    if (!(z < 0) || !c || c.bank) return d;
    const u = x - c.upPeakX;
    const w = Math.max(u <= 0 ? 1 : 1 - sstep(plain.P.levelTo, c.bowlFrom, u), sstep(18, 45, x));
    if (w <= 0) return d;
    const t = -z < 8 ? d : top(-z);
    const to = -z > T.s0 ? Math.min(d, t) : t;   // seaward of the lip the bar only ever adds sand
    let out = d + (to - d) * w;
    if (plain.P.rel > 0) {
      let cut = 0;
      for (const tip of plain.P.tips) cut = Math.max(cut, Math.exp(-((x - tip) ** 2) / (2 * plain.P.w * plain.P.w)));
      if (cut > 1e-4) out *= 1 - plain.P.rel * cut * sstep(plain.P.from, plain.P.from + plain.P.fadeIn, z) * w;
    }
    return out;
  } };
