# Canyon B's sandbar on a published breaking rule (round W1)

## The builder's round W1

*Claude Opus 5.5, the builder, wave track, high effort. Branch `claude/bar-break` from main `ef78cb8f`. Written from 19:15 UTC,
2026-12-08. The brief is [BRIEF.md](BRIEF.md); the advisor's consult is `docs/research/water-physics/notes/wave-face-rule15/answer.md`
on `claude/ride-everything`.*

Tags: [M] measured this round, [I] my inference. Medium is Hs 1.4 m, Tp 11 s; Big is Hs 2.4 m, Tp 14 s.

### For Vicente

- I built a switch, off by default: `?canyonWaves=true&barBreak=vb` or `&barBreak=kennedy`. It changes only how the water on
  Canyon B's sandbars starts and stops breaking. Online games always run without it.
- **With the switch off, nothing changes.** The Canyon (B and C) and the pool give exactly the same water as before.
- **Kennedy (`kennedy`)** gives the steepest face where the wave starts to break: about 24–26°, against 18–19° today. The face
  then gets gentler, from about 22° to 18° over 2 seconds.
- **Vincent & Briggs (`vb`)** gives about 20–21° where the wave starts to break, and the face stays at about 20° for the next
  2 seconds. It holds the face best, but it does not reach the 22° the test asked for.
- **The white water changes with `vb` at Medium.** On the sandbar arm, each wave's line of white is about half as long as
  today's (32 m against 65 m). The bore keeps its face, so it breaks more weakly and the white comes and goes. This may look
  like the "white break interrupts" problem from 23 October. Please look at the inner bars in the stills.
- **Kennedy keeps today's white line** on the arm.
- **The break runs along the wave fast.** At the take-off it peels at about 35–42° at Medium, so a rider must go about 28 km/h
  to stay ahead of it. With the steeper faces the wave allows about 22–29 km/h. So the faces help, but the peel is still
  faster than an everyday rider. A slower peel would need a change to the sandbar's shape.
- **The test rider is not a fair test.** Main's rider falls within about 1 second in most test lines, on every rule. So the
  bot test cannot say whether the wave holds a surfer. Only your ride can say how it feels.

### What was built

- `BAR_BREAK` and `canyonEnd` (`src/wave/Bathymetry.ts`). `vb`: the bars' onset 0.45 and end 0.35. `kennedy`: the bars' onset
  0.65 (its end stays 0.15). Both use the bars' existing depth easing back to the spot's 0.65 / 0.15 between 3 m and 4.5 m,
  and both leave the bowl's rules and rule A on the arm as they are.
- A per-cell breaking end, `KennedyOptions.endAt`. The CPU solver's `endField` sits beside the onset factor, the stage 1
  indicator mirrors it, and the GPU has a `FIELD.END` slot (`FIELD_COUNT` 55 → 56; Params' `pad5` becomes `endField`, word
  25). Without the field the threshold reads the solver's end exactly as before (`BoussinesqSolver.breakingTerms`, WGSL K7).
- `SurfZoneConfig.barBreak`, read only on Canyon B (`canyonBed` 'b'); `barBreakSwitch` in `PhysicalMode.ts`; pinned to
  `undefined` in online rooms (`main.ts`).
- Tests: `canyonEnd`'s blend; the device layout and word 25; the shader against the CPU step with a per-cell end (doubles
  below 1e-12, and the emulated 32-bit device below 1e-4 m after a second); the simulation's fields on B, C, A and the reef;
  the switch and its online pin.

### How it was measured

- [face-probe.ts](face-probe.ts) runs Canyon B down the game's own config path (`?canyonWaves=true`, plus `&barBreak=…`), on
  the CPU, one process per run. It reads the upcoast peak's +x arm from the tip (x −112) to `bowlFrom` (x −57). Its header
  defines every measure. In short:
  - **onset**: a column's most seaward breaking cell (strength > 0) appearing on a new crest;
  - **by the curl**: a neighbouring column broke on the same crest in the 1.5 s before;
  - **local**: the steepest 0.5 m chord of the solver's surface along the steepest ascent; **chord2**: the steepest 2 m
    chord;
  - **hold**: chord2 2–6 m either side of each curl onset, 0.5–2 s after it;
  - **c**: the front's mid-height crossing over 0.5 s.
