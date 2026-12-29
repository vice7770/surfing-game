// page.mjs <worktree> <built dir> <job.json> : one ride of a recorded wave in the running game, the sea stopped at the named moments and looked at from the game's own camera, from a raised one and from straight above.
// The built page's menu seed is read from ?bendSeed= (one word changed in the built copy, not in the game).
// job: { out, address, size: 'Medium'|'Big', seed, offset, placed, hand: 'stand'|'line', after: [seconds after the pop-up], hour, views: ['front','raised','above','beach'], graphics }
import { readFileSync, writeFileSync } from 'node:fs';
const [, , W, dist, file] = process.argv, job = JSON.parse(readFileSync(file, 'utf8'));
const { launch, sleep } = await import(`${W}/scripts/browser/cdp.mjs`), { serveDist } = await import(`${W}/scripts/browser/dist-server.mjs`);
const address = `?${readFileSync(job.address, 'utf8').trim().replace(/^\?/, '')}&graphics=${job.graphics ?? 'high'}&bendSeed=${job.seed}${job.extra ?? ''}`;
const { origin, close } = await serveDist(dist, { gone: () => false, down: () => false, hold: () => undefined });
const page = await launch({ url: `${origin}build.json`, width: 1440, height: 810, port: job.port ?? 9477, args: ['--mute-audio', '--headless=new', '--hide-scrollbars'] });
for (const name of ['SIGALRM', 'SIGTERM', 'SIGINT']) process.on(name, async () => { console.log(`${job.out}: stopped by ${name}`); await page.close(); close(); process.exit(1); });
const pilot = (job) => {
  const mode = window.breaklinePhysical, h = mode.host, go = h.advance.bind(h);
  const P = window.__pilot = { log: [], stopped: null, next: 0, pop: null, stand: null, seen: false, sprint: false, on: true, trimmed: false, done: false, free: null };
  const clock = () => h.snapshot.status.seaTime - job.offset;
  let retried = !!job.session, asked = false, idle = 0;
  h.advance = (steps, request, reactions) => {
    const t = clock(), ride = h.snapshot.status.ride;
    if (P.stopped !== null) return go(0);
    if (P.pop !== null && P.next < job.after.length && t >= P.pop + job.after[P.next] - 1e-3) { P.stopped = job.after[P.next]; return go(0); }
    const n = Math.min(steps, P.pop === null ? 3 : 1);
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
    return go(n, out);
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
    await page.eval(`(() => { window.__pilot.next += 1; window.__pilot.stopped = null; return true; })()`);
  }
  const log = await page.eval(`JSON.stringify({ pop: window.__pilot.pop, at: window.__pilot.at, stand: window.__pilot.stand, fell: window.__pilot.fell ?? null, first: window.__pilot.log[0], n: window.__pilot.log.length, graphics: document.documentElement.dataset.graphics ?? null, canvas: [...document.querySelectorAll('canvas')].map((c) => c.width + 'x' + c.height) })`);
  writeFileSync(`${job.out}.json`, JSON.stringify({ job, chose, log: JSON.parse(log), said }));
  console.log(`${job.out}: ${log} compute ${said[0]?.compute}`);
} catch (error) {
  console.log(`${job.out}: FAILED ${error.message} ${await page.eval(`JSON.stringify({ page: document.getElementById('app')?.dataset.blPage, p: window.__pilot && { ...window.__pilot, log: window.__pilot.log.slice(-3) }, t: window.breaklinePhysical?.host?.snapshot?.status?.seaTime })`).catch(() => '')}`);
} finally { await page.close(); close(); }
process.exit(0);
