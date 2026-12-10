# The thrown lip on the live pool sea: the advisor's consult (2026-12-01)

Asked by the coordinator for the owner's thread "The thrown lip on the live pool sea" (ONBOARDING.md), after his ruling "Yes, measured (Recommended)". Wave pool only.
Branch `claude/thrown-lip` at 4c4b983a (main 1a29a6c7 plus the Rapier study). No game code was changed.
Tags: [M] measured here or in our runs, [C] read in the code, [S] sourced and opened, [KB] the knowledge base, [R] reasoned, [P] provisional.

## The answers, one line each

1. **The fall.** No force is missing from the flight. Water that has left the root falls at g. What falls slower is water still held in the crest's root, by the crest's own pressure gradient (0.39–0.5 g at a steep crest). Model that hold by when each row is released, not by a force on flying points. The 0.58–0.71 g figure is a fit to the tip landmark, which is not a piece of water.
2. **The face.** A lip thrown at 1.0–1.2 C from our 13–18° face lands 0.3–0.5 m ahead of its crest about 0.3 s after release. It makes no tube. The face is gentle because the Kennedy breaking onset fires at 23° on the pool and then holds the face down. The grid, the shallow-water switch and the reef are not the cause. No sourced closure goes steeper. The only source of a 60–90° face and a raised root is the Basilisk case.
3. **The launch.** Rows of points are released per crest station, on the station's own clock. Each row takes its water and its whole momentum from the sea. The extra speed over the sea's crest water comes from a named force, the jet's thrust, and its reaction lands on the crest's water column. White starts only at touchdown.
4. **The rider.** Yes, today's inelastic exchange carries over as it is. Two inputs need changing: the struck mass, and the sheet patch that is offered.
5. **The bars.** Most stand. Four are re-specified so that they measure water, not landmarks. Three are added. The staircase run comes free, because the default pool crest is already oblique to the grid.
6. **The owner's call.** T6 can pass only as a hybrid: the case's face and root for the last 1.6 s, and the lip thrown live from that root. Whether that is still his "dynamic alternative" is his decision.

## 1. The fall

**The tip landmark is not water** [M]. Fitted over the open time, the tip landmark of the four pool cases "falls" at −0.59 g (`big`, L13), −0.04 g (straight small, L13), +0.62 g (knee big, L14) and −0.12 g (knee-face big, L14). A sign change is not a force. The landmark is the forward-most point and slides along the surface, so its vertical motion is not material. The library table's 0.58–0.71 g (`barrel-library.md`, "The contact") is the same kind of fit.

**The water at the throw is rising** [M]. In the cases' velocity files (`pool-tube-flow/data`), the water at the tip rises at +0.9 to +1.8 m/s when the face goes vertical. It moves forward at 0.81–0.99 C. Our `PlungingLip.launch` sets vy = 0 (`src/wave/PlungingLip.ts:733`) [C]. Suppose a point leaves rising at 1.0–1.8 m/s and drops 2 m under g. Read as √(2Δy/a) from the throw, that path gives a = 0.57–0.73 g [R]. That alone reproduces the old figure.

**Re-flying the cases at g** [M]. Points were launched from the case's own tip, at the case's own water velocity, under 9.81 m/s². Their landings were compared with the case's touchdown, measured relative to the crest at the throw:

| Case (pool bed) | Open time | Launched at the throw | Launched after the hold |
|---|---|---|---|
| `big`, straight, L13 (the ref-size game case) | 0.98 s | lands 0.32–0.37 s early, 2.9–3.1 m short | from 0.36 s on: 0.00–0.10 s early, 0.2–0.6 m off |
| knee big, L14 (the default bed) | 1.66 s | from 0.2–0.6 s: 1.0–1.2 s early, 4–6 m short | from 1.22–1.42 s: 0.15–0.22 s early, under 0.6 m off |
| knee-face big, L14 | 1.54 s | 0.7–1.0 s early, 4.4–6 m short | from 1.12–1.30 s: 0.10–0.22 s early, 0.1–0.5 m short |
| straight small, L13 | 1.49 s | 0.9–1.0 s early, about 7 m short | from 1.12–1.30 s: 0.05–0.25 s off, 0.8–2.6 m off |

- After its hold, the water flies at g to within a few frames of the case [M]. The strong plunger holds its root for about 0.3 s, the three weaker ones for 1.1–1.3 s [M].
- Method: velocities 1.5 cells under the surface; landing on the case's lower face (throat to front); frames every 0.025 √(h0/g). These are rough [M]. The few launches that never met the face are dropped.

