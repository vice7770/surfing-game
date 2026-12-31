// @ts-nocheck
/**
 * The page's picture guard on made-up computers, with the sea's steps in the game's TRUE order (31 December 2026).
 *
 * Copy it into `scripts/` of a checkout that has the guard, then
 *   node_modules/.bin/rolldown scripts/guard-computers.ts -o /tmp/guard-computers.mjs --format esm --platform node
 *   node /tmp/guard-computers.mjs many 0 130 old,new > a.jsonl     (about 0.1 s a computer and way)
 *   node docs/research/m1-30fps-2026-12-25/guard-computers-read.mjs new old a.jsonl
 *   node /tmp/guard-computers.mjs odd                              (odd screens, and a browser at half its pace)
 *
 * What is real: the page's loop, the frame limit, the step clock, both guards, the picture hold, and the worker sea with its queue of steps. What is made up: the card
 * and the worker, which take the times drawn for them. The order is `advanceAsync`'s: a step waits for its water, moves the bodies, sends the NEXT step's water to the
 * card, works out the rest beside it and answers. That order matters: with the water sent at the end of a step's own work, as in the first two stand-ins (Codex's and
 * mine), 6 of the 26 loads I tried locked at 30 pictures a second; in the true order one of 110 lost pictures against today's game.
 */
import { CardClock } from '../src/game/cardClock';
import { LockedFrameCap } from '../src/game/frameLimit';
import { PictureClock, PictureGuard } from '../src/game/pictureGuard';
import { StepClock } from '../src/game/stepClock';
import { stepsPerPicture } from '../src/game/snapshotPace';
import { SeaGuard, guardedFrameInterval, guardedPixelRatio } from '../src/game/seaGuard';
import { PictureHold, pictureHoldRule } from '../src/game/pictureHold';
import { simulatedSeconds } from '../src/game/timeScale';
import { WorkerSurfZone } from '../src/game/WorkerSurfZone';

