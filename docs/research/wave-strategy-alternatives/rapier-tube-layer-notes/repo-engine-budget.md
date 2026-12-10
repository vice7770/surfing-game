# What the repo already has: runtime, frame budget and the board/rider–water path (for a particle tube layer)

*Read-only study, 2026-11-30. The code was read at this worktree's HEAD, which is `main` at `1a29a6c7` (2026-11-18). The
coupling lines were also checked with `git show` on `claude/ride-everything` `62ebc8d5` (2026-11-30) and
`claude/lean-speed` `7c1f4198` (2026-11-28, the surfer's source base). No game process, test, script or browser was
run. Tags: **[measured]** a recorded run; **[modelled]** an estimate that a study itself made; **[inferred]** my own
reading or arithmetic; **[code]** a constant or rule in the source. Every number carries its date and machine.*

## 1. Sea runtime: what runs where, the grid, and steps per frame

### Takeaway
Almost all of the game's physics runs in one Web Worker: the sea, the lip, foam, spray, bubbles, and the board and rider.
Only the Boussinesq water step runs on the GPU (WebGPU compute, started from that same worker). The worker reads the whole
result back every 1/60 s step, and then the CPU parts run on it. The main thread only sends input and draws the latest
snapshot with three.js WebGL.

### Cited Findings
- **Main thread.** three.js `WebGLRenderer({ antialias: true, stencil: true, powerPreference: 'high-performance' })`
  — `src/main.ts:11`, `src/main.ts:259` [code].
- **Page clock.** A fixed 1/60 s step. The accumulator holds at most 4 steps, and a display frame asks for at most 3
  steps — `src/main.ts:183`, `src/main.ts:756-761` [code]. Input travels with each request — `src/main.ts:773`,
  `src/game/PhysicalMode.ts:2017-2038`.
- **The worker.** `new Worker(new URL('./surfZoneWorker.ts', import.meta.url), { type: 'module' })`
  — `src/game/WorkerSurfZone.ts:16-18`. The surf zone runs in the page only when there is no Worker or with `?inpage`
  — `src/main.ts:106`.
- **The worker entry** builds `SurfZoneWorkerCore` with `GpuBoussinesq.create` as its device factory: stage 2 water on
  the GPU where WebGPU allows, else on the CPU — `src/game/surfZoneWorker.ts:5-8`.
- **The worker owns the whole `SurfZoneRunner`.** Each step, in order: water and lip; the contact surface; the board and
  rider (`session.step`); lip strikes on the rider; bubbles; spray; sounds. Then the snapshot is filled
  — `src/wave/SurfZoneRunner.ts:601-616`, `src/wave/SurfZoneRunner.ts:753-821`,
  `src/game/SurfZoneWorkerCore.ts:40-46`, `src/game/SurfZoneWorkerCore.ts:191-204`.
- **Messaging.** One request in flight. At most 6 steps wait in the queue; extra requested time is dropped (the sea
  then runs slower than real time). One step per snapshot — `src/game/WorkerSurfZone.ts:20-23`,
  `src/game/WorkerSurfZone.ts:183-196` [code]. Two buffer sets take turns and are transferred, not copied
  — `src/game/WorkerSurfZone.ts:69-73`, `src/game/SurfZoneWorkerCore.ts:28-35`.
- **How the GPU tier is chosen (in the worker).** With `compute: 'auto'`, the worker makes the GPU device first and
  spins the sea up on it; otherwise it starts the CPU runner — `src/game/SurfZoneWorkerCore.ts:91-126`.
  `GpuBoussinesq.create` asks for a high-performance adapter and checks that 55 float fields × all cells fit the
  storage-buffer limit — `src/wave/gpu/GpuBoussinesq.ts:374-392`, `src/wave/gpu/boussinesqWgsl.ts:19` [code].
  It refuses stage 1, unsupported relaxation zones, and a periodic grid under 3 columns
  — `src/wave/gpu/GpuBoussinesq.ts:62-70`. If no device answers within 15 s, the sea steps on the CPU
  — `src/wave/SurfZoneRunner.ts:307`, `src/wave/SurfZoneRunner.ts:683-715` [code]. `?barrelGpu=off` keeps the
  periodic pool sea on the CPU — `src/wave/SurfZoneRunner.ts:688-692`.
- **The player's setting.** "Water simulation: Fast" means stage 1 on the CPU (`compute: 'cpu'`); otherwise
  `compute: 'auto'` — `src/game/Graphics.ts:103-111`. Auto keeps stage 2 when the median step is ≤ 15 ms
  (`STAGE2_REALTIME_MS`) — `src/game/Graphics.ts:127-132`, `src/game/Graphics.ts:196-200`. The step budget is 16.7 ms
  (`STEP_BUDGET_MS`), and a ride is assumed to cost 1.2 × the menu's worker step — `src/game/Graphics.ts:140-141`,
  `src/game/Graphics.ts:180-184`, `docs/research/m1-readback-2026-10-17/README.md:85-89`. The Reef, Padang and the
  Pool always run stage 2 — `src/wave/SurfZoneSimulation.ts:960-970`.
- **What the GPU does.** Only the Boussinesq step, "the same kernels as BoussinesqSolver in 32-bit floats". The CPU
  consumers (breaking model, lip, foam, board) then run on the read-back water — `src/wave/gpu/GpuBoussinesq.ts:186-194`.
  17 compute kernels per CFL substep, workgroup size 64 — `src/wave/gpu/boussinesqWgsl.ts:178`,
  `src/wave/gpu/boussinesqWgsl.ts:745`. All substeps and the readback copies go in one submission (commit `834d0e02`)
  — `src/wave/gpu/GpuBoussinesq.ts:486-516`, `docs/research/m1-readback-2026-10-17/README.md:53`.
- **The CPU consumers in the step.** Breaking, the spilling front, the roller, the lip, foam, aeration
  — `src/wave/SurfZoneSimulation.ts:2237-2288`; then contact, board and rider, bubbles, spray, sounds
  — `src/wave/SurfZoneRunner.ts:753-821`; the same list in `docs/research/m1-readback-2026-10-17/README.md:19`.
- **The grid.** 1 m cells along shore, 1 m rows in the fine zone, 4 m rows offshore
  — `src/wave/SurfZoneSimulation.ts:1143-1145` [code]. The Canyon's window is 400 m along shore
  — `src/wave/Bathymetry.ts:336-338`, `src/wave/SurfZoneSimulation.ts:950-958` [code].
- **Canyon cell count.** 400 × 451 = 180,400 cells and 401 × 511 = 204,911 render nodes (M1 Air, 2026-10-29)
  [measured] — `docs/research/canyon-perf-2026-10-29/README.md:105-107`. Version B (the `?canyonWaves=true` layout)
  has the same 400 × 451 grid at Medium (2026-11-01) [measured] — `docs/research/canyon-b-2026-11-01/cost.txt:1`,
  `docs/research/canyon-b-2026-11-01/README.md:274`. `?canyonWaves=true` sets `canyonBed: 'b'`
  — `src/game/PhysicalMode.ts:1497-1504`.
- **Pool Barrel cell count.** 104,720 cells (M4 Pro survey, 2026-11-06) [measured]
  — `docs/research/fps/2026-11-06-m4-pro-barrel-1.5m-default.json` (`solver` field); 374 rows of 280 cells
  — `docs/research/barrel-gpu-2026-11-06/README.md:60-61`.
- **The Big swell** is Hs 2.4 m, Tp 14 s — `src/game/SurfConditions.ts:80` [code]. The GPU tier's sea has 64
  components; the CPU default is 24 — `src/game/PhysicalMode.ts:167-168`, `src/wave/SurfZoneSimulation.ts:972-973`.
- **Steps per frame.** One 1/60 s water step per 1/60 s of game time. At the Canyon's Big swell the 1/60 s step needed
  no CFL split in 1,800 steps, and the device reported 1.00 substeps a step (M1 Air, 2026-10-29) [measured]
  — `docs/research/canyon-perf-2026-10-29/README.md:116-125`.
- **The owner's ride address** (the stability benchmark's): `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two`
  `&stanceReach=keep&deepen=on` — `claude/lean-speed:docs/research/stability/README.md:30`.

