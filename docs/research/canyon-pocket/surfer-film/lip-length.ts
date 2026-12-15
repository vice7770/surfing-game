/** How much lip the Canyon draws: every curl slice (`writeCurls`), as the sea runs. SEARCH the page's address, SWELL, SEED, FROM, TO, EVERY, OUT. */
import '../../../../scripts/stability-location';
import { appendFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';
import { CURL_CAPACITY, CURL_FIELD as F, CURL_STRIDE, impactTime } from '../../../../src/wave/SpillingCurl';
type Any = any;
const E = process.env, STEP = 1 / 60, OUT = E.OUT!;
(globalThis as { location?: { search: string } }).location = { search: E.SEARCH! };
const settings = physicalSettingsFor('canyon', { swell: E.SWELL ?? 'practice', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const config = { ...surfZoneConfigFor(settings as Any, Number(E.SEED ?? 1), true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
const sim = new SurfZoneSimulation(config), solver = sim.solver as Any;
const r = (v: number, n = 2) => Math.round(v * 10 ** n) / 10 ** n;
const into = new Float32Array(CURL_CAPACITY * CURL_STRIDE);
const FROM = Number(E.FROM ?? 24), TO = Number(E.TO ?? 50), EVERY = Number(E.EVERY ?? 0.1);
writeFileSync(OUT, `${JSON.stringify({ kind: 'config', swell: E.SWELL ?? 'practice', seed: (config as Any).seed, pocket: (config as Any).canyonPocket ?? null, t0: solver.time })}\n`);
let next = FROM;
while (solver.time < TO) {
  sim.step(STEP);
  if (solver.time + 1e-6 < next) continue;
  next += EVERY;
  const n = sim.writeCurls(into), curls: number[][] = [];
  for (let i = 0; i < n; i += 1) {
    const o = i * CURL_STRIDE, at = (k: number) => into[o + k]!;
    curls.push([r(at(F.x)), r(at(F.z)), r(at(F.length)), r(at(F.width)), r(at(F.thickness), 3), r(at(F.white)), at(F.wave), r(at(F.height)), r(at(F.age), 3), r(impactTime(at(F.height)), 3)]);
  }
  const fronts = ((sim as Any).spilling.waves as Any[]).filter((w) => Number.isFinite(w.frontX)).map((w) => [w.group, r(w.frontX)]);
  appendFileSync(OUT, `${JSON.stringify({ t: r(solver.time, 3), curls, fronts })}\n`);
}
appendFileSync(OUT, `${JSON.stringify({ kind: 'done' })}\n`);