const performance={now:()=>0}, document={hidden:false}, requestAnimationFrame=()=>{}, controls={poll(){}},pictureHoldRequested=undefined
globalThis.MessageChannel=class {port1={}; port2={postMessage:()=>{}}}
let autoThirtyRequested=false;
/** Codex's stand-in for the page (its third reading, 31 December): the methods below are `src/main.ts`'s own, copied; the rest is as little as they need. */
class Check {
 singleSteps=0; ratio=1; renderer={getPixelRatio:()=>this.ratio,getContext:()=>this.gl};
lockedCap=new LockedFrameCap(); labInput=controls; fixedStep=1/60; letOff=0; stepClock=new StepClock()
waveLab={active:false}; timeScale=1; previousFrame=0; seaCount=1; surfSwell='medium'; ownPixelRatio=1; needsRender=true
pictureGuard=new PictureGuard(); seaGuard=new SeaGuard(); holds=0; draws=0; steps=0; timings=0; callback=0; resized=0
host={snapshot:{status:{seaTime:0}},config:{spot:'canyon',foamEngine:'on'},outstandingSteps:0}; physicalMode={host:this.host,update(){}}
clockNow=0; card=5; hwEnd=0; pending=[]; gl={SYNC_STATUS:1,SIGNALED:2,fenceSync:()=>this.card===null?null:({at:this.hwEnd}),flush(){},getSyncParameter:f=>this.clockNow>=f.at?2:0,deleteSync(){}}
pictureClock=new PictureClock(this.gl,()=>this.clockNow)
constructor(cap=60,hold=false){this.graphics={frameInterval:cap?1000/cap:0}; this.seaGuard.setPlayer(!cap,0,cap===30); if(hold)this.physicalMode.liveFoam=true;}
makePictureHold(rule){return new PictureHold(rule,this.gl)}
resize(){this.ratio=this.pixelRatio();this.resized++;this.needsRender=true}
drawOnline(){} pausedRender(){}
drawPhysical(){this.draws++;this.hwEnd=Math.max(this.clockNow,this.hwEnd)+(this.card??0)*(this.byArea?0.4+0.6*this.ratio**2:1); if(this.pictureGuard?.timing)this.timings++;}
physicalFrame(elapsed,simElapsed) {
 this.callback++;let n=this.stepsFor(simElapsed);this.singleSteps=n>1?0:this.singleSteps+1;this.steps+=n
 this.host.outstandingSteps+=n
 this.physicalRender(simElapsed)
}
tick(t,returns=true){
 while(this.pictureClock.fences.length&&this.pictureClock.fences[0].sync.at<=t){
 this.clockNow=this.pictureClock.fences[0].sync.at;this.pictureClock.look()}
 this.clockNow=t;
 if(returns){this.host.snapshot.status.seaTime=this.steps/60;this.host.outstandingSteps=0}
 this.frame(t);
}
run(hz,sec,returns=true,round=true){
 let start=this.clockNow||1000;
 for(let i=this.clockNow?1:0;i<=Math.round(sec*hz);++i){
 const time=start+i*1000/hz
 this.tick(round?Math.round(time*10)/10:time,typeof returns==='function'?returns(i):returns)
 }
 return this
}
out(){
 const pg=this.pictureGuard, counts={}
 for(const e of pg.history)counts[e.what]=(counts[e.what]||0)+1
 return [this.callback,this.draws,this.pictureHold?.leftOut||0,this.steps,this.letOff.toFixed(3),this.pixelRatio().toFixed(3),this.seaGuard.step,counts]
}
  setTesting(testing: boolean): void {
    if (testing === this.testing) return;
    this.testing = testing;
    this.cardClock?.stop();
    this.cardClock = testing && autoThirtyRequested ? new CardClock(this.renderer.getContext() as WebGL2RenderingContext) : undefined;
    if (testing && [autoThirtyRequested && this.seaGuard?.reset(), this.pictureGuard?.reset()].some(Boolean)) this.resize();
  }
  private frame = (timestamp: number): void => {
    const began = performance.now();
    // Under a frame limit, skipped frames leave the clock alone, so the next one steps the time they covered.
    if (this.lockedCap) {
      if (!this.lockedCap.due(timestamp, this.frameInterval())) {
        requestAnimationFrame(this.frame);
        return;
      }
    } else {
      if (!frameDue(timestamp, this.lastRender, this.frameInterval())) {
        requestAnimationFrame(this.frame);
        return;
      }
      this.lastRender = advanceFrameClock(timestamp, this.lastRender, this.frameInterval());
    }
    controls.poll();
    this.labInput.poll();
    const rawElapsed = this.previousFrame === 0 ? 0 : (timestamp - this.previousFrame) / 1000;
    this.onFrame?.(rawElapsed * 1000, this.physicalMode.host?.snapshot.status);
    // Behind the loading card, the sea being replaced neither steps nor draws: the GPU is the new one's to spin up on.
    if (this.covered || this.stopped) {
      this.previousFrame = timestamp;
      this.seaGuard?.frame(undefined);
      this.pictureGuard?.frame(undefined);
      requestAnimationFrame(this.frame);
      return;
    }
    // Online the sea never pauses: the menu only takes the controls (spec N1).
    if (this.paused && !this.online) {
      this.seaGuard?.frame(undefined);
      this.pictureGuard?.frame(undefined);
      this.pausedRender(timestamp);
      requestAnimationFrame(this.frame);
      return;
    }
    const elapsed = Math.min(rawElapsed, 0.1);
    this.previousFrame = timestamp;
    const simElapsed = simulatedSeconds(elapsed, this.timeScale);
    if (this.freezeIn !== undefined) {
      this.freezeIn -= elapsed;
      if (this.freezeIn <= 0) {
        this.freezeIn = undefined;
        this.frozen = true;
      }
    }
    if (this.seaGuard || this.pictureGuard) this.guardFrame(timestamp);
    if (!this.frozen) this.physicalFrame(elapsed, simElapsed);
    else if (this.needsRender) this.physicalRender(0);
    this.needsRender = false;
    this.pageWork = performance.now() - began;
    requestAnimationFrame(this.frame);
  };