### Inferences
- A particle layer that must act on the rider every step belongs in the worker. The rider, the water arrays and the lip
  parcels all live there, in one thread, in one fixed order [inferred from the order above].
- The worker's GPU device already holds the whole water state each step: 55 fields × 180,400 cells × 4 B ≈ 39.7 MB at
  the Canyon [inferred arithmetic]. A WebGPU particle pass on that device could read the water in place, with no new
  upload.
- The page draws with WebGL. A WebGL context and the worker's WebGPU device cannot share buffers. So particles simulated
  on the GPU would have to come back to the CPU and travel in the snapshot, as the spray does today [inferred].

### Gaps
- I found no recorded cell count for the Canyon's Big swell after 2026-11-01. The tank's offshore zone grows with the
  wavelength (`src/wave/SurfZoneSimulation.ts:1083-1084`), so Big may have more rows than Medium's 451 [inferred].

## 2. Recorded costs per frame on the owner's machines, and the headroom at 60 fps

### Takeaway
On the M4 Pro, the newest full record is the Wave Pool Barrel (2026-11-06): worker about 7.5 ms a step, WebGL GPU about
5.7 ms a frame, WebGPU water about 4 ms a step, main thread 0.1–2.2 ms (p50). There is **no recorded M4 Pro run at the
400 m Canyon**. On the M1 Air the Canyon's worker step is at or over the 16.7 ms budget (17.7–18.4 ms measured before a
fix, about 15.6 ms modelled after it). So the M1 has no headroom there.

### Cited Findings
- **Machines.** M4 Pro: MacBook Pro (Mac16,8), Apple M4 Pro, 20-core GPU, 48 GB, 120 Hz display
  — `docs/research/fps-report.md:21-40`. M1 Air: MacBook Air, Apple M1 (4P + 4E cores), 8-core GPU, 8 GB
  — `docs/research/canyon-perf-2026-10-29/README.md:39-44`.
- **The frame budget.** Every preset caps the game at 60 fps (`frameLimit: 60`), so one frame has 16.7 ms
  — `src/game/Graphics.ts:7-24`, `src/game/Graphics.ts:109` [code]. The worker's budget for one step is also 16.7 ms
  — `src/game/Graphics.ts:140-141`. The 15 ms Auto threshold "leaves 1.7 ms of headroom" — `src/game/Graphics.ts:127-132`.

**M4 Pro, Wave Pool Barrel 1.5 m, High preset, 2240 × 1260, Chrome 156, on battery (41–47 %), commit `cc6447b6`,
2026-11-06 [measured]** — `docs/research/fps/2026-11-06-m4-pro-barrel-1.5m-default.json` (first result):
- 120 fps on the 120 Hz display, 1 % low 107.5 fps, frame 8.3 ms p50.
- WebGL GPU time 5.66 ms p50 (6.19 p95). Main thread 0.1 ms p50 (3.3 p95).
- Worker per step, p50: **total 7.5 ms** (8.1 p95); step 5.4; snapshot 1.9 (its fields 1.8); foam 1.2; front 1.1;
  aeration 0.9; contact 0.6; water (CPU side) 0.4; board 0.3; summary 0.2; breaking 0.1; bubbles 0.1; spray 0.1; lip 0.0.
- GPU water: 4.0–4.2 ms a step (the `solver` field). Device map wait 5.3 ms p50 (5.9 p95); unpack 0.4; CFL scan 0.2;
  one map and one submission a step.
- Traffic: 3,769,920 bytes read back and 10–41 kB uploaded a step.
- Sea at 1.00× real time; 60 fresh snapshots a second.
- The same day's other arms: WebGL GPU 5.45–5.82 ms p50; worker total 6.8–8.5 ms p50; main thread 0.1–2.2 ms p50
  (2.2–3.8 p95) — the other `docs/research/fps/2026-11-06-m4-pro-barrel-1.5m-*.json` files [measured].
