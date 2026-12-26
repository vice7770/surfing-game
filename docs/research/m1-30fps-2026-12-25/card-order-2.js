// For moments.mjs --script=... --timed, after card-order.js: what makes a step of the sea wait behind a second picture? Times from the start, ms.
const gl = R.getContext(), px = new Uint8Array(4), out = {};
const done = () => { R.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
const middle = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];
const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }), device = await adapter.requestDevice();
const n = 1 << 18, data = device.createBuffer({ size: 4 * n, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC }), back = device.createBuffer({ size: 4096, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
const module = device.createShaderModule({ code: `@group(0) @binding(0) var<storage, read_write> d: array<f32>; override TURNS: u32 = 64u;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id: vec3<u32>) { let i = id.x; var v = d[i]; for (var k = 0u; k < TURNS; k = k + 1u) { v = fract(v * 1.37 + d[(i + k * 97u) % ${n}u] * 0.31 + 0.1); } d[i] = v; }` });
const layout = device.createBindGroupLayout({ entries: [{ binding: 0, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'storage' } }] });
const group = device.createBindGroup({ layout, entries: [{ binding: 0, resource: { buffer: data } }] });
const make = (turns) => device.createComputePipeline({ layout: device.createPipelineLayout({ bindGroupLayouts: [layout] }), compute: { module, entryPoint: 'main', constants: { TURNS: turns } } });
const send = (pipeline) => { const e = device.createCommandEncoder(), p = e.beginComputePass(); p.setPipeline(pipeline); p.setBindGroup(0, group); p.dispatchWorkgroups(n / 64); p.end(); e.copyBufferToBuffer(data, 0, back, 0, 4096); device.queue.submit([e.finish()]); return back.mapAsync(GPUMapMode.READ).then(() => back.unmap()); };
let turns = 64, pipeline = make(turns);
const alone = async (k = 9) => { const v = []; for (let i = 0; i < k; i += 1) { const t = performance.now(); await send(pipeline); v.push(performance.now() - t); } return middle(v); };
await alone(3);
for (let i = 0; i < 3; i += 1) { const ms = await alone(5); turns = Math.max(8, Math.round((turns * 5) / ms)); pipeline = make(turns); await alone(2); }
const C = await alone();
const picture = () => { D.renderView(H.camera); gl.flush(); };
const pictures = []; for (let i = 0; i < 7; i += 1) { done(); const t = performance.now(); picture(); done(); pictures.push(performance.now() - t); }
const P = middle(pictures);
out['alone'] = `step ${C.toFixed(1)}, picture ${P.toFixed(1)}`;
const small = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 4, 4); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST); gl.flush(); R.resetState(); };
const canvas2 = document.createElement('canvas'); canvas2.width = canvas2.height = 64; const other = canvas2.getContext('webgl2');
const elsewhere = () => { other.clearColor(Math.random(), 0, 0, 1); other.clear(other.COLOR_BUFFER_BIT); other.flush(); };
const run = async (name, plan) => { const back = [], ends = []; for (let i = 0; i < 7; i += 1) { done(); await new Promise((r) => setTimeout(r, 5)); const t = performance.now(), marks = []; for (const what of plan) { if (what === 'P') picture(); else if (what === 's') small(); else if (what === 'e') elsewhere(); else if (what === 'w') await new Promise((r) => setTimeout(r, 6)); else marks.push(send(pipeline).then(() => performance.now() - t)); if (what === 'C') { /* one map at a time */ await marks.at(-1); } } const all = await Promise.all(marks); back.push(all); done(); ends.push(performance.now() - t); }
  out[name] = `steps back after ${back[0].map((_, k) => middle(back.map((b) => b[k])).toFixed(1)).join(', ')}; all there after ${middle(ends).toFixed(1)}`; };
await run('picture, step', ['P', 'C']);
await run('picture, a small clear in the same context, step', ['P', 's', 'C']);
await run('picture, a clear in another WebGL context, step', ['P', 'e', 'C']);
await run('picture, picture, step', ['P', 'P', 'C']);
await run('picture, 6 ms, step', ['P', 'w', 'C']);
await run('picture, step, step', ['P', 'C', 'C']);
await run('picture, step, step, step', ['P', 'C', 'C', 'C']);
await run('picture, picture, step, step', ['P', 'P', 'C', 'C']);
device.destroy(); return out;
