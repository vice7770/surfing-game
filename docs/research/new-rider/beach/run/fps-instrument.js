// Copied from canyon-middle W4 (2026-12-12) for the beach run frame rate: installed before the game's scripts. After round G13's B1 instrument, without its GPU
// timers (they add work to the frame being judged): the main-thread time of each frame callback and whether it drew,
// the frame intervals, and the sea's clock from the worker's status. Math.random is seeded so two loads see one sea.
(() => {
  let a = 0x5eed;
  Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const P = window.__w4 = { frames: [], sea: [], intervals: [], sampling: false, draws: 0 };
  for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) {
    const native = WebGL2RenderingContext.prototype[name];
    WebGL2RenderingContext.prototype[name] = function (...args) { P.draws += 1; return native.apply(this, args); };
  }
  const NativeWorker = window.Worker;
  window.Worker = class extends NativeWorker {
    constructor(...args) {
      super(...args);
      this.addEventListener('message', ({ data }) => { const s = data?.snapshot?.status; if (s && P.sampling) P.sea.push([performance.now(), s.seaTime]); });
    }
  };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (callback) => raf((time) => {
    const t0 = performance.now();
    const draws0 = P.draws;
    try { callback(time); } finally { if (P.sampling) P.frames.push({ time, work: performance.now() - t0, draws: P.draws - draws0 }); }
  });
  let last = 0;
  const loop = (time) => { if (P.sampling && last) P.intervals.push(time - last); last = time; raf(loop); };
  raf(loop);
  P.start = () => { P.frames = []; P.sea = []; P.intervals = []; P.sampling = true; };
  P.stop = () => { P.sampling = false; };
})();