- The same scene with the sea forced onto the CPU (`?barrelGpu=off`): water 30.5 ms, worker 36.7 ms, sea at 0.45× real
  time, 27 snapshots a second [measured] — `docs/research/fps/2026-11-06-m4-pro-barrel-1.5m-barrelgpuoff.json`. Before
  the GPU fix the owner saw about 10 fps there — `docs/research/barrel-gpu-2026-11-06/README.md:3-6`.

**M4 Pro, 2026-09-26, commit `aa1afc9`, on AC, older and smaller grids (37,280 cells) [measured]**
— `docs/research/fps/README.md:23-33`, `docs/research/performance-study.md:7`:
- A ride used 4.7–5.4 ms of GPU at High; main thread 0.4–0.9 ms; WebGPU water 3.0–3.5 ms a step; stage 2 on the CPU
  7.1 ms a step.

**M1 Air, Canyon 400 m window (180,400 cells), GPU tier, idle rider, hidden browser pane, `main` `8c7b6b22`, 2026-10-29
[measured]** — `docs/research/canyon-perf-2026-10-29/README.md`:
- Worker per step: 17.7–18.4 ms at the Medium preset (0.89–0.90× real time); 23–28 ms at High (in the slower state)
  — `:16-19`, `:57-64`.
- Where the Medium step goes (fast state): step 11.2 ms = water commit 0.9 + pack and send 1.1 + CFL scan 0.6 + foam 3.5
  + aeration 1.9 + breaking and spilling front 1.3 + board 0.5 + the rest (roller, curl, bubbles, spray) about 1.4;
  snapshot 6.7 (its fields 6.2); summary 0.4 — `:73-84`.
- The device waits about 7.3 ms for its readback, hidden by the prefetch. 2.2 MB go up and 6.5 MB come back a step
  — `:86-88`.
- The study's fixes (identical output): −3.5 to −4.1 ms a step (−13 to −15 %); upload down to 15–33 kB. About 15.6 ms a
  step (1.07× real time) at Medium [modelled, from a paired ratio] — `:24-29`, `:221-229`.
- The page's GPU frame from the start camera, 1280 × 720: 8.91 ms at Medium, 10.78 ms at High — `:136-141`. On the M1
  the page's drawing shares the GPU with the water's own step — `:148`.
- In Node on the M1: the CPU stages 11.95–13.65 ms; the stage 2 water on the CPU 76.5–79.2 ms a 1/60 s step
  — `:94-103`. Stage 1 (the Fast tier): about 63 ms a step, 0.27× real time — `:111-114`.

**Other records**
- Canyon version B, CPU water at Medium, 1/30 s steps: 83 ms a step (0.46 µs a cell); the old layout 127 ms mean, because
  half its steps needed two CFL substeps. The machine is not named. 2026-11-01 [measured]
  — `docs/research/canyon-b-2026-11-01/README.md:264-277`, `docs/research/canyon-b-2026-11-01/cost.txt:1-10`.
- M1 Air, Canyon Medium (then 101,760 cells), hidden pane, loaded machine, 2026-10-17 [measured]
  — `docs/research/m1-readback-2026-10-17/README.md:62-79`: worker 14.6 ms a step when calm (solo path); 24.8 ms when the
  page is busy 6 ms a step; 68.4 ms when the page's drawing is GPU-bound at 19 fps. The calm step without the GPU wait:
  foam 2.8–3.2, aeration 1.9–2.3, board 0.9, breaking 0.7, snapshot 4.4–5.8, pack + CFL + unpack about 1.7 ms.
- Auto on the M1 lands on Medium (calm) or Low (busy); the High trial drew 13.8 fps
  — `docs/research/m1-readback-2026-10-17/README.md:98`.
- Padang's barrel loft on the page's main thread: 10–11 ms per snapshot on a loaded M1 (2026-10-22) [measured]
  — `docs/research/perf-2026-10-22/README.md:18`.
- A third recorded machine, an Apple M5 Pro (2026-10-03/04): Padang Big at High drew 60 FPS, with the whole pipeline at
  12.1/17.0 ms p50/p95 after the prefetch [measured] — `docs/research/performance-simplification.md:7-9`.

### Inferences
- **M4 Pro, pool Barrel** [inferred from the 2026-11-06 numbers]: the worker has about 16.7 − 7.5 ≈ 9 ms free a step
  (about 8.6 ms at p95). The GPU carries about 5.7 ms of WebGL plus about 4 ms of WebGPU water, so roughly 7 ms remain
  in a 60 fps frame. The main thread has more than 12 ms free. Note: an ANGLE GPU timer can also count other work on
  the GPU (`docs/research/fps-report.md:12-13`).
- **M4 Pro, 400 m Canyon: not measured.** Two rough scalings give about 10–13 ms a worker step: (a) the pool's 7.5 ms ×
  1.72 (180,400 / 104,720 cells), because "every stage that walks the cells or the render nodes" grew 50–60 % with
  +54 % cells (`docs/research/canyon-perf-2026-10-29/README.md:20`, `:150-157`); (b) the M1's about 15.6 ms ÷ about
  1.6, the M4/M1 single-core estimate in `docs/research/pool-barrel-perf-2026-11-06/README.md:28-29`. That would leave
  roughly 4–7 ms a step. This is a guess until the owner's survey runs there.
- **M1 Air, Canyon:** at most about 1 ms of worker time is left in the fast state, and none in the slow state. The GPU
  wait already grows when the page draws. A new layer "without performance hit" is not possible on the M1 at the Canyon
  unless something else is cut [inferred].
- The brief's "about 100 ms a step in Node" for the CPU solver fits the record: 76.5–79.2 ms at 1/60 s (M1) and
  83–162 ms at 1/30 s (version B and the old layout). On the GPU tier that cost leaves the CPU [inferred].

### Gaps
- No recorded M4 Pro run at the 400 m Canyon, with `?canyonWaves=true`, the Big swell and a standing rider (`?rider=new`).
- No recorded cost of the standing rider's step (16 or 32 substeps) at the Canyon. The "board" stage numbers above
  (0.3–0.9 ms) come from idle, prone or riderless boards. A lone board's 300 water samples cost 0.49–0.50 ms a step
  (M1, Node, 2026-11-06) [measured] — `docs/research/pool-barrel-perf-2026-11-06/README.md:79`.