  /** The frame cap in force, ms: the player's, or the sea guard's 60 fps while it holds a screen cap down. */
  private frameInterval(): number {
    return guardedFrameInterval(this.graphics?.frameInterval ?? 0, this.seaGuard);
  }

  /**
   * Round G7: the sea guard sees this frame, while the sea steps at real time (not online, in the Wave Lab, in slow
   * motion, on a still frame or a hidden page), and a new level redraws at its pixel ratio.
   */
  private guardFrame(timestamp: number): void {
    const host = this.physicalMode.host;
    const stepping = !(this.testing && autoThirtyRequested) && !this.frozen && !this.online && !this.waveLab.active && this.timeScale === 1 && !document.hidden;
    const sample = host && stepping ? { wallMs: timestamp, seaTime: host.snapshot.status.seaTime, sea: this.seaCount,
      // The picture guard looks after pictures left out itself; and what it let the sea off is no sea falling behind.
      ...(this.pictureGuard ? { leftOut: -this.letOff } : this.pictureHold ? { leftOut: this.pictureHold.leftOut * this.fixedStep } : {}),
      ...(autoThirtyRequested ? { work: this.workerWork(host.snapshot.status) } : {}) } : undefined;
    const changed = this.seaGuard?.frame(sample) ?? false, drawnAt = this.renderer.getPixelRatio(), card = this.pictureClock?.take();
    const smaller = this.pictureGuard?.frame(sample && !this.testing ? { wallMs: timestamp, sea: sample.sea, leftOut: this.pictureHold?.leftOut ?? 0,
      interval: Math.max(this.frameInterval(), 1000 / 60), place: `${host!.config.spot} ${this.surfSwell}${this.beachTerrain ? ' beach' : ''}`,
      card, screen: this.lockedCap?.displayFrame, size: drawnAt / this.ownPixelRatio, wait: this.stepWait(host!.snapshot.status), work: this.pageWork } : undefined) ?? false;
    // Setting even the same size makes the canvas anew.
    if ((changed || smaller) && this.pixelRatio() !== drawnAt) this.resize();
  }

  /**
   * What the sea's newest step waited for the card, ms, once for each; undefined where there is no new one, where the processor steps the water, and where it
   * may be a picture's second step: that one goes to the card behind the picture and waits for all of it.
   */
  private stepWait({ seaTime, compute, pipelineMs }: SurfZoneStatus): number | undefined {
    if (seaTime === this.waitedAt) return undefined;
    this.waitedAt = seaTime;
    return compute === 'gpu' && this.singleSteps >= 3 ? pipelineMs?.deviceMap || undefined : undefined;
  }

  /** The worker's own work for its last step, without its wait for the card. */
  private workerWork({ pipelineMs }: SurfZoneStatus): SeaGuardSample['work'] {
    return pipelineMs && { ms: pipelineMs.total - pipelineMs.deviceMap, stepS: this.fixedStep };
  }
  private stepsFor(elapsed: number): number {
    const { fixedStep, stepClock } = this;
    if (!stepClock) {
      this.accumulator = Math.min(this.accumulator + elapsed, fixedStep * 4);
      let steps = 0;
      while (this.accumulator >= fixedStep && steps < 3) {
        this.accumulator -= fixedStep;
        steps += 1;
      }
      return steps;
    }
    const steps = stepClock.steps(elapsed, fixedStep, 3);
    if (!this.pictureGuard?.breath) return steps;
    // Pictures come late: for a moment the sea takes no more than a picture's own steps, and what it owes is let off.
    const own = Math.min(steps, stepsPerPicture(this.frameInterval())), owed = Math.min(stepClock.owed, fixedStep);
    this.letOff += (steps - own) * fixedStep + stepClock.owed - owed;
    stepClock.owed = owed;
    return own;
  }
  private physicalRender(simElapsed: number, camera?: PerspectiveCamera, beachStep?: { elapsed: number; contacts: readonly BeachFootContact[] }): void {
    this.physicalMode.update(simElapsed || this.fixedStep);
    this.drawOnline();
    // Only a ride's own pictures may be left out: not a held still, the Wave Lab, the beach walk, an online room or a tool's shot.
    const { host } = this.physicalMode;
    const rule = pictureHoldRule(pictureHoldRequested, this.physicalMode.liveFoam !== undefined && host?.config.foamEngine === 'on' && host.config.spot === 'canyon');
    const hold = rule && host && simElapsed > 0 && !camera && !this.beachTerrain && !this.online && !this.waveLab.active
      ? this.pictureHold ??= this.makePictureHold(rule) : undefined;
    if (hold?.hold(host!.snapshot.status.seaTime, host!.outstandingSteps, this.needsRender)) {
      this.lockedCap?.held();
      return;
    }
    this.drawPhysical(camera ?? this.playCamera, beachStep);
    this.cardClock?.drawn();
    if (this.pictureGuard) (this.pictureClock ??= new PictureClock(this.renderer.getContext() as WebGL2RenderingContext)).drawn(this.pictureGuard.timing);
    hold?.drawn(host!.snapshot.status.seaTime);
  }
  private pixelRatio(): number {
    // Round G7: the sea guard's render scale on the player's own; or the picture guard's, where that is smaller.
    return Math.min(guardedPixelRatio(this.ownPixelRatio, this.seaGuard), this.ownPixelRatio * (this.pictureGuard?.scale ?? 1));
  }
}

