/**
 * A fitted clip (`pose-fit.ts`) as a table for the game: `poses/<movement>-clip<n>.json`.
 *   env IN=<fit.json> [HONEST=<honest.json of pose-test>] OUT=<folder> node dist/scripts/pose-write.mjs
 */
import '../../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { NAMES } from './pose-body';
import { CLIPS } from './pose-clips';
import { MEASURES, frameOf, isPlace, measures, spread } from './pose-measures';

const fit = JSON.parse(readFileSync(process.env.IN!, 'utf8'));
const clip = CLIPS[fit.clip];
const honest = process.env.HONEST ? JSON.parse(readFileSync(process.env.HONEST, 'utf8')) : {};
const states = fit.xs.map((x: number[]) => new Float64Array(x)) as Float64Array[];
const frames = states.map(frameOf), rows = frames.map(measures);
const off = states.map((x, t) => { const s = spread(x, fit.cover[t]); return MEASURES.map((m) => s[m] * Math.max(1, honest[m]?.[2] ?? 1.5)); });
/** What each part is judged by: its measures (degrees), and the marks that must be seen. */
const PARTS: Record<string, [string[], RegExp]> = {
  board: [['board roll to toes', 'board nose up', 'board heading'], /^board|^rail/], trunk: [['trunk to nose', 'trunk to toes'], /^neck|^shoulder|^hip/],
  'pelvis and chest turn': [['pelvis from nose', 'chest from nose'], /^hip|^shoulder/], head: [['head from nose', 'head up'], /^chin|^nose|^crown/],
  'front leg': [['front knee', 'front hip'], /^(knee|ankle)F/], 'rear leg': [['rear knee', 'rear hip'], /^(knee|ankle)R/],
  'front arm': [['front elbow', 'front arm from trunk'], /^(elbow|wrist)F/], 'rear arm': [['rear elbow', 'rear arm from trunk'], /^(elbow|wrist)R/],
};
const sure = rows.map((_, t) => Object.values(PARTS).map(([ms, marks]) => {
  const e = Math.max(...ms.map((m) => off[t][MEASURES.indexOf(m)]));
  const seen = Object.entries(fit.pics[t].p).filter(([k, v]) => v && marks.test(k)).length;
  return seen === 0 ? 0 : e <= 9 && seen > 1 ? 2 : e <= 18 ? 1 : 0;
}));
const r = (x: number, d: number) => Number(x.toFixed(d));
const row = (v: number[]) => v.map((x, i) => r(x, isPlace(MEASURES[i]) ? 3 : 1));
const out = {
  about: 'A real surfer\'s movement as poses of the game\'s own surfer. Read with POSES.md.', movement: clip.movement, clip: Number.parseInt(fit.clip, 10), window: clip.file.replace(/^clip|\.json$/g, ''),
  stance: `regular${fit.mirrored ? ' (the clip\'s surfer is goofy: mirrored)' : ''}`,
  units: { t: clip.clock ? clip.clock : clip.every ? 's from the first picture, one picture taken as 1/30 s (inferred: the video is slowed and stopped); `video` is the video\'s own time' : clip.ride ? 's of the ride: new pictures counted at 25 a second (the video is slowed in places), `video` is the video\'s own time' : 's of the clip', measures: 'degrees; places in body heights from the middle of the feet. "from nose": 0 faces the nose, 90 the toes\' rail. Joints: 180 is straight.', off: 'one usual error, same units', sure: '2 seen and good to 9 degrees, 1 good to 18 degrees, 0 a guess from the pictures before and after', turns: 'each bone against its parent, x y z w', hips: 'm, the hips bone from the board\'s centre of mass, in the board\'s levelled heading frame', board: 'x y z w in that frame' },
  lens: { boardHeading: '0: the nose points at the lens, -90: to the picture\'s left', mirroredPicture: fit.mirrored },
  measures: MEASURES, parts: Object.keys(PARTS), bones: NAMES.map((n) => n.replace('mixamorig', '')),
  alsoPossible: fit.others,
  pictures: rows.map((m, t) => ({ t: r(fit.pics[t].t, 3), ...(fit.video ? { video: fit.video[t] } : {}), measures: row(MEASURES.map((k) => m[k])), off: row(off[t]), sure: sure[t], turns: frames[t].local.map((q) => q.map((v) => r(v, 4))), hips: frames[t].hips.map((v) => r(v, 4)), board: frames[t].quaternion.map((v) => r(v, 5)) })),
};
const name = `${clip.movement}-clip${out.clip}.json`;
writeFileSync(`${process.env.OUT}/${name}`, JSON.stringify(out).replaceAll('{"t":', '\n{"t":'));
const share = (k: number) => rows.map((_, t) => off[t][k]).sort((a, b) => a - b)[Math.floor(rows.length / 2)];
console.log(name, 'usual error, middle of the pictures:', MEASURES.map((m, k) => `${m} ${isPlace(m) ? `${(share(k) * 100).toFixed(1)}%` : share(k).toFixed(0)}`).join(', '));
console.log('sure (2, 1, 0 pictures):', Object.keys(PARTS).map((p, i) => `${p} ${[2, 1, 0].map((s) => sure.filter((x) => x[i] === s).length).join('/')}`).join(', '));
