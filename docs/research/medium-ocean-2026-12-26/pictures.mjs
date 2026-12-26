// One arm of the comparison in pictures (dev only): the same seconds of the same sea at six places, each held picture with the light and, with --both, without it.
//   node docs/research/medium-ocean-2026-12-26/pictures.mjs <build> <folder> --name=light --address=<file> [--add=&mediumLight=on] [--preset=medium] [--graphics={"nativePixelDensity":false}] [--both] [--sameSea] [--waves=Medium] [--places=menu,lineup,dive,under,ride,crest,walk] [--at=177] [--ride-at=186] [--port=9790]
// `--sameSea`: High and Ultra over Medium's 24 waves (page.mjs).
// `--both`: the row "Big-wave light" off for a second picture of the held moment (`<place>-<name>-off.png`): today's Medium.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { sleep } from '../../../scripts/browser/cdp.mjs';
import { complaints, go, hold, inPage, letGo, openMenu, serve } from './page.mjs';

const argv = process.argv.slice(2);
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : 'true']; }));
const [DIR, FOLDER] = argv.filter((a) => !a.startsWith('--'));
mkdirSync(resolve(FOLDER), { recursive: true });
const places = (flags.places ?? 'menu,lineup,dive,under,ride,crest,walk').split(','), at = Number(flags.at ?? 177), rideAt = Number(flags['ride-at'] ?? 186), name = flags.name ?? 'light', notes = {};
const arm = { preset: flags.preset ?? 'medium', graphics: JSON.parse(flags.graphics ?? '{}'), address: readFileSync(flags.address, 'utf8').trim() + (flags.add ?? '') };
const save = (file, url) => writeFileSync(join(resolve(FOLDER), file), Buffer.from(url.split(',')[1], 'base64'));
const server = await serve(DIR);
let page;
/** The held moment, drawn from the game's camera or the crest's. */
const shoot = async (place, eye = '') => {
  const ready = await inPage(page, `H.view = H.camera(); ${eye} return Boolean(H.view);`);
  if (!ready) { notes[place] = 'no camera'; return; }
  save(`${place}-${name}.png`, await inPage(page, 'return H.shot(H.view);'));
  if (flags.both) {
    save(`${place}-${name}-off.png`, await inPage(page, 'await H.light(false); H.shot(H.view); return H.shot(H.view);'));
    // And on again: the same picture as before.
    notes[`${place}, off and on again`] = await inPage(page, 'const S = async () => { const px = H.pixels(H.view); return px; }; await H.light(true); H.shot(H.view); const a = await S(); await H.light(false); H.shot(H.view); await H.light(true); H.shot(H.view); return H.differ(a, await S());');
  }
  notes[place] = await inPage(page, "const s = D.mode.host.snapshot.status, r = s.ride, c = H.view.position; return { sea: +s.seaTime.toFixed(2), phase: r?.phase, duck: r?.duck, camera: [c.x, c.y, c.z].map((v) => +v.toFixed(2)), size: `${D.renderer.domElement.width} x ${D.renderer.domElement.height}` };");
  console.log(place, JSON.stringify(notes[place]), JSON.stringify(notes[`${place}, off and on again`] ?? ''));
};
const end = async () => { const said = await complaints(page); if (said.length) { notes.said = [...(notes.said ?? []), ...said]; console.log('SAID', said.slice(0, 6)); } await page.close(); };
try {
  if (places.some((p) => p !== 'walk')) {
    page = await openMenu(server, arm, { port: Number(flags.port ?? 9790), sameSea: Boolean(flags.sameSea) });
    if (places.includes('menu')) { await sleep(1500); await hold(page); await inPage(page, 'return H.until(Math.ceil(H.at() / 60) + 2);'); await shoot('menu'); await letGo(page); }
    if (places.some((p) => ['lineup', 'dive', 'under', 'ride', 'crest'].includes(p))) {
      await go(page, 'ride', { waves: flags.waves ?? 'Medium' });
      await hold(page);
      console.log('line-up from sea second', await inPage(page, 'await H.step(); return H.at() / 60;'));
      await inPage(page, 'H.start = Math.ceil(H.at() / 60) + 4; return H.until(H.start);');
      if (places.includes('lineup')) await shoot('lineup');
      if (places.includes('dive') || places.includes('under')) {
        await page.keyDown('KeyW'); await inPage(page, 'for (let n = 0; n < 150; n += 1) await H.step(); return true;'); await page.keyUp('KeyW');
        await page.keyDown('KeyS'); await inPage(page, 'for (let n = 0; n < 75; n += 1) await H.step(); return true;'); if (places.includes('dive')) await shoot('dive');
        // The game's camera stays above the water in a dive: one from below, 1.1 m under the still level, 4 m off, looking up at the surfer.
        if (places.includes('under')) await shoot('under', "const at = D.mode.board.position; H.view = H.view.clone(); H.view.position.set(at.x + 3.2, -1.1, at.z - 2.4); H.view.up.set(0, 1, 0); H.view.lookAt(at.x, at.y + 0.1, at.z); H.view.updateMatrixWorld(true);");
        await page.keyUp('KeyS');
      }
      // Put twice on the wave, so that the camera has come near before the second time (moments.mjs --stand).
      const stand = async (second) => { for (const before of [1.8, 0.8]) console.log('face', JSON.stringify(await inPage(page, `await H.until(${second - before}); H.lead = H.face(); if (H.lead) H.put(H.lead); return H.lead;`))); await inPage(page, `return H.until(${second});`); };
      if (places.includes('crest')) { await stand(at); await shoot('crest', 'H.view = H.lead && H.crest(H.lead, H.view);'); }
      if (places.includes('ride')) { await stand(rideAt); await shoot('ride'); }
    }
    await end();
  }
  if (places.includes('walk')) {
    page = await openMenu(server, arm, { port: Number(flags.port ?? 9790), sameSea: Boolean(flags.sameSea) });
    await go(page, 'walk', { waves: flags.waves ?? 'Medium' });
    await hold(page);
    await inPage(page, 'await H.step(); return H.until(Math.ceil(H.at() / 60) + 6);');
    await shoot('walk');
    await end();
  }
} catch (error) { console.log('STOPPED', error.message); await page?.close(); } finally { server.close(); writeFileSync(join(resolve(FOLDER), `notes-${name}.json`), `${JSON.stringify(notes, null, 1)}\n`); }
process.exit(0);