const empty = () => ({ ...Object.fromEntries('surface flow lip tubes aeration bubbles spray sheets board rider lipHits strokeHits roar reaction front roller rollerLook curl zone'.split(' ').map((k) => [k, new Float32Array()])), lipHitCount: 0, strokeHitCount: 0 });
const MESSAGE = 0.3;

/**
 * The page (the real loop, guards, hold and worker sea) with one card and one worker in the game's true order: a step waits for its water, moves the bodies (`first`),
 * sends the NEXT step's water to the card, works out the rest (`rest`) beside it and answers. The card works off pictures and waters in the order they are handed over.
 * costs(t): fixed + area (picture, ms at full size), water (a step's water on the card), first, rest (the worker's own), page (the page's own work up to its commands).
 */
class Ahead extends Check {
  events = []; count = 0; free = 0; ends = []; drawing = false; replying = 0; next = undefined; idleAt = 0; answers = [];
  constructor(limit, hold, costs, old = false) {
    super(limit, hold);
    this.costs = costs;
    this.gl.fenceSync = () => this.sync;
    this.gl.getSyncParameter = (f) => (this.clockNow >= f.at ? 2 : 0);
    this.pictureClock = new PictureClock(this.gl, () => this.clockNow + (this.drawing ? this.costs(this.clockNow / 1000).page : 0));
    this.port = { postMessage: (q) => { if (q.type === 'advance') this.at(this.clockNow + MESSAGE, () => this.step(q, 0, this.clockNow)); } };
    this.host = this.physicalMode.host = new WorkerSurfZone({ spot: 'canyon', foamEngine: 'on', compute: 'auto' }, this.port);
    this.port.onmessage({ data: { type: 'ready', init: {}, snapshot: { ...empty(), status: { compute: 'gpu', seaTime: 0 } } } });
    if (old) { this.pictureGuard = undefined; this.stepClock = undefined; this.accumulator = 0; }
    this.clockNow = 1000;
  }
  at(time, run) { this.events.push({ at: time, n: this.count += 1, run }); }
  upto(t) {
    for (;;) {
      let next; for (const e of this.events) if (e.at <= t && (!next || e.at < next.at || (e.at === next.at && e.n < next.n))) next = e;
      if (!next) break;
      this.events.splice(this.events.indexOf(next), 1);
      this.clockNow = Math.max(this.clockNow, next.at); next.run();
    }
    this.clockNow = t;
  }
  send() {
    const from = this.clockNow, { water } = this.costs(from / 1000);
    this.next = { from, done: this.free = Math.max(this.free, from) + water };
  }
  step(q, i, began) {
    const start = this.clockNow, { first, rest } = this.costs(start / 1000);
    if (!this.next) this.send();
    const mine = this.next, ready = Math.max(start, mine.done), map = Math.max(mine.done, Math.min(start, this.idleAt)) - mine.from;
    this.at(ready + first, () => {
      this.send();
      // Of two steps that go together the first one leaves most of what is only drawn.
      this.at(this.clockNow + (i + 1 < q.steps ? 0.4 : 1) * rest, () => {
        this.idleAt = this.clockNow;
        if (i + 1 < q.steps) { this.step(q, i + 1, began); return; }
        const end = this.clockNow, status = { compute: 'gpu', stepMs: first + rest, pipelineMs: { total: (end - began) / q.steps, deviceMap: map, water: ready - start, batchSteps: q.steps } };
        this.at(end + MESSAGE, () => {
          this.replying += q.steps;
          this.answers.push({ at: this.clockNow, total: end - began, water: ready - start }); if (this.answers.length > 400) this.answers.shift();
          this.port.onmessage({ data: { type: 'snapshot', snapshot: { ...q.buffers, status: { ...status, seaTime: this.replying / 60 } } } });
        });
      });
    });
  }
  drawPhysical() {
    this.draws += 1;
    const { fixed, area, page } = this.costs(this.clockNow / 1000), ms = fixed + area * this.ratio ** 2, sync = this.sync = { at: Infinity };
    this.at(this.clockNow + page, () => {
      const end = sync.at = this.free = Math.max(this.free, this.clockNow) + ms;
      this.at(end, () => this.pictureClock?.look());
    });
    this.ends.push(sync); if (this.ends.length > 6) this.ends.shift();
  }
  physicalFrame(elapsed, simElapsed) {
    this.callback += 1;
    const n = this.stepsFor(simElapsed);
    this.singleSteps = n > 1 ? 0 : this.singleSteps + 1; this.steps += n;
    this.host.stepTogether(stepsPerPicture(this.frameInterval()), true);
    this.host.advance(n);
    this.drawing = true; this.physicalRender(simElapsed); this.drawing = false;
  }
  play(hz, seconds, each) {
    const from = this.clockNow, n = Math.round(seconds * hz);
    for (let i = 1; i <= n; i += 1) {
      const t = Math.round((from + (i * 1000) / hz) * 10) / 10;
      this.upto(t);
      if (this.ends.filter((s) => s.at > t).length >= 2) continue;
      this.frame(t); this.pageWork = this.costs(t / 1000).page;
      each?.(t);
    }
    return this;
  }
}

