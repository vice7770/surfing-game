// One frame of a baked asset as points in metres, for still.py: node shape.mjs <asset> <frame> <out.json>
import { read, metres } from '../slice/pits.mjs'; import { writeFileSync } from 'node:fs';
const [,, a, f, o] = process.argv, s = read(a), { columns: U, around: V, wide } = s.info, pts = [];
for (let v = 0; v < V; v++) for (let u = 0; u < U; u++) { const p = s.at(+f, u, v), m = metres(s.info, p); pts.push([u * wide / U, m[0], m[1]]); }
writeFileSync(o, JSON.stringify({ U, V, pts, reach: s.info.reach, rise: s.info.rise, wide }));