**The force that holds the root** [S]. At the crest of the almost-highest wave, a particle's vertical acceleration is 0.388 g. In the far field it tends to ½ g, the Stokes corner flow ([Longuet-Higgins & Fox 1977](https://www.cambridge.org/core/journals/journal-of-fluid-mechanics/article/abs/theory-of-the-almosthighest-wave-the-inner-solution/F0B47A76B016D439AEAE76E02C70D076)). The free surface stays at air pressure, but in a thick crest the pressure rises steeply just below it. That pressure gradient carries part of the water's weight. Its reaction pushes down and back on the wave body. In a thin sheet both faces are at air pressure, so the water falls freely. [Chang & Liu 1998](https://researchoutput.ncku.edu.tw/zh/publications/velocity-acceleration-and-vorticity-under-a-breaking-wave/) measured the overturning jet entering the water at 1.1 g, 88° downward (lab, H 14.5 cm, depth 20 cm).

**Surface tension is in the cases, not in the sea** [S][R]. The cases run at Bond number 1000, which makes σ about 200 N/m at h0 = 4.5 m, against 0.073 N/m for sea water. The [Taylor–Culick](https://en.wikipedia.org/wiki/Taylor%E2%80%93Culick_speed) speed √(2σ/ρh) at which a free rim pulls back is then 2.1–3.2 m/s for a 4–9 cm tip. For sea water it is about 0.04 m/s. So the cases' lips are thick and fall short. The Bo 4000 rerun threw 12–24 % further [KB, `pool-lip-and-flow-2026-11-13.md` §1]. This force is real but a modelling choice, so do not add it. Correct the yardstick instead (§6).

**How to model it** [R]:
- Flying points feel g = 9.81 and nothing else. Air drag on a 5 cm sheet at 6 m/s is about 4 % of its weight, and it would push on air that we do not track. Leave it out.
- The hold is the release schedule. Each row leaves the root at the time, place and velocity the case gives, scaled by Froude to the station's height. Its w is rising early and falling late.
- Until release, a row's water is sea water and stays in the sea's ledger. Its weight is the sea's hydrostatic load, so the hold's reaction is already in the sea [R].
- Vertical momentum is not tracked in a depth-averaged sea, so a launch's w has its reaction on the bed. The ledger is exact for mass and horizontal momentum only. Say so in the bar.

## 2. The face

**Why a gentle face gives no tube** [R]. In the wave's frame, a lip launched at u_L moves forward at (u_L − C). Over a flight of 0.65–0.85 s (a 2 m drop, w0 between 0 and +1.8 m/s), the ruled 1.0–1.2 C gives a reach of 0–0.2 C·t, which is 0–1.4 m at C = 6–8 m/s. To land beyond the foot of a face of angle θ, it needs H / tan θ. On an 18° face that is 6.2 m, four to eight times the reach. Worked through, the point meets an 18° face 0.34–0.50 m ahead and 0.11–0.16 m below its crest, 0.28–0.31 s after release. The cavity is about 0.01 H², against the case's 0.05–0.16 H² at the same stage. To land at the trough, the face must be at least 55–68° (tan θ ≥ H/reach). That is the cases' 64–90°, and it is why T6's 60° bar is right.

**What caps our face: measured on the live pool** [M]. Probe: `?poolSize=ref` with the owner's ride switches, Big swell, mid tide, calm, CPU stage 2, 1 m cells, 21–75 s, the reef's barrel section (s 40–200 m). There were 325 fresh Kennedy onsets.

| | Median (5–95 %, max) |
|---|---|
| Face at the onset cell | **23.4°** (18.3–27.7, 28.5) |
| Kennedy's slope there, atan(0.65 √(g d) / c) | **23.0°** (17.7–27.6, 28.5) |
| Steepest face in the column in the 2 s before onset | 24.7° (19.1–27.7, **28.7**) |
| Steepest rising face in the 1 s after onset | 25.9° (20.5–30.3, 32.8) |
| Breaking cells, all steps | 15° (p99 28°, p99.9 31°) |
| Still depth at onset; crest η/d | 1.71 m (1.00–2.00); 0.56 (0.37–0.72) |
| Crest still dispersive at onset | 279 of 325 |

- **The cause is the breaking closure.** In a travelling face the rise rate is c·tan θ, so Kennedy's onset, dη/dt > 0.65 √(g d), is a slope limit. It fires at 23°, exactly where the face is, and nothing steeper exists before it. The eddy viscosity then holds the face at 15–28° (`src/wave/BoussinesqSolver.ts:520-525`; `BREAKING_ONSET.pool = 0.65`, `src/wave/SurfZoneSimulation.ts:1164`) [C][M]. This confirms the knowledge base's inference in `breaking.md` ("the face clamp").
- **Not the shallow-water switch.** The crest is still dispersive at 86 % of onsets, at η/d 0.56 against the switch's 0.8 [M].
- **Not the grid.** A 23° face of 2 m spans 4–5 cells, which is resolved. A slope limit does not change with the cell size [R]. So 0.5 m cells (D1) would not lift it.
- **Not the reef.** The cases on the same beds reach 64–90° [KB, ruling 17].
- **Not a constant we can turn.** 0.65 is already Kennedy's value and the top of the range we use. FUNWAVE notes that later work (Choi et al. 2018) sets the onset *lower*, not higher ([FUNWAVE docs](https://fengyanshi.github.io/build/html/wavebreaking.html)) [S]. A higher onset is a hidden rule.

**The physical ways to a steep face at the throw, cheapest first** [R]:

| Way | Reaches 60°? | Cost | Rule status |
|---|---|---|---|
| F1. The case's face and root over the last ~1.6 s, swept along the crest (built: `tubeForm=early`, C2 `?wave=library`) | Yes on the swept surface. On the 1 m nodes C2 holds 47° at −0.75…−0.25 τ and 54° at the throw (the bridge caps the nodes at 50°) [KB, c2-step5e §4] | As today | Sourced shape, like the swept barrel |
| F2. A displaced root driven by the case's surface velocities, per station (prototype D with a measured rule) | Possibly. D reached 65° with tuned steepening [KB] | 10–20 days | Sourced kinematics; tangling risk |
| F3. The streamline (Bernoulli) rule on our own crest | No. Our crest stands about 0.95 m above still water at onset; u = C − √(C² − 2gη) gives about 0.3 C there | Small | Physical, but our crest is too low |
| F4. 0.5 m cells (D1) | No: the onset slope is the same | About 8× in the zone | Physical |
| F5. Switching Kennedy off over the throw | No. The crest goes hydrostatic at 0.8 d and becomes a bore smeared over 2–3 cells, which is 35–40° at 2 m [R] | Small | Unsourced, and the energy is not lost |
| F6. A layered or 2D slice solver | Yes in principle | 5–15× or seconds a step [KB] | Physical; out of budget |

**May the sheet's root form the cavity's back wall?** Yes, physically. In a real plunger the back wall is the overturning face, and its water streams up into the jet [R]. But the root is held by the crest's pressure, not flying. A ballistic root falls 0.3–1.2 s early (table above). So the root may form the back wall only if its shape and motion come from the case (F1 or F2), with its water left in the sea's ledger until each row is released. Ballistic points cannot hold a vertical wall.

## 3. The launch (the T6 design)

- **Stations, not columns.** Space stations every 0.5 m along the sub-cell crest line (`crestLine=top`, `src/wave/barrel/BreakingFront.ts:468`). Fit each station's clock along the front with the slice clock's 2 m biweight (`CLOCK.smoothing`, `src/wave/barrel/sliceClock.ts:13`). One throw per 1 m column is the staircase: ruling 17 measured the middle of three neighbours 0.47 m off their line (`SweptCrash.ts` pace) [KB].
- **Onset per station.** The swept barrel's throw (τ = 0 at the station), where `breakerForm` says jet: the local ξ, with the submerged-crest rule (`src/wave/CrestKinematics.ts:28-31`) [C]. Along the ray the pool's face is 1:21.6, so ξ ≈ 0.4, the plunging/spilling boundary. Square to the reef it is 1:9.5, which gives ξ ≈ 0.9 [R]. This is why the knee cases hold their root for so long.
- **Speed.** Read it from the case per row, scaled by Froude. At the throw the tip water moves at 0.81–0.99 C, rising at +0.9 to +1.8 m/s. Late rows move at 1.0–1.6 C, falling [M]. The median is near 1.0–1.1 C, which is the ruled range. Chang & Liu's 1.68 C peak is the same late tip [S].
- **Thickness and water.** Thickness is not set. It comes out of each row's water and the sheet's stretching. Yardsticks [KB, `pool-lip-and-flow-2026-11-13.md`]:
  - the tip is 4 cm, capillary-limited in the cases;
  - mid-sheet is 0.045–0.046 H at 0.1 s (L13 and L14), which is the "0.045 H" of the brief;
  - jet water at the last open frame is 0.185 H² (L13, Bo 1000) and 0.158 H² (L14, Bo 4000).
- **The release table** (new, offline, no game code). For each case, frame by frame from the face going vertical to touchdown, list:
  - the water added to the jet beyond its root (lip_lib's jet area);
  - the root's place;
  - the water velocity there (the velocity files).
  Scale the table by Froude per station. This is the measured rule.
- **Water out of the sea.** Each row is taken by `drawFromCrest` (`src/wave/PlungingLip.ts:616-679`), from the cells round the station (bilinear, then outward along its ray). The cap is at most `SOURCE_SHARE` of each cell. Count starved water, and require it to be under 5 % (§6).
- **Momentum out of the sea, with the reaction placed.** Today the momentum the rings' forward flow cannot give is only counted (`momentumClamps`, `unplacedMomentum`, `src/wave/PlungingLip.ts:674-675`). Under the ruling that would create momentum.
  - Take the whole V·u_L. First take the rings' forward flow, as now.
  - Take the remainder as the reaction of a named force: the jet's thrust, ṁ(u_L − u_sea). It is the crest's pressure pushing the jet forward and the crest's water column back.
  - Place it on the cells within ±H of the station along its ray, by depth, over that row's release step.
  - Widen the band rather than reverse a cell's flow. Thin reversed cells are where the solver blows up (`solver-stability.md`) [KB].
  - Size, at H = 2 m [R]: about 1,200 N·s per 0.5 m station per throw. Spread over about 5 t of crest water, that slows it by about 0.2 m/s.
- **Energy.** A launch faster than the water it comes from adds kinetic energy: about +6 kJ per metre of crest at H = 2 m. A 2 m bore dissipates about 60 kW per metre [R, order of magnitude]. The gain is about a tenth of a second's breaking loss, which is where the real energy comes from. Report it at every launch; do not gate on it [P].
- **Touchdown.** Landing follows today's path (`land`, `deposit`, `src/wave/PlungingLip.ts:1224-1310`):
  - Water and horizontal momentum go to the landing cells, spread along the travel.
  - Vertical momentum goes to turbulence.
  - 30 % splashes up (provisional), and the plunge zone holds shallow water.
  - The void closes and traps the air between the sheet and the face (as `setSweptVoid`).
  - A row turns white where and when it lands (ruling 36, decision 3), never by age in the air. `LipSheetMesh` whitens by age today (`FOAM_AGE`, `src/scene/LipSheetMesh.ts:15`), and that must not apply to this sheet.

## 4. The rider

- **The exchange is unchanged** [C]. `resolveLipContact` (`src/physics/AttachedRider.ts:3289-3333`) gives the body an impulse along the contact normal. The parcel takes −J. The body's Δv is capped. `forEachContactNear` hands the change back to the vertices by weight (`src/wave/PlungingLip.ts:1110-1165`). All of it is float64, in the worker, in the same step: `SurfZoneRunner.afterWater` strikes after `session.step` (`src/wave/SurfZoneRunner.ts:753-783`).
- **The sheet must offer what is drawn.** Offer the drawn triangles (rows × stations), each with a stable id (row, station), barycentric velocity, and the weights back to its three vertices. Today's offer is links between strip parcels, one per 1 m column, and that is not what a station sheet draws.
- **The struck mass.** Today it is 5 % of a parcel, `LIP_CONTACT_FRACTION` (provisional, `src/physics/DetachedSurfer.ts:145`). For a sheet, use the water the part intercepts: ρ × local thickness × the part's projected area, capped by the patch's own water [R]. A 0.1 m sheet on a torso of 0.15 m² is 15 kg. At 6 m/s that is about 90 N·s, inside the 9–440 N·s band (central 100) of the Rapier study §4 [KB].
- **Dedupe.** `struckBy` clears only at the mount (`src/physics/AttachedRider.ts:2892`). With stable patch ids each patch strikes once, which is right for a curtain passing through.
- **One water.** The drawn sheet is float32 in the snapshot and the contact is float64. That is under 0.04 mm apart at 300 m [R]. At the pool today the lip's strikes are off, because the swept contact owns the curl (`src/wave/SurfZoneRunner.ts:781-783`). Under the switch, the thrown sheet must own the falling lip and the swept contact only the root and face, so nothing strikes twice.

## 5. The code map

| Part | Where |
|---|---|
| The pool's live sea | `src/wave/pool.ts:411` (`POOL_STRAIGHT`), `:534` (`POOL_REF`); config `surfZoneConfigFor` and `poolRefConfig` (`src/game/PhysicalMode.ts:412`) |
| Breaking (the face cap) | `src/wave/BoussinesqSolver.ts:486-531` (Kennedy), `:11` (switch 0.8), `:32` (plunge zone); `src/wave/SurfZoneSimulation.ts:1164` |
| `breakerForm`, crest motion | `src/wave/CrestKinematics.ts:28-31`, `:64-88` |
| Throws today | `SurfZoneSimulation.throwLip` (`:2671`); at swept spots it returns at `:2673`, and the barrel throws on its own clock (`src/wave/barrel/SweptCrash.ts`, `BreakingFront.ts`) |
| Stations and clocks | `src/wave/barrel/BreakingFront.ts` (`crestLine`), `sliceClock.ts` (`CLOCK`), `faceAnchor.ts` |
| The case face and root (F1) | `src/wave/barrel/sweptLoft.ts`, `tubeSeam.ts`, `sweptContact.ts`; `src/wave/library/` (C2) |
| The ledger | `PlungingLip.drawFromCrest` (`src/wave/PlungingLip.ts:616`), `launch` (`:687`), `step` (`:944`), `land` (`:1224`), `deposit` (`:1294`), `setSweptVoid` (`:815`), `exportState` (`:538`) |
| Drawing | `src/scene/LipSheetMesh.ts:40` (`buildLipSheet`), `src/scene/water/richLip.ts`, `PhysicalMode.lipSheet` (`:1576`); snapshot `LIP_STRIDE` (`src/wave/SurfZoneRunner.ts:45`) |
| The rider | `AttachedRider.strikeBy` / `resolveLipContact` (`src/physics/AttachedRider.ts:3280-3333`), `DetachedSurfer.strikeBy` (`:595`), `LIP_CONTACT` (`:173`), `RideSession.strike` (`src/physics/RideSession.ts:643`) |
| T6 harness | A probe like `wave-strategy-alternatives/c2-step5e-face.ts`, bundled with rolldown and run in node. Build: `physicalSettingsFor('pool', {swell:'big', waves:'barrel'})`, `surfZoneConfigFor`, `new SurfZoneSimulation(config, 'spun-up', barrel)`, with `location.search` = the owner's ride switches plus the new switch. This consult's face probe spun up in 26 s and ran 54 s of sea in 2.7 min, in one process on a shared machine [M] |
| Yardsticks | `pool-tube-runs/data` (`big` and small, L13), `pool-tube-runs-bo4k/data` (`big`, L14, Bo 4000), `pool-tube-runs-2/data` (knee and knee-face, L14), `pool-tube-flow/data` (velocities); tools `pool-lip-and-flow-2026-11-13/tools/lip_lib.py` (`stage`) and `velocity_look.py` |

The default 1.8 m Barrel draws the Canyon's a38 (`DEFAULT_POOL_TUBE_CASE`, `src/wave/barrel/barrelLibrary.ts:73`). At `?poolSize=ref` it draws `big` [C]. So T6 runs at ref, against `big`.

## 6. The T6 bars

| Bar | Was | Now | Why |
|---|---|---|---|
| Lip path | within 0.1 s and 0.3 m | Each station's touchdown time within 0.1 s of the case's. Its landing place, relative to the crest at the throw, within 0.3 m of the Bo 4000 L14 `big`, or up to 25 % of the reach beyond the Bo 1000 case | The tip landmark is not water; Bo 1000 lips fall short [M][KB] |
| Face | ≥ 60° for 0.5 s | Unchanged. Read the steepest point along the ray, on the surface the rider meets (swept or sheet), not on the 1 m nodes | §2: 55–68° is needed to clear the face [R]; the nodes cap at 50° [KB] |
| Tube | area ±0.05 H², W/L ±0.1, tilt ±5° | The same, at matched stages 0.4 / 0.6 / 0.8 (lip_lib `stage`), inside the band between `big` L13 and L14 Bo 4000 (0.004–0.012, 0.055–0.090, 0.109–0.159 H²) widened by 0.02 H² | plunge_measure's touchdown frame reads different instants (knee L14 gives 0.03 H²) [KB] |
| Jet water | 0.10–0.22 H² | The same, read as lip_lib reads it at the last open frame, and within ±20 % of the case | L13 0.185, L14 0.158 H² [KB] |
| Neighbours | 0.05 m (P) | The same, plus a release-time step of at most 0.02 s between stations 0.5 m apart (P) | The staircase is in time as well as place |
| Ledger | exact | At every launch, strike and landing: Δsea + Δsheet + Δbody = 0 for mass and horizontal momentum, to float64 round-off. Zero clamps, zero unplaced momentum, starved water under 5 %. Vertical momentum goes to the bed (stated) | §3 |
| Cost | 2 ms on the M4 Pro | The same, measured, not a gate. About 3,600 points, 7,000 triangles [R] | |
| *New:* the flight | | g = 9.81 and no other force on a flying point (a code check) | His ruling |
| *New:* clear water | | No white on a row before it lands | Ruling 36 |
| *New:* energy | | Reported at each launch; landings and strikes never add any | §3 |
| Staircase run | add an oblique feed | Not needed. The default pool crest is already oblique to the grid: the reef is at 40° and the wave at 39° at the feed, 27–30° on the platform (`src/wave/pool.ts:388-446`) [C] | |

## 7. Anything else that would stop T6

1. **The face** (§2). T6 cannot pass on the live sea's face. Fix: F1, which needs the owner's decision (§8).
2. **The sea's crest is below the case's root.** At −0.25 to 0 s the case's crest stands 0.42 m above the sea's, and the case is 1.15× its height (ruling 17) [KB]. Rows drawn from the lower sea crest may starve. Fix: measure the starvation. The swept barrel already keys its cases on the foot crest.
3. **Breaking energy counted twice.** The sea's eddy viscosity goes on damping water whose energy is now in the jet [KB, Rapier study §3]. Fix: report it in T6. Ease the viscosity under released rows only if the ledger shows a loss.
4. **The release table does not exist yet.** It is an offline script on the cases' library and velocity files, about a day [R].
5. **The provisional strike numbers** (5 %, 8 m/s cap). Replace the 5 % by the intercepted mass for the sheet. Keep the cap.
6. **Online.** The sheet must be in the sea's handover state (`exportState`) and deterministic, like `LipState` today.
7. **The default bed is a weak plunger.** On the knee bed the case itself lands 0.27 m from the face, with 0.31 m of usable clearance (`pool-tube-runs-2/decision.md`) [KB]. A perfect T6 there gives a small tube. The ledge floor (`?poolFloor=ledge`) gives 1.8–2.8× more.

## 8. For the owner

- **Call 1: the hybrid.** Our sea cannot make the face. Its breaking model stops it at 23°, and no sourced setting goes steeper. A thrown lip can still be real physics from the root onward: the release at the measured speed, the flight at g, the water and momentum out of and back into the sea, and the strike on the rider. But the curl's face and root for the last 1.6 s would come from the Basilisk case, as the swept barrel's do now. Is that still the dynamic tube he asked for? Or does he stop T6?
- **Call 2: the release table.** His ruling named the launch speed. The cases measure each row's time, place, speed and rise together. On the weak pool beds the late rows leave at 1.2–1.6 C. Do the cases' own rows count under "Yes, measured", or must every row stay within 1.0–1.2 C? I would take the cases' rows: they are the same source.

## Sources

- [Chang & Liu 1998, Phys. Fluids 10, 327](https://researchoutput.ncku.edu.tw/zh/publications/velocity-acceleration-and-vorticity-under-a-breaking-wave/) (abstract): jet tip 1.68 C (linear theory); the jet enters at 1.1 g, 88° down [S, lab].
- [Longuet-Higgins & Fox 1977, JFM 80](https://www.cambridge.org/core/journals/journal-of-fluid-mechanics/article/abs/theory-of-the-almosthighest-wave-the-inner-solution/F0B47A76B016D439AEAE76E02C70D076) (abstract): crest particle acceleration 0.388 g; ½ g in the far field [S, theory].
- [FUNWAVE-TVD, wave breaking](https://fengyanshi.github.io/build/html/wavebreaking.html): Kennedy's 0.65 and 0.15 √(gh), δ 1.2, switch 0.8; Choi et al. 2018 lower the onset [S].
- [Taylor–Culick speed](https://en.wikipedia.org/wiki/Taylor%E2%80%93Culick_speed): √(2σ/ρh), after Taylor 1959 and Culick 1960 [S].
- Knowledge base: `breaking.md` (the face clamp), `pool-lip-and-flow-2026-11-13.md`, `pool-tube-flow/README.md`, `barrel-library.md`, ruling 17, `c2-step5e.md`, `rapier-tube-layer.md`, `pool-tube-runs-2/decision.md`, Erinin et al. 2023 and Mostert et al. 2022 as cited there.
- This consult's measurements [M]:
  - The landmark fits and the ballistic re-flights: four pool cases, from their library and velocity files, standard-library Python.
  - The face probe: the live pool at `?poolSize=ref`, a throwaway bundle kept in the session's scratchpad.
  - Neither is committed. Both are re-runnable from the description above.

## T6's frame (2026-12-01)

Asked by the coordinator after T6 run 2 failed on the lip path, the tube and the jet water (`docs/research/thrown-lip/README.md`, "Why it fails"). Branch `claude/thrown-lip` at 3fc9c813. No game code changed.

**Measured for this addendum** [M]. Three throwaway probes, one process at a time, not committed: the T6 config (`?poolSize=ref` with his ride switches, `tubeForm=early`), Big, mid tide, calm, CPU stage 2, seed 1, 21–50 s of sea, with the thrown lip on (765 stations; 258 front points) and off (259 front points). Speeds are per real second, along each station's ray at its throw, from the throw to 0.7–0.8 case-s. They are given at station scale (h0 3.39 m median), except where marked h0 4.5.

### 1. The diagnosis: right mechanism, but the split is wrong

- **The mechanism holds** [C][M]. The drawn profile is placed at K = S + (δ − c) n (`src/wave/barrel/crashCurve.ts:221-230`). Its x is the case's fixed frame. The rows fly at the case's fixed-frame speeds from the drawn root (`src/wave/thrownLip/ThrownLip.ts:292-313`). With the lip on, every drawn landmark runs the same amount ahead of its case speed (h0 4.5): crest 8.47 against 6.34, root 8.21 against 6.07, the 0.3 H face crossing 7.58 against 5.44. That is a pure translation of +2.13–2.15 m/s, about 1.85 m/s at station scale.
- **The clock is not involved.** dτ/dt is 1.01 (1.00–1.03), within the thrown cap of 1.25 (`src/wave/barrel/sliceClock.ts:428-433`).
- **Correction 1: the sea's "1.10" comes from T6, not from the sea.**
  - With the lip off, the paced crest point (`src/wave/barrel/SweptCrash.ts:275-280`, `:514-539`) runs at 5.54 m/s (3.33–6.30) against the case's own crest at 5.47 (5.06–5.65): 1.01×.
  - With the lip off, the sea's 0.3 H face crossing runs at 4.82 against the case's crossing at 4.76.
  - With the lip on, the same point runs at 5.94, and the sea's face crossing at 6.61 (my reader; the anchor's drawn crossing agrees within 0.01 m/s).
- **Correction 2: the anchor's own part is a catch-up.**
  - With the lip off, the kept shift still grows 1.0–1.2 m/s after the throw. The drawn crest runs at 6.41 against 5.47.
  - At the throw, the drawn crossing sits 0.80 m behind the sea's (my reader, which may carry its own offset of about 0.1–0.5 m). By 0.7 s the gap is 0.14 m.
  - The continuity cap (`ANCHOR_CONTINUITY.crestWide`, `src/wave/barrel/faceAnchor.ts:320`, applied at `:429-437`) held 42 % of the anchor's steps in the first 0.35 s. So the anchor is still arriving when the lip is thrown.
- **So the 1.85 m/s is two halves, and they form a loop** [M][R].
  - About 0.94 m/s is the swept barrel's anchor finishing its catch-up.
  - About 0.94 m/s is T6 acting on the sea. Rows land about 0.2 s after release, on the sea's face, and return their water and forward momentum there. The take is also spread over 0.3–0.8 s instead of all at the throw. The sea's face then runs about 1.8 m/s faster, and the anchor follows it faithfully.
  - Each step feeds the next: early landings → a faster sea face → a faster drawn frame → earlier landings. The mechanism is inferred; the effect is measured.

### 2. Which frame is physically right

The rows' ground velocity is the physical quantity. It carries the momentum into the ledger, lands at a place, and strikes the rider. The case measures it. Galilean invariance does not hold here: the bed and the sea's own water fix a frame. The undisturbed sea's crest moves at the case's own pace. So the right frame is **the case's own frame from the throw**.

| Option | Frame velocity added to the rows' geometry | Momentum source | Verdict |
|---|---|---|---|
| 1. Rows in the drawn frame | +1.85 m/s (5–95 % 0.6–2.5) per row; it rises over the open time, about 1.6 → 2.5 m/s at h0 4.5 | About +30 % per row, from the rings and then the thrust. Launch energy about 2× run 2's 3.0 MJ, from ½ρV(u − u_sea)² [R] | **No.** 1.85 m/s of each row's speed is not measured (rule 11). It is half anchor artefact and half T6 feedback, and it locks the loop in |
| 2. The case's pace after the throw (the profile origin frozen at the throw) | 0. Rows and the drawing share phase 1's frame (96 % inside the case's sheet) | As run 2: rings 2161 m⁴/s, thrust 8.9 m⁴/s | **Yes**, behind `?thrownLip=on` |
| (a) Scale by crest speed | About +0.5 m/s chased, not removed | About +10 % per row | **No.** With the lip off, Froude scaling by h0 already matches the sea's crest (1.01×). Scaling by the sea's C would chase T6's own feedback and break Froude similarity unless lengths scale too |
| (b) Stop the shift; the crest rides the paced point | Paced point minus the case's crest: median +0.07 m/s (off) or +0.47 (on); 5–95 % about −2.1 to +0.8 | As run 2 (or ± the same spread if the rows are released relative to it) | Option 2's median with the paced point's spread. Worse in the tails |

### 3. Predictions (registered before any rerun) and costs

- **Option 2** [R; basis: phase 1, and the off-run speeds above].
  - **Bars:**
    - Lip path time: median 0.93–1.03 s; 85–95 % within 0.1 s.
    - Place: median 7.6–8.0 m. Marginal, about 40–75 % in, because phase 1's first row is 0.31 m behind the case's tip at the last clean frame.
    - Tube area at 0.6 and 0.8: inside the band at ≥ 80 %. W/L and tilt are uncertain.
    - Jet water: 0.9–1.05 of the case's, a pass.
    - Face: passes, unchanged.
    - Neighbours: about unchanged; the release-time staircase belongs to the clocks, not the frame.
    - Ledger: unchanged.
    - The sea's face crossing falls back toward 4.8–5.2 m/s.
  - **Rider:** the swept contact and the drawing move together at the case's pace (one water kept). The face he rides keeps its place relative to the sea's face from the throw, about 0.3–0.7 m behind the sea's 0.3 H crossing [R]. Today that gap closes within about 0.7 s.
  - **Risk:** if T6 still pushes the sea's face, the sea's toe pokes ahead of the case's face. The rider would see a shelf at the foot and meet a step of up to about 0.2 m at the seam (gap × tan 15–23°).
  - **Rows' speeds:** as measured, 0.86–0.91 C (C = 8.1 m/s at h0 4.5).
  - **Build:** about a day [R]. In `CrashCurve.prepareAnchors`, under the switch only, a thrown point's shift becomes its shift at the throw, moved by the case's own crest displacement less the paced point's. Every consumer then reads that same shift. Add a join bar: the change in the drawn-minus-sea crossing gap from the throw to touchdown, median at most 0.25 m [P]. The default game should stay byte-identical.
- **Option 1** [R].
  - **Bars:**
    - Lip path place: fails by construction. The ground-frame landing moves about +2 m (h0 4.5) beyond the case's 8.03 m.
    - Lip path time: about 0.9–1.0 s.
    - Tube and jet water: near the case's. The early rows lag the accelerating frame by about 0.2 m.
    - Thrust: grows wherever the rings cannot supply the extra momentum.
  - **Rider:** the tube runs at 1.34× the case's pace, as today. Strikes come about 1.85 m/s faster.
  - **Rows' speeds:**
    - On `big` the rows go from 7.0–7.35 m/s to 7.7–10.2 (h0 4.5), that is 0.95–1.26 C.
    - The weak beds' 1.21–1.46 C rows would reach about 1.5–1.7 C, past the cases' measured 1.6 C.
  - **Build:** about half a day in `ThrownLip.release`.
- **(a)** [R]: rows ×1.10 still trail the drawn root. The lip path, tube and jet water still fail, with perhaps a quarter of the gap closed. Rows go to 0.95–1.0 C.
- **(b)** [R]: like option 2 at the median. Stations whose paced point is slow or fast drift 1–2 m from their rows by touchdown. Expect 70–85 % within 0.1 s on time. The tube passes only in part.

### 4. For the owner

- **Recommendation:** option 2, behind `?thrownLip=on` only. The rows keep the case's measured speeds, and the drawn face and root move at the case's own pace from the throw. Rerun T6 with the join bar registered first.
- **His question, plainly:** "Once the lip is thrown, may the drawn tube move at the Basilisk case's own speed instead of following the sea's face? The lip then flies at the speed the case measured, and the tube's face may sit up to about half a metre behind the sea's face, checked by a new bar. The other way, the tube keeps following the sea, and the lip must fly about 2 m/s faster than anything measured."

## T6's join (2026-12-01)

Asked by the coordinator after T6 run 4 and the two controls (`docs/research/thrown-lip/README.md`, "Runs 3 and 4" and "The two controls"). Branch `claude/thrown-lip` at af109e94. No game code changed and no headless run. One throwaway read of the two `big` case libraries (L13 Bo 1000, L14 Bo 4000; standard-library Python, not committed).

### 1. The controls bear out the reading, with two corrections

- **The rows push the sea: yes** [M]. Run 4 and (b) share the build, the frame and the input; only the rows differ. The rows add 0.68 m/s to the sea's crossing, 0.48 m to the gap's change and 0.22 m to the seam. All the landed jet water read against a crossing came down behind the sea's 0.3 H crossing (216 m³, 1326 m⁴/s; 0 ahead). Another 28.6 m³ landed where no station reads one.
  - One caveat [R]. The reader's level is trough + 0.3 H with the sea's local H. Run 4's take lowers the crest through the open phase, and on a 15–28° face a lower level sits further forward. That part is probably small (a 0.1 m lower crest moves the crossing about 0.08 m), but the level should be held at its value at the throw.
- **The case's face is slower than the sea's: yes** [M]. (b)'s drawn crossing, 4.66 m/s, is the case's own. In the libraries the case's lower-face 0.3 H crossing runs at 5.44 m/s (Bo 1000) and 5.53 m/s (Bo 4000) at h0 4.5 m, which is 4.70–4.78 m/s at the stations' 3.36 m. So the frame code draws the case faithfully.
- **Correction 1: part of (b)'s fast sea is the missing take** [M]. (b) takes no water from the crest. Today's held jet takes it at the throw, and that sea runs at 5.07 m/s, not 5.34. With a take, the face still runs about 0.4 m/s faster than the case's, about 0.35 m over the open phase [R, across two runs].
- **Correction 2: the spread matters more than the median** [M]. Per station the sea's crossing runs at 3.0–7.8 m/s (5–95 %), against the drawn 4.3–5.0. On a gentle face a small change in height moves the crossing a long way. A frame held to the case cannot follow that station by station.
- **My error.** I predicted the sea's crossing back at 4.8–5.2 m/s and a seam of at most 0.2 m. With no rows it ran 5.34 m/s with a 0.52 m seam. My 4.82 m/s came from a throwaway reader that reads 0.25 m/s below the registered one on the same sea, and I left out the take. The registered reader governs.

### 2. The right join bar

- **The eye and the rider meet the seam, not the gap** [C]. Under the seam blend, a floor vertex that lies under the sea is drawn and collided at the sea's height (`src/wave/barrel/sweptLoft.ts:2296-2298`, `src/wave/barrel/tubeSeam.ts:64-68`). `?tubeForm=early` turns the blend on (`src/game/PhysicalMode.ts:793`). So run 4's 0.74 m seam means sea water fills the bottom 0.74 m of the tube. The floor there is the sea's gentle face, not the case's steep one, and the rider rides it. A horizontal gap with no step shows nothing.
- **Drop the gap change as a bar; keep it as a diagnostic.** It counts today's catch-up as a fault, yet the catch-up is what keeps today's seam at 0.06 m.
- **Bar 1, the floor lift** [P]. The sea's height above the case's lower face, the most anywhere from throat to toe, at every frame from the throw to touchdown. Median at most 0.04 H, about 0.08 m at these stations (H ≈ 1.9 m). At 90 % of stations, at most 0.1 H.
  - Why 0.04 H [R]: across a cavity floor about 0.5 H wide (the case's throat-to-landing width is 0.54 H at 0.931 s), it fills 0.02 H². That is the tube band's own widening.
  - Today reads 0.06 m at touchdown at the median, but its 95th percentile is 0.78 m. Read today the same way before taking it as the baseline.
- **Bar 2, where the jet lands** [M].
  - In both `big` runs the case's jet touches down 0.75–1.05 m (h0 4.5 m) ahead of the case's own 0.3 H lower-face crossing. That is 0.21–0.25 H above the trough and 0.3–0.5 m behind the toe landmark, so a real plunger here lands at the foot of its face.
  - At the stations' scale that is 0.55–0.8 m ahead.
  - The bar: at least 90 % of the jet's water lands ahead of the sea's 0.3 H crossing, with the level held at the throw.
- **The two bars ask the same thing.** The jet clears the sea's crossing only if the drawn crossing at touchdown is less than 0.55–0.8 m behind it. The seam is then about 0.42 of that gap: both run 4 and (b) read seam over gap at 0.42–0.43 [R].

### 3. Designs within rules 2 and 11

| Candidate | Momentum source | Join and landing | Risk | Build | Verdict |
|---|---|---|---|---|---|
| A. Rows land on the drawn, blended surface | Unchanged | No change to the join. The landing place moves shorter by the shelf | None found | Hours | **A correctness fix, not a join fix.** `ThrownLip.drawnSurface` blends by the course weight only (`src/wave/thrownLip/ThrownLip.ts:518-535`), so the rows pass through the visible floor and land under the sea. That is where the 26 energy-adding landings come from [C][R] |
| B. Scale the case by the sea's face pace | Unchanged | Froude similarity needs lengths ×k² with k = 1.09–1.29, so the case grows 1.18–1.66×. Its crest goes from 1.55 m to 1.8–2.6 m against the sea's 1.0–1.24 m. With rows on, it chases T6's own push | The vertical step grows | 1 day | No |
| C. A different release origin | Unchanged | From the sea's crest the rows start about 2.6 m further back. From the case's tip (spreading the first row over the bulge) the place and the underside gain 0.3–0.4 m; the join does not change | Low | Half a day | Only for the place and tube bars |
| D. Take the jet's water at the throw (today's held take) | The sea, as today | Removes about 0.27 m/s of the drift. Leaves about 0.4 m/s at the median and the whole per-station spread [R] | Low | 1 day | Fails the join |
| E. The drawn tube follows the sea again (reopens "Basilisk's pace") | Rings, then the thrust; each row's momentum +19 %, its energy +39 % | The join holds at the median (today 0.06 m), and the case's landing falls about 0.75 m ahead of the sea's crossing. But the rows must carry the frame's excess: +1.14 m/s at the median (1.03–1.43× the case, control a), up to about 1.3 C in the tail. Most of it is the anchor's capped chase (`ANCHOR_CONTINUITY.crestWide`, `src/wave/barrel/faceAnchor.ts:320`) | The lip's speed carries an anchor artefact. The run-2 loop returns if any row lands early | Half a day plus a run | Not within rule 11. This is option 1, which he declined |
| F. F2, a displaced root | Sourced kinematics | No seam by construction, but the water still returns into the sea's gentle face. The case lands about 1.35 m ahead of its crest at touchdown, while the sea's 0.3 H crossing stands about 4.5 m ahead of the sea's crest point at the throw | Tangling | 10–20 days | No |
| G. A steeper or slower sea face | — | §2: no sourced closure. Only F6, at 5–15× the cost | — | — | No |

**None exists.** The cause is §2 again. The sea's face is a gentle bore. At the median it runs 0.4–0.7 m/s faster than the case's steep lower face, and per station it swings by metres. A drawing held to the case lets the sea fill the tube's floor and catch the jet. A drawing that follows the sea leaves the measured rows behind. The hybrid hid the gentle face in the drawing, but not in the water.

### 4. Recommendation: stop T6 and keep the parts

- **Keep offline:** the release table and its tool (`docs/research/thrown-lip/tools/release_table.py`, `release-table.json`, `release-table.txt`). It is the only measured per-row launch. It also records two findings: the hold ends at 0.356 s on `big`, and the weak beds form no sheet before the jet first meets the face. The case's landing at the foot of its face (§2 of this addendum) belongs in the knowledge base, for the roller and where the plunge's white starts.
- **Keep and port, as its own round (his call):** the exact ledger and the thrust placement (`ThrownLip.take` and `thrust`, `src/wave/thrownLip/ThrownLip.ts:336`, `:415`). They would go into `PlungingLip.drawFromCrest`, where the momentum the rings cannot give is only counted today (`src/wave/PlungingLip.ts:674-675`). The thrown lip at the Canyon and the reef would then conserve water and horizontal momentum exactly. That changes the default game, so it goes behind a switch.
- **Keep as diagnostics:** the probe's join, seam and landing-split readers, with the level held at the throw. Their first use: read today's barrel's floor lift at 90 %.
- **Leave on the branch; do not merge:** `ThrownLip.ts` and the frame code (`CrashCurve.caseFrame`, `src/wave/barrel/crashCurve.ts:178`, `:479`, `:529`). With no rows, the frame alone turns a 0.06 m seam into 0.52 m.

### 5. For the owner

- **His question, plainly:** "The Basilisk tube now moves at its own pace, but the sea's face under it runs ahead. By the time the lip lands, the sea has filled the bottom half-metre of the tube, and the thrown water lands on that sea face instead of in front of it. If the tube follows the sea instead, the lip must fly faster than the case measured (about 19 % at the median). Do we stop T6 and keep its parts, or reopen the tube's pace for one more run?"
- **Recommendation:** stop T6. Keep the release table offline, and port the exact ledger to today's thrown lip as a separate round.
