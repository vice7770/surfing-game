# The water physics of a hybrid tube: a particle lip and tube on the live Boussinesq sea

Water-physics advisor notes for the Rapier tube study, 2026-11-30. Code read on origin/main 1a29a6c7. The owner's test
spot is the Canyon with `?canyonWaves=true` (version B), Big swell: Hs 2.4 m, Tp 14 s.

Tags: **[measured]** in nature or a flume. **[modelled]** the output of a simulation (a paper's, or our own Basilisk
runs, or our live sea's probes). **[code]** read in our code. **[inferred]** my reasoning, not sourced. "KB" means
`docs/research/water-physics/`. Repo paths are relative to the repo root. Nothing was run for these notes.

## 1. Basilisk: what it is, its role here, and why it does not run live

### Takeaway
Basilisk is Popinet's free solver for partial differential equations on adaptive Cartesian (quadtree and octree)
meshes. Our cases use its two-phase Navier–Stokes solver with a VOF interface. In this repo it is an offline 2D tool:
cases on the game's bed transects become a profile library, and the library becomes the swept barrel. It cannot run
live. One 2D plunge at our resolution takes about 3 hours of one M4 Pro core for a few seconds of wave, roughly 1,000
times slower than real time. Its GPU port has no adaptive grids and no surface tension yet.

### Cited Findings
- Basilisk is "a Free Software program for the solution of partial differential equations on adaptive Cartesian
  meshes", the successor of Gerris, by the same authors. A release note on its front page mentions "GPUs in 3D". —
  [basilisk.fr](http://basilisk.fr/)
- Its solvers include the centred Navier–Stokes solver, two-phase flows, VOF advection, surface tension, Saint-Venant,
  multilayer Saint-Venant, the layered (multilayer) hydrostatic and non-hydrostatic solver, and Green–Naghdi. —
  [basilisk.fr/src/README](http://basilisk.fr/src/README)
- The centred solver approximates "the incompressible, variable-density Navier–Stokes equations" with an approximate
  projection, a multigrid Poisson solve and a CFL-limited step (CFL 0.8). Its scheme is "close to that used in Gerris";
  it cites Popinet 2003 and 2009. — [centered.h](http://basilisk.fr/src/navier-stokes/centered.h)
- "The interface between the fluids is tracked with a Volume-Of-Fluid method." — [two-phase.h](http://basilisk.fr/src/two-phase.h)
- The multilayer solver is "a vertically-Lagrangian multilayer solver for free-surface flows": hydrostatic, with a
  non-hydrostatic extension, and one surface elevation η per column. Reference: Popinet, J. Comput. Phys. 418:109609
  (2020). — [layered/README](http://basilisk.fr/src/layered/README)
- The GPU port uses OpenGL 4.3 or newer with GLSL compute shaders. It supports "Only 2D and 3D Cartesian and Multigrid
  grids for now"; quadtrees and octrees are "more difficult"; "surface tension will not work yet". Apple graphics are
  not supported by its OpenGL path. It claims "speedups of one to two orders of magnitude" over CPUs. —
  [grid/gpu/grid.h](http://basilisk.fr/src/grid/gpu/grid.h)
- Our setup [code]: centred Navier–Stokes, two-phase, momentum-conserving VOF, surface tension, reduced gravity;
  Re 4×10⁴, Bond number 1000, density ratio 1/850. — KB `notes/round6-tube-profiles/tube-profiles.md:45-49`
- Our runs match Pick & Feddersen's published overturns once about 6 cells span the thrown lip; with 2–3 cells the
  tilt, the lip or the tube size come out wrong [modelled]. — KB `basilisk-profiles.md`
- The role, decided by the owner: the tube is "one surface swept along the crest from simulated 2D overturn profiles",
  from "our own Basilisk 2D runs on the game's bed transects" (2026-09-28). Route C2, "the whole breaking wave from the
  Basilisk library", was chosen on 2026-11-12. Every saved frame is resampled to 128 points with fixed landmarks. —
  KB `README.md`; `docs/research/wave-strategy-alternatives/README.md:34-38`; KB `basilisk-profiles.md`
- The setup file is GPL-3.0, as a derivative of Basilisk sandbox code. It is an offline tool that never ships. —
  `tools/basilisk/README.md`
- Cost [measured wall time of our model runs]: the four Canyon cases ran their level-13 phase (cells 4.1–5.0 cm) in
  9,565–13,838 s each, on one M4 Pro core. That phase starts at t = 26.5–30 s and the lips land at t = 32.0–36.3 s. —
  `docs/research/canyon-tube-runs/summary.json`, `docs/research/canyon-tube-runs/report.md`

### Inferences
- [inferred] About 11,600 s of wall time for roughly 6–10 s of wave is 1,000–2,000 times slower than real time, in 2D.
- [inferred] A 3D strip at 4–5 cm needs 400–500 cells along 20 m of crest. Even with adaptivity that is 10⁵–10⁶ times
  slower than real time. The GPU port would give at most its claimed 10–100×, and it lacks the adaptive tree and
  surface tension that our runs use. There is no browser or WebGPU target.
- [inferred] The multilayer solver is the fast part of Basilisk, but its surface is one height per column, like our
  Boussinesq sea. It cannot overturn. It is route D2 of the 2026-11-12 ranking ("No tube").
- [inferred] So Basilisk's right role is the one it has: an offline source of 2D shapes and velocities, and the ground
  truth for any live method, a particle layer included.

### Gaps
- I did not open Popinet 2003, 2009 or 2020 themselves, only the basilisk.fr pages that cite them. The layered page does
  not say in words that the surface is single-valued; I infer it from the layer formulation.
- Basilisk's GPU speed-up is its own claim; not checked.

## 2. Can the Canyon's waves make a tube, and where may a hand-over trigger?

### Takeaway
Not on the spilling arm. A spilling breaker has no barrel, so a particle lip thrown there would need speed the water
does not have: that is a hidden motor, and its shape would be authored. Version B's reef bowl is different. There the
bed makes the wave plunge at Medium and Big (ξb 0.52–0.64) over 20–30 m of crest, so a tube is real physics there. The
bowl is the only place a hand-over may trigger, and only where the local Iribarren number says "jet". The owner already
decided the bowl's tube is "off for now", with its transect fixed for Basilisk cases.

### Cited Findings
- The owner's version B: the up-coast peak peels into a reef bowl; "the bowl plunges over 15–25 m, with the tube off for
  now"; "its transect is fixed so that Basilisk tube cases can follow." His words: the wave "forms a tube". —
  `docs/research/canyon-b-2026-11-01/README.md:1-8`
- On the arm (u 0–55 m from the tip) the onsets have ξb 0.21–0.29, faces 14–21°, and ξb ≥ 0.5 in 0–7 % of them. On the
  bowl ξb is 0.52–0.64, faces 21–26°, and ξb ≥ 0.5 in 57–87 % [modelled, our live sea]. — same README, lines 20-25 and 150-157
- The plunging stretch is u 65–85 (20 m) at Medium and u 60–95 (25–30 m) at Big. Big breaks on the bowl 1.8–2.4 m deep.
  At Small the bowl spills, ξb 0.28–0.44 [modelled]. — same README, lines 158-172
- Today the bowl draws only the look-only spilling curl, 0.40 H tall over the bowl, against 0.23–0.25 H on the arm. —
  same README, lines 174-185
- [code] The breaker form is a jet for 0.4 ≤ ξ ≤ 2 and a roller below 0.4 (`src/wave/CrestKinematics.ts:28-31`;
  the readout's thresholds `src/wave/SwellReadout.ts:44-48`). The throw computes ξ = slope / √(H_b / L0) from the local
  bed slope (`src/wave/SurfZoneSimulation.ts:2707`).
- [code] The Canyon is a spilling spot, so no lip is ever thrown there, the bowl included
  (`src/wave/SurfZoneSimulation.ts:831`, `:2691-2695`). The swept barrel runs only at Padang Padang and the pool
  (`src/wave/SurfZoneSimulation.ts:911`).
- Surf-scale spillers still overturn a little: Pick & Feddersen's curl is 0.10–0.20 H² with a lip of about 0.05 H
  (Deike 2015). The owner chose a look-only curl for it, with no push on the rider. — KB `consult-log.md`, 2026-10-11 row
- The Canyon's face "does not reach 30° in 3 356 faces and cannot be made to by resolution" [modelled]. —
  `docs/research/wave-strategy-alternatives/c2-step5e.md:252-253`
- Earlier rulings: "Canyon: unswept (it spills; its curl is unresolvable)" (2026-10-01); Canyon C's scope "no tube"
  (2026-11-03). — KB `consult-log.md`

### Inferences
- [inferred] On the arm, a thrown lip or tube breaks Rule 2 twice. Its speed would come from no force with a reaction
  (a hidden motor), and its shape would come from whatever rule throws it (authored, against the realism decision). The
  most the arm may show is the small spilling curl it already draws.
- [inferred] A hand-over may trigger only where `breakerForm(ξ)` is "jet" and the column is on the bowl (u ≈ 60–95). A
  bar of ξ ≥ 0.5 fits the measured gap: the arm's medians never pass 0.29, the bowl's sit at 0.52–0.64. At Small there
  should be no tube.
- [inferred] The time should be the swept barrel's: Kennedy's onset plus a lag measured on a bowl Basilisk case. Do not
  trigger on crest speed in our solver (see section 3).
- The owner's calls: whether the bowl gets a tube now; whether the Canyon stops being a pure spilling spot for the bowl;
  and whether a particle tube may replace the decided swept surface (that reopens the 2026-09-28 tube-build decision).

### Gaps
- No Basilisk case exists yet on the bowl's 1:18 face. The nearest are the old 1:23 Canyon reef cases (`canyon23_a38`,
  Big's typical wave, H 3.55 m at the vertical face).

## 3. The hand-over at the breaking point: state, cut, sinks, and what is lost

### Takeaway
At the throw, real crest water moves at about 0.8 of the crest speed, and breaking starts at B = U/C ≈ 0.84–0.86. Our
sea's crest water carries only about 0.3–0.55 of the crest speed, and at onset the crest is already in shallow-water
mode, with no vertical velocity profile at all. So a crest cap handed to particles has 15–50 % of the real crest's
kinetic energy, and it stands on a 21–26° face instead of a vertical wall. It cannot plunge by itself. The coastal
couplings that worked handed over seaward of breaking, through a vertical full-depth interface. The graphics couplings
that hand over at the crest tuned the particles' speed by hand. Our `PlungingLip` already has the right ledger for the
sinks.

### Cited Findings
- **The physical onset.** Breaking starts when 0.85 < B_x < 0.86, with B_x = u_x / c_x at the free surface, for 2D and 3D,
  deep and intermediate water [modelled, fully nonlinear potential flow]. — [Barthelemy et al. 2018 (arXiv 1508.06002)](https://arxiv.org/pdf/1508.06002)
- In the lab, B_x = U_s / C "was found to be 0.840 ± 0.016"; wind raised it by 2 % [measured]. —
  [Saket et al., arXiv 1508.07702](https://arxiv.org/abs/1508.07702)
- B ≈ 0.85 extends to all depths, including waves shoaling on a plane beach, as a precursor "for use in wave-resolving
  models that cannot intrinsically detect the onset of wave breaking" [modelled, LES/VOF and potential flow]. —
  [Derakhti et al. 2020 (arXiv 1911.06896)](https://arxiv.org/pdf/1911.06896)
- In a Madsen–Sørensen Boussinesq model the surface Froude criterion Fr_s = u_s / c_b defaults to 1. It had to be
  lowered to 0.75 "to compensate for the shoaling behaviour" of the model; that gave the break time within 0.1 % on a
  1:35 slope [modelled]. — [Bacigaluppi et al. 2019 (arXiv 1902.03021)](https://arxiv.org/pdf/1902.03021)
- **Our own Basilisk cases** [modelled]: the crest water's share of the wave speed is about 0.6 at 0.7 s before the
  throw and about 0.8 at the throw (pool cases, levels 13 and 14). The old Canyon case runs 0.75 → 0.85. The fastest
  water reaches the wave speed at +0.00 to +0.08 s. Water 45 cm under the crest runs 9–15 % slower than the surface. —
  `docs/research/pool-lip-and-flow-2026-11-13.md:229-245`
- **Our sea.** On Padang's Small swell the depth-averaged velocity at crests had medians of 0.13–0.38 of the crest speed,
  breaking or not [modelled, our probe]. Rebuilt at the surface it gains only about (2/3)(kH)², so about 0.3–0.55
  [inferred in the KB]. The crest-speed trigger was withdrawn on 2026-09-30 for this reason. — KB `breaking.md`
- [code] "The depth-averaged water cannot give the crest's speed: at a breaking crest it moves at about half of it." —
  `src/wave/CrestKinematics.ts:60-61`
- [code] The sea switches to shallow water where the surface stands 0.8 of the still depth above it
  (`src/wave/BoussinesqSolver.ts:10-11`). At Kennedy's onset "the crest already stands past the shallow-water switch
  (η/d ≈ 0.9)", and the onset fires 2.2–2.8 √(h0/g) before the Navier–Stokes face goes vertical (Padang). — KB
  `swept-barrel-build.md`
- The sea and the Basilisk case agree best in height 1–1.6 s before the throw, but not in slope: case 24–31°, sea 13–18°;
  at the throw case 64–90°, sea 18° [modelled]. — `docs/research/wave-strategy-alternatives/README.md:41-47`
- **Graphics couplings at the crest.** O'Brien & Hodgins (1995) make particles where the surface rises faster than a
  threshold (2.0–2.5 m/s in their images), take each particle's volume from its column, let them fly without
  interacting, and add the volume back to the column that absorbs them. — [O'Brien & Hodgins 1995 (arXiv 2302.06087)](https://arxiv.org/pdf/2302.06087)
- Thürey et al. (2007) detect steep fronts, spawn connected particle sheets, and set the sheet speed to
  u_s = (1 + p_v g (H(x) − H_i)) u_l, with p_v "a parameter to control the strength". The sheets fly ballistically. On
  landing they push the height field down by p_m. "We do not explicitly transport fluid with the wave patches, as a
  modification of the height field along the wave front would distort its motion", which "leads to noise" unless very
  smooth. Their breakers start from pulses 3/2 of the water depth. 160k–200k cells ran at 40–75 fps. —
  [Thürey et al. 2007](https://matthias-research.github.io/pages/publications/breakingWaves.pdf)
- Chentanez, Müller & Kim (2014) put PBF or SPH particles near the surface over a 3D grid, inside a shallow-water height
  field. Velocities blend from grid to particle over bands of 1–6 cells; the height field is blended toward the 3D
  columns. Their own words: the coupling "does not model a true physical process" and its parameters "need to be tuned".
  On a GTX 780 Ti, 112k–118k particles cost 15–30 ms, the 64³ grid 9 ms and the coupling 5 ms a frame. 180k particles
  stood in for 1.9M. — [Chentanez, Müller & Kim 2014](https://matthias-research.github.io/pages/publications/hybridsim_preprinted.pdf)
- Chentanez & Müller (2011) solve full 3D Euler on tall cells under a band of cubic cells near the surface, above 30 fps,
  because height fields lose "splashes and overturning waves". — [Chentanez & Müller 2011](https://matthias-research.github.io/pages/publications/tallCells.pdf)
- **Coastal couplings.** SPHysics–FUNWAVE: a column of SPH boundary particles moves with the adjacent Boussinesq
  velocities (a wavemaker); the SPH side returns u at z_α and η (the highest particle) across an overlap zone. The only
  test was a solitary wave (a = 0.15 m on 0.5 m) at constant depth, no breaking, 5,103 particles, dt ≈ 10⁻⁴ s. Agreement
  was better before the wall reflection than after. A tensile-instability correction was needed. —
  [Narayanaswamy et al. 2010](https://ephyslab.uvigo.es/publica/documents/file_7Narayanaswamy_et_al_2010_JHR_SI.pdf)
- SWASH–DualSPHysics: one-way. SWASH's layer velocities drive a moving boundary of SPH particles placed where the bed is
  still flat. Linear interpolation of the layer velocities gave "a broken piston", so the velocities had to be smoothed.
  2D SPH at 2 cm: 232,792 particles, 4.4 h for 100 s on a GTX 680; at 1 / 0.5 / 0.25 cm, 1.41 / 22 / 163 h. —
  [Altomare et al. 2014 (ICCE)](https://icce-ojs-tamu.tdl.org/icce/article/download/7587/pdf_984/31619);
  [Domínguez et al. 2014](https://www.vliz.be/imisdocs/publications/ocrd/59/257459.pdf)
- OceanWave3D–DualSPHysics: two-way, through open boundaries filled with buffer particles; the wave model's velocities
  and elevation are imposed at the inlet, and "2-way coupling is applied to calculate velocity corrections". —
  [Verbrugghe et al. 2018 (ICCE slides)](https://icce-ojs-tamu.tdl.org/icce/article/download/8556/7972/33640)
- SWASH–DualSPHysics on a fringing reef: SWASH carried the waves to the fore-reef and SPH covered from just seaward of the
  break point to the shore; the SPH model "was able to accurately reproduce the complex free surface deformations during
  plunging breaking". — [Lowe et al. 2022 (USGS record)](https://www.usgs.gov/publications/smoothed-particle-hydrodynamics-simulations-reef-surf-zone-processes-driven-plunging)
- **Our own ledger** [code]: `PlungingLip` takes jet water from the wave's upper half within 2 H of the crest, tapered
  by 1 − (d / 2H)², at most a 0.2 share of each cell; it takes the jet's momentum from the forward-moving upper half,
  nearest first; and it counts starved throws and momentum clamps (`src/wave/PlungingLip.ts:100`, `:387-396`,
  `:403-412`, `:600-690`). Taking jet momentum from the water once ran the Reef's Big swell away
  (`src/wave/CrestKinematics.ts:11-15`).

### Inferences
- [inferred] Kinetic energy goes with speed squared: (0.3–0.55 / 0.8)² = 0.14–0.47. A crest cap seeded from our sea's
  state has 15–50 % of the energy the real crest water has at the throw. Given nothing more, it will not plunge; at most
  it slumps or spills. This matches the repo's 2D particle test, which needed a 1.5× start push to plunge at all.
- [inferred] Under Rule 2 the missing speed may not be added by a factor (Thürey's p_v, our test's 1.5×). It must come
  from a force with a reaction. In nature that force is the pressure under a steepening, shoaling wave. A particle
  solver can only make it if its water contains the shoaling: full depth, starting about 1–1.6 s of crest travel
  (about 7–11 m at c ≈ 6.5–7 m/s) seaward of the throw. That is the coastal set-up, not a crest cap.
- [inferred] The other honest source is our own Basilisk velocity frames for the matching case. Then the particles are a
  live continuation of the library: route A in particle form, not a new route.
- [inferred] Which state to read: the solver's h and flux P in the window, and its surface rise rate for timing. Do not
  read B from our sea: the consult log already withdrew the crest-speed trigger. Read B only offline, on Basilisk cases,
  to measure the lag and the state at hand-over.
- [inferred] Where to cut. For a tube, a vertical plane parallel to the crest, seaward of the break, full depth, moving
  with the peel (the coastal practice). A horizontal cut through the crest (the graphics practice) leaves the face, and
  so the tube's wall, in the height field, which holds 21–26° on the bowl.
- [inferred] The sinks, for each cell i in the window: remove ΔV_i = s w_i (η_i − z_cut) A_i and the momentum of that
  same water, ρ s w_i A_i ∫ u_i(z) dz from z_cut to η_i. In shallow-water mode u(z) is uniform, P_i / h_i. Give the
  particles exactly that mass and momentum. Spread the removal over several steps and over the window, as Thürey warns.
  Keep a floor on the remaining depth, because thin drained cells next to wet ones are where our implicit recovery blows
  up (KB `solver-stability.md`). Turn off Kennedy's eddy viscosity for water that is now particles, or its energy is
  dissipated twice.
- [inferred] What is lost: the shear (surface 9–15 % faster than 45 cm down), the non-hydrostatic pressure under the
  crest, the crest's true curvature (our cells are 1 m; the crest is about 0.1 H across at the throw), and along the
  crest the 1 m staircase on oblique crests that the displaced-surface prototype showed.

### Gaps
- I could not open Kassiotis et al. 2011 (HAL's bot wall), Verbrugghe et al. 2018 in Coastal Engineering (publisher
  redirect), or Altomare et al. 2015 in Coastal Engineering Journal (403). For the SWASH–SPH and OceanWave3D–SPH lines I
  used the ICCE and IAHR versions and the workshop slides.
- No source I opened validates a horizontal crest-cap hand-over from a depth-averaged model to particles for a plunging
  breaker. The 0.3–0.55 figure is the KB's inference plus a Padang probe; nobody has measured it at the Canyon bowl.

## 4. Rejoining: landing particles back into the sheet, foam and air, no seam and no energy gain

### Takeaway
A landing particle must give its volume and horizontal momentum to the cell it lands in. Its vertical momentum goes to
turbulence, and its impact energy to aeration and foam. A momentum-conserving deposit is an inelastic merge, so it can
never add kinetic energy. Our `PlungingLip` and the landing hooks already do all of this. The real risks are a visible
band where a 3–10 cm particle surface meets the 1 m sheet, and energy added by tuning terms.

### Cited Findings
- [code] A landing parcel returns its volume and horizontal momentum to the cell; a hard landing re-throws 30 % as
  splash-up at 0.6 and 0.8 of the impact speed, up and on; vertical momentum is lost; a thick sheet is spread along its
  travel (`src/wave/PlungingLip.ts:26`, `:1217-1270`). A jet that never plunged goes back to its crest with the momentum
  it took (`src/wave/PlungingLip.ts:880-915`). A collapsing tube's trapped air: half escapes as spray
  (`src/wave/PlungingLip.ts:27-34`).
- [code] Each landing feeds `foam.addSplash`, `aeration.addPlunge` with the energy ½ ρ V |v|² and a depth set by the
  fall, `holdPlunge` (the landing zone stays shallow-water for a while), and the tube's air to `aeration.addAir`
  (`src/wave/SurfZoneSimulation.ts:1859-1880`).
- O'Brien & Hodgins: "the volume of each particle is added to the column that absorbed it". —
  [O'Brien & Hodgins 1995](https://arxiv.org/pdf/2302.06087)
- Thürey et al.: on landing the height field is pushed down by p_m and its eight neighbours raised by p_m / 8; mass
  transport is left to "future research". — [Thürey et al. 2007](https://matthias-research.github.io/pages/publications/breakingWaves.pdf)
- Chentanez et al. blend in bands 1–6 cells wide, and leave the height field's velocities unchanged by the 3D side. —
  [Chentanez, Müller & Kim 2014](https://matthias-research.github.io/pages/publications/hybridsim_preprinted.pdf)
- In SPH, "the initial plunging jet then triggers a sequence of splash-up events" that run into the inner surf zone
  [modelled, validated against a flume]. — [Lowe et al. 2019 (arXiv 2002.00827)](https://arxiv.org/pdf/2002.00827)
- A falling jet holds essentially no air. Entrainment happens at impact; the cavity under the jet holds 62–74 % of the
  wave's air; the plume's mean void fraction peaks at 17.5 % (plunging). The slice is clear until its own touchdown,
  then white. — KB `lip-thickness-and-foam-2026-11-13.md`

### Inferences
- [inferred] No kinetic-energy gain: merging mass Δm with momentum Δp into a column (m, p) gives
  (p + Δp)² / 2(m + Δm) ≤ p²/2m + Δp²/2Δm for any values (convexity). So momentum-conserving deposits are safe. The
  energy leaves as the vertical part (to aeration) and the merge loss (turbulence). Potential energy is safe too if the
  water is added at the landing point's own surface.
- [inferred] Energy can be gained only by terms that are not forces with reactions: a start push, PBF's vorticity
  confinement (section 6), or a particle solver less damped than the eddy viscosity it replaced. Log the total energy
  of sheet plus particles at every exchange; it must never rise.
- [inferred] The seam: reuse the swept barrel's plan. Pin the particle surface's edge to the height field as drawn, cut a
  hole in the water mesh under the particle footprint, and dither the overlap (KB `swept-barrel-build.md`). Under the
  "One water" decision, the surface the rider hits must be the one drawn, so the particle surface itself must be both.
- [inferred] A landing sheet 0.2–0.4 m thick dropped into one 1 m cell is a pulse the sea radiates as spurious ripples.
  Spread it along the travel, as `land` does now, and keep the plunge zone in shallow-water mode.

### Gaps
- No source I opened measures a visible seam between a particle surface and a height field. Chentanez et al. show none
  in their whale scene but give no metric.

## 5. Resolution and count

### Takeaway
On a 2–2.5 m wave the lip is about 4 cm thick at the tip and 0.16–0.37 m in the middle of the sheet. Six particles across
the middle (our Basilisk rule for cells) needs about 3–6 cm spacing. The water that must be particles depends on the
role. A jet-only layer is 0.12–0.19 H² per metre of crest. A layer that can also make the tube's wall and its own
speed is a full-depth slab of 60–75 m² per metre. A 20 m strip then needs 0.1–0.9 million particles for the jet alone,
and 1–12 million for a slab that can plunge by itself. The repo's 2D test failed because 0.25 m cells put about one
cell across the lip, and the coarse grid lost the wave's energy.

### Cited Findings
- On the pool's wave of about 2 m (its 0.610 m² of jet water is 0.158 H², so H ≈ 2.0 m [inferred]), at matched times, the mid-sheet is 0.155–0.366 m (level 13) and 0.162–0.252 m (level 14); the
  tip at 0.1 s is 0.041 m (level 13 gave 0.040 m) [modelled]. — `docs/research/pool-lip-and-flow-2026-11-13.md:44-51`, `:92-100`
- Nine C2 pool cases at stage 0.4: the mid-sheet is 0.061–0.197 H, set by the bed slope, not A0 [modelled]. — same file, lines 117-142
- Jet water at touchdown: 0.012–0.266 H² (Pick & Feddersen); 0.158–0.185 H² in our pool library [modelled]. — KB
  `lip-thickness-and-foam-2026-11-13.md`
- The old Canyon cases: Big's jets are 0.042–0.134 H² at H 3.3–4.0 m, open 0.86–1.06 s from the vertical face to
  touchdown; the Medium-sets case `canyon23_a29` had only 1.6 cells across its lip, "a lower bound, a curl"
  [modelled]. — `docs/research/canyon-tube-runs/report.md`; KB `consult-log.md` 2026-10-22
- On a steady peel the open curl spans about 1.3–3.5 H / tan α of crest. — KB `swept-barrel-build.md`. Version B's arm
  and bowl peel at 32° [modelled]. — KB `consult-log.md`, the Canyon B row
- The repo's 2D test (APIC, 1:19 bed, H 3.6 m solitary wave on 7 m): at 0.25 m cells (48k particles) it plunged 0.8 s
  late and 8.6 m further in, with a crest 4.3 m against 3.1 m, a stubby jet and a small cavity. It needed its start
  velocity boosted 1.5×. At 0.10 m (303k particles) it threw a thin far-reaching jet and a tube of about 6 m², at 33.5 s
  of CPU per simulated second for one slice [modelled, measured cost]. — KB `notes/round7-wave-methods/C-report.md`;
  KB `wave-methods.md`
- SPH practice: spacing at most a tenth of the wave height "to minimize non-physical wave dissipation"; Lowe et al. saw
  little gain below 5 mm on 0.125 m waves (H / dp ≈ 25) and used 2 mm: 1.22 million 2D particles, 63 h for 360 s on a
  Tesla P100 [modelled, validated]. — [Lowe et al. 2019](https://arxiv.org/pdf/2002.00827)

**Particles across the lip** [inferred from the modelled thicknesses above, H ≈ 2 m]:

| Spacing | Tip (0.04 m) | Mid-sheet (0.16–0.37 m) |
|---|---|---|
| 25 cm (the repo's test) | 0.2 | 0.6–1.5 |
| 10 cm | 0.4 | 1.6–3.7 |
| 5 cm | 0.8 | 3.2–7.4 |
| 3 cm | 1.3 | 5.3–12.3 |

**Counts** [inferred]. Z1 is the jet only (0.12–0.19 H², from our cases). Z2 is a crest cap: the upper half of the wave
within about 2 H of the crest, the same window `drawFromCrest` uses (about 0.6 H², inferred). Z3 is a full-depth slab
on the bowl: about 25–30 m across shore by 2–2.5 m of water, 60–75 m². 2D is per slice; 3D is a strip along the crest.

| Zone, H | Spacing | 2D slice | 10 m strip | 20 m strip |
|---|---|---|---|---|
| Z1, 2.0 m | 10 / 5 / 3 cm | 48–76 / 192–304 / 533–844 | 4.8–7.6k / 38–61k / 178–281k | 9.6–15k / 77–122k / 356–563k |
| Z1, 2.5 m | 10 / 5 / 3 cm | 75–119 / 300–475 / 833–1,319 | 7.5–12k / 60–95k / 278–440k | 15–24k / 120–190k / 556–880k |
| Z2, 2.0 m | 10 / 5 / 3 cm | 240 / 960 / 2,667 | 24k / 192k / 889k | 48k / 384k / 1.78M |
| Z2, 2.5 m | 10 / 5 / 3 cm | 375 / 1,500 / 4,167 | 38k / 300k / 1.39M | 75k / 600k / 2.78M |
| Z3 (60–75 m²) | 10 / 5 / 3 cm | 6–7.5k / 24–30k / 67–83k | 0.6–0.75M / 4.8–6M / 22–28M | 1.2–1.5M / 9.6–12M / 44–56M |

**Substeps per 1/60 s frame** [inferred]: an advective CFL of 0.4 at 10 m/s gives 4 / 8 / 14 at 10 / 5 / 3 cm (PBF,
DFSPH, FLIP). Weakly compressible SPH with a 100 m/s sound speed gives about 70 / 140 / 235. Weakly compressible MPM with
a 30 m/s sound speed gives about 17 / 33 / 56.

### Inferences
- [inferred] A 10 m strip covers the open tube (1.3–3.5 H / tan 32° = 4–14 m). But a particle lives from the throw to its
  splash for 1.5–2 s, while the peel runs about 13 m/s. So the strip must hold about 20–30 m to let every particle land.
  That is the whole plunging stretch of the bowl (20–30 m).
- [inferred] Throughput on 2013–14 desktop GPUs was about 10k–30k particle-substeps per millisecond (PBF on a GTX 680:
  128k particles, 2 substeps, 8.4 ms; Chentanez on a GTX 780 Ti: 15k per ms; sources in section 6). At 5 cm with about
  8 substeps, Z1 over 20 m (120–190k) is 30–100 ms a frame; Z2 over 20 m (600k) is 160–320 ms; Z3 is seconds. The M4
  Pro's own numbers are for the benchmark researcher.
- [inferred] Why the repo's test failed: at 0.25 m the lip had 0.6–1.5 cells across, so it could not stay thin; and a
  coarse particle–grid transfer lost the wave's height before it broke, so it needed the 1.5× push. Both faults shrink
  only near 0.10 m or finer, as its own fine run shows.

### Gaps
- Z2's 0.6 H² and Z3's 60–75 m² are my estimates, not measured on the bowl.
- I found no convergence study of jet thickness against particle spacing for any particle method.

## 6. Which particle method for a plunging lip

### Takeaway
None of SPH, PBF, MPM or FLIP has been shown to hold a thin, coherent plunging lip at real-time spacing on a surf-size
wave. Weakly compressible SPH is validated for plunging breakers, but at millimetre spacing and hundreds of times
slower than real time. PBF is real-time, but it damps, and its fixes add energy and cohesion that are not forces with
reactions. MLS-MPM is the cheapest on a GPU (no neighbour search) and runs about 100k particles in browsers, but it
smooths at coarse grids, and I found no breaking-wave validation. Our ballistic parcels are right for the flight, where
the jet is nearly in free fall, and wrong only at launch and impact.

### Cited Findings
- **SPH (weakly compressible).** DualSPHysics reproduced spilling and plunging breakers on a 1:35 beach (Ting & Kirby)
  and on a reef: wave heights, setup, currents and turbulence, with 2 mm spacing, "using a fixed set of numerical
  parameters" [modelled, validated]. WCSPH "can require using very small numerical time steps". —
  [Lowe et al. 2019](https://arxiv.org/pdf/2002.00827); [Lowe et al. 2022](https://www.usgs.gov/publications/smoothed-particle-hydrodynamics-simulations-reef-surf-zone-processes-driven-plunging)
- Its kernels suffer "tensile instability ... which could potentially result in particle clumping or explosion";
  SPHysics used Monaghan's correction. — [Narayanaswamy et al. 2010](https://ephyslab.uvigo.es/publica/documents/file_7Narayanaswamy_et_al_2010_JHR_SI.pdf)
- Cost: 2D, 233k particles at 2 cm: 4.4 h for 100 s (GTX 680), about 160× slower than real time; 764k at 0.5 cm: 22 h. —
  [Altomare et al. 2014](https://icce-ojs-tamu.tdl.org/icce/article/download/7587/pdf_984/31619)
- **PBF.** Real-time: 128k particles, 2 substeps, 3 iterations, 4.2 ms per substep; 100k at 4 substeps 4.3 ms; 80k with
  10 iterations 7.8 ms (GTX 680). "Position based methods introduce additional damping"; vorticity confinement is
  used "to replace lost energy". An artificial pressure term against clumping "creates surface tension", a
  "non-physical artifact" with a trade-off. — [Macklin & Müller 2013](https://matthias-research.github.io/pages/publications/pbf_sig_preprint.pdf)
- PBF in a hybrid: 112k–118k particles cost 15–30 ms a frame on a GTX 780 Ti; 1.1 million particles alone cost 297 ms. —
  [Chentanez, Müller & Kim 2014](https://matthias-research.github.io/pages/publications/hybridsim_preprinted.pdf)
- **MLS-MPM.** About 2× faster than classic MPM with "almost identical visual results". Particles exchange data with
  grid nodes over their whole kernel support, which "naturally causes velocity field smoothing", more so in MPM than in
  FLIP. — [Hu et al. 2018](https://yuanming.taichi.graphics/publication/2018-mlsmpm/mls-mpm-cpic.pdf)
- In WebGPU, MLS-MPM ran "~100,000 particles on integrated graphics" and "~300,000 particles on decent GPUs", with 2
  steps a frame; its author warns "this is a bit too large timestep so occasionally the simulation explodes". The SPH
  version reached "30,000 at best on integrated graphics". — [WebGPU-Ocean README](https://github.com/matsuoka-601/WebGPU-Ocean)
- **APIC (our test).** Stubby, late lip at 0.25 m; a good jet only at 0.10 m (section 5). — KB `notes/round7-wave-methods/C-report.md`
- **Ballistic parcels (today).** Strips of parcels, mass and momentum exactly booked (`src/wave/PlungingLip.ts:387-396`).
  The falling lip is close to free fall (Drazen et al. 2008); our library's tips fall at 0.58–0.71 g [modelled]. — KB
  `consult-log.md`, 2026-10-20 row

### Inferences
- [inferred] For a thin lip at coarse spacing I rank FLIP/APIC (a grid pressure solve, least damping) above PBF and
  weakly compressible MPM, and WCSPH last (thin sheets lose kernel support and clump). For GPU cost, MLS-MPM is cheapest,
  then PBF.
- [inferred] Rule 2 cuts against PBF's two fixes: vorticity confinement adds energy with no reaction, and the artificial
  pressure adds cohesion at the particle scale. At 5 cm that cohesion acts like a lab-scale Bond number (order 10³). Our
  own runs suggest that matters: the Bo-1000 lip was 20–45 % thicker than the Bo-4000 one after 0.3 s, though the grid
  level changed too, so that reading is provisional (`docs/research/pool-lip-and-flow-2026-11-13.md`, section 1).
- [inferred] Weakly compressible MPM with a game-size sound speed (30 m/s against 10 m/s water) runs at a Mach number
  near 0.3, so the water compresses by several per cent: a springy wave.
- [inferred] A pressure-solving fluid pays most of its cost during the flight, which is nearly ballistic. Its value is at
  the launch (which needs full depth, section 3) and at the impact and splash-up, where our parcels are crude.
- [inferred] "One water" online: the lip, the tube and anything collided must match exactly between players. A GPU
  particle fluid is chaotic; float sums in a different order, or a different GPU, will grow into different lips within
  a wave. A particle tube must be deterministic across machines, or be run on one machine and streamed. That is the
  owner's call and a question for the networking side.

### Gaps
- I found no MLS-MPM or PBF validation against a plunging breaker; a search found none.
- I could not open Dalrymple & Rogers 2006 (403) or Ando & Tsuruno 2011 on keeping sheets in particle fluids (403).
- I did not check WGSL's atomic types against the spec in this session; the determinism point is reasoned.

## 7. Does anything change the 2026-11-12 verdict on D3?

### Takeaway
No, not for the tube. The verdict was "Not an option": "a stubby, late lip at 0.25 m cells", 2–4 ms per section, and a
whole crest far beyond 60 fps. Today's WebGPU MLS-MPM can afford a jet-only layer at 5 cm over 10–20 m (60k–190k
particles). But a jet-only layer has neither the tube's wall nor the crest's speed, and it plunges only with a push
(Rule 2) or with Basilisk's velocities (then it is the library route). A layer that can make a tube by itself is a
full-depth slab of 1–12 million particles over 20 m. That is one to two orders of magnitude beyond what the browser
demos run. One thing is new and useful: particles fit well after touchdown, where the KB already plans them.

### Cited Findings
- The D3 ruling: "Our own 2D-slice test cost 2-4 ms per section (M4, provisional) and gave a stubby, late lip at 0.25 m
  cells ... Not an option." — `docs/research/wave-strategy-alternatives/README.md:19`, `:97-98`
- The decided after-touchdown plan: "The library's tube ends at touchdown and blends into the roller on the same loft,
  and droplets and bubbles go to the particle layer." — KB `basilisk-profiles.md`, decision 4
- Browser MLS-MPM: about 100k particles on integrated graphics, 300k on decent GPUs. —
  [WebGPU-Ocean README](https://github.com/matsuoka-601/WebGPU-Ocean)
- Our sea's faces stay near 17° once breaking runs, and the bowl's onsets peak at 21–26°. — KB `breaking.md`;
  `docs/research/canyon-b-2026-11-01/README.md:20-25`

### Inferences
- [inferred] "Only at the end section" does help the count: the bowl's plunge is 20–30 m long, so a strip that size is
  the whole job, not a whole beach. It does not help the physics: the strip still needs the wall and the speed.
- [inferred] "Not piecing a wave together" does not hold. A particle layer on the sea is still two waters with a seam:
  where the particles leave the height field and where they return. It moves the seam; it does not remove it.
- [inferred] What I would rank, by look against cost:
  1. Turn on the decided swept barrel at the bowl, from a new Basilisk case on its 1:18 transect. It gives the wall,
     the thin lip and the right clock, for well under 1 ms; the bowl's transect was fixed for exactly this.
  2. From touchdown on, hand the lip's water to particles (any engine), with the case's own velocities at touchdown:
     the pour, the splash-up, the pile. About 10⁴–10⁵ particles at 5–10 cm; they land through today's ledger and
     hooks (section 4). This is the owner's idea where particles are physical.
  3. Only if the owner wants the live particle tube itself: the 2D test of section 8 first.
- The owner's calls: reopening the tube-build decision; "One water" online for a particle lip; whether the cost is
  acceptable (performance is measured, never a gate).

### Gaps
- No M4 Pro or browser timing of a particle strip exists in the repo; the benchmark researcher has those.

## 8. The smallest test that would prove or kill the idea

### Takeaway
A 2D test, against our own Basilisk cases, in three arms. Arm A is the owner's hybrid as stated: our sea's crest
handed to particles, with no push. Arm B gives the same particles Basilisk's own state at the hand-over. Arm C is a
full-depth particle slab fed by our sea from 1.6 s before the throw. Run each at 10, 5 and 3 cm and compare the lip
with the case. If A plunges right at 5 cm or coarser, the idea lives. If only B passes, the tube needs the library. If
only C passes, it is D3 again.

### Cited Findings
- Ground truth with velocity frames exists: the pool's `knee big` and `kneeface big` at level 14, the pool cases at
  level 13, and an old Canyon case at level 13 (the crest-water table) [modelled]. —
  `docs/research/pool-lip-and-flow-2026-11-13.md:229-245`; `docs/research/canyon-tube-runs/report.md`
- Existing bars to reuse: Basilisk validation tolerances ±0.05 in area per H², ±0.1 in width ÷ length, ±5° tilt (KB
  `basilisk-profiles.md`); the D4 test's "lip path against case big: within 0.1 s and 0.3 m" and a face held at 60° for
  0.5 s (`docs/research/wave-strategy-alternatives/README.md:125`); jet water at touchdown 0.10–0.22 H²
  (`docs/research/pool-lip-and-flow-2026-11-13.md:100`); the crest water's share of the wave speed, about 0.6 at
  −0.7 s and 0.8 at the throw (same file, section 5).
- The coarse APIC run missed by 0.8 s and 8.6 m and needed a 1.5× push; that is the failure to beat. — KB
  `notes/round7-wave-methods/C-report.md`

### Inferences
- [inferred] **Set-up.** One cross-shore slice on the case's own bed and wave. Our Boussinesq sea on the matching 1D
  transect (1 m cells, B = 1/15, Kennedy breaking, the 0.8 switch), as the swept barrel already does for its join rows.
  One particle solver (APIC or MLS-MPM first: the cheapest on a GPU, and our 2D code was APIC). Landings return through
  `PlungingLip`'s rules.
  - **A (the idea as asked):** at Kennedy's onset, hand the crest cap (Z2) over with the sea's own h and P; no push.
  - **B (sourced state):** the same cap, but seeded from the case's VOF and velocity frame at the same time before the
    throw (−0.7 s and 0 s).
  - **C (coastal style):** full depth, from a vertical plane 1.6 s of crest travel seaward of the throw, its inflow
    driven by the sea's velocities like a wavemaker; the sea keeps everything seaward.
- [inferred] **Pass bars**, at matched time from the vertical face:
  - face goes vertical within 0.1 s and 0.3 m of the case, and the face holds 60° or more for 0.5 s;
  - lip tip path to touchdown within 0.1 s and 0.3 m;
  - jet water at touchdown within ±0.05 H² of the case (and inside 0.10–0.22 H²);
  - tube area within ±0.05 H², width ÷ length within ±0.1, tilt within ±5°;
  - mid-sheet thickness at stage 0.4 within ±25 % of the case;
  - crest water within 0.05 of the case's 0.6 (−0.7 s) and 0.8 (the throw);
  - total water conserved within 0.1 % over the run; total mechanical energy never rises at a hand-over or a landing;
  - no push, no fitted gravity, no confinement term anywhere (Rule 2).
- [inferred] **Cost, measured, not a gate:** ms per simulated second per slice at each spacing, and the projected 3D
  count for a 20 m strip at the coarsest passing spacing (section 5 table).
- [inferred] **Reading:**
  - A passes at 5 cm or coarser: the idea lives; build a 3D strip on the bowl next.
  - Only B passes: particles can carry a lip but our sea cannot start it; use the swept barrel to touchdown and
    particles after (section 7, item 2).
  - Only C passes: physics needs the full-depth slab, so 1–12 million particles over 20 m; D3 stands.
  - Nothing passes at 3 cm: particles cannot hold this lip at any real-time spacing; close the idea.
- [inferred] My prediction: A fails (late or no plunge), B passes at 3–5 cm, C passes at 3–5 cm. Prove me wrong with A.
- [inferred] It is cheap: 2D slabs at 3 cm are under 100k particles, minutes per run on a CPU, with no game process. A
  bowl-specific Basilisk case would take one M4 core about 3–4 h (the Canyon precedent). Whether and when to run it is
  the owner's call.

### Gaps
- No bowl (1:18) case exists; the first run could use the pool level-14 cases and the old Canyon case.
- The 2D test cannot show along-crest effects (the peel, the 1 m staircase, the strip's ends); a 3D strip test would
  follow only if A or B passes.
