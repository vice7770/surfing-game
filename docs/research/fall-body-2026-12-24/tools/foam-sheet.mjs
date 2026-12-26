// One sheet from foam.ts's rows (env TODAY: a second file, the same falls as they are now, beside): per fall, cuts through the water with the body in it, and what the water does to it over time. node foam-sheet.mjs <rows.jsonl> <out.svg> "<name style>=<title>" ...
import { readFileSync, writeFileSync } from 'node:fs';
const [, , file, out, ...names] = process.argv;
function load(path) {
  const falls = [];
  for (const r of readFileSync(path, 'utf8').trim().split('\n').map((l) => JSON.parse(l))) { if (r.kind === 'fall') falls.push({ ...r, rows: [], slices: [] }); else if (r.kind === 'slice') falls.at(-1).slices.push(r); else falls.at(-1).rows.push(r); }
  return falls;
}
// Env TODAY: the same falls without the switch; then each fall has today's cuts above the new ones, and today's curves in grey.
const falls = load(file), todays = process.env.TODAY ? load(process.env.TODAY) : undefined;
const M = [20, 23, 5, 5, 5, 7.5, 7.5], T = 73, INK = '#191919', GREY = '#666666', LINE = '#e7e7e7', AXIS = '#c2c2c2', C = ['#257de0', '#f47230', '#00b894'];
const mean = (ps, f) => ps.reduce((s, p, i) => s.map((x, k) => x + (f(p)[k] * M[i]) / T), [0, 0, 0]), sub = (a, b) => a.map((x, i) => x - b[i]), len = (a) => Math.hypot(...a);
const angle = (a, b) => (Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (len(a) * len(b))))) * 180) / Math.PI;
const text = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size ?? 13}" fill="${o.fill ?? GREY}" text-anchor="${o.at ?? 'start'}" ${o.bold ? 'font-weight="600"' : ''}>${s}</text>`;
const mix = (a, b, t) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(',')})`;
function arrow(x, y, dx, dy, colour, width) {
  const l = Math.hypot(dx, dy); if (l < 2) return '';
  const [ux, uy] = [dx / l, dy / l], h = Math.min(6, 0.4 * l + 1), [ex, ey] = [x + dx, y + dy];
  return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}M${(ex - h * ux - 0.5 * h * uy).toFixed(1)} ${(ey - h * uy + 0.5 * h * ux).toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${(ex - h * ux + 0.5 * h * uy).toFixed(1)} ${(ey - h * uy - 0.5 * h * ux).toFixed(1)}" stroke="${colour}" stroke-width="${width}" fill="none" stroke-linecap="round"/>`;
}
const S = 48; // px a metre
function cut(slice, row) {
  let g = `<rect width="${6 * S}" height="${3.6 * S}" fill="#f9f9f9"/>`;
  const v = mean(row.parts, (p) => p.v), X = (z) => (z - slice.z + 3) * S, Y = (y) => (slice.y + 1.4 - y) * S;
  for (let j = 0; j < slice.ny; j += 1) for (let i = 0; i < slice.nx; i += 1) { const c = slice.cells[j * slice.nx + i]; if (c) g += `<rect x="${((i - 0.5) * 0.1 * S).toFixed(1)}" y="${((j - 0.5) * 0.1 * S).toFixed(1)}" width="${0.1 * S + 0.3}" height="${0.1 * S + 0.3}" fill="${mix([106, 171, 241], [226, 236, 246], Math.min(1, c[3] / 0.5))}"/>`; }
  for (let j = 1; j < slice.ny; j += 4) for (let i = 2; i < slice.nx; i += 4) { const c = slice.cells[j * slice.nx + i]; if (c) g += arrow(i * 0.1 * S, j * 0.1 * S, (c[2] - v[2]) * 5, -(c[1] - v[1]) * 5, '#0f4a96', 1.2); }
  const P = row.parts.map((p) => [X(p.p[2]), Y(p.p[1])]), line = (a, b, w) => `<path d="M${P[a].map((x) => x.toFixed(1)).join(' ')}L${P[b].map((x) => x.toFixed(1)).join(' ')}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;
  g += line(0, 1, 7) + line(1, 2, 4) + line(1, 3, 3) + line(1, 4, 3) + line(0, 5, 4) + line(0, 6, 4) + `<circle cx="${P[2][0]}" cy="${P[2][1]}" r="${0.11 * S}" fill="${INK}"/>`;
  row.parts.forEach((p, i) => { g += arrow(P[i][0], P[i][1], (p.drag[2] / (T * 9.81)) * 60, (-p.drag[1] / (T * 9.81)) * 60, C[1], 2.4); });
  return `<svg x="0" y="0" width="${6 * S}" height="${3.6 * S}" overflow="hidden">${g}</svg>`;
}
function chart(w, h, title, unit, series, [lo, hi], ticks, extra = '') {
  const X = (t) => 34 + ((t + 0.5) / 4.5) * (w - 44), Y = (y) => h - 18 - ((Math.max(lo, Math.min(hi, y)) - lo) / (hi - lo)) * (h - 46);
  let g = text(0, 12, title, { bold: true, fill: INK, size: 13 });
  for (const y of ticks) g += `<path d="M34 ${Y(y)}H${w - 10}" stroke="${y === 0 ? AXIS : LINE}"/>` + text(28, Y(y) + 4, y, { at: 'end', size: 11 });
  for (const t of [0, 1, 2, 3, 4]) g += text(X(t), h - 2, `${t}${t === 4 ? ' s' : ''}`, { at: 'middle', size: 11 });
  g += `<path d="M${X(0)} ${Y(lo)}V${Y(hi)}" stroke="${AXIS}" stroke-dasharray="3 3"/>`;
  if (extra) g += extra(X, Y);
  series.forEach(({ of, colour, name, at }, i) => {
    g += `<path d="${of.map(([t, y], k) => `${k ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(y).toFixed(1)}`).join('')}" fill="none" stroke="${colour}" stroke-width="2" stroke-linejoin="round"/>`;
    if (name) g += `<rect x="${34 + i * 128}" y="19" width="12" height="3" fill="${colour}"/>` + text(50 + i * 128, 24, name, { size: 11 }); void at; void unit;
  });
  return g;
}
let y = 0, body = ''; const W = 1520, DEG = 180 / Math.PI;
const pick = (from, k) => from.find((f) => `${f.name} ${f.style}`.trim() === k.trim() || f.name === k);
/** A fall's curves since the feet left: speeds, how far the trunk, the whole body (its spin) and the water about it have turned the way a wave rolls over, the angle at the hips. */
function curves(fall) {
  const off = fall.rows.filter((r) => !r.on && r.t <= 4), h = (v) => Math.hypot(v[0], v[2]), dt = (k) => (k ? off[k].t - off[k - 1].t : 0);
  const lean = (r) => Math.atan2(r.parts[1].p[2] - r.parts[0].p[2], r.parts[1].p[1] - r.parts[0].p[1]); let trunkTurned = 0, waterTurned = 0, bodyTurned = 0, last;
  const turn = off.map((r) => { const d = lean(r); if (last !== undefined) { let x = d - last; while (x > Math.PI) x -= 2 * Math.PI; while (x < -Math.PI) x += 2 * Math.PI; trunkTurned += x * DEG; } last = d; return [r.t, trunkTurned]; });
  const waters = off.map((r, k) => { waterTurned += (r.waterTurn ?? 0) * DEG * dt(k); return [r.t, waterTurned]; }), whole = off.map((r, k) => { bodyTurned += (r.spin?.[0] ?? 0) * DEG * dt(k); return [r.t, bodyTurned]; });
  // The bend at the hip joints, the two legs' mean (`waterTurn.ts`): a leg's point is the middle between hip and foot, how near it is to the hip says how far the knee is bent.
  const hip = (r, i) => { const leg = sub(r.parts[i].p, r.parts[0].p), d = Math.min(0.869, Math.max(0.1, 2 * len(leg))); return 180 - angle(sub(r.parts[1].p, r.parts[0].p), leg) + Math.acos((0.43 ** 2 + d * d - 0.44 ** 2) / (0.86 * d)) * DEG; }, hips = off.map((r) => [r.t, (hip(r, 5) + hip(r, 6)) / 2]);
  const speed = off.map((r) => [r.t, h(mean(r.parts, (p) => p.v))]), water = off.filter((r) => r.parts.some((p) => p.wet > 0.05)).map((r) => [r.t, h(r.parts.reduce((s, p, i) => s.map((x, n) => x + p.flow[n] * M[i] * p.wet), [0, 0, 0]).map((x) => x / Math.max(1e-6, r.parts.reduce((s, p, i) => s + M[i] * p.wet, 0))))]);
  return { off, turn, waters, whole, hips, speed, water };
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => a.map((x) => x / Math.max(1e-9, len(a)));
/** Hands and feet in the trunk's own frame, m (a limb's point is the middle of its limb). */
function ends(r) {
  const P = r.parts.map((p) => p.p), up = unit(sub(P[1], P[0])), side = sub(P[3], P[4]).map((x, i) => x + P[5][i] - P[6][i]), left = unit(side.map((x, i) => x - up[i] * dot(side, up))), front = cross(left, up);
  return [3, 4, 5, 6].map((i) => { const e = sub(P[i], P[i < 5 ? 1 : 0]).map((x) => 2 * x); return [dot(e, left), dot(e, up), dot(e, front)]; });
}
function numbers({ off, waters, whole, hips }) {
  const at = (of, t) => of.reduce((a, b) => (Math.abs(b[0] - t) < Math.abs(a[0] - t) ? b : a))[1], between = (of) => at(of, 2) - at(of, 0.5); let hands = 0, feet = 0, was;
  off.forEach((r, k) => { if (r.t > 1.5 || k % 3) return; const e = ends(r); if (was) { const d = e.map((x, i) => len(sub(x, was[i]))); hands += (d[0] + d[1]) / 2; feet += (d[2] + d[3]) / 2; } was = e; });
  let dark = 0, raised = 0, n = 0, under = 0; for (const r of off) { n += 1; if (r.parts[2].wet <= 0.5) continue; under += 1; if (r.t < 0.5) continue; dark += 1; if ([3, 4].some((i) => r.parts[1].p[1] + 2 * (r.parts[i].p[1] - r.parts[1].p[1]) > r.parts[2].p[1] + 0.1)) raised += 1; }
  const folded = Math.max(...hips.filter(([t]) => t <= 1).map(([, a]) => a));
  return [['most bend at the hips in the first second', `${folded.toFixed(0)}°`], ['hands against the trunk by 1.5 s', `${hands.toFixed(1)} m`], ['feet against the trunk by 1.5 s', `${feet.toFixed(1)} m`], ['0.5 to 2 s: the water round it turns', `${between(waters).toFixed(0)}°`], ['0.5 to 2 s: the whole body turns', `${between(whole).toFixed(0)}°`],
    ['head under water, in the first 4 s', `${((off.at(-1).t * under) / n).toFixed(1)} s`], ['of that, a hand up over the head', dark ? `${((100 * raised) / dark).toFixed(0)} %` : '-']];
}
for (const [k, title] of names.map((n) => n.split('='))) {
  const fall = pick(falls, k), today = todays && pick(todays, k); if (!fall) { console.log('no fall', k, falls.map((f) => `${f.name} ${f.style}`)); continue; }
  const now = curves(fall), was = today && curves(today); let down = 26;
  body += `<g transform="translate(0 ${y})">${text(0, 16, title, { bold: true, fill: INK, size: 17 })}`;
  for (const [f, { off }, label] of today ? [[today, was, 'today'], [fall, now, 'new']] : [[fall, now, '']]) {
    f.slices.slice(0, 5).forEach((s, i) => { const r = off.reduce((a, b) => (Math.abs(b.t - s.t) < Math.abs(a.t - s.t) ? b : a)); body += `<g transform="translate(${i * (6 * S + 20)} ${down})">${cut(s, r)}${text(6, 3.6 * S - 7, `${s.t.toFixed(1)} s${label ? `, ${label}` : ''}`, { bold: true, fill: INK })}</g>`; });
    down += 3.6 * S + 12;
  }
  const top = down + 10, cw = 365, ch = 170, at = (i, g) => `<g transform="translate(${i * (cw + 20)} ${top})">${g}</g>`, GREY2 = '#a3a3a3', old = (of, name = 'today') => (was ? [{ of, colour: GREY2, name }] : []);
  body += at(0, chart(cw, ch, 'Speed over the ground, m/s', '', [...old(was?.speed, 'body today'), { of: now.speed, colour: C[1], name: was ? 'body, new' : 'body' }, ...(was ? [] : [{ of: now.water, colour: C[0], name: 'water round it' }])], [0, 12], [0, 4, 8, 12]));
  body += at(1, chart(cw, ch, 'Turned since the feet left, degrees', '', was ? [...old(was.whole, 'body today'), { of: now.whole, colour: C[1], name: 'body, new' }, { of: now.waters, colour: C[0], name: 'water, new' }] : [{ of: now.turn, colour: C[1], name: 'the trunk' }, { of: now.waters, colour: C[0], name: 'the water round it' }], [-90, 540], [0, 90, 180, 270, 360, 450, 540]));
  body += at(2, chart(cw, ch, 'Bend at the hips, degrees (0: straight)', '', [...old(was?.hips), { of: now.hips, colour: C[1], name: was ? 'new' : undefined }], [0, 150], [0, 30, 60, 90, 120, 150]));
  let g;
  if (was) {
    const a = numbers(was), b = numbers(now);
    g = text(0, 12, 'In numbers', { bold: true, fill: INK }) + text(292, 32, 'today', { at: 'middle', size: 10.5 }) + text(350, 32, 'new', { at: 'middle', size: 10.5 });
    a.forEach(([n, x], i) => { g += text(0, 52 + i * 18, n, { size: 12, fill: INK }) + text(292, 52 + i * 18, x, { at: 'middle', size: 12, fill: INK }) + text(350, 52 + i * 18, b[i][1], { at: 'middle', size: 12, fill: INK, bold: true }); });
  } else {
    // Each part in the first second in the water: how fast the water goes by, and its push along the waves' way and up.
    const { off } = now, wetFrom = off.find((r) => r.parts.some((p) => p.wet > 0.3))?.t ?? 0, first = off.filter((r) => r.t >= wetFrom && r.t < wetFrom + 1), names7 = ['hips', 'chest', 'head', 'left arm', 'right arm', 'left leg', 'right leg'];
    const avg = (f) => first.reduce((s, r) => s + f(r), 0) / Math.max(1, first.length);
    g = text(0, 12, 'First second in the water, each part', { bold: true, fill: INK }) + ['water by it, m/s', 'most push, N', 'mean push, N', 'air, %'].map((n, k) => text(108 + k * 76, 32, n, { at: 'middle', size: 10.5 })).join('');
    names7.forEach((n, i) => { const push = (r) => len(r.parts[i].drag); g += text(0, 52 + i * 18, n, { size: 12, fill: INK }) + [avg((r) => (r.parts[i].wet > 0.05 ? len(sub(r.parts[i].v, r.parts[i].flow.map((x, k) => x + r.parts[i].eddy[k]))) : 0)).toFixed(1), Math.max(...first.map(push)).toFixed(0), avg(push).toFixed(0), (100 * avg((r) => r.parts[i].air)).toFixed(0)].map((x, k) => text(108 + k * 76, 52 + i * 18, x, { at: 'middle', size: 12, fill: INK })).join(''); });
  }
  body += at(3, g);
  body += '</g>'; y += top + ch + 34;
}
/** The scales, as drawn in `cut`: the water's speed past the body (its own less the body's), the push of the water on each part against the surfer's weight, a metre. */
const KEY = (y) => arrow(0, y, 25, 0, '#0f4a96', 1.6) + text(34, y + 4, 'the water past the body, 5 m/s') + arrow(250, y, 60, 0, C[1], 2.4) + text(318, y + 4, 'the push on a part, as strong as the surfer\'s weight')
  + `<path d="M650 ${y - 4}v8M650 ${y}h${S}M${650 + S} ${y - 4}v8" stroke="${INK}" stroke-width="1.4" fill="none"/>` + text(658 + S, y + 4, '1 m') + `<rect x="760" y="${y - 6}" width="16" height="12" fill="rgb(150,196,244)"/>` + text(784, y + 4, 'white water (paler: more air)');
const head = [process.env.TITLE ?? '', ...(process.env.NOTE ?? '').split('|')], top = 62 + 20 * head.length, M0 = 28;
writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" font-family="Helvetica, Arial, sans-serif" width="${1.3 * (W + 2 * M0)}" height="${1.3 * (y + top + 10)}" viewBox="0 0 ${W + 2 * M0} ${y + top + 10}"><rect width="${W + 2 * M0}" height="${y + top + 10}" fill="#ffffff"/><g transform="translate(${M0} 0)">${text(0, 34, head[0], { bold: true, fill: INK, size: 22 })}${head.slice(1).map((l, i) => text(0, 58 + 20 * i, l, { size: 14, fill: INK })).join('')}${KEY(38 + 20 * head.length)}</g><g transform="translate(${M0} ${top})">${body}</g></svg>`);
console.log(out, 'height', y + top);
