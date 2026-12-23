// The floors tried (Part 1). Each: depth at (x, z), and the hold's plan (where the break may run, and how fast).
export type Try = {
  name: string; note: string;
  sea?: (x: number, z: number, today: number) => number;
  onset?: (x: number, z: number, today: number) => number;
  end?: (x: number, z: number, today: number) => number;
  join?: (x: number, z: number, today: number) => number;
  /** The hold: from `tip`, the white may run toward `to` at `pace(x)` m/s; columns past `to` and on `shut` are never freed (deeper than `shutDepth`). */
  hold?: { tip: number; from: number; to: number; pace: (x: number) => number; west: 'free' | 'shut'; shutDepth?: number; tipZ?: number; free?: (x: number, z: number) => boolean };
  today?: boolean;
};
const ss = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Depth against distance from the beach, m: straight lines between the points given (z negative), corners rounded over `round` m. */
export function profile(points: [number, number][], round = 8): (z: number) => number {
  const raw = (z: number) => { if (z >= 0) return -z * 0.06; if (z <= points[0][0]) return points[0][1]; for (let i = 1; i < points.length; i += 1) if (z <= points[i][0]) { const [a, da] = points[i - 1], [b, db] = points[i]; return da + (db - da) * (z - a) / (b - a); } return 0; };
  const table = new Map<number, number>();
  return (z) => { const key = Math.round(z * 4); let v = table.get(key); if (v === undefined) { v = 0; let n = 0; for (let d = -round; d <= round; d += 1) { const w = 1 - Math.abs(d) / (round + 1); v += w * raw(key / 4 + d * 1); n += w; } v = key >= 0 ? raw(key / 4) : v / n; table.set(key, v); } return v; };
}
const P = (globalThis as any).process.env;
const num = (k: string, d: number) => P[k] !== undefined ? Number(P[k]) : d;
export function pick(name: string): Try {
  const t = pickOne(name); if (!P.MIRROR || t.today) return t;
  // The whole map turned round: every x changes sign, so that the wave runs to -x.
  const f = <T extends ((x: number, z: number, d: number) => number) | undefined>(g: T): T => (g ? ((x: number, z: number, d: number) => g(-x, z, d)) as T : g);
  const h = t.hold; return { ...t, note: `mirrored: ${t.note}`, sea: f(t.sea), onset: f(t.onset), end: f(t.end), join: f(t.join),
    hold: h && { ...h, tip: -h.tip, from: -h.from, to: -h.to, pace: (x) => h.pace(-x), free: h.free && ((x, z) => h.free!(-x, z)) } };
}
function pickOne(name: string): Try {
  if (name === 'today') return { name, note: 'the owner\'s build', today: true };
  // T: one terrace, the same all along the beach. HT its depth at its outer edge, HB at its inner edge.
  const HT = num('HT', 2.7), HB = num('HB', 2.4), ZO = num('ZO', -200), ZI = num('ZI', -75), FACE = num('FACE', 1 / 25);
  const terrace = profile([[ZO - (5 - HT) / FACE, 5], [ZO, HT], [ZI, HB], [0, 0]]);
  const END = num('END', 0.35), ONSET = num('ONSET', 0.45);
  const PACE = num('PACE', 7.5), RPACE = num('RPACE', PACE);
  const TIP = num('TIP', -135), TO = num('TO', 100), RX0 = num('RX0', -30), RX1 = num('RX1', TO);
  const base: Try = {
    name, note: `terrace ${HT}-${HB} m from ${-ZO} to ${-ZI} m, end ${END}, pace ${PACE}/${RPACE}, tip ${TIP}`,
    sea: (_x, z) => terrace(z),
    onset: () => ONSET, end: () => END, join: () => 0,
    hold: { tip: TIP, from: TIP - num('TIPW', 8), to: TO, pace: (x) => (x < RX0 ? PACE : RPACE), west: (P.WEST ?? 'shut') as 'free' | 'shut' },
  };
  if (P.TRIG) { const T = Number(P.TRIG); base.onset = (x, z) => (Math.abs(x - TIP) < num('TRIGW', 9) && z > num('TRIGZ', ZO + 10) ? T : ONSET); base.note += `, starts at the tip by an onset of ${T}`; }
  if (name === 'terrace') return base;
  // S: a low step lying slanted across the terrace: ahead of it the terrace, behind it SD m deep, rising to the beach at SB.
  if (name === 'slant') {
    const SX = num('SX', -200), SZ = num('SZ', -215), SANG = num('SANG', 43), SD = num('SD', 1.95), SB = num('SB', 1 / 70), SS = num('SS', 1 / 10), SX1 = num('SX1', 100);
    const line = (x: number) => SZ + (Math.min(SX1, x) - SX) * Math.tan(SANG * Math.PI / 180);
    return { ...base, note: `${base.note}; a step slanted at ${SANG} deg from (${SX}, ${SZ}) to x ${SX1}, ${SD} m deep, rising at ${SB.toFixed(4)}`,
      sea: (x, z) => { const d = terrace(z); if (z >= 0) return d; const share = 1 - ss(SX1, SX1 + 14, x); if (!(share > 0)) return d; const e = line(x); const b = z >= e ? Math.max(0.0, SD - SB * (z - e)) : SD + (e - z) * SS; const m = Math.min(d, Math.max(b, 0)); const beach = Math.min(d, -z / 15); return d + (Math.min(d, Math.max(m, Math.min(beach, 0.6))) - d) * share; } };
  }
  // R: the same, with a reef: a short steep edge lying slanted, from (RX0, RZ0) at RANG degrees, to RD m deep at slope RS; behind it RB back down to the beach face.
  const RZ0 = num('RZ0', -125), RANG = num('RANG', 38), RD = num('RD', 1.4), RS = num('RS', 1 / 8), RAMP = num('RAMP', 12), SEND = num('SEND', END), RBACK = num('RBACK', 0);
  const edge = (x: number) => RZ0 + (x - RX0) * Math.tan(RANG * Math.PI / 180);
  const reef = (x: number, z: number, d: number) => {
    const share = ss(RX0 - RAMP, RX0, x) * (1 - ss(RX1, RX1 + RAMP, x)); if (!(share > 0)) return d;
    const e = edge(Math.min(RX1 + RAMP, Math.max(RX0 - RAMP, x)));
    const top = Math.min(d, RD + RBACK * Math.max(0, z - e));
    const r = z >= e ? top : Math.min(d, RD + (e - z) * RS);
    return d + (r - d) * share;
  };
  if (name === 'reef') return { ...base, note: `${base.note}; reef x ${RX0} to ${RX1}, edge from ${-RZ0} m at ${RANG} deg, ${RD} m deep, slope ${RS.toFixed(3)}`, sea: (x, z) => (z >= 0 ? terrace(z) : reef(x, z, terrace(z))), end: (x, z) => (x > RX0 && z > edge(x) - 10 ? SEND : END) };
  // K: the terrace and a slanted reef: a ridge RTOP m wide, RD m deep, its seaward face at RS, back down to the terrace at RBK behind it. The hold lets go over the ridge.
  if (name === 'ridge') {
    const RTOP = num('RTOP', 14), RBK = num('RBK', 1 / 8), LET = num('LET', 5);
    const depth = (x: number, z: number, d: number) => {
      const share = ss(RX0 - RAMP, RX0, x) * (1 - ss(RX1, RX1 + RAMP, x)); if (!(share > 0)) return d;
      const e = edge(x), r = z < e ? RD + (e - z) * RS : z > e + RTOP ? RD + (z - e - RTOP) * RBK : RD;
      return d + (Math.min(d, r) - d) * share;
    };
    return { ...base, note: `${base.note}; reef x ${RX0} to ${RX1}, its edge from ${-RZ0} m at ${RANG} deg to ${(-edge(RX1)).toFixed(0)} m, ${RD} m deep, face ${RS.toFixed(3)}, top ${RTOP} m`,
      sea: (x, z) => (z >= 0 ? terrace(z) : depth(x, z, terrace(z))),
      hold: { ...base.hold!, free: P.NOLET ? undefined : (x, z) => x >= RX0 - 4 && x <= RX1 && z > edge(x) - LET } };
  }
  throw new Error(`no floor ${name}`);
}
