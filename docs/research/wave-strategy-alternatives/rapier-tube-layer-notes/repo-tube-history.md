# Repo history: tubes, lips, particles and Basilisk (for the "Rapier particle tube layer" question)

Scope: this repository only, no web. Read on 2026-11-30 from this worktree at `1a29a6c7` (= `origin/main`, 2026-11-18),
plus `origin/claude/ride-everything` (newest `62ebc8d5`, 2026-11-30) for the standing rules and the wave track's status.
`origin/claude/c2-step5j` (`f141b9bf`) is already in this checkout. Paths are repo-root paths. "[M]" = measured in the
repo; "est." = a number the repo itself marks as an estimate or provisional. Nothing was run; only files and git were read.

## 1. What is the "Basilisk route" in this repo?

### Takeaway
Basilisk is an offline 2D two-phase Navier–Stokes solver. The repo runs it on the game's own bed transects to get the
breaking wave's cross-section (face, lip, tube; for route C2 the whole breaking wave). The game never runs Basilisk. It
plays back stored 128-point profiles (C2 also stores water speed, column flux and air share), swept along the live
sea's crest. One case costs hours of one CPU core: level 12 about 3–5 h on the M1, level 13 about 2–4 h on the M4 Pro,
level 14 about 13–22 h on the M4 Pro.

### Cited Findings
**Why, and since when**
- Decided 2026-09-28: "one surface swept along the crest from simulated 2D overturn profiles, drawn and collided. It
  replaces the lip strips and the carved void ... Profiles come from our own Basilisk 2D runs on the game's bed
  transects; published data only checks them." — [docs/research/water-physics/README.md:17](/docs/research/water-physics/README.md)
- "Basilisk is a free water-and-air fluid solver ... On the M4 Pro it runs on the CPU only." It was chosen because
  "Only this route covers the lip after impact and the Reef's ledge" (2026-09-30). —
  [docs/research/water-physics/swept-barrel-build.md:15-17](/docs/research/water-physics/swept-barrel-build.md)
- `slope.c` derives from Mostert's `shallow.c`, so it is GPL-3.0; "Nothing here ships with the game." Decided 2026-09-29.
  — [tools/basilisk/README.md:3-7](/tools/basilisk/README.md); [docs/research/water-physics/basilisk-profiles.md, "Your decisions" item 6](/docs/research/water-physics/basilisk-profiles.md)

