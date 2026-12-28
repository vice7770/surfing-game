const g = 9.81, B = 1 / 15; const [d, H] = [3.1, 2.25];
const W = (e, c) => c * c * e * e / 2 - c * c * (e * e / 2 - d * e + d * d * Math.log(d + e)) - g * (d * e * e / 2 + e * e * e / 6);
for (const c of [5.5, 6, 6.5, 7, 7.5]) { const row = [];
  for (const a of [1.4, 1.6, 1.8, 2.0, 2.1, 2.2]) { const b = a - H, A = ((B + 1 / 3) * c * c - B * g * d) * d * d, K = -(W(a, c) - W(b, c)) / H; const V = (e) => K * e + W(e, c);
    let ok = true, x = 0, area = 0; const M = 2000; for (let i = 0; i < M; i += 1) { const p = Math.PI * (1 - (i + 0.5) / M); const e = b + H * (1 - Math.cos(p)) / 2; const q = (2 / A) * (V(e) - V(a)); if (!(q > 0)) { ok = false; break; } const dx = (H / 2) * Math.sin(p) / Math.sqrt(q) * Math.PI / M; x += dx; area += e * dx; }
    row.push(ok ? `a${a}:L/2 ${x.toFixed(1)} mean ${(area / x).toFixed(2)}` : `a${a}:x`); }
  console.log(`c ${c}: ${row.join(' | ')}`); }
