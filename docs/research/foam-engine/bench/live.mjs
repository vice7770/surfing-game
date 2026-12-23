// live.mjs <discover|look|run|split> [arms off,thin,thick] [rounds] [tag]: what the live pieces of foam cost in the Canyon, Big, High, 1280 x 720, seed 4.
// Every arm sees the same seconds of the same sea from the same cameras, in one page: a ride before the broken crests, then a crest
// at 8 m, then one filling the picture at 5 m; the second round goes through the arms the other way, so `off` is first and last. `discover` writes where the crests go (live-plan.json, made
// once, with the engine), `look` only takes a picture of each place (no timing),
// `split` says where the engine's time goes, PASSES=1 the movement's, VS=<file> what another version of the drawing costs beside this one (read them with live-split.py; they stand a busy machine). PAGE is the dev server, PORT the browser's own.
// Results: live-<tag>.json, read with live.py. The timer also counts other programs' work on the card: only on a quiet machine.
import { spawn, execFileSync } from 'node:child_process'; import { readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs'; import { loadavg } from 'node:os';
const here = new URL('.', import.meta.url).pathname, [,, what = 'run', armsText, roundsText, tag = 'now'] = process.argv;
const page = process.env.PAGE ?? 'http://localhost:5325', port = +(process.env.PORT ?? 9472);
const arms = (armsText ?? (what === 'discover' ? 'thin' : 'off,thin,thick')).split(','), rounds = +(roundsText ?? (what === 'run' ? 2 : 1));
const address = `${readFileSync(`${here}address.txt`, 'utf8').trim()}&diagnostics`;
const url = (arm) => `${page}/?${address}${arm === 'off' ? '' : `&foamEngine=on${arm === 'thin' ? '&foamSlope=0.3' : ''}`}`;
// Before a crest, metres from it (along the beach, up, toward the beach): the films' place at 8 m, and one where foam fills the picture.
const views = { close: { at: [-8, 1.7, 7.3], to: [-1, 0.7, 1.5], fov: 45 }, full: { at: [-1.5, 1.7, 5], to: [0, 1, -1], fov: 60 } };
// What is looked at, one after the other, in the sea's own seconds; the first `settle` of each are not counted.
// One crest after the other of this sea's set, 281 to 367 s; each part ends while its crest still stands.
const parts = [{ name: 'ride', from: 280, to: 311, settle: 4 }, { name: 'close', from: 311, to: 339, settle: 4, view: views.close }, { name: 'full', from: 342, to: 356, settle: 3, view: views.full }];
// The same on a Retina screen, where High draws 1.75 times as dense: 2240 x 1260.
const dense = { name: 'dense', from: 358, to: 367, settle: 3.5, view: views.full, density: 2 };
// DRY=1: a few seconds of each, only to see that everything runs; its numbers say nothing.
if (process.env.DRY) [...parts, dense].forEach((part, n) => { part.from = 280 + 7 * n; part.to = part.from + 7; });
const src = readFileSync(`${here}../../../../scripts/browser/fps-survey.mjs`, 'utf8'), a = src.indexOf('const INSTRUMENT = `') + 19, b = src.indexOf('})();`;', a) + 6;
const INSTRUMENT = new Function('GPU_TIMERS', 'GPU_DIAGNOSTIC', `return ${src.slice(a, b)}`)(true, false).replace('sea: perf.latestSea }', 'sea: window.__arm }').replace('if (false) perf.gpuRows', 'if (true) perf.gpuRows');
if (!INSTRUMENT.includes('sea: window.__arm }') || !INSTRUMENT.includes('if (true) perf.gpuRows')) throw new Error('the instrument has changed');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (v, p) => { if (!v.length) return null; const s = [...v].sort((x, y) => x - y); return +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(2); };
const run = (...c) => { try { return execFileSync(c[0], c.slice(1), { encoding: 'utf8' }); } catch { return ''; } };

async function open(address_) {
  if (await fetch(`http://127.0.0.1:${port}/json`).then(() => true, () => false)) { console.log('PORT BUSY: another bench runs'); process.exit(1); }
  const dir = `${here}chrome-${Date.now()}`;
  const c = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--mute-audio', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${dir}`, `--remote-debugging-port=${port}`, '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--window-size=1280,720', 'about:blank'], { stdio: 'ignore' });
  const close = async () => { c.kill(); await wait(700); try { rmSync(dir, { recursive: true, force: true }); } catch { /* busy */ } };
  for (const sign of ['SIGTERM', 'SIGINT']) process.once(sign, () => { void close().then(() => process.exit(1)); });
  let t; for (let i = 0; i < 80 && !t; i++) { await wait(250); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch { /* not yet */ } }
  const ws = new WebSocket(t.webSocketDebuggerUrl), waiting = new Map(), errors = []; let n = 0; await new Promise((r) => (ws.onopen = r));
  ws.onclose = () => { for (const r of waiting.values()) r({ exceptionDetails: { text: 'page closed' } }); waiting.clear(); };
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { waiting.get(d.id)?.(d.result ?? d.error); waiting.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description?.slice(0, 200)); else if (d.method === 'Runtime.consoleAPICalled' && (d.params.type === 'error' || JSON.stringify(d.params.args).includes('Foam engine:'))) errors.push(d.params.args.map((v) => v.value ?? v.description).join(' ').slice(0, 300)); };
  const send = (method, params = {}) => new Promise((r) => { waiting.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async (e) => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result?.value; };
  const until = async (e, ms) => { for (const end = Date.now() + ms; Date.now() < end; await wait(100)) if (await js(e).catch(() => false)) return; throw new Error(`waited for ${e}`); };
  const click = async (sel, text) => { if (!await js(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify(sel)})].find((x)=>x.textContent.includes(${JSON.stringify(text)})); if(!e) return false; e.click(); return true})()`)) throw new Error(`no ${sel} ${text}`); };
  await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  const high = { renderScale: 1, nativePixelDensity: true, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'rich', caustics: true, sprayMist: true, oceanView: 'far', foam: 'detailed', waterLook: 'rich', particles: 'high', beachDetail: 'high', preset: 'high' };
  const settings = { graphics: high, detected: { preset: 'high', water: 'accurate', lowPerformance: false, adapter: '' }, gameplay: { showTelemetry: true }, seen: { rideHints: true, lowPerformanceNotice: true } };
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(settings))})}catch{};${INSTRUMENT}` });
  await send('Page.navigate', { url: address_ });
  return { send, js, until, click, errors, close };
}

