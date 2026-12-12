// Frame-gap round (2026-12-12): installed before the game's scripts. After W4's fps-instrument.js
// (docs/research/canyon-middle-2026-12-12), with every rAF callback kept raw so the game's 60 fps cap can be replayed
// offline: each callback's timestamp (the value the game's frame clock sees), when it actually ran (performance.now()),
// its main-thread ms and how many draw calls it made. Also: the sea's clock from the worker's status, live WebGL object
// counts (buffers, textures, framebuffers, programs, vertex arrays: anything piling up in the page), and, when
// window.__FG_OPTS.gpu is set before this runs, a whole-callback GPU timer (EXT_disjoint_timer_query_webgl2; one query
// per drawing callback, so it is off by default: it adds work to the frame being judged). It also keeps the game loop's
// first 40 callbacks after the page loads (window.__fg.first), whatever the sampling.
// Math.random is seeded, as in W4's instrument, so two loads see one sea.
(() => {
  const OPTS = window.__FG_OPTS ?? {};
  let a = 0x5eed;
  Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const P = window.__fg = { frames: [], first: [], sea: [], sampling: false, draws: 0, gl: {}, gpuOn: !!OPTS.gpu, timer: null, gpuPending: [], gpuDone: 0, gpuDisjoint: 0 };
  const proto = WebGL2RenderingContext.prototype;
  for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) {
    const native = proto[name];
    proto[name] = function (...args) { P.draws += 1; return native.apply(this, args); };
  }
  // Live GL objects: created minus deleted, per kind.
  for (const kind of ['Buffer', 'Texture', 'Framebuffer', 'Renderbuffer', 'Program', 'Shader', 'VertexArray']) {
    const create = proto[`create${kind}`];
    const del = proto[`delete${kind}`];
    P.gl[kind] = 0;
    proto[`create${kind}`] = function (...args) { const o = create.apply(this, args); if (o) P.gl[kind] += 1; return o; };
    proto[`delete${kind}`] = function (o, ...args) { if (o) P.gl[kind] -= 1; return del.call(this, o, ...args); };
  }
  let gl = null;
  let ext = null;
  const getContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
    const c = getContext.call(this, type, ...rest);
    if (c && type === 'webgl2' && !gl) { gl = c; if (P.gpuOn) { ext = c.getExtension('EXT_disjoint_timer_query_webgl2'); P.timer = !!ext; } }
    return c;
  };
  const NativeWorker = window.Worker;
  window.Worker = class extends NativeWorker {
    constructor(...args) {
      super(...args);
      this.addEventListener('message', ({ data }) => { const s = data?.snapshot?.status; if (s && P.sampling) P.sea.push([performance.now(), s.seaTime]); });
    }
  };
  // Collect finished GPU queries (results arrive a few frames later).
  const collect = () => {
    if (!ext || !P.gpuPending.length) return;
    if (gl.getParameter(ext.GPU_DISJOINT_EXT)) { P.gpuDisjoint += 1; for (const p of P.gpuPending) gl.deleteQuery(p.q); P.gpuPending = []; return; }
    while (P.gpuPending.length) {
      const p = P.gpuPending[0];
      if (!gl.getQueryParameter(p.q, gl.QUERY_RESULT_AVAILABLE)) break;
      const ns = gl.getQueryParameter(p.q, gl.QUERY_RESULT);
      gl.deleteQuery(p.q);
      P.gpuPending.shift();
      if (p.frame) p.frame.gpu = ns / 1e6;
      P.gpuDone += 1;
    }
  };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (callback) => raf((time) => {
    const t0 = performance.now();
    const draws0 = P.draws;
    let q = null;
    if (ext && P.sampling) { collect(); q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); }
    try { callback(time); } finally {
      if (q) gl.endQuery(ext.TIME_ELAPSED_EXT);
      // The game's loop (its callback is the field `frame`): its first callbacks, whose first sets the cap's clock.
      if (P.first.length < 40 && callback.name === 'frame') P.first.push({ time, at: t0, draws: P.draws - draws0 });
      if (P.sampling) {
        const f = { time, at: t0, work: performance.now() - t0, draws: P.draws - draws0 };
        P.frames.push(f);
        if (q) { if (f.draws > 0) P.gpuPending.push({ q, frame: f }); else gl.deleteQuery(q); }
      } else if (q) gl.deleteQuery(q);
    }
  });
  P.start = () => { P.frames = []; P.sea = []; P.sampling = true; };
  P.stop = () => { P.sampling = false; };
  P.flushGpu = () => { collect(); return P.gpuPending.length; };
})();
