// When each part of the drawn surfer starts, how long it lasts and how far it goes, movement by movement, to hold beside TIMING.md; the
// fastest each part ever moves; and whether a hand is ever inside the board, a leg or the trunk. From drawn rides (`draw-rides.ts`).
//   IN=<drawn.json,drawn.json,...> [WAVES=9,11] node docs/research/new-rider/human-movement/tools/move-times.mjs
// A part "starts" when it has gone a tenth of its way (at least 2 deg or 2 cm) and "ends" with a tenth left: what an eye sees in a picture.
import { readFileSync } from 'node:fs';
const DEG = 180 / Math.PI;
const sub = (a, b) => a.map((x, i) => x - b[i]);
const add = (a, b, s = 1) => a.map((x, i) => x + s * b[i]);
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const len = (a) => Math.hypot(...a);
const unit = (a) => { const l = len(a) || 1; return a.map((x) => x / l); };
const rot = ([x, y, z, w], [a, b, c]) => { const t = [2 * (y * c - z * b), 2 * (z * a - x * c), 2 * (x * b - y * a)]; return [a + w * t[0] + y * t[2] - z * t[1], b + w * t[1] + z * t[0] - x * t[2], c + w * t[2] + x * t[1] - y * t[0]]; };
/** How far a direction is turned over from up (or down), toward the nose and toward the toes, degrees. */
const swing = (d, sign) => { const level = Math.hypot(d[0], d[2]); const a = Math.atan2(level, sign * d[1]) * DEG; return level < 1e-9 ? [0, 0] : [(a * d[0]) / level, (a * d[2]) / level]; };
const near = (p, a, b) => { const ab = sub(b, a); const s = Math.max(0, Math.min(1, dot(sub(p, a), ab) / dot(ab, ab))); return len(sub(p, add(a, ab, s))); };

/** Every frame's parts, from the drawn joints: Regular, the left the front. */
export function read(drawn, ride) {
  const at = Object.fromEntries(drawn.names.map((n, i) => [n.replace(/^.*?(Hips|Spine|Neck|Head|Left|Right)/, '$1'), i]));
  return ride.frames.map((f) => {
    const nose3 = rot(f.quaternion, [0, 0, 1]);
    const h = Math.hypot(nose3[0], nose3[2]);
    const nose = [nose3[0] / h, 0, nose3[2] / h];
    const toes = [-nose[2], 0, nose[0]];
    // In the levelled heading frame: toward the nose, up, toward the toes.
    const level = (v) => { const w = rot(f.quaternion, v); return [dot(w, nose), w[1], dot(w, toes)]; };
    const p = (n) => f.place[at[n]];
    const hips = add(p('LeftUpLeg'), p('RightUpLeg')).map((x) => x / 2);
    const reach = (s) => add(p(`${s}Hand`), unit(sub(p(`${s}Hand`), p(`${s}ForeArm`))), 0.07);
    return {
      t: f.t, phase: f.phase, input: f.input, at: p, reach,
      trunk: swing(level(sub(p('Neck'), hips)), 1), head: [f.drawn.headYaw], chest: [f.drawn.chestYaw], pelvis: [f.drawn.pelvisYaw],
      hips: [level(hips)[1] * 100], frontHand: level(p('LeftHand')).map((x) => x * 100), rearHand: level(p('RightHand')).map((x) => x * 100),
      frontArm: swing(level(sub(p('LeftHand'), p('LeftArm'))), -1), rearArm: swing(level(sub(p('RightHand'), p('RightArm'))), -1),
      rearKnee: [f.drawn.kneeRear], board: [f.board.roll],
    };
  });
}

const PARTS = [['hips', 'cm'], ['head', 'deg'], ['trunk', 'deg'], ['chest', 'deg'], ['pelvis', 'deg'], ['frontArm', 'deg'], ['rearArm', 'deg'], ['rearKnee', 'deg'], ['board', 'deg']];
/** One part from the button to `to`: start, end (s after the button), from where to where. */
export function moved(frames, part, from, to) {
  const window = frames.filter((f) => f.t >= from - 1e-3 && f.t <= to);
  if (window.length < 10) return undefined;
  const first = window[0][part];
  const last = window.at(-1)[part];
  const way = len(sub(last, first));
  if (way < 4) return { way };
  const line = unit(sub(last, first));
  const along = (f) => dot(sub(f[part], first), line);
  const start = window.find((f) => len(sub(f[part], first)) >= Math.max(2, 0.1 * way));
  let end = window.length - 1;
  while (end > 0 && len(sub(window[end - 1][part], last)) <= Math.max(2, 0.1 * way)) end -= 1;
  return { start: start.t - from, end: window[end].t - from, way, first, last, most: Math.max(...window.map(along)) };
}

