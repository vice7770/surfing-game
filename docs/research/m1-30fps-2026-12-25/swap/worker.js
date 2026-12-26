const early = []; onmessage = (e) => early.push(e);
const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }), device = await adapter.requestDevice();
const n = 1 << 17, data = device.createBuffer({ size: 4 * n, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC }), backs = [0, 1].map(() => device.createBuffer({ size: 262144, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }));
const module = device.createShaderModule({ code: `@group(0) @binding(0) var<storage, read_write> d: array<f32>; override TURNS: u32 = 64u;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id: vec3<u32>) { let i = id.x; var v = d[i]; for (var k = 0u; k < TURNS; k = k + 1u) { v = fract(v * 1.37 + d[(i + k * 97u) % ${n}u] * 0.31 + 0.1); } d[i] = v; }` });
const layout = device.createBindGroupLayout({ entries: [{ binding: 0, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'storage' } }] }), group = device.createBindGroup({ layout, entries: [{ binding: 0, resource: { buffer: data } }] });
const make = (turns) => device.createComputePipeline({ layout: device.createPipelineLayout({ bindGroupLayouts: [layout] }), compute: { module, entryPoint: 'main', constants: { TURNS: turns } } });
let turns = 64, pipeline = make(turns), k = 0;
const send = () => { const back = backs[k ^= 1], e = device.createCommandEncoder(), p = e.beginComputePass(); p.setPipeline(pipeline); p.setBindGroup(0, group); p.dispatchWorkgroups(n / 64); p.end(); e.copyBufferToBuffer(data, 0, back, 0, 262144); device.queue.submit([e.finish()]); return back.mapAsync(GPUMapMode.READ).then(() => { back.unmap(); return performance.now(); }); };
const alone = async () => { const v = []; for (let i = 0; i < 7; i += 1) { const t = performance.now(); v.push(await send() - t); } return v.sort((a, b) => a - b)[3]; };
const spin = (ms) => { const until = performance.now() + ms; while (performance.now() < until); };
let bodies = 7, first;
onmessage = async ({ data: m }) => {
  if (m.type === 'start') { bodies = m.bodies; const want = m.ms + 1.2; await alone(); for (let i = 0; i < 4; i += 1) { const ms = await alone(); turns = Math.max(4, Math.min(8000, Math.round(turns * want / ms))); pipeline = make(turns); } first = send(); postMessage({ type: 'ready', alone: await alone() }); return; }
  const t0 = performance.now(); await first; const t1 = performance.now(); spin(bodies); const t2 = performance.now(); await send(); const t3 = performance.now(); spin(bodies); first = send(); spin(3.5); postMessage({ type: 'answer', t: [performance.now() - t0, t1 - t0, t3 - t2] });
};
for (const e of early) onmessage(e);
