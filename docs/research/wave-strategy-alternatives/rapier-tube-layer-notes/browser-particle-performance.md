# Browser particle-fluid performance: CPU/WASM versus WebGPU, and the costs around the simulation

Notes written 2026-11-30 for the "particle tube layer" question (a particle layer that forms the lip and barrel of a 2–2.5 m wave and pushes on the surfer).

How to read the tags:
- **measured (who)**: the named people timed it.
- **claimed (who)**: a statement with no timing method, or "real-time" with no number.
- **chart-read**: I read the value off a bar or line chart in the source; about ±10 %.
- **inferred**: my own arithmetic or reasoning from cited numbers. Not a measurement.

Words used: a **particle-step** is one particle moved by one substep. A **frame** is 1/60 s = 16.7 ms. **S** = substeps per frame. **N** = particle count. No benchmarks were run for these notes (the machine's game-process slots were busy).

## 1. WebGPU particle fluids in browsers: what the demos achieve

### Takeaway
The strongest browser demos use MLS-MPM on WebGPU and claim about 100k particles in real time on a laptop integrated GPU and about 300k on mid-range discrete GPUs. They get there with only 1–2 simulation steps per frame and soft (compressible) water, and one README admits the simulation occasionally explodes. No source I could open gives a millisecond timing for a WebGPU particle fluid on any Apple M-series GPU; the only Apple numbers are claimed frame rates for a simplified PBF demo (60 fps on an M1 Pro).

### Cited Findings

#### Master table (browser demos first, then native anchors used for scaling)

| Method | Implementation and link | Particles | fps or ms | Sim-only or total | Device | Browser | Date | Measured or claimed |
|---|---|---|---|---|---|---|---|---|
| MLS-MPM, 2 steps/frame, fixed-point atomics | WebGPU-Ocean (matsuoka-601) — [README](https://github.com/matsuoka-601/WebGPU-Ocean), [Codrops](https://tympanus.net/codrops/2025/02/26/webgpu-fluid-simulations-high-performance-real-time-rendering/) | ~100k | "real-time" (no fps, no ms) | total (sim + screen-space render) | AMD Ryzen 7 5825U laptop iGPU | not stated | Jan–Feb 2025 | claimed (author) |
| MLS-MPM | WebGPU-Ocean — [README](https://github.com/matsuoka-601/WebGPU-Ocean), [80.lv](https://80.lv/articles/check-out-this-real-time-3d-fluid-simulation-implemented-in-webgpu) | ~300k | "real-time" | total | "decent" / "mid-range" GPUs, not named | not stated | Jan 2025 | claimed (author) |
| MLS-MPM | WebGPU-Ocean — [Zenn article](https://zenn.dev/sparkle/articles/3eb1225f891a87), [CGWorld](https://cgworld.jp/flashnews/202501-matsuoka-601-LiquidSim.html) | 500k | "ran" in the browser (no fps) | total | RTX 3060 Laptop GPU | not stated | Jan 2025 | claimed (author) |
| SPH (same author, earlier version) | WebGPU-Ocean SPH mode — [README](https://github.com/matsuoka-601/WebGPU-Ocean), [Codrops](https://tympanus.net/codrops/2025/02/26/webgpu-fluid-simulations-high-performance-real-time-rendering/) | ~30k "at best" | "real-time" | total | laptop iGPU | not stated | 2025 | claimed (author) |
| PIC/FLIP on WebGL | David Li "Fluid Particles", as reported in [Codrops](https://tympanus.net/codrops/2025/02/26/webgpu-fluid-simulations-high-performance-real-time-rendering/) | ~100k | "real-time" | total | matsuoka's laptop iGPU | not stated | reported 2025 | claimed (matsuoka) |
| MLS-MPM, 1 step/frame | Splash (matsuoka-601) — [README](https://github.com/matsuoka-601/Splash) | default not stated; "very large" mode 1.6M (million branch) | not stated | total | not stated | not stated | Mar 2025 (screenshot date) | claimed (count only) |
| MLS-MPM in three.js TSL | holtsetio "flow" — [README](https://github.com/holtsetio/flow); three.js example [PR #31148](https://github.com/mrdoob/three.js/pull/31148) | not stated | not stated; ambient occlusion called a "performance killer" | total | not stated | WebGPU (Chrome named) | merged May 23, 2025 | claimed (qualitative) |
| Simplified PBF (1 force pass + 1 collision pass) + GPU marching cubes | Hector Arellano — [Codrops](https://tympanus.net/codrops/2025/01/29/particles-progress-and-perseverance-a-journey-into-webgpu-fluids/) | 80k (text) / 300k (figure captions) | "60fps on a MacBook Pro M1 Pro"; "might work at 120 fps" on M3 Max; 50 fps "other nice machines" | total | M1 Pro, M3 Max | Chrome/Edge (editor note) | Jan 2025 | claimed (author) |
| MPM (fluid, jelly, snow) | WebGPUMPM — [README](https://github.com/chetan-parthiban/WebGPUMPM) | 200k | "real-time" | total | not stated | Chrome Canary with flag | not stated | claimed |
| SPH then MPM | Yakuno, three.js forum — [post](https://discourse.threejs.org/t/mls-mpm-simulation-with-webgpu-and-threejs/77686) | SPH "hit performance limits at ~100k" | none | — | "a MacBook Pro" (chip not stated) | not stated | Feb 6, 2025 | claimed |
| PB-MPM | EA SEED — [repo](https://github.com/electronicarts/pbmpm) | not stated | not stated | — | — | "Firefox will not work" | SIGGRAPH 2024 | — |
| MPM (Dimforge) | wgsparkl / Nexus — [2025 review](https://dimforge.com/blog/2026/01/09/the-year-2025-in-dimforge), [Q3 2026 report](https://dimforge.com/blog/2026/10/25/dimforge-Q3-technical-report) | not stated for MPM | none for MPM | — | — | WebGPU, "not in Safari" | Oct 25, 2026 | claimed |
| SPH on the CPU in JavaScript (render with Babylon.js) | Babylon.js fluid demos — [forum thread](https://forum.babylonjs.com/t/fluid-rendering-demos-performance/44709) | 6k / 2.5k | "FPS in the 20's" (about 23) / "smooth 60fps" | total | "a good gaming PC" | not stated | Oct 5, 2023 | measured (forum user DavidL, fps counter) |
| FLIP 2D on the CPU in JavaScript | Ten Minute Physics #18 — [demo source](https://matthias-research.github.io/pages/tenMinutePhysics/18-flip.html) | ~27k for a 1900×1000 window | not stated; 1 step at dt = 1/60 s, 50 pressure iterations | — | — | any | not stated | count inferred from code |
| Simple particle update, no fluid (JS vs WASM) | Asadi — [arXiv 2608.23609](https://arxiv.org/abs/2608.23609) | 50k–500k | JS 0.48–5.37 ms; WASM 0.30–3.65 ms | sim-only | Intel Core i7-11800H | Chrome 138 | Aug 21, 2026 | measured (author, n = 10) |
| Simple particles, no fluid (compute + draw) | Peter, TU Wien thesis — [PDF](https://www.cg.tuwien.ac.at/research/publications/2023/PETER-2023-PSW/PETER-2023-PSW-.pdf) | 10M | 15.79 ms (63.3 fps) | total | GTX 1060 6GB | Chrome Canary 108 | Feb 3, 2023 | measured (author) |
| PBF, CUDA | Macklin & Müller — [PBF paper](https://mmacklin.com/pbf_sig_preprint.pdf) | 128k / 100k / 80k | 4.2 / 4.3 / 7.8 ms per step; 2 / 4 / 4 steps per frame; 3 / 3 / 10 iterations | sim-only | GTX 680 | native | SIGGRAPH 2013 | measured (authors) |
| Hybrid: shallow-water heightfield + 3D grid + PBF particles | Chentanez, Müller, Kim — [preprint](https://matthias-research.github.io/pages/publications/hybridsim_preprinted.pdf) | 112k (2 substeps); 118k–235k (4 substeps); 1.1M particles-only | particle part 15.2 ms (112k), 29.8–58.1 ms, 296.8 ms (1.1M); whale scene ~30 fps | per-part sim timings | GTX 780 Ti | native | SCA 2014 | measured (authors) |
| FleX (position-based fluid, viscosity benchmark) | NVIDIA GDC 2017 — [slides](https://developer.download.nvidia.com/assets/gameworks/downloads/regular/GDC17/D3D_Async_Compute_for_Physics_Bullets_Bandages_and_Blood_GDC2017_FINAL.pdf) | 15k (no async) / 30k (async compute) | in a 2 ms budget; fixed cost ~0.8 ms | sim | GTX 1080 | native D3D | GDC 2017 | measured (NVIDIA) |
| SPH in a shipped game (PhysX, CUDA) | Alice: Madness Returns — [NVIDIA article](https://developer.download.nvidia.com/tools/docs/Fluid_Rendering_Alice.pdf) | "over 10,000" | not stated | — | NVIDIA GPUs | native | not stated | claimed (NVIDIA) |
| MLS-MPM transfers, CPU | Hu et al. — [MLS-MPM paper](https://yuanming.taichi.graphics/publication/2018-mlsmpm/mls-mpm-cpic.pdf) | 8M | P2G 1283 ms + G2P 589 ms (1 thread); 328 + 163 ms (4 threads) | transfers only | Intel i7-7700K, 4.2 GHz | native | SIGGRAPH 2018 | measured (authors) |
| Explicit MLS-MPM, CUDA | Gao et al. — [GPU MPM paper](https://people.csail.mit.edu/kuiwu/GPU_MPM/GPU_MPM.pdf) | ~3.5M (8 particles per cell) | ~11 ms per step (all kernels) | sim-only | Quadro P6000 | native | Nov 2018 | measured; chart-read |
| MPM transfers, CUDA | Gao et al. (same) | ~7M | P2G ~5 ms + G2P ~3 ms (optimized); naive atomic P2G ~130 ms | transfers only | TITAN Xp | native | Nov 2018 | measured; chart-read |
| Real-time MPM water (fountain) | Fei, Huang, Gao — [arXiv 2111.00699](https://arxiv.org/pdf/2111.00699) | 143.5k | 55.9 fps on 4×V100; ~60 ms per frame on 1×V100 | sim | Tesla V100 | native | Nov 2021 | measured; 1-GPU value chart-read |
| WCSPH (Taichi) | SPH_Taichi — [README](https://github.com/erizmr/SPH_Taichi) | ~420k / ~1.74M | "~280 FPS" / "~80 FPS", dt = 4e-4 | not stated | RTX 3090 | native | not stated | claimed |
| SPH (DualSPHysics) | Domínguez et al. — [arXiv 1110.3711](https://arxiv.org/pdf/1110.3711) | 1M | 10.1 steps/s (GPU); 0.2 steps/s (1 CPU core); 0.8 (multi-core) | sim | GTX 480; Intel i7 940 | native | Oct 2011 | measured (authors) |
| PB-MPM on the CPU | Lewin — [PB-MPM paper](https://media.contentapi.ea.com/content/dam/ea/seed/presentations/seed-siggraph2024-pbmpm-paper.pdf) | not stated | "real-time"; stable at 30 Hz with 1 iteration | sim | 32-core AMD Threadripper, AVX2 | native | SIGGRAPH 2024 | claimed (author) |

#### Details per browser demo
- WebGPU-Ocean says MLS-MPM "enabled real-time simulation with ~100,000 particles on integrated graphics" and "~300,000 particles on decent GPUs"; its earlier SPH version reached "30,000 at best on integrated graphics" (claimed) — [README](https://github.com/matsuoka-601/WebGPU-Ocean).
- WebGPU-Ocean "currently requires only 2 simulation steps per frame", and the README admits this time step is large, so the simulation occasionally explodes (claimed) — [README](https://github.com/matsuoka-601/WebGPU-Ocean).
- WebGPU-Ocean does particle-to-grid (P2G) with `atomicAdd` on fixed-point 32-bit integers (data scaled by a constant), a trick taken from EA's pbmpm repo — [README](https://github.com/matsuoka-601/WebGPU-Ocean). The author's article writes it as x = y × 10^−K with y a 32-bit integer, and says each particle writes to its 3×3×3 = 27 neighbour cells — [Zenn](https://zenn.dev/sparkle/articles/3eb1225f891a87).
- The Codrops article names the test device: "The simulation runs on an iGPU on an AMD Ryzen 7 5825U", and says "we've achieved real-time simulation of 100,000 particles on an iGPU, thanks to MLS-MPM". It gives no fps, no ms, no substep count, no grid size, and no Apple results. It notes "On Mac, switching to SPH appears to freeze the simulation", and that a demo runs "smoothly" on an iPad Air 3 with the particle count set to "small" (claimed) — [Codrops, Feb 26, 2025](https://tympanus.net/codrops/2025/02/26/webgpu-fluid-simulations-high-performance-real-time-rendering/).
- CGWorld reports the demo offers four sizes from Small (40,000) to Very Large (200,000) particles, and that 500,000 particles ran in the browser on an RTX 3060 Laptop GPU (claimed; no fps) — [CGWorld, Jan 20, 2025](https://cgworld.jp/flashnews/202501-matsuoka-601-LiquidSim.html).
- Splash: "only 1 simulation step is required per frame in this simulation!", while earlier projects needed 2. Its `million` branch "very large" mode "amounts to 1.6M particles, which is a very close to the memory limit of the buffer size". It uses the Tait equation with γ = 1 (down from γ = 5) and a larger stiffness. It uses the narrow-range depth filter; the author says the overhead was small but "I haven't done timing seriously though" (claimed) — [README](https://github.com/matsuoka-601/Splash).
- holtsetio "flow" is "a realtime MLS-MPM simulation, running in the browser using the three.js WebGPURenderer", started from WebGPU-Ocean; no performance figures — [README](https://github.com/holtsetio/flow). In the three.js example PR, a reviewer called ambient occlusion "a performance killer when zoomed-in", and the PR text suggests lowering the default particle count for mobile — [PR #31148](https://github.com/mrdoob/three.js/pull/31148).
- Hector Arellano's PBF demo is simplified: one pass for forces and one collision pass, not the iterative PBF solve. He writes it "might work at 120 fps on good MacBook Pro machines like the M3 Max, it can work at 60fps on a MacBook Pro M1 Pro, and it can render at 50fps on other nice machines". Text says 80,000 particles; two figure captions say 300K. Rendering is GPU marching cubes plus effects. He adds that "you are spending a lot of GPU time doing the position based dynamics and the surface generation" (claimed) — [Codrops, Jan 29, 2025](https://tympanus.net/codrops/2025/01/29/particles-progress-and-perseverance-a-journey-into-webgpu-fluids/).
- WebGPUMPM claims "real-time simulation of 200k particles" across fluid, jelly and snow, cites Gao et al. 2018, and needs Chrome Canary with `--enable-unsafe-webgpu`; GPU not named (claimed) — [README](https://github.com/chetan-parthiban/WebGPUMPM).
- EA's PB-MPM WebGPU demo gives no performance numbers and says "Firefox will not work" on desktop — [repo](https://github.com/electronicarts/pbmpm).
- Dimforge (makers of Rapier): wgsparkl is MPM written in WGSL with 2D and 3D browser demos; no particle counts or timings are given — [2025 review](https://dimforge.com/blog/2026/01/09/the-year-2025-in-dimforge). Its successor Nexus has MPM (liquid, sand, snow, elastic) and "works on the web if your browser supports WebGPU (but not in Safari)". It "supports one-way coupling with rigid-bodies, meaning that rigid-bodies apply forces on MPM particles"; two-way coupling is planned. Running Nexus "with the CUDA backend is about 10% faster than running it with the WebGPU backend" on an RTX 5080 (rigid-body scene). No MPM particle counts or timings (claimed) — [Q3 2026 report, Oct 25, 2026](https://dimforge.com/blog/2026/10/25/dimforge-Q3-technical-report). In July 2026 Nexus was "still early and experimental" — [Q2 2026 report](https://dimforge.com/blog/2026/07/01/dimforge-Q2-technical-report).
- taichi.js: the README has no MPM or fluid numbers (its demo is a Julia set) — [README](https://github.com/AmesingFlank/taichi.js).

### Inferences
- "100k particles × 2 steps in real time" on a 2021-class laptop iGPU means the simulation took at most roughly 5–12 ms per frame, so about 25–60 ns per particle-step on that iGPU, rendering included in the same budget (inferred).
- On the same iGPU, MLS-MPM reached about 3× the particles of SPH (100k versus 30k). MLS-MPM avoids the neighbour search, which the author names as SPH's bottleneck (inferred from claimed counts).
- Demo particle counts are not a good guide for the tube. The demos use 1–2 steps per frame with soft, compressible water and a full-screen budget. A 2–2.5 m lip at 3–10 cm spacing and 6–8 m/s needs more substeps if the water must stay near-incompressible (Section 7). In Breakline the sea already uses most of the frame (inferred).
- For the owner's "Rapier/Dimforge particles": as of Oct 2026 Dimforge's MPM is not available in Safari, and particles cannot yet push rigid bodies (one-way coupling only). The "particles push the surfer" part would need two-way coupling, which is only planned (inferred from the Nexus report).

### Gaps
- No opened source gives ms per frame or ms per step for a WebGPU particle fluid on an Apple M1, M2, M3 or M4 GPU with a stated particle count. Hector Arellano's fps claims are the only Apple numbers, and his particle count is ambiguous (80k vs 300k).
- Reddit threads about Splash and "flow" (search snippets mention an M1 Max at roughly 10–15 fps "by feel" with about 1M particles, and a default of 400k particles) could not be opened (blocked); these numbers are not used.
- No demo states its grid size, its simulation/rendering split, or its time step in physical units.
- taichi.js, wgsparkl and Nexus publish no MPM particle counts or timings.

## 2. CPU and WASM particle fluids in the browser

### Takeaway
Particle fluids on the CPU in a browser stay in the thousands, not hundreds of thousands. A JavaScript SPH demo drops to about 23 fps at 6k particles; even a trivial per-particle update (no neighbours) costs 3.65 ms for 500k particles in WASM. Native multi-threaded C++ MPM transfers cost about 60 ns per particle-step on 4 cores, so 100k+ particles with several substeps cannot fit beside Breakline's CPU water solver.

### Cited Findings
- Babylon.js CPU-SPH demos: at the default 6k particles the demo "chuggs along with FPS in the 20's once the water is added" (about 23 fps); at 2.5k particles "I get a smooth 60fps", on "a good gaming PC" (measured by forum user DavidL, Oct 5, 2023). A Babylon.js team member answered: "Yes, the simulation demos are slow because the simulation code is in javascript", and suggested moving it to compute shaders — [Babylon.js forum](https://forum.babylonjs.com/t/fluid-rendering-demos-performance/44709).
- Ten Minute Physics tutorial #18 is a 2D FLIP water simulator in a web page — [index](https://matthias-research.github.io/pages/tenMinutePhysics/index.html). Its source sets `dt = 1/60`, 1 substep, 50 pressure iterations, 2 particle-separation iterations, a grid of 100 cells over the tank height, and particle radius 0.3 × cell size — [demo source](https://matthias-research.github.io/pages/tenMinutePhysics/18-flip.html). The index page has no PBF or SPH tutorial — [index](https://matthias-research.github.io/pages/tenMinutePhysics/index.html).
- LiquidFun is "a 2D rigid-body and fluid simulation C++ library for games based upon Box2D" with a testbed "ported to JavaScript"; the page gives no particle counts or frame rates — [LiquidFun](https://google.github.io/liquidfun/).
- Simple particle update kernel (no neighbours) in Chrome 138 on an Intel i7-11800H: JS 0.484 ms (50k), 0.995 ms (100k), 2.078 ms (200k), 2.506 ms (250k), 5.372 ms (500k); WASM (AssemblyScript) 0.303, 0.659, 1.268, 1.589, 3.651 ms. WASM is 1.47–1.64× faster; throughput ~137–165M particles/s (WASM) versus ~93–103M/s (JS). In Firefox the WASM path was slower than JS (~0.56×) (measured by the author, n = 10) — [Asadi, arXiv 2608.23609, Aug 2026](https://arxiv.org/abs/2608.23609).
- Native CPU MLS-MPM transfers for 8M particles on an Intel i7-7700K (4 cores, 4.2 GHz): P2G 1283 ms (1 thread) and 328 ms (4 threads); G2P 589 ms and 163 ms. MLS-MPM "directly enhances MPM performance by 2×" for explicit integration (measured by authors) — [Hu et al. 2018](https://yuanming.taichi.graphics/publication/2018-mlsmpm/mls-mpm-cpic.pdf).
- Native CPU SPH (DualSPHysics, 1M particles): "0.2 time steps per second using the single-core version and 0.8 using the multi-core version" on an Intel Core i7 940 (4 cores, 8 threads) (measured by authors) — [Domínguez et al. 2011](https://arxiv.org/pdf/1110.3711).
- PB-MPM: "All simulations ... were done in real-time using an AMD Ryzen Threadripper 32-core CPU, using AVX2 SIMD instructions and parallelism" (claimed; no particle counts) — [Lewin 2024](https://media.contentapi.ea.com/content/dam/ea/seed/presentations/seed-siggraph2024-pbmpm-paper.pdf).
- WebAssembly versus native: on SPEC CPU, WASM runs "slower by an average of 45% (Firefox) to 55% (Chrome)", with "peak slowdowns of 2.08× (Firefox) and 2.5× (Chrome)" (measured) — [Jangda et al., USENIX ATC 2019](https://www.usenix.org/conference/atc19/presentation/jangda).
- Dimforge ships SIMD builds of Rapier on npm (e.g. `@dimforge/rapier3d-simd`) and claims the fastest Rapier npm package is "between 2x and 5x faster" than in 2024; the post mentions no threaded WASM build. Salva (Dimforge's particle-fluid library) appears only in the project list (claimed) — [Dimforge 2025 review](https://dimforge.com/blog/2026/01/09/the-year-2025-in-dimforge).

### Inferences
- Müller's FLIP demo creates particles to fill 60 % × 80 % of the tank. For a 1900×1000 window this is about 185 × 148 ≈ 27k particles in 2D, on a ~190 × 100 grid (inferred from the code; the count depends on window size).
- Per particle-step on the CPU: native MLS-MPM transfers cost ~234 ns (1 thread) and ~61 ns (4 threads) (inferred: (1283 + 589) ms / 8M and (328 + 163) ms / 8M). DualSPHysics 2011 costs ~5 µs (1 core) and ~1.25 µs (multi-core) per particle-step (inferred).
- In WASM, multiply native costs by about 1.5 (Jangda). So single-threaded MLS-MPM in WASM would be ~350 ns per particle-step; 100k particles × 2 substeps ≈ 70 ms per frame. With 8 threads perhaps ~9–20 ms (inferred). This competes with the Boussinesq water worker for the same cores.
- A fluid particle-step is much heavier than the trivial update in Asadi's test (27-node scatter and gather, or 30–50 neighbours), so his 3.65 ms for 500k is a hard floor, not an estimate (inferred).
- Conclusion for Breakline: a CPU/WASM particle layer is realistic only for a few thousand to ~10k particles with 1–2 substeps (inferred).

### Gaps
- No browser benchmark of SPH, PBF, FLIP or MPM with WASM SIMD + threads was found.
- No timing for Müller's FLIP demo, LiquidFun's JS build, or Salva compiled to WASM was found.

## 3. Native reference points, and how Apple GPUs compare

### Takeaway
Native GPU fluids cost from about 3 ns per particle-step (highly optimized CUDA MPM on big workstation GPUs) to 30–100 ns per particle-step (PBF and SPH on 2011–2014 consumer GPUs). Games used much smaller counts: NVIDIA FleX fit 15k–30k particles in a 2 ms budget on a GTX 1080, and a shipped game used about 10k. Every GPU particle solver also has a large fixed cost per frame from chains of dependent passes. An M1 has roughly a third of the memory bandwidth of a GTX 680; an M4 Pro has roughly the bandwidth of a GTX 1080.

### Cited Findings
- PBF (CUDA, GTX 680), Table 1: Armadillo Splash 128k particles, 2 steps/frame, 3 iterations/step, 4.2 ms/step; Dam Break 100k, 4, 3, 4.3 ms; Bunny Drop 80k, 4, 10, 7.8 ms. Frame breakdown: hash grid 6–8 %, neighbour detection 28 %, constraint solve 38–51 %, velocity update 14–25 %. Iterations are fixed at "typically 2-4". Note: Figure 1's caption calls the 128k / 2-substep / 3-iteration scene "Bunny taking a bath ... average simulation time per frame 10ms", while Table 1 names it "Armadillo Splash" (measured by authors; naming conflict inside the paper) — [Macklin & Müller 2013](https://mmacklin.com/pbf_sig_preprint.pdf).
- PBF versus PCISPH in the same paper: "PCISPH is not stable with less than 10 sub-steps per frame (∆t = 0.0016s). In contrast our algorithm is stable with a single step (∆t = 0.016s)" — [Macklin & Müller 2013](https://mmacklin.com/pbf_sig_preprint.pdf).
- Hybrid heightfield + grid + particles (CUDA, GTX 780 Ti): the whale scene "runs in real time at 30fps" with a 64³ grid, 512² shallow-water grid, and "112k PBF particles on average". Table 1 (ms): WhaleNight 112k particles: grid 9.12, particles 15.24, shallow water 0.64, coupling 5.41; WhaleDay 118k: 9.18 / 29.80 / 0.62 / 5.32; Pool 130k: 9.06 / 32.62 / 0.14 / 5.64; Dambreak 160k: 9.53 / 41.40 / – / 6.61; particles only (ParFill) 1.1M: 296.80 ms. WhaleNight uses 2 particle substeps, the others 4. "3D grid and 180k particles are sufficient to represent the full tank while 1.9M particles are needed in a particle-only approach" (measured by authors) — [Chentanez, Müller, Kim 2014](https://matthias-research.github.io/pages/publications/hybridsim_preprinted.pdf).
- NVIDIA FleX (GDC 2017): "If you graph GPU run time versus particle count ... the line doesn't go through the origin, there's a large fixed cost"; "Flex can have a chain of 100 dependent shaders". On the FleX viscosity benchmark on a GTX 1080 the fixed cost is "roughly 0.8ms" without async compute, and "At a 2ms budget you can do 30K particles instead of 15K" with async compute; the live demo used 10K particles (measured by NVIDIA) — [GDC 2017 slides](https://developer.download.nvidia.com/assets/gameworks/downloads/regular/GDC17/D3D_Async_Compute_for_Physics_Bullets_Bandages_and_Blood_GDC2017_FINAL.pdf).
- Shipped game: in Alice: Madness Returns "a complex scene can have over 10,000 simultaneous particles" of PhysX GPU SPH, on the high PhysX setting (claimed by NVIDIA) — [NVIDIA article](https://developer.download.nvidia.com/tools/docs/Fluid_Rendering_Alice.pdf).
- GPU MPM (CUDA): with ~3.5M particles at 8 particles per cell on a Quadro P6000, the explicit kernels take about mapping 1.6, stress 1.0, P2G 4.5, G2P 2.0, re-sorting 2.2 ms (chart-read, Fig. 7). For ~7M particles on a TITAN Xp, optimized P2G-MLS ≈ 5 ms and G2P-MLS ≈ 3 ms, while naive atomic-only P2G ≈ 130 ms (chart-read, Fig. 6). Text: "our proposed P2G-MLS method is 23× faster than atomic-only scattering"; and "high fidelity MPM simulations are still far from being real-time. This is largely due to the strict CFL restriction on time step sizes especially in high resolution" — [Gao et al. 2018](https://people.csail.mit.edu/kuiwu/GPU_MPM/GPU_MPM.pdf).
- Real-time MPM water: a fountain with up to 143.5k particles runs at 55.9 fps on four Tesla V100s; the 1-GPU curve reaches about 60 ms per frame at 143.5k (chart-read, Fig. 27). Cell size 0.66 cm, average time step 6.13 × 10⁻⁴ s, bulk modulus 1.0 × 10⁵ dyne/cm², 27 particles per cell at the source. With very few particles (13.8k per card) a CUDA inter-GPU wait "consumes ∼1.38ms per frame, while the P2G transfer only takes 0.63ms" (measured by authors) — [Fei, Huang, Gao 2021](https://arxiv.org/pdf/2111.00699).
- WCSPH in Taichi: "Dragon Bath (~420 K particles, ~280 FPS on RTX 3090 GPU, with timestep 4e-4)" and "Armadillo Bath (~1.74 M particles, ~80 FPS ...)"; the README does not say whether FPS means rendered frames or steps (claimed) — [SPH_Taichi](https://github.com/erizmr/SPH_Taichi).
- DualSPHysics: "for one million particles ... 10.1 time steps per second can be computed with a GPU GTX 480"; when only part of the code ran on the GPU, "the time dedicated to the CPU-GPU data transfer ... is 9.4% of the total runtime" (measured by authors) — [Domínguez et al. 2011](https://arxiv.org/pdf/1110.3711).
- Sebastian Lague's GPU fluid repo gives no particle counts or timings on its page — [SebLague/Fluid-Sim](https://github.com/SebLague/Fluid-Sim).
- Apple M1: GPU with "up to eight powerful cores" and "2.6 teraflops of throughput" (Apple, Nov 10, 2020) — [Apple](https://www.apple.com/newsroom/2020/11/apple-unleashes-m1/). M1 Pro "up to 200GB/s"; M1 Max "up to 400GB/s of memory bandwidth — 2x that of M1 Pro and nearly 6x that of M1" (Apple, Oct 18, 2021) — [Apple](https://www.apple.com/newsroom/2021/10/introducing-m1-pro-and-m1-max-the-most-powerful-chips-apple-has-ever-built/).
- Apple M4 Pro: GPU "up to 20 cores", "273GB/s of memory bandwidth"; M4 Max "up to 546GB/s" (Apple, Oct 30, 2024) — [Apple](https://www.apple.com/newsroom/2024/10/apple-introduces-m4-pro-and-m4-max/).
- NVIDIA reference GPUs: GTX 680 192.3 GB/s, 3.09 TFLOPS — [Wikipedia](https://en.wikipedia.org/wiki/GeForce_600_series); GTX 780 Ti 336.5 GB/s, 5.05 TFLOPS — [Wikipedia](https://en.wikipedia.org/wiki/GeForce_700_series); GTX 1080 320 GB/s, 8.2 TFLOPS (8.9 boost); GTX 1060 6GB 192 GB/s — [Wikipedia](https://en.wikipedia.org/wiki/GeForce_10_series).

### Inferences
- Cost per particle-step (all inferred from the measured rows above):
  - PBF on GTX 680: 4.2 ms / 128k ≈ 33 ns and 4.3 ms / 100k ≈ 43 ns with 3 iterations; 98 ns with 10 iterations.
  - Hybrid PBF on GTX 780 Ti: 62–68 ns per particle-substep in every scene (15.24 ms / (112k × 2), 41.40 ms / (160k × 4), 296.8 ms / (1.1M × 4)).
  - Optimized CUDA MPM: ~3.2 ns per particle-step at 3.5M particles (P6000); ~15 ns per particle-substep at 143.5k on one V100 (60 ms / (143.5k × ~27 substeps)) and ~11 ns at 3.6M. Small simulations pay more per particle because fixed costs dominate.
  - Naive atomic P2G on TITAN Xp: ~19 ns per particle for P2G alone, versus ~0.7 ns optimized. WebGPU demos use this naive atomic pattern (with integer atomics).
  - DualSPHysics 2011 on GTX 480: ~99 ns per particle-step. SPH_Taichi on RTX 3090: ~7–8.5 ns per particle-step, if its "FPS" means steps per second.
- Particle fluids are mostly limited by memory bandwidth, so scale by bandwidth. M1 (~67 GB/s, from "nearly 6x" → 400/6) has ~1/2.9 of a GTX 680's bandwidth and ~1/4.8 of a GTX 1080's. M4 Pro (273 GB/s) has ~1.4× a GTX 680 and ~0.85× a GTX 1080 (inferred).
- Scaled this way, PBF with 3 iterations would cost ~25–80 ns per particle-step on an M4 Pro and ~100–300 ns on an M1 (inferred; WebGPU overheads not included).
- Fixed cost is real: FleX's ~0.8 ms on a GTX 1080 came from ~100 dependent passes. A 10k-particle layer is never "free" (inferred).
- Async compute halved FleX's cost on the GTX 1080. WebGPU has one queue per device (Section 4), so that saving is not available in browsers (inferred).

### Gaps
- Memory bandwidth of the Quadro P6000, TITAN Xp, Tesla V100 and RTX 3090 was not opened, so the MPM rows were not scaled by bandwidth.
- Apple does not publish FP32 TFLOPS for M4 Pro; I found no data on Apple-GPU atomic throughput.
- No modern (RTX 30/40-class) DualSPHysics per-step number was found; the 2011 numbers are old.

## 4. WebGPU platform facts (late 2026)

### Takeaway
On Apple-silicon Macs, all three browsers now ship WebGPU (Chrome 113+, Safari 26, Firefox 145/147), including inside Web Workers. Core limits are real constraints: one queue per device, no float atomics (fixed-point integer atomics are the workaround), 128 MiB per storage binding by default, and (by my reading of the spec) no way to share a device or its buffers between the worker and the main thread. A small GPU-to-CPU readback is asynchronous; one 2026 study measured a full round trip of ~0.25 ms in Safari, ~2–3 ms in Chrome, and ~100 ms in Firefox.

### Cited Findings
- Browser support: "WebGPU is available on Windows (with Direct3D 12), macOS, and ChromeOS starting with Chrome and Edge version 113"; "WebGPU is available on Windows as of Firefox 141"; "WebGPU is available in macOS Tahoe 26 on ARM64 machines, as of Firefox 145"; Safari: "WebGPU is available in macOS Tahoe 26, iOS 26, iPadOS 26, and visionOS 26" (web.dev, Nov 25, 2025) — [web.dev](https://web.dev/blog/webgpu-supported-major-browsers). WebGPU is "now shipping in Safari 26.0 for macOS, iOS, iPadOS, and visionOS" (Sep 15, 2025) — [WebKit blog](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/).
- Firefox notes in MDN's compatibility data: "Supports macOS Tahoe on Apple silicon since Firefox 145"; "Supports older macOS versions on Apple silicon since Firefox 147"; "Does not support macOS on Intel CPUs"; "Does not support Linux" — [MDN BCD, WorkerNavigator.json](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/WorkerNavigator.json).
- Workers: `navigator.gpu` in workers: Chrome 113, Firefox 141 ("Supports all contexts except service workers"), Safari 26 — [MDN BCD, WorkerNavigator.json](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/WorkerNavigator.json); MDN: "This feature is only available in Web Workers" — [MDN WorkerNavigator.gpu](https://developer.mozilla.org/en-US/docs/Web/API/WorkerNavigator/gpu). The `webgpu` context on OffscreenCanvas: Chrome 113, Safari 26, Firefox 141 (with a note "Supported on Windows only, in all contexts except for service workers", which may be stale given the macOS notes above) — [MDN BCD, OffscreenCanvas.json](https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/OffscreenCanvas.json). Chrome 124 added service-worker and shared-worker support — [Chrome WebGPU 145 post (index)](https://developer.chrome.com/blog/new-in-webgpu-145).
- One queue: the GPUDevice IDL has `[SameObject] readonly attribute GPUQueue queue;`, "The primary GPUQueue for this device." No `[Serializable]` or `[Transferable]` appears on GPUDevice or GPUBuffer in that section (W3C Candidate Recommendation Draft, Nov 16, 2026) — [WebGPU spec](https://www.w3.org/TR/webgpu/). Multi-threading (sending objects between threads) is in a "Post-V1" section of the working proposal — [HackMD proposal, gpuweb #3250](https://hackmd.io/@webgpu/ByXm27I29).
- Default limits (higher values only if the adapter offers them and you request them): maxBufferSize 268,435,456 bytes (256 MiB); maxStorageBufferBindingSize 134,217,728 bytes (128 MiB); maxComputeWorkgroupStorageSize 16,384 bytes; maxComputeInvocationsPerWorkgroup 256; maxComputeWorkgroupSizeX 256; maxComputeWorkgroupsPerDimension 65,535; maxStorageBuffersPerShaderStage 8 — [MDN GPUSupportedLimits](https://developer.mozilla.org/en-US/docs/Web/API/GPUSupportedLimits).
- Atomics: in WGSL, "Atomic of type T. T must be either u32 or i32", and atomics live only in the workgroup address space or in read_write storage buffers (WGSL Candidate Recommendation Draft, Nov 28, 2026) — [WGSL spec](https://www.w3.org/TR/WGSL/). Float atomics are proposed in "wgsl: support atomics on f32 (in workgroup and storage buffer)", open since Sep 24, 2024, Milestone 3; a bitcast + `atomicCompareExchangeWeak` loop was proposed as a polyfill but raises forward-progress worries; the Nov 2025 resolution was to "Move forward with a proposal doc" — [gpuweb #4894](https://github.com/gpuweb/gpuweb/issues/4894). Browser MPM demos use fixed-point i32 `atomicAdd` instead — [WebGPU-Ocean README](https://github.com/matsuoka-601/WebGPU-Ocean).
- Subgroups: the "subgroups" feature (`subgroupAdd`, `subgroupBallot`, `subgroupShuffle`, `enable subgroups;`) shipped in Chrome 134 (Feb 26, 2025) — [Chrome blog](https://developer.chrome.com/blog/new-in-webgpu-134).
- f16: "shader-f16" with `enable f16;` arrived in Chrome 120; "Not all GPUs support 16-bit floating-point values" — [Chrome blog](https://developer.chrome.com/blog/new-in-webgpu-120).
- Timestamp queries: in Chrome 121 "timestamp-query" works in compute and render passes; "timestamp queries are quantized with a resolution of 100 microseconds" unless the "WebGPU Developer Features" flag is on; counters may reset — [Chrome blog](https://developer.chrome.com/blog/new-in-webgpu-121).
- mapAsync behaviour: the group relaxed mapAsync ordering so mapping can finish as soon as possible; a Chrome engineer noted that with requestAnimationFrame "there's already some latency due to frame pipelining so an extra bit of latency might not show"; another suggested apps "issue mapAsync right after they're done using the buffer" (2022) — [gpuweb #2646](https://github.com/gpuweb/gpuweb/issues/2646). WebKit bug, still NEW: "GPUBuffer.mapAsync waits for unrelated command buffers which results in longer wait times for the promise to return" (Apr 16, 2024) — [WebKit 272804](https://bugs.webkit.org/show_bug.cgi?id=272804). Chrome prototyped an experimental `mapSync()` restricted to workers, behind `--enable-features=WebGPUMapSyncOnWorkers` (Jan 28, 2026) — [Chrome blog](https://developer.chrome.com/blog/new-in-webgpu-145).
- Measured dispatch and sync cost (Maczan, v1 Feb 2026, Table 6). "Single-op" = one dispatch plus one full GPU→CPU synchronization: Safari on Apple M2 248.0 µs; Chrome 2071.2 µs (RTX 5090, Linux), 2728.8 µs (RTX 2000, Windows), 3123.6 µs (Intel iGPU, Windows); Firefox 103,490 µs (Apple M2) and ~104,000–106,500 µs (Windows), "consistent with rate-limiting"; native Dawn 496.8 µs, of which "∼450 µs synchronization". "Sequential" = cost per extra dispatch: Safari (M2) 31.7 µs; Chrome 32.8–66.5 µs; wgpu-native on Metal (M2) 71.1 µs; Firefox ~1040 µs (measured) — [arXiv 2604.02344v1](https://arxiv.org/pdf/2604.02344v1). The per-dispatch breakdown includes encoder creation and a submit for every dispatch (my reading: each dispatch was encoded and submitted on its own): submit 12.9 µs (40 %), encoder create 6.4, encoder finish 6.1, pass begin 3.2, set pipeline 1.4, set bind group 1.0, pass end 0.7, dispatch 0.6, GPU sync 0.5 µs (measured) — [arXiv 2608.08730](https://arxiv.org/abs/2608.08730) (the COLM 2026 version that supersedes 2604.02344; its v2 was withdrawn).
- WebGPU versus native compute: Dimforge reports CUDA "about 10% faster" than its WebGPU backend for Nexus on an RTX 5080 (claimed) — [Dimforge Q3 2026](https://dimforge.com/blog/2026/10/25/dimforge-Q3-technical-report).

### Inferences
- Firefox risk: if Firefox really costs ~1 ms per dispatch and ~100 ms per readback round trip, a particle solver with 5–10 dispatches per substep would be unusable there. The paper used one submit per dispatch and did not confirm the cause, so this needs a check with batched dispatches (inferred).
- No async compute: with a single queue, particle work adds directly to the GPU frame time; it cannot hide in gaps the way FleX did with D3D12 async compute (inferred from the spec and the FleX data).
- Threads: a GPUDevice and its buffers cannot move between the worker and the main thread. If the sea's WebGPU compute tier lives on a worker's device and three.js draws on the main thread's device, particles cannot be shared without a CPU copy every frame (~6 MB for 500k float3 positions) plus 1–2 frames of delay. A particle layer should live on the device that draws it: three.js WebGPURenderer compute on the main thread, or all drawing moved into the worker through OffscreenCanvas (inferred).
- Fixed-point atomics need a scale. Too small a scale loses precision; too large overflows i32 (about ±2.1 × 10⁹ counts) in fast, dense regions such as a 6–8 m/s lip. This needs testing (inferred).
- Subgroup sums before the atomic (Chrome 134+) are the browser version of Gao et al.'s fix for atomic contention; I found no Safari or Firefox status for subgroups (inferred).
- Memory: 500k particles at ~64–96 bytes each is 32–48 MB, well inside 128 MiB. A dense MPM grid can exceed the default binding size (Section 7) (inferred).

### Gaps
- Safari 26 and Firefox support for "timestamp-query", "shader-f16" and "subgroups" was not found in any page I opened.
- Only one study measured readback round trips, on one Apple chip (M2), with each dispatch in its own submit. No measurement of a small (16–64 byte) per-frame readback inside a real game loop was found.
- The browsers' WebGPU overhead versus native Metal for compute-heavy work was not measured in any source I opened (the DEV Community "1.92× browser tax" post appeared only as a search snippet and was not used).

## 5. WASM platform facts

### Takeaway
WebAssembly SIMD (128-bit) works in all three browsers (Safari since 16.4), and WASM threads work everywhere but need SharedArrayBuffer, which needs cross-origin isolation (COOP + COEP headers). Typical gains are about 1.7–4.5× from SIMD and another 1.8–2.9× from threads on ML kernels, and native SPH/MPM loops scale roughly 3.6–4.5× from 1 to 4 cores (4 cores with 8 threads in the SPH case). Even with both, the CPU cost per fluid particle-step stays 5–20× higher than on an M-series GPU.

### Cited Findings
- SIMD is "Fixed-Width 128-bit SIMD"; "available by default from Chrome 91" and "supported in Firefox 89 and above" — [v8.dev](https://v8.dev/features/simd). MDN data: fixed-width SIMD Chrome 91, Firefox 89, Safari 16.4; relaxed SIMD Chrome 114, Firefox 146, Safari 27.3; threads and atomics Chrome 74, Firefox 79, Safari 15.2 — [BCD fixed-width-SIMD](https://raw.githubusercontent.com/mdn/browser-compat-data/main/webassembly/fixed-width-SIMD.json), [BCD relaxed-SIMD](https://raw.githubusercontent.com/mdn/browser-compat-data/main/webassembly/relaxed-SIMD.json), [BCD threads-and-atomics](https://raw.githubusercontent.com/mdn/browser-compat-data/main/webassembly/threads-and-atomics.json).
- Cross-origin isolation: "SharedArrayBuffer on Chrome desktop requires cross-origin isolation starting from Chrome 92"; send "Cross-Origin-Embedder-Policy: require-corp" and "Cross-Origin-Opener-Policy: same-origin"; "Credentialless mode is available from Chrome 96"; COEP makes the browser "block loading of resources or iframes which haven't opted into being loaded by cross-origin documents" (last updated Jun 21, 2022) — [web.dev](https://web.dev/articles/coop-coep).
- Speedups: "SIMD brings a 1.7-4.5X performance improvement to plain Wasm, and multithreading brings another 1.8-2.9X speedup on top of that" (TensorFlow.js, ML models, Sep 2, 2020) — [TensorFlow blog](https://blog.tensorflow.org/2020/09/supercharging-tensorflowjs-webassembly.html). A MediaPipe demo went from "around 14-15 FPS" to "38-40 FPS" with SIMD — [v8.dev](https://v8.dev/features/simd).
- WASM versus JS on a particle loop: 1.47–1.64× (Chrome); in Firefox WASM was slower than JS (~0.56×) — [Asadi 2026](https://arxiv.org/abs/2608.23609). WASM versus native: 1.45–1.55× slower on average — [Jangda et al. 2019](https://www.usenix.org/conference/atc19/presentation/jangda).
- Native thread scaling for particle-grid loops: MLS-MPM P2G 1283 → 328 ms and G2P 589 → 163 ms from 1 to 4 threads (measured) — [Hu et al. 2018](https://yuanming.taichi.graphics/publication/2018-mlsmpm/mls-mpm-cpic.pdf); DualSPHysics "A speedup of 4.5x is obtained with Symmetric when using 8" threads on 4 physical cores (measured) — [Domínguez et al. 2011](https://arxiv.org/pdf/1110.3711).

### Inferences
- Thread scaling of MLS-MPM transfers from 1 to 4 threads is ~3.9× (P2G) and ~3.6× (G2P) (inferred from the measured times). On an M4 Pro with more performance cores, 8 threads could give ~6–7×, but Breakline's water already uses a worker core (inferred).
- Best case for a WASM SIMD + threads MLS-MPM: ~50–100 ns per particle-step with 8 threads (inferred: native ~61 ns at 4 threads, ×1.5 for WASM, then more cores). The GPU estimate for an M4 Pro is 5–20 ns (Section 7).
- Turning on COOP/COEP is a deployment change: every cross-origin asset (fonts, CDNs, analytics) must send CORP or CORS headers (inferred from web.dev).

### Gaps
- No measured SPH/MPM/FLIP benchmark with WASM SIMD + threads in any browser was found, and none on Apple silicon.

## 6. Drawing particle water, reading results back, and workers

### Takeaway
Screen-space fluid rendering (depth splats, a smoothing filter, normals, shading) is the standard way to draw particle water. Its filter costs about 0.4–1.2 ms on a GTX 1080, but the cost grows quickly with resolution and with close-up views. A camera inside the barrel is the worst case, so half-resolution rendering and a clamped filter size are normal. Feeding particles back into a heightfield is a proven pattern (NVIDIA, 2014), but its coupling cost was 5–7 ms on a GTX 780 Ti. For the surfer push, the right pattern is to reduce the force on the GPU to a few numbers and read them back asynchronously, accepting 1–2 frames of delay.

### Cited Findings
- SSFR steps: depth, thickness with additive blending, smoothing with "the Bilateral Filter and Gaussian Filter", normals, shading. SSFR "computational cost increases rapidly with higher rendering resolutions", while for marching cubes the cost "remains relatively unaffected by increases in rendering resolution"; the WaterBall demo renders at half the window size (claimed) — [Codrops, matsuoka](https://tympanus.net/codrops/2025/02/26/webgpu-fluid-simulations-high-performance-real-time-rendering/).
- NVIDIA's game guidance: the blur has constant world-space width, "Clamped to maximum radius in screen space (e.g. 50 pixels) for performance"; the thickness pass is "Very fill-rate intensive" and "Can render at lower resolution"; screen-space rendering "only generates surface nearest" the camera, which "Looks strange with transparency" — [Green, GDC 2010](https://developer.download.nvidia.com/presentations/2010/gdc/Direct3D_Effects.pdf).
- Original SSFR timings (GeForce 8800 GTS 512, 1024×768, 64k PhysX SPH particles, simulation not included): whole frame 18.1 ms with bilateral Gaussian smoothing; curvature flow 17.5 ms at quarter resolution (15 iterations), 19.6 ms at half (40), 50.0 ms at full resolution (100); foam and noise at quarter resolution 30.0 ms. (The table caption says "Frames Per Second" but the column header says "Frame (ms)"; the values read as ms.) "half or quarter resolution fluid can look better than full resolution from close up" (measured by authors) — [van der Laan, Green, Sainz 2009](https://www.win.tue.nl/~wstahw/edu/2IV05/andrei/particle_rendering/provided/p91-van_der_laan.pdf).
- Narrow-range filter (GTX 1080, scenes with 65k–368k particles; filter only): bilateral Gaussian 0.38–1.03 ms; narrow-range 1D + clean-up 0.46–1.21 ms; narrow-range 2D 0.53–1.58 ms; plane fitting 0.70–1.95 ms; screen-space curvature flow 4.34–6.05 ms. The cost difference "can be more substantial if the rendered scene includes extreme close-ups that would lead to large screen-space filter sizes". The render resolution is not stated (measured by authors) — [Truong & Yuksel 2018](http://www.cemyuksel.com/research/papers/narrowrangefilter.pdf).
- Splash uses the narrow-range filter and calls its overhead small but untimed — [Splash README](https://github.com/matsuoka-601/Splash). Blub (native wgpu APIC) made the filter "reasonably efficient with some shared memory optimizations" and runs its solver "at 120hz" — [Blub README](https://github.com/Wumpf/blub).
- PBF's real-time renderer used "GPU based ellipsoid splatting" with particle anisotropy (Yu & Turk) and screen-space filtering — [Macklin & Müller 2013](https://mmacklin.com/pbf_sig_preprint.pdf).
- Drawing many simple particles in WebGPU is cheap: "ten million particles in 15.7877 milliseconds" (63.3 fps) including the compute update, on a GTX 1060 6GB in Chrome Canary 108; vertex pulling beat instancing on recent high-end GPUs (measured by author) — [Peter 2023](https://www.cg.tuwien.ac.at/research/publications/2023/PETER-2023-PSW/PETER-2023-PSW-.pdf).
- Heightfield feedback (hybrid): particles only near the surface, coupled to a 3D grid and a shallow-water heightfield; coupling took 5.32–7.24 ms and the 512² shallow-water solve 0.62–0.64 ms per frame on a GTX 780 Ti — [Chentanez, Müller, Kim 2014](https://matthias-research.github.io/pages/publications/hybridsim_preprinted.pdf).
- Keeping data on the GPU matters: with part of the SPH code on the CPU, "the time dedicated to the CPU-GPU data transfer ... is 9.4% of the total runtime"; once the code runs fully on the GPU, "the CPU-GPU communications are not necessary at each time step" — [Domínguez et al. 2011](https://arxiv.org/pdf/1110.3711).
- Readback facts (Section 4): mapAsync is asynchronous; measured sync round trips 0.25 ms (Safari, M2), 2.1–3.1 ms (Chrome), ~100 ms (Firefox) — [arXiv 2604.02344v1](https://arxiv.org/pdf/2604.02344v1); an experimental `mapSync()` exists only in Chrome workers behind a flag — [Chrome blog](https://developer.chrome.com/blog/new-in-webgpu-145).
- Dimforge Nexus has only one-way coupling (rigid bodies push particles) as of Oct 2026 — [Dimforge Q3 2026](https://dimforge.com/blog/2026/10/25/dimforge-Q3-technical-report).

### Inferences
- SSFR cost on Apple GPUs at 1080p–1440p, scaled from the GTX 1080 by bandwidth: the filter alone ~0.5–1.5 ms on an M4 Pro and ~2–6 ms on an M1. With two splat passes (depth, thickness), normals and shading, a full-resolution SSFR is perhaps ~1.5–4 ms (M4 Pro) and ~4–12 ms (M1). Half resolution cuts the filter and shading part about 4× (inferred; the source resolution is unknown).
- The surf camera sits next to the lip, so particles cover large screen areas: overdraw in the thickness pass and filter size both grow. Expect the upper end of these ranges or more unless the filter radius is clamped and the fluid is drawn at half resolution (inferred from GDC 2010 and Truong & Yuksel).
- Drawing particle quads themselves is not the problem: Peter's 10M particles in ~16 ms on a GTX 1060 suggests well under 1–2 ms for 500k splats on an M4 Pro before overdraw (inferred).
- Surfer push without stalls: sum the particle (or grid boundary) impulses on the board on the GPU into 16–64 bytes, copy into one of 2–3 rotating MAP_READ buffers, call mapAsync right after submit, and use the result when it resolves. The force will be 1–2 frames old in Safari and Chrome; in Firefox it may be much older (inferred from the measured round trips).
- Instead of drawing particles as their own surface, the lip particles could write their height or volume back into the heightfield (as in the NVIDIA hybrid), but that coupling was a large share of the 2014 frame (5–7 ms on a GTX 780 Ti); on an M1 the same work would be several times slower (inferred).

### Gaps
- No timing of SSFR or of the narrow-range filter on any Apple GPU, and no source states its render resolution, so the 1080p–1440p numbers above are scaled guesses.
- No source measured a small per-frame WebGPU readback inside a running game.

## 7. Scaling rules: cost per particle-step, substeps from the CFL condition, and ms per frame at 10k–500k

### Takeaway
Frame cost ≈ S × (N × c + f) + grid + rendering + coupling, where c is the cost per particle-step and f the fixed cost per substep. The hard part is S: near-incompressible water at 3–10 cm spacing and 6–8 m/s needs about 6–25 substeps per frame for explicit MPM and 13–56 for explicit SPH, against the 1–2 that browser demos use. Position-based (PBF, PB-MPM) and pressure-projection (FLIP) methods get by with about 2–5 substeps but pay for iterations. With soft water (S = 2), 50k–100k MLS-MPM particles cost ~1–4 ms on an M4 Pro and ~2–12 ms on an M1 for simulation alone. With stiff water (S = 25) the same particles cost ~8–54 ms on an M4 Pro. No evidence supports a particle tube "without performance hit".

### Cited Findings
- Weakly compressible SPH: density error scales as |∆ρ|/ρ ∼ v²/c²; to keep it near 1 % (η = 0.01), the speed of sound must satisfy v/c < √η, i.e. c ≥ 10 v. Worked example: 4 m water column, particle size h = 0.1 m → c ≈ 88.5 m/s and ∆t = 4.52 × 10⁻⁴ s. Time step rule (their Eq. 18): ∆t = min(0.25 · min_a(h/|f_a|), 0.4 · h / (c (1 + 0.6 α))), with α the viscosity and f_a the external forces (the force term is printed without a square root) — [Becker & Teschner 2007](https://cg.informatik.uni-freiburg.de/publications/2007_SCA_SPH.pdf).
- Explicit MPM: the "classical CFL condition" uses the sound speed, ∆t = ν ∆x / c with ν ≤ 1; for fluids a separate single-particle stability limit is also needed — [Sun, Shinar, Schroeder 2020](https://www.cs.ucr.edu/~craigs/papers/2020-sound-speed/paper.pdf). "The CFL condition usually prevents particles from traveling a distance longer than the cell size dx within a time step" — [Fei et al. 2021](https://arxiv.org/pdf/2111.00699).
- Real numbers from MPM water: the 143.5k-particle real-time fountain used cells of 0.66 cm and an average time step of 6.13 × 10⁻⁴ s — [Fei et al. 2021](https://arxiv.org/pdf/2111.00699). Offline MLS-MPM water used ∆x = 2.5 × 10⁻³ with ∆t = 5 × 10⁻⁵ (water wheel) and ∆x = 3.1 × 10⁻³ with ∆t = 1 × 10⁻⁴ (buoyancy), in the paper's units — [Hu et al. 2018](https://yuanming.taichi.graphics/publication/2018-mlsmpm/mls-mpm-cpic.pdf).
- Position-based methods: PBF iterations are fixed at "typically 2-4" and the scenes use 2–4 steps per frame; PCISPH needed 10 substeps where PBF was stable with one — [Macklin & Müller 2013](https://mmacklin.com/pbf_sig_preprint.pdf). PB-MPM: "our simulator was stable when running at only 30Hz with a single iteration, whereas an explicit implementation with stiffness set to maintain the same volume in the steady state required 240Hz" — [Lewin 2024](https://media.contentapi.ea.com/content/dam/ea/seed/presentations/seed-siggraph2024-pbmpm-paper.pdf). The NVIDIA hybrid used 2–4 particle substeps — [Chentanez et al. 2014](https://matthias-research.github.io/pages/publications/hybridsim_preprinted.pdf).
- What browser demos use: WebGPU-Ocean 2 steps per frame with occasional explosions — [README](https://github.com/matsuoka-601/WebGPU-Ocean); Splash 1 step per frame with a softer equation of state (γ = 1) — [README](https://github.com/matsuoka-601/Splash); Müller's 2D FLIP 1 step at 1/60 s with 50 pressure iterations — [demo source](https://matthias-research.github.io/pages/tenMinutePhysics/18-flip.html).
- Fixed costs: ~0.8 ms on a GTX 1080 for FleX, from chains of up to 100 dependent shaders — [NVIDIA GDC 2017](https://developer.download.nvidia.com/assets/gameworks/downloads/regular/GDC17/D3D_Async_Compute_for_Physics_Bullets_Bandages_and_Blood_GDC2017_FINAL.pdf); 24–71 µs CPU-side per dispatch in WebGPU when each dispatch is submitted alone — [arXiv 2608.08730](https://arxiv.org/abs/2608.08730).
- Default WebGPU limits that bound grid size: 128 MiB per storage binding, 256 MiB per buffer — [MDN](https://developer.mozilla.org/en-US/docs/Web/API/GPUSupportedLimits).

### Inferences

#### Rule 1 — substeps per 1/60 s frame (inferred from the cited rules)
Particle spacing d = 3, 5, 10 cm; water speed v = 6–8 m/s. For MPM the grid cell ∆x is usually 2d (2 particles per cell per axis); for SPH the kernel size h is about d to 2d.

| Rule | d = 3 cm | d = 5 cm | d = 10 cm |
|---|---|---|---|
| Velocity CFL only (move ≤ 1 cell per substep, ∆x = d) | 4–5 | 2–3 | 1–2 |
| Same with safety factor 0.5 | 7–9 | 4–6 | 2–3 |
| Explicit MPM, stiff water (c = 10 v, 1 % density error, ∆x = 2d, ν = 1) | 19–25 | 11–15 | 6–8 |
| Explicit WCSPH, stiff water (c = 10 v, h = 2d; h = d doubles these) | 42–56 | 25–34 | 13–17 |
| Explicit MPM, soft water (c = 3 v, ~10 % density swings) | 7–9 | 4–6 | 2–3 |
| Explicit WCSPH, soft water (c = 3 v, h = 2d) | 13–17 | 8–10 | 4–5 |
| PBF / PB-MPM / FLIP (no sound-speed limit; velocity CFL + iterations) | ~4–9, each with 2–4 iterations (PBF) or ~50 pressure iterations (FLIP) | ~2–6 | ~1–3 |

Sanity check: Becker & Teschner's own example (h = 0.1 m, c = 88.5 m/s) gives ∆t = 4.5 × 10⁻⁴ s, i.e. ~37 steps per 1/60 s frame; Fei et al.'s real-time fountain averaged ~27 substeps per 1/60 s frame (inferred from 6.13 × 10⁻⁴ s). Soft water (c ≈ 3 v) means density swings of about (1/3)² ≈ 11 %, which looks springy; the browser demos accept this (inferred).

#### Rule 2 — cost per particle-step c and fixed cost per substep f (inferred)
- WebGPU MLS-MPM with fixed-point atomics: M4 Pro ~5–20 ns; M1 ~20–60 ns. Anchors: optimized CUDA MPM 3–15 ns; naive atomic P2G alone ~19 ns on a TITAN Xp; the WebGPU-Ocean claim implies ≤ ~25–60 ns on a 2021 laptop iGPU; M4 Pro ≈ 4× M1 bandwidth.
- WebGPU PBF or SPH with 3 iterations: M4 Pro ~25–80 ns; M1 ~100–300 ns (bandwidth-scaled from GTX 680 and GTX 780 Ti measurements).
- CPU/WASM MLS-MPM: ~350 ns single thread; ~50–100 ns with 8 threads.
- Fixed cost f: ~0.05–0.15 ms per substep for MPM (about 5–6 dependent dispatches) and ~0.1–0.3 ms for PBF (hash build, neighbour search, iterations), from FleX's 0.8 ms per ~100 dependent passes plus WebGPU's CPU-side dispatch cost. Firefox may be far worse (Section 4).

#### Rule 3 — MPM grid cost (inferred)
Grid nodes = box volume / ∆x³, at ~16 bytes per node (mass + 3 momentum values as i32), touched ~3 times per substep (clear, update, gather). For a dense 20 m × 6 m × 4 m box around the crest:
- ∆x = 10 cm: 0.48M nodes, ~8 MB per array, ~0.1 ms (M4 Pro) / ~0.3 ms (M1) per substep.
- ∆x = 5 cm: 3.84M nodes, ~61 MB per array, ~0.7 ms (M4 Pro) / ~2.8 ms (M1) per substep.
- ∆x = 3 cm: 17.8M nodes, ~284 MB per array: larger than the default 128 MiB binding and 256 MiB buffer, so it needs a sparse grid or a smaller moving box; ~3 ms (M4 Pro) / ~13 ms (M1) per substep if dense.
A tight box that follows the lip, or sparse blocks, keeps this term small.

#### Rule 4 — simulation ms per frame, MLS-MPM in WebGPU (inferred; S × (N × c + f); grid and rendering not included)

M4 Pro (c = 5–20 ns, f = 0.05–0.15 ms):

| N \ substeps S | S = 2 | S = 4 | S = 8 | S = 25 |
|---|---|---|---|---|
| 10k | 0.2–0.7 | 0.4–1.4 | 0.8–2.8 | 2.5–8.8 |
| 50k | 0.6–2.3 | 1.2–4.6 | 2.4–9.2 | 7.5–29 |
| 100k | 1.1–4.3 | 2.2–8.6 | 4.4–17 | 14–54 |
| 250k | 2.6–10 | 5.2–21 | 10–41 | 32–129 |
| 500k | 5.1–20 | 10–41 | 20–81 | 64–254 |

M1 (c = 20–60 ns, f = 0.05–0.15 ms):

| N \ substeps S | S = 2 | S = 4 | S = 8 | S = 25 |
|---|---|---|---|---|
| 10k | 0.5–1.5 | 1.0–3.0 | 2.0–6.0 | 6.2–19 |
| 50k | 2.1–6.3 | 4.2–13 | 8.4–25 | 26–79 |
| 100k | 4.1–12 | 8.2–25 | 16–49 | 51–154 |
| 250k | 10–30 | 20–61 | 40–121 | 126–379 |
| 500k | 20–60 | 40–121 | 80–241 | 251–754 |

#### Rule 5 — simulation ms per frame, PBF/SPH (3 iterations) in WebGPU (inferred)

M4 Pro (c = 25–80 ns, f = 0.1–0.3 ms): 10k: 0.7–2.2 (S = 2), 1.4–4.4 (S = 4); 50k: 2.7–8.6, 5.4–17; 100k: 5.2–17, 10–33; 250k: 13–41, 25–81; 500k: 25–81, 50–161 ms.
M1 (c = 100–300 ns, f = 0.1–0.3 ms): 10k: 2.2–6.6 (S = 2), 4.4–13 (S = 4); 50k: 10–31, 20–61; 100k: 20–61, 40–121; 250k: 50–151, 100–301; 500k: 100–301, 200–601 ms.

#### Rule 6 — what to add on top (inferred)
- Rendering (SSFR): ~1.5–4 ms on an M4 Pro and ~4–12 ms on an M1 at full resolution; less at half resolution; more inside the barrel (Section 6).
- Coupling readback: near 0 ms of GPU time, but the push on the surfer arrives 1–2 frames late (Safari, Chrome) or later (Firefox).
- CPU/WASM alternative: ~0.9 ms (10k, S = 2, 8 threads) up to ~90 ms (500k, S = 4, 8 threads); single-threaded it is 8× worse.

#### Reading the tables against the owner's numbers (inferred)
- At 60 fps the whole frame is 16.7 ms, and the water already uses most of it. Even the best realistic case (M4 Pro, soft water, S = 2, 50k–100k particles) adds about 1–4 ms of simulation plus 1.5–4 ms of rendering. On an M1 Air the same layer adds roughly 6–24 ms.
- At the upper particle counts (250k–500k) or with stiff water (S ≥ 8), the layer alone exceeds a 60 fps frame on both machines.
- Most of the cost is set by S and N together. Halving the spacing (10 → 5 cm) multiplies N by about 8 in 3D (another researcher has the exact count) and S by about 2, so cost grows about 16× (inferred).

### Gaps
- Every per-particle cost for Apple GPUs here is inferred by bandwidth scaling; there is no measured WebGPU particle-fluid timing on an M1 or M4 Pro in any source I opened. A short micro-benchmark (WebGPU-Ocean-style MLS-MPM at 10k–500k particles with timestamp queries, in Chrome with the developer flag and in Safari) would replace these ranges with measured numbers; it was not run because game and benchmark processes were off limits for this task.
- The single-particle stability limit for MPM fluids (Sun et al. 2020) can be stricter than the sound-speed CFL in splashing flows; I did not compute it for the lip.
- The real lip speed may exceed 6–8 m/s where the jet falls (free fall adds speed); higher speed raises S proportionally (inferred).