- The settings were 3 seeds × 12 periods, Medium and Big, today, `vb` and `kennedy`: 18 runs. [face-report.ts](face-report.ts)
  pools the seeds.
- Outputs: [runs/bars.txt](runs/bars.txt) has every bar with its spread and n; [runs/probe-runs.txt](runs/probe-runs.txt) has
  one line per run. The raw rows (about 9 MB of JSON a run) stay outside the repository.
- Wall time per Medium run was 514–545 s for all three rules [M]: the rules cost nothing measurable.

### The bars (p50 over 3 seeds)

**Medium** [M]

| Bar | Pass | today | `vb` | `kennedy` |
| --- | --- | --- | --- | --- |
| Face by the curl at onset, local / chord2 | ≥ 22° / ≥ 20° | 18.4° / 17.6° ✗ | 20.8° / 20.0° ✗ (chord2 just meets it; local does not) | **25.2° / 23.8° ✓** |
| Face held 0.5–2 s, 2–6 m either side, chord2 | 18–25° | 15.6° ✗ | **19.9° ✓** (20.1° at 0.5 s → 19.5° at 2 s) | **19.5° ✓** (22.1° → 17.7°) |
| Crest water u/c at onset, depth-mean / surface | report | 0.36 / 0.37 | 0.38 / 0.40 | 0.43 / 0.45 |
| Crest speed c | report | 4.85 m/s | 4.82 m/s | 4.73 m/s |
| Inherited onsets by the curl, share; their chord2 / fresh ones' | report | 64 %; 16.7° / 18.2° | 42 %; 19.8° / 20.2° | 41 %; 22.2° / 24.3° |
| Stability: NaN; Froude caps; switched cells per step (whole / arm) | none; ≤ +20 % | none; 0; 1639 / 309 | none; 0; 1659 (+1 %) / 318 (+3 %) ✓ | none; 0; 1674 (+2 %) / 324 (+5 %) ✓ |
| Arm's white line per wave, drawn (solver) | ≥ 80 % of today | 65 m (65) | **32 m = 49 % ✗** (45 = 69 % ✗) | 64 m = 98 % ✓ (65) |
| The same, arm and bowl to x −24, drawn | report | 85 m | 41 m (48 %) | 64 m (75 %) |
| Take-off breaks (3 seeds) | ≥ today | 41 | 59 ✓ | 41 ✓ |
| Floor breaking | none | none | none | none |
| Peel at the take-off: readout / from the curl | report | 32.5° / 35.3° | 33.6° / 42.3° | 40.5° / 38.6° |
| Ground speed the peel asks (c / sin α, from the curl) | report | 8.3 m/s (30 km/h) | 7.8 m/s (28 km/h) | 7.6 m/s (27 km/h) |
| Held ground speed, k 0.17 / 0.22 | report | 6.7 / 5.6 m/s | 8.0 / 6.5 m/s | 7.6 / 6.2 m/s |
| ψ_max, k 0.17 / 0.22 | report | 51° / 35° | 60° / 50° | 59° / 49° |

**Big** [M]

| Bar | Pass | today | `vb` | `kennedy` |
| --- | --- | --- | --- | --- |
| Face by the curl at onset, local / chord2 | ≥ 22° / ≥ 20° | 19.4° / 19.1° ✗ | 21.0° / 20.6° ✗ (local) | **26.4° / 25.7° ✓** |
| Face held, chord2 | 18–25° | 17.0° ✗ | **20.4° ✓** (20.8° → 19.8°) | **22.0° ✓** (24.8° → 19.6°) |
| Crest water u/c, depth-mean / surface | report | 0.41 / 0.43 | 0.43 / 0.44 | 0.48 / 0.49 |
| Crest speed c | report | 6.35 m/s | 6.14 m/s | 5.89 m/s |
| Inherited onsets; their chord2 / fresh | report | 73 %; 18.9° / 19.6° | 55 %; 20.5° / 20.8° | 50 %; 25.3° / 26.0° |
| Stability: NaN; Froude caps (in water); switched (whole / arm) | none; ≤ +20 % | none; 15 (0); 3435 / 640 | none; 1 (0); 3411 (−1 %) / 638 ✓ | none; 3 (0); 3482 (+1 %) / 666 (+4 %) ✓ |
| Arm's white line per wave, drawn; per frame p50 | ≥ 80 % | 65 m; 63 m | 65 m ✓; 55 m (87 %) | 65 m ✓; 65 m |
| Take-off breaks | ≥ today | 42 | 62 ✓ | 50 ✓ |
| Floor breaking: cell-steps (3 seeds); longest run | no close-out | 94–132 k; 42–53 m | 65–100 k; 29–48 m ✓ | 15–54 k; 19–28 m ✓ |
| Peel: readout / from the curl; asks | report | 32.8° / 28.3°; 13.7 m/s | 33.6° / 28.2°; 12.4 m/s | 40.0° / 30.3°; 13.0 m/s |
| Held ground speed, k 0.17 / 0.22 | report | 9.0 / 7.5 m/s | 10.0 / 8.2 m/s | 9.8 / 8.0 m/s |

