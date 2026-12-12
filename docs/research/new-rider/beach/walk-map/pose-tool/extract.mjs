// Walk-map round 1: turn the two clips' pose landmarks into one gait cycle of body angles.
//
//   node extract.mjs <pose-ross.json> <pose-odintsov.json> <out-curves.json> <out-game.json>
//
// Inputs are pose.html's VIDEO-mode runs (MediaPipe Pose Landmarker heavy). The two outputs are the research table
// (every frame's angles, the phase each frame was given, the fits) and the game's coefficients.
//
// Frames and axes. MediaPipe's world landmarks are metres around the hips' midpoint with x to the image's right,
// y down and z away from the lens. They are turned into a body-heading frame H: X to the walker's left, Y up,
// Z along the walking line (the clip's mean pelvis heading, toward the nose). Y is the camera's up: a tilted camera
// leans every frame by the same amount, which shows as a constant offset in the pitch and roll channels.
//
// Which clip gives what (the brief: each clip where its view is strong; see the doc for why):
//  - Ross (3/4 rear-right view, 42 deg off straight away): the forward-back (sagittal) angles - trunk lean, the RIGHT
//    leg's thigh, shin and foot pitch, the free left arm's pitch, the head's pitch - and the turning angles (pelvis
//    and chest yaw). His left leg is not used: the model loses it behind the right leg in every stride (frames
//    61-65, 134-138, 204-209 put the left foot on the dangling leash cuff), so the left leg's sagittal angles are the
//    right leg's half a cycle later (an even gait).
//  - Odintsov (rear view): the sideways (frontal) angles - pelvic drop, trunk side bend, each thigh's and shin's
//    sideways angle, the free arm's sideways angle, the head's tilt - and the pelvis's side sway over the feet.
// Masked frames: Ross 61-65, 134-138, 204-209 (all landmarks: the right knee jumps there too); Odintsov 182 and 455
// (repeated decoded frames). Odintsov 161-163: the two ankles' (and heels' and toes') labels are exchanged for three
// frames as the feet cross; they are swapped back (found by continuity, see swapFeet).
import { readFileSync, writeFileSync } from 'node:fs';

const [rossFile, odinFile, outFile, gameFile] = process.argv.slice(2);
const DEG = 180 / Math.PI;
const HARMONICS = 6;

// ---------- landmarks -> H frame ----------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const mid = (a, b) => scale(add(a, b), 0.5);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b) / len(a) / len(b)))) * DEG;

function loadClip(file, { masks = [], swaps = [], from = -Infinity, to = Infinity, cameraUp = false }) {
  const data = JSON.parse(readFileSync(file, 'utf8'));
  const frames = data.frames.filter((f) => f.world && f.f >= from && f.f <= to && !masks.some(([a, b]) => f.f >= a && f.f <= b));
  // Y-up, right-handed: (x right, -y up, -z toward the lens).
  for (const f of frames) {
    f.P = f.world.map(([x, y, z]) => [x, -y, -z]);
    if (swaps.some(([a, b]) => f.f >= a && f.f <= b)) for (const [l, r] of [[27, 28], [29, 30], [31, 32]]) [f.P[l], f.P[r]] = [f.P[r], f.P[l]];
  }
  // Gravity. The camera's up is not the world's (both cameras look down on the walker), so the vertical is taken
  // from the body: over whole strides the hips' midpoint sits, on average, straight above the ankles' midpoint.
  // Odintsov's sea horizon is level and near mid-frame, so his camera's own up is used (cameraUp).
  let up = [0, 0, 0];
  for (const f of frames) up = add(up, sub(mid(f.P[23], f.P[24]), mid(f.P[27], f.P[28])));
  if (cameraUp) up = [0, 1, 0];
  const Y = scale(up, 1 / len(up));
  const cameraTilt = { forward: Math.atan2(-Y[2], Y[1]) * DEG, side: Math.atan2(Y[0], Y[1]) * DEG }; // up's lean toward the lens, to image right
  // Mean walking heading: perpendicular to the hip line, toward the nose, in the plane square to gravity.
  let F = [0, 0, 0];
  for (const f of frames) {
    const line = sub(f.P[23], f.P[24]);
    let ahead = cross(Y, line);                                     // up x left = forward (right-handed)
    if (dot(ahead, f.P[0]) < 0) ahead = scale(ahead, -1);
    F = add(F, scale(ahead, 1 / len(ahead)));
  }
  F = sub(F, scale(Y, dot(F, Y)));
  const Z = scale(F, 1 / len(F));
  const X = cross(Y, Z); // left = up x forward
  for (const f of frames) f.H = f.P.map((p) => [dot(p, X), dot(p, Y), dot(p, Z)]);
  // The view: the angle between the walking line and the lens's axis (0 = walking straight away).
  const away = Math.atan2(Z[0], -Z[2]) * DEG;
  return { name: data.clip, fps: data.fps, frames, view: Math.round(Math.abs(away)), cameraTilt, alpha: Math.abs(away) / DEG,
    tilt: -cameraTilt.forward / DEG, toRight: Math.sign(Z[0]) };
}

