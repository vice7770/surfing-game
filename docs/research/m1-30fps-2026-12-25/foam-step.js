// For moments.mjs --script=... --timed: what one step of the live foam costs the card, whole and without each of its passes.
// Only for builds up to c34709b07. Since e92745724 a step wipes the ring and then draws the pieces into it: "without motion" leaves it empty, and every reading after that is of a sea without foam.
const live = D.mode.liveFoam, out = {};
if (!live) return { foam: 'no live foam' };
const m = live.motion, gl = R.getContext(), px = new Uint8Array(4);
const done = () => { R.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
const eye = { x: m.eye.x, y: m.eye.y, z: m.eye.z, w: m.eye.w };
let clock = live.time;
const steps = (n, fresh) => { for (let i = 0; i < n; i += 1) { clock += 1 / 60; m.step(R, clock, live.thrown, 0, eye, { fresh, lag: 0 }); } };
const timed = (n, fresh = 'same') => { steps(2, fresh); done(); const from = performance.now(); steps(n, fresh); const page = performance.now() - from; done(); return [(performance.now() - from) / n, page / n]; };
const middle = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];
const passes = m.parts.passes, names = Object.keys(passes);
out.rows = `idle ${m.idle}, rows filled ${m.rows.filled}, places ${m.rows.filled * 512}, far steps ${m.farSteps}`;
out.targets = JSON.stringify(Object.fromEntries(Object.entries(m.parts.targets).map(([k, t]) => { const one = t?.texture ? t : t?.[0] ?? t; return [k, one?.width ? `${one.width}x${one.height}` : typeof one]; })));
const arms = [['a whole step', () => () => {}, 'same'], ['a whole step with new water', () => () => {}, 1 / 60], ...names.map((name) => [`without ${name}`, () => { const p = passes[name], was = p.draw; p.draw = () => {}; return () => { p.draw = was; }; }, 1 / 60])];
const reads = arms.map(() => []);
for (const [, set, fresh] of arms) { const undo = set(); timed(1, fresh); undo(); }
for (let round = 0; round < 5; round += 1) for (let i = 0; i < arms.length; i += 1) { const undo = arms[i][1](); reads[i].push(timed(12, arms[i][2])); undo(); }
const whole = middle(reads[1].map((r) => r[0]));
arms.forEach(([name], i) => { const ms = middle(reads[i].map((r) => r[0])); out[name] = `${ms.toFixed(2)} ms (page ${middle(reads[i].map((r) => r[1])).toFixed(2)})${i > 1 ? `, saves ${(whole - ms).toFixed(2)}` : ''}`; });
return out;
