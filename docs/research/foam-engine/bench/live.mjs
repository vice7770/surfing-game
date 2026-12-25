// live.mjs <discover|look|run|split|rate> [arms off,thin,thick] [rounds] [tag]: what the live pieces of foam cost in the Canyon, Big, High, 1280 x 720, seed 4.
// Every arm sees the same seconds of the same sea from the same cameras, in one page: a ride before the broken crests, then a crest
// at 8 m, then one filling the picture at 5 m; the second round goes through the arms the other way, so `off` is first and last. `discover` writes where the crests go (live-plan.json, made
// once, with the engine), `look` only takes a picture of each place (no timing),
// `split` says where the engine's time goes, PASSES=1 the movement's, VS=<file> what another version of the drawing costs beside this one (read them with live-split.py; they stand a busy machine). PAGE is the dev server, PORT the browser's own.
// ADDRESS=<file>: the game's address, bare or behind the word USUAL; else address.txt. It is said at the start and stands in every result.
// Results: live-<tag>.json, read with live.py. The timer also counts other programs' work on the card: only on a quiet machine.
import { spawn, execFileSync } from 'node:child_process'; import { readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs'; import { loadavg } from 'node:os'; import { createHash } from 'node:crypto';
const here = new URL('.', import.meta.url).pathname, [,, what = 'run', armsText, roundsText, tag = 'now'] = process.argv;
const page = process.env.PAGE ?? 'http://localhost:5325', port = +(process.env.PORT ?? 9472);
const arms = (armsText ?? (what === 'discover' ? 'thin' : 'off,thin,thick')).split(','), rounds = +(roundsText ?? (what === 'run' ? 2 : 1));
// FREE=1: the picture rate is not limited, so the card never rests and runs at its full clock: what the work costs, not what the owner sees.
// OWNER=1: the owner's window, 1512 x 982 at a density of 2, with the sea guard (GUARD=off: without). PARTS=ride,close: only these. AGAIN=2: a page whose sea is slow in the first seconds is started again, so often at most (not with OWNER: there every page begins slow, until the guard has found its size).
const free = !!process.env.FREE, owner = !!process.env.OWNER, [wide, high_, density] = owner ? [1512, 982, 2] : [1280, 720, 1];
const said = readFileSync(process.env.ADDRESS ?? `${here}address.txt`, 'utf8').trim(), game = (/USUAL\s+[^\s?]*\?(\S+)/.exec(said)?.[1] ?? said).replace('&seaGuard=on', '');
// Which game the numbers are of: once they were taken for another one's.
const waves = `${['canyonLine', 'waterMood'].map((k) => `${k}=${new URLSearchParams(game).get(k) ?? 'none'}`).join(' ')} (${createHash('sha1').update(game).digest('hex').slice(0, 8)})`; console.log('the game:', waves);
const address = `${game}&diagnostics${owner && process.env.GUARD !== 'off' ? '&seaGuard=on' : ''}`.replace(/&frameCap=lock/, free ? '' : '$&');
const url = (arm) => `${page}/?${address}${arm === 'off' ? '' : `&foamEngine=on${arm === 'thin' ? '&foamSlope=0.3' : ''}`}`;
// Before a crest, metres from it (along the beach, up, toward the beach): the films' place at 8 m, and one where foam fills the picture.
const views = { close: { at: [-8, 1.7, 7.3], to: [-1, 0.7, 1.5], fov: 45 }, full: { at: [-1.5, 1.7, 5], to: [0, 1, -1], fov: 60 } };
// What is looked at, one after the other, in the sea's own seconds; the first `settle` of each are not counted.
// One crest after the other of this sea's set, 281 to 367 s; each part ends while its crest still stands.
const parts = [{ name: 'ride', from: 280, to: 311, settle: 4 }, { name: 'close', from: 311, to: 339, settle: 4, view: views.close }, { name: 'full', from: 342, to: 356, settle: 3, view: views.full }];
// The same on a Retina screen, where High draws 1.75 times as dense: 2240 x 1260.
const dense = { name: 'dense', from: 358, to: 367, settle: 3.5, view: views.full, density: 2 };
// A crest that fills the picture at the owner's size, only when asked for (PARTS=near): the page loads small, so that its sea is there in time.
const near = { name: 'near', from: 342, to: 356, settle: 4, view: views.full, density: 2, size: [1512, 982] };
// DRY=1: a few seconds of each, only to see that everything runs; its numbers say nothing.
if (process.env.DRY) [...parts, dense].forEach((part, n) => { part.from = 280 + 7 * n; part.to = part.from + 7; });
const src = readFileSync(`${here}../../../../scripts/browser/fps-survey.mjs`, 'utf8'), a = src.indexOf('const INSTRUMENT = `') + 19, b = src.indexOf('})();`;', a) + 6;
const INSTRUMENT = new Function('GPU_TIMERS', 'GPU_DIAGNOSTIC', `return ${src.slice(a, b)}`)(true, false).replace('sea: perf.latestSea }', 'sea: window.__arm }').replace('if (false) perf.gpuRows', 'if (true) perf.gpuRows');
if (!INSTRUMENT.includes('sea: window.__arm }') || !INSTRUMENT.includes('if (true) perf.gpuRows')) throw new Error('the instrument has changed');
const keep = (path, got, space) => writeFileSync(path, JSON.stringify(Array.isArray(got) ? got.map((r) => ({ waves, ...r })) : { waves, ...got }, null, space));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (v, p) => { if (!v.length) return null; const s = [...v].sort((x, y) => x - y); return +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(2); };
const run = (...c) => { try { return execFileSync(c[0], c.slice(1), { encoding: 'utf8' }); } catch { return ''; } };

// Without a limit the page's empty picture loop would keep Chrome so busy while the sea loads that it never starts: sixty a second until `__free`.
const FREELY = 'const raf_=requestAnimationFrame.bind(window); window.requestAnimationFrame=(f)=>window.__free?raf_(f):(setTimeout(()=>raf_(f),15),0);';
async function open(address_) {
  if (await fetch(`http://127.0.0.1:${port}/json`).then(() => true, () => false)) { console.log('PORT BUSY: another bench runs'); process.exit(1); }
  const dir = `${here}chrome-${Date.now()}`;
  const c = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--mute-audio', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${dir}`, `--remote-debugging-port=${port}`, '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', `--window-size=${wide},${high_}`, ...(free ? ['--disable-gpu-vsync', '--disable-frame-rate-limit'] : []), 'about:blank'], { stdio: 'ignore' });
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
  await send('Emulation.setDeviceMetricsOverride', { width: wide, height: high_, deviceScaleFactor: density, mobile: false });
  const high = { renderScale: 1, nativePixelDensity: true, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'rich', caustics: true, sprayMist: true, oceanView: 'far', foam: 'detailed', waterLook: 'rich', particles: 'high', beachDetail: 'high', preset: 'high' };
  if (free) Object.assign(high, { preset: 'custom', frameLimit: 'screen' });
  const settings = { graphics: high, detected: { preset: 'high', water: 'accurate', lowPerformance: false, adapter: '' }, gameplay: { showTelemetry: true }, seen: { rideHints: true, lowPerformanceNotice: true } };
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(settings))})}catch{};${free ? FREELY : ''}${INSTRUMENT}` });
  await send('Page.navigate', { url: address_ });
  return { send, js, until, click, errors, close };
}

/** Into the water at the Canyon, Big, then the bench's own sea in place of a random one. */
async function paddleOut(p, engine) {
  const on = (s) => p.until(`document.querySelector('#app')?.dataset.screen==='${s}'`, 90000).catch(async (e) => { await shot(p, 'stuck'); throw new Error(`${e.message}: ${await p.js(`document.querySelector('#app')?.dataset.screen+' | '+document.querySelector('#loading')?.className+' | '+document.body.innerText.slice(0,200)`)}`); });
  await p.until(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending')`, 240000);
  // The loader's mark breathes for ever: without a limit Chrome draws that as often as it can, and the sea never gets to load.
  if (free) await p.js(`document.head.append(Object.assign(document.createElement('style'),{textContent:'.loading-mark{animation:none!important}'}))`);
  await p.click('.tile', 'Surf'); await on('surf'); await wait(600); await p.click('.spot-card', 'Canyon'); await wait(300); await p.click('.segmented button', 'Big'); await wait(300); await p.click('.button-primary', 'Paddle out'); await on('ride'); if (free && what !== 'rate') await p.js('window.__free=true');
  await p.js(`(async()=>{const {physicalSettingsFor}=await import('/src/game/SurfConditions.ts'); const s=physicalSettingsFor('canyon',{swell:'big',tide:'mid',wind:'calm',time:'midday'},{stage:2,compute:'auto'}); const d=breaklineDiagnostics; d.setTimeOfDay('midday'); await d.start(s,{seed:4},{rider:true});
    const m=d.mode, ad=m.advance.bind(m), up=m.update.bind(m); window.__ride=null; window.__rode=[]; window.__eye=null; let n=0;
    m.advance=(steps,input,r)=>{ const R=window.__ride, sea=m.host?.snapshot?.status.seaTime; if(R&&input){ const next=R[n]; if(next&&sea>=next.at){ m.place(next.place); n++; __rode.push(+sea.toFixed(2)); } input={...input,paddle:false,popUp:false,steer:0,compress:1}; } return ad(steps,input,r); };
    // The camera before a crest: where the plan has it at this moment of the sea.
    m.update=(dt)=>{ const r=up(dt), E=window.__eye, sea=m.host?.snapshot?.status.seaTime; const n_=sea?Math.round((sea-(window.__was??sea))*60):0; window.__was=sea; if(sea&&!window.__splits) window.__arm={s:+sea.toFixed(2),n:n_}; else if(window.__splits&&!window.__hold&&${free}&&n_<1) window.__arm=null; if(E&&sea){ let k=0; while(k<E.path.length-2&&E.path[k+1][0]<=sea) k++; const [t0,z0,w0]=E.path[k],[t1,z1,w1]=E.path[k+1], z=w0===w1?z0+(z1-z0)*Math.min(1,Math.max(0,(sea-t0)/(t1-t0))):z1; const c=m.camera.camera, {at,to,fov}=E.view; c.fov=fov; c.updateProjectionMatrix(); c.position.set(E.x+at[0],at[1],z+at[2]); c.lookAt(E.x+to[0],to[1],z+to[2]); c.updateMatrixWorld(); } return r; };
    // The engine's own work on this page's processor: its births and its calls, and the white it writes under the pieces.
    window.__own={ms:0,rows:[]}; const own=window.__own, clock=(o,k)=>{ const f=o[k].bind(o); o[k]=(...a)=>{const t=performance.now(); try{return f(...a)}finally{own.ms+=performance.now()-t}}}; clock(m,'drawFoamEngine');
    let was=0; const g=(t)=>{ const s=m.host?.snapshot?.status.seaTime??0; own.rows.push([+s.toFixed(2),+(t-was).toFixed(2),+own.ms.toFixed(3)]); was=t; own.ms=0; requestAnimationFrame(g)}; requestAnimationFrame(g); })()`);
  if (engine) { await p.until(`breaklineDiagnostics.mode.liveFoamLoad==='ready'`, 240000).catch(async (e) => { throw new Error(`${e.message}: it is ${await p.js('breaklineDiagnostics.mode.liveFoamLoad')}`); }); await p.js(`(()=>{const w=breaklineDiagnostics.mode.rollerFront.water, f=w.foamTone, own=window.__own; if(f) w.foamTone=(...a)=>{const t=performance.now(); try{return f(...a)}finally{own.ms+=performance.now()-t}}})()`); }
}
const sea = 'breaklineDiagnostics.mode.host.snapshot.status.seaTime';
const look = `(()=>{const d=breaklineDiagnostics,s=d.mode.host.snapshot,c=document.querySelector('canvas'),G=globalThis.breaklineSeaGuard;return {guard:G?JSON.stringify(G.level??null):null,canvas:c.width+'x'+c.height,sea:+s.status.seaTime.toFixed(2),compute:s.status.compute,seed:d.mode.config.seed,phase:s.status.ride?.phase??null,fronts:d.mode.liveFoam?.births.fronts??0,slope:d.mode.liveFoam?.motion.forces.slope??null,squares:d.mode.liveFoam?.pieces.mesh.visible?d.mode.liveFoam.pieces.mesh.geometry.instanceCount:0}})()`;
const shot = async (p, name) => writeFileSync(`${here}${name}.jpg`, Buffer.from((await p.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 })).data, 'base64'));
const planFile = `${here}live-plan.json`;

