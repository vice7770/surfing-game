// Breakline pose-test recipe (coordinator, 2026-12-10 12:13 UTC).
// Paste this whole file as the javascript_tool `text`, with YOUR OWN tabId, once the Short has loaded and the
// player exists. Proven on clip 11 at 1080x1920: the model loads in ~2 s and reads a frame in ~100 ms (CPU).
// It loads MediaPipe Pose Landmarker (heavy, float16, tasks-vision 1.3.0) INTO the YouTube page. YouTube's CSP
// blocks jsDelivr as a script source but allows 'unsafe-eval' and requires Trusted Types, so the code is
// fetched and evaluated through a Trusted Types policy. Re-paste after any reload (a reload wipes it).
const base = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0';
const pol = window.__bkPol || (window.__bkPol = trustedTypes.createPolicy('bkPose', {createScript: s => s}));
if (!window.__pose) {
  const [code, loader] = await Promise.all([
    fetch(base + '/vision_bundle.cjs').then(r => r.text()),
    fetch(base + '/wasm/vision_wasm_internal.js').then(r => r.text())]);
  const m = {exports: {}};
  (0, eval)(pol.createScript('(function(module, exports){' + code + '\n})'))(m, m.exports);
  (0, eval)(pol.createScript(loader)); // defines self.ModuleFactory, so no loader <script> tag is needed
  window.__pose = await m.exports.PoseLandmarker.createFromOptions(
    {wasmLoaderPath: '', wasmBinaryPath: base + '/wasm/vision_wasm_internal.wasm'},
    {baseOptions: {modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_heavy/float16/latest/pose_landmarker_heavy.task', delegate: 'CPU'},
     runningMode: 'IMAGE', numPoses: 1, minPoseDetectionConfidence: 0.3, minPosePresenceConfidence: 0.3});
}

// Landmarks: 0 nose, 7/8 ears, 11/12 shoulders, 13/14 elbows, 15/16 wrists, 23/24 hips (the JOINT, not the
// waistband), 25/26 knees, 27/28 ankles. "left"/"right" are the model's anatomical labels; check them on an overlay.
// 2D values are in the image plane (y down). 3D values come from the model's world landmarks (metres, origin between
// the hips, x right, y down, z depth): they are the MODEL'S ESTIMATE of depth and are unvalidated until checked.
window.__bk = {
  vid() { return (document.getElementById('shorts-player') || document.getElementById('movie_player')).querySelector('video'); },
  async seek(t) {
    const v = this.vid();
    await new Promise(res => { const h = () => { v.removeEventListener('seeked', h); res(); }; v.addEventListener('seeked', h); v.currentTime = t; });
    for (let i = 0; i < 50 && v.readyState < 2; i++) await new Promise(r => setTimeout(r, 20));
    return v;
  },
  draw(v, crop) {
    const c = window.__cv || (window.__cv = document.createElement('canvas'));
    const [sx, sy, sw, sh] = crop || [0, 0, v.videoWidth, v.videoHeight];
    c.width = sw; c.height = sh;
    c.getContext('2d', {willReadFrequently: true}).drawImage(v, sx, sy, sw, sh, 0, 0, sw, sh);
    return c;
  },
  hash(c) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 4093) h = (h * 31 + d[i] + d[i + 1] * 7 + d[i + 2] * 13) >>> 0; return h; },
  measure(res, W, H, crop) {
    if (!res.landmarks || !res.landmarks.length) return {ok: false};
    const ox = crop ? crop[0] : 0, oy = crop ? crop[1] : 0;
    const L = res.landmarks[0].map(p => ({x: p.x * W + ox, y: p.y * H + oy, v: p.visibility}));
    const Wd = res.worldLandmarks[0];
    const r1 = x => Math.round(x), r2 = x => Math.round(x * 100) / 100, deg = r => r * 180 / Math.PI;
    const mid = (a, b) => ({x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: ((a.z || 0) + (b.z || 0)) / 2});
    const d2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const ang2 = (a, b, c) => { const u = [a.x - b.x, a.y - b.y], w = [c.x - b.x, c.y - b.y]; return deg(Math.acos((u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w))); };
    const ang3 = (a, b, c) => { const u = [a.x - b.x, a.y - b.y, a.z - b.z], w = [c.x - b.x, c.y - b.y, c.z - b.z]; return deg(Math.acos((u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / Math.hypot(...u) / Math.hypot(...w))); };
    const yawXZ = (a, b) => deg(Math.atan2(b.z - a.z, b.x - a.x)); // direction of a->b in the horizontal plane
    const wrapd = d => ((d + 540) % 360) - 180;
    const sh = mid(L[11], L[12]), hp = mid(L[23], L[24]), an = mid(L[27], L[28]);
    const shW = mid(Wd[11], Wd[12]), hpW = mid(Wd[23], Wd[24]), anW = mid(Wd[27], Wd[28]);
    const torso2 = d2(sh, hp);
    const leg = (h, k, a) => ({knee2: r1(180 - ang2(L[h], L[k], L[a])), knee3: r1(180 - ang3(Wd[h], Wd[k], Wd[a])),
      chain2: r2(d2(L[h], L[a]) / (d2(L[h], L[k]) + d2(L[k], L[a]))), thighShin2: r2(d2(L[h], L[k]) / d2(L[k], L[a])),
      vis: r2(Math.min(L[h].v, L[k].v, L[a].v))});
    const along = (p) => { const ax = L[28].x - L[27].x, ay = L[28].y - L[27].y; return r2(((p.x - L[27].x) * ax + (p.y - L[27].y) * ay) / (ax * ax + ay * ay)); };
    const wrist = (w, s) => ({aboveShoulder: r2((L[s].y - L[w].y) / torso2), aboveNose: L[w].y < L[0].y, vis: r2(L[w].v)});
    return {ok: true,
      trunk2: r1(deg(Math.atan2(sh.x - hp.x, hp.y - sh.y))),            // signed, + = shoulders toward image right
      trunk3: r1(deg(Math.acos((hpW.y - shW.y) / Math.hypot(shW.x - hpW.x, shW.y - hpW.y, shW.z - hpW.z)))),
      lean2: r1(deg(Math.atan2(sh.x - an.x, an.y - sh.y))),             // ankles' midpoint -> shoulders' midpoint, signed
      leanX3: r1(deg(Math.atan2(shW.x - anW.x, anW.y - shW.y))),        // model 3D lean across the image
      leanZ3: r1(deg(Math.atan2(shW.z - anW.z, anW.y - shW.y))),        // model 3D lean toward(-)/away(+) from the lens: unvalidated
      L: leg(23, 25, 27), R: leg(24, 26, 28),
      hipH2: r2((an.y - hp.y) / (an.y - L[0].y)),                       // hip above ankles / nose above ankles, in-frame
      hipH3: r2((anW.y - hpW.y) / (anW.y - Wd[0].y)),
      twist3: r1(wrapd(yawXZ(Wd[12], Wd[11]) - yawXZ(Wd[24], Wd[23]))),  // shoulder line vs hip line, horizontal plane
      hipYaw3: r1(yawXZ(Wd[24], Wd[23])), headVsSh3: r1(wrapd(yawXZ(Wd[8], Wd[7]) - yawXZ(Wd[12], Wd[11]))),
      wristL: wrist(15, 11), wristR: wrist(16, 12),
      hipAlong2: along(hp), shAlong2: along(sh),                         // 0 = left ankle, 1 = right ankle (name front/back yourself)
      shVis: r2(Math.min(L[11].v, L[12].v)), hipVis: r2(Math.min(L[23].v, L[24].v)),
      box: [L.reduce((m, p) => Math.min(m, p.x), 1e9), L.reduce((m, p) => Math.min(m, p.y), 1e9), L.reduce((m, p) => Math.max(m, p.x), -1e9), L.reduce((m, p) => Math.max(m, p.y), -1e9)].map(r1)};
  },
  // One frame: full-frame detection, then a crop around the last box if the full frame finds nobody.
  async frame(t) {
    const v = await this.seek(t);
    let c = this.draw(v), crop = null, res = __pose.detect(c);
    const W = v.videoWidth, H = v.videoHeight;
    let m = this.measure(res, c.width, c.height, null);
    if (!m.ok && this.lastBox) {
      const [x0, y0, x1, y1] = this.lastBox, s = Math.round(Math.max(x1 - x0, y1 - y0) * 1.8);
      crop = [Math.max(0, Math.round((x0 + x1 - s) / 2)), Math.max(0, Math.round((y0 + y1 - s) / 2)), Math.min(s, W), Math.min(s, H)];
      c = this.draw(v, crop); res = __pose.detect(c); m = this.measure(res, c.width, c.height, crop);
    }
    if (m.ok) this.lastBox = m.box;
    return {t: Math.round(t * 1000) / 1000, mt: Math.round(v.currentTime * 1000) / 1000, size: W + 'x' + H, hash: this.hash(c), crop, ...m};
  },
  // Frames from t0 to t1 at `step` s, stopping after ~35 s of work (the tool's ceiling is ~45 s); call again from `next`.
  async run(t0, t1, step) {
    const rows = (window.__rows = window.__rows || []), start = performance.now();
    let t = t0;
    for (; t <= t1 + 1e-9; t += step) { if (performance.now() - start > 35000) break; rows.push(await this.frame(t)); }
    return {done: t > t1 + 1e-9, next: Math.round(t * 10000) / 10000, total: rows.length};
  },
  // Overlay for LOOKING at a frame: a crop around the rider with the skeleton and a stamp. The pane is usually
  // hidden, so take TWO screenshots and read the SECOND, and check the stamp's frame number and times.
  async show(t, half = 280, tag = '') {
    const v = await this.seek(t), c = this.draw(v), res = __pose.detect(c);
    let o = document.getElementById('bkOverlay');
    if (!o) { o = document.createElement('canvas'); o.id = 'bkOverlay'; o.width = 740; o.height = 780; Object.assign(o.style, {position: 'fixed', left: '0px', top: '0px', zIndex: 2147483647, background: '#000'}); document.documentElement.appendChild(o); }
    const g = o.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, o.width, o.height);
    window.__frameNo = (window.__frameNo || 0) + 1;
    if (!res.landmarks || !res.landmarks.length) { g.fillStyle = '#fff'; g.font = '22px monospace'; g.fillText(`#${window.__frameNo} t=${t.toFixed(3)} NO POSE`, 8, 28); return {frame: window.__frameNo, ok: false}; }
    const L = res.landmarks[0].map(p => ({x: p.x * c.width, y: p.y * c.height}));
    const xs = L.map(p => p.x), ys = L.map(p => p.y);
    const sx = Math.round((Math.min(...xs) + Math.max(...xs)) / 2 - half), sy = Math.round((Math.min(...ys) + Math.max(...ys)) / 2 - half), S = 2 * half, k = 740 / S;
    g.drawImage(c, sx, sy, S, S, 0, 40, 740, 740);
    const P = i => [(L[i].x - sx) * k, (L[i].y - sy) * k + 40];
    const seg = (a, b, col) => { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.moveTo(...P(a)); g.lineTo(...P(b)); g.stroke(); };
    [[11, 12], [23, 24]].forEach(([a, b]) => seg(a, b, '#ff0'));          // shoulder line, hip line: yellow
    [[11, 23], [12, 24]].forEach(([a, b]) => seg(a, b, '#f0f'));          // trunk sides: magenta
    [[23, 25], [25, 27]].forEach(([a, b]) => seg(a, b, '#0f0'));          // model's LEFT leg: green
    [[24, 26], [26, 28]].forEach(([a, b]) => seg(a, b, '#0ff'));          // model's RIGHT leg: cyan
    [[11, 13], [13, 15], [12, 14], [14, 16]].forEach(([a, b]) => seg(a, b, '#f80')); // arms: orange
    g.fillStyle = '#fff'; g.font = '22px monospace';
    g.fillText(`#${window.__frameNo} t=${t.toFixed(3)} mt=${v.currentTime.toFixed(3)} crop ${sx},${sy} ${S}px ${tag}`, 8, 28);
    return {frame: window.__frameNo, mt: v.currentTime, crop: [sx, sy, S], m: this.measure(res, c.width, c.height)};
  },
  hide() { const o = document.getElementById('bkOverlay'); if (o) o.remove(); }
};
({pose: !!window.__pose, video: (() => { const v = __bk.vid(); return v ? {w: v.videoWidth, h: v.videoHeight, dur: v.duration, rs: v.readyState} : null; })()})