/** Into the water at the Canyon, Big, then the bench's own sea in place of a random one. */
async function paddleOut(p, engine) {
  const on = (s) => p.until(`document.querySelector('#app')?.dataset.screen==='${s}'`, 90000);
  await p.until(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending')`, 90000);
  await p.click('.tile', 'Surf'); await on('surf'); await wait(600); await p.click('.spot-card', 'Canyon'); await wait(300); await p.click('.segmented button', 'Big'); await wait(300); await p.click('.button-primary', 'Paddle out'); await on('ride');
  await p.js(`(async()=>{const {physicalSettingsFor}=await import('/src/game/SurfConditions.ts'); const s=physicalSettingsFor('canyon',{swell:'big',tide:'mid',wind:'calm',time:'midday'},{stage:2,compute:'auto'}); const d=breaklineDiagnostics; d.setTimeOfDay('midday'); await d.start(s,{seed:4},{rider:true});
    const m=d.mode, ad=m.advance.bind(m), up=m.update.bind(m); window.__ride=null; window.__rode=[]; window.__eye=null; let n=0;
    m.advance=(steps,input,r)=>{ const R=window.__ride, sea=m.host?.snapshot?.status.seaTime; if(R&&input){ const next=R[n]; if(next&&sea>=next.at){ m.place(next.place); n++; __rode.push(+sea.toFixed(2)); } input={...input,paddle:false,popUp:false,steer:0,compress:1}; } return ad(steps,input,r); };
    // The camera before a crest: where the plan has it at this moment of the sea.
    m.update=(dt)=>{ const r=up(dt), E=window.__eye, sea=m.host?.snapshot?.status.seaTime; if(E&&sea){ let k=0; while(k<E.path.length-2&&E.path[k+1][0]<=sea) k++; const [t0,z0,w0]=E.path[k],[t1,z1,w1]=E.path[k+1], z=w0===w1?z0+(z1-z0)*Math.min(1,Math.max(0,(sea-t0)/(t1-t0))):z1; const c=m.camera.camera, {at,to,fov}=E.view; c.fov=fov; c.updateProjectionMatrix(); c.position.set(-150+at[0],at[1],z+at[2]); c.lookAt(-150+to[0],to[1],z+to[2]); c.updateMatrixWorld(); } return r; };
    // The engine's own work on this page's processor: its births and its calls, and the white it writes under the pieces.
    window.__own={ms:0,rows:[]}; const own=window.__own, clock=(o,k)=>{ const f=o[k].bind(o); o[k]=(...a)=>{const t=performance.now(); try{return f(...a)}finally{own.ms+=performance.now()-t}}}; clock(m,'drawFoamEngine');
    let was=0; const g=(t)=>{ const s=m.host?.snapshot?.status.seaTime??0; own.rows.push([+s.toFixed(2),+(t-was).toFixed(2),+own.ms.toFixed(3)]); was=t; own.ms=0; if(!window.__splits) window.__arm=+s.toFixed(2); requestAnimationFrame(g)}; requestAnimationFrame(g); })()`);
  if (engine) { await p.until(`breaklineDiagnostics.mode.foamHeadLoad==='ready'`, 60000); await p.js(`(()=>{const w=breaklineDiagnostics.mode.rollerFront.water, f=w.foamTone, own=window.__own; if(f) w.foamTone=(...a)=>{const t=performance.now(); try{return f(...a)}finally{own.ms+=performance.now()-t}}})()`); }
}
const sea = 'breaklineDiagnostics.mode.host.snapshot.status.seaTime';
const look = `(()=>{const d=breaklineDiagnostics,s=d.mode.host.snapshot,c=document.querySelector('canvas');return {canvas:c.width+'x'+c.height,sea:+s.status.seaTime.toFixed(2),compute:s.status.compute,seed:d.mode.config.seed,phase:s.status.ride?.phase??null,fronts:d.mode.liveFoam?.births.fronts??0,slope:d.mode.liveFoam?.motion.forces.slope??null,squares:d.mode.liveFoam?.pieces.mesh.visible?d.mode.liveFoam.pieces.mesh.geometry.instanceCount:0}})()`;
const shot = async (p, name) => writeFileSync(`${here}${name}.jpg`, Buffer.from((await p.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 })).data, 'base64'));
const planFile = `${here}live-plan.json`;