- No tube cost at the Canyon, where the swept tube is off by default. Elsewhere: a rider wholly in a tube cost about
  2.1 ms of CPU a step, and a loft update about 10 ms (M1, load 25–30, 2026-10-01) [measured]
  — `docs/research/water-physics/consult-log.md:112`.

## 3. How GPU data comes back to the CPU, and its latency

### Takeaway
Every 1/60 s step the worker reads back the whole grid's 9 water fields with one asynchronous `mapAsync`. The board then
samples water of that same step, so there is no lag in simulated time. The wall-time wait was 4.1–5.3 ms p50 (up to
9.7 ms p95) on the M4 Pro (pool, 2026-11-06) and 4.5 ms (idle GPU) to 16–40 ms (page drawing) on the M1. A "solo prefetch" runs step N+1 on the GPU
while the CPU finishes step N, which hides most of the wait.

### Cited Findings
- **Up.** Only the h, qx, qz cells that the CPU changed since the last unpack (board reactions, lip throws and landings),
  merged into runs — `src/wave/gpu/GpuBoussinesq.ts:11-25`, `src/wave/gpu/GpuBoussinesq.ts:220-225`. Since canyon-perf:
  2.2 MB → 15–33 kB a step (M1, 2026-10-29) [measured] — `docs/research/canyon-perf-2026-10-29/README.md:187-196`.
- **Encode.** The CFL substeps' kernels, then 9 `copyBufferToBuffer` into a `MAP_READ` staging buffer, all in one
  submission — `src/wave/gpu/GpuBoussinesq.ts:267`, `src/wave/gpu/GpuBoussinesq.ts:496-516` [code].
- **Map.** `await this.staging.mapAsync(GPUMapMode.READ)` — `src/wave/gpu/GpuBoussinesq.ts:536`. Then the 9 Float32
  planes are widened into the solver's Float64 arrays — `src/wave/gpu/GpuBoussinesq.ts:42-55`, `:541`, `:571` [code].
- **The 9 fields:** H, QX, QZ, RATEH (η_t), STRENGTH, AGE, NU, PREDX, PREDZ — `src/wave/gpu/GpuBoussinesq.ts:22-23`.
  Which ones are read every step, and which could be read less — `docs/research/m1-readback-2026-10-17/README.md:34-45`.
- **Bytes.** 1,223 kB up and 3,663 kB back a step at the Canyon's then 101,760 cells (M1, 2026-10-17) [measured]
  — `docs/research/m1-readback-2026-10-17/README.md:14`, `:73`. 6.5 MB back a step at 180,400 cells (M1, 2026-10-29)
  [measured] — `docs/research/canyon-perf-2026-10-29/README.md:88`. 3.77 MB back a step at the pool (M4 Pro, 2026-11-06)
  [measured] — `docs/research/fps/2026-11-06-m4-pro-barrel-1.5m-default.json`.
- **Sync or async.** Async. The worker awaits the map; the main thread never waits for it
  — `src/game/SurfZoneWorkerCore.ts:140-147`, `src/game/WorkerSurfZone.ts:183-196` [code].
- **Wait in wall time.** M1: about 4.5 ms on an idle GPU; 16–40 ms when the page's drawing keeps the GPU busy (2026-10-17)
  [measured] — `docs/research/m1-readback-2026-10-17/README.md:17`. M1 Canyon: about 7.3 ms (fast state), 9.0–11.9 ms
  (slow state) (2026-10-29) [measured] — `docs/research/canyon-perf-2026-10-29/README.md:86`, `:223-227`. M4 Pro pool:
  4.1–5.3 ms p50, 5.6–9.7 ms p95 (2026-11-06) [measured] — `deviceMap` in `docs/research/fps/2026-11-06-*.json`.
- **Unpack cost.** 0.5–0.6 ms on a calm M1; 0.9–2.1 ms at 400 m [measured]
  — `docs/research/m1-readback-2026-10-17/README.md:45`, `docs/research/canyon-perf-2026-10-29/README.md:173`.
- **Lag in simulated steps.** The device step is committed before the board samples it (`advanceAsync` awaits
  `stepAsync`, then runs `afterWater`) — `src/wave/SurfZoneRunner.ts:638-646`, `src/wave/SurfZoneSimulation.ts:2208-2223`.
  So the board feels the water of the same step (0 steps of lag). Its reaction reaches the GPU with the next step's
  upload, one step (16.7 ms of game time) later [code; inferred].
- **The solo prefetch** (commit `38ff9ef3`, every default offline host): step N+1 is submitted while the worker fills and
  publishes step N, and the physics stays identical — `docs/research/m1-readback-2026-10-17/README.md:51`,
  `src/game/WorkerSurfZone.ts:123-128`, `src/wave/SurfZoneRunner.ts:621-630`, `src/wave/SurfZoneRunner.ts:644`,
  `src/wave/SurfZoneSimulation.ts:2156-2197`. It is dropped when other players' pushes arrive or a batch has more than
  one step — `src/wave/SurfZoneRunner.ts:635`. On a calm M1 it cut the water on the critical path from 6.0 to 0.6 ms, and
  the worker from 18.6 to 14.6 ms a step (2026-10-17) [measured] — `docs/research/m1-readback-2026-10-17/README.md:66-71`.
- **Not built:** a pipeline with several steps in flight (board, lip and remote edits applied one step late). It would
  change the coupling's timing — `docs/research/m1-readback-2026-10-17/README.md:102`,
  `docs/research/m1-cpu-2026-10-19/README.md:104`.

### Inferences
- The readback is already large: 6.5 MB × 60 ≈ 390 MB/s at the Canyon on the M1, and 3.77 MB × 60 ≈ 226 MB/s at the pool
  on the M4 Pro [inferred arithmetic].
- A GPU particle layer whose forces must reach the rider would need its own readback. It could ride in the same staging
  buffer and the same single map a step, so it would add bytes, not a new round trip [inferred].
- Particle positions computed on the GPU would also need this readback before the WebGL page can draw them [inferred].

