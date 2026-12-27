// For moments.mjs --script=... --timed --rounds=0: which draws of a held picture change nothing in it. Every draw is left out by itself (as in draws.js, which prices them) and the picture
// compared with the whole one, point by point; those that change no point are left out together and timed. `few`: draws that change at most so many points are listed too.
const direct = R.renderBufferDirect, seen = new Map(); let skip = new Set(), listing = true;
const own = (o) => o.name || (o.geometry?.type !== 'BufferGeometry' && o.geometry?.type) || o.type;
const nameOf = (object, material) => {
  const t = R.getRenderTarget(), where = t ? `${t.width}x${t.height}` : 'picture'; let up = object, path = own(object);
  while (!object.name && up.parent && up.parent !== H.scene && up.parent.type !== 'Scene' && path.length < 60) { up = up.parent; path = `${own(up)}>${path}`; }
  return `${where} | ${path}${Array.isArray(object.material) ? `#${object.material.indexOf(material)}` : ''} | ${material.name || material.type}${material.transparent ? ' transparent' : ''} | id ${object.id}`;
};
R.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
  const name = nameOf(object, material);
  if (listing) { const all = geometry.index ? geometry.index.count : geometry.attributes.position?.count ?? 0, n = Math.min(all, geometry.drawRange.count, group ? group.count : Infinity), many = object.isInstancedMesh ? object.count : geometry.isInstancedBufferGeometry ? geometry.instanceCount : 1; const e = seen.get(name) ?? { draws: 0, triangles: 0 }; e.draws += 1; e.triangles += object.isPoints ? 0 : (n * many) / 3; seen.set(name, e); }
  if (skip.has(name)) return undefined;
  return direct.call(R, camera, scene, geometry, material, object, group);
};
const out = {}, few = Number(options.few ?? 60);
try {
  const whole = H.pixels(); listing = false; const again = H.differ(whole, H.pixels());
  out.picture = `${seen.size} kinds of draws; two pictures of the same moment differ in ${again.any} points`;
  const none = [], little = [];
  for (const name of seen.keys()) { skip = new Set([name]); const d = H.differ(whole, H.pixels()); if (d.any === 0) none.push(name); else if (d.any <= few) little.push([name, d]); }
  // Left out one by one they change nothing; together they might (two that hide the same thing), so that is looked at as well.
  skip = new Set(none); const all = H.differ(whole, H.pixels()), reads = { with: [], without: [] };
  for (let round = 0; round < 5; round += 1) for (const way of ['with', 'without']) { skip = way === 'with' ? new Set() : new Set(none); H.time(1); reads[way].push(H.time(6)[0]); }
  const middle = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];
  out.together = `${none.length} draws change nothing one by one; all of them left out: ${all.any} points differ (most ${all.most}); ${middle(reads.with).toFixed(2)} ms with, ${middle(reads.without).toFixed(2)} without`;
  const rows = none.map((name) => [name, seen.get(name)]).sort((a, b) => b[1].triangles - a[1].triangles);
  const price = new Map(); for (const [name] of rows.slice(0, 24)) { const v = []; for (let round = 0; round < 3; round += 1) { skip = new Set(); H.time(1); const a = H.time(4)[0]; skip = new Set([name]); H.time(1); v.push(a - H.time(4)[0]); } price.set(name, middle(v)); }
  rows.forEach(([name, e], i) => { out[`unseen ${String(i + 1).padStart(2)}: ${name}`] = `${e.draws} draws, ${(e.triangles / 1000).toFixed(1)}k triangles${price.has(name) ? `, ${price.get(name).toFixed(2)} ms` : ''}`; });
  little.forEach(([name, d]) => { out[`nearly: ${name}`] = `${d.any} points, most ${d.most}; ${(seen.get(name).triangles / 1000).toFixed(1)}k triangles`; });
} finally { R.renderBufferDirect = direct; }
return out;