// ---------- channels ----------
// Segment angles in H. pitch: forward from straight down (for a hanging segment) or from straight up (trunk).
// roll: toward the walker's left from straight down/up.
const pitchDown = (d) => Math.atan2(d[2], -d[1]) * DEG;
const rollDown = (d) => Math.atan2(d[0], -d[1]) * DEG;
const pitchUp = (d) => Math.atan2(d[2], d[1]) * DEG;
const rollUp = (d) => Math.atan2(d[0], d[1]) * DEG;
const yaw = (line) => Math.atan2(line[2], line[0]) * DEG;          // a left-pointing line: + = its left end ahead
const rollLine = (line) => Math.atan2(line[1], line[0]) * DEG;     // a left-pointing line: + = its left end higher

function sagittal(H) {
  const hip = mid(H[23], H[24]), sh = mid(H[11], H[12]);
  const legs = (len(sub(H[24], H[26])) + len(sub(H[26], H[28]))); // right thigh + shin
  const ears = mid(H[7], H[8]);
  return {
    trunkPitch: pitchUp(sub(sh, hip)),
    thighPitchR: pitchDown(sub(H[26], H[24])),
    shinPitchR: pitchDown(sub(H[28], H[26])),
    footPitchR: Math.atan2(H[32][1] - H[30][1], Math.hypot(H[32][0] - H[30][0], H[32][2] - H[30][2])) * DEG, // sole, toe up +
    kneeR: 180 - angle(sub(H[24], H[26]), sub(H[28], H[26])),
    ankleR: 90 - angle(sub(H[26], H[28]), sub(H[32], H[30])),   // shin to sole; 0 = right angle, + = toes up (dorsiflexion)
    upperArmPitchL: pitchDown(sub(H[13], H[11])),
    forearmPitchL: pitchDown(sub(H[15], H[13])),
    headPitch: pitchUp(sub(H[0], ears)) - pitchUp(sub(sh, hip)) - 90, // ears -> nose against the trunk, 0 at rest-ish
    pelvisYaw: yaw(sub(H[23], H[24])),
    chestYaw: yaw(sub(H[11], H[12])),
    stepSpread: (H[27][2] - H[28][2]) / legs,
  };
}

// Ross's forward-back angles from the PICTURE, not the model's depth. His walking line is alpha off the lens's axis
// and the camera looks down by tilt, so for two points on the same side of the body (whose across-the-body offsets
// nearly cancel) a picture step (dx right, dy up, px) is s * (dZ sin(alpha)) across and s * (dY cos(tilt) +
// dZ cos(alpha) sin(tilt)) up, with s the picture's scale. Angles need no s. The image landmarks are the ones the
// hand check measured; the model's depth enters only through alpha and tilt (one number each for the clip).
function sagittal2D(I, clip) {
  const { alpha, tilt, toRight } = clip;
  const step = (a, b) => {
    const z = (b[0] - a[0]) * toRight / Math.sin(alpha);
    const y = (-(b[1] - a[1]) - z * Math.cos(alpha) * Math.sin(tilt)) / Math.cos(tilt);
    return [0, y, z];
  };
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const thigh = step(I[24], I[26]), shin = step(I[26], I[28]), foot = step(I[30], I[32]);
  return {
    trunkPitch2D: pitchUp(step(m(I[23], I[24]), m(I[11], I[12]))),
    thighPitchR2D: pitchDown(thigh),
    shinPitchR2D: pitchDown(shin),
    kneeR2D: pitchDown(thigh) - pitchDown(shin),
    footPitchR2D: Math.atan2(foot[1], foot[2]) * DEG,
    ankleR2D: Math.atan2(foot[1], foot[2]) * DEG + pitchDown(shin),  // sole against the shin's square; + = toes up
    upperArmPitchL2D: pitchDown(step(I[11], I[13])),
    forearmPitchL2D: pitchDown(step(I[13], I[15])),
  };
}