### Gaps
- No recorded readback wait on the M4 Pro at the 400 m Canyon.

## 4. Renderer, GPU compute, cross-origin isolation, and WASM in the build

### Takeaway
The page draws with three.js `WebGLRenderer`. There is no `WebGPURenderer`, no TSL and no three.js compute. The only
WebGPU code is the Boussinesq solver (17 WGSL kernels), run from the worker. The page is not cross-origin isolated on the
dev server, the production server or Fly, so `SharedArrayBuffer` and WASM threads are not available as deployed. One small
WASM module runs today: three's meshopt decoder, for the surfer model.

### Cited Findings
- `WebGLRenderer` on the page — `src/main.ts:259`. Other WebGL users: dev sheets and the surfer preview
  — `src/dev/characterSheet.ts:59`, `src/scene/character/SurferPreview.ts:58`.
- A search of `src` for `three/webgpu`, `three/tsl`, `WebGPURenderer` and storage-buffer attributes found nothing
  [code search, 2026-11-30].
- ADR 0002 (2026-09-25) keeps the renderer on three.js WebGL2 and says not to add a separate WebGPU field until a
  prototype shows reliable synchronized sampling with the board physics and an acceptable compatibility story
  — `docs/adr/0002-interactive-water-field.md:14`.
- WebGPU compute that exists: `src/wave/gpu/boussinesqWgsl.ts:178-745` (kernels `begin`, `mask`, `modified`,
  `predict`, `rates`, `sources`, `breaking`, `shear`, `viscous`, `update`, `rowTerms`, `rows`, `columnTerms`, `columns`,
  `finish`, `relax`, `relaxSides`), run by `src/wave/gpu/GpuBoussinesq.ts`. A periodic-row variant exists only for the
  pool — `docs/research/barrel-gpu-2026-11-06/README.md:11-21`. `@webgpu/types` is a dev dependency
  — `package.json:56`.
- WebGPU availability check: `navigator.gpu.requestAdapter()` — `src/game/PhysicalMode.ts:170-177`.
- **Isolation headers: none.** `vite.config.ts:26-33` sets only `define`, a build-id plugin and a `/ws` proxy.
  The production static server sends only `content-type`, `content-length` and `cache-control`
  — `server/staticFiles.ts:78-82`. `fly.toml:7-17` adds no headers. `index.html:1-27` has none. No
  `SharedArrayBuffer`, `Atomics` or `crossOriginIsolated` appears in `src`, `server` or `scripts` [code search].
- **WASM in the build today.** `src/scene/character/SkinnedSurfer.ts:3`, `:74` loads the surfer GLB with three's
  `MeshoptDecoder` (`three/examples/jsm/libs/meshopt_decoder.module.js`, which calls `WebAssembly.instantiate`). The
  production server maps `.wasm` to `application/wasm` — `server/staticFiles.ts:23`. No other WASM is imported by `src`.

### Inferences
- As deployed, a WASM physics build that needs threads (`SharedArrayBuffer`) would not run; a single-threaded one would
  [inferred; the web side belongs to the other researcher].
- Turning isolation on is a header change in two places: `server/staticFiles.ts` and Vite's dev server
  (`vite.config.ts`). Cross-origin resources would then need CORP/CORS. I did not audit which assets or connections are
  cross-origin [inferred].
- A WebGPU particle simulation inside the worker fits the existing device pattern. Drawing it needs either a readback
  plus a WebGL upload, or a move to `WebGPURenderer` — a large change against ADR 0002 [inferred].

### Gaps
- I did not check whether the online rooms (`/ws`) or any third-party asset would break under COEP.

## 5. Particle systems that already exist, and what they cost

### Takeaway
Only one particle system carries physics: the plunging lip's parcels (CPU, in the worker, up to 16,384). They take water
from the sea, fly, give their volume and horizontal momentum back where they land, and strike the rider with an equal and
opposite impulse. Every other particle is visual only: spray, mist and tube whitewater (CPU in the worker, at most 5,632,
drawn as `Points`), bubbles (at most 4,096), and the board fan (streaks flown on the GPU in a shader, at most 8,192 + 1,024
mist). Their median CPU cost is small (about 0.1–1.5 ms a step) but spiky on a loaded M1. A real particle-fluid prototype
(2D APIC slices, 2026-10-01) cost 26 ms a step per slice in Node and made a stubby, late lip.

### Cited Findings
- **Lip parcels (`PlungingLip`).** Mass-conserving: a throw takes water from the crest cell and its across-shore
  neighbours (at most a fifth of each, `SOURCE_SHARE` 0.2), launches it as ballistic parcels, and a landing parcel returns
  its volume and horizontal momentum to its cell; its vertical momentum is lost to turbulence
  — `src/wave/PlungingLip.ts:100`, `src/wave/PlungingLip.ts:386-396`, `src/wave/PlungingLip.ts:1288-1310` [code].
  Capacity 16,384 parcels — `src/wave/PlungingLip.ts:498-515`; 8 parcels per thrown strip — `src/wave/PlungingLip.ts:10`
  [code]. A flying lip lowers the surface under it (`carve`) — `src/wave/PlungingLip.ts:996`. The rider queries parcels
  near each body part — `src/wave/PlungingLip.ts:1110-1135`. Each landing marks the cells changed for the GPU upload
  — `src/wave/PlungingLip.ts:1308`.
- Lip cost: 0.0 ms p50 at the pool (M4 Pro, 2026-11-06) [measured] — `docs/research/fps/2026-11-06-m4-pro-barrel-1.5m-default.json`;
  0.02–0.08 ms (M1, Node, pool, 2026-11-06) [measured] — `docs/research/pool-barrel-perf-2026-11-06/README.md:77`. Reef
  Big threw up to 275 parcels at once (median 17 while any flew) (M1, 2026-09-30) [measured]
  — `docs/research/particle-report.md:17`.
- Lip activity per minute (SwiftShader WebGPU in a cloud container, 2026-09-29, the Wave Lab's default swell Hs 1.4 m,
  Tp 10 s, an older Canyon): the Canyon threw 8 lips and spilled 642 rollers a minute, with 137 spray particles in the air
  on average; the Reef's Big swell threw 486 a minute with 3,334 spray in the air [measured]
  — `docs/research/gpu-tier-parity.md:16-39`.
