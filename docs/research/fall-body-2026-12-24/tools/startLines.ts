/**
 * Reads `startTrace.ts`'s files: how fast head, chest and hips come down in the first 0.6 s of a fall, in the physics and as drawn, beside free fall from the speed each had as the feet left, and how often a part goes through the board.
 * The clock starts at the last step on the board; a part's own speed there is the mean of its last two steps. `low` is how much lower than free fall a part is, m.
 * Env: DIR, ARMS (by comma), LIST=1 (a line a fall), STEPS=<fall> (its heights step by step), KINDS=1 (tables by kind).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';

type Any = any;
const E = process.env, G = 9.81, STEP = 1 / 60, ARMS = E.ARMS!.split(','), q = new Quaternion(), a = new Vector3(), b = new Vector3();
export const kindOf = (f: Any): string => {
  const h = f.steps.findIndex((s: Any) => !s.on), last = f.steps.slice(Math.max(0, h - 12), h);
  if (last.some((s: Any) => s.air > 0.08)) return 'white';
  if (last.slice(-9).some((s: Any) => s.ends[0] > 0.12)) return 'nose';
  return 'tipped';
};
const at = (xs: number[], p: number) => { const s = xs.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const f2 = (x: number, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : '-').padStart(6);
const PART = { head: 2, chest: 1, hips: 0 } as const, DRAWN = { head: 'top', chest: 'chest', hips: 'hips' } as const;
type Where = 'body' | 'drawn';
const place = (s: Any, where: Where, part: keyof typeof PART): number[] => (where === 'body' ? s.parts[PART[part]] : s.drawn[DRAWN[part]]);
const LINKS: [string, string][] = [['hips', 'chest'], ['chest', 'neck'], ['neck', 'top'], ['leftHip', 'leftKnee'], ['rightHip', 'rightKnee'], ['leftKnee', 'leftFoot'], ['rightKnee', 'rightFoot'], ['leftArm', 'leftElbow'], ['rightArm', 'rightElbow'], ['leftElbow', 'leftHand'], ['rightElbow', 'rightHand']];
const BODY: [number, number][] = [[0, 1], [1, 2], [1, 3], [1, 4], [0, 5], [0, 6]];
/** Whether the line from p to r goes through the board's middle plane within its outline (an oval of its box). */
function through(s: Any, half: number[], p: number[], r: number[]): boolean {
  q.set(s.board[3], s.board[4], s.board[5], s.board[6]).invert(); const o = a.fromArray(s.board).clone();
  const u = a.fromArray(p).sub(o).applyQuaternion(q).clone(), w = b.fromArray(r).sub(o).applyQuaternion(q);
  if (u.y * w.y >= 0) return false; const t = u.y / (u.y - w.y), x = u.x + t * (w.x - u.x), z = u.z + t * (w.z - u.z);
  return (x / half[0]) ** 2 + Math.abs(z / half[2]) ** 3 < 1;
}
export interface Line { fall: string; arm: string; kind: string; cause: string; off: number; low: Record<Where, Record<string, number[]>>; v0: Record<Where, Record<string, number>>; jump: number; com: number[]; throughDrawn: number; throughBody: number; trunkDrawn: number; under: number; turn: number; f: Any; h: number }
export function read(arm: string): Line[] {
  const out: Line[] = [];
  for (const file of readdirSync(E.DIR!).filter((x) => x.startsWith(`${arm}.`)).sort()) for (const f of JSON.parse(readFileSync(`${E.DIR}/${file}`, 'utf8')) as Any[]) {
    const { steps } = f, h = steps.findIndex((s: Any) => !s.on), z = steps[h - 1], line: Any = { fall: `${f.fall} ${f.style}`, arm, kind: kindOf(f), cause: f.cause, off: f.off, low: { body: {}, drawn: {} }, v0: { body: {}, drawn: {} }, f, h };
    for (const where of ['body', 'drawn'] as Where[]) for (const part of Object.keys(PART) as (keyof typeof PART)[]) {
      const y0 = place(z, where, part)[1], v0 = (y0 - place(steps[h - 3], where, part)[1]) / (2 * STEP);
      line.v0[where][part] = v0; line.low[where][part] = Array.from({ length: 37 }, (_, k) => { const s = steps[h - 1 + k]; return s ? y0 + v0 * k * STEP - 0.5 * G * (k * STEP) ** 2 - place(s, where, part)[1] : NaN; });
    }
    const M = f.masses.reduce((x: number, y: number) => x + y, 0), com = (s: Any) => s.parts.reduce((m: number, p: number[], i: number) => m + (p[1] * f.masses[i]) / M, 0), vc = (com(z) - com(steps[h - 3])) / (2 * STEP);
    line.com = Array.from({ length: 37 }, (_, k) => { const s = steps[h - 1 + k]; return s ? com(z) + vc * k * STEP - 0.5 * G * (k * STEP) ** 2 - com(s) : NaN; });
    // How far the hips go in the step the feet leave beyond their speed in the step before.
    const P = (s: Any) => new Vector3().fromArray(s.parts[0]); line.jump = P(steps[h]).sub(P(z)).sub(P(z).sub(P(steps[h - 2]))).length();
    const first = steps.slice(h, h + 36); line.throughDrawn = first.filter((s: Any) => LINKS.some(([i, j]) => s.drawn[i] && s.drawn[j] && through(s, f.half, s.drawn[i], s.drawn[j]))).length * STEP;
    line.trunkDrawn = first.filter((s: Any) => LINKS.slice(0, 3).some(([i, j]) => through(s, f.half, s.drawn[i], s.drawn[j]))).length * STEP;
    line.throughBody = first.filter((s: Any) => BODY.some(([i, j]) => through(s, f.half, s.parts[i], s.parts[j]))).length * STEP;
    line.under = first.findIndex((s: Any) => s.water[2] > s.parts[2][1]) * STEP;
    // The quickest any bone turns against the one of the step before, rad/s, in the first half second.
    let most = 0; for (let k = h; k < Math.min(steps.length, h + 30); k += 1) for (let i = 0; i < steps[k].turns.length; i += 4) { const t = steps[k].turns, w = steps[k - 1].turns, d = Math.abs(t[i] * w[i] + t[i + 1] * w[i + 1] + t[i + 2] * w[i + 2] + t[i + 3] * w[i + 3]); most = Math.max(most, (2 * Math.acos(Math.min(1, d))) / STEP); } line.turn = most;
    out.push(line);
  }
  return out;
}
const MARKS = [6, 12, 18, 30];
for (const arm of ARMS) {
  const all = read(arm); if (E.STEPS) { for (const l of all.filter((x) => x.fall.includes(E.STEPS!))) { console.log(`${arm} ${l.fall} ${l.kind} ${l.cause}`); l.f.steps.slice(l.h - 12, l.h + 40).forEach((s: Any, i: number) => { const k = i - 12, up = new Vector3(0, 1, 0).applyQuaternion(q.set(s.board[3], s.board[4], s.board[5], s.board[6])).y, y = (p: number[]) => f2(p[1] - s.water[7]);
    console.log(`${String(k).padStart(4)} ${s.on ? 'on ' : 'off'} board ${f2(s.board[1] - s.water[7])} up ${f2(up)} | body hips ${y(s.parts[0])} chest ${y(s.parts[1])} head ${y(s.parts[2])} legs ${y(s.parts[5])} ${y(s.parts[6])} | drawn hips ${y(s.drawn.hips)} chest ${y(s.drawn.chest)} top ${y(s.drawn.top)} feet ${y(s.drawn.leftFoot)} ${y(s.drawn.rightFoot)} | J ${s.J ? s.J.board.map((x: number) => x.toFixed(0)).join(' ') : ''} | air ${f2(s.air)}`); }); } continue; }
  if (E.LIST) for (const l of all) console.log(`${l.arm.padEnd(8)} ${l.fall.padEnd(18)} ${l.kind.padEnd(7)} ${l.cause.padEnd(10)} off ${l.off} | v0 head body ${f2(l.v0.body.head)} drawn ${f2(l.v0.drawn.head)} | drawn head low ${MARKS.map((m) => f2(l.low.drawn.head[m])).join('')} | body head ${MARKS.map((m) => f2(l.low.body.head[m])).join('')} | body's centre ${MARKS.map((m) => f2(l.com[m])).join('')} | drawn hips ${MARKS.map((m) => f2(l.low.drawn.hips[m])).join('')} | hips jump ${f2(100 * l.jump, 1)} cm | through board drawn ${f2(l.throughDrawn)} trunk ${f2(l.trunkDrawn)} body ${f2(l.throughBody)} s | turn ${f2(l.turn, 0)}`);
  for (const kind of E.KINDS ? ['tipped', 'white', 'nose', 'all'] : ['all']) {
    const ls = all.filter((l) => kind === 'all' || l.kind === kind); if (!ls.length) continue;
    console.log(`\n${arm} ${kind}: ${ls.length} falls; middle [worst tenth] (most), m lower than free fall at 0.1 0.2 0.3 0.5 s; falls over 0.05 m at 0.1, 0.2 or 0.3 s`);
    for (const where of ['body', 'drawn'] as Where[]) for (const part of Object.keys(PART) as (keyof typeof PART)[]) { const w = (m: number) => ls.map((l) => l.low[where][part][m]);
      console.log(`  ${where.padEnd(5)} ${part.padEnd(5)} speed ${f2(at(ls.map((l) => l.v0[where][part]), 0.5))} [${f2(at(ls.map((l) => l.v0[where][part]), 0.1))}] | ${MARKS.map((m) => `${f2(at(w(m), 0.5))} [${f2(at(w(m), 0.9))}] (${f2(Math.max(...w(m).filter(Number.isFinite)))})`).join(' | ')} | over ${ls.filter((l) => MARKS.slice(0, 3).some((m) => l.low[where][part][m] > 0.05)).length}`); }
    console.log(`  the body's centre: ${MARKS.map((m) => `${f2(at(ls.map((l) => l.com[m]), 0.5))} [${f2(at(ls.map((l) => l.com[m]), 0.9))}]`).join(' | ')} | hips jump ${f2(100 * at(ls.map((l) => l.jump), 0.5), 1)} [${f2(100 * at(ls.map((l) => l.jump), 0.9), 1)}] cm`);
    console.log(`  something of the surfer through the board in the first 0.6 s: drawn ${ls.filter((l) => l.throughDrawn > 0.02).length} falls (${f2(at(ls.map((l) => l.throughDrawn), 0.5))} s in the middle), the trunk ${ls.filter((l) => l.trunkDrawn > 0.02).length}, the body ${ls.filter((l) => l.throughBody > 0.02).length} (${f2(at(ls.map((l) => l.throughBody), 0.5))} s) | quickest bone ${f2(at(ls.map((l) => l.turn), 0.5), 0)} [${f2(Math.max(...ls.map((l) => l.turn)), 0)}] rad/s`);
  }
}