// The turning angles from the picture: a left-pointing line of true width w, yawed psi (its left end ahead), spans
// dx = -s w cos(psi + alpha) across the picture. s w comes from the model's own hip (or shoulder) width over its
// trunk length, times the picture's trunk length, so the mean is only as good as the model's body proportions.
function yaw2D(I, H, clip) {
  const { alpha } = clip;
  const trunkPx = Math.hypot((I[11][0] + I[12][0] - I[23][0] - I[24][0]) / 2, (I[11][1] + I[12][1] - I[23][1] - I[24][1]) / 2);
  const trunkM = len(sub(mid(H[11], H[12]), mid(H[23], H[24])));
  const one = (l, r) => {
    const sw = len(sub(H[l], H[r])) * trunkPx / trunkM;
    const c = Math.max(-1, Math.min(1, -(I[l][0] - I[r][0]) * clip.toRight / sw));
    return Math.acos(c) * DEG - alpha * DEG;
  };
  return { pelvisYaw2D: one(23, 24), chestYaw2D: one(11, 12) };
}

// Odintsov's sideways angles from the PICTURE: his rear view (13 deg off) puts the frontal plane in the picture,
// so X (his left) is the picture's left and Y its up. The model's 3D roll disagrees with the picture (shoulder line
// -17 deg in 3D against about -5 deg in the picture at frame 120), so the picture is used.
function frontal2D(I) {
  const H = I.map(([x, y]) => [-x, -y, 0]);
  const f = frontal(H);
  const out = {};
  for (const [k, v] of Object.entries(f)) out[k + '2D'] = v;
  return out;
}

function frontal(H) {
  const hip = mid(H[23], H[24]), sh = mid(H[11], H[12]);
  const legs = (H[23][1] - H[27][1] + H[24][1] - H[28][1]) / 2;   // hip-to-ankle height, the scale for the sway
  return {
    pelvisRoll: rollLine(sub(H[23], H[24])),
    trunkRoll: rollUp(sub(sh, hip)),
    shoulderRoll: rollLine(sub(H[11], H[12])),
    thighRollL: rollDown(sub(H[25], H[23])), thighRollR: rollDown(sub(H[26], H[24])),
    shinRollL: rollDown(sub(H[27], H[25])), shinRollR: rollDown(sub(H[28], H[26])),
    upperArmRollL: rollDown(sub(H[13], H[11])), forearmRollL: rollDown(sub(H[15], H[13])),
    headRoll: rollLine(sub(H[7], H[8])) - rollLine(sub(H[11], H[12])),
    // The pelvis over the feet: hips' midpoint minus the ankles' midpoint, across, in leg lengths.
    pelvisSide: -((H[27][0] + H[28][0]) / 2 - hip[0]) / legs,
    // The feet's spread along the walking line, in leg lengths (the step length at a heel strike).
    stepSpread: (H[27][2] - H[28][2]) / legs,
  };
}

// ---------- phase ----------
// phase 0 = left heel strike. Anchors are [frame, phase]; frames between anchors are linear; outside, extrapolated.
function phaseOf(anchors) {
  return (f) => {
    let i = 0;
    while (i < anchors.length - 2 && f > anchors[i + 1][0]) i += 1;
    const [f0, p0] = anchors[i], [f1, p1] = anchors[i + 1];
    return p0 + (f - f0) * (p1 - p0) / (f1 - f0);
  };
}

// Ross: the right knee's swing peak (a sharp, well-seen feature) at phase 0.30 in each stride. That is where it sits
// in the stride judged by eye on the contact strip: left heel down at frame 140, right toe off 152, right heel down
// 174, left toe off 190, left heel down 211.
const ROSS_EVENTS = { leftDown: [140, 211], rightOff: 152, rightDown: 174, leftOff: 190 };
const ROSS_STRIDE = ROSS_EVENTS.leftDown[1] - ROSS_EVENTS.leftDown[0];
const RIGHT_DOWN = (ROSS_EVENTS.rightDown - ROSS_EVENTS.leftDown[0]) / ROSS_STRIDE;
const KNEE_PEAK_PHASE = (160.89 - 140) / ROSS_STRIDE;
const rossPeaks = [16.48, 89.92, 160.89, 236.58]; // right knee flexion peaks, parabola-refined (see the doc)
const rossPhase = phaseOf(rossPeaks.map((f, k) => [f, KNEE_PEAK_PHASE + k - 2]));
// Odintsov: left heel down 59 and 200, right heel down 134 and 280, from the contact strip. Each half of his stride is
// stretched onto Ross's (right heel down at RIGHT_DOWN): the clips are joined at the foot contacts.
const odinPhase = phaseOf([[59, 0], [134, RIGHT_DOWN], [200, 1], [280, 1 + RIGHT_DOWN]]);

