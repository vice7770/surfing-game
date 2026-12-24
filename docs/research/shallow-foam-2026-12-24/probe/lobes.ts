/**
 * The lobed edge tried again on a recording of `toe.ts` (REC), without the sea: `lobeToes` on the cured table as it was before its edge was lobed, look by
 * look, with the counts that matter: jumps between neighbours in the shallows (over JUMP m, the farther toe over water shallower than SHALLOW m at rest), a
 * column's drawn reach going back over 2 and over 5 m within 0.3 s, and those over 5 m that today's drawing has not at that column (or one beside it) and second.
 * Args: the recording. Env: JUMP, SHALLOW, and any `DRAWN_LOBES` field to try (e.g. fade=2), SHOW (how many ways back to name).
 */
import { readFileSync } from 'node:fs';
import { DRAWN_LOBES, lobeToes } from '../../../../src/wave/drawnEdges';
const E = process.env, file = process.argv[2], head = JSON.parse(readFileSync(`${file}.json`, 'utf8')), { nx, nz, slots, xs, zs, depth } = head;
const bytes = readFileSync(file), all = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength >> 2), cells = nx * slots, size = 1 + cells * 11, looks = Math.floor(all.length / size);
const JUMP = Number(E.JUMP ?? 5), SHALLOW = Number(E.SHALLOW ?? 1), F = { stride: 4, crest: 0, length: 1, scale: 2 };
for (const key of Object.keys(DRAWN_LOBES)) if (E[key] !== undefined) (DRAWN_LOBES as any)[key] = Number(E[key]);
const rowOf = (z: number) => { let k = 0; while (k < nz - 1 && zs[k + 1] <= z) k += 1; return k; }, still = (c: number, z: number) => depth[rowOf(z) * nx + c];
interface Back { t: number; x: number; crest: number; from: number; to: number; deep: boolean }
const tally = () => ({ jumps: 0, most: 0, looksWith: 0, deep: 0, shallow: 0, far: [] as Back[], past: [] as Float32Array[] });
const see = (own: ReturnType<typeof tally>, t: number, table: Float32Array, scales: ArrayLike<number>) => {
  const at = (slot: number, c: number, f: number) => table[(slot * nx + c) * 4 + f], live = (slot: number, c: number) => scales[slot * nx + c] > 0.05, toe = (slot: number, c: number) => at(slot, c, 0) + at(slot, c, 1); let here = 0;
  for (let slot = 0; slot < slots; slot += 1) for (let c = 1; c < nx; c += 1) {
    if (!live(slot, c) || !live(slot, c - 1) || !(Math.abs(at(slot, c, 0) - at(slot, c - 1, 0)) < 4)) continue; const step = toe(slot, c) - toe(slot, c - 1); if (!(Math.abs(step) > JUMP)) continue;
    const far = step > 0 ? c : c - 1; if (still(far, toe(slot, far)) < SHALLOW) { here += 1; own.most = Math.max(own.most, Math.abs(step)); }
  }
  own.jumps += here; if (here) own.looksWith += 1;
  const now = new Float32Array(cells * 4); for (let e = 0; e < cells; e += 1) { now[4 * e] = table[4 * e]; now[4 * e + 1] = table[4 * e + 1]; now[4 * e + 2] = scales[e]; now[4 * e + 3] = table[4 * e + 3]; }
  own.past.push(now); if (own.past.length <= 9) return; const old = own.past.shift()!;
  for (let slot = 0; slot < slots; slot += 1) for (let c = 0; c < nx; c += 1) {
    const o = (slot * nx + c) * 4; if (!(old[o + 2] > 0.3) || !(old[o + 1] > 2)) continue; const line = old[o] + old[o + 3] * 0.3; let reach = Number.NaN, off = 2.5;
    for (let q = 0; q < slots; q += 1) { const p = (q * nx + c) * 4; if (!(now[p + 2] > 0)) continue; const d = Math.abs(now[p] - line); if (d < off) { off = d; reach = now[p + 1] + now[p] - line; } }
    if (!(old[o + 1] - reach > 2)) continue; const deep = still(c, old[o] + old[o + 1]) > 1; own[deep ? 'deep' : 'shallow'] += 1;
    if (old[o + 1] - reach > 5) own.far.push({ t, x: xs[c], crest: line, from: old[o + 1], to: reach, deep });
  }
};
const today = tally(), bare = tally(), lobed = tally(); let off = 0, proved = 0;
for (let k = 0; k < looks; k += 1) {
  const f = all.subarray(k * size, (k + 1) * size), t = f[0], first = f.slice(1, 1 + 4 * cells), cured = f.slice(1 + 4 * cells, 1 + 8 * cells), scales = f.subarray(1 + 8 * cells, 1 + 9 * cells), ages = f.subarray(1 + 9 * cells, 1 + 10 * cells), drawn = f.subarray(1 + 10 * cells);
  see(today, t, first, Float32Array.from({ length: cells }, (_, e) => first[4 * e + 2])); see(bare, t, cured, scales);
  lobeToes(cured, slots, nx, F, xs[0], xs[1] - xs[0], t, still, ages); see(lobed, t, cured, scales);
  for (let e = 0; e < cells; e += 1) if (scales[e] > 0) { proved += 1; if (Math.abs(cured[4 * e + 1] - drawn[e]) > 1e-3) off += 1; }
}
const places = (list: Back[]) => new Set(list.map((b) => `${b.x}:${Math.floor(b.t)}`)).size, fresh = (list: Back[]) => list.filter((a) => !today.far.some((b) => Math.abs(a.x - b.x) < 1.5 && Math.abs(a.t - b.t) < 1));
console.log(`${file.split('/').pop()}: ${looks} looks, ${all[0].toFixed(1)} to ${all[(looks - 1) * size].toFixed(1)} s; ${JSON.stringify(DRAWN_LOBES)}; entries that differ from the drawn ones: ${off} of ${proved}`);
for (const [name, o] of [['today', today], ['reach alone', bare], ['lobed', lobed]] as const) { const own = fresh(o.far); console.log(`${name.padEnd(12)} jumps in the shallows ${o.jumps} in ${o.looksWith} looks, most ${o.most.toFixed(1)} m | back over 2 m: deep ${o.deep}, shallow ${o.shallow} | over 5 m: ${o.far.length} looks, ${places(o.far)} places; not today's: ${own.length} looks, ${places(own)} places`);
  if (E.SHOW) { const said = new Set<string>(); for (const b of own.sort((a, c) => c.from - c.to - a.from + a.to)) { const key = `${b.x}:${Math.floor(b.t)}`; if (said.has(key) || said.size >= Number(E.SHOW)) continue; said.add(key); console.log(`   ${b.t.toFixed(2)} s, x ${b.x}, crest ${b.crest.toFixed(1)}: ${b.from.toFixed(1)} to ${b.to.toFixed(1)} m ${b.deep ? 'deep' : 'shallow'}`); } } }