if (what === 'discover') {
  // The broken crests along the whole beach, four times a second: every 8 m the tallest within 3 m. live-plan.py chooses the place.
  const p = await open(url('thin')), rows = [];
  try {
    await paddleOut(p, true); console.log(JSON.stringify(await p.js(look)));
    for (;;) { const r = await p.js(`(()=>{const s=breaklineDiagnostics.mode.host.snapshot,f=s.foamSections,o=[];for(let i=0;i<s.foamSectionCount;i++){const k=i*14,x=8*Math.round(f[k]/8);if(Math.abs(f[k]-x)<2&&f[k+2]>=2&&f[k+2]<=3&&f[k+13]>0.5)o.push([x,+f[k+1].toFixed(2),+f[k+13].toFixed(2)])}return {sea:s.status.seaTime,o}})()`); if (r.sea !== rows.at(-1)?.sea) rows.push(r); if (r.sea > dense.to + 3) break; await wait(200); }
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
const PASSES = `(()=>{ const f=breaklineDiagnostics.mode.liveFoam, m=f.motion, P=m.pile.passes, sets={water:[P.water],map:[P.face,P.map],count:[P.count],smooth:[P.pile,P.smooth,P.push],move:[m.pass]};
  let arm='base', bag=[], next=0, since=0, n=0; for(const [name,passes] of Object.entries(sets)) for(const pass of passes){ const draw=pass.draw.bind(pass); pass.draw=(...a)=>{ if(arm!==name) draw(...a); }; } f.pieces.mesh.layers.set(9); window.__splits=true;
  const g=()=>{ const t=performance.now(); if(t>next){ if(arm!=='base') arm='base'; else { if(!bag.length) bag=Object.keys(sets).map((v)=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map((v)=>v[1]); arm=bag.shift(); } next=t+500; since=0; n++; } since++; window.__arm=since>6?arm+':'+n:null; requestAnimationFrame(g) }; requestAnimationFrame(g); })()`;
/** Another version of the drawing (VS=/src/.../itsFile.ts, kept beside this one while one works on it) against this one, and no pieces. */
const VERSUS = `(async()=>{ const {FoamPieces:Other}=await import('${process.env.VS}'), m=breaklineDiagnostics.mode, f=m.liveFoam, mine=f.pieces, other=Other.of(mine.asset, m.rollerFront.water.materialUniforms, f.motion), follow=mine.follow.bind(mine); m.scene.add(other.mesh);
  let arm='new', next=0, since=0, n=0, bag=[]; window.__splits=true; mine.follow=(motion,r)=>{ if(arm==='new') follow(motion,r); else mine.show(undefined); if(arm==='old') other.follow(motion,r); else other.show(undefined); };
  const g=()=>{ const t=performance.now(); if(t>next){ if(!bag.length){ bag=['old','new','undrawn'].map((v)=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map((v)=>v[1]); if(bag[0]===arm) bag.reverse(); } arm=bag.shift(); next=t+500; since=0; n++; } since++; window.__arm=since>6?arm+':'+n:null; requestAnimationFrame(g) }; requestAnimationFrame(g); })()`;
/**
 * The price of every pass by itself: the sea is held still, so nothing else works on the card, and each pass is drawn forty times into the
 * place it is always drawn into, and waited for. Round after round in another order; the middle of the rounds, ms a time.
 */
const PRICES = (rounds) => `(async()=>{ const m=breaklineDiagnostics.mode, f=m.liveFoam, r=breaklineDiagnostics.renderer, gl=r.getContext(), P=f.motion.pile.passes, wait=(ms)=>new Promise((k)=>setTimeout(k,ms));
  const camera=m.camera.camera, Scene=m.scene.constructor, passes={...P,move:f.motion.pass}, calls={}, shade=f.pieces.pile?.shade; if(shade) passes.shade=shade.pass;
  for(const [name,pass] of Object.entries(passes)){ const draw=pass.draw; pass.draw=function(...a){ calls[name]=a; return draw.apply(this,a); }; pass.__draw=draw; }
  const mesh=f.pieces.mesh, before_=mesh.onBeforeRender; let home=null; mesh.onBeforeRender=(...a)=>{ home=r.getRenderTarget(); before_.apply(mesh,a); };
  for(let i=0;i<200&&Object.keys(calls).length<Object.keys(passes).length;i++) await wait(50); window.__hold=true; await wait(500);
  if(!calls.move) throw new Error('the pieces were not moved meanwhile: '+Object.keys(calls)); const jobs={nothing:()=>{}}; for(const [name,pass] of Object.entries(passes)) if(calls[name]) jobs[name]=name==='move'?()=>pass.__draw(r,f.motion.state.target,calls.move[2]):()=>pass.__draw(...calls[name]);
  const drawn=(mesh)=>{ const s=new Scene(); s.environment=m.scene.environment; s.children.push(mesh); s.matrixWorldAutoUpdate=false; return ()=>{ r.setRenderTarget(home); r.render(s,camera); }; };
  const pieces={now:f.pieces}; ${process.env.VS ? `{ const {FoamPieces:Other}=await import('${process.env.VS}'); pieces.other=Other.of(f.pieces.asset,m.rollerFront.water.materialUniforms,f.motion); pieces.other.show(f.motion.state.uniforms.foamPlace.value,f.motion.state.uniforms.foamMove.value); }` : ''}
  for(const [name,p] of Object.entries(pieces)){ const go=drawn(p.mesh); jobs['pieces '+name]=go; jobs['corners '+name]=()=>{ gl.enable(gl.SCISSOR_TEST); gl.scissor(0,0,1,1); go(); gl.disable(gl.SCISSOR_TEST); }; }
  // The whole picture as the game draws it, with and without them: here the water hides what lies behind it. Dear, so only ten times.
  const whole=(name)=>()=>{ mesh.visible=name==='now'; if(pieces.other) pieces.other.mesh.visible=name==='other'; r.setRenderTarget(home); r.autoClear=true; r.render(m.scene,camera); r.autoClear=false; mesh.visible=true; if(pieces.other) pieces.other.mesh.visible=true; }; jobs['picture without']=whole(''); for(const name of Object.keys(pieces)) jobs['picture '+name]=whole(name); if(pieces.other) m.scene.add(pieces.other.mesh);
  const own=mesh.material, wear=(mat,go)=>()=>{ mesh.material=mat; window.__shape(mat); go(); mesh.material=own; window.__shape(own); }; for(const [name,mat] of Object.entries(window.__versions??{})) for(const kind of ['pieces','corners','picture']) jobs[kind+' '+name]=wear(mat,jobs[kind+' now']);
  const auto=r.autoClear, target=r.getRenderTarget(), rows={}; const before=f.count(r).alive, bad={}; while(gl.getError()); r.autoClear=false; for(const [name,job] of Object.entries(jobs)){ job(); const e=gl.getError(); if(e) bad[name]=e; } await wait(300);
  // The card works out only the last of several opaque passes into one place: a tiny other one stands between them.
  const tiny=new (f.motion.state.present.constructor)(1,1);
  // Nothing else may be drawn meanwhile: the page's own pictures wait.
  const raf=window.requestAnimationFrame, later=[]; window.requestAnimationFrame=(g)=>{ later.push(g); return 0; }; await wait(100);
  const port=new MessageChannel(), turn=()=>new Promise((k)=>{ port.port1.onmessage=k; port.port2.postMessage(0); });
  const done=async()=>{ const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0); gl.flush(); while(gl.clientWaitSync(sync,0,0)===gl.TIMEOUT_EXPIRED) await turn(); gl.deleteSync(sync); };
  for(let n=0;n<${rounds};n++) for(const name of Object.keys(jobs).filter((v)=>!window.__versions||/^(nothing|move|shade|pieces|corners|picture)/.test(v)).map((v)=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map((v)=>v[1])){ r.setRenderTarget(home); r.clear(false,true,false); await done(); const K=name.startsWith('picture')?10:40, t=performance.now(); for(let k=0;k<K;k++){ jobs[name](); r.setRenderTarget(tiny); r.clear(true,false,false); r.setRenderTarget(null); } await done(); (rows[name]??=[]).push((performance.now()-t)/K); }
  // Does the card slow down when it may rest? One step of the movement, and one whole picture: straight after the last, after a rest, and after as long with other work.
  const timer=gl.getExtension('EXT_disjoint_timer_query_webgl2'), rest={}; const works={step:()=>{ for(const name of Object.keys(passes)) if(name!=='shade') jobs[name]?.(); },picture:jobs['picture now']};
  const gaps={straight:async()=>{},rested:()=>wait(14),busy:async()=>{ const end=performance.now()+14; while(performance.now()<end){ for(let k=0;k<4;k++){ jobs.move(); r.setRenderTarget(tiny); r.clear(true,false,false); } await done(); } }};
  if(timer) for(let n=0;n<4;n++) for(const [work,go] of Object.entries(works)) for(const [gap,pause] of Object.entries(gaps)){ const asked=[]; for(let k=0;k<20;k++){ await pause(); const query=gl.createQuery(); gl.beginQuery(timer.TIME_ELAPSED_EXT,query); go(); gl.endQuery(timer.TIME_ELAPSED_EXT); await done(); asked.push(query); } await wait(20); for(const query of asked.slice(4)){ if(gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)) (rest[work+' '+gap]??=[]).push(gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6); gl.deleteQuery(query); } }
  bad.rest=Object.fromEntries(Object.entries(rest).map(([k,v])=>{ v.sort((a,b)=>a-b); return [k,v.length+' times: '+v[v.length>>1].toFixed(2)+' ms ('+v[v.length>>2].toFixed(2)+' to '+v[(3*v.length)>>2].toFixed(2)+')']; }));
  r.info.autoReset=false; r.info.reset(); r.setRenderTarget(null); jobs['pieces now'](); bad.triangles=r.info.render.triangles; r.info.autoReset=true; bad.home=home?home.width+'x'+home.height+' '+home.samples+' samples, type '+home.texture.type:'canvas'; mesh.onBeforeRender=before_; tiny.dispose(); if(pieces.other){ m.scene.remove(pieces.other.mesh); pieces.other.mesh.visible=true; } window.requestAnimationFrame=raf; for(const g of later) raf(g);
  r.autoClear=auto; r.setRenderTarget(target); const mid=(v)=>v.sort((a,b)=>a-b)[v.length>>1]; const out=Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,[+mid(v).toFixed(3),+v[v.length>>2].toFixed(3),+v[(3*v.length)>>2].toFixed(3)]]));
  for(const pass of Object.values(passes)){ delete pass.draw; } window.__hold=false; return {out,bad,count:before+' before, '+f.count(r).alive+' after',lost:gl.isContextLost(),calls:Object.keys(calls).length,canvas:r.domElement.width+'x'+r.domElement.height}; })()`;
/**
 * VERSIONS=1: the drawing with one thing left out each, to see what it costs: the light's sums, the second sheet, that sheet where there is
 * no foam (`late`), and with BOXES=<file> the empty rim of the squares (`box`). Each is the drawn material with a few words changed.
 */
const VERSIONS = `(()=>{ const mesh=breaklineDiagnostics.mode.liveFoam.pieces.mesh, own=mesh.material, before=own.onBeforeCompile, key=own.customProgramCacheKey;
  const boxes=${process.env.BOXES ? readFileSync(process.env.BOXES, 'utf8') : 'null'}, table=(b)=>'vec4[ '+b.length+' ]( '+b.map((v)=>'vec4( '+v.map((x)=>x.toFixed(3)).join(', ')+' )').join(', ')+' )';
  // Only the part of the square that has foam: a box a form, wider for the small sizes of the sheet; a handful of flecks fills it all.
  const box=!boxes?[]:[['v','float fpHash( float n )','const vec4 fpNear[ '+boxes.near.length+' ] = '+table(boxes.near)+'; const vec4 fpFar[ '+boxes.far.length+' ] = '+table(boxes.far)+';\\nfloat fpHash( float n )'],['v','vFpIn = corner;','if ( ! spray ) { float fpSize_ = log2( 64.0 / max( radius * projectionMatrix[ 1 ][ 1 ] / fpAway * 0.5 * fpScreen.w, 0.5 ) ); vec4 b = fpSize_ <= 1.0 ? fpNear[ int( cell ) ] : fpSize_ <= 3.0 ? fpFar[ int( cell ) ] : vec4( -1.0, 1.0, -1.0, 1.0 ); corner = 0.5 * ( corner * ( b.yw - b.xz ) + vec2( fract( own * 23.0 ) < 0.5 ? -1.0 : 1.0, 1.0 ) * ( b.xz + b.yw ) ); }\\nvFpIn = corner;']];
  // The light where the whole square's corners are, as today, laid over what is left of it: three reads a corner in place of one.
  const same=['v',/vec3 world = fpPlace[\\s\\S]*?vFpThrough = [^;]*;/,(all)=>'vec3 fpL_ = vec3( 0.0 ); vec2 fpT_ = vec2( 0.0 );\\nfor ( int k_ = 0; k_ < 3; k_ ++ ) {\\nbool low_ = corner.x >= corner.y; vec2 c_ = k_ == 0 ? vec2( -1.0 ) : k_ == 1 ? vec2( 1.0 ) : low_ ? vec2( 1.0, -1.0 ) : vec2( -1.0, 1.0 );\\nfloat w_ = k_ == 0 ? 0.5 * ( 1.0 - max( corner.x, corner.y ) ) : k_ == 1 ? 0.5 * ( 1.0 + min( corner.x, corner.y ) ) : 0.5 * abs( corner.x - corner.y );\\nvec2 off = radius * ( c_.x * out_ * along + c_.y / out_ * vec2( - along.y, along.x ) );\\n'+all+'\\nfpL_ += w_ * vFpLight; fpT_ += w_ * vec2( vFpThrough, vFpFoot );\\n}\\nvFpLight = fpL_; vFpThrough = fpT_.x; vFpFoot = fpT_.y;'];
  // Six corners a piece, round what there is of its form.
  const cuts=(b)=>'vec2[ '+6*b.length+' ]( '+b.flat().map((v)=>'vec2( '+v[0].toFixed(3)+', '+v[1].toFixed(3)+' )').join(', ')+' )';
  const cut=!boxes?.cutNear?[]:[['v','gl_VertexID / 4','gl_VertexID / 6'],['v','float fpHash( float n )','const vec2 fpNear[ '+6*boxes.cutNear.length+' ] = '+cuts(boxes.cutNear)+'; const vec2 fpFar[ '+6*boxes.cutFar.length+' ] = '+cuts(boxes.cutFar)+';\\nfloat fpHash( float n )'],['v','vFpIn = corner;','int fpId = gl_VertexID % 6; float fpSize_ = log2( 64.0 / max( radius * projectionMatrix[ 1 ][ 1 ] / fpAway * 0.5 * fpScreen.w, 0.5 ) ); if ( spray || fpSize_ > 3.0 ) corner = fpId == 0 ? vec2( -1.0 ) : fpId == 1 ? vec2( 1.0, -1.0 ) : fpId == 2 ? vec2( 1.0 ) : vec2( -1.0, 1.0 ); else { float f_ = fract( own * 23.0 ) < 0.5 ? -1.0 : 1.0; int n_ = 6 * int( cell ) + ( f_ < 0.0 ? 5 - fpId : fpId ); corner = ( fpSize_ <= 1.0 ? fpNear[ n_ ] : fpFar[ n_ ] ) * vec2( f_, 1.0 ); }\\nvFpIn = corner;']];
  // The sky's light is one value for the whole picture: here a fixed number, as SKY read it.
  const sky=!window.__sky?[]:[['f','fpSky = getIBLIrradiance( normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) );','fpSky = vec3( '+window.__sky.map((v)=>v.toPrecision(9)).join(', ')+' );']];
  const ownG=mesh.geometry, many=(Math.max(...ownG.index.array)+1)/4, six=new ownG.constructor(); six.setIndex(new ownG.index.constructor(new Uint16Array(Array.from({length:many},(_,n)=>[0,1,2,0,2,3,0,3,4,0,4,5].map((k)=>6*n+k)).flat()),1));
  // The second sheet is read only where there is foam.
  const late=[['f','vec4 fpB = textureLod( fpSheetB, fpUv, fpLevel );','vec4 fpB = vec4( 0.0 );'],['f','fpB = mix( fpB, textureLod( fpSheetB, fpOn, fpLevel ), vFpNext.x );',''],['f','if ( fpCover < 0.05 ) discard;','if ( fpCover < 0.05 ) discard; else { fpB = textureLod( fpSheetB, fpUv, fpLevel ); if ( vFpNext.x > 0.0 ) fpB = mix( fpB, textureLod( fpSheetB, fpUv + vec2( 0.0, 0.25 ), fpLevel ), vFpNext.x ); }']];
  const list={'no light':[['f','outgoingLight = diffuseColor.rgb','outgoingLight = vec3( 0.3 ); vec3 fpLeft = diffuseColor.rgb']],'one sheet':[['f','vec4 fpB = textureLod( fpSheetB, fpUv, fpLevel );','vec4 fpB = vec4( 0.5 );'],['f','fpB = mix( fpB, textureLod( fpSheetB, fpOn, fpLevel ), vFpNext.x );','']],late,...(boxes?{box,'box same':[...box,same],'box late':[...box,...late]}:{}),...(cut.length?{cut,'cut same':[...cut,same]}:{}),...(sky.length?{'sky once':sky,'box and sky':[...box,same,...sky]}:{})}, out={}; const only=${JSON.stringify(process.env.ONLY?.split(',') ?? null)}; if(only) for(const k of Object.keys(list)) if(!only.includes(k)) delete list[k];
  for(const [name,changes] of Object.entries(list)){ const m=out[name]=own.clone(); m.onBeforeCompile=(shader,...a)=>{ before.call(own,shader,...a); for(const [where,from,to] of changes){ const part=where==='v'?'vertexShader':'fragmentShader'; if(from instanceof RegExp?!from.test(shader[part]):shader[part].split(from).length!==2) throw new Error('version '+name+' does not fit'); shader[part]=shader[part].replace(from,typeof to==='function'?to:()=>to); } }; m.customProgramCacheKey=()=>key.call(own)+' '+name; m.userData.six=name.startsWith('cut'); }
  window.__shape=(mat)=>{ const g=mat.userData.six?six:ownG; g.instanceCount=ownG.instanceCount; mesh.geometry=g; };
  return window.__versions=out; })()`;
/** The sky's light as every pixel of the pieces works it out by itself: read back from a picture that shows nothing else. */
const SKY = `(()=>{ const m=breaklineDiagnostics.mode, f=m.liveFoam, r=breaklineDiagnostics.renderer, mesh=f.pieces.mesh, own=mesh.material, w=r.domElement.width, h=r.domElement.height, mat=own.clone(), before=own.onBeforeCompile;
  mat.onBeforeCompile=(shader,...a)=>{ before.call(own,shader,...a); const line='float fpAll = dot( fpSun + fpSky, fpWeigh );'; if(shader.fragmentShader.split(line).length!==2) throw new Error('the sky does not fit'); shader.fragmentShader=shader.fragmentShader.replace('void main() {','vec3 fpSeen_ = vec3( 0.0 );\\nvoid main() {').replace(line,line+' fpSeen_ = fpSky;').replace(/\\}\\s*$/,'gl_FragColor = vec4( fpSeen_, 1.0 ); }'); }; mat.customProgramCacheKey=()=>'foam-sky'; Object.assign(mat,{alphaToCoverage:false,blending:0});
  const target=new (f.motion.state.present.constructor)(w,h,{type:1015}), scene=new (m.scene.constructor)(), held=r.getRenderTarget(), auto=r.autoClear, clear=r.getClearColor(own.color.clone()), alpha=r.getClearAlpha(); scene.environment=m.scene.environment; scene.children.push(mesh); scene.matrixWorldAutoUpdate=false;
  mesh.material=mat; r.setRenderTarget(target); r.setClearColor(0,0); r.autoClear=true; r.render(scene,m.camera.camera); mesh.material=own; r.autoClear=auto; r.setClearColor(clear,alpha); const px=new Float32Array(w*h*4); r.readRenderTargetPixels(target,0,0,w,h,px); r.setRenderTarget(held); target.dispose(); mat.dispose();
  const seen=new Map(); for(let i=0;i<px.length;i+=4) if(px[i+3]===1){ const k=[px[i],px[i+1],px[i+2]].join(); seen.set(k,(seen.get(k)??0)+1); } const all=[...seen].sort((a,b)=>b[1]-a[1]); if(!all.length) throw new Error('no foam to read the sky from'); window.__sky=all[0][0].split(',').map(Number); return {sky:window.__sky,different:all.length,most:all[0][1],next:all.slice(1,3)}; })()`;
/** How far a version's picture is from the drawn one: the share of the foam's pixels that are off by more than 5 and 12 %, and the drawn one against itself. */
const APART = `(()=>{ const m=breaklineDiagnostics.mode, f=m.liveFoam, r=breaklineDiagnostics.renderer, mesh=f.pieces.mesh, own=mesh.material, w=r.domElement.width, h=r.domElement.height, held=r.getRenderTarget(), auto=r.autoClear, target=new (f.motion.state.present.constructor)(w,h,{type:1015});
  const take=(mat,shown=true)=>{ mesh.material=mat; window.__shape(mat); mesh.visible=shown; r.setRenderTarget(target); r.autoClear=true; r.render(m.scene,m.camera.camera); const px=new Float32Array(w*h*4); r.readRenderTargetPixels(target,0,0,w,h,px); mesh.material=own; window.__shape(own); mesh.visible=true; return px; };
  const now=take(own), none=take(own,false), foam=[]; for(let i=0;i<now.length;i+=4) if(Math.abs(now[i+1]-none[i+1])>0.02*Math.max(now[i+1],none[i+1],1e-3)) foam.push(i+1);
  const out={foamShare:+(foam.length/(w*h)).toFixed(3)}; for(const [name,mat] of Object.entries({itself:own,...window.__versions})){ const px=take(mat); let a=0,b=0; for(const i of foam){ const d=Math.abs(px[i]-now[i])/Math.max(px[i],now[i],1e-3); if(d>0.05) a++; if(d>0.12) b++; } out[name]=[+(100*a/foam.length).toFixed(2),+(100*b/foam.length).toFixed(2)]; }
  r.setRenderTarget(held); r.autoClear=auto; target.dispose(); return out; })()`;
/** How many pieces lie over each other in a pixel that shows any: with their empty corners (all that is worked out), and only where they are foam. */
const LAYERS = (version) => `(()=>{ const m=breaklineDiagnostics.mode, f=m.liveFoam, r=breaklineDiagnostics.renderer, mesh=f.pieces.mesh, drawn=mesh.material, own=${version ? `window.__versions['${version}']` : 'drawn'}, w=r.domElement.width, h=r.domElement.height; const count=own.clone(), before=own.onBeforeCompile;
  count.onBeforeCompile=(shader,...a)=>{ before.call(own,shader,...a); shader.fragmentShader=shader.fragmentShader.replace('void main() {','float fpKept_=1.0;\\nvoid main() {').replace(/discard;/g,'fpKept_=0.0;').replace(/\\}\\s*$/,'gl_FragColor=vec4(1.0,fpKept_,0.0,1.0); }'); }; count.customProgramCacheKey=()=>'foam-layers ${version ?? ''}';
  Object.assign(count,{alphaToCoverage:false,depthTest:false,depthWrite:false,transparent:true,blending:5,blendSrc:201,blendDst:201,blendSrcAlpha:201,blendDstAlpha:201});
  const target=new (f.motion.state.present.constructor)(w,h,{type:1015}), scene=new (m.scene.constructor)(), held=r.getRenderTarget(), auto=r.autoClear, clear=r.getClearColor(own.color.clone()), alpha=r.getClearAlpha(); scene.environment=m.scene.environment; scene.children.push(mesh); scene.matrixWorldAutoUpdate=false;
  mesh.material=count; window.__shape?.(own); r.setRenderTarget(target); r.setClearColor(0,0); r.autoClear=true; r.render(scene,m.camera.camera); mesh.material=drawn; window.__shape?.(drawn); r.autoClear=auto; r.setClearColor(clear,alpha); const px=new Float32Array(w*h*4); r.readRenderTargetPixels(target,0,0,w,h,px); r.setRenderTarget(held); target.dispose(); count.dispose();
  const all=[],kept=[]; let a=0; for(let i=0;i<px.length;i+=4){ a+=px[i]; if(px[i+1]>0){ all.push(px[i]); kept.push(px[i+1]); } } const at=(v,q)=>v.sort((x,y)=>x-y)[Math.floor(q*(v.length-1))], mean=(v)=>+(v.reduce((x,y)=>x+y,0)/Math.max(1,v.length)).toFixed(1);
  return { screenWithFoam:+(all.length/(w*h)).toFixed(2), workedOutPerPixel:{mean:mean(all),half:at(all,.5),most95:at(all,.95),max:at(all,1)}, foamPerPixel:{mean:mean(kept),half:at(kept,.5),most95:at(kept,.95),max:at(kept,1)}, workedOutInAllMillions:+(a/1e6).toFixed(2) }; })()`;
/**
 * The page's own pictures over a sea held still: half a second of each version, of no pieces, and with one step of the movement in every
 * picture (`moved`: as in the game; all others are drawn but not moved), and after each half a second as they are.
 */
const FRAMES = `(()=>{ const f=breaklineDiagnostics.mode.liveFoam, pieces=f.pieces, mesh=pieces.mesh, own=mesh.material, follow=pieces.follow, others=[...Object.keys(window.__versions),'none','moved']; let arm='base', next=0, since=0, n=0, bag=[]; window.__hold=true; window.__splits=true;
  pieces.follow=(m,r)=>{ mesh.material=own; if(arm==='moved') m.step(r,f.time,f.thrown,0,{x:m.from.x,y:m.from.y,z:m.from.z,w:m.from.w},{fresh:'same'}); follow.call(pieces,m,r); mesh.layers.set(arm==='none'?9:0); mesh.material=window.__versions[arm]??own; };
  const g=()=>{ if(!window.__splits){ delete pieces.follow; mesh.layers.set(0); mesh.material=own; window.__hold=false; return; } const t=performance.now(); if(t>next){ if(!bag.length) bag=others.map((v)=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).flatMap((v)=>[v[1],'base']); arm=bag.shift(); next=t+500; since=0; n++; } since++; window.__arm=since>6?arm+':'+n:null; requestAnimationFrame(g) }; requestAnimationFrame(g); })()`;
/** The page's own pictures over a sea held still: as they are, with one step of the movement in each, and without the pieces. The frame timer without the sea beside it. */
const HELD = `(()=>{ const f=breaklineDiagnostics.mode.liveFoam, pieces=f.pieces, follow=pieces.follow; let arm='base', next=0, since=0, n=0, bag=[]; window.__hold=true; window.__splits=true;
  pieces.follow=(m,r)=>{ if(arm==='steps') m.step(r,f.time,f.thrown,0,{x:m.from.x,y:m.from.y,z:m.from.z,w:m.from.w},{fresh:'same'}); follow.call(pieces,m,r); pieces.mesh.layers.set(arm==='undrawn'?9:0); };
  const g=()=>{ if(!window.__splits){ delete pieces.follow; pieces.mesh.layers.set(0); window.__hold=false; return; } const t=performance.now(); if(t>next){ if(!bag.length){ bag=['base','steps','undrawn'].map((v)=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map((v)=>v[1]); if(bag[0]===arm) bag.reverse(); } arm=bag.shift(); next=t+500; since=0; n++; } since++; window.__arm=since>6?arm+':'+n:null; requestAnimationFrame(g) }; requestAnimationFrame(g); })()`;
const plan = JSON.parse(readFileSync(planFile, 'utf8')), out = [], file = `${here}live-${tag}.json`, began = Date.now();
/** One arm's page: the parts one after the other. */
async function measure(arm, round, again = owner ? 0 : +(process.env.AGAIN ?? 0)) {
  const opened = Date.now(), p = await open(url(arm)), rows = [];
  try {
    await paddleOut(p, arm !== 'off'); await p.js(`window.__ride=${JSON.stringify(plan.ride)}`); console.log(`${arm}: ready after ${((Date.now() - opened) / 1000).toFixed(0)} s, sea ${(await p.js(look)).sea}`);
    for (const part of (what === 'split' || free || owner ? parts : [...parts, dense]).concat(process.env.PARTS ? near : []).filter(({ name }) => !process.env.PARTS || process.env.PARTS.split(',').includes(name))) {
      await p.until(`${sea}>=${part.from}`, 240000);
      if (part.view) await p.js(`window.__ride=null; window.__eye={x:${plan.x ?? -150},view:${JSON.stringify(part.view)},path:${JSON.stringify(plan.path)}}`);
      if (part.density) await p.send('Emulation.setDeviceMetricsOverride', { width: part.size?.[0] ?? 1280, height: part.size?.[1] ?? 720, deviceScaleFactor: part.density, mobile: false }).then(() => p.js(`breaklineDiagnostics.renderer.setPixelRatio(1.75)`)); // as the page's own `resize` does
      if (what === 'look') { for (const at of part.density ? [4, 8] : part.name === 'full' ? [4, 8, 13] : [8, 16, 24]) { await p.until(`${sea}>=${part.from + at}`, 90000); await shot(p, `look-${arm}-${part.name}-${at}`); console.log(arm, part.name, at, JSON.stringify(await p.js(look)), JSON.stringify(await p.js(`(()=>{const d=breaklineDiagnostics,f=d.mode.liveFoam; if(!f) return null; const c=f.count(d.renderer), e=d.mode.camera.camera.position; return {alive:c.alive,far:c.far,foam:c.foam,asked:c.asked,by:c.byDistance,eye:[e.x,e.y,e.z].map((v)=>+v.toFixed(1))}})()`))); } continue; }
      if (what === 'split' && !await p.js('!!window.__splits')) await p.js(process.env.VS ? VERSUS : process.env.PASSES ? PASSES : SPLIT);
      await p.until(`${sea}>=${part.from + part.settle}`, 90000);
      const start = await p.js(look), load = loadavg()[0]; await p.js('__own.rows.length=0; __perf.startSample()'); const began_ = Date.now();
      const seen = [], end = Date.now() + (part.to - part.from) * 2000; let last = start;
      while (last.sea < part.to && Date.now() < end) { await wait(Math.min(1000, Math.max(50, (part.to - last.sea) * 900))); last = await p.js(look); seen.push(last); if (again > 0 && part === parts[0] && seen.length === 6 && (last.sea - start.sea) / ((Date.now() - began_) / 1000) < 0.98) { console.log(`${arm}: DISTURBED, sea at ${((last.sea - start.sea) / ((Date.now() - began_) / 1000)).toFixed(3)} in the first seconds, load ${loadavg()[0].toFixed(1)}: again`); await p.close(); return measure(arm, round, again - 1); } }
      const r = await p.js(`(()=>{__perf.sampling=false; return {frames:__perf.frames,own:__own.rows.slice(),snaps:__perf.snapshots,rode:__rode}})()`); await wait(300); r.gpu = await p.js('__perf.gpu.slice()');
      // Counted after the clock has stopped: reading the pieces back is slow.
      const alive = await p.js('(()=>{const d=breaklineDiagnostics,f=d.mode.liveFoam; return f?f.count(d.renderer).alive:0})()');
      const drawn = r.frames.filter((f) => f[1] > 0), wall = r.frames.reduce((s, f) => s + f[0], 0) / 1000, gaps = []; let g = 0, had = false; for (const f of r.frames) { g += f[0]; if (f[1] > 0) { if (had) gaps.push(g); had = true; g = 0; } }
      const s = r.snaps, span = s.length > 1 ? (s.at(-1).wall - s[0].wall) / 1000 : 0, pipe = (p_) => q(s.map((v) => v.pipeline?.total).filter(Number.isFinite), p_);
      const row = { round, arm, part: part.name, seaFrom: start.sea, seaTo: last.sea, gpu50: q(r.gpu, .5), gpu95: q(r.gpu, .95), gpu99: q(r.gpu, .99), gpuN: r.gpu.length, page50: q(drawn.map((f) => f[2]), .5), page95: q(drawn.map((f) => f[2]), .95), own50: q(r.own.map((v) => v[2]), .5), own95: q(r.own.map((v) => v[2]), .95), gap50: q(gaps, .5), gap99: q(gaps, .99), fps: +(drawn.length / wall).toFixed(1), gap95: q(gaps, .95), gapMax: q(gaps, 1), pictures: gaps.length, late: +(100 * gaps.filter((v) => v > 18).length / Math.max(1, gaps.length)).toFixed(2), gpuOver: +(100 * r.gpu.filter((v) => v > 16.7).length / Math.max(1, r.gpu.length)).toFixed(2), seaPace: span ? +((s.at(-1).sea - s[0].sea) / span).toFixed(3) : null, step50: pipe(.5), step95: pipe(.95), draws: q(drawn.map((f) => f[1]), .5), tris: q(drawn.map((f) => f[3]), .5), canvas: [...new Set(seen.map((v) => v.canvas))].join(), compute: start.compute, fronts: q(seen.map((v) => v.fronts), .5), slope: last.slope, alive, rides: r.rode.length, load: +load.toFixed(1), errors: p.errors.length };
      row.gpuRows = await p.js('__perf.gpuRows.filter((r)=>r.sea).map((r)=>[r.sea.s??r.sea,+r.ms.toFixed(2),r.sea.n??null])'); if (owner) row.guard = seen.map((v) => [v.sea, v.canvas, v.guard]); row.gapRows = r.own.filter((v) => v[1] > 18).map((v) => v.slice(0, 2));
      rows.push(row); const { gpuRows: _, gapRows: __, ...short } = row; console.log(JSON.stringify(short)); if (p.errors.length) console.log('  errors', p.errors.slice(0, 2));
    }
  } catch (e) { console.log('FAILED', round, arm, String(e.message).slice(0, 300), p.errors.slice(0, 2)); } finally { await p.close(); }
  return rows;
}
/**
 * Pictures and steps of the sea counted, not timed: half seconds of each arm at random. With the picture rate not limited the card is always full, so a half
 * second is so many pictures at their price and so many steps at theirs (live-rate.py). `still`: the pieces are drawn and don't move. `bare`: without
 * the rule that draws what stands clear over the pile as flecks. `single`: the flat foam's net read at its own size only, two reads and never four.
 * The limit comes off only while it counts: with pictures without end the sea hardly moves on.
 */
const BARE = `(async()=>{ const {FoamPieces,PIECES_LOOK}=await import('/src/scene/foamLive/FoamPieces.ts'), m=breaklineDiagnostics.mode, f=m.liveFoam, look=JSON.parse(JSON.stringify(PIECES_LOOK)); look.spray.flies[0]=90;
  const {FOAM_LACE}=await import('/src/scene/foamLive/foamLace.ts'), mat=m.rollerFront.water.mesh.material, key=mat.customProgramCacheKey.bind(mat), grows=FOAM_LACE.grows; let one=false; mat.customProgramCacheKey=()=>key()+(one?'-single':''); window.__net=(v)=>{ if(v===one) return; one=v; FOAM_LACE.grows=v?[grows[0],0]:grows; mat.needsUpdate=true; };
  const o=window.__bare=FoamPieces.of(f.pieces.asset,m.rollerFront.water.materialUniforms,f.motion,look); m.scene.add(o.mesh); o.mesh.layers.set(9); })()`;
const RATE = (arms_, held) => `(()=>{ const m=breaklineDiagnostics.mode, f=m.liveFoam, arms=${JSON.stringify(arms_)}, was=f&&{follow:f.pieces.follow,step:f.motion.step}, blocks=window.__blocks=[]; let arm=arms[0], next=0, since=0, bag=[], block=null; window.__hold=${held}; window.__rating=true; window.__free=true;
  if(f){ f.motion.step=function(...a){ if(arm!=='still') was.step.apply(this,a); }; f.pieces.follow=function(motion,r){ if(arm==='steps') was.step.call(motion,r,f.time,f.thrown,0,{x:motion.from.x,y:motion.from.y,z:motion.from.z,w:motion.from.w},{fresh:'same'}); window.__net(arm==='single'); const bare=arm==='bare', mine=bare?window.__bare:f.pieces; if(bare) mine.follow(motion,r); else was.follow.call(f.pieces,motion,r); f.pieces.mesh.layers.set(bare||arm==='undrawn'?9:0); window.__bare.mesh.layers.set(bare?0:9); }; }
  const now=()=>m.host.snapshot.status.seaTime; let sea_=now(), steps=0;
  const g=()=>{ if(!window.__rating){ if(f){ delete f.pieces.follow; delete f.motion.step; f.pieces.mesh.layers.set(0); window.__bare.mesh.layers.set(9); window.__net(false); } window.__hold=window.__free=false; return; } const t=performance.now(), s=now(); if(s!==sea_){ steps++; sea_=s; }
    if(t>next){ if(block&&block.pictures>3) blocks.push([block.arm,block.pictures,+(t-block.t).toFixed(2),steps-block.steps,+(s-block.sea).toFixed(3),+s.toFixed(2)]); block=null; if(!bag.length){ bag=arms.map((v)=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map((v)=>v[1]); if(bag.length>1&&bag[0]===arm) bag.reverse(); } arm=bag.shift(); next=t+600; since=0; }
    since++; if(since===7) block={arm,t,pictures:0,steps,sea:s}; else if(block) block.pictures++; requestAnimationFrame(g) }; requestAnimationFrame(g); })()`;
if (what === 'rate') {
  const got = [];
  for (const arm of arms) { const p = await open(url(arm)); try {
    await paddleOut(p, arm !== 'off'); await p.js(`(()=>{const m=breaklineDiagnostics.mode, ad=m.advance; m.advance=(s,i,r)=>ad(window.__hold?0:s,i,r); window.__ride=${JSON.stringify(plan.ride)};})()`); if (arm !== 'off') await p.js(BARE);
    for (const [name, arms_, from, to] of [['running', arm === 'off' ? ['off'] : ['all', 'bare', 'single', 'still', 'undrawn'], 284, 309], ['held', arm === 'off' ? ['off'] : ['all', 'bare', 'single', 'steps', 'undrawn'], 309, 0]]) {
      await p.until(`${sea}>=${process.env.DRY ? from - 20 : from}`, 120000); const t = Date.now(); await p.js(RATE(arms_, !to));
      const most = process.env.DRY ? 6000 : to ? 45000 : 18000; while (Date.now() - t < most && (!to || process.env.DRY || await p.js(sea) < to)) await wait(250);
      const blocks = await p.js('(()=>{ const b=window.__blocks.slice(); window.__rating=false; return b; })()'); await wait(300); got.push({ arm, name, load: +loadavg()[0].toFixed(1), blocks }); console.log(arm, name, blocks.length, 'blocks, pictures a second', JSON.stringify(Object.fromEntries(arms_.map((v) => [v, q(blocks.filter((b) => b[0] === v).map((b) => 1000 * b[1] / b[2]), .5)]))), 'sea', q(blocks.map((b) => 1000 * b[4] / b[2]), .5), 'load', loadavg()[0].toFixed(1)); }
    if (p.errors.length) console.log('  errors', p.errors.slice(0, 2));
  } catch (e) { console.log('FAILED', arm, String(e.message).slice(0, 300), p.errors.slice(0, 2)); } finally { await p.close(); } }
  keep(file, got); console.log('BENCHDONE', ((Date.now() - began) / 60000).toFixed(1), 'minutes'); process.exit(0);
}
if (what === 'run') console.log(run('pmset', '-g', 'batt').split('\n')[0], '| load', loadavg()[0].toFixed(1), '|', run('git', '-C', here, 'rev-parse', '--short', 'HEAD').trim());
if (what === 'price') {
  // One moment of each place, in the order of the sea.
  const p = await open(url(arms[0])), got = {}, held = [];
  try {
    await paddleOut(p, true); await p.js('(()=>{const m=breaklineDiagnostics.mode, ad=m.advance; m.advance=(s,i,r)=>ad(window.__hold?0:s,i,r);})()');
    for (const [name, at, view] of (process.env.DRY ? [['dry', 268, views.close]] : [['ride', 309, null], ['fresh', 318, views.full], ['close', 325, views.close], ['full', 346, views.full]].filter(([name]) => !process.env.AT || process.env.AT.includes(name)))) {
      await p.until(`${sea}>=${at - 5}`, 300000); await p.js(view ? `window.__eye={x:${plan.x ?? -150},view:${JSON.stringify(view)},path:${JSON.stringify(plan.path)}}` : 'window.__eye=null');
      if (process.env.SIZE === 'owner') { await p.send('Emulation.setDeviceMetricsOverride', { width: 1512, height: 982, deviceScaleFactor: 2, mobile: false }); await wait(600); await p.js('breaklineDiagnostics.renderer.setPixelRatio(1.75)'); } // after the page's own `resize`
      await p.until(`${sea}>=${at}`, 120000);
      writeFileSync(`${here}price-${name}.jpg`, Buffer.from((await p.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 })).data, 'base64')); if (process.env.FRAMES) {
        await p.js('window.__hold=true'); await wait(600); console.log(`${name}: sky`, JSON.stringify(await p.js(SKY))); await p.js(`${VERSIONS};0`); console.log('  apart', JSON.stringify(await p.js(APART)));
        await p.js(FRAMES); await wait(1500); await p.js('__perf.startSample()'); await wait(+process.env.FRAMES * 1000); await p.js('__perf.sampling=false'); await wait(300);
        held.push({ round: 0, arm: arms[0], part: name, load: +loadavg()[0].toFixed(1), seaPace: 0, gpuRows: await p.js('__perf.gpuRows.filter((r)=>r.sea).map((r)=>[r.sea,+r.ms.toFixed(2)])') }); await p.js('window.__splits=false'); await wait(100); keep(`${here}live-${tag}-held.json`, held); continue;
      }
      const { out: prices, count, canvas, bad, lost, calls } = got[name] = await p.js(`${process.env.VERSIONS ? `${VERSIONS};` : ''}${PRICES(process.env.LAYERS ? 1 : +(process.env.TIMES ?? 15))}`); console.log(`${name}: ${count} pieces, ${canvas}, load ${loadavg()[0].toFixed(1)}`, JSON.stringify({ bad, lost, calls })); for (const [job, [mid, low, high]] of Object.entries(prices)) console.log(`  ${job.padEnd(16)} ${mid.toFixed(3)} ms (${low.toFixed(3)} to ${high.toFixed(3)})`);
      await p.js('window.__hold=true'); await wait(400); console.log('  layers', JSON.stringify(got[name].layers = await p.js(LAYERS()))); if (process.env.VERSIONS && process.env.BOXES) console.log('  layers in boxes', JSON.stringify(got[name].layersBox = await p.js(LAYERS('box')))); if (process.env.VERSIONS && process.env.BOXES?.includes('cut')) console.log('  layers in cut-outs', JSON.stringify(got[name].layersCut = await p.js(LAYERS('cut')))); if (process.env.VERSIONS) console.log('  apart', JSON.stringify(got[name].apart = await p.js(APART)));
      if (process.env.LAYERS) { await p.js('window.__hold=false'); continue; }
      await p.js(HELD); await wait(1500); await p.js('__perf.startSample()'); await wait(24000); await p.js('__perf.sampling=false'); await wait(300);
      held.push({ round: 0, arm: arms[0], part: name, load: +loadavg()[0].toFixed(1), seaPace: 0, gpuRows: await p.js('__perf.gpuRows.filter((r)=>r.sea).map((r)=>[r.sea,+r.ms.toFixed(2)])') }); await p.js('window.__splits=false'); await wait(100); keep(`${here}live-${tag}-held.json`, held);
      if (process.env.SIZE === 'owner') { await p.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false }); await p.js('breaklineDiagnostics.renderer.setPixelRatio(1)'); }
    }
    console.log('errors', p.errors.length, p.errors.slice(0, 2));
  } catch (e) { console.log('FAILED', String(e.message).slice(0, 400), p.errors.slice(0, 2)); } finally { await p.close(); }
  keep(file, got, 1); process.exit(0);
}
for (let round = 0; round < rounds; round++) for (const arm of round % 2 ? [...arms].reverse() : arms) { out.push(...await measure(arm, round)); if (what !== 'look') keep(file, out, 1); }
console.log('BENCHDONE', ((Date.now() - began) / 60000).toFixed(1), 'minutes'); process.exit(0);
