// Walk-map round 1: the main angles over one stride, the videos against the game, as one SVG sheet.
// Usage: node charts.mjs <walk-map-curves.json> <game-walk.json> <out.svg>
// The game file is written by src/scene/BeachWalkFull.test.ts with WALK_MAP_DUMP=<path> (surfer1 at the videos' pace).
import { readFileSync, writeFileSync } from 'node:fs';

const [curvesFile, gameFile, outFile] = process.argv.slice(2);
const curves = JSON.parse(readFileSync(curvesFile, 'utf8'));
const game = JSON.parse(readFileSync(gameFile, 'utf8'));
const DEG = 180 / Math.PI;

// Each panel: the video's frames (dots), its fitted cycle (line) and the game's measured angle (line), in degrees.
// The game file's left leg is the right one half a cycle on; the charts show the right leg, which the video saw.
const fitCurve = (clip, name, shiftMean = 0) => curves.fits[clip][name].curve.map((v) => v + shiftMean);
const panels = [
  { title: 'Right thigh, forward of straight down', clip: 'ross', video: 'thighPitchR2D', game: 'thighPitchR' },
  { title: 'Right knee bend', clip: 'ross', video: 'kneeR2D', game: 'kneeR' },
  { title: 'Left thigh (the right, half a cycle on)', clip: 'ross', video: 'thighPitchR2D', game: 'thighPitchL', shift: 0.5 },
  { title: 'Left knee bend (the right, half a cycle on)', clip: 'ross', video: 'kneeR2D', game: 'kneeL', shift: 0.5 },
  { title: 'Trunk lean forward', clip: 'ross', video: 'trunkPitch2D', game: 'trunkPitch' },
  { title: 'Free (left) upper arm, forward of straight down', clip: 'ross', video: 'upperArmPitchL2D', game: 'upperArmPitch' },
  { title: 'Pelvis drop, left side up', clip: 'odintsov', video: 'pelvisRoll2D', game: 'pelvisRoll', zeroMean: true },
  { title: 'Trunk side lean, to the left', clip: 'odintsov', video: 'trunkRoll2D', game: 'trunkRoll' },
  { title: 'Pelvis turn, left hip ahead', clip: 'ross', video: 'pelvisYaw2D', game: 'pelvisYaw', zeroMean: true },
  { title: 'Chest turn against the walking line, left shoulder ahead', clip: 'ross', video: 'chestYaw2D', game: 'chestYaw' },
  { title: 'Video ankle vs planted foot, along the line (cm)', gap: true },
];
// The moments the evidence checks (the even gait's events and mid-swings) and the leg-angle misses beyond 8 deg.
const E = { rightOff: curves.events.rightOff, rightDown: curves.events.rightDown };
const MOMENTS = { 'L down': E.rightDown + 0.5, 'R off': E.rightOff, 'R mid-swing': (E.rightOff + E.rightDown) / 2, 'R down': E.rightDown,
  'L off': E.rightOff + 0.5, 'L mid-swing': (E.rightOff + E.rightDown) / 2 + 0.5 };
const nearest = (phase) => game.reduce((best, r) => Math.abs(r.phase - phase) < Math.abs(best.phase - phase) ? r : best);
const fitAt = (clip, name, phase) => {
  const c = curves.fits[clip][name].curve;
  const x = (((phase % 1) + 1) % 1) * (c.length - 1), i = Math.floor(x), t = x - i;
  return c[i] + (c[Math.min(c.length - 1, i + 1)] - c[i]) * t;
};

