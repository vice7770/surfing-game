# A step of the sea in less of the processor · 2026-12-24

Branch `claude/sea-step`, from `447e33803` (the owner's build). The sea steps 60 times a second, so a step must stay under
16.7 ms or the sea runs in slow motion. At the owner's address (`address.txt`), Big, on a ride, it takes 13.4 to 14.9 ms on
the M4 Pro. The aim: 10.5 ms at the middle and 13 at the 95th, with every bit of the ride and of the snapshot the same.

## 1. Where the time goes

**In the page** (measured by the coordinator on the quiet machine, 24 December, 02:16 to 02:50 UTC; middle values, ms a step):

| Part | First stretch | 40 s later |
|---|---|---|
| the snapshot (of it the fields) | 4.3–4.4 (3.9–4.0) | 4.6–4.9 (4.1–4.4) |
| the foam field | 2.8 | 3.1–3.2 |
| the air field | 1.5 | 1.6–1.7 |
| the board and the rider | 1.1 | 1.0–1.1 |
| the breaking / the roller | 0.8 / 0.6 | 0.9–1.0 / 0.7 |
| the water's copy from the card / the CFL scan / spray / summary | 0.6 / 0.4 / 0.3 / 0.3 | 0.7 / 0.4 / 0.4 / 0.3 |
| **a step in all** | **13.4–13.6** | **14.0–14.9** |

**Inside the parts** (measured: `node --cpu-prof` on `m1-cpu-bench.ts`, Big, 1,220 steps, on a full machine, so its times
read about 1.4 times too long and only their shares count):

- The snapshot is one function: two loops, over 180,400 cells and then 204,911 render nodes. The lens tops are 0.4 of its
  5.8, the roar 0.55.
- The foam is one loop (4.2) and the scan of how far each row's water has run (0.4). The air is one loop (2.5).
- So three loops are about 60 % of the step, and no single thing inside them stands out. Nothing waits: the work is
  64-bit arithmetic, one number at a time. JavaScript can't do two at once.

## 2. Three ways

| | What | Should give (guessed before building) | Risk |
|---|---|---|---|
| **A** | **The three loops as WebAssembly SIMD, two cells at a time**, on the same thread and on the same arrays, laid out in one memory. Add, subtract, multiply, divide, square root, min, max and floor give JavaScript's bits; `Math.exp` stays JavaScript's own | 5 to 6 ms | A second language in the project, for about 300 lines. Without SIMD the JavaScript runs as today |
| **B** | **A second worker** for the foam and the air, or for half of the snapshot's lines | 3 to 4 ms of the step's length, none of the work: the processor does as much or more | Shared memory needs two headers on every host the game is served from, and a fall back. The air needs the foam's result, and the snapshot both. On a full machine the step waits for the slower of two threads |
| **C** | **Do less:** lines of the snapshot the camera can't see, fields nothing draws at this setting; the loops in JavaScript tidied once more | 1 to 2 ms from skipped lines; under 0.5 from the loops, as the last two rounds took what was there | Skipped lines change what the page is handed, and it reads heights outside the view too (`SurfZoneHost`), so they are not the same bits |

**A is built first.** It needs no headers and it makes the work smaller instead of moving it. B can still follow on top, as
the arrays would already lie in one memory. C's skipped lines are not built: they break the rule of the same bits.

## 3. Way A as built

| File | What it is |
|---|---|
| `src/wave/kernels/seaKernels.c` | The loops: the snapshot's cells and nodes, a row of foam, a row of air, and the scans (longest stable step, rows with foam, how far a row's water runs, cells that break) |
| `scripts/build-sea-kernels.mjs` | Builds it, by hand only: `node scripts/build-sea-kernels.mjs`. Built with Apple clang 21.0.0 (clang-2100.3.34.2), which came with Apple's command line tools. Building the game needs no C compiler |
| `src/wave/kernels/seaKernelsWasm.ts` | The finished module (10 KB) as text, with the compiler's name and the SHA-256 of the C and of the module |
| `src/wave/kernels/SeaFields.ts` | The one memory the sea's fields lie in, side by side, 59 MB on the Canyon (40 fields, of which about 30 are used). They are plain `Float64Array`s to everything else |

- **Off:** `?seaKernels=off` runs the JavaScript loops in the same build. They also run where WebAssembly SIMD is missing, and
  they are the reference: a change to one of these loops is made in both.
- **The same bits:** the same operations in the same order, two cells at a time. `min` and `max` are the ones that treat NaN and
  -0 as `Math.min` and `Math.max` do. No fused multiply-add, no relaxed SIMD. `Math.exp` is called from JavaScript.
  A NaN stays a NaN, but its hidden bits are not compared: no reader looks at them.
- **The hand-over:** a WebAssembly memory can't be given away to the page, so the snapshot is worked out 16 lines at a time and
  copied into the page's own arrays. The copy costs 0.1 ms a step (measured alone in Node, 95th 0.2) and lies inside the
  snapshot's time below.
- **The check:** `seaKernels.test.ts` steps the foam and the air on scrambled water beside the JavaScript (dry cells, -0,
  denormals, NaN, infinity, an odd number of columns) and holds the C and the module to their checksums. It found one
  difference while this was built: a row holding only -0. With a kernel changed on purpose it fails (tried on four).
