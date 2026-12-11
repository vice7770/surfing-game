// Helpers pasted into the YouTube page (javascript_tool) for clip 38. Run with the player paused, no ad showing.
window.V = document.querySelector('video'); V.pause();
// seek with a timeout so a seek that never fires cannot hang the script; returns the reached currentTime
window.seek = (t, to = 3000) => new Promise(res => {
  const done = () => { V.removeEventListener('seeked', h); clearTimeout(tm); res(V.currentTime); };
  const h = () => setTimeout(done, 60); const tm = setTimeout(done, to);
  V.addEventListener('seeked', h); V.currentTime = t; });
const c = document.createElement('canvas'); c.id = 'cv'; c.width = 800; c.height = 600;
c.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;background:#000'; document.body.appendChild(c);
window.X = c.getContext('2d');
// sheet(times, cols, tileW, tileH, crop=[sx,sy,sw,sh] in 1280x720 source px): stamps "r<requested> g<got>" on every tile
window.sheet = async (times, cols, tw, th, crop) => {
  X.fillStyle = '#000'; X.fillRect(0, 0, 800, 600);
  for (let i = 0; i < times.length; i++) {
    const got = await seek(times[i]); const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    const k = crop || [0, 0, 1280, 720]; X.drawImage(V, k[0], k[1], k[2], k[3], x, y, tw, th);
    X.fillStyle = '#ff0'; X.font = '11px monospace'; X.fillText('r' + times[i].toFixed(3) + ' g' + got.toFixed(3), x + 2, y + 12); }
  return 'ok'; };
// frame-grid test: seek on a 1/120 s grid, difference a 256x144 copy against the previous step.
window.grid = async (t0, n) => { const oc = document.createElement('canvas'); oc.width = 256; oc.height = 144;
  const ox = oc.getContext('2d', { willReadFrequently: true }); let prev = null; const out = [];
  for (let i = 0; i < n; i++) { await seek(t0 + i / 120, 2000); ox.drawImage(V, 0, 0, 256, 144);
    const d = ox.getImageData(0, 0, 256, 144).data;
    if (prev) { let s = 0; for (let k = 0; k < d.length; k += 4) s += Math.abs(d[k] - prev[k]) + Math.abs(d[k + 1] - prev[k + 1]); out.push(Math.round(s / (d.length / 4) * 10) / 10); }
    prev = Uint8ClampedArray.from(d); } return out; };
// Result for grid(25.0, 48): [0,0,13.3,0,0,0,0,14,0,0,0,15.3,0,0,0,14.6,...] -> a new picture every 4th 1/120 s step = 30 pictures/s.
