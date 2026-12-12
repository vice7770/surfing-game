// Helpers pasted into the watch page's console (javascript_tool) for clip 42. Pane shown, viewport 800x640, hd1080 stream.
// 1. overlay canvas + poll-based seek (pauseVideo first: a playing video moves under the seek) + stamped sheet
const v = document.querySelector('video'), p = document.querySelector('#movie_player');
p.setPlaybackQualityRange('hd1080', 'hd1080'); v.muted = true;
let cv = document.getElementById('__cv');
if (!cv) { cv = document.createElement('canvas'); cv.id = '__cv'; cv.width = 800; cv.height = 600;
  cv.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;background:#222;'; document.body.appendChild(cv); }
const cx = cv.getContext('2d');
window.__seek = (t) => new Promise(res => { const t0 = Date.now(); if (!v.paused) p.pauseVideo(); v.currentTime = t;
  const poll = () => { if (!v.seeking && Math.abs(v.currentTime - t) < 0.03 && v.readyState >= 2) setTimeout(() => res(v.currentTime), 450);
    else if (Date.now() - t0 > 3500) res(v.currentTime); else setTimeout(poll, 30); }; setTimeout(poll, 60); });
// times, columns, tile w/h, source crop [sx,sy,sw,sh]; every tile carries 'r<requested> g<got>'; discard any tile where they differ
window.__sheet = async (times, cols, tw, th, crop) => { cx.fillStyle = '#222'; cx.fillRect(0, 0, 800, 600);
  const [sx, sy, sw, sh] = crop || [0, 0, v.videoWidth, v.videoHeight]; const rep = [];
  for (let i = 0; i < times.length; i++) { const got = await __seek(times[i]); const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    cx.drawImage(v, sx, sy, sw, sh, x, y, tw, th); cx.fillStyle = 'rgba(0,0,0,.7)'; cx.fillRect(x, y, tw, 13); cx.fillStyle = '#ff0';
    cx.font = '11px monospace'; cx.fillText('r' + times[i].toFixed(2) + ' g' + got.toFixed(2), x + 2, y + 10); rep.push([times[i], +got.toFixed(3)]); }
  return JSON.stringify({ ad: p.classList.contains('ad-showing'), vw: v.videoWidth, vh: v.videoHeight, rep }); };
// 2. frame grid + freeze/cut finder: play with requestVideoFrameCallback (pane must be fronted), record mediaTime and a 32x57 copy
const sm = document.createElement('canvas'); sm.width = 32; sm.height = 57; const sc = sm.getContext('2d', { willReadFrequently: true });
window.__rec = [];
window.__rcap = (a, b) => new Promise(async res => { await __seek(a); v.playbackRate = 1;
  const cb = (now, m) => { sc.drawImage(v, 0, 0, 32, 57); const d = sc.getImageData(0, 0, 32, 57).data; const s = []; for (let k = 0; k < d.length; k += 4) s.push(d[k]);
    window.__rec.push([m.mediaTime, m.presentedFrames, s]); if (m.mediaTime >= b) { p.pauseVideo(); res('done'); } else v.requestVideoFrameCallback(cb); };
  v.requestVideoFrameCallback(cb); v.play(); setTimeout(() => { p.pauseVideo(); res('timeout'); }, (b - a) * 1000 + 5000); });
// 3. after capturing: dedupe by mediaTime, mean abs difference of consecutive frames; cut > 50, freeze < 0.3
window.__analyse = () => { const m = new Map(); for (const x of window.__rec) m.set(x[0].toFixed(4), x);
  const R = [...m.values()].sort((a, b) => a[0] - b[0]); const runs = [], cuts = []; let st = null, last = null;
  for (let i = 1; i < R.length; i++) { const ok = R[i][0] - R[i - 1][0] < 0.05; let s = 1e9;
    if (ok) { s = 0; for (let k = 0; k < R[i][2].length; k++) s += Math.abs(R[i][2][k] - R[i - 1][2][k]); s /= R[i][2].length; }
    if (s > 50 && s < 1e9) cuts.push(R[i - 1][0].toFixed(3) + '>' + R[i][0].toFixed(3));
    if (s < 0.3) { if (st === null) st = R[i - 1][0]; last = R[i][0]; } else { if (st !== null && last - st >= 0.15) runs.push(st.toFixed(3) + '-' + last.toFixed(3)); st = null; } }
  return JSON.stringify({ runs, cuts }); };
// 4. narration: loadModule('captions'); setOption('captions','track',{languageCode:'en'}); play 3 s; read the timedtext response with read_network_requests.