- The earlier lip design (ADR 0003, 2026-09-25) had up to 97 parcels per layer in 8 layers and returned no volume to the
  water — `docs/adr/0003-plunging-sheet-collision.md:12`, `docs/adr/0003-plunging-sheet-collision.md:20`. Today's
  `PlungingLip` replaced it [inferred from the code above].
- **Spray, mist and tube whitewater (`SprayCloud`).** Visual only: "the water, its foam and air, the lip and the rider
  never read the particles" — `src/wave/particleBudget.ts:1-7`, `docs/research/particle-report.md:5`. CPU, in the worker
  — `src/wave/SurfZoneRunner.ts:812-815`. Capacity 4,096 spray + 1,024 whitewater + 512 board, 6 floats each
  (x, y, z, size, opacity, kind) — `src/wave/SprayCloud.ts:433-438`, `src/wave/SprayCloud.ts:536-550` [code]. Drawn on
  the page as three.js `Points` with a `ShaderMaterial` — `src/scene/SprayPoints.ts:40-60`, `:90`. The Particles setting
  scales spawn and pools by 1, 0.5 or 0.25 — `src/wave/particleBudget.ts:27-31`.
- Spray cost, Reef Big swell, High, M1 in Node, load 24.7, 2026-09-30 [measured] — `docs/research/particle-report.md:15-23`:
  worker spray 1.45 ms median (19.34 ms p95); bubbles 0.46 ms (5.00 p95); page spray buffers 0.07 ms; the Rich lip sheet
  1.01 ms median; 1.4 M fragments median at 1280 × 720.
- Spray cost at the pool, M4 Pro, 2026-11-06: spray 0.1 ms, bubbles 0.1 ms p50 [measured]
  — `docs/research/fps/2026-11-06-m4-pro-barrel-1.5m-default.json`.
- Isolated particle work, Apple M5 Pro, Node, 2026-10-03: busy spray with 4,689 particles 0.30–0.33 ms a step; bubbles
  0.04 ms [measured] — `docs/research/performance-2026-10-03/particle-overhead.md:3-13`.
- **Bubbles (`BubbleCloud`)**: capacity 4,096 — `src/wave/BubbleCloud.ts:54`; drawn as `Points`
  — `src/scene/BubblePoints.ts:11-21` [code].
- **Board fan (GPU-flown).** "The GPU flies every drop from its spawn record, so the page writes only the new ones"
  — `src/scene/BoardFanMesh.ts:15-19`. Instanced quads — `src/scene/BoardFanMesh.ts:351-360`. Pool 8,192 streaks and
  1,024 mist puffs — `src/wave/boardFan.ts:23-28` [code]. Visual only — `docs/research/board-spray-2026-10-29/README.md:11-12`.
  Cost on the M1 (2026-10-31): page CPU 91 µs a frame at High in a hard carve; GPU 0.13–0.39 ms at 720p with 2,900–3,500
  streaks, against 28–30 ms frames [measured] — `docs/research/spray-rework-2026-10-31/README.md:21-24`, `:136-139`.