// ---------- Fourier fit ----------
function solve(A, b) { // normal equations, small dense Gauss-Jordan
  const n = A[0].length, M = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (_, j) => A.reduce((s, r) => s + r[i] * r[j], 0)), A.reduce((s, r, k) => s + r[i] * b[k], 0)]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const k = M[r][c] / M[c][c]; for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j]; }
  }
  return M.map((row, i) => row[n] / row[i]);
}
const basis = (p) => [1, ...Array.from({ length: HARMONICS }, (_, k) => [Math.cos(2 * Math.PI * (k + 1) * p), Math.sin(2 * Math.PI * (k + 1) * p)]).flat()];
function fit(samples) { // samples [[phase, value]]
  const c = solve(samples.map(([p]) => basis(p)), samples.map(([, v]) => v));
  const at = (p) => basis(p).reduce((s, b, i) => s + b * c[i], 0);
  const rms = Math.sqrt(samples.reduce((s, [p, v]) => s + (v - at(p)) ** 2, 0) / samples.length);
  return { c, at, rms };
}

// ---------- run ----------
const ross = loadClip(rossFile, { masks: [[61, 65], [134, 138], [204, 209]] });
const odin = loadClip(odinFile, { masks: [[182, 182], [455, 455]], swaps: [[161, 163]], from: 30, to: 262, cameraUp: true });
const frames = { ross: [], odintsov: [] };
for (const f of ross.frames) frames.ross.push({ f: f.f, phase: rossPhase(f.f), ...sagittal(f.H), ...sagittal2D(f.image, ross), ...yaw2D(f.image, f.H, ross) });
for (const f of odin.frames) {
  const I = f.image.map((p) => [...p]);
  if ([[161, 163]].some(([a, b]) => f.f >= a && f.f <= b)) for (const [l, r] of [[27, 28], [29, 30], [31, 32]]) [I[l], I[r]] = [I[r], I[l]];
  frames.odintsov.push({ f: f.f, phase: odinPhase(f.f), ...frontal(f.H), ...frontal2D(I), ...sagittal(f.H) });
}

// Odintsov's side sway from the picture: the hips' midpoint across the picture, less a straight line fitted through
// his whole window (his path drifts across the frame), in leg lengths (hips to ankles in the same picture). The
// camera holds still: a planted ankle stays within about 1 px a frame.
{
  const rows = frames.odintsov, src = odin.frames;
  const x = src.map((f) => -(f.image[23][0] + f.image[24][0]) / 2), t = src.map((f) => f.f);
  const n = x.length, tm = t.reduce((a, b) => a + b) / n, xm = x.reduce((a, b) => a + b) / n;
  const k = t.reduce((s, ti, i) => s + (ti - tm) * (x[i] - xm), 0) / t.reduce((s, ti) => s + (ti - tm) ** 2, 0);
  src.forEach((f, i) => {
    const legs = (f.image[27][1] + f.image[28][1] - f.image[23][1] - f.image[24][1]) / 2;
    rows[i].pelvisSway2D = (x[i] - xm - k * (t[i] - tm)) / legs;
  });
}

const wrap = (p) => ((p % 1) + 1) % 1;
const channels = {
  ross: ['trunkPitch2D', 'thighPitchR2D', 'shinPitchR2D', 'kneeR2D', 'footPitchR2D', 'ankleR2D', 'upperArmPitchL2D', 'forearmPitchL2D', 'pelvisYaw2D', 'chestYaw2D',
    'stepSpread', 'trunkPitch', 'thighPitchR', 'shinPitchR', 'footPitchR', 'kneeR', 'ankleR', 'upperArmPitchL', 'forearmPitchL', 'headPitch', 'pelvisYaw', 'chestYaw'],
  odintsov: ['pelvisRoll2D', 'trunkRoll2D', 'shoulderRoll2D', 'thighRollL2D', 'thighRollR2D', 'shinRollL2D', 'shinRollR2D', 'upperArmRollL2D', 'forearmRollL2D', 'headRoll2D', 'pelvisSide2D', 'pelvisSway2D',
    'pelvisRoll', 'trunkRoll', 'shoulderRoll', 'thighRollL', 'thighRollR', 'shinRollL', 'shinRollR', 'upperArmRollL', 'forearmRollL', 'headRoll', 'pelvisSide',
    'pelvisYaw', 'chestYaw', 'trunkPitch', 'kneeR', 'thighPitchR', 'upperArmPitchL'],
};
const fits = {};
for (const [clip, names] of Object.entries(channels)) {
  fits[clip] = {};
  for (const name of names) {
    const samples = frames[clip].map((r) => [wrap(r.phase), r[name]]);
    const { c, rms, at } = fit(samples);
    const curve = Array.from({ length: 101 }, (_, i) => Math.round(at(i / 100) * 1000) / 1000);
    fits[clip][name] = { coefficients: c.map((x) => Math.round(x * 1e5) / 1e5), rms: Math.round(rms * 100) / 100,
      min: Math.min(...curve), max: Math.max(...curve), curve };
  }
}

