// The light from its small map (`?lightThrift=map`) held against the same light from the mesh's corners, picture by picture (dev only).
//   node docs/research/medium-ocean-2026-12-26/map.mjs <build> <folder> --address=<file> [--what=places,film,glide,walk] [--waves=Medium] [--at=177] [--ride=186] [--film=60] [--port=9790]
// places: the menu's sea, the line-up, a duck dive, under water, a breaking crest, the ride. film: 60 pictures one after another in the game's own camera beside a steep wall, and 60 from a camera
// that stands at a breaking crest. glide: a held sea and a camera that moves on by 7 cm a picture and turns: what swims with the camera shows there alone.
// In motion it asks how the difference between the two changes from one picture to the next: a map that swam, flickered or jumped would show there, the sea's own motion does not.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { sleep } from '../../../scripts/browser/cdp.mjs';
import { complaints, go, hold, inPage, letGo, openMenu, serve } from './page.mjs';

const argv = process.argv.slice(2);
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : 'true']; }));
const [DIR, FOLDER] = argv.filter((a) => !a.startsWith('--')), what = (flags.what ?? 'places,film,glide,walk').split(','), told = {};
mkdirSync(resolve(FOLDER), { recursive: true });
const BASE = flags.base ?? 'filter,baked', at = Number(flags.at ?? 177), rideAt = Number(flags.ride ?? 186), count = Number(flags.film ?? 60);
const server = await serve(DIR), arm = { preset: 'medium', address: `${readFileSync(flags.address, 'utf8').trim()}&mediumLight=on&lightThrift=${BASE},map` };
const save = (file, url) => writeFileSync(join(resolve(FOLDER), file), Buffer.from(url.split(',')[1], 'base64'));
const HELP = `(() => { const H = window.__hold, D = window.breaklineDiagnostics; let now;
  H.way = (map, view) => { if (now !== map) { D.setLightThrift(map ? '${BASE},map' : '${BASE}'); now = map; D.renderView(view); D.renderView(view); } return H.pixels(view); };
  // One picture of a run: the two, how far they are off, and how much of that is new since the picture before.
  H.run = undefined;
  H.pair = (view) => { const a = H.way(true, view), b = H.way(false, view), n = a.length / 4, own = new Int16Array(3 * n), was = H.run?.own, r = { over8: 0, most: 0, newOver8: 0, newMost: 0, newMean: 0 }; let at = -1;
    for (let i = 0; i < n; i += 1) { let off = 0, fresh = 0; for (let k = 0; k < 3; k += 1) { const e = a[4 * i + k] - b[4 * i + k]; own[3 * i + k] = e; off = Math.max(off, Math.abs(e)); if (was) fresh = Math.max(fresh, Math.abs(e - was[3 * i + k])); }
      if (off > 8) r.over8 += 1; if (off > r.most) r.most = off; if (fresh > 8) r.newOver8 += 1; if (fresh > r.newMost) { r.newMost = fresh; at = i; } r.newMean += fresh / n; }
    const w = D.renderer.domElement.width; r.where = [at % w, D.renderer.domElement.height - 1 - Math.floor(at / w)]; H.run = { own }; return r; };
  H.diff = (view, gain = 6) => { const a = H.way(true, view), b = H.way(false, view), w = D.renderer.domElement.width, h = D.renderer.domElement.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h);
    for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) { const p = 4 * (j * w + i), q = 4 * ((h - 1 - j) * w + i); for (let k = 0; k < 3; k += 1) im.data[q + k] = 128 + gain * (a[p + k] - b[p + k]); im.data[q + 3] = 255; } x.putImageData(im, 0, 0); return c.toDataURL('image/jpeg', 0.9); };
  return true; })()`;