- The older worker-side board spray (#170): +0.026 ms a step at High with 430 board particles; no measurable GPU cost at
  720p (M1, 2026-10-29) [measured] — `docs/research/board-spray-2026-10-29/README.md:35-39`. The rail curtain (#171): no
  measurable GPU cost (M1, 2026-10-30) [measured] — `docs/research/spray-sheet-2026-10-30/README.md:35-40`.
- **A real particle-fluid prototype (option C, 2026-10-01).** A 2D APIC particle solver (MAC grid, PCG pressure) for one
  cross-shore slice. In Node, one thread: at 0.25 m, 27k cells / 48k particles, 26 ms a step (1.17 s of CPU per simulated
  second); at 0.10 m, 170k cells / 303k particles, 285 ms a step [measured]. WebGPU on an M4 Pro: about 2–4 ms a frame per
  coarse section, 6–10 ms for 8–12 sections [modelled, provisional]. The coarse lip was stubby and late, and it needed a
  1.5× boost of the starting velocity to plunge at all — `docs/research/water-physics/notes/round7-wave-methods/C-report.md:3-17`,
  `docs/research/water-physics/wave-methods.md:9-15`.
- The 2026-11-12 strategy ranking put "D3, 3D particles for the breaking part" as "Not at 60 fps", "far over budget"
  — `docs/research/wave-strategy-alternatives/README.md:19`, `:97-98` (commit `e659a427`).

### Inferences
- The lip parcels are the template for a two-way particle layer: they already conserve water mass and horizontal
  momentum with the sea, carve the surface, mark the GPU upload, and give the rider equal-and-opposite impulses
  [inferred from the cited code].
- The visual systems show that a few thousand CPU particles cost well under 1 ms a step on the M4/M5 class, and that
  GPU-only flight costs well under 0.5 ms of GPU [inferred]. They do none of the work a tube layer needs: no particle–
  particle forces, no pressure, no collisions.
- The only recorded particle-fluid attempt is 2D and coarse, and it failed on shape before it failed on cost [inferred
  from C-report].

### Gaps
- No recorded run of any 3D particle fluid in this repo.
- No recorded cost of the lip on the Canyon's version B bowl (its tube is off for now).

## 6. How water forces reach the board and the rider today, and whether the reaction goes back

### Takeaway
The board and the rider sample the water through one interface, `SurfWater.sampleAt`: height, slope and normal, flow at
the body's depth, flow acceleration, breaking, void fraction, turbulence, and the roller-lens and tube fields. There is no
pressure field. The board is a rigid body with 4 substeps a step (32 while the old rider stands, 16 for the new one). The
rider's 7 body spheres get buoyancy and drag in every substep. Both hand their impulses back to the water once a step: the
horizontal part goes into the discharge of the 4 nearest wet cells; the vertical part is kept aside and not applied. The
lip strikes the rider after the step as a capped momentum exchange. A new force on the rider fits best into the `external`
sum in `AttachedRider.prepare` (every substep); a one-off impulse fits the lip's `resolveLipContact` pattern; a board
impulse has `BoardBody.applyImpulse`.

### Cited Findings
**What is sampled**
- `WaterSample`: `surfaceY`, depths, `bedY`, `wet`, `outsideDomain`, slope, normal, flow at the sampled depth (its
  vertical part "a reconstruction, not solver state"), optional flow acceleration, flow regime, `breaking`,
  `voidFraction`, `turbulence`, the roller lens's share, flow, thickness and grip, the bed's normal and material, and the
  swept tube's `waterFloorY`, `ceilingY`, `ceilingTopY`, `covered`, `clearance`, `tube` — `src/physics/SurfWater.ts:14-113`.
  No pressure is sampled [code].
- The interface: `sampleAt`, `surfaceAt`, `addReaction`, and `setSampleTime` (samples are taken at the substep's own
  time within the step) — `src/physics/SurfWater.ts:127-149`. The implementation over the solver is `PhysicalSurfWater`
  — `src/physics/PhysicalSurfWater.ts:488-560`, `sampleAt` from `:594`.

**The board**
- One rigid body on sampled water: buoyancy, planing pressure, skin friction, added mass, water entry, radiation damping,
  fins and rails, seabed contact; semi-implicit Euler; "each patch's hydrodynamic impulse over the step is handed to the
  water once, after the step" — `src/physics/BoardBody.ts:293-318`.
- Substeps: 4 by default — `src/physics/BoardBody.ts:554`; 32 while the old rider stands (1/1920 s)
  — `src/physics/BoardBody.ts:220-228`, `:859-860`; 16 for the new surfer (`?rider=new`, 1/960 s)
  — `src/physics/AttachedRider.ts:47-48`, `:2615-2621`, `src/game/PhysicalMode.ts:1094` [code]. A substep halves up to
  4 times while a face enters the water — `src/physics/BoardBody.ts:211-218`, `:1077-1088`.
- Order inside `BoardBody.step`: `rider.beginStep()`, the substeps, `rider.endStep(...)`, then the board's patch and
  fin/rail impulses go to `water.addReaction` — `src/physics/BoardBody.ts:854-907`.

**The rider**
- Each board substep calls `rider.prepare(h, board, water)` — `src/physics/BoardBody.ts:1512`. In it the rider's
  water forces are summed and then `this.external = gravity + waterForce + assistForce + carryForce + leanOutForce`
  (+ `driveForce` when drives are on) — `src/physics/AttachedRider.ts:3375-3442` (the sum at `:3441-3442`).
- The body is 7 spheres: pelvis, torso, head, both arms, both legs — `src/physics/riderPosture.ts:8`. Each samples the
  water: buoyancy in the aerated mixture ρ(1 − α), and drag on the relative flow — `src/physics/AttachedRider.ts:4261-4291`,
  `:4411-4496`.
- In the swept tube: a part in the curl's water gets drag but no buoyancy (the curl is a falling jet with near-air
  pressure); a part in the tube's air whose sphere reaches the curl's underside gets drag from the curl's own flow
  — `src/physics/AttachedRider.ts:4417-4437`. No weight of water lying on the body is modelled [code].
- The rider's reactions (7 parts and 2 hands) go to `water.addReaction` at the end of the step
  — `src/physics/AttachedRider.ts:3335-3351`, tallied per substep at `:4491-4495`.

**The reaction back into the water**
- `PhysicalSurfWater.addReaction` keeps the vertical impulse in `unappliedVerticalImpulse` (not applied) and pushes −J
  horizontally into qx and qz of the 4 nearest wet cells, Δq = −J/(ρA) — `src/physics/PhysicalSurfWater.ts:769-779`,
  `:801-818`. The push marks the cells for the next GPU upload — `src/physics/PhysicalSurfWater.ts:816`,
  `docs/research/canyon-perf-2026-10-29/README.md:187-196`. The planning note asked for this rule and for honesty about
  the vertical part — `docs/research/board-water-integration-handoff.md:15`.
- Other players' boards push the same way (`applyRemoteReaction`) — `src/physics/PhysicalSurfWater.ts:781-784`,
  `src/wave/SurfZoneRunner.ts:674-680`.
- So yes: the board's and the rider's horizontal reactions go back into the water, one step later for the water's own
  step. The hold-down and duck-dive reports used "ghost" riders that push back on nothing; that is a test set-up, not
  the game — `docs/research/holddown-report.md:5`, `docs/research/duck-dive-report.md:5`, `scripts/holddown-report.ts:64`.

**The lip and the tube on the rider today**
- After `session.step`, `session.strike(lip)` — `src/wave/SurfZoneRunner.ts:783`, `src/physics/RideSession.ts:639-647`.
  `strikeBy` sweeps each body sphere against nearby parcels; a hit gives an impulse capped by an effective mass
  (min of a share of the parcel's mass and half the rider's) and a maximum speed change; the rider's velocity changes
  by J/m; the old standing rider also takes it as sway; the parcel takes −J — `src/physics/AttachedRider.ts:3272-3333`.
  Where the swept contact is on, these strikes are off — `src/wave/SurfZoneRunner.ts:781-783`. On `claude/lean-speed`
  they also need `foamFelt` — `claude/lean-speed:src/wave/SurfZoneRunner.ts:812`.
- At the Canyon the swept tubes are off by default since canyon-beach-break (`?canyonTube=on` brings them back)
  — `src/game/PhysicalMode.ts:473-474`. In version B "the bowl plunges over 15–25 m, with the tube off for now"
  — `docs/research/canyon-b-2026-11-01/README.md:7`.
- The Canyon's spilling roller acts through its lens fields (thickness, reach, own speed, grip) — `src/physics/SurfWater.ts:55-78`,
  `src/physics/PhysicalSurfWater.ts:68-96`.
- The tube-entry trace (2026-10-05): at one tube-entry landing, the water's impulse was −17.01 N·s of the board's
  −17.14 N·s change across one substep. Standing and passing the tube were not reached; production physics was not
  changed — `docs/research/tube-board-water-response-2026-10-05/README.md:3-5`, `:11`;
  `docs/research/tube-board-impulse-and-contour-2026-10-05/result.json`.

**The stability system and the balance reserve**
- `balanceReserve`: for the new surfer, the least of the capture point's margin, the grip left and the knee strength
  left; for the old standing rider, the balance margin; otherwise from the posture error
  — `src/physics/AttachedRider.ts:2918-2931`. Only the margin can end a ride — `src/physics/AttachedRider.ts:2933-2960`.
  It is sent to the page as `status.ride.balance` — `src/wave/SurfZoneRunner.ts:1189-1190`.
- `npm run report:stability` exists on `claude/lean-speed` only (not on `main` `1a29a6c7` nor `claude/ride-everything`
  `62ebc8d5`) — `claude/lean-speed:package.json:14`. It reads `balanceReserve` every frame, red below 0.3
  — `claude/lean-speed:scripts/stability-report.ts:1-12`, `:26`; `claude/lean-speed:docs/research/stability/README.md:8-11`.

**Where an outside impulse would enter (path:line on `main`; same code on the other branches)**
- Per substep, as a force on the rider's body: add it to `this.external` — `src/physics/AttachedRider.ts:3441`
  (`claude/ride-everything:src/physics/AttachedRider.ts:3639`, `claude/lean-speed:src/physics/AttachedRider.ts:3830`),
  inside `prepare` (`:3376`), called from `src/physics/BoardBody.ts:1512` (`claude/lean-speed:…/BoardBody.ts:1546`).
  Per body part, beside the water's drag in `wetForce`, whose reaction is already tallied
  — `src/physics/AttachedRider.ts:4444-4496`.
- Once a step, as an impulse on the rider: the lip's pattern, `resolveLipContact` — `src/physics/AttachedRider.ts:3289-3333`
  (`claude/lean-speed:…:3678`), called through `RideSession.strike` after `session.step`
  — `src/wave/SurfZoneRunner.ts:780-783`.
- As an impulse on the board: `BoardBody.applyImpulse(impulse, worldPoint)` — `src/physics/BoardBody.ts:800-803`
  (`claude/lean-speed:…:812`).
- The matching reaction into the water: `SurfWater.addReaction` — `src/physics/SurfWater.ts:137-142`.

### Inferences
- A particle tube layer could give the rider its weight the way the lip does: a swept sphere test per body part, an
  impulse on the rider, and the opposite impulse on the particle. That keeps project rule 2 ("every force with its
  reaction") inside the particle system [inferred].
- If the particles take their water from the sea and give it back (as `PlungingLip` does), mass and horizontal momentum
  stay conserved. Vertical momentum cannot enter the depth-averaged sea; that limit exists today too [inferred from
  `src/wave/PlungingLip.ts:386-396` and `src/physics/PhysicalSurfWater.ts:769-770`].
- The lip's strike is applied once per 1/60 s step, but the balance runs at 1/960–1/1920 s. A steady load (water lying on
  the shoulders) fits better as a force in `external` every substep than as a once-a-step kick [inferred].
- The old rider turns a strike into sway; the new free-body rider takes it straight into its velocity
  (`src/physics/AttachedRider.ts:3319-3325`). So the same impulse reads differently on the two riders [inferred].
- The effect would show directly in the balance reserve, which the stability benchmark already reads [inferred].

### Gaps
- No study I found reports the size of lip impulses on a standing rider; a `work.lip` ledger exists
  (`src/physics/AttachedRider.ts:3326`) but no record quotes it.
- No measured contact from a closing tube on a standing rider: the tube-entry traces never reached standing or passage.

## 7. Physics-engine dependencies and WASM tooling

### Takeaway
No physics engine is a dependency. Rapier (`@dimforge/rapier3d-compat` 0.12.0) is in the lockfile and in `node_modules`
only because `@types/three` 0.186.0 lists it; nothing imports it. The build has no WASM tooling (no wasm-pack, no Vite
WASM plugin). The only WASM in use is three's meshopt decoder at runtime and `gltfpack` (a dev command-line tool for
packing assets).