/** The ways compared: today's game, the joined guard, and two cures tried on it. */
const WAYS = {
  old: () => {}, new: () => {},
  // The sea's own guard hears of every picture left out again.
  both: (c) => { const f = c.seaGuard.frame.bind(c.seaGuard); c.seaGuard.frame = (s) => f(s && { ...s, leftOut: (s.leftOut ?? 0) + (c.pictureHold?.leftOut ?? 0) / 60 }); },
  // Only of those left out while the picture guard rests.
  rests: (c) => {
    const f = c.seaGuard.frame.bind(c.seaGuard); let told = 0, seen = 0;
    c.seaGuard.frame = (s) => {
      const now = c.pictureHold?.leftOut ?? 0;
      if (s && s.wallMs < c.pictureGuard.restedAt + 100) told += now - seen;
      seen = now;
      return f(s && { ...s, leftOut: (s.leftOut ?? 0) + told / 60 });
    };
  },
};

function many(from = '0', to = '100', names = 'old,new', only = undefined) {
  const random = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let k = +from; k < +to; k += 1) {
    const r = random(1000 + k), between = (a, b) => a + (b - a) * r(), pick = (list) => list[Math.floor(r() * list.length)];
    const m = { limit: pick([60, 60, 60, 30, 30, 0]), hz: pick([60, 60, 60, 120, 120, 144, 75, 165]), hold: r() < 0.75, picture: between(4, 18), water: between(1.5, 6), page: between(2, 9), own: between(3, 11), dearer: between(1, 2), longer: between(1, 1.7), uneven: between(0.03, 0.2) };
    if (only !== undefined && m.limit !== +only) continue;
    const out = { k, ...Object.fromEntries(Object.entries(m).map(([key, v]) => [key, typeof v === 'number' ? +v.toFixed(2) : v])) };
    for (const way of names.split(',')) {
      const jitter = random(5000 + k), wave = (t) => (t < 9 || (t > 29 && t < 37) || t > 57 ? 0 : Math.min(1, (t < 33 ? t - 9 : t - 37) / 3));
      const about = () => 1 + m.uneven * (2 * jitter() - 1) + (jitter() < 0.02 ? 0.5 : 0);
      const costs = (t) => { const w = wave(t), p = m.picture * (1 + (m.dearer - 1) * w) * about(), own = m.own * (1 + (m.longer - 1) * w) * about(); return { fixed: 0.4 * p, area: 0.6 * p, water: m.water * about(), page: m.page * about(), first: 0.35 * own, rest: 0.65 * own }; };
      const c = new Ahead(m.limit, m.hold, costs, way === 'old'); WAYS[way](c);
      c.play(m.hz, 5);
      const goal = m.limit || Math.min(m.hz, 60), seconds = []; let width = 0, n = 0;
      for (let s = 0; s < 62; s += 1) {
        const draws = c.draws, sea = c.replying;
        c.play(m.hz, 1, () => { width += c.ratio; n += 1; });
        seconds.push((c.draws - draws) * Math.min(1, (c.replying - sea) / 60));
      }
      const mean = seconds.reduce((a, b) => a + b, 0) / seconds.length;
      const said = {}; for (const e of c.pictureGuard?.history ?? []) said[e.what] = (said[e.what] ?? 0) + 1;
      out[way] = [+mean.toFixed(2), seconds.filter((s) => s < 0.85 * goal).length, Math.round(Math.min(...seconds)), Math.round((100 * width) / n), said];
    }
    console.log(JSON.stringify(out));
  }
}

