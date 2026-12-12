/**
 * canyon-middle W4b (2026-12-12): the dip between the middle bar and the right-hand bar, by bed arithmetic (no solver),
 * against the ruling's 4.5 m channel rule (advisor-ruling.md §5: shallower than 4.5 m, the middle's and the right-hand
 * peak's lines join at Big).
 *
 * At each row z (5 m apart, 40 to 200 m from the shore) the dip is the deepest still depth along shore between the middle
 * bar's tip and the right-hand bar's tip, and where it is. Printed per layout: the rows, the shallowest dip across the surf
 * zone (z −40 to −150: the ruling's first breaks reach 145 m out at Big) and where it is, and the first row, from the
 * shore out, where the dip reaches 4.5 m. B's still depth at the same points is beside it (B has no middle bar).
 *
 *   npx rolldown docs/research/canyon-middle-2026-12-12/dip.ts -o <scratch>/dip.mjs --format esm --platform node
 *   node <scratch>/dip.mjs
 */
import { CANYON_B, CANYON_B_JOINED, CANYON_B_SHIFTED, CANYON_B_WHOLE, canyonBars, canyonSeaDepth, type CanyonShape } from '../../../src/wave/Bathymetry';

const RULE = 4.5;
const ROWS: number[] = [];
for (let z = -40; z >= -200; z -= 5) ROWS.push(z);
const SURF = { from: -40, to: -150 };
const f = (v: number) => v.toFixed(2);

for (const [name, c] of [['joined', CANYON_B_JOINED], ['shifted', CANYON_B_SHIFTED], ['whole', CANYON_B_WHOLE]] as [string, CanyonShape][]) {
  const bars = canyonBars(c);
  const [down, mid] = [bars[1], bars[2]];
  const dips = ROWS.map((z) => {
    let depth = -Infinity; let at = 0;
    for (let x = mid.x; x <= down.x; x += 0.5) { const d = canyonSeaDepth(x, z, c); if (d > depth) { depth = d; at = x; } }
    return { z, depth, at, b: canyonSeaDepth(at, z, CANYON_B) };
  });
  console.log(`\n${name}: middle tip x ${mid.x} (+x arm ${mid.plusReach} m, taper ${mid.plusTaper} m), right-hand tip x ${down.x}`);
  console.log(`  row z: the dip (deepest between the tips), m, at x; B there`);
  for (const d of dips) if (d.z % 10 === 0 || d.z === -45) console.log(`  z ${String(d.z).padStart(4)}: ${f(d.depth)} m at x ${d.at}; B ${f(d.b)} m`);
  const surf = dips.filter((d) => d.z <= SURF.from && d.z >= SURF.to);
  const low = surf.reduce((a, b) => (b.depth < a.depth ? b : a));
  const deep = surf.reduce((a, b) => (b.depth > a.depth ? b : a));
  const reach = dips.find((d) => d.depth >= RULE);
  console.log(`  across the surf zone (z ${SURF.from} to ${SURF.to}): shallowest ${f(low.depth)} m at x ${low.at}, z ${low.z}; deepest ${f(deep.depth)} m at x ${deep.at}, z ${deep.z}; `
    + `under ${RULE} m on ${surf.filter((d) => d.depth < RULE).length} of ${surf.length} rows`);
  console.log(`  first reaches ${RULE} m: ${reach ? `z ${reach.z} (${f(reach.depth)} m at x ${reach.at}), ${-reach.z} m from the shore` : 'not by z −200'}`);
}