### Cited Findings
- Dependencies: `three` ^0.186.1 and `ws` ^8.22.0. Dev dependencies: `@types/node`, `@types/three`, `@types/ws`,
  `@webgpu/types`, `gltfpack`, `mp4-muxer`, `typescript`, `vite` ^8.3.1, `vitest` — `package.json:48-62`,
  `package-lock.json:7-25`.
- `@dimforge/rapier3d-compat` 0.12.0, marked `dev`, required as `~0.12.0` by `@types/three` 0.186.0
  — `package-lock.json:26-32`, `package-lock.json:389-404`. It entered the lockfile with the first commit `1fe7ecc0`
  (2026-09-25) and never left (`git log -S rapier3d-compat`). `git grep rapier` at HEAD finds it only in `package-lock.json`.
- On disk: `node_modules/@dimforge/rapier3d-compat/` holds `rapier_wasm3d_bg.wasm` (1,440,651 B) and `rapier.es.js`
  (2,050,249 B); its package description: "Compatibility package with inlined webassembly as base64"
  — `node_modules/@dimforge/rapier3d-compat/package.json` (installed 2026-09-25).
- `gltfpack` ships `library.wasm` (`node_modules/gltfpack/`); it is used by `npm run assets:surfers` through
  `scripts/assets/pack-surfers.mjs` — `package.json:18`.
- Runtime WASM: three's meshopt decoder, used by `src/scene/character/SkinnedSurfer.ts:3`, `:74`.
- The build is Vite 8; scripts are bundled for Node with rolldown — `package.json:7-46`. `vite.config.ts` has no
  WASM plugin — `vite.config.ts:26-33`.

### Inferences
- Adopting Rapier would mean a direct dependency and a chosen version (not the transitive 0.12.0), plus about 2 MB of
  JavaScript with inlined WASM in the page or the worker [inferred from the file sizes].
- `rapier3d-compat` needs no special headers (single-threaded, base64 WASM), so it would run without COOP/COEP; Salva
  (fluids) has no package in this repo at all [inferred].

### Gaps
- Whether Rapier/Salva's current versions support what a tube layer needs is outside this repo (the web researcher's).