Notes on the bars:
- **The floor** [M]: my measure counts breaking above 0.3 where no bar raises the bed, the still depth is 4 m or more and z <
  −60. Today already has some on Big, at most 42–53 m along shore. Both rules have less. No close-out across the floor
  appeared under either rule.
- **The floor at Medium** [M]: none under any rule.
- **The peel** [M]: the curl measure fits each crest's curl onsets in the first 25 m from the tip, from 25–38 crests a size.
  Its spread is wide (Medium today 23–48°, p10–p90). The readout is the game's own `peelEstimate` for the +x arm, sampled
  each second.
- **Held speed** [I]: ψ_max = acos(k / sin θ), V_a = (c − u) tan ψ, ground √(c² + V_a²), with θ the hold's chord2 p50, c
  the onsets' crest speed and u the depth-mean flow at the hold's faces (Medium: today 1.03, `vb` 1.12, `kennedy` 1.20 m/s).
  k 0.17–0.22 is the 3.9f rows' figure, taken as cited.

### What the numbers say [I unless marked]

1. **Kennedy 0.65 lifts the face where the break starts by 6–7°** [M], as the advisor predicted (23–28°). The face then
   relaxes to today's bore over about 2 s [M: 22.1° → 17.7° at Medium], because its end is still 0.15.
2. **`vb` holds the face** [M: 20.1° → 19.5° over 2 s at Medium, 20.8° → 19.8° at Big]. But its onset is 0.45, so the face
   by the curl reaches about 20–21°, not the 22° asked.
3. **`vb`'s cost is the white water at Medium** [M]. With the end at 0.35 √(g d), a bore rising at c tan θ on a 16–20° face
   sits near its threshold (on d ≈ 2.2 m: about 0.35 √(g d)), so its strength stays near 0 and the white (> 0.3) breaks up.
   - The broken faces stay at about 20° [M] because the bore is barely damped.
   - The line holds at Big [M: 65 m per wave], where the faces are steeper relative to the threshold.
4. **The inherited age eases the curl's face, as the advisor said** [M]. Today 64 % of curl onsets at Medium inherited an
   age, and their chord2 is 1.5° below the fresh ones' (16.7° against 18.2°). Under both rules the share falls to about 41 %
   and the gap stays 0.4–2°.
5. **The peel is the binding limit** [M + I]. It runs at 33–42° at the take-off at Medium. That asks 7.6–8.3 m/s over the
   ground, and the faces give 6.2–8.0 m/s. This is the advisor's middle row ("p 0.5"): the faces now meet the speed only at
   the low-drag end. A peel of 50–55° would need the slower-peel arm (the 2026-11-10 advice), a bed round of its own.
6. **The crest water** [M] moves with the face: u/c rises from 0.36 to 0.43 at Medium under `kennedy`. It is reported, not a
   target, and it stays far from 0.85.

### The bot line [M], and why it does not decide anything

- **The rider:** the game's default rider on main (`RideSession` with no options), placed standing on the face 2 m ahead of
  the curl at 5 m/s along its heading. It holds ψ 50° or 60° off the local fall line by a proportional steer for 3 s, once
  standing tall and once holding Compress. The riders are ghosts: they feel the water and change nothing.
- **Pass** means at least 2 s on the face (≥ 0.3 of H) at ≥ 6 m/s over the ground.

| Lines passing (tall, ψ 50°) | today | `vb` | `kennedy` |
| --- | --- | --- | --- |
| Medium | 10 of 29 | 5 of 35 | 0 of 34 |
| Big | 3 of 42 | 0 of 44 | 0 of 39 |