if (what === 'discover') {
  // The broken crests that pass x = -150, four times a second.
  const p = await open(url('thin')), rows = [];
  try {
    await paddleOut(p, true); console.log(JSON.stringify(await p.js(look)));
    for (;;) { const r = await p.js(`(()=>{const s=breaklineDiagnostics.mode.host.snapshot,f=s.foamSections,o=[];for(let i=0;i<s.foamSectionCount;i++){const k=i*36,x=f[k];if(Math.abs(x+150)<6&&f[k+2]>=2&&f[k+2]<=3&&f[k+11]>0.5)o.push([+x.toFixed(1),+f[k+1].toFixed(2),+f[k+11].toFixed(2)])}return {sea:s.status.seaTime,o}})()`); if (r.sea !== rows.at(-1)?.sea) rows.push(r); if (r.sea > dense.to + 3) break; await wait(200); }
    writeFileSync(`${here}live-tracks.json`, JSON.stringify(rows)); console.log(rows.length, 'moments', JSON.stringify(await p.js(look)), 'errors', p.errors.length, p.errors.slice(0, 3));
  } catch (e) { console.log('FAILED', String(e.message).slice(0, 300), p.errors.slice(0, 2)); } finally { await p.close(); }
  process.exit(0);
}

/**
 * Where the engine's time goes: in one page and one sea, half a second each in turn: everything; the pieces' corners only (they are
 * worked out as ever but fill one pixel); no pieces drawn; and their movement stopped too. What loads the card loads all four.
 */
const SPLIT = `(()=>{ const f=breaklineDiagnostics.mode.liveFoam, {mesh}=f.pieces, gl=breaklineDiagnostics.renderer.getContext(), step=f.motion.step.bind(f.motion), before=mesh.onBeforeRender, arms=['all','corners','undrawn','still'];
  let arm='all', next=0, since=0, n=0, bag=[]; mesh.onBeforeRender=(...a)=>{ before.apply(mesh,a); if(arm==='corners'){ gl.enable(gl.SCISSOR_TEST); gl.scissor(0,0,1,1); } }; mesh.onAfterRender=()=>{ if(arm==='corners') gl.disable(gl.SCISSOR_TEST); };
  f.motion.step=(...a)=>{ if(arm!=='still') step(...a); }; window.__splits=true;
  const g=()=>{ const t=performance.now(); if(t>next){ if(!bag.length){ bag=arms.map((v)=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map((v)=>v[1]); if(bag[0]===arm) bag.reverse(); } arm=bag.shift(); next=t+500; since=0; n++; mesh.layers.set(arm==='undrawn'||arm==='still'?9:0); } since++; window.__arm=since>6?arm+':'+n:null; requestAnimationFrame(g) }; requestAnimationFrame(g); })()`;
