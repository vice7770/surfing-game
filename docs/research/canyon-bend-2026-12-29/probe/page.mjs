// page.mjs <worktree> <built dir> <job.json> : one ride of a recorded wave in the running game, the sea stopped at the named moments and looked at from the game's own camera, from a raised one and from straight above.
// The built page's menu seed is read from ?bendSeed= (one word changed in the built copy, not in the game).
// job: { out, address, size: 'Medium'|'Big', seed, offset, placed, hand: 'stand'|'line', after: [seconds after the pop-up], hour, views: ['front','raised','above','beach'], graphics }
// With film: { from, to, view, every, eye }: from the last of `after` on, one step of 1/60 s a picture, each written as <out>-film/<nnnn>.jpg (every: only each so many steps; 0: none),
// from the game's own camera or from `eye` [x, y, z, to x, y, z] beside the board, or `at`, the same in the world, standing still; and what the drawn lip does in each step, with the foam's births (<out>.film.json).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const [, , W, dist, file] = process.argv, job = JSON.parse(readFileSync(file, 'utf8'));
const { launch, sleep } = await import(`${W}/scripts/browser/cdp.mjs`), { serveDist } = await import(`${W}/scripts/browser/dist-server.mjs`);
const address = `?${readFileSync(job.address, 'utf8').trim().replace(/^\?/, '')}&graphics=${job.graphics ?? 'high'}&bendSeed=${job.seed}${job.extra ?? ''}`;
const { origin, close } = await serveDist(dist, { gone: () => false, down: () => false, hold: () => undefined });
const page = await launch({ url: `${origin}build.json`, width: job.width ?? 1440, height: job.height ?? 810, port: job.port ?? 9477, args: ['--mute-audio', '--headless=new', '--hide-scrollbars'] });
for (const name of ['SIGALRM', 'SIGTERM', 'SIGINT']) process.on(name, async () => { console.log(`${job.out}: stopped by ${name}`); await page.close(); close(); process.exit(1); });
const pilot = (job) => {
  const mode = window.breaklinePhysical, h = mode.host, go = h.advance.bind(h);
  const P = window.__pilot = { log: [], stopped: null, next: 0, pop: null, stand: null, seen: false, sprint: false, on: true, trimmed: false, done: false, free: null };
  const clock = () => h.snapshot.status.seaTime - job.offset;
  let retried = !!job.session, asked = false, idle = 0;
  h.advance = (steps, request, reactions) => {
    const t = clock(), ride = h.snapshot.status.ride;
    if (P.stopped !== null) return go(0);
    if (P.film) {
      if (steps < 1 || P.got >= P.want) return go(0);
      P.got += 1;
    }
    if (P.pop !== null && P.next < job.after.length && t >= P.pop + job.after[P.next] - 1e-3) { P.stopped = job.after[P.next]; return go(0); }
    const n = Math.min(steps, P.pop === null && !(job.film && retried) ? 3 : 1);
    const idleInput = { paddle: false, popUp: false, steer: 0, retry: false };
    if (!retried) {
      if (t < job.placed - 1 / 120) return go(Math.min(n, Math.max(1, Math.round((job.placed - t) * 60))), idleInput);
      retried = true; return go(1, { ...idleInput, ...(request ?? {}), paddle: false, popUp: false, steer: 0, retry: true });
    }
    idle += 1;
    if (!ride) return go(n, idleInput);
    const f = ride.wave, out = { ...idleInput };
    if (ride.phase === 'prone') {
      if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) P.seen = true;
      const closing = f.crestSpeed - f.speedShoreward;
      if (P.seen && f.valid && f.aheadOfCrest > 0 && closing > 0.5 && f.aheadOfCrest / closing <= 2) P.sprint = true;
      if (P.seen && ride.cue && !asked) { asked = true; P.pop = t; const b = h.snapshot.board; P.at = [+b[0].toFixed(1), +b[2].toFixed(1), +f.faceHeight.toFixed(2)]; out.popUp = true; }
      else out.paddle = !asked && (job.session !== 'waits' || (P.seen && f.valid && f.faceHeight > job.least && f.aheadOfCrest > 0));
      out.sprint = P.sprint && !asked;
    } else if (ride.phase === 'standing') {
      if (P.stand === null) P.stand = t;
      const since = t - P.stand;
      if (['l2', 'r2', 'l2r2'].includes(job.hand)) {
        // As the owner rides (record.ts, `along`).
        const o = h.snapshot.rider[24], round = -o * 180 / Math.PI - 90;
        if (P.on && round >= -45) P.on = false; else if (!P.on && round < -65) P.on = true;
        out.steer = P.on ? -1 : 0;
        if (job.hand !== 'r2') out.crouch = 1; else if (since >= 0.2) out.compress = 1;
        if (job.hand === 'l2r2' && since >= 0.6 && (since - 0.6) % 1 < 0.5) out.compress = 1;
        if (!P.trimmed) { if ((ride.waterSpeed ?? ride.speed) >= 4.4) P.trimmed = true; else out.trim = 1; }
      } else if (job.hand !== 'stand') {
        if (since >= 0.2) out.compress = 1;
        if (!P.trimmed) { if ((ride.waterSpeed ?? ride.speed) >= 4.4) P.trimmed = true; else out.trim = 1; }
        if (job.hand === 'line' && since >= 0.6) {
          // Heading: 0 to the beach, -90 along the wave.
          const o = h.snapshot.rider[24], round = -o * 180 / Math.PI - 90;
          if (P.on && round >= -35) P.on = false; else if (!P.on && round < -60) P.on = true;
          out.steer = P.on ? -1 : 0;
        }
      }
    } else if (ride.phase === 'fallen' && !P.fell) P.fell = t;
    { const b = h.snapshot.board; P.log.push([+t.toFixed(3), ride.phase, +(ride.speed ?? 0).toFixed(2), +b[0]?.toFixed(1), +b[2]?.toFixed(1)]); }
    if (P.pop === null && t > (job.until ?? 1e9)) { P.gaveUp = true; P.stopped = 'none'; }
    const done = go(n, out);
    if (P.eye) {
      const b = h.snapshot.board, k = mode.camera.camera, ease = P.at2 ? 0.08 : 1; P.at2 = P.at2 ?? [b[0], b[2]];
      P.at2 = [P.at2[0] + ease * (b[0] - P.at2[0]), P.at2[1] + ease * (b[2] - P.at2[1])]; const [x, z] = P.still ? [0, 0] : P.at2, e = P.eye;
      k.position.set(x + e[0], e[1], z + e[2]); k.up.set(0, 1, 0); k.lookAt(x + e[3], e[4], z + e[5]); k.updateMatrixWorld();
    }
    return done;
  };
  // What the lip's ribbon holds: for each slice its place along the wave, how much of it is seen, how far its tip lies ahead and how high its edge stands over the water under it.
  P.measure = (points) => {
    const c = mode.spillingCurl, live = mode.liveFoam, mesh = c?.mesh, rib = mesh?.ribbon, out = { t: +clock().toFixed(4), lip: [], drawn: mesh?.mesh.visible ? mesh.mesh.geometry.drawRange.count : 0 };
    if (out.drawn) for (let v = 0; v < rib.vertexCount; v += points) {
      const at = (k, j) => rib.positions[3 * (v + k) + j]; let seen = 0, up = -9;
      for (let k = 0; k < points; k += 1) if (rib.lod[2 * (v + k)] > 0 && rib.alpha[v + k] > 0) { seen += rib.alpha[v + k]; if (rib.alpha[v + k] > 0.1) up = Math.max(up, at(k, 1)); }
      if (seen > 0) out.lip.push([+at(2, 0).toFixed(2), +at(2, 2).toFixed(2), +seen.toFixed(3), +Math.hypot(at(8, 0) - at(2, 0), at(8, 2) - at(2, 2)).toFixed(3), +(up - c.water.contactHeightAt(at(2, 0), at(2, 2))).toFixed(3)]);
    }
    if (live) { const b = live.births; let sum = 0; for (let n = 0; n < 16 * b.fronts; n += 1) if (Number.isFinite(b.front[n])) sum += b.front[n] * (1 + n % 97); out.births = [b.fronts, +sum.toFixed(3)]; }
    return out;
  };
  return true;
};
try {
  await page.send('Page.navigate', { url: `${origin}${address}` });
  await page.waitFor(`document.getElementById('app')?.dataset.blPage === 'menu' && !document.getElementById('game-line')`, 90000);
  await page.click('[data-tile]', 'Surf'); await page.waitFor(`document.getElementById('app').dataset.blPage === 'surf'`, 8000);
  if (await page.eval(`document.querySelector('.bl-title').dataset.spot`) !== 'canyon') { await page.click('.bl-small', 'Next:'); await sleep(600); }
  await page.eval(`[...document.querySelectorAll('#ui button')].find((b) => /^${job.size}/.test(b.textContent.trim()))?.click()`); await sleep(300);
  await page.eval(`[...document.querySelectorAll('#ui button')].find((b) => b.textContent.trim() === ${JSON.stringify(job.hour ?? 'Midday')})?.click()`); await sleep(500);
  const chose = await page.eval(`localStorage.getItem('breakline.surf.v1')`);
  await page.click('.bl-foot .bl-word', 'Paddle out');
  await page.waitFor(`document.getElementById('loading')?.classList.contains('is-hidden') && window.breaklinePhysical?.host?.snapshot.status.ride`, 90000, 20);
  await page.eval(`(${pilot.toString()})(${JSON.stringify(job)})`);
  const shot = async (name) => { const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 93 }); writeFileSync(`${job.out}-${name}.jpg`, Buffer.from(data, 'base64')); };
  const said = [];
  for (const after of job.after) {
    await page.waitFor(`window.__pilot.stopped === ${after}`, 240000, 40); await sleep(500);
    const where = JSON.parse(await page.eval(`(() => { const m = window.breaklinePhysical, h = m.host, b = h.snapshot.board, c = m.camera.camera; return JSON.stringify({ t: h.snapshot.status.seaTime - ${job.offset}, board: [...b.slice(0, 7)], cam: c.position.toArray(), phase: h.snapshot.status.ride?.phase, compute: h.snapshot.status.compute, view: m.camera.view, fov: c.fov }); })()`));
    said.push({ after, ...where });
    const [bx, , bz] = where.board;
    for (const view of job.views ?? ['front', 'raised', 'above']) {
      if (view === 'front') { await shot(`${after}s-front`); continue; }
      const eye = { raised: [bx + 34, 20, bz + 40, bx - 6, 0, bz - 8], above: [bx - 15, 88, bz + 0.5, bx - 15, 0, bz - 6], beach: [bx - 8, 3.5, bz + 26, bx - 8, 1, bz - 10], along: [bx - 45, 6, bz + 12, bx, 1, bz - 6], ...(job.eyes ?? {}) }[view];
      await page.eval(`(() => { const c = window.breaklinePhysical.camera, k = c.camera; c.setView('free'); k.position.set(${eye.slice(0, 3)}); k.up.set(0, 1, 0); k.lookAt(${eye.slice(3)}); k.updateMatrixWorld(); return true; })()`);
      await sleep(700); await shot(`${after}s-${view}`);
      await page.eval(`(() => { window.breaklinePhysical.camera.setView('front'); return true; })()`); await sleep(250);
    }
    if (!job.film || after !== job.after.at(-1)) await page.eval(`(() => { window.__pilot.next += 1; window.__pilot.stopped = null; return true; })()`);
  }
  // price: the picture of the last moment drawn again and again, by turns without and with `?lipThrow=steep` (the switch is read at each draw), each round finished on the card before the clock is read.
  if (job.price) {
    const priced = await page.eval(`(async () => {
      const P = window.__pilot, mode = window.breaklinePhysical, live = mode.liveFoam, up = live.update.bind(live); live.update = (r, s, v) => { P.renderer = r; return up(r, s, v); };
      const frame = () => new Promise((ok) => requestAnimationFrame(ok)); while (!P.renderer) await frame();
      const { renderer } = P, gl = renderer.getContext(), pixel = new Uint8Array(4), curl = mode.spillingCurl, camera = mode.camera.camera, out = { draw: { today: [], steep: [] }, build: { today: [], steep: [] }, drawn: {} };
      const set = (v) => { mode.config.lipThrow = v === 'steep' ? 'steep' : undefined; curl.drawn = undefined; mode.drawCurl(); out.drawn[v] = curl.mesh.mesh.visible ? curl.mesh.mesh.geometry.drawRange.count / 3 : 0; };
      const mid = (list) => { const l = [...list].sort((a, b) => a - b); return [l[l.length >> 2], l[l.length >> 1], l[(3 * l.length) >> 2]].map((v) => +v.toFixed(4)); };
      for (let n = 0; n < ${job.price.rounds ?? 60}; n += 1) {
        for (const v of n % 2 ? ['steep', 'today'] : ['today', 'steep']) {
          set(v); renderer.render(mode.scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
          const t = performance.now(); for (let k = 0; k < 8; k += 1) renderer.render(mode.scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); out.draw[v].push((performance.now() - t) / 8);
          const b = performance.now(); for (let k = 0; k < 40; k += 1) { curl.drawn = undefined; mode.drawCurl(); } out.build[v].push((performance.now() - b) / 40);
        }
        if (n % 5 === 4) await frame();
      }
      const apart = (list) => mid(list.steep.map((v, n) => v - list.today[n]));
      return JSON.stringify({ size: [gl.drawingBufferWidth, gl.drawingBufferHeight], triangles: out.drawn, picture: { today: mid(out.draw.today), steep: mid(out.draw.steep), apart: apart(out.draw) }, build: { today: mid(out.build.today), steep: mid(out.build.steep), apart: apart(out.build) } });
    })()`);
    console.log(`${job.out}: price, ms (a quarter, the middle, three quarters): ${priced}`); writeFileSync(`${job.out}.price.json`, priced);
  }
  if (job.film) {
    const { to, every = 1, at, eye = at, clean = true } = job.film, last = job.after.at(-1), count = Math.round((to - last) * 60), rows = []; mkdirSync(`${job.out}-film`, { recursive: true });
    if (clean) await page.eval(`(() => { const s = document.createElement('style'); s.textContent = '#app > :not(:has(canvas)):not(canvas), #ui, .bl-hud { visibility: hidden !important }'; document.head.append(s); return true; })()`);
    await page.eval(`(() => { const P = window.__pilot; P.want = 0; P.got = 0; P.film = true; P.next += 1; P.stopped = null; P.eye = ${JSON.stringify(eye ?? null)}; P.still = ${!!at}; if (P.eye) window.breaklinePhysical.camera.setView('free');
      const live = window.breaklinePhysical.liveFoam; if (live) { const up = live.update.bind(live); live.update = (r, s, v) => { P.renderer = r; return up(r, s, v); }; } return true; })()`);
    for (let n = 1; n <= count; n += 1) {
      const row = await page.eval(`new Promise((ok) => { const P = window.__pilot; P.want += 1; let c = 0; const look = () => { if (P.got >= P.want && (c += 1) > 1) ok(JSON.stringify(P.measure(${job.points ?? 18}))); else requestAnimationFrame(look); }; requestAnimationFrame(look); })`);
      rows.push(JSON.parse(row));
      if (n % 30 === 0) { const c = await page.eval(`(() => { const P = window.__pilot, l = window.breaklinePhysical.liveFoam; return P.renderer && l ? JSON.stringify(l.count(P.renderer)) : 'null'; })()`); rows.at(-1).pieces = JSON.parse(c); }
      if (every && n % every === 0) { const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: job.film.quality ?? 90 }); writeFileSync(`${job.out}-film/${String(Math.round(n / every)).padStart(4, '0')}.jpg`, Buffer.from(data, 'base64')); }
    }
    writeFileSync(`${job.out}.film.json`, JSON.stringify({ job, rows }));
  }
  const log = await page.eval(`JSON.stringify({ pop: window.__pilot.pop, at: window.__pilot.at, stand: window.__pilot.stand, fell: window.__pilot.fell ?? null, first: window.__pilot.log[0], n: window.__pilot.log.length, graphics: document.documentElement.dataset.graphics ?? null, canvas: [...document.querySelectorAll('canvas')].map((c) => c.width + 'x' + c.height) })`);
  writeFileSync(`${job.out}.json`, JSON.stringify({ job, chose, log: JSON.parse(log), said }));
  console.log(`${job.out}: ${log} compute ${said[0]?.compute}`);
} catch (error) {
  console.log(`${job.out}: FAILED ${error.message} ${await page.eval(`JSON.stringify({ page: document.getElementById('app')?.dataset.blPage, p: window.__pilot && { ...window.__pilot, log: window.__pilot.log.slice(-3) }, t: window.breaklinePhysical?.host?.snapshot?.status?.seaTime })`).catch(() => '')}`);
} finally { await page.close(); close(); }
process.exit(0);
