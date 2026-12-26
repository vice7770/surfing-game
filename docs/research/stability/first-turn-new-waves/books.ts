/**
 * The books of one surfer (order 23): where the energy of the board and the body comes from and where it goes. It only reads. The board and the surfer keep the work of each of their forces themselves (`work`, J, since they were put down),
 * and the board the mean force of its last step (`forces`, N).
 * `W.`: the work over the ground, J. `D.`: the same against the water, the force times how fast the board moves through the water at its middle; what a force takes there is lost in the water. `Z.`: the force's push toward the beach, N s, with which the work can be told in the frame that runs with the crest.
 * The sum of all accounts but the two of gravity is what kinetic and height energy gain (`tools/closes.py`).
 */
import type { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';

const FORCES = ['buoyancy', 'pressure', 'addedMass', 'radiation', 'friction', 'bed', 'fins', 'rails', 'froth', 'suction'] as const, BOARD = ['gravity', 'rider'] as const, BODY = ['gravity', 'water', 'contact', 'lip', 'assist', 'carry', 'leanOut', 'legDrive'] as const;
/** What a row holds: where board and body are, m, how fast, m/s, their energy, J (kinetic of the board with its spin, kinetic of the body, height of both), the water's flow at the board, the crest's pace and how far the board is in front of it, the load on the feet, body weights, the legs' length, m; then the accounts since the stand. */
export const BOOK_COLS = ['tS', 'x', 'z', 'yBoard', 'yBody', 'vx', 'vy', 'vz', 'bx', 'by', 'bz', 'kBoard', 'kBody', 'height', 'ux', 'uy', 'uz', 'crest', 'ahead', 'load', 'legs', ...FORCES.map((k) => `W.${k}`), ...FORCES.map((k) => `D.${k}`), ...FORCES.map((k) => `Z.${k}`), ...BOARD.map((k) => `W.board.${k}`), ...BODY.map((k) => `W.body.${k}`)];
export interface Books { first: number[]; before: number[]; lost: number[]; push: number[]; flow: [number, number, number] }
const mine = createWaterSample(), g = 9.81;
const accounts = (s: RideSession): number[] => { const b = s.board.work as any, r = (s.rider as any).work; return [...FORCES.map((k) => b[k]), ...BOARD.map((k) => b[k]), ...BODY.map((k) => r[k])]; };
const flowAt = (s: RideSession, water: SurfWater): [number, number, number] => { const p = s.board.centerOfMass, w = water.sampleAt(p.x, p.y, p.z, mine) as any; return [w.flowX, w.flowY, w.flowZ]; };
/** Opened after the step in which the surfer stands up. */
export const open = (s: RideSession, water: SurfWater): Books => { const now = accounts(s); return { first: now, before: now, lost: FORCES.map(() => 0), push: FORCES.map(() => 0), flow: flowAt(s, water) }; };
/** After every step of `dt`. */
export function book(B: Books, s: RideSession, water: SurfWater, dt: number): void {
  const now = accounts(s), flow = flowAt(s, water), forces = s.board.forces as any, u = flow.map((x, i) => (x + B.flow[i]) / 2);
  FORCES.forEach((k, i) => { const F = forces[k]; B.lost[i] += now[i] - B.before[i] - dt * (F.x * u[0] + F.y * u[1] + F.z * u[2]); B.push[i] += dt * F.z; });
  B.before = now; B.flow = flow;
}
export function row(B: Books, s: RideSession, tS: number, crest: number, ahead: number): (number | null)[] {
  const board = s.board, body = s.rider as any, p = board.centerOfMass, v = board.velocity, at = body.position, w = body.velocity, n = (x: number, d = 2) => (Number.isFinite(x) ? Number(x.toFixed(d)) : null);
  return [n(tS, 3), n(p.x, 3), n(p.z, 3), n(p.y, 4), n(at.y, 4), n(v.x, 3), n(v.y, 3), n(v.z, 3), n(w.x, 3), n(w.y, 3), n(w.z, 3), n(board.kineticEnergy()), n(body.kineticEnergy()), n(g * (board.mass * p.y + body.mass * at.y)), ...B.flow.map((x) => n(x, 3)), n(crest, 3), n(ahead, 2), n(body.feetLoad / (body.mass * g), 3), n(body.legLength, 3),
    ...accounts(s).slice(0, FORCES.length).map((x, i) => n(x - B.first[i])), ...B.lost.map((x) => n(x)), ...B.push.map((x) => n(x)), ...accounts(s).slice(FORCES.length).map((x, i) => n(x - B.first[FORCES.length + i]))];
}
