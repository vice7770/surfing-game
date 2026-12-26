// For moments.mjs --script=... --timed: does this card work out a step of the sea (WebGPU) beside a picture (WebGL), or after it?
// A made-up compute job of about 4.5 ms stands for the step. Times from the start of the two, ms.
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
const both = async (first) => { const steps = [], ends = []; for (let i = 0; i < 9; i += 1) { done(); await new Promise((r) => setTimeout(r, 5)); const t = performance.now(); let wait; if (first === 'picture') { picture(); wait = send(pipeline); } else { wait = send(pipeline); picture(); } await wait; steps.push(performance.now() - t); done(); ends.push(performance.now() - t); } return `step back after ${middle(steps).toFixed(1)}, picture there after ${middle(ends).toFixed(1)}`; };
out['picture sent first'] = await both('picture');
out['step sent first'] = await both('step');
// Two pictures in the queue, as when the page is ahead of the card.
const two = []; for (let i = 0; i < 5; i += 1) { done(); const t = performance.now(); picture(); picture(); await send(pipeline); two.push(performance.now() - t); done(); }
out['two pictures sent first'] = `step back after ${middle(two).toFixed(1)}`;
// Steps one after another beside pictures one after another, for 1.2 s: how many of each.
for (const gap of [0, 33.3]) { done(); const from = performance.now(); let stop = false, steps = 0, drawn = 0; const chain = (async () => { while (!stop) { await send(pipeline); steps += 1; } })();
  let next = from; while (performance.now() - from < 1200) { picture(); drawn += 1; const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); while (gl.getSyncParameter(sync, gl.SYNC_STATUS) !== gl.SIGNALED) await new Promise((r) => setTimeout(r, 0)); gl.deleteSync(sync); next += gap; const rest = next - performance.now(); if (gap && rest > 0) await new Promise((r) => setTimeout(r, rest)); else next = performance.now(); }
  stop = true; await chain; const s = (performance.now() - from) / 1000; out[gap ? 'steps without a pause beside 30 pictures a second' : 'steps without a pause beside pictures without a pause'] = `${(steps / s).toFixed(0)} steps and ${(drawn / s).toFixed(1)} pictures a second`; }
device.destroy(); return out;
