// Writes src/wave/poolRunBench.ts from the bench itself (scripts/pool-bench-sea.ts). SIZES=1.5,1.8,2.1 FLOOR=2 LINE=1.2 TOP=0.88 HALF=8 OUT=<ts>
import { writeFileSync } from 'node:fs';
import { benchSea } from '../../../../scripts/pool-bench-sea';
const E = process.env, [floorOf, lineOf, topOf, half] = [E.FLOOR ?? 2, E.LINE ?? 1.2, E.TOP ?? 0.88, E.HALF ?? 8].map(Number), start = half + 11, sizes = (E.SIZES ?? '1.5,1.8,2.1').split(',').map(Number);
const r = (v: number) => Number(v.toFixed(9)), rows = (list: (number | string)[][], per: number) => { const out: string[] = []; for (let i = 0; i < list.length; i += per) out.push('      ' + list.slice(i, i + per).map((row) => `[${row.join(', ')}]`).join(', ') + ','); return out.join('\n'); };
let text = `// Rows of the trial pool on the bench (scripts/pool-bench-sea.ts on claude/pool-wave), written by docs/research/pool-wave-2027-01-01/tools/bench-rows.ts: the machine ${floorOf} H deep,\n// the white from ${lineOf} H, the top at ${topOf} H, half of the straight tip ${half} m.\n// line [x, z], depth [x, z, metres], held [x, z, 0 or 1], water [z, seconds from edge crest, eta (m), q (m²/s)].\nexport const bench = [\n`;
for (const H of sizes) {
  const plan = { H, T: 10, floor: [r(floorOf * H), [40, r(topOf * H)]] as [number, [number, number]], lineDepth: r(lineOf * H), angle: 60, half, reach: 90, lagoon: r(lineOf * H), ends: r(lineOf * H), onset: 0.35 };
  const sea = benchSea(plan), { solver, machine } = sea, at = (x: number, by: number) => r(sea.lineZ(x) + by);
  const line = [0, half, half + 1, start, 35, 90].map((x) => [x, r(sea.lineZ(x))]);
  const places: [number, number][] = [[0, machine.edge], ...[-25, 0, 2, 19.2, 25, 35, 45].map((by): [number, number] => [start, at(start, by)]), [start, -60], [90, at(90, 22)], [96, -60], [102, -60], [108, -60], [113, 5]];
  const depth = places.map(([x, z]) => [x, z, r(sea.depthAt(x, z))]);
  const held = ([[-60, at(60, -1.01)], [-60, at(60, 1.01)], [-start, at(start, -1.01)], [-start, at(start, 1.01)], [0, at(0, -1.01)], [0, at(0, 1.01)], [91, -60], [91, -28], [102, -28], [102, -12]] as [number, number][])
    .map(([x, z]) => [x, z, (Math.abs(x) > 90 ? sea.depthAt(x, z) > plan.ends : z < sea.lineZ(x)) ? 1 : 0]);
  const zone = (solver as unknown as { relaxationZones: { target(x: number, z: number, t: number, o: { eta: number; qx: number; qz: number }): void }[] }).relaxationZones[0];
  const water = [[0, -5], [0, 0], [10, -2], [10, 0], [25, -5], [50, 2]].map(([back, since]) => { const o = { eta: 0, qx: 0, qz: 0 }; zone.target(0, machine.edge - back, 84 + since, o); return [machine.edge - back, since, r(o.eta), r(o.qz)]; });
  text += `  {\n    height: ${H}, floor: ${r(floorOf * H)}, edge: ${machine.edge}, speed: ${Number(machine.speed.toFixed(10))},\n    line: [\n${rows(line, 2)}\n    ],\n    depth: [\n${rows(depth, 2)}\n    ],\n    held: [\n${rows(held, 2)}\n    ],\n    water: [\n${rows(water, 2)}\n    ],\n  },\n`;
  console.log(H, 'edge', machine.edge, 'speed', machine.speed.toFixed(4), 'columns', solver.nx, 'rest', machine.rest?.toFixed(4));
}
writeFileSync(E.OUT!, text + '];\n');