const compare = async (page, place, eye = '') => {
  const r = await inPage(page, `H.view = H.camera(); ${eye} if (!H.view) return undefined; const map = H.way(true, H.view), a = H.shot(H.view, 'image/jpeg', 0.92), own = H.way(false, H.view), b = H.shot(H.view, 'image/jpeg', 0.92); return { d: H.differ(map, own), a, b, c: H.diff(H.view) };`);
  if (!r) { console.log(place, 'no camera'); return; }
  told[place] = r.d; save(`${place}-map.jpg`, r.a); save(`${place}-corners.jpg`, r.b); save(`${place}-off.jpg`, r.c);
  console.log(`${place.padEnd(10)} off by more than 2 at ${(100 * r.d.over2 / r.d.points).toFixed(2)} %, more than 8 at ${(100 * r.d.over8 / r.d.points).toFixed(3)} %, most ${r.d.most}, mean ${r.d.mean}`);
};
const stand = (page, second) => inPage(page, `for (const before of [1.8, 0.8]) { await H.until(${second} - before); H.lead = H.face(); if (H.lead) H.put(H.lead); } return H.lead;`);
const film = async (page, name, next, pictures = count) => {
  const rows = [];
  await inPage(page, 'H.run = undefined; return true;');
  for (let k = 0; k < pictures; k += 1) {
    const r = await inPage(page, `const k = ${k}; ${next} return H.pair(H.view);`);
    if (k) rows.push({ k, ...r });
    if (k && r.newMost === Math.max(...rows.map((o) => o.newMost))) save(`${name}-worst.jpg`, await inPage(page, "return H.diff(H.view);"));
  }
  const worst = rows.reduce((a, b) => (b.newMost > a.newMost ? b : a)), most = rows.reduce((a, b) => (b.newOver8 > a.newOver8 ? b : a));
  told[name] = rows;
  console.log(`${name.padEnd(10)} ${rows.length + 1} pictures: off by more than 8 at ${Math.max(...rows.map((r) => r.over8))} points at most (most ${Math.max(...rows.map((r) => r.most))}); new from one picture to the next: mean ${(rows.reduce((s, r) => s + r.newMean, 0) / rows.length).toFixed(4)}, at most ${worst.newMost} (picture ${worst.k}, ${worst.where}), more than 8 at ${most.newOver8} points at most (picture ${most.k})`);
};
try {
  if (what.some((w) => w !== 'walk')) {
    const page = await openMenu(server, arm, { port: Number(flags.port ?? 9790) });
    await page.eval(HELP);
    if (what.includes('places')) { await sleep(1500); await hold(page); await inPage(page, 'return H.until(Math.ceil(H.at() / 60) + 2);'); await compare(page, 'menu'); await letGo(page); }
    await go(page, 'ride', { waves: flags.waves ?? 'Medium' });
    await hold(page);
    await inPage(page, 'await H.step(); return H.until(Math.ceil(H.at() / 60) + 4);');
    if (what.includes('places')) {
      await compare(page, 'lineup');
      await page.keyDown('KeyW'); await inPage(page, 'for (let n = 0; n < 150; n += 1) await H.step(); return true;'); await page.keyUp('KeyW');
      await page.keyDown('KeyS'); await inPage(page, 'for (let n = 0; n < 75; n += 1) await H.step(); return true;'); await compare(page, 'dive');
      await compare(page, 'under', 'const at = D.mode.board.position; H.view = H.view.clone(); H.view.position.set(at.x + 3.2, -1.1, at.z - 2.4); H.view.up.set(0, 1, 0); H.view.lookAt(at.x, at.y + 0.1, at.z); H.view.updateMatrixWorld(true);');
      await page.keyUp('KeyS');
    }
    await stand(page, at);
    // Beside the steep wall, from where the surfer was put on it.
    if (what.includes('film')) await film(page, 'wall', 'await H.step(); H.view = H.camera();');
    await inPage(page, `return H.until(${at});`);
    if (what.includes('places')) await compare(page, 'breaking');
    if (what.includes('places')) await compare(page, 'crest', 'H.view = H.lead && H.crest(H.lead, H.view);');
    if (what.includes('glide')) await film(page, 'glide', 'if (!k) H.first = H.camera().clone(); H.view = H.first.clone(); H.view.position.x += 0.05 * k; H.view.position.z -= 0.05 * k; H.view.rotateOnWorldAxis(H.view.up.clone().set(0, 1, 0), 0.004 * k); H.view.updateMatrixWorld(true);');
    if (what.includes('film')) await film(page, 'crest-60', 'await H.step(); if (!k) { const lead = H.face(); H.held = (lead && H.crest(lead, H.camera())) ?? H.camera(); H.held = H.held.clone(); } H.view = H.held;');
    await stand(page, rideAt); await inPage(page, `return H.until(${rideAt});`);
    if (what.includes('places')) await compare(page, 'ride');
    console.log('said', JSON.stringify(await complaints(page)).slice(0, 600));
    await page.close();
  }
  if (what.includes('walk')) {
    const page = await openMenu(server, arm, { port: Number(flags.port ?? 9790) });
    await page.eval(HELP);
    await go(page, 'walk', { waves: flags.waves ?? 'Medium' });
    await hold(page);
    await inPage(page, 'await H.step(); return H.until(Math.ceil(H.at() / 60) + 6);');
    await compare(page, 'walk');
    // Down at the water, where the see-through wash is most of the picture.
    await compare(page, 'wash', 'H.view = H.view.clone(); H.view.position.set(H.view.position.x, 1.6, H.view.position.z - 14); H.view.rotation.set(0, 0, 0); H.view.lookAt(H.view.position.x + 4, 0, H.view.position.z - 20); H.view.updateMatrixWorld(true);');
    console.log('said', JSON.stringify(await complaints(page)).slice(0, 600));
    await page.close();
  }
} catch (error) { console.log('STOPPED', error.message); } finally { server.close(); writeFileSync(join(resolve(FOLDER), 'map.json'), `${JSON.stringify(told, null, 1)}\n`); }
process.exit(0);