function odd() {
  const costs = (p, own) => () => ({ fixed: 0.4 * p, area: 0.6 * p, water: 2.5, page: 4, first: 0.35 * own, rest: 0.65 * own });
  const tell = (c, from, seconds) => { const said = {}; for (const e of c.pictureGuard?.history ?? []) said[e.what] = (said[e.what] ?? 0) + 1; delete said.sea; return `${((c.draws - from[0]) / seconds).toFixed(1)} a second, sea ${((100 * (c.replying - from[1])) / 60 / seconds).toFixed(1)} %, width ${c.ratio.toFixed(2)} ${JSON.stringify(said)}`; };
  console.log('light load, 60 s');
  for (const limit of [60, 30]) for (const hz of [60, 61, 62, 63, 64, 64.8, 65, 66, 67, 68, 70, 72, 75, 85, 90, 100, 120, 144, 165, 240]) {
    const out = ['old', 'new'].map((way) => { const c = new Ahead(limit, true, costs(4, 5), way === 'old'); WAYS[way](c); c.play(hz, 4); const from = [c.draws, c.replying]; c.play(hz, 60); return tell(c, from, 60); });
    if (out[0].split(',').slice(0, 2).join() !== out[1].split(',').slice(0, 2).join() || !out[1].endsWith('{}')) console.log(`limit ${limit}, ${hz} Hz: ${out[0]} -> ${out[1]}`);
  }
  console.log('4 s at the screen\'s pace, then the browser calls half as often: the first minute, and the second');
  for (const [hz, limit] of [[60, 60], [75, 60], [90, 60], [120, 60], [75, 30], [60, 30]]) for (const hold of [true, false]) {
    const out = ['old', 'new'].map((way) => { const c = new Ahead(limit, hold, costs(4, 5), way === 'old'); WAYS[way](c); c.play(hz, 4); const a = [c.draws, c.replying]; c.play(hz / 2, 60); const one = tell(c, a, 60), b = [c.draws, c.replying]; c.play(hz / 2, 60); return `${one}; then ${tell(c, b, 60)}`; });
    console.log(`${hz} -> ${hz / 2} Hz, limit ${limit}, hold ${hold}: ${out.join('\n      -> ')}`);
  }
}

const [mode = 'many', ...rest] = process.argv.slice(2);
if (mode === 'odd') odd(); else many(...rest);
