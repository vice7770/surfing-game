// bench.mjs <discover|A|B> [arms off,on,own,old,swap] [views idle,ride] [rounds] [seconds] [tag]: the live page's frame times, arms in alternating order,
// at 1280 x 720 on High in the Canyon's own seed 4. PAGE is this branch's dev server, OWN another build's (arm "own"); GUARD=1 lets the sea guard work.
// `discover`, then planB.py, find where the crests pass. Results: result-<tag>.json, read with table.py.
// Arms "old" and "swap" need an earlier head and form beside today's: swap.sh puts them there and takes them away again.
// "swap" is the one to compare two looks with: both in one page and one ride. The timer also counts other programs' work on the card, so page beside page is only as good as the machine is quiet.
import { spawn } from 'node:child_process'; import { readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs'; import { loadavg } from 'node:os'; import { execFileSync } from 'node:child_process';
const here = new URL('.', import.meta.url).pathname, [,, what, ...rest] = process.argv;
const set = what === 'B' ? { rounds: 3, seconds: 90 } : { rounds: 3, seconds: 30 };
const arms = (rest[0] ?? (what === 'B' ? 'off,on' : 'off,on,own')).split(','), views = (rest[1] ?? 'idle,ride').split(','), rounds = +(rest[2] ?? set.rounds), seconds = +(rest[3] ?? set.seconds), tag = rest[4] ?? what;
const page = process.env.PAGE ?? 'http://localhost:5322';
const guard = process.env.GUARD ? '&seaGuard=on' : '';
const address = `${readFileSync(`${here}address.txt`, 'utf8').trim()}${guard}&canyonSwell=legacy&diagnostics`;
const url = (arm) => arm === 'own' ? `${process.env.OWN}/?${address}` : `${page}/?${address}${arm === 'off' ? '' : '&foamEngine=on'}`;
const src = readFileSync(`${here}../../../../scripts/browser/fps-survey.mjs`, 'utf8'), a = src.indexOf('const INSTRUMENT = `') + 19, b = src.indexOf('})();`;', a) + 6;
const INSTRUMENT = new Function('GPU_TIMERS', 'GPU_DIAGNOSTIC', `return ${src.slice(a, b)}`)(true, false).replace('sea: perf.latestSea }', 'sea: window.__arm }').replace('if (false) perf.gpuRows', 'if (true) perf.gpuRows');
if (!INSTRUMENT.includes('sea: window.__arm }') || !INSTRUMENT.includes('if (true) perf.gpuRows')) throw new Error('the instrument has changed');
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), port = 9364;
const q = (v, p) => { if (!v.length) return null; const s = [...v].sort((x, y) => x - y); return +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(2); };
async function open(address_, old = false) {
  if (await fetch(`http://127.0.0.1:${port}/json`).then(() => true, () => false)) { console.log('PORT BUSY: another bench runs'); process.exit(1); }
  const dir = `${here}chrome-${Date.now()}`;
  const c = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--mute-audio', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${dir}`, `--remote-debugging-port=${port}`, '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--window-size=1280,720', 'about:blank'], { stdio: 'ignore' });
  let t; for (let i = 0; i < 80 && !t; i++) { await wait(250); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r)); ws.onclose = () => { for (const r of waiting.values()) r({ exceptionDetails: { text: 'page closed' } }); waiting.clear(); }; let n = 0; const swapped = { n: 0 }; const waiting = new Map(), errors = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { waiting.get(d.id)?.(d.result ?? d.error); waiting.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description?.slice(0, 200)); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((v) => v.value ?? v.description).join(' ').slice(0, 200)); };
  const send = (method, params = {}) => new Promise((r) => { waiting.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async (e) => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result?.value; };
  const until = async (e, ms) => { for (const end = Date.now() + ms; Date.now() < end; await wait(250)) if (await js(e).catch(() => false)) return; throw new Error(`waited for ${e}`); };
  const click = async (sel, text) => { if (!await js(`(()=>{const e=[...document.querySelectorAll(${JSON.stringify(sel)})].find((x)=>x.textContent.includes(${JSON.stringify(text)})); if(!e) return false; e.click(); return true})()`)) throw new Error(`no ${sel} ${text}`); };
  await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  const high = { renderScale: 1, nativePixelDensity: true, frameLimit: 60, waterSimulation: 'auto', seaDetail: 'rich', caustics: true, sprayMist: true, oceanView: 'far', foam: 'detailed', waterLook: 'rich', particles: 'high', beachDetail: 'high', preset: 'high' };
  const settings = { graphics: high, detected: { preset: 'high', water: 'accurate', lowPerformance: false, adapter: '' }, gameplay: { showTelemetry: true }, seen: { rideHints: true, lowPerformanceNotice: true } };
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('breakline.settings.v1', ${JSON.stringify(JSON.stringify(settings))})}catch{};${INSTRUMENT}` });
  if (old) { // the head's file as committed before, in place of today's: same page, same switches
    ws.addEventListener('message', async (m) => { const d = JSON.parse(m.data); if (d.method !== 'Fetch.requestPaused') return;
      if (d.params.request.url.includes('slice.bin')) { swapped.form = 1; send('Fetch.fulfillRequest', { requestId: d.params.requestId, responseCode: 200, responseHeaders: [{ name: 'content-type', value: 'application/octet-stream' }], body: readFileSync(`${here}../../../../public/assets/foam-engine/pushed.bin`).toString('base64') }); return; }
      const body = await (await fetch(`${page}/src/scene/FoamHeadMeshOld.ts`)).text(); if (!body.includes('fhLumps')) console.log('NO OLD FILE');
      swapped.n += 1; send('Fetch.fulfillRequest', { requestId: d.params.requestId, responseCode: 200, responseHeaders: [{ name: 'content-type', value: 'text/javascript' }], body: Buffer.from(body).toString('base64') }); });
    await send('Fetch.enable', { patterns: [{ urlPattern: '*/scene/FoamHeadMesh.ts*' }, { urlPattern: '*slice.bin*' }] });
  }
  await send('Page.navigate', { url: address_ });
  return { swapped, send, js, until, click, errors, close: async () => { c.kill(); await wait(700); try { rmSync(dir, { recursive: true, force: true }); } catch {} } };
}
/** Into the water at the Canyon, Big, then the bench's own sea in place of a random one. */
async function paddleOut(p, engine) {
  const on = (s) => p.until(`document.querySelector('#app')?.dataset.screen==='${s}'`, 90000);
  await p.until(`document.querySelector('.screen-menu') && !document.querySelector('.is-scene-pending')`, 90000);
  await p.click('.tile', 'Surf'); await on('surf'); await wait(600); await p.click('.spot-card', 'Canyon'); await wait(300); await p.click('.segmented button', 'Big'); await wait(300); await p.click('.button-primary', 'Paddle out'); await on('ride');
  await p.js(`(async()=>{const {physicalSettingsFor}=await import('/src/game/SurfConditions.ts'); const s=physicalSettingsFor('canyon',{swell:'big',tide:'mid',wind:'calm',time:'midday'},{stage:2,compute:'auto'}); const d=breaklineDiagnostics; d.setTimeOfDay('midday'); await d.start(s,{seed:4},{rider:true});
    const m=d.mode, ad=m.advance.bind(m); window.__ride=null; window.__rode=[]; let n=0, since=-1;
    m.advance=(steps,input,r)=>{ const R=window.__ride, sea=m.host?.snapshot?.status.seaTime; if(R&&input){ const next=R[n]; if(next&&sea>=next.at){ m.place(next.place); since=sea; n++; __rode.push({at:+sea.toFixed(2)}); } const t=sea-since; input={...input,paddle:false,popUp:false,steer:since<0?0:t<(R[n-1].turn??4)?0:1,compress:1}; } return ad(steps,input,r); };
    // The engine's own work on this page's processor: laying the heads, holding back the water's white, and its call in the draw.
    window.__own={ms:0,rows:[]}; })()`);
  if (engine) await p.until(`breaklineDiagnostics.mode.foamHeadLoad==='ready'`, 60000);
  await p.js(`(()=>{const m=breaklineDiagnostics.mode, own=window.__own, clock=(o,k)=>{ if(!o||typeof o[k]!=='function') return; const f=o[k].bind(o); o[k]=(...a)=>{const t=performance.now(); try{return f(...a)}finally{own.ms+=performance.now()-t}}}; clock(m.foamHeadMesh,'update'); clock(m.foamHeadMesh,'tone'); if(m.drawFoamEngine){const f=m.drawFoamEngine.bind(m); m.drawFoamEngine=(v)=>{window.__view=v; return f(v)}} clock(m,'drawFoamEngine');
    const g=()=>{own.rows.push(own.ms); own.ms=0; requestAnimationFrame(g)}; requestAnimationFrame(g)})()`);
}
const foamSeen = `(()=>{const s=breaklineDiagnostics.mode.host.snapshot,f=s.foamSections,v=window.__view; if(!f||!v||!v.projectionMatrix) return null; const e=v.matrixWorldInverse.elements,p=v.projectionMatrix.elements,o={n:0,near:null,land:null,any:null,rows:0}; const cols=new Map();
  for(let i=0;i<s.foamSectionCount;i++){const k=i*30,st=f[k+2],h=f[k+11]; if(st<2||st>4||h<0.25) continue; const x=f[k],z=f[k+1]+0.5*f[k+10]; const d=Math.hypot(x-v.position.x,v.position.y,z-v.position.z); if(o.any===null||d<o.any)o.any=d; if(d>150) continue;
    const at=(y)=>{const X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[2]*x+e[6]*y+e[10]*z+e[14]; return Z>-0.1?null:[p[0]*X/-Z,p[5]*Y/-Z]}; const a=at(0),b=at(h); if(!a||!b||Math.abs(a[0])>1||b[1]<-1||a[1]>1) continue;
    o.n++; if(o.near===null||d<o.near)o.near=d; if(st===2&&(o.land===null||d<o.land))o.land=d; const c=Math.floor((a[0]+1)*32),t=Math.min(1,b[1]),u=Math.max(-1,a[1]),was=cols.get(c)??0; cols.set(c,Math.max(was,(t-u)/2)); }
  let share=0; for(const q of cols.values()) share+=q/64; o.share=share; return o})()`;
const look = `(()=>{const d=breaklineDiagnostics,s=d.mode.host.snapshot,c=document.querySelector('canvas');return {canvas:c.width+'x'+c.height,sea:+s.status.seaTime.toFixed(2),compute:s.status.compute,seed:d.mode.config.seed,components:d.mode.config.componentCount,pieces:d.mode.foamHeadMesh?.pieces??0,board:[s.board[0],s.board[1],s.board[2]].map((v)=>+v.toFixed(2)),phase:s.status.ride?.phase,level:window.breaklineSeaGuard?.level??null}})()`;
const shot = async (p, name) => writeFileSync(`${here}${name}.jpg`, Buffer.from((await p.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 })).data, 'base64'));
if (what === 'discover') {
  const p = await open(url('on'));
  try {
    await paddleOut(p, true); console.log(JSON.stringify(await p.js(look))); const rows = [];
    for (let i = 0; i < 1200 && !(rows.at(-1)?.sea > 386); i++) { rows.push(await p.js(`(()=>{const s=breaklineDiagnostics.mode.host.snapshot,f=s.foamSections,o=[];for(let i=0;i<s.foamSectionCount;i++){const k=i*30;const x=f[k];if(Math.abs(x+150)<14&&f[k+2]>=2&&f[k+2]<=3&&f[k+11]>0.6)o.push([Math.round(x),+f[k+1].toFixed(1),+f[k+11].toFixed(2),+f[k+6].toFixed(1)])}return {sea:s.status.seaTime,o}})()`)); await wait(250); }
    writeFileSync(`${here}tracks.json`, JSON.stringify(rows)); console.log(JSON.stringify(await p.js(look)), 'errors', p.errors.length, p.errors.slice(0, 3));
  } finally { await p.close(); }
  process.exit(0);
}
const planFile = `${here}${process.env.PLAN ?? (what === 'B' ? 'planB.json' : 'plan.json')}`, plan = JSON.parse(readFileSync(planFile, 'utf8'));
const out = [], file = `${here}result-${tag}.json`;
for (let round = 0; round < rounds; round++) for (const view of views) {
  const order = arms.map((_, k) => arms[(k + round) % arms.length]);
  for (const arm of order) {
    const p = await open(url(arm), arm === 'old');
    try {
      await paddleOut(p, arm !== 'off' && arm !== 'own');
      if (arm === 'old' && !(p.swapped.n && p.swapped.form)) throw new Error('old file not served');
      // One layer alone (`only-skin`), or all but it (`no-skin`): by three's layers, so nothing else of the engine changes.
      const [how, part] = arm.split('-');
      if (part) await p.js(`(()=>{const h=breaklineDiagnostics.mode.foamHeadMesh, sets={skin:[h.mesh,h.distant,h.edges.mesh],edges:[h.edges.mesh],tufts:h.coat.map((c)=>c.mesh),flat:h.thin,spray:[h.spray]};
        const all=[...sets.skin,...sets.tufts,...sets.flat,...sets.spray]; for(const m of all){const mine=(sets['${part}']??[]).includes(m); if('${how}'==='only'?!mine:mine) m.layers.set(9)}})()`);
      // Today's head, the pushed one and none, half a second each in one page and one ride (T P N P T N: each of the six changes once): what loads the card loads all three.
      if (arm === 'swap') await p.js(`(async()=>{const m=breaklineDiagnostics.mode, water=m.rollerFront.water; const [{FoamHeadMesh},{loadFoamHead}]=await Promise.all([import('/src/scene/FoamHeadMeshOld.ts'),import('/src/scene/water/foamHeadAsset.ts')]);
        const now=m.foamHeadMesh, old=new FoamHeadMesh(await loadFoamHead('/assets/foam-engine/pushed'), water.materialUniforms); m.scene.add(old.mesh); await m.readyFoamHead?.(old);
        const order=['now','old','none','old','now','none'], T=500; let k=0, next=performance.now()+T; window.__swaps=0;
        const eye=m.drawFoamEngine; m.drawFoamEngine=(v)=>{ old.setEye(v); return eye(v) };
        water.foamTone=(surface,air,grid,roller,columns,column0,columnWidth)=>{ const t=performance.now(); if(t>next){ k=(k+1)%order.length; next=t+T; __swaps++; window.__since=0; }
          const arm=order[k], head=arm==='old'?old:now, other=arm==='old'?now:old; head.update(m.host?.snapshot??{},m.config?.dx??1); head.tone(surface,air,grid,roller,columns,column0,columnWidth); other.mesh.visible=false; if(arm==='none') head.mesh.visible=false; window.__drawn=arm; };
        let block=-1; const g=()=>{ const f=window.__since=(window.__since??0)+1; window.__arm=f>6?window.__drawn+':'+__swaps:null; requestAnimationFrame(g) }; requestAnimationFrame(g); })()`);
      if (view === 'ride') await p.js(`window.__ride=${JSON.stringify(plan)}`);
      const from = view === 'ride' ? plan[0].at - 0.5 : 0; // the same seconds of the same sea in every arm
      await p.until(`breaklineDiagnostics.mode.host.snapshot.status.seaTime>=${from || plan[0]?.at - 0.5 || 0}`, 120000); if (what === 'B') await wait(0);
      const start = await p.js(look); const load0 = loadavg()[0]; await p.js('__own.rows.length=0; __perf.startSample()');
      const seen = []; for (const end = Date.now() + seconds * 1500, last = start.sea + seconds * 0.85; Date.now() < end && !(what !== 'B' && seen.at(-1)?.sea >= last) && !(what === 'B' && Date.now() > end - seconds * 500); await wait(1000)) { seen.push({ ...await p.js(look), foam: await p.js(foamSeen) }); if (round === 0 && seen.length % 7 === 2) await shot(p, `${tag}-${view}-${arm}-${seen.length}`); }
      const r = await p.js(`(()=>{__perf.sampling=false; return {frames:__perf.frames,own:__own.rows,rows:__perf.gpuRows,snaps:__perf.snapshots,rode:__rode}})()`); await wait(300); r.gpu = await p.js('__perf.gpu.slice()');
      const drawn = r.frames.filter((f) => f[1] > 0), wall = r.frames.reduce((s, f) => s + f[0], 0) / 1000, gaps = []; let g = 0, had = false; for (const f of r.frames) { g += f[0]; if (f[1] > 0) { if (had) gaps.push(g); had = true; g = 0; } }
      const s = r.snaps, span = s.length > 1 ? (s.at(-1).wall - s[0].wall) / 1000 : 0, pipe = (k, p_) => q(s.map((v) => v.pipeline?.[k]).filter(Number.isFinite), p_), mean = (v) => +(v.reduce((x, y) => x + y, 0) / Math.max(1, v.length)).toFixed(3);
      if (arm === 'swap') writeFileSync(`${here}swap-${tag}-${round}.json`, JSON.stringify(await p.js('__perf.gpuRows')));
      const row = { round, view, arm, gpu50: q(r.gpu, .5), gpu95: q(r.gpu, .95), gpu99: q(r.gpu, .99), gap50: q(gaps, .5), gpuN: r.gpu.length, fps: +(drawn.length / wall).toFixed(1), gap95: q(gaps, .95), gap99: q(gaps, .99), gapMax: q(gaps, 1), late: gaps.filter((v) => v > 25).length, page50: q(drawn.map((f) => f[2]), .5), page95: q(drawn.map((f) => f[2]), .95), ownMean: mean(r.own), own95: q(r.own, .95), draws: q(drawn.map((f) => f[1]), .5), tris: q(drawn.map((f) => f[3]), .5),
        sea: span ? +((s.at(-1).sea - s[0].sea) / span).toFixed(3) : null, step50: pipe('total', .5), step95: pipe('total', .95), canvas: [...new Set(seen.map((v) => v.canvas))], level: [...new Set(seen.map((v) => v.level))], compute: start.compute, seaFrom: start.sea, seaTo: seen.at(-1).sea, pieces: q(seen.map((v) => v.pieces), .5), load: +load0.toFixed(1), errors: p.errors.length, foam: seen.map((v) => v.foam && [v.sea, v.foam.n, v.foam.near, v.foam.land, v.foam.share].map((q) => q === null ? null : +q.toFixed(3))), path: view === 'ride' ? seen.map((v) => [v.sea, ...v.board, v.phase]) : undefined, rode: r.rode };
      out.push(row); writeFileSync(file, JSON.stringify(out, null, 1)); const { path, rode, foam, ...short } = row; console.log(JSON.stringify(short)); if (p.errors.length) console.log('  errors', p.errors.slice(0, 2));
    } catch (e) { console.log('FAILED', round, view, arm, String(e.message).slice(0, 200), p.errors.slice(0, 2)); } finally { await p.close(); }
  }
}
console.log('BENCHDONE'); process.exit(0);
