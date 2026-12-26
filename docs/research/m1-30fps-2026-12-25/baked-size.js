// For moments.mjs --script=: the joined ripple map of `?lightThrift=baked` (claude/medium-ocean) at other sizes, to see whether its 8 MB are what it costs (dev only).
// `H.size(n)`: the same map averaged down to n points a side; undone by the function it gives back. Told once: the map's own size and how far each picture is from the whole map's.
if (!H.size) {
  const maps = new Set();
  D.setLightThrift('all'); H.pixels();
  H.scene.traverse((o) => { for (const m of [o.material].flat()) { const map = m && R.properties.get(m).uniforms?.moodRippleTile?.value; if (map) maps.add(map); } });
  H.map = [...maps].find((map) => map.image.width === 1024) ?? [...maps][0];
  const value = (h) => { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, f = h & 1023; return e === 0 ? s * f * 2 ** -24 : s * (1 + f / 1024) * 2 ** (e - 15); };
  const one = new Float32Array(1), bits = new Uint32Array(one.buffer);
  const half = (x) => { one[0] = x; const b = bits[0], s = (b >>> 16) & 0x8000, e = ((b >>> 23) & 255) - 112, f = (b >>> 13) & 1023; return e <= 0 ? s | Math.round(Math.abs(x) * 2 ** 24) : e > 30 ? s | 0x7bff : s | (e << 10) | f; };
  const made = new Map();
  const down = (image, n) => {
    const k = image.width / n, data = new Uint16Array(4 * n * n);
    for (let j = 0; j < n; j += 1) for (let i = 0; i < n; i += 1) for (let c = 0; c < 4; c += 1) {
      let sum = 0; for (let q = 0; q < k; q += 1) for (let p = 0; p < k; p += 1) sum += value(image.data[4 * ((j * k + q) * image.width + i * k + p) + c]);
      data[4 * (j * n + i) + c] = half(sum / (k * k));
    }
    return { data, width: n, height: n };
  };
  const put = (image) => { H.map.dispose(); H.map.image = image; H.map.needsUpdate = true; };
  H.size = (n) => { const was = H.map.image; if (!made.has(n)) made.set(n, down(was, n)); put(made.get(n)); return () => put(was); };
}
const out = { 'the maps': H.map ? `${H.map.image.width} points a side, filter ${H.map.anisotropy}` : 'none' }, whole = (H.pixels(), H.pixels());
for (const n of [512, 256]) { const undo = H.size(n); H.pixels(); const d = H.differ(whole, H.pixels()); out[`${n} points a side`] = `off by more than 2 at ${(100 * d.over2 / d.points).toFixed(2)} %, most ${d.most}, mean ${d.mean}`; if (options.shots) out[`size-${n}.png`] = H.shot(); undo(); }
if (options.shots) { H.pixels(); out['size-1024.png'] = H.shot(); }
H.pixels(); out['as before again'] = H.differ(whole, H.pixels()).any;
out['programs that do not run'] = R.info.programs.filter((p) => p.diagnostics && !p.diagnostics.runnable).length;
return out;