- At ψ 60° no line passes on any rule except one Big today line held in Compress. Compress at 50° gives 9, 4 and 0 of 29–35
  at Medium.
- Most lines end with "lost board" or "balance" within 0.5–1 s, on every rule. Ridden lines that last hold their ψ (p50
  47–48° at 50°).
- So this probe measures main's rider failing on a steeper face, not the wave's held speed. The surfer track's rider is on
  other branches. Only the owner's ride can judge feel (rule 3).

### Rule 1

- **Bytes** [M]: `docs/research/thrown-lip/bytes-probe.ts`, bundled at base `ef78cb8f` and on this branch, 40 s each, every
  second's hash ([runs/bytes/](runs/bytes/)). All six pairs are identical:

  | Sea | Hash of every second's hash |
  | --- | --- |
  | Canyon C (the default) | `95ca223f8a7388cb` |
  | Canyon B (`?canyonWaves=true`) | `2dac7870ffbdea60` |
  | Canyon C with `?barBreak=vb` (ignored there) | `95ca223f8a7388cb` |
  | The pool, ref (`?poolSize=ref&tubeForm=early`) | `d924eb07c66a1e86` |
  | The default pool (training, Medium) | `05b08eae0bf4139d` |
  | The pool's Thrown lip (Big) | `293bc508b7107f75` |

- **`tsc`** [M]: clean for the app (`tsconfig.json`) and the server (`server/tsconfig.json`).
- **The suite** [M] ([runs/suite.txt](runs/suite.txt)): `npx vitest run --maxWorkers=2`, in five parts, on `8435efd7` with
  the probe commit (no `src` change since). Every part passes:

  | Part | Files | Tests |
  | --- | --- | --- |
  | `src/wave` | 110 passed, 37 skipped | 1313 passed, 43 skipped |
  | `src/physics` | 58 passed | 638 passed, 21 expected fail |
  | `src/scene` | 96 passed | 805 passed |
  | `src/game`, `ui`, `net`, `audio`, `dev`, `devTools` | 97 passed | 969 passed, 2 expected fail |
  | `server`, `scripts` | 8 passed | 62 passed |

  The skips and expected fails are the tests' own markers; this branch adds none. I did not run base's suite to compare the
  skip counts.
- **CPU/GPU parity** [M] ([runs/parity-*.txt](runs/)): [parity-probe.ts](parity-probe.ts) on Canyon B Medium's own grid
  (400 × 451 cells), at 22 s, with breaking:

  | Rule | Fields | (1) one substep in doubles, worst gap / largest value (tolerance 1e-12) | (2) emulated 32-bit device, 60 frames, largest \|h − CPU\| (tolerance 1e-4 m) |
  | --- | --- | --- | --- |
  | today | onset | 1.1e-13 ✓ | 1.16e-5 m ✓ |
  | `vb` | onset and end | 6.2e-14 ✓ | 1.12e-5 m ✓ |
  | `kennedy` | none (0.65 everywhere) | 1.1e-13 ✓ | 1.11e-5 m ✓ |

  This is the suite's own WGSL emulation, not a real GPU.

### For his eye

- **The tool**: the dev recorder (`src/dev/rideRecorder.ts`). Its stock watch mode cannot film Canyon B Medium:
  - it has no Canyon size choice;
  - it waits for lip parcels, which the spilling Canyon does not throw.

  So I used a local patch, not committed, saved beside the films as `recorder-local.patch`. It adds the Canyon's size and a
  fixed camera (`&fixed=x,y,z,ax,ay,az&from=S`).
- **The setup**: the dev server on 5196, the page's CPU tier (24 components, so its sea is not the probe's), seed 1, Medium.
  The camera is raised 25 m at (−30, −30), looking at the arm (−95, 0, −95). Each film is 15 s, from 40 s into the session,
  with a still every 3 s.
- **Where the files are**: the main checkout's gitignored `recordings/bar-break/`.
  - `today/`, `vb/` and `kennedy/` each hold `waves.mp4` (14–15 MB) and `still-0.jpg` … `still-15.jpg`.
  - `contact-sheet.jpg` puts the three side by side at 40, 43 and 46 s.