**The physics in one case**
- 2D, a 64 h0 domain on a quadtree, closed walls; a two-crest first-order cnoidal train, the second crest studied (it
  breaks into the first one's trough); the bed is a zero-velocity water fraction; "two-phase centred Navier-Stokes,
  momentum-conserving VOF, surface tension, reduced gravity; Bond number 1000 and Reynolds number 40000 on h0"; "nothing
  forces" the break. — [docs/research/wave-strategy-alternatives/t5-run.md:9-22](/docs/research/wave-strategy-alternatives/t5-run.md)
- A level-10 scout finds when the face goes vertical; phase 1 runs at level 10; phase 2 at level 13 inside a window
  around the break. — [tools/basilisk/README.md, "The Canyon's tube runs"](/tools/basilisk/README.md)

**Grid rule and resolution**
- Decided 2026-09-29: "each run's grid puts at least 6 cells across the lip". —
  [docs/research/water-physics/README.md:68](/docs/research/water-physics/README.md)
- Validation (round 6, 2026-09-29): 1:15 slope at level 11 (about 6 cells across the lip) matches Pick & Feddersen
  within tolerance; level 10 (about 3 cells) fails tilt and lip; 1:30 at level 11 (about 2 cells) gives half the tube. —
  [docs/research/water-physics/basilisk-profiles.md:7-15](/docs/research/water-physics/basilisk-profiles.md)
- Cells at h0 = 7 m: level 11 16 cm, level 12 8 cm, level 13 4 cm. —
  [basilisk-profiles.md:44-48](/docs/research/water-physics/basilisk-profiles.md). On the pool's 288 m domain level 13 is
  3.5 cm; level 14 is 1.76 cm. — [tools/basilisk/README.md, pool and "thin-lip run" sections](/tools/basilisk/README.md)

**Cases run, and their cost (the fine phase's wall time) [M]**
- Padang solitary cases, level 12, one M1 Air core each, three at once (2026-09-29/30): 265, 282, 298 min. —
  [docs/research/barrel-library.md:45-48](/docs/research/barrel-library.md)
- Canyon version-A reef (1:23, h0 6 m), level 13, M4 Pro (2026-10-21/22): 2h39–3h50 per case; lip 0.06–0.59 m,
  1.6–12.7 cells across. — [docs/research/canyon-tube-runs/report.md:3-10](/docs/research/canyon-tube-runs/report.md)
- Pool straight Barrel pair, level 13, M4 Pro (2026-11-02): 2h01 and 2h21; lips 4.8 and 8.1 cells. —
  [docs/research/pool-tube-runs/report.md](/docs/research/pool-tube-runs/report.md)
- Pool knee cases, level 14, M4 Pro: 20h42 and 22h31. — [docs/research/pool-tube-runs-2/report-l14.md](/docs/research/pool-tube-runs-2/report-l14.md)
- Bo 4000 "thin-lip" case, level 14, M4 Pro (2026-11-13): 13h07. — [docs/research/pool-tube-runs-bo4k/report.md](/docs/research/pool-tube-runs-bo4k/report.md)
- T5 (the pool case started twice as far out), level 13, on the M1 (2026-11-13): 6h09. —
  [docs/research/pool-tube-runs-t5/report.md](/docs/research/pool-tube-runs-t5/report.md)
- C2 pool library: nine level-12 runs on the M1, "about 3 to 3.5 hours each", three at once, about 210 MB of memory
  each, "about 5 GB of runs and about 11 MB of C2 files" (2026-11-13); then ruling 31's ten more and five A0 runs
  (2026-11-13/14). — [docs/research/wave-strategy-alternatives/c2-step1.md:174-191](/docs/research/wave-strategy-alternatives/c2-step1.md);
  [docs/research/pool-c2-library-r31/README.md](/docs/research/pool-c2-library-r31/README.md); commit `13aa410a`
  ("about 1h50 a case")
- Estimate for a full library: 60–120 runs; at level 13 "2–22 days" on the M4 Pro (est.). —
  [basilisk-profiles.md:40-48](/docs/research/water-physics/basilisk-profiles.md)

**What the game takes from the runs**
- 128 points per frame, in h0, with landmarks at fixed indices: back 0, crest 32, lip 64, throat 88, toe 112, front
  127; τ in √(h0/g). — [docs/research/water-physics/notes/round7-wave-methods/SPEC.md:5-8](/docs/research/water-physics/notes/round7-wave-methods/SPEC.md)
- The swept-barrel format "stores the surface and the tip's speed only: no flow, no bore, no air"; `ProfileLibrary`
  blends the two bracketing cases and scales by Froude from the foot crest. —
  [docs/research/wave-strategy-alternatives/c2-plan.md:10-15](/docs/research/wave-strategy-alternatives/c2-plan.md)
- C2's BRL3 adds per-point water velocity (f16, two depths), a path table, QOUT (column volume, flux, top and "the air
  share under the top") and the bore. — [src/wave/library/caseFormat.ts:1-25](/src/wave/library/caseFormat.ts)
- In the game today: 14 BRL2 files (2.3 MB) in `public/barrels`; 24 BRL3 files (30 MB) in `public/library`. —
  directory listing at `1a29a6c7`
- Where it is used: `SWEPT_BARREL = ['padang', 'pool']` — [src/wave/SurfZoneSimulation.ts:911](/src/wave/SurfZoneSimulation.ts);
  the Canyon only with `?canyonTube=on` — [src/game/PhysicalMode.ts:620-630](/src/game/PhysicalMode.ts); the C2 library
  only with `?wave=library`, on the 2 m pool — [c2-step3.md:4-5](/docs/research/wave-strategy-alternatives/c2-step3.md)

**The Bond-number limit on the lip**
- At Bo 1000 the runs' capillary length is 15.8 cm at h0 = 5 m, against 2.7 mm in sea water ("about 58 times
  smaller"). Bo 4000 at level 14 makes the lip 20–45 % thinner after 0.3 s and the void 1.5–2.8× bigger, but "It does
  not make a film". — [docs/research/ruling-34-lip-and-flow.md:5-40](/docs/research/ruling-34-lip-and-flow.md) (2026-11-13)

### Inferences
- The Basilisk route is not real time and never was. It is an offline source of 2D shapes. Hours per case is why the
  library stays small, and why bowls and crossing crests (one 2D wave per case) are its known weak points.
- The stored cases already hold what a particle layer would have to be checked against: the lip's path and thickness,
  the void's size and timing, and (in BRL3) the water's speed and air share.

### Gaps
- Only one case was run at Bo 4000; a whole Bo 4000 library was never costed by a run.
- The OpenMP mode (`OMP=1`) on the M4 is "untested", so multi-core times are unknown. — [tools/basilisk/README.md:20-23](/tools/basilisk/README.md)

## 2. Which wave route did the owner choose (2026-11-12), and where does it stand now?

### Takeaway
On 2026-11-12 the advisor ranked eight routes. 3D particles (D3) were ranked "Not an option". The owner chose C2: "the
whole breaking wave from the Basilisk library". C2 steps 1 to 5j were built from 2026-11-13 to 11-15, on the 2 m pool
only, behind `?wave=library`. Steps 6–10 (the train and the peel, the pool's budget, the Canyon's library and wiring,
online) were never started. Since 2026-11-16 the wave track is parked: it waits for the owner to ride and answer two
foam questions. It is still parked in the handoff as edited on 2026-11-29.

### Cited Findings
**The ranking (2026-11-12)** — [docs/research/wave-strategy-alternatives/README.md:11-26](/docs/research/wave-strategy-alternatives/README.md)
- A, live sea + placed tube (today): "Late-seen crests pop". B, a wider library zone: "10-15 days + new Basilisk runs".
  C1, whole 3D wave offline: "not viable" (2.4 billion cells per frame at 5 cm). C2, whole surf-zone wave from the
  library: 20–30 days; risk "Loses backwash, currents, wave-on-wave unless a coarse sea is kept". D1, 0.5 m cells:
  about 8× the zone's cost, "cannot overturn". D2, layered solver: 5–15×, "no tube anyway". D3, 3D particles: "Not at
  60 fps", "far over budget", "Our own test: stubby late lip". D4, one displaced surface with a thrown lip: "Shape came
  from a fitted gravity". E, hand-shaped: "Not real".
- D3 in full: "Our own 2D-slice test cost 2-4 ms per section (M4, provisional) and gave a stubby, late lip at 0.25 m
  cells ... A whole 3D crest is far beyond 60 fps. Not an option." — [README.md:97-98](/docs/research/wave-strategy-alternatives/README.md)
- The recommendation: "B grown toward C2 first, D1 as a helper ..., D4 as the one long shot that removes the seam; C1,
  D2, D3 are not real options." — [README.md:23-26](/docs/research/wave-strategy-alternatives/README.md)
- The binding constraint the owner set: "The Wave Pool is a test for larger beaches. Whatever we choose must stay
  playable on a large beach, with uneven crests, sections, close-outs and crossing peaks." —
  [README.md:8-9](/docs/research/wave-strategy-alternatives/README.md)
- The advisor's survey: "I know of no shipped real-time surf wave that is a live solver. All are swept or authored." —
  [README.md:114](/docs/research/wave-strategy-alternatives/README.md)

**The owner's choice (2026-11-12 evening)** — [README.md:34-38](/docs/research/wave-strategy-alternatives/README.md)
- After "the wave still doesnt look surfable": route C2, "the whole breaking wave from the Basilisk library".
- The zone may lose its live water "as long as it respects the beach and wave direction".
- A train of waves: "the video is from real life they only do one wave at a time, we dont have that problem".
- No hand-shaped wave: "I would like the shape if it was possible with physics".

**C2's design** — [c2-plan.md:22-95](/docs/research/wave-strategy-alternatives/c2-plan.md) (2026-11-12)
- The live sea stays offshore of a handover about 5 s before the throw and keeps running hidden under the zone for the
  mean level, currents and backwash. A "hybrid surface": where the case is single-valued its height is written into the
  sea's own render nodes; "Only the overturned part (the lip and the tube ...) is the loft".
- Ten steps, "each behind `?wave=library`, off by default, rooms pinned"; step 8 is "The Canyon library. 32–64 runs";
  step 9 is the Canyon wiring with "≤ 15 ms on the M1". — [c2-plan.md:97-144](/docs/research/wave-strategy-alternatives/c2-plan.md)
- Budget then: "Canyon at 400 m is 15.6–18 ms a step, already at the 16.7 ms limit" (M1). — [c2-plan.md:17-20](/docs/research/wave-strategy-alternatives/c2-plan.md)
- Risk 1, "The 17 % gap": ruling 26 found the live sea's wave "about 17 % lower than the case's wave" 2–4 s before the
  throw: "This is the live sea's known limit near breaking. It cannot steepen and grow like real water in the last
  seconds (its face holds about 15 to 20°)." — [ruling-26-handover.md:7-17](/docs/research/wave-strategy-alternatives/ruling-26-handover.md)
  (2026-11-12). The owner's answer: a pool swell "about 15–20 % bigger". — [docs/research/owner-decisions-2026-11-13.md:5-15](/docs/research/owner-decisions-2026-11-13.md)

**What was built** (dates from each file's title)
- Step 1/1b (2026-11-13): the runs and the BRL3 format. Step 3 (2026-11-13): the handover and slices "drawn and felt";
  "the bars do not all pass"; "Where the library's wave is single-valued ... nothing shows ... What shows is the
  overturn's loft." — [c2-step3.md:6-17](/docs/research/wave-strategy-alternatives/c2-step3.md)
- Step 4 (2026-11-13): the water's speed from the runs. Steps 5a–5j (2026-11-13 to 11-15): the lip's white keyed on
  time, the hand-back, bore foam, spray, the veil, the foam's albedo. — `docs/research/wave-strategy-alternatives/c2-step4.md` … `c2-step5j.md`, line 1 of each
- Step 5e (2026-11-14): under `?wave=library` the board reads a 35.9° face before the lip goes vertical and 47.3°
  after; the shipped pool reads 16.4°. "Canyon B cannot reach it by this route": of 3 356 faces on the arm the steepest
  is 20.7°, none reaches 30°; "20° is where the breaking closure of our own equations fires by construction". —
  [c2-step5e.md:3-20](/docs/research/wave-strategy-alternatives/c2-step5e.md)
- Step 5j (2026-11-15): `?foamAlbedo=bubbles` "lands further from the owner's photograph than the cap does"; "Ride
  step 5i's `on` first". — [c2-step5j.md:1-25](/docs/research/wave-strategy-alternatives/c2-step5j.md)
- No branch exists after `claude/c2-step5j` (`git branch -a`).

**Parked**
- "Wave track — parked on the owner's ride, deliberately ... Four rounds shipped without a ride, which is my process
  error. The track stops until the owner answers two questions: does `&foamAlbedo=on` read right against the blue water
  in the same frame, and does `&foamAlbedo=bubbles` make the aged lace behind the break look like a sandy stain." —
  handoff `docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md:100-110` on `origin/claude/ride-everything`
  (last edited `fe952fdf`, 2026-11-29)
- Later in the same file: "Wave track: still parked on the owner's two questions ... Five rounds shipped without a ride;
  do not ship a sixth." — same handoff, line 218
- On 2026-11-17 the owner said of his Kirra reference: "The wave itself is a tube, that part I dont care for now, what
  I care is the movement pieces of the wave". — same handoff, lines 176-180

### Inferences
- C2 aims at the same thing as the owner's new idea (one wave, no fitted "piece"), but takes the shape from Basilisk,
  not from a live particle simulation. After C2 step 3 the visible seam is no longer on the face; it is "the
  overturn's loft" — the very end section the owner now wants to build from particles.
- Since 2026-11-16 the project's effort went to the surfer track; the owner's 2026-11-17 words put tubes behind
  movement.

### Gaps
- No record was found of the owner riding `?wave=library` or judging C2's shape.
- Whether the two parked foam questions were answered after 2026-11-29 is not in the repo.

## 3. What particle tests has the repo already run, and what did they show?

### Takeaway
Three particle-type tests exist, all from 2026-10-01, all throwaway. None made a usable tube at real-time cost.
(1) Live 2D APIC slices: a stubby, late lip at 0.25 m cells, a 1.5× velocity fudge to plunge at all, 1.17 s of CPU per
simulated second in Node. (2) 55k parcels seeded from the game's own live sea at Padang: no tube, because the solver's
crest is too low at onset. (3) A displaced Lagrangian surface: face only about 65°, and its lip gravity was fitted
(0.65 g). A 2026-09-29 literature survey found a 3D particle patch affordable only for the jet and pour, as an add-on,
with the rider kept on an authoritative surface. No 3D particle tube was ever built or measured in this repo.

### Cited Findings
**Test 1 — round 7, option C: live 2D fluid slices (2026-10-01)** — [docs/research/water-physics/notes/round7-wave-methods/C-report.md:1-17](/docs/research/water-physics/notes/round7-wave-methods/C-report.md)
- Method: "A 2D APIC particle solver (MAC grid, cut-cell bed, MIC(0)-PCG pressure)", one cross-shore slice over a 1:19
  bed, a solitary wave H 3.6 m on 7 m; surface by marching squares every 1/48 s; one simulation swept along x with a
  time offset (a game "would run one sim per crest section").
- Fudges: "the initial velocity is boosted 1.5× (without it the wave lost height and did not plunge in the domain), and
  the sim is shifted 25 m seaward".
- Cost [M] (Node, one thread, 126 × 13.5 m): 0.25 m cells = 27k cells / 48k particles, 1.17 s CPU per simulated second
  (26 ms a step); 0.10 m = 170k / 303k, 33.5 s (285 ms a step). Contours 58 ms and 330 ms a snapshot.
- WebGPU on the M4 Pro (est., provisional): "about 2–4 ms a frame for one coarse section, 6–10 ms for 8–12 sections; the
  fine grid is not real time beyond about one section".
- Look: "The coarse grid plunges 0.8 s later and 8.6 m further in, with a too-tall crest (4.3 against 3.1 m), a stubby
  jet and a small, round cavity. The fine grid throws a thin, far-reaching jet and pinches a large tube (about 6 m²)."
  Wrong: "noisy coarse surface (low-passed), repeated spray streaks from sweeping one sim".
- Verdict: "Live fluid slices (C) are too costly for the look they give at real-time resolution." —
  [docs/research/water-physics/wave-methods.md:5,13](/docs/research/water-physics/wave-methods.md); consult log
  2026-10-01, outcome "your call" — [consult-log.md:122](/docs/research/water-physics/consult-log.md)

**Test 2 — parcels seeded from the live Boussinesq at Padang (2026-10-01)** — [docs/research/water-physics/ingame-tests.md:55-76](/docs/research/water-physics/ingame-tests.md)
- "55k surface parcels move with the surface velocity the Boussinesq profile implies ... Parcels launch ballistically
  where the solver's breaking strength passes 0.3."
- "The result: no tube." At onset the crest is about 2.8 m with a 28–36° face; "Within 1.5 s it is a 1.5 m bore." A lip
  thrown at 1.3c "clears the face by about 0.5 m and closes within 0.5 s"; at 1.55c "a 1 m by 0.5 m hook". "The 'parcel
  outruns the crest' trigger never fires: surface speed reaches at most 0.73c."
- Cost: "165–225 ms a frame in node for 55k parcels; WebGPU about 2–3 ms (provisional)".
- "Worth it only once something holds the crest up and steepens it for 1–2 s past the solver's onset"; ranking: "Park
  the displaced surface until the crest is held up past onset."

**Test 3 — round 7, option D: displaced (Lagrangian) surface (2026-10-01)** — [notes/round7-wave-methods/D-report.md:1-11](/docs/research/water-physics/notes/round7-wave-methods/D-report.md)
- Every vertex a surface parcel (241 × 491); lip launched ballistically; "the lip gravity of 0.65 g (fit to Basilisk)".
- 358 ms a frame in Node for 118k vertices, plus 135 ms for thickness; WebGPU guess 1–2 ms.
- Face "about 65° instead of vertical", smaller cavity, "A staircase across columns on the oblique crest", no splash-up.
- 2026-11-12: "A fitted gravity is a hidden rule; it must go before this is a route." — [wave-strategy README.md:99-102](/docs/research/wave-strategy-alternatives/README.md)

**The 2026-09-29 survey of 3D particle patches (round 1)** — [docs/research/water-physics/notes/round1-breaking-foam-tubes/overturning-techniques.md:199-239, 325-370](/docs/research/water-physics/notes/round1-breaking-foam-tubes/overturning-techniques.md)
- Covered FLIP/APIC, SPH, PBF, MLS-MPM and vertical 2D slices. "No published real-time work shows a surfable plunging
  tube from a local 3D patch. A jet-only particle patch is affordable in a browser. A patch that also carries the face,
  so that it forms the tube cavity at 0.1–0.2 m resolution, is at or beyond budget. Coupling such a patch to a
  dispersive depth-averaged solver while it breaks is unsolved in the literature I found."
- Sizes (inferred there): a jet-only patch on a 30 m crest is about 10⁴ particles at 0.1 m spacing; a patch with the
  face (30 × 10 × 2 m) is about 6×10⁵.
- The rider: "A GPU particle surface is only available to the CPU via asynchronous buffer mapping in WebGPU, at least
  one frame late, and does not exist on the CPU-fallback tier." Option (a), a cosmetic patch, "breaks 'collide with what
  is drawn'"; option (b) "requires a GPU-side rider contact query and gives up CPU-tier parity".
- Where it fits: "Augment, don't replace: seed the jet from the swept profile or parcel launch state, run it for the
  pour and impact (splash-up, aeration), and feed mass back to the Boussinesq on landing ... Keep the rider on the
  authoritative profile." Ranked fifth and optional: "(M4 tier only) ... a WebGPU MLS-MPM jet/pour patch as a cosmetic
  or mass-coupled augmentation".
- Determinism: WGSL has only i32/u32 atomics; SPH/PBF neighbour search "needs a stable sort to be repeatable"; float
  results "may differ across GPUs and browsers".
- Hardware: "the M4 Pro's quoted 273 GB/s is below the GTX 780 Ti's 336.5 GB/s", so 2014 GPU timings "should not be
  expected to shrink much on the M4 Pro".
- Published timings quoted there: PBF/grid hybrid 29.8 ms for 118k particles vs 9.18 ms for a 64³ grid (GTX 780 Ti,
  2014); a tall-cell 3D beach scene 33.09 ms a frame (GTX 480, 2011).

**Earlier decisions on representation**
- 2026-09-25: keep the height field for the bulk water and a "bounded 3D parcel" lip; a full 3D free surface (SPH or
  volume/level-set) is "a different fidelity and development scope". —
  [docs/research/breaking-wave-representations.md:3-9](/docs/research/breaking-wave-representations.md)
- ADR 0003 (2026-09-25): "This is a connected-particle lip model, not a general 3D Navier–Stokes, SPH, or volume-of-fluid
  solver." — [docs/adr/0003-plunging-sheet-collision.md](/docs/adr/0003-plunging-sheet-collision.md)
- Foam: SPH foam clustering "does not scale to a surf zone" (2026-09-29). —
  [notes/round1-breaking-foam-tubes/whitewater-foam.md:310](/docs/research/water-physics/notes/round1-breaking-foam-tubes/whitewater-foam.md)

### Inferences
- The owner's new idea (a particle layer added to the end section, with weight that pushes the rider) is close to the
  2026-09-29 "augment, don't replace" option. That option was never built. It kept the rider on an authoritative
  surface, which is the opposite of the owner's wish that the particles be the tube he rides in.
- The "2–4 ms per section" in the 2026-11-12 ranking is the round-7 author's WebGPU guess, not a measurement. The
  measured numbers are Node CPU numbers.
- Test 2 shows the main risk for any particle layer seeded from the live sea: at onset the sea's crest is already too
  low and flat, so particles leave too slowly to make a cavity. The same limit reappears in ruling 26 (the sea 17 % low,
  faces 15–20°) and in C2 step 5e (Canyon B's arm never over 20.7°).

### Gaps
- No 3D particle prototype, no WebGPU particle timing on the owner's M4, and no particle patch coupled to the
  Boussinesq exist in the repo.
- No test measured a particle layer's effect on the rider's balance beyond today's lip-parcel strikes (section 4).

## 4. Every earlier tube, lip and barrel attempt, and its verdict; what `PlungingLip.ts` does today

### Takeaway
The tube went through five forms: a decorative lip; a ballistic parcel lip with a carved void (still the lip at most
spots); an authored "bounded-C" swept curl (October 3–21, never accepted); raw Basilisk frames swept along the crest
(Padang and pool, since 2026-10-22); and C2's library wave (pool, opt-in). Every form hit the same three walls: the seam
where the piece meets the live sea, the rider falling where the piece and the sea disagree, and frame rate next to the
tube. At the Canyon no lip is thrown at all since 2026-10-05.

### Cited Findings
**What `src/wave/PlungingLip.ts` does today**
- "Mass-conserving plunging lip": a throw takes water from the crest cell and its across-shore neighbours (at most
  `SOURCE_SHARE` 0.2 of each) with its momentum, "and launches it as ballistic parcels. A parcel that falls back through
  the surface returns its volume and horizontal momentum to the cell it lands in"; vertical momentum is lost. One throw is
  a strip of `STRIP_PARCELS` = 8. — [src/wave/PlungingLip.ts:10, 100, 387-397](/src/wave/PlungingLip.ts)
- Up to 16 384 parcels (`capacity`). — [PlungingLip.ts:498](/src/wave/PlungingLip.ts)
- `step(dt)`: release waiting parcels, `vy -= GRAVITY * flight`, move, and land any parcel below the (carved) surface or
  older than `MAX_FLIGHT` = 3 s. — [PlungingLip.ts:108, 944-976](/src/wave/PlungingLip.ts)
- The tube is a void carved from the height field: "Under a flying jet, inside its overturn, the rider and the eye meet
  the void's floor (the lower half of the overturn curve) ... The solver's water is left as it is." — [PlungingLip.ts:978-997](/src/wave/PlungingLip.ts);
  its shape comes from Pick & Feddersen's fits. — [src/wave/Overturn.ts:3-10](/src/wave/Overturn.ts)
- Splash-up (`SPLASH_UP` share 0.3), trapped air (`TUBE_AIR` escape 0.5), a roller (`ROLLER_AREA` 0.9). —
  [PlungingLip.ts:26, 35, 55](/src/wave/PlungingLip.ts)
- **The parcels already have weight and strike the rider.** `RideSession.strike` calls `rider.strikeBy(lip, board)`. —
  [src/physics/RideSession.ts:641-647](/src/physics/RideSession.ts). The attached rider takes an equal and opposite impulse
  from each parcel's mass (`density × volume`, a share 0.05, capped at 8 m/s), and "Along the deck the push sways the body
  off its feet". — [src/physics/AttachedRider.ts:3272-3330](/src/physics/AttachedRider.ts); [src/physics/DetachedSurfer.ts:145-146,173](/src/physics/DetachedSurfer.ts)
- The game's spray particles are separate: "The water, its foam and air, the lip's parcels and the rider never read the
  particles." — [docs/research/particle-report.md:5](/docs/research/particle-report.md) (2026-09-30)

**The attempts, in order**
- 2026-09-25, ADR 0003: a bounded parcel lip sheet on the old field, "up to 97 parcels per layer in an eight-layer ring
  buffer", capsule contact, capped impulses; "about 120 FPS" locally. Accepted for the prototype. — [docs/adr/0003-plunging-sheet-collision.md](/docs/adr/0003-plunging-sheet-collision.md)
- 2026-09-26, the carved-void tube report (Wave Lab defaults, Hs 1.4 m): the Canyon's median tube 0.29 m long, largest
  opening 0.38 m; "The depth-averaged solver cannot overturn". — [docs/research/tube-report.md](/docs/research/tube-report.md)
- 2026-09-28: why the carved tube reads wrong: "No wall ... The tube is a pocket high on the face"; "No body in the
  lip"; "No shared clock ... neighbours at different stages make the teeth". Decision: the swept surface. —
  [docs/research/water-physics/tubes.md:1-15](/docs/research/water-physics/tubes.md)
- 2026-09-30, the first swept barrel at Padang (PR #92): "shaded by the wrong water", sits on foam "made about 2 s
  early", "at practice size it is too small to ride"; "It melts rather than closes". —
  [docs/research/water-physics/tube-review.md:1-25](/docs/research/water-physics/tube-review.md). Owner: "you're happy with
  starting and forming, not the rest". — [consult-log.md:132](/docs/research/water-physics/consult-log.md)
- 2026-10-01, five method prototypes (A hybrid 4.6–6.4 ms in Node; B blended library 8.7 ms; C APIC slices; D displaced
  surface 358 ms; E hand-shaped 7–9 ms "reads as computer graphics"). — [wave-methods.md:9-15](/docs/research/water-physics/wave-methods.md)
- 2026-10-03, three harsh critics on the finished barrel: "Every rubric item 1-3 of 10. Worst: the seam's dot grid (21 %
  of 16-px blocks), a chrome or flat-gold lip, no tube in any inside view". — [consult-log.md:83](/docs/research/water-physics/consult-log.md).
  Seam masks: a bed-only screen-ownership prepass "rejected"; "No production seam fix has been applied." —
  [docs/research/tube-stability-2026-10-03/README.md:23-27](/docs/research/tube-stability-2026-10-03/README.md)
- 2026-10-04/05, the authored "bounded-C" curl, stable-X, retirement seals, ordinary rider runs: "not an accepted tube
  implementation ... Tube quality, mouth visibility, body passage, ordinary landing, FPS and production adoption remain
  **unaccepted**"; the rider fell at the landing; "The tube goal remains unfinished." —
  [docs/research/tube-stability-2026-10-05/README.md:1-3](/docs/research/tube-stability-2026-10-05/README.md);
  [docs/research/tube-landing-frame-replay-2026-10-05/README.md:1-3](/docs/research/tube-landing-frame-replay-2026-10-05/README.md);
  [docs/research/tube-stability-2026-10-04/README.md](/docs/research/tube-stability-2026-10-04/README.md) ("Performance
  tuning is paused: ... Padang Big 90-second sample draws 60 FPS")
- 2026-10-05, the Canyon becomes a spilling prototype: "no lip and no tube at the Canyon". —
  [docs/research/canyon-spilling-2026-10-05/README.md:1-12](/docs/research/canyon-spilling-2026-10-05/README.md); code gate
  since commit `57e6e61e0`: "A spilling spot's waves spill at every size: no lip, no tube" —
  [src/wave/SurfZoneSimulation.ts:2691-2695](/src/wave/SurfZoneSimulation.ts)
- 2026-10-11 to 10-20, the Canyon's spilling lip: a drawn "look-only ribbon ... no collision, and the water, the roller
  lens and everything the rider feels are untouched". — [src/wave/SpillingCurl.ts:1-16](/src/wave/SpillingCurl.ts);
  [docs/research/canyon-lip-2026-10-11/README.md](/docs/research/canyon-lip-2026-10-11/README.md). A Basilisk level-15 run
  for it: "no" (about 1.3 cm cells, "5–22 days a case on the M1"). — [consult-log.md:76](/docs/research/water-physics/consult-log.md) (2026-10-20)
- 2026-10-22, the tube from Basilisk: the game "now draws and collides each case's own frames"; lip 0.12–0.22 H against
  bounded-C's 0.014–0.021 H; void 0.09–0.22 H². — [docs/research/tube-from-basilisk-2026-10-22/README.md:1-60](/docs/research/tube-from-basilisk-2026-10-22/README.md)
- 2026-11-01, the pool's straight Barrel: it "plunges (lip jets on 90–100 % of onsets) from the take-off to about u 90".
  — [docs/research/pool-barrel-straight-2026-11-01/README.md:20-30](/docs/research/pool-barrel-straight-2026-11-01/README.md)
- 2026-11-03, the pool's "hole": the case and the solver agree on the lower face, but the case's crest sits 1.9–2.5 m
  ahead of the solver's. "The solver's crest gives no roof: a jet leaves a crest of radius R only if u_rel² > gR; R
  3.3–3.6 m needs 5.7–6.2 m/s". — [consult-log.md:52](/docs/research/water-physics/consult-log.md)
- 2026-11-03 to 11-05, steps 4–7 (tube face, wall, contact, tracked wall), each behind a switch, measured with placed
  bodies only. — `docs/research/pool-tube-face-2026-11-03/`, `pool-tube-wall-2026-11-04/`, `pool-tube-contact-2026-11-05/`, `pool-tube-track-2026-11-05/` (READMEs)
- 2026-11-06, the Barrel at "about 10 fps" on the owner's M4 since the tube work: the loft is built twice a step with
  2.4–3.3× the slices; worker 8.3–8.7 → 10.7–11.5 ms, page 1.7–1.8 → 3.4–4.1 ms on the M1; tube mesh up to 23k vertices.
  — [docs/research/pool-barrel-perf-2026-11-06/README.md:1-34](/docs/research/pool-barrel-perf-2026-11-06/README.md). The
  real cause was the Barrel's sea stepping on the CPU (34 ms a step); on the GPU the M4 worker went to 7.5 ms, sea 1.00×
  real time. — [docs/research/barrel-gpu-2026-11-06/README.md:1-25](/docs/research/barrel-gpu-2026-11-06/README.md); commit `3753dfb5`
- 2026-11-06, ruling 4 after the owner's ride: every fall is "lost board" with the felt water jumping 0.5–23 m/s in the
  last 0.3 s. — [consult-log.md:44](/docs/research/water-physics/consult-log.md)
- 2026-11-11, the seam blend (`?tubeSeam=blend`): "the riders stand again" (failed pop-ups 18 → 8 of 22). —
  [docs/research/tube-seam-2026-11-11/README.md:1-12](/docs/research/tube-seam-2026-11-11/README.md). Then ruling 9
  (`?lipLook=fray`), ruling 10 (`?tubeLook=merge`), ruling 11 (`?afterTube=roller`, "it changes little"). —
  [consult-log.md:33-35](/docs/research/water-physics/consult-log.md)
- 2026-11-11, speed next to the tube: a standing rider runs 32 substeps a step against 4 lying, and "Each substep samples
  the water under every hull patch, the fins and the body"; rider step 0.44 ms lying, 4.7 ms standing, 9.7 ms p90 in the
  case's water (M1). — handoff `2026-11-11-barrel-look-and-speed-handoff.md:56-62` on `origin/claude/ride-everything`;
  [src/physics/BoardBody.ts:228](/src/physics/BoardBody.ts)
- 2026-11-12, rulings 13–25 on the 2 m pool (`?poolSize=ref`, `?tubeForm=early`, `frameJoin=arc`, `loftMesh=arc`,
  `wallFoot=dug`); four foam-streak builds "failed the eye check: invisible, clouds, tiger stripes, a honeycomb net". —
  [consult-log.md:13-31](/docs/research/water-physics/consult-log.md); [docs/research/pool-look-reference-2026-11-11/](/docs/research/pool-look-reference-2026-11-11/)
- 2026-11-13, the lip consult: "A falling lip before touchdown is clear water" — [consult-log.md:12](/docs/research/water-physics/consult-log.md);
  "Where a wave is white it is 60–99 % air"; "our lip reads thick because of how it is shaded"; "Water turns white at a
  time, not at a thickness." — [docs/research/ruling-36-lip-and-foam.md:8-33](/docs/research/ruling-36-lip-and-foam.md)
- 2026-11-13 to 11-15, C2 steps (section 2). 2026-11-16, the wave track parked.

### Inferences
- The lip the owner wants (water with weight that pushes the rider) already exists as `PlungingLip` parcels at plunging
  spots. What it lacks is a real cavity: the tube is a carved void or a lofted Basilisk shape, not the parcels themselves.
- Every "piece placed on the live sea" attempt failed first at the join, not at the piece's own shape.

### Gaps
- No single document scores all attempts on one scale; the verdicts above are per attempt.

## 5. The owner's own words on particles, tubes, Basilisk, the Canyon, seams and performance

### Takeaway
The owner wants physics-made shapes, one seamless wave, a tube he can ride without falling into a hole, and a thin,
light lip. He has twice reported the frame rate falling next to the tube. He has said "tube later" for the Canyon three
times (2026-10-23, 10-31, 11-03), and on 2026-11-17 he put tubes behind movement. No quote about particles as tube
material was found before this request.

### Cited Findings
- 2026-10-09 (Canyon): "The roller spilling wave has some shape now and pushes the board a lot. Looks realistic from the
  physics part, but goes too fast, breaking the wave, making the wave not surfable." —
  [docs/research/canyon-spilling-2026-10-05/README.md:668](/docs/research/canyon-spilling-2026-10-05/README.md)
- 2026-10-11 (Canyon): "I don't want the wave to become white then have the spilling; spilling should be like a tube
  animation but as a separator that the wave is breaking." — [docs/research/canyon-lip-2026-10-11/README.md:3](/docs/research/canyon-lip-2026-10-11/README.md)
- 2026-10-22: "Fix the tube drawing first: start Padang's tube fix now and draw tubes from our own simulations, not the
  thin hand-made shape. Then wire the Canyon's tubes in the same pass." — [tube-from-basilisk-2026-10-22/README.md:3](/docs/research/tube-from-basilisk-2026-10-22/README.md)
- 2026-10-22 (Padang video): "too much foam, the tunnel still wrong". — [consult-log.md:73](/docs/research/water-physics/consult-log.md)
- 2026-10-23 (Canyon), two records of one decision: "I really don't want the Canyon to have a tube; spilling waves are
  supposed to be the default for the Canyon. The tube in the video isn't surfable" — [src/game/PhysicalMode.ts:622-624](/src/game/PhysicalMode.ts);
  and "spilling waves are supposed to be the default for the Canyon. A tube on the reef section is OK. The tube in the
  video isn't surfable; it's the same as Padang's. Leave the reef section as it is and the tubing work for later" —
  [src/wave/SurfZoneSimulation.ts:906-909](/src/wave/SurfZoneSimulation.ts). (The two differ on "a tube on the reef section is OK".)
- 2026-10-31 (Canyon B): "the wave starts from the centre, is surfable into the reef area and forms a tube … the most
  consistent, requires only wave work"; "the bowl plunges over 15–25 m, with the tube off for now". —
  [docs/research/canyon-b-2026-11-01/README.md:3-8](/docs/research/canyon-b-2026-11-01/README.md)
- 2026-11-03 (Canyon): "I dont want a tube hole yet in canyon leave the wave shape itself as now … The work for the tube
  should be developed in the pool wave and then migrated to the other beaches." —
  [docs/research/canyon-c-2026-11-03/advisor-ruling.md:16-17](/docs/research/canyon-c-2026-11-03/advisor-ruling.md)
- 2026-11-03 (pool, the key quote for this question): "not playable, right now the wave itself has a shape. Its shape and
  peak can change based on the waves conditions. The tube itself is a generated piece that fits into it, which does not
  work the tunnels piece is not surfable. Its like a hole that the surfer falls into." And: "make the surfable tube in
  the pool wave. Skip padang for now". — [docs/superpowers/plans/2026-11-03-pool-surfable-tube.md:3-9](/docs/superpowers/plans/2026-11-03-pool-surfable-tube.md).
  The direction then proposed: "The rider always rides the wave's own water ... The tube grows out of the wave. The lip
  is the wave's own thrown water ... The M4 runs add detail only ... The lip is what wipes you out." — same plan, lines 21-30
- 2026-11-05 (Canyon C): "improved in some areas, but it is really not surfable as waves are too scattered. It is fine
  for future work"; "give me like an option like ?canyonwaves=true to allow me to use the previous waves". —
  [docs/research/canyon-c-2026-11-03/README.md:43-45](/docs/research/canyon-c-2026-11-03/README.md); [src/game/PhysicalMode.ts:1493-1496](/src/game/PhysicalMode.ts)
- 2026-11-06 (pool): "The body of the wave is not surfable: it falls from the board as soon as it moves onto it." —
  [docs/research/pool-tube-track-2026-11-05/advisor-ruling-4.md:5](/docs/research/pool-tube-track-2026-11-05/advisor-ruling-4.md)
- 2026-11-11 (pool): the falling water "should be light", ours is "thick from the start", it "should start thinner and
  with foam then becomes thicker with also foam". — [docs/research/lip-look-2026-11-11/README.md:4](/docs/research/lip-look-2026-11-11/README.md)
- 2026-11-11 (pool): "is there a way that the tube and the rest of the wave merge seamlessly?" — [consult-log.md:34](/docs/research/water-physics/consult-log.md)
- 2026-11-11 (pool): "I see in some of the pictures the wave is placed between the before tube part and the "old" after
  tube part. Which makes the wave look strange, out of place, with wrong sizes." — [docs/research/after-tube-2026-11-11/README.md:3-5](/docs/research/after-tube-2026-11-11/README.md)
- 2026-11-11 (performance, reported, not verbatim): "It is slow. On the M4 they went from Ultra to Medium, and next to the
  tube the frame rate still dropped a lot." — handoff `2026-11-11-barrel-look-and-speed-handoff.md:50` on `origin/claude/ride-everything`.
  Earlier, 2026-11-06: the Barrel ran at "about 10 fps" on the M4 Pro. — [pool-barrel-perf-2026-11-06/README.md:3-4](/docs/research/pool-barrel-perf-2026-11-06/README.md)
- 2026-11-12: "the wave and water are treated more as a floor rather than a sinkable fluid"; the surfer "falls when
  touching the wave tube part". — [docs/research/board-in-water/README.md:5-6](/docs/research/board-in-water/README.md)
- 2026-11-12: "the wave still doesnt look surfable"; C2; "as long as it respects the beach and wave direction"; "I would
  like the shape if it was possible with physics". — [wave-strategy README.md:34-37](/docs/research/wave-strategy-alternatives/README.md)
- 2026-11-12 (foam photo): "fine keeping our wave as long as its placed with foam". — [consult-log.md:17](/docs/research/water-physics/consult-log.md)
- 2026-11-13: "the body of the wave itself is quite thin in some waves a lot of it is foam. That foam gives the appearance
  that the wave is thicker than it is. The game engine should not generate a thick tube." —
  [docs/research/ruling-36-lip-and-foam.md:5-6](/docs/research/ruling-36-lip-and-foam.md)
- 2026-11-14 (spray): "a lot of it is foam". — [c2-step5g.md:352](/docs/research/wave-strategy-alternatives/c2-step5g.md)
- 2026-11-17 (Kirra reference): "The wave itself is a tube, that part I dont care for now, what I care is the movement
  pieces of the wave". — handoff `2026-11-16-surfer-and-wave-handoff.md:176-180` on `origin/claude/ride-everything`

### Inferences
- His 2026-11-03 complaint ("a generated piece that fits into it ... a hole that the surfer falls into") is the same
  complaint his new request answers ("we are not piecing a wave together but we are adding to the end section").
- His 2026-11-12/13 words (water as "a sinkable fluid", "should not generate a thick tube") fit a particle look, but the
  repo's measurements say the lip's water is already in the sourced range; the thick look came from shading.

### Gaps
- No owner quote about Basilisk itself (beyond choosing C2 and approving runs) or about particles as tube material was found.

## 6. Does the Canyon plunge, and what did the repo decide about tubes there?

### Takeaway
At the owner's test spot (`?canyonWaves=true`, version B), the take-off arm spills (ξb 0.21–0.29). The reef bowl at the
end does plunge (ξb 0.52–0.64) over about 20 m at Medium and 25–30 m at Big, but the tube there is off by the owner's
decision, and since 2026-10-05 the Canyon throws no lip parcels at all. The bowl draws a look-only spilling curl. No
Basilisk cases exist for B's bowl: the level-13 Canyon cases describe the old version A reef. The owner said tube work
belongs to the pool first.

### Cited Findings
- `?canyonWaves=true` (or `=b`) gives version B, "the waves C replaced". — [src/game/PhysicalMode.ts:1488-1505](/src/game/PhysicalMode.ts)
- Version B: "The bowl stands up ... ξb 0.52–0.64, against 0.21–0.29 on the arm"; "It plunges over 20 m at Medium and
  25–30 m at Big"; the up-coast peak is a "Spilling peak into a plunging reef bowl"; at Small "the bowl a small spilling
  section". — [docs/research/canyon-b-2026-11-01/README.md:16-34, 160-172](/docs/research/canyon-b-2026-11-01/README.md)
- The bowl draws `SpillingCurl` at 0.40 H "with the tube off". — [canyon-b README.md:174-185](/docs/research/canyon-b-2026-11-01/README.md)
- "**The M4's earlier Canyon reef cases no longer apply** to the default layout ... New cases would take the transect
  above." — [canyon-b README.md:326-328](/docs/research/canyon-b-2026-11-01/README.md)
- No lip jets at the Canyon at any size: `SPILLING_SPOTS = ['canyon']` and the gate in the throw. —
  [src/wave/SurfZoneSimulation.ts:831, 2691-2695](/src/wave/SurfZoneSimulation.ts) (since `57e6e61e0`, 2026-10-05)
- Big swell: "Hs 2.4 m at the 5 m edge, Tp 14 s". — [consult-log.md:81](/docs/research/water-physics/consult-log.md)
- 2026-10-01 advisor: the Canyon "spills, and its lip is under 2 cells even at level 13 ... A swept barrel would need
  level 14 on the M4 Pro: owed, not planned." — [docs/research/barrel-library.md:487](/docs/research/barrel-library.md)
- Version A's level-13 cases (2026-10-22): a38 "trustworthy"; a49 "a fold at the crest"; a29 "under-resolved (1.6
  cells), a lower bound, a curl"; small tubes "are a regime, not a mis-pick" (Battjes's 0.4 step). —
  [consult-log.md:71](/docs/research/water-physics/consult-log.md); [canyon-tube-runs/report.md:7-10](/docs/research/canyon-tube-runs/report.md)
- The Canyon's swept tube is only `?canyonTube=on`, off by default since 2026-10-23. — [src/game/PhysicalMode.ts:620-630](/src/game/PhysicalMode.ts)
- The live sea's face at Canyon B never reaches 30° (max 20.7°). — [c2-step5e.md:15-19](/docs/research/wave-strategy-alternatives/c2-step5e.md).
  Where the board sits on the owner's default (Canyon B, practice swell): 5.4–5.6°. — handoff `2026-11-16-surfer-and-wave-handoff.md:195-200` on `origin/claude/ride-everything`
- Cost: the Canyon's GPU-tier worker was 17.7–18.4 ms a step at 400 m (0.89–0.90× real time, Medium preset, M1);
  fixes took it to about 15.6 ms (est.); High "still falls short". — [docs/research/canyon-perf-2026-10-29/README.md:14-30](/docs/research/canyon-perf-2026-10-29/README.md)

### Inferences
- A tube layer at the Canyon would sit in B's bowl (the only plunging stretch), the part the owner set aside "for later"
  three times. His new request may be the moment he reopens it; the repo has no decision yet.
- The Canyon has the least frame time to spare of all spots (about 15.6–18 ms of 16.7 ms on the M1).

### Gaps
- No Basilisk case for B's bowl, so there is no sourced tube shape to check a particle tube against at the Canyon.
- The owner's default swell differs between records: the 2026-11-17 handoff says practice; the 2026-11-24 bench uses
  Canyon Big (`2026-11-24-cross-machine-pickup.md` on `origin/claude/ride-everything`); the request says Big.

## 7. Does the repo mention Rapier, Salva, SPH, PBF, MPM, FLIP, LiquidFun or another physics engine?

### Takeaway
No. Rapier, Salva and LiquidFun appear nowhere in `docs`, `src` or `package.json` on this checkout, `origin/main`,
`origin/claude/ride-everything` or `origin/codex/canyon-turn-balance`. SPH, PBF, MPM and FLIP appear only in the
2026-09-29 literature notes and the round-7 APIC prototype. The game's only runtime dependencies are `three` and `ws`;
all physics is the project's own TypeScript.

### Cited Findings
- `git grep -niE 'rapier|salva|liquidfun'` on those four refs: only the false match "salvageable" in
  `docs/research/new-rider/3.2/README.md:2225`.
- Runtime dependencies: `"three": "^0.186.1"`, `"ws": "^8.22.0"`. — [package.json](/package.json)
- SPH/PBF/MPM/FLIP/APIC hits: `overturning-techniques.md` (25), `whitewater-foam.md` (5), `lip-tube-rendering.md` (3),
  `wave-methods.md`, `C-report.md`, `foam-lifecycle.md`, `breaking-wave-representations.md`, ADR 0003 (one each). —
  `grep -rnwE 'SPH|PBF|MPM|FLIP|APIC' docs src`
- Box2D is cited only as the model for cross-machine determinism: "Run this in plain float64 TypeScript without
  `Math.sin` and similar functions, and never read back from the GPU. Every machine then gets the same answer". —
  [swept-barrel-build.md:27](/docs/research/water-physics/swept-barrel-build.md); [notes/round2-barrel-profiles-padang/swept-surface-build.md:328-370](/docs/research/water-physics/notes/round2-barrel-profiles-padang/swept-surface-build.md)
- The renderer is three's `WebGLRenderer`; WebGPU is used only for the sea's compute. — [src/main.ts:259](/src/main.ts);
  [src/wave/gpu/GpuBoussinesq.ts:376](/src/wave/gpu/GpuBoussinesq.ts). "0.5 m WebGPU cells were measured too slow (a quarter
  of real time) and not adopted"; the GPU field "is read back each frame ... because the renderer is WebGL on the page". —
  [docs/adr/0004-dispersive-surf-zone-solver.md:3](/docs/adr/0004-dispersive-surf-zone-solver.md) (2026-09-26)

### Inferences
- A Rapier dependency would be the project's first third-party physics engine and its first WASM simulation code.

### Gaps
- Rapier and Salva were never evaluated here, so the repo has no cost, determinism or coupling data on them.

## 8. What must a new particle tube layer not repeat, and which rules bind it?

### Takeaway
The repo has already rejected live particle slices for the curl, particles seeded from the live sea's crest, fitted
rules that hide physics, hand-shaped waves, and extra particles next to the tube. A new layer must keep one water (drawn
= felt, identical online), stay deterministic, add no hidden motors, respect the owner's Canyon and process decisions,
and pay for itself where the frame budget is already spent.

### Cited Findings

#### Do not retry
1. **Live 2D particle (APIC) slices for the curl at real-time resolution** — stubby, late lip at 0.25 m, a 1.5× velocity
   fudge and a 25 m shift; 1.17 s CPU per simulated second. "Too costly for the look". 2026-10-01. —
   [C-report.md](/docs/research/water-physics/notes/round7-wave-methods/C-report.md); [wave-methods.md:5](/docs/research/water-physics/wave-methods.md)
2. **A whole 3D particle crest (route D3)** — "far beyond 60 fps. Not an option." 2026-11-12. — [wave-strategy README.md:97-98](/docs/research/wave-strategy-alternatives/README.md)
3. **Particles seeded from the live sea's crest, expected to make a tube by themselves** — "no tube"; surface speed at most
   0.73c; "Park ... until the crest is held up past onset." 2026-10-01. — [ingame-tests.md:55-76](/docs/research/water-physics/ingame-tests.md)
4. **A roof thrown from the solver's crest as it is** — "The solver's crest gives no roof" (needs 5.7–6.2 m/s). 2026-11-03.
   — [consult-log.md:52](/docs/research/water-physics/consult-log.md)
5. **A fitted constant that makes the shape work (e.g. D4's 0.65 g gravity)** — "A fitted gravity is a hidden rule; it must
   go before this is a route." 2026-11-12. — [wave-strategy README.md:99-102](/docs/research/wave-strategy-alternatives/README.md)
6. **A hand-shaped or rigged wave (route E)** — "I would like the shape if it was possible with physics." 2026-11-12. —
   [wave-strategy README.md:37](/docs/research/wave-strategy-alternatives/README.md)
7. **The authored bounded-C curl** — never accepted (2026-10-05), replaced because its lip was 0.014–0.021 H against a
   sourced 0.1–0.2 H; owner: "not the thin hand-made shape". 2026-10-22. — [tube-from-basilisk README.md:3-12](/docs/research/tube-from-basilisk-2026-10-22/README.md)
8. **The carved void as the tube** — "a pocket high on the face", teeth between columns. Replaced by decision 2026-09-28. —
   [tubes.md:7-12](/docs/research/water-physics/tubes.md)
9. **A tube piece whose hollow replaces the water under the board** — "Its like a hole that the surfer falls into."
   2026-11-03. — [2026-11-03-pool-surfable-tube.md:5-7](/docs/superpowers/plans/2026-11-03-pool-surfable-tube.md)
10. **More particles or overdraw sheets near the tube** — "add overdraw sheets or soft particles near the tube (the owner's
    fps fell there)" (2026-11-11); "no new sheets or particles" (2026-11-12); "do not raise the particle count" (2026-11-14).
    — [lip-look-2026-11-11/README.md:119](/docs/research/lip-look-2026-11-11/README.md); [ruling-24.md:61](/docs/research/pool-look-reference-2026-11-11/ruling-24.md);
    [c2-step5g.md:345](/docs/research/wave-strategy-alternatives/c2-step5g.md)
11. **A whole 3D wave made offline (C1)** — "not viable: billions of cells". 2026-11-12. — [wave-strategy README.md:73-74](/docs/research/wave-strategy-alternatives/README.md)
12. **A layered non-hydrostatic solver (D2)** — "5-15 x today", "No tube". 2026-11-12. — [wave-strategy README.md:95-96](/docs/research/wave-strategy-alternatives/README.md)
13. **0.5 m WebGPU cells for the whole sea** — "measured too slow (a quarter of real time) and not adopted". 2026-09-26. —
    [ADR 0004:3](/docs/adr/0004-dispersive-surf-zone-solver.md). (0.5 m cells in the surf zone only, T4, is untested, not rejected.)
14. **A Bo 4000 Basilisk rerun to make the lip look thinner** — "No Bo 4000 run for the look"; the complaint is shading.
    2026-11-13. — [ruling-36-lip-and-foam.md:20-26](/docs/research/ruling-36-lip-and-foam.md). And never one Bo 4000 case
    inside a Bo 1000 family (lane steps). — [ruling-34-lip-and-flow.md, "For the owner"](/docs/research/ruling-34-lip-and-flow.md)
15. **Basilisk level 15 for the Canyon's spilling lip** — "no"; 5–22 days a case on the M1. 2026-10-20. — [consult-log.md:76](/docs/research/water-physics/consult-log.md)
16. **Whitening the lip by its thickness** — "Water turns white at a time, not at a thickness ... `LIP_FRAY`'s
    white-under-4-cm rule is the wrong key physically", and it causes the lane steps. 2026-11-13. —
    [ruling-36-lip-and-foam.md:31-33](/docs/research/ruling-36-lip-and-foam.md); [consult-log.md:12](/docs/research/water-physics/consult-log.md)
17. **SPH foam clustering** — "does not scale to a surf zone". 2026-09-29. — [whitewater-foam.md:310](/docs/research/water-physics/notes/round1-breaking-foam-tubes/whitewater-foam.md)
18. **A bed-only screen-ownership prepass for the seam** — rejected 2026-10-03. — [tube-stability-2026-10-03/README.md:25](/docs/research/tube-stability-2026-10-03/README.md)
19. **Shipping wave rounds without the owner's ride** — "Five rounds shipped without a ride; do not ship a sixth."
    2026-11-16/29. — handoff `2026-11-16-surfer-and-wave-handoff.md:218` on `origin/claude/ride-everything`

#### Rules a particle tube layer must respect
1. **Sourced shapes.** "Every shape is sourced from measurements or physics simulations, or marked provisional ...
   Hand-authored shapes don't." (2026-09-28) — [water-physics/README.md:11](/docs/research/water-physics/README.md)
2. **One water.** "The rider hits exactly what is drawn. The lip, the tube and anything collided match exactly between
   online players; spray, foam texture and mist may differ." — [water-physics/README.md:14](/docs/research/water-physics/README.md)
3. **Tubes wherever the physics plunges**, at any spot and size. — [water-physics/README.md:13](/docs/research/water-physics/README.md)
4. **Classic stays unchanged**; the one exception is a surface the rider hits (Classic draws the swept barrel). —
   [water-physics/README.md:15](/docs/research/water-physics/README.md)
5. **Performance is measured, never a gate; targets the M4 Pro; an M1 Air may run slowly.** — [water-physics/README.md:18](/docs/research/water-physics/README.md).
   Planned budgets: worker ≤ 4 ms a step (CPU tier) or ≤ 3 ms GPU compute, rendering ≤ 8 ms, 60 fps. —
   [wave-formation-plan.md:401-404](/docs/research/wave-formation-plan.md). The fixed step is 1/60 s (16.7 ms). — [c2-plan.md:17-20](/docs/research/wave-strategy-alternatives/c2-plan.md)
6. **Determinism.** "The CPU tier replays bit-exact on the same build ... All automated tests run on the CPU reference." —
   [wave-formation-plan.md:415](/docs/research/wave-formation-plan.md). Collision in "plain float64 TypeScript without
   `Math.sin` ... never read back from the GPU" — [swept-barrel-build.md:27](/docs/research/water-physics/swept-barrel-build.md);
   C2's decisions use "only + − × ÷ √" — [c2-plan.md:88](/docs/research/wave-strategy-alternatives/c2-plan.md)
7. **Physics only, no hidden motors**: "motion from visible limbs, every force with its reaction". — handoff
   `2026-11-16-surfer-and-wave-handoff.md:10-11` on `origin/claude/ride-everything`. Today's lip strikes already pass the
   equal and opposite impulse back to the parcel. — [src/physics/AttachedRider.ts:3313-3328](/src/physics/AttachedRider.ts)
8. **Mass conservation**: lip water leaves the source cells and returns on landing; never count it twice (C2 turns
   `SweptCrash`'s pour off). — [docs/adr/0004-dispersive-surf-zone-solver.md, decision 6](/docs/adr/0004-dispersive-surf-zone-solver.md);
   [PlungingLip.ts:387-396](/src/wave/PlungingLip.ts); [c2-plan.md:67](/docs/research/wave-strategy-alternatives/c2-plan.md)
9. **The rider rides the wave's own water; the hollow is above the face, never under the board; the lip's landing is the
   wipeout** (the 2026-11-03 direction for the surfable tube). — [2026-11-03-pool-surfable-tube.md:21-30](/docs/superpowers/plans/2026-11-03-pool-surfable-tube.md)
10. **A thin lip**: clear see-through water before touchdown, white only behind the open curl, "no white layer thicker
    than about 2 cm anywhere"; "The game engine should not generate a thick tube." (2026-11-13) — [ruling-36-lip-and-foam.md:5-6, 34-38](/docs/research/ruling-36-lip-and-foam.md)
11. **One seamless wave**: the owner asked whether "the tube and the rest of the wave merge seamlessly" (2026-11-11); the
    method must stay playable on a large beach with "uneven crests, sections, close-outs and crossing peaks" (2026-11-12).
    — [consult-log.md:34](/docs/research/water-physics/consult-log.md); [wave-strategy README.md:8-9](/docs/research/wave-strategy-alternatives/README.md)
12. **The test spot is the Canyon with `?canyonWaves=true`** (spilling); the default Canyon has no tube; tube work is to be
    developed "in the pool wave and then migrated". — handoff `2026-11-16-surfer-and-wave-handoff.md:17` on
    `origin/claude/ride-everything`; [canyon-c-2026-11-03/advisor-ruling.md:16-17](/docs/research/canyon-c-2026-11-03/advisor-ruling.md);
    [src/game/PhysicalMode.ts:620-630](/src/game/PhysicalMode.ts)
13. **Ship small, behind a switch**: "one change, merge, the owner rides, repeat"; seatbelts are `tsc`, suites, "Canyon
    bytes, the default game byte-identical, no unpaired forces"; new work off by default, rooms pinned to defaults. —
    handoff `2026-11-16-surfer-and-wave-handoff.md:8-9` on `origin/claude/ride-everything`; [c2-plan.md:97](/docs/research/wave-strategy-alternatives/c2-plan.md)
14. **The owner rides and judges; never a bot ride as evidence of feel**; a default, a baseline, a merge or a new motor
    stay his calls. — same handoff, lines 12, 29-34
15. **Two tracks, one agent each**; the wave track is parked until the owner rides. — same handoff, lines 18, 100-110, 218

### Inferences
- The hardest rules for a particle tube are 2 and 6: a tube the rider hits must be identical on every client and
  replayable bit-exact on the CPU, and it must not be read back from the GPU. A cosmetic-only particle tube would break
  rule 2 wherever it is drawn but not felt (the 2026-09-29 survey's dilemma).
- Rule 9's direction (the tube grows out of the wave) agrees with the owner's new idea; items 3 and 4 of "Do not retry"
  show that the live sea alone does not give that wave enough height and speed at the crest.
- At the Canyon the budget, the "no tube yet" decision and the missing bowl cases all point to the pool as the first
  place to test, as the owner himself ruled on 2026-11-03.

### Gaps
- The repo holds no data on how a particle simulation (Rapier or other) would meet rules 2 and 6 in a browser.
- No standing rule fixes how much frame time a new tube layer may use; rule 5 says performance is measured, not gated,
  while the 2026-11-11/12 rulings forbid new particles near the tube because the fps fell there.
