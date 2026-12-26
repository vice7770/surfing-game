/**
 * Where a ride begins, with all its digits: the board's place on a kept piece of the running sea, as the page's player puts the ride's own surfer there at the ride's moment, before the first step (the page puts another one on the wave a step earlier, at the first row of the ride on the recording: README, "The start with all its digits"). For the `start` of a stored ride: a third of a millimetre is enough to lose a landing that nothing answers for.
 *   env ADDRESS=<file> SEA=<kept sea> KEEPWAVE SWELL SEED RIDE=<jsonl>[:line] node dist/wall-turn/place.mjs
 */
import { readFileSync } from 'node:fs';
import { exactSea } from './exactSea';
import type { Any } from './wholeRide';

const wave = exactSea()!, E = process.env, [file, which] = E.RIDE!.split(':'), lines = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), { spec, at } = lines[Number(which ?? lines.length - 1)];
wave.seek(at?.moment ?? spec.moment); const whiteEnd = wave.front, x = whiteEnd + wave.way * spec.along, crest = wave.crestAt(x);
console.log(JSON.stringify({ moment: at?.moment ?? spec.moment, x, z: crest + spec.ahead, whiteEnd, crest }));