- **The white water on the inner bars** [M, by eye on the stills]:
  - **today**: one continuous band of white runs along the inner bar at 43 and 46 s.
  - **`vb`**: the same bore breaks into separate patches with clear gaps (two patches at 43 s, three at 46 s). This matches
    the probe's shorter line (32 m against 65 m per wave).
  - **`kennedy`**: the break starts later (at 40 s the near section is barely white). At 43 s there is a gap. By 46 s it is
    one continuous band again, a little thinner than today's.

### Not done, or not verified

- The bot line cannot judge the wave, because main's rider falls (above).
- The GPU parity is the suite's WGSL emulation (the shader's text run in JavaScript, with 32-bit fields on the emulated
  device), not a real GPU. No WebGPU run was possible headless.
- The face measures are the solver's surface. The roller lens (0.5–3 cm) and the drawn curl are left out.
- The sources' numbers (FUNWAVE's pair, Carini, Shormann) are taken as the advisor cited them. I did not reopen them.
- No change to the surfer, to drawing, or to any other spot.

## The coordinator's check (W1)

*Claude Opus 5.5, the coordinator, wave track. Written from about 21:11 UTC, 2026-12-08, on the branch head `e5c6d2e3`. The
builder's text above is kept as it was.*

Tags: [M] measured or run by me, [I] my inference.

### Verdict

- **`kennedy` passes every wave bar the brief set, at Medium and at Big.** Those bars are the face at onset, the face held,
  stability, the white line, the take-off breaks and the floor. These are the builder's runs; my checks below agree with them.
  The held-speed bot line decides nothing for either rule, because main's rider falls.
- **`vb` keeps its face the steadiest after the break starts (20.1° at 0.5 s, 19.5° at 2 s), but it fails the white line
  at Medium** (32 m per wave, 49 % of today; per frame 23 m against 59 m). On the stills its white water breaks into
  patches. That is the failure he named as his top bar on 2026-10-23: "the white break interrupts and the wave never
  fully breaks, making a long ride impossible" (the note on `barJoin` in `Bathymetry.ts`).
- **The measurement reverses the advisor's lead.** The consult recommended `vb` and warned that `kennedy` might bring back
  the 10-23 stalls and patches. The round found the opposite: `kennedy` keeps the arm's white line (64 m against 65 m per
  wave), and `vb` loses half of it.
  - The consult's face predictions held for both rules: `vb` 20–22°, measured 20.8°; `kennedy` 23–28°, measured 25.2°.
  - Its hold prediction for `kennedy` was low. It predicted a return to the 13–17° bore about 0.5–1 s after onset; the round
    measured 22.1° at 0.5 s and still 17.7° at 2 s.
- **For his ride, `kennedy` first.** `vb` stays beside it on the same switch.
- **Not merged.** The merge is his word.

### What I checked

- **The branch** [M]: `claude/bar-break` at `e5c6d2e3` on the remote (`git ls-remote`). It is three commits on brief
  `10557cc5`, with merge base `ef78cb8f`, main. No local paths or private details appear in its diff.
- **The code**, read at the head [M]:
  - `canyonEnd` blends the end over the bed the same way `canyonOnset` blends the onset: the same beach share, the same
    z < 0 test and the same smoothstep from `onsetDeep` to `onsetShallow`. A test checks it share for share over the layout.
  - The CPU threshold (`BoussinesqSolver.ts`), the stage 1 indicator (`Breaking.ts`) and the shader (K7 in
    `boussinesqWgsl.ts`) read a cell's own end only when the end field exists. Without it they read the solver's `end`, as
    before.
  - Params' `pad5` (f32) became `endField` (u32). The struct keeps its size, and `writeParams` fills word 25, the slot it
    replaced.
  - `FIELD_COUNT` 55 → 56 adds one field to the device's buffer at every spot, with the switch on or off. On Canyon B
    Medium's 400 × 451 grid that is 0.7 MB. The device request checks the adapter's limits first, as before.
  - With `kennedy` the bars' onset equals the spot's 0.65, so Canyon B runs with no onset field at all: the Canyon before
    2026-10-23, with today's joins.
  - The config reads `barBreak` only on Canyon B. `main.ts` pins it to `undefined` online, and a test checks that line.