const W = 460, H = 250, PAD = { l: 46, r: 14, t: 34, b: 34 }, COLS = 2;
const rows = Math.ceil(panels.length / COLS);
const width = COLS * W, height = rows * H + 84;
const parts = [];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="Helvetica, Arial, sans-serif">`);
parts.push(`<rect width="${width}" height="${height}" fill="#ffffff"/>`);
parts.push(`<text x="16" y="26" font-size="17" font-weight="bold" fill="#1d2433">Walk-map round 1: one stride, the videos against the game (surfer1 at the videos' pace)</text>`);
parts.push(`<text x="16" y="46" font-size="12.5" fill="#4a5363">Phase 0 = left heel strike. Grey dots: every video frame (Ross 3/4 rear for forward-back and turning, Odintsov rear for sideways). Blue: the fitted cycle the game plays.</text>`);
parts.push(`<text x="16" y="62" font-size="12.5" fill="#4a5363">Orange: the game, measured back from the skeleton. Red rings: a checked moment where the game is more than 8 deg from the video (moment: game minus video).</text>`);
const events = curves.events;
const evenEvents = { 'R off': events.rightOff, 'R down': events.rightDown, 'L off': events.rightOff + 0.5, 'L down': events.rightDown + 0.5 };

panels.forEach((panel, index) => {
  const ox = (index % COLS) * W, oy = 74 + Math.floor(index / COLS) * H;
  if (panel.gap) return gapPanel(panel, ox, oy);
  const shift = panel.shift ?? 0;
  const frames = curves.frames[panel.clip].filter((f) => Number.isFinite(f[panel.video]));
  const mean = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
  const videoMean = mean(frames.map((f) => f[panel.video]));
  const centre = panel.zeroMean ? videoMean : 0;
  const wrap = (p) => ((p % 1) + 1) % 1;
  const dots = frames.map((f) => [wrap(f.phase - shift), f[panel.video] - centre]);
  const fit = Array.from({ length: 101 }, (_, i) => [i / 100, fitAt(panel.clip, panel.video, i / 100 + shift) - centre]);
  const sorted = [...game].sort((a, b) => a.phase - b.phase);
  const gameLine = sorted.map((r) => [r.phase, r[panel.game]]);
  const values = [...dots, ...fit, ...gameLine].map((p) => p[1]);
  let lo = Math.min(...values), hi = Math.max(...values);
  const span = Math.max(6, hi - lo);
  lo -= span * 0.08; hi += span * 0.08;
  const x = (p) => ox + PAD.l + p * (W - PAD.l - PAD.r);
  const y = (v) => oy + PAD.t + (1 - (v - lo) / (hi - lo)) * (H - PAD.t - PAD.b);
  parts.push(`<text x="${ox + PAD.l}" y="${oy + 20}" font-size="13" font-weight="bold" fill="#1d2433">${esc(panel.title)} (deg${panel.zeroMean ? ', about its mean' : ''})</text>`);
  parts.push(`<rect x="${x(0)}" y="${y(hi)}" width="${x(1) - x(0)}" height="${y(lo) - y(hi)}" fill="none" stroke="#c9ced6"/>`);
  const step = span > 60 ? 20 : span > 25 ? 10 : span > 10 ? 5 : 2;
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) {
    parts.push(`<line x1="${x(0)}" x2="${x(1)}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 0 ? '#9aa1ad' : '#eceef1'}"/>`);
    parts.push(`<text x="${x(0) - 6}" y="${y(v) + 4}" font-size="11" text-anchor="end" fill="#4a5363">${v}</text>`);
  }
  for (const [name, phase] of Object.entries(evenEvents)) {
    const p = phase % 1;
    parts.push(`<line x1="${x(p)}" x2="${x(p)}" y1="${y(hi)}" y2="${y(lo)}" stroke="#d7dbe1" stroke-dasharray="3 3"/>`);
    parts.push(`<text x="${x(p)}" y="${y(lo) + 13}" font-size="10" text-anchor="middle" fill="#6b7383">${name}</text>`);
  }
  for (const t of [0, 0.25, 0.5, 0.75, 1]) parts.push(`<text x="${x(t)}" y="${y(lo) + 26}" font-size="10" text-anchor="middle" fill="#9aa1ad">${t}</text>`);
  for (const [p, v] of dots) parts.push(`<circle cx="${x(p).toFixed(1)}" cy="${y(v).toFixed(1)}" r="1.7" fill="#9aa1ad" fill-opacity="0.75"/>`);
  const path = (pts) => pts.map(([p, v], i) => `${i ? 'L' : 'M'}${x(p).toFixed(1)},${y(v).toFixed(1)}`).join('');
  parts.push(`<path d="${path(fit)}" fill="none" stroke="#2f6fd0" stroke-width="2.2"/>`);
  // The game line breaks where the phase wraps.
  let run = [];
  for (const pt of gameLine) {
    if (run.length && pt[0] - run[run.length - 1][0] > 0.05) { parts.push(`<path d="${path(run)}" fill="none" stroke="#e07a1f" stroke-width="2.2"/>`); run = []; }
    run.push(pt);
  }
  if (run.length) parts.push(`<path d="${path(run)}" fill="none" stroke="#e07a1f" stroke-width="2.2"/>`);
  // Misses: the game more than 8 deg from the video at a checked moment.
  for (const [name, phase] of Object.entries(MOMENTS)) {
    const row = nearest(phase % 1);
    const want = fitAt(panel.clip, panel.video, (phase % 1) + shift) - centre;
    const got = row[panel.game];
    if (Math.abs(got - want) <= 8) continue;
    parts.push(`<circle cx="${x(row.phase)}" cy="${y(got)}" r="6" fill="none" stroke="#c62828" stroke-width="2"/>`);
    const right = row.phase > 0.8;
    parts.push(`<text x="${x(row.phase) + (right ? -8 : 8)}" y="${y(got) - 8}" font-size="10.5" text-anchor="${right ? 'end' : 'start'}" fill="#c62828">${name}: ${(got - want).toFixed(1)}</text>`);
  }
});

