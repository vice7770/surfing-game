/** The game's Canyon sea of an address and the surfer's switches, and one wave's water kept in a file and put back (`recorded-sea/seaRecord.ts`, with the steep face's lanes beside it). */
import '../../../../../scripts/stability-location';
import { closeSync, openSync, readFileSync, readSync, writeSync } from 'node:fs';
import { PhysicalSurfWater } from '../../../../../src/physics/PhysicalSurfWater';
import type { SurfWater } from '../../../../../src/physics/SurfWater';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset } from '../../../../../src/wave/SurfZoneSimulation';
import { configOf } from '../../../../../scripts/timing-ride';
import { SeaRecorder, SeaReplay, type WaveHead } from '../../recorded-sea/seaRecord';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Any = any;
export const STEP = 1 / 60;

export interface Sea { config: Any; sim: SurfZoneSimulation; physical: PhysicalSurfWater; water: SurfWater; options: Any; startX: number; startZ: number; direction: number; later: boolean }
/** `keys`: the file with the report's `RIDER_KEYS` (`scripts/stability-ride.ts`), so that the surfer gets the same switches as there. */
export function optionsOf(address: string, swell: 'medium' | 'big', seed: number, keys = 'scripts/stability-ride.ts'): Any {
  const config = configOf(address, swell, seed) as Any, options: Any = {};
  const list = readFileSync(keys, 'utf8').split('const RIDER_KEYS = [')[1].split('] as const')[0].replace(/\/\/.*$/gm, '');
  for (const [, k] of list.matchAll(/'(\w+)'/g)) if (config[k] !== undefined) options[k] = config[k];
  return options;
}
export function seaOf(address: string, swell: 'medium' | 'big', seed: number): Sea {
  const config = configOf(address, swell, seed) as Any, options = optionsOf(address, swell, seed);
  if (config.canyonLine !== 'reef') throw new Error('these rides are for the Canyon\'s straight waves (canyonLine=reef)');
  const sim = new SurfZoneSimulation(config), physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
  const water = { sampleAt: (x: number, y: number, z: number, o: Any) => physical.sampleAt(x, y, z, o), surfaceAt: (x: number, z: number) => physical.surfaceAt(x, z), addReaction: () => {}, setSampleTime: (o: number) => physical.setSampleTime(o) } as SurfWater;
  const focus = sim.breakPoint();
  return { config, sim, physical, water, options, startX: focus.x + rideLineupAlong(config), startZ: focus.z - rideLineupOffset(config), direction: (config.directionDegrees * Math.PI) / 180, later: config.cueLater === 'on' };
}

const lanesOf = (sim: SurfZoneSimulation): Any => (sim as Any).steep;
/** The recorder with the steep face's lanes now, a step ago and `past` s ago in a second file (`w<n>.steep`). */
export class Tape {
  private readonly rec: SeaRecorder;
  private readonly fd: number | undefined;
  constructor(private readonly sim: SurfZoneSimulation, private readonly dir: string, private readonly head: Omit<WaveHead, 'version' | 'nx' | 'nz' | 'stand' | 'bytes' | 'frames'>) {
    this.rec = new SeaRecorder(sim, dir, head);
    this.fd = lanesOf(sim) ? openSync(`${dir}/w${head.wave}.steep`, 'w') : undefined;
  }
  frame(xLo: number, xHi: number, zLo: number, zHi: number): void {
    this.rec.frame(xLo, xHi, zLo, zHi);
    const s = lanesOf(this.sim);
    if (this.fd === undefined) return;
    const n = s.lanes.length as number, all = new Float64Array(3 * n + 2);
    all.set(s.lanes, 0); all.set(s.before, n); all.set(s.earlier, 2 * n); all[3 * n] = s.since; all[3 * n + 1] = s.past;
    writeSync(this.fd, new Uint8Array(all.buffer));
  }
  close(stand: number | undefined): boolean {
    if (this.fd !== undefined) closeSync(this.fd);
    return this.rec.close(stand);
  }
}
export class Player {
  private readonly base: SeaReplay;
  private readonly fd: number | undefined;
  private readonly all: Float64Array | undefined;
  constructor(private readonly sim: SurfZoneSimulation, dir: string, wave: number) {
    this.base = new SeaReplay(sim, dir, wave);
    const s = lanesOf(sim);
    if (s) { this.fd = openSync(`${dir}/w${wave}.steep`, 'r'); this.all = new Float64Array(3 * s.lanes.length + 2); s.earlier = new Float32Array(s.lanes.length); }
  }
  get head(): WaveHead { return this.base.head; }
  apply(i: number): void {
    this.base.apply(i);
    const s = lanesOf(this.sim), all = this.all;
    if (!s || !all) return;
    const n = s.lanes.length as number;
    readSync(this.fd!, new Uint8Array(all.buffer), 0, all.byteLength, i * all.byteLength);
    s.lanes.set(all.subarray(0, n)); s.before.set(all.subarray(n, 2 * n)); s.earlier.set(all.subarray(2 * n, 3 * n)); s.since = all[3 * n]; s.past = all[3 * n + 1];
    s.steps += 1;
  }
  /** Whether the water at (x, z) is in this step's window, with room for the place the steep face's water comes from. */
  inside(x: number, z: number, room = 12): boolean { return this.base.inside(x, z - room) && this.base.inside(x, z + room); }
  close(): void { this.base.close(); if (this.fd !== undefined) closeSync(this.fd); }
}