- **Rule 1, my own runs** [M]. I exported base `ef78cb8f` fresh, bundled `bytes-probe.ts` from it and from the head, and ran
  each sea for 40 s:

  | Sea | Base | Head |
  | --- | --- | --- |
  | Canyon B (`?canyonWaves=true`) | `2dac7870ffbdea60` | `2dac7870ffbdea60` |
  | Canyon C, the default | `95ca223f8a7388cb` | `95ca223f8a7388cb` |
  | Canyon C with `?barBreak=vb` (ignored there) | | `95ca223f8a7388cb`, Canyon C's |
  | Canyon B with `&barBreak=vb` (the switch on) | | `fbbfd48656032a5e`, different from the spin-up (22 s) on |
  | Canyon B with `&barBreak=kennedy` (the switch on) | | `9ed2ac0f6195b02f`, different from the spin-up (22 s) on |

  - `tsc` is clean for the app and the server on the head.
  - The touched files' tests pass on the head: 7 files, 325 tests, none failing (`Bathymetry`, `SurfZoneSimulation`,
    `GpuBoussinesq` and its periodic file, `PhysicalMode`, `BoussinesqSolver`, `Breaking`; 2 workers, 79 minutes).
  - The builder saw all five parts of the suite pass. I did not re-run the parts that this change does not touch.
- **The numbers** [M: arithmetic on the builder's p50s in `runs/bars.txt`, which match the tables above]:
  - **The onset faces sit on the consult's slope limits,** tan θ ≈ k / 1.2. Today's local 18.4° is atan(0.40 / 1.2) = 18.4°.
    `vb`'s 20.8° is near atan(0.45 / 1.2) = 20.6°. `kennedy`'s 25.2° is under atan(0.65 / 1.2) = 28.4°, inside the consult's
    23–28°.
  - **The held speed** from c, u and the hold's chord2 is 6.7 m/s today, 8.0 for `vb` and 7.6 for `kennedy` at k 0.17, as
    in the tables.
  - **The peel's ask** is the p50 of each crest's c / sin α (`face-report.ts`, the peel line), not c / sin α of the p50s.
    So `vb`'s 7.8 m/s would read 7.2 m/s from the p50s. The note for Vicente (about 27–30 km/h) holds either way.
- **Beside the curl** [I]. On the onset faces' chord2 (today 17.6°, `vb` 20.0°, `kennedy` 23.8°), the same formula gives
  6.0–7.4, 6.5–8.1 and 7.2–8.9 m/s for k 0.22–0.17. The peel asks 8.3, 7.8 and 7.6 m/s.
  - So only `kennedy`'s face beside the curl meets the peel's ask, for k up to about 0.21.
  - 0.5–2 s behind the curl, every rule meets it only at the low-drag end.
  - This uses the hold's u and the 3.9f range of k. The rider's own ride decides.
- **The stills** [M, by eye]: the contact sheet (40, 43 and 46 s) and the 46 s stills.
  - At 46 s today shows one continuous band of white on the inner bar, `vb` three patches with gaps, and `kennedy` one
    band again, a little thinner. This matches the builder's reading.
  - At 43 s both rules show a gap in the middle that today does not, where the steeper face has not broken yet [I]. Under
    `kennedy` the gap has closed by 46 s; under `vb` it has not. The per-wave white line above is the measure.

### Still open

- **His ride decides the feel** (rule 3).
  - The surfer track's rider was tuned on today's 17–18° faces, and main's rider fell more on the steeper ones.
  - So the steeper face may ask for movement work, and that work waits for the wave (his 12-06 word).
- **Where the break starts** moves under `kennedy`. It breaks later, so it may break nearer the shore. Neither the start spot
  nor the take-off's distance from the shore was measured.
- **The peel** at Medium is 33–42°. If the wave still runs away from him, the next step is the slower-peel arm. That is a
  bed round of its own, and his call.
- **The bot line** needs the surfer track's rider, not main's.
- **The GPU parity** was emulated. A real WebGPU run happens when he plays on the GPU tier.
- **Living docs:** How the Surfer Moves does not change, because the change is a switch and there is no surfer change. The
  cross-machine pickup on `claude/ride-everything` gets the W1 entry.

*Corrected at about 22:31 UTC, 2026-12-08: `vb`'s hold was first called "the flattest", which reads as the least steep
face. It meant the steadiest: `vb`'s held face changes least between 0.5 and 2 s, at both sizes. The 43 s row of the
contact sheet is added to the stills.*