const EVENTS = [
  ['down, R2', ['compress', 'compress-on'], 1.5, 2.45], ['down, L2', ['crouch', 'crouch-on'], 1.5, 2.4],
  ['up from R2', ['compress'], 5, 6], ['up from L2', ['crouch'], 5, 6],
  ['turn, toes', ['turn-right-on', 'turn-right'], 1.5, 2.45], ['turn, heels', ['turn-left-on', 'turn-left'], 1.5, 2.45],
  ['out, toes', ['turn-right'], 2.5, 3.9], ['out, heels', ['turn-left'], 2.5, 3.9],
];
const say = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : '-');
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
if (process.argv[1]?.endsWith('move-times.mjs')) {
  const waves = process.env.WAVES?.split(',').map(Number);
  for (const file of process.env.IN.split(',')) {
    const drawn = JSON.parse(readFileSync(file, 'utf8'));
    const rides = drawn.rides.filter((r) => !waves || waves.includes(r.wave)).map((r) => ({ script: r.script, wave: r.wave, frames: read(drawn, r) }));
    console.log(`\n## ${file.split('/').at(-1)} (${rides.length} rides)`);
    for (const [name, scripts, from, to] of EVENTS) {
      const own = rides.filter((r) => scripts.includes(r.script) && r.frames.at(-1).t > to);
      if (!own.length) continue;
      console.log(`\n${name} (${own.length} rides): start and end, s after the button; how far; toward nose, toes at the end`);
      for (const [part, unitName] of PARTS) {
        const all = own.map((r) => moved(r.frames, part, from, to)).filter((m) => m?.start !== undefined);
        if (!all.length) continue;
        console.log(`  ${part.padEnd(9)} ${say(mean(all.map((m) => m.start)))} to ${say(mean(all.map((m) => m.end)))}  ${say(mean(all.map((m) => m.way)), 0).padStart(4)} ${unitName}  ${all[0].last.map((_, i) => say(mean(all.map((m) => m.last[i])), 0)).join('/')}`);
      }
    }
    // The fastest, over every standing moment from 0.6 s after the stand.
    const fastest = {};
    const inside = {};
    for (const r of rides) {
      for (let i = 1; i < r.frames.length; i += 1) {
        const [a, b] = [r.frames[i - 1], r.frames[i]];
        if (b.phase !== 'standing' || b.t < 0.6) continue;
        for (const part of ['trunk', 'head', 'chest', 'frontArm', 'rearArm', 'frontHand', 'rearHand']) {
          const v = len(sub(b[part], a[part]).map((x) => (part === 'head' || part === 'chest' ? ((x + 540) % 360) - 180 : x))) / (b.t - a.t);
          if (!(v <= (fastest[part]?.v ?? -1))) fastest[part] = { v, where: `${r.script} ${r.wave} at ${b.t.toFixed(2)}` };
        }
        for (const s of ['Left', 'Right']) {
          const hand = b.reach(s);
          const other = s === 'Left' ? 'Right' : 'Left';
          const trunk = near(hand, add(b.at('LeftUpLeg'), b.at('RightUpLeg')).map((x) => x / 2), b.at('Spine2'));
          const checks = {
            trunk: 0.115 - trunk,
            thighs: 0.075 - Math.min(near(hand, b.at(`${s}UpLeg`), b.at(`${s}Leg`)), near(hand, b.at(`${other}UpLeg`), b.at(`${other}Leg`))),
            shins: 0.05 - Math.min(near(hand, b.at(`${s}Leg`), b.at(`${s}Foot`)), near(hand, b.at(`${other}Leg`), b.at(`${other}Foot`))),
            feet: 0.045 - Math.min(near(hand, b.at(`${s}Foot`), b.at(`${s}ToeBase`)), near(hand, b.at(`${other}Foot`), b.at(`${other}ToeBase`))),
            board: Math.abs(hand[0]) < 0.2 && Math.abs(hand[2]) < 0.75 ? 0.06 - hand[1] + Math.min(0, 0) : -1,
          };
          for (const [what, deep] of Object.entries(checks)) {
            const key = `${s === 'Left' ? 'front' : 'rear'} hand in ${what}`;
            const was = (inside[key] ??= { frames: 0, deep: 0, where: '' });
            if (deep > 0) { was.frames += 1; if (deep > was.deep) Object.assign(was, { deep, where: `${r.script} ${r.wave} at ${b.t.toFixed(2)}` }); }
          }
        }
      }
    }
    console.log('\nfastest, a second (standing):');
    for (const [part, { v, where }] of Object.entries(fastest)) console.log(`  ${part.padEnd(9)} ${v.toFixed(0)} ${/Hand/.test(part) ? 'cm' : 'deg'}  ${where}`);
    console.log('\na hand inside something (frames, deepest cm):');
    for (const [key, { frames, deep, where }] of Object.entries(inside)) if (frames) console.log(`  ${key.padEnd(20)} ${frames} ${(100 * deep).toFixed(1)}  ${where}`);
  }
}
