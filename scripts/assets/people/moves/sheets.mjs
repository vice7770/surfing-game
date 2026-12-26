// The jobs for `draw.mjs`: one sheet a movement, both people, Regular and Goofy, from the side, from behind and by the game's own camera.
//   node scripts/assets/people/moves/sheets.mjs <jobs.json> [who=surfer5,surfer2] [only=name,name] [views=side,behind,game:front] [times=..]
import { writeFileSync } from 'node:fs';

const [out, ...rest] = process.argv.slice(2);
const args = Object.fromEntries(rest.map((each) => each.split('=')));
const who = (args.who ?? 'surfer5,surfer2').split(',');
const one = (script, folder = 'people-moves', wave = 'big1-3') => (stance) => `/dist/${folder}/${wave}-${script}-${stance}.json`;
const around = (at, ...steps) => steps.map((step) => Number((at + step).toFixed(2)));
/** name, title, which ride, its moments (s after the stand; lying surfers, after they were put there), what else. */
const MOVES = [
  ['01-lying', 'Lying on the board, then white water from behind', one('lie-rest'), [1, 5, 9.5, 10.2, 10.8, 11.6, 13]],
  ['02-paddling', 'Paddling, then the sprint', one('rest'), [-5, -4.7, -4.4, -4.1, -2.6, -2.3, -2]],
  ['03-getting-up', 'Getting up', one('rest'), [-1.1, -0.8, -0.5, -0.25, 0.05, 0.4, 0.9]],
  ['04-rest', 'Standing at rest', one('rest'), [1.4, 2.2, 3, 4, 5, 6, 6.8]],
  ['05-crouch', 'Crouch (L2 from 1.5 to 6 s)', one('crouch'), [1.4, 1.65, 1.9, 2.4, 3.5, 5, 6.4]],
  ['06-compress', 'Compress (R2 from 0.2 s)', one('compress'), [0.3, 0.7, 1.2, 2, 3.5, 5, 6.5]],
  ['07-low-turn-left', 'The low turn, stick left', one('low-turn-left'), [1, 1.2, 1.4, 1.6, 1.9, 2.15, 2.35]],
  ['08-low-turn-right', 'The low turn, stick right', one('low-turn-right'), [1, 1.2, 1.4, 1.6, 1.9, 2.15, 2.35]],
  ['09-top-turn-left', 'Up the face to the left, over at the top', one('top-turn-35-left', 'people-moves2'), [1.6, 2, 2.3, 2.6, 2.9, 3.2, 3.5]],
  ['10-top-turn-right', 'Up the face to the right, over at the top', one('top-turn-35-right', 'people-moves2'), [1.6, 2, 2.3, 2.6, 2.9, 3.2, 3.5]],
  ['11-cutback-left', 'Cutback, first right, then left', one('cutback-left'), [1.2, 1.7, 2, 2.3, 2.6, 2.9, 3.15]],
  ['12-cutback-right', 'Cutback, first left, then right', one('cutback-right'), [1.2, 1.7, 2.1, 2.6, 3.1, 3.7, 4.3]],
  ['13-snap-left', 'Snap, stick left', one('snap-left'), [1.4, 1.6, 1.8, 2, 2.3, 2.6, 2.9]],
  ['14-snap-right', 'Snap, stick right', one('snap-right'), [1.4, 1.6, 1.8, 2, 2.3, 2.6, 3.1]],
  ['15-pump', 'Pump (L2 held, R2 pulsed)', one('pump'), [1.4, 1.7, 1.9, 2.1, 2.3, 2.5, 2.7]],
  ['16-front-pump', 'The front pump', one('front-pump'), [1.5, 1.65, 1.8, 2, 2.2, 2.45, 2.6]],
  ['17-near-fall', 'Losing the balance: tall, the stick across', one('near-fall'), [1.3, 1.7, 2.1, 2.5, 3, 3.5, 4.2]],
  ['18-fall-white-water', 'A fall in white water', one('rest'), around(7.95, -0.4, 0, 0.15, 0.3, 0.5, 0.8, 1.2), { water: 0.45 }],
  ['20-swimming', 'Swimming, and the board pulled in', one('low-turn-left'), [2.6, 2.9, 3.2, 3.5, 3.8, 4.1, 4.6], { water: 0.45 }],
  ['21-climbing-on', 'Climbing on', one('low-turn-right'), [6.2, 6.6, 7, 7.3, 7.6, 7.9, 8.3], { water: 0.45 }],
  ['22-duck-dive', 'The duck dive', one('lie-duck'), [3.8, 4.2, 4.5, 5, 5.6, 6.3, 6.9], { water: 0.45 }],
  ['23-walk', 'The walk on the beach', () => 'walk', [0.5, 1.6, 1.8, 2, 2.2, 2.4, 4.2]],
  ['24-run', 'The run on the beach', () => 'walk', [5.4, 5.6, 5.75, 5.9, 6.05, 6.2, 9]],
];
const jobs = MOVES.filter(([name]) => !args.only || args.only.split(',').some((each) => name.includes(each))).map(([name, title, ride, times, more]) => ({
  out: `${name}.png`, title,
  strips: who.flatMap((person) => (ride('') === 'walk' ? ['regular'] : ['regular', 'goofy']).map((stance) => ({
    title: `${person}, ${ride('') === 'walk' ? 'on the sand' : stance}`, ride: ride(stance), who: person,
    times: args.times ? args.times.split(',').map(Number) : times, views: (args.views ?? 'side,behind,game:front').split(',').filter((view) => ride('') !== 'walk' || !view.startsWith('game')),
    tile: [args.width ? Number(args.width) : 300, args.height ? Number(args.height) : 330], ...more,
  }))),
}));
writeFileSync(out, JSON.stringify(jobs));
console.log(jobs.length, 'sheets');
