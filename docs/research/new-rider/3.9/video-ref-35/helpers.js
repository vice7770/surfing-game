// Helpers pasted into the YouTube page via javascript_tool (clip 35, tab "seed", 800x640 viewport, 1440p stream).
// 1. canvas overlay with a stamp "r<requested> g<got currentTime>" on every tile.
window.V = document.querySelector('video');
let c = document.getElementById('cv35'); if (c) c.remove();
c = document.createElement('canvas'); c.id = 'cv35'; c.width = 800; c.height = 600;
c.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;width:800px;height:600px;background:#000';
document.body.appendChild(c); window.X = c.getContext('2d');
// 2. seek with a 2.5 s timeout so a lost 'seeked' cannot hang the script; returns currentTime after 250 ms
window.seek = (t) => new Promise(res => { const v = V; let done = false;
  const f = () => { if (done) return; done = true; v.removeEventListener('seeked', f); setTimeout(() => res(v.currentTime), 250); };
  v.addEventListener('seeked', f); v.currentTime = t; setTimeout(f, 2500); });
window.drawAt = (req, sx, sy, sw, sh, dx, dy, dw, dh, label) => { X.drawImage(V, sx, sy, sw, sh, dx, dy, dw, dh);
  X.fillStyle = '#ff0'; X.font = 'bold 11px monospace'; X.fillText((label || '') + ' r' + req.toFixed(3) + ' g' + V.currentTime.toFixed(3), dx + 2, dy + 11); };
window.ad = () => document.querySelector('#movie_player').classList.contains('ad-showing');
// 3. quad: four tiles 400x300, each a (cw x ch) source crop centred on (cx,cy); items = [[t,cx,cy],...]; keep < 36 s
window.quad = async (items, cw = 840, ch = 630) => { X.fillStyle = '#000'; X.fillRect(0, 0, 800, 600); const t0 = Date.now();
  for (let i = 0; i < items.length; i++) { if (Date.now() - t0 > 36000) return 'timeout ' + i; const [t, cx, cy] = items[i];
    await seek(t); V.pause(); const col = i % 2, row = Math.floor(i / 2);
    const sx = Math.max(0, Math.min(2560 - cw, cx - cw / 2)), sy = Math.max(0, Math.min(1440 - ch, cy - ch / 2));
    drawAt(t, sx, sy, cw, ch, col * 400, row * 300, 400, 300, 'sx' + Math.round(sx) + ',sy' + Math.round(sy)); } return 'ok'; };
// 4. single: one frame, source crop (cw x ch) drawn 800x600; cw=800 is 1:1
window.single = async (t, cx, cy, cw = 800, ch = 600) => { await seek(t); V.pause(); X.fillStyle = '#000'; X.fillRect(0, 0, 800, 600);
  const sx = Math.max(0, Math.min(2560 - cw, cx - cw / 2)), sy = Math.max(0, Math.min(1440 - ch, cy - ch / 2));
  drawAt(t, sx, sy, cw, ch, 0, 0, 800, 600, 'sx' + Math.round(sx) + ',sy' + Math.round(sy) + ' ' + (800 / cw).toFixed(2) + 'x'); return [sx, sy, ad()]; };
// 5. frame-grid test: seek on a 1/120 s grid, mean |difference| of a 256x144 copy against the previous seek.
//    Result at 70.000-70.242: every second seek (the 1/120 offsets) is a duplicate (0.00); the others differ by 8.9-9.9 of 255.
//    => distinct frames every 1/60 s, none repeated => a true 60 fps grid.
