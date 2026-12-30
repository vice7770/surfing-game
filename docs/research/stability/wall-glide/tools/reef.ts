/**
 * A surfer who waits AT the reef: one sea of the game stepped once, and for every swell a surfer who paddles from each place (ALONGS m further along the wave than the game's start, ZS m of the world's z), put there as the wave's crest is 36 m out
 * from the place, as `catches.ts` and the stability report put theirs. Told for each: caught or lost and why, when and where they stand, the crest and the slope there. The waves of KEEP are kept in a wide tape (`SeaRecorder`'s, x -14 to 84) for `way.ts`,
 * with `places.json` (wave to place to [m along, m further in, s after the tape's begin]) beside it. The clock is the one of the game's start: SEAS is a folder of tapes of the same sea, whose waves say when the usual surfer stood.
 * Env: ADDRESS, SW, SWELL, SEED, ALONGS, ZS, KEEP, SEAS, OUT (a folder).
 */
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { STEP, Tape, seaOf, type Any } from '../../turn-force/tools/sea';
import { Swimmer, Watch } from '../../turn-force/tools/swim';

const E = process.env, OUT = E.OUT!, SWELL = E.SWELL as 'medium' | 'big', SEED = Number(E.SEED), WAY = -1, ALONGS = E.ALONGS!.split(',').map(Number), ZS = E.ZS!.split(',').map(Number), KEEP = E.KEEP!.split(',').map(Number), LAST = Math.max(...KEEP), DEG = 180 / Math.PI;
mkdirSync(OUT, { recursive: true });
const address = `${readFileSync(E.ADDRESS!, 'utf8').trim()}${E.SW ? `&${E.SW}` : ''}`, sea = seaOf(address, SWELL, SEED), { sim, water, config } = sea, sample = createWaterSample(), began = Date.now(), watch = new Watch(sea);
const log = (o: unknown): void => appendFileSync(`${OUT}/log.jsonl`, `${JSON.stringify(o)}\n`), r2 = (x: number): number => Math.round(x * 100) / 100;
writeFileSync(`${OUT}/log.jsonl`, ''); log({ kind: 'sea', swell: SWELL, seed: SEED, start: [sea.startX, sea.startZ], alongs: ALONGS, zs: ZS });
writeFileSync(`${OUT}/sea.json`, JSON.stringify({ address: readFileSync(E.ADDRESS!, 'utf8').trim(), swell: SWELL, seed: SEED, hs: config.significantHeight, tp: config.peakPeriod }));
interface Place { along: number; z: number; name: string; placed?: number; swimmer?: Swimmer; done?: boolean; pop?: number; stand?: number }
interface Wave { n: number; placed: number; usual?: number; crests: number[]; pace: number; places: Place[]; tape?: Tape; begun?: number; shut?: boolean; frames: number }
const waves: Wave[] = [], table: Record<string, Record<string, [number, number, number]>> = {}; let count = 0;
/** The crest of a wave followed along one column: the highest water within a metre of where it must be now. */
const follow = (x: number, z: number): number => { let best = -Infinity, at = z; for (let k = -10; k <= 10; k += 1) { const y = water.surfaceAt(x, z + 0.1 * k); if (y > best) { best = y; at = z + 0.1 * k; } } return at; };
const usualOf = (n: number, placed: number): number | undefined => { try { const h = JSON.parse(readFileSync(`${E.SEAS}/w${n}.json`, 'utf8')) as Any; if (Math.abs(h.placed - placed) > 1e-6) throw new Error(`another sea: wave ${n} at ${placed}, the tape's at ${h.placed}`); return h.placed + h.stand; } catch (e) { if ((e as Any).code === 'ENOENT') return undefined; throw e; } };
while (!KEEP.every((n) => waves.some((w) => w.n === n && w.shut && w.places.every((p) => p.done)))) {
  sim.step(STEP); const now = sim.solver.time;
  if (now > 400) throw new Error('too long');
  if (count < LAST && watch.crest(now)) {
    count += 1; const usual = usualOf(count, now);
    waves.push({ n: count, placed: now, usual, crests: ALONGS.map(() => sea.startZ - 36), pace: 8, frames: 0, places: ALONGS.flatMap((along) => ZS.map((z) => ({ along, z, name: `a${along}z${-z}` }))) });
    log({ kind: 'swell', wave: count, placed: now, usual: usual ?? null }); if (KEEP.includes(count) && usual === undefined) throw new Error('no usual stand');
  }
  for (const w of waves) {
    if (w.places.every((p) => p.done) && (!w.tape || w.shut)) continue;
    const before = w.crests[0]; w.crests = w.crests.map((z, k) => follow(sea.startX + WAY * ALONGS[k], z + 0.7 * w.pace * STEP)); w.pace += 0.02 * ((w.crests[0] - before) / STEP - w.pace);
    for (const p of w.places) if (!p.swimmer && w.crests[ALONGS.indexOf(p.along)] >= p.z - 36) {
      p.placed = now; p.swimmer = new Swimmer({ ...sea, startX: sea.startX + WAY * p.along, startZ: p.z });
      if (KEEP.includes(w.n) && !w.tape) { w.tape = new Tape(sim, OUT, { seed: SEED, wave: w.n, placed: now, startX: sea.startX, startZ: sea.startZ }); w.begun = now; }
      if (w.begun !== undefined) (table[w.n] ??= {})[p.name] = [p.along, p.z - sea.startZ, now - w.begun];
    }
    if (w.tape && !w.shut) {
      const T = now - w.usual!;
      w.tape.frame(-14, 84, T < 8 ? -252 : Math.min(...w.crests) - 75, -72); w.frames += 1;
      if (T >= 13.5) { w.tape.close(w.usual! - w.begun!); w.shut = true; writeFileSync(`${OUT}/places.json`, JSON.stringify(table)); log({ kind: 'kept', wave: w.n, begun: w.begun, frames: w.frames, seconds: Math.round((Date.now() - began) / 1000) }); }
    }
    for (const p of w.places) if (p.swimmer && !p.done) {
      const { session, gauge } = p.swimmer, { board } = session, t = now - p.placed!;
      if (p.pop === undefined) {
        const s = p.swimmer.step(t);
        if (s === 'lost') { p.done = true; const b = board.position; water.sampleAt(b.x, water.surfaceAt(b.x, b.z), b.z, sample); log({ kind: 'place', wave: w.n, along: p.along, z: p.z, placed: p.placed, lost: session.phase !== 'prone' ? session.phase : session.rider.attached ? 'the wave went by' : `off the board: ${(session as Any).separation ?? '?'}`, t: r2(t), T: w.usual === undefined ? null : r2(now - w.usual), at: [r2(sea.startX - b.x), r2(b.z)], broken: r2(sample.breaking) }); continue; }
        if (s !== 'pop') continue;
        p.pop = t;
      }
      session.step(STEP, water, { paddle: false, sprint: false, popUp: p.pop === t, steer: 0 });
      if (session.phase === 'standing' && p.stand === undefined) {
        p.stand = t; const c = board.centerOfMass, f = gauge.update(water, c, board.velocity, STEP, 55); water.sampleAt(c.x, water.surfaceAt(c.x, c.z), c.z, sample);
        log({ kind: 'place', wave: w.n, along: p.along, z: p.z, placed: p.placed, pop: r2(p.pop), stand: r2(t), T: w.usual === undefined ? null : r2(now - w.usual), at: [r2(sea.startX - c.x), r2(c.z)], crest: f.valid ? r2(f.aheadOfCrest) : null, slope: r2(Math.atan(Math.hypot(sample.slopeX, sample.slopeZ)) * DEG), broken: r2(sample.breaking), speed: r2(Math.hypot(board.velocity.x - sample.flowX, board.velocity.z - sample.flowZ)) });
      }
      const up = session.rider.attached, over = !up || (p.stand !== undefined && t - p.stand >= 2) || (p.stand === undefined && t - p.pop > 3);
      if (over) { p.done = true; log({ kind: 'after', wave: w.n, along: p.along, z: p.z, stood: p.stand !== undefined, fell: up ? null : r2(t - (p.stand ?? p.pop)), test: up ? null : ((session.rider as Any).fallTest ?? '?') }); }
    }
  }
}
log({ kind: 'done', waves: count, seconds: (Date.now() - began) / 1000 });