/** The movement by its passes, no pieces drawn: one of them left out for half a second, and half a second with all between. What it wrote last stays. */
const PASSES = `(()=>{ const f=breaklineDiagnostics.mode.liveFoam, m=f.motion, P=m.pile.passes, sets={water:[P.water],map:[P.face,P.map],count:[P.count],smooth:[P.pile,P.smooth,P.push],free:[m.freePass,m.freeSumPass],move:[m.pass]};
  let arm='base', bag=[], next=0, since=0, n=0; for(const [name,passes] of Object.entries(sets)) for(const pass of passes){ const draw=pass.draw.bind(pass); pass.draw=(...a)=>{ if(arm!==name) draw(...a); }; } f.pieces.mesh.layers.set(9); window.__splits=true;
  const g=()=>{ const t=performance.now(); if(t>next){ if(arm!=='base') arm='base'; else { if(!bag.length) bag=Object.keys(sets).map((v)=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map((v)=>v[1]); arm=bag.shift(); } next=t+500; since=0; n++; } since++; window.__arm=since>6?arm+':'+n:null; requestAnimationFrame(g) }; requestAnimationFrame(g); })()`;
/** Another version of the drawing (VS=/src/.../itsFile.ts, kept beside this one while one works on it) against this one, and no pieces. */
const VERSUS = `(async()=>{ const {FoamPieces:Other}=await import('${process.env.VS}'), m=breaklineDiagnostics.mode, f=m.liveFoam, mine=f.pieces, other=Other.of(mine.asset, m.rollerFront.water.materialUniforms, f.motion), follow=mine.follow.bind(mine); m.scene.add(other.mesh);
  let arm='new', next=0, since=0, n=0, bag=[]; window.__splits=true; mine.follow=(motion,r)=>{ if(arm==='new') follow(motion,r); else mine.show(undefined); if(arm==='old') other.follow(motion,r); else other.show(undefined); };
  const g=()=>{ const t=performance.now(); if(t>next){ if(!bag.length){ bag=['old','new','undrawn'].map((v)=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map((v)=>v[1]); if(bag[0]===arm) bag.reverse(); } arm=bag.shift(); next=t+500; since=0; n++; } since++; window.__arm=since>6?arm+':'+n:null; requestAnimationFrame(g) }; requestAnimationFrame(g); })()`;