function gapPanel(panel, ox, oy) {
  const sorted = [...game].sort((a, b) => a.phase - b.phase);
  const series = { left: sorted.map((r) => [r.phase, r.gap.left.forward * 100]), right: sorted.map((r) => [r.phase, r.gap.right.forward * 100]) };
  const values = [...series.left, ...series.right].map((p) => p[1]);
  const lo = Math.min(-2, ...values) - 1, hi = Math.max(...values) + 1;
  const x = (p) => ox + PAD.l + p * (W - PAD.l - PAD.r);
  const y = (v) => oy + PAD.t + (1 - (v - lo) / (hi - lo)) * (H - PAD.t - PAD.b);
  parts.push(`<text x="${ox + PAD.l}" y="${oy + 20}" font-size="13" font-weight="bold" fill="#1d2433">${esc(panel.title)}: + = the video's ankle ahead of the foot</text>`);
  parts.push(`<rect x="${x(0)}" y="${y(hi)}" width="${x(1) - x(0)}" height="${y(lo) - y(hi)}" fill="none" stroke="#c9ced6"/>`);
  for (let v = Math.ceil(lo / 2) * 2; v <= hi; v += 2) {
    parts.push(`<line x1="${x(0)}" x2="${x(1)}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 0 ? '#9aa1ad' : '#eceef1'}"/>`);
    parts.push(`<text x="${x(0) - 6}" y="${y(v) + 4}" font-size="11" text-anchor="end" fill="#4a5363">${v}</text>`);
  }
  for (const [name, phase] of Object.entries(MOMENTS)) {
    const p = phase % 1;
    parts.push(`<line x1="${x(p)}" x2="${x(p)}" y1="${y(hi)}" y2="${y(lo)}" stroke="#d7dbe1" stroke-dasharray="3 3"/>`);
    parts.push(`<text x="${x(p)}" y="${y(lo) + 13}" font-size="9.5" text-anchor="middle" fill="#6b7383">${name}</text>`);
  }
  const colours = { left: '#7b4fc0', right: '#1f9e89' };
  for (const side of ['left', 'right']) {
    let run = [];
    const flush = () => { if (run.length) parts.push(`<path d="${run.map(([p, v], i) => `${i ? 'L' : 'M'}${x(p).toFixed(1)},${y(v).toFixed(1)}`).join('')}" fill="none" stroke="${colours[side]}" stroke-width="2"/>`); run = []; };
    for (const pt of series[side]) { if (run.length && pt[0] - run[run.length - 1][0] > 0.05) flush(); run.push(pt); }
    flush();
    parts.push(`<text x="${x(side === 'left' ? 0.02 : 0.2)}" y="${y(hi) + 14}" font-size="11" fill="${colours[side]}">${side} ankle</text>`);
  }
}
parts.push('</svg>');
writeFileSync(outFile, parts.join('\n'));
console.log(`wrote ${outFile}`);
void DEG;