// The pelvis's height over the stance ankle comes from Ross's right-leg geometry in the game itself (the rig places
// the hips so the stance leg reaches), so no height channel is exported.
const events = { leftDown: 0, rightOff: (ROSS_EVENTS.rightOff - ROSS_EVENTS.leftDown[0]) / ROSS_STRIDE, rightDown: RIGHT_DOWN,
  leftOff: (ROSS_EVENTS.leftOff - ROSS_EVENTS.leftDown[0]) / ROSS_STRIDE };
const views = { ross: { off: ross.view, tilt: ross.cameraTilt }, odintsov: { off: odin.view, tilt: odin.cameraTilt } };
writeFileSync(outFile, JSON.stringify({ views, events, kneePeakPhase: KNEE_PEAK_PHASE, harmonics: HARMONICS, frames, fits }, null, 1));

// The game's file: radians (sway in leg lengths), Fourier coefficients over phase (0 = left heel strike),
// [a0, a1, b1, a2, b2, ...]. What each channel is and which picture it comes from is in the doc.
const R = Math.PI / 180;
const coefficients = (clip, name, unit = R, { harmonics = HARMONICS, mean = true } = {}) => fits[clip][name].coefficients
  .map((x, i) => (i === 0 && !mean) || i > 2 * harmonics ? 0 : Math.round(x * unit * 1e6) / 1e6);
const game = {
  source: 'walk-map round 1: Ross (Pexels 8775689, picture, 3/4 rear) forward-back and turning; Odintsov (Pexels 9185705, picture, rear) sideways',
  harmonics: HARMONICS, events, channels: {
    trunkPitch: coefficients('ross', 'trunkPitch2D'),
    thighPitch: coefficients('ross', 'thighPitchR2D'),
    shinPitch: coefficients('ross', 'shinPitchR2D'),
    upperArmPitch: coefficients('ross', 'upperArmPitchL2D'),
    forearmPitch: coefficients('ross', 'forearmPitchL2D'),
    // Turning: only the once-a-stride swing is kept; the means are not trusted (see the doc).
    pelvisYaw: coefficients('ross', 'pelvisYaw2D', R, { harmonics: 1, mean: false }),
    chestYaw: coefficients('ross', 'chestYaw2D', R, { harmonics: 1, mean: false }),
    pelvisRoll: coefficients('odintsov', 'pelvisRoll2D', R, { mean: false }),
    trunkRoll: coefficients('odintsov', 'trunkRoll2D'),
    thighRollL: coefficients('odintsov', 'thighRollL2D'),
    thighRollR: coefficients('odintsov', 'thighRollR2D'),
    shinRollL: coefficients('odintsov', 'shinRollL2D'),
    shinRollR: coefficients('odintsov', 'shinRollR2D'),
    upperArmRoll: coefficients('odintsov', 'upperArmRollL2D'),
    forearmRoll: coefficients('odintsov', 'forearmRollL2D'),
    pelvisSway: coefficients('odintsov', 'pelvisSway2D', 1, { mean: false }),
  },
  // The carry's standing twist: the chest turned left of the pelvis (right shoulder ahead, negative), the mean of Ross's picture
  // estimate and Odintsov's 3D estimate. The least certain number here: see the doc.
  carryTwist: Math.round(((fits.ross.chestYaw2D.coefficients[0] - fits.ross.pelvisYaw2D.coefficients[0])
    + (fits.odintsov.chestYaw.coefficients[0] - fits.odintsov.pelvisYaw.coefficients[0])) / 2 * R * 1e4) / 1e4,
};
writeFileSync(gameFile, JSON.stringify(game, null, 1) + '\n');
console.log('views', views, 'events', events);
for (const [clip, f] of Object.entries(fits)) for (const [name, v] of Object.entries(f)) console.log(clip.padEnd(9), name.padEnd(15), 'min', v.min.toFixed(2).padStart(7), 'max', v.max.toFixed(2).padStart(7), 'rms', v.rms);