const plan = JSON.parse(readFileSync(planFile, 'utf8')), out = [], file = `${here}live-${tag}.json`, began = Date.now();
/** One arm's page: the parts one after the other. */
async function measure(arm, round) {
  const opened = Date.now(), p = await open(url(arm)), rows = [];
  try {
    await paddleOut(p, arm !== 'off'); await p.js(`window.__ride=${JSON.stringify(plan.ride)}`); console.log(`${arm}: ready after ${((Date.now() - opened) / 1000).toFixed(0)} s, sea ${(await p.js(look)).sea}`);
    for (const part of what === 'split' ? parts : [...parts, dense]) {
      await p.until(`${sea}>=${part.from}`, 90000);
      if (part.view) await p.js(`window.__ride=null; window.__eye={view:${JSON.stringify(part.view)},path:${JSON.stringify(plan.path)}}`);
      if (part.density) await p.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: part.density, mobile: false }).then(() => p.js(`breaklineDiagnostics.renderer.setPixelRatio(1.75)`)); // as the page's own `resize` does
      if (what === 'look') { for (const at of part.density ? [4, 8] : part.name === 'full' ? [4, 8, 13] : [8, 16, 24]) { await p.until(`${sea}>=${part.from + at}`, 90000); await shot(p, `look-${arm}-${part.name}-${at}`); console.log(arm, part.name, at, JSON.stringify(await p.js(look)), JSON.stringify(await p.js(`(()=>{const d=breaklineDiagnostics,f=d.mode.liveFoam; if(!f) return null; const c=f.count(d.renderer), e=d.mode.camera.camera.position; return {alive:c.alive,far:c.far,foam:c.foam,asked:c.asked,by:c.byDistance,eye:[e.x,e.y,e.z].map((v)=>+v.toFixed(1))}})()`))); } continue; }
      if (what === 'split' && part === parts[0]) await p.js(process.env.VS ? VERSUS : process.env.PASSES ? PASSES : SPLIT);
      await p.until(`${sea}>=${part.from + part.settle}`, 90000);
      const start = await p.js(look), load = loadavg()[0]; await p.js('__own.rows.length=0; __perf.startSample()');
      const seen = [], end = Date.now() + (part.to - part.from) * 2000; let last = start;
      while (last.sea < part.to && Date.now() < end) { await wait(Math.min(1000, Math.max(50, (part.to - last.sea) * 900))); last = await p.js(look); seen.push(last); }
      const r = await p.js(`(()=>{__perf.sampling=false; return {frames:__perf.frames,own:__own.rows.slice(),snaps:__perf.snapshots,rode:__rode}})()`); await wait(300); r.gpu = await p.js('__perf.gpu.slice()');
      // Counted after the clock has stopped: reading the pieces back is slow.
      const alive = await p.js('(()=>{const d=breaklineDiagnostics,f=d.mode.liveFoam; return f?f.count(d.renderer).alive:0})()');
      const drawn = r.frames.filter((f) => f[1] > 0), wall = r.frames.reduce((s, f) => s + f[0], 0) / 1000, gaps = []; let g = 0, had = false; for (const f of r.frames) { g += f[0]; if (f[1] > 0) { if (had) gaps.push(g); had = true; g = 0; } }
      const s = r.snaps, span = s.length > 1 ? (s.at(-1).wall - s[0].wall) / 1000 : 0, pipe = (p_) => q(s.map((v) => v.pipeline?.total).filter(Number.isFinite), p_);
      const row = { round, arm, part: part.name, seaFrom: start.sea, seaTo: last.sea, gpu50: q(r.gpu, .5), gpu95: q(r.gpu, .95), gpu99: q(r.gpu, .99), gpuN: r.gpu.length, page50: q(drawn.map((f) => f[2]), .5), page95: q(drawn.map((f) => f[2]), .95), own50: q(r.own.map((v) => v[2]), .5), own95: q(r.own.map((v) => v[2]), .95), gap50: q(gaps, .5), gap99: q(gaps, .99), fps: +(drawn.length / wall).toFixed(1), gap95: q(gaps, .95), gapMax: q(gaps, 1), pictures: gaps.length, late: +(100 * gaps.filter((v) => v > 18).length / Math.max(1, gaps.length)).toFixed(2), gpuOver: +(100 * r.gpu.filter((v) => v > 16.7).length / Math.max(1, r.gpu.length)).toFixed(2), seaPace: span ? +((s.at(-1).sea - s[0].sea) / span).toFixed(3) : null, step50: pipe(.5), step95: pipe(.95), draws: q(drawn.map((f) => f[1]), .5), tris: q(drawn.map((f) => f[3]), .5), canvas: [...new Set(seen.map((v) => v.canvas))].join(), compute: start.compute, fronts: q(seen.map((v) => v.fronts), .5), slope: last.slope, alive, rides: r.rode.length, load: +load.toFixed(1), errors: p.errors.length };
      row.gpuRows = await p.js('__perf.gpuRows.filter((r)=>r.sea).map((r)=>[r.sea,+r.ms.toFixed(2)])'); row.gapRows = r.own.filter((v) => v[1] > 18).map((v) => v.slice(0, 2));
      rows.push(row); const { gpuRows: _, gapRows: __, ...short } = row; console.log(JSON.stringify(short)); if (p.errors.length) console.log('  errors', p.errors.slice(0, 2));
    }
  } catch (e) { console.log('FAILED', round, arm, String(e.message).slice(0, 300), p.errors.slice(0, 2)); } finally { await p.close(); }
  return rows;
}
if (what === 'run') console.log(run('pmset', '-g', 'batt').split('\n')[0], '| load', loadavg()[0].toFixed(1), '|', run('git', '-C', here, 'rev-parse', '--short', 'HEAD').trim());
for (let round = 0; round < rounds; round++) for (const arm of round % 2 ? [...arms].reverse() : arms) { out.push(...await measure(arm, round)); if (what !== 'look') writeFileSync(file, JSON.stringify(out, null, 1)); }
console.log('BENCHDONE', ((Date.now() - began) / 60000).toFixed(1), 'minutes'); process.exit(0);
