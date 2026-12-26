// `moments.mjs --script=`: the surfer's parts under water (the see-through layer) drawn from the simple body, held against today's picture. Dev only.
// Returns both pictures, how many points of the picture differ, and the corners each way has.
const parts = []; H.scene.traverse((o) => { if (o.isMesh || o.isSkinnedMesh) parts.push(o); });
const group = (() => { let g; H.scene.traverse((o) => { if (o.name === 'LOD0') g = o; }); while (g.parent && g.parent !== H.scene) g = g.parent; const own = []; g.traverse((o) => own.push(o)); return new Set(own); })();
const mine = parts.filter((o) => group.has(o)), full = mine.filter((o) => o.visible && o.name !== 'LOD1'), simple = mine.filter((o) => o.name === 'LOD1');
const corners = (list) => list.reduce((n, o) => n + (o.geometry.attributes.position?.count ?? 0), 0);
H.inLayer = (hide, show) => { const was = R.render; R.render = (scene, camera) => { const t = R.getRenderTarget(); if (scene === H.scene || !t?.samples || scene.type !== 'Group') return was(scene, camera);
  const kept = [...hide, ...show].map((o) => [o, o.visible]); for (const o of hide) o.visible = false; for (const o of show) o.visible = true; H.layerHits = (H.layerHits ?? 0) + 1;
  try { was(scene, camera); } finally { for (const [o, v] of kept) o.visible = v; } }; return () => { R.render = was; }; };
H.layerFull = full; H.layerSimple = simple;
H.layerSwap = () => H.inLayer(full.filter((o) => /LOD0|surfwear|Fine$|twist|pony|eyebrow|eyelash|enamel|high-poly/i.test(o.name)), simple);
const before = H.pixels(), again = H.pixels(), shotBefore = H.shot();
const undo = H.layerSwap(); H.layerHits = 0; const after = H.pixels(), shotAfter = H.shot(); undo();
return { names: full.map((o) => `${o.name || o.type} ${o.geometry.attributes.position?.count}`).join(', '), corners: `${corners(full)} today, ${corners(simple)} simple`, hits: H.layerHits, 'two pictures without a change': JSON.stringify(H.differ(before, again)), 'with the simple body': JSON.stringify(H.differ(before, after)), 'today.png': shotBefore, 'simple.png': shotAfter };
