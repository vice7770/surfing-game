# Particles acting on the surfer: how a particle lip and tube should push the board and rider (rule 2), and whether it stays stable

Water-physics advisor notes for the Rapier tube-layer study, 2026-11-30. Read-only. No game process was run. Code is cited on `origin/main` 1a29a6c7 as `path:line`. Tags: **[M]** measured, **[Mod]** modelled (a simulation), **[S]** read through a secondary source, **[I]** inferred by me (arithmetic or reasoning), **[P]** provisional in the repo. Wave: H = 2–2.5 m, plunging, reef or steep beach, no wind unless said.

## 1. What a real lip and tube do to a surfer on a 2–2.5 m wave

### Takeaway
Nobody has measured a lip hitting a surfer. Built from measured jet sizes and speeds, a lip that lands squarely on a rider gives about 10–440 N·s (central case about 100 N·s) in 0.05–0.15 s. A standing rider is pushed off balance by about 13–34 N·s toward toes or heels. So a square hit knocks the rider down (3–8 times the threshold). A curtain that grazes the back for a tenth of a second is near the threshold to 4 times over it. A lip that passes behind does nothing until the splash, the foam ball and the spit arrive. What the player must feel is the **impulse** (momentum). Peak pressure does not matter, and the water's **weight** is only about 4 % of its push.

### Cited Findings
- The lip leaves the crest at 1.1–1.3 times the crest speed C and falls close to free fall [M] — [correct-shape.md:16](../../water-physics/correct-shape.md) (Erinin 2023; Drazen 2008).
- Plunging breakers break at H/h 0.7–0.8 [M] — [correct-shape.md:15](../../water-physics/correct-shape.md) (Carini 2019).
- In three lab plungers the jet hit the water at 2.0 m/s while the crest moved at 1.3 m/s, so about 1.5 C at touchdown [M] — [consult-log.md:10](../../water-physics/consult-log.md) (Erinin et al. 2023, Part 2).
- Our Padang Basilisk case: the lip tip runs 0.87–0.98 C and peaks at 1.07 C (7.2 m/s), slower than Erinin's lab [M, our simulation] — [consult-log.md:138](../../water-physics/consult-log.md).
- Jet water at touchdown is 0.012–0.27 H² [Mod]; the tip is 0.045 H thick 0.1 s after the throw in our library [M]; the mean thickness over the arc is 0.01–0.22 H [I in the KB] — [lip-thickness-and-foam-2026-11-13.md §1](../../water-physics/lip-thickness-and-foam-2026-11-13.md) (Pick & Feddersen 2026).
- The falling jet is clear water; it holds essentially no air before touchdown [S] — [lip-thickness-and-foam-2026-11-13.md §1](../../water-physics/lip-thickness-and-foam-2026-11-13.md) (Blenkinsopp 2007).
- The pressure impulse (pressure integrated over the impact) is a more consistent measure than the peak pressure. Peaks change from run to run with bubble oscillations; trapped air lengthens the peak and raises the impulse [S: Bagnold 1939, Chan & Melville 1988, Peregrine 2003, as summarised] — [Ikeda et al. 2012, arXiv 1410.1915](https://arxiv.org/pdf/1410.1915).
- On a slender cylinder hit by a plunging breaker (the closest shape to a torso or leg), the slamming coefficient peaks at 2π at first contact and then decays; the curling factor (share of the breaker height that hits) is 0.4–0.5; the SPM design rule puts the impact force at up to 2.5 times the drag force [S: von Kármán, Wagner, Goda, Wienke & Oumeraci 2005, as reviewed] — [Wang et al. 2019, OMAE2019-95126](https://strathprints.strath.ac.uk/71861/1/Wang_etal_OMAE2019_Slamming_force_contribution_due_to_plunging_breakers.pdf).
- Balance holds while the "extrapolated centre of mass" x + v/ω₀ (ω₀ = √(g/l), l the pendulum length) stays inside the base of support. The impulse that unbalances a person is m·ω₀·b (Eq. 8), with b the margin from the extrapolated centre of mass to the edge of the base [M, theory with data] — [Hof, Gazendam & Sinke 2005](https://braceworks.ca/wp-content/uploads/2016/05/hof-condition-for-dynamic-stability.pdf).
- After an unexpected push the effective base of support is only about 30 % of the static area [M] — [Hof & Curtze 2016](https://research.rug.nl/en/publications/a-stricter-condition-for-standing-balance-after-unexpected-pertur/).
- The game's rider already uses this capture point; its reserve is the least of the capture point's margin, the grip left and the knees' strength left — `src/physics/humanBalance.ts:16-20`.
- In the game, a reef strike that knocks a standing rider ends in a fall 0.4–0.55 s later — `src/physics/RideSession.ts:17-21`.
- Being hit by a 0.5–1 m roller is about 1.3–2.3 kN for 0.5–0.7 s (scaled from tsunami-bore loads, Yeh et al. 2014) [S] — [roller.md:18](../../water-physics/roller.md).
- The spit lasts 2–3 s; its speed has never been measured; a 2D simulation's trapped air caps it near 45–65 m/s [P] — [spray-and-mist.md:24](../../water-physics/spray-and-mist.md).
- A search for any measured lip-on-surfer or lip-on-swimmer force found none (see Gaps).

### Inferences
All [I], from the measured inputs above.
- **Speeds.** C ≈ √(g(h_b + H)) with H/h_b 0.7–0.8 gives C ≈ 6.6–7.7 m/s. The lip leaves at 7.3–10 m/s and lands at about 1.5 C ≈ 10–12 m/s (ground frame).
- **Relative to the rider.** The rider on the face moves shoreward at about C. So relative to the rider the lip mostly falls: about 0.3–0.8 C, or 3–6 m/s at shoulder height.
- **Thickness at the rider.** About 0.1 m at the tip, more toward the root: use 0.05–0.2 m.
- **Momentum flux.** A body 0.4 m wide that stops the sheet's motion along its normal takes ρu²tw = 0.18–2.9 kN (central 1 kN at u = 5 m/s, t = 0.1 m).
- **First-contact slam.** Up to 2π·½ρDu² per metre of body, for about R/(4u) ≈ 6–13 ms on a torso (R ≈ 0.15 m; Wagner's wetting time). That is shorter than one 16.7 ms frame, so it must enter as part of the impulse, never as a resolved force.
- **Square hit.** Over the 0.05–0.15 s before the rider is driven down: 9–440 N·s; central about 100 N·s.
- **Knock-down threshold (Hof, Eq. 8).** m = 75 kg, CoM 0.8–1.0 m over the feet, so ω₀ = 3.1–3.5 1/s.
  - Toe/heel side (b = half a foot, 0.10–0.13 m): 23–34 N·s. With the 30 % effective area (linear factor √0.3 ≈ 0.55): 13–19 N·s.
  - Nose/tail side (b = half the stance, 0.25–0.30 m): 32–79 N·s.
- **So:** a square hit is about 3–8 times the toe/heel threshold. Knocked down.
- **Curtain over the back (graze).** Drag ½ρC_dAu², with C_d 0.9 (the game's `PART_DRAG`), wetted area 0.02–0.1 m² and u = 3–6 m/s: 0.08–1.7 kN. For 0.05–0.2 s that is 4–330 N·s. The central case (0.05 m², 5 m/s, 0.1 s) is about 58 N·s, 2–4 times the threshold. A graze should be a real balance event and often a fall.
- **Lip passes behind.** Zero impulse. The rider feels it later: the splash-up, the foam ball (roller, kN class) and the spit's air.
- **Weight against momentum.** Resting water weighs ρgt per m²; the moving sheet pushes ρu² per m². The ratio gt/u² is about 4 % at 5 m/s and 0.1 m. The particles' "own weight" adds little; their momentum is the hit.
- **Spit.** If the provisional 45–65 m/s air hit a 0.5 m² body, ½ρ_air·u²·A = 0.6–1.3 kN. That number is a 2D cap and was never measured, so the spit should not push the rider until it is measured.
- **Where it lands matters.** For a body pivoting on its feet (a uniform rod), an impulse J at height h_J changes the CoM speed by (3/2)(h_J/L)·J/m: 1.5 times at the head and 0.75 times at the hips.
- **What the player should feel.**
  - Square hit: knocked down, with the reserve at zero and a fall about 0.4–0.6 s later, as with a reef strike.
  - Graze: a hard shove and a red reserve bar, and a fall if the rider was already near the edge.
  - Lip passing behind: nothing, then the foam ball's push from behind.

### Gaps
- No measured force, impulse or duration of a lip hitting a surfer or swimmer. Every "feel" number above is inferred.
- I could not open Peregrine (2003) itself: the Ifremer mirror serves a click-through page to scripts. Its claims here come through Ikeda et al. (2012) [S].
- The Wienke & Oumeraci impact duration (quoted by search engines as T = 13R/(32C)) was not verified in an opened source and is not used.
- The spit's speed and spray load are unmeasured.
- Foot length, stance width and CoM height are typical human values, not measured on our rider in Compress.

## 2. Two-way particle–rigid coupling methods: momentum and stability

### Takeaway
All four families can conserve momentum, but only if every particle–body exchange is booked on both sides in the same step. Explicit ("weak") coupling of a light body is the known unstable case, and a surfboard is light (about 100–230 kg/m³): it needs time steps 10–100 times smaller (Gissler et al. 2019). Each of Dimforge's two couplings breaks rule 2 somewhere as shipped:
- **wgsparkl and slosh** cap the body's speed after every impulse (a hidden brake).
- **Salva** pushes penetrating particles out without giving the body their momentum, and offers a force coefficient below 1.

The one form that is stable for any mass ratio and conserves momentum exactly is a velocity-level, perfectly inelastic exchange. The game already uses it.

### Cited Findings
**Akinci et al. 2012 (SPH boundary particles)**
- Boundary particles sample the rigid surface. Pressure and viscous forces between fluid and boundary particles are symmetric pairs, "conserving linear and angular momentum"; friction is symmetric too — [Akinci et al. 2012](https://cg.informatik.uni-freiburg.de/publications/2012_SIGGRAPH_rigidFluidCoupling.pdf), §1.3, §2.
- Thin shells of one particle layer work, but "the diameter of rods and the thickness of shells cannot be smaller than the diameter of a fluid particle" — same, §6.
- A sphere's density was raised slowly from 1 to 50,000 kg/m³ in 1,000 kg/m³ fluid (Fig. 9) — same.
- Adaptive steps of about 10⁻² to 10⁻⁴ s. Boundary-particle speeds enter the step estimate "to prevent fluid particles from passing through (i.e. tunnelling)", and steps that are too large tunnel. The coupling overhead was 5–10 %, at 1 s to 1.5 min per frame (offline) — same, §4–6.

**Gissler et al. 2019 (strong SPH coupling)**
- When the rigid particles' speeds are held fixed during the pressure solve (weak coupling, as in Akinci), void regions and instabilities appear, and the safe step "cannot be simply derived from the CFL condition" — [Gissler et al. 2019](https://cg.informatik.uni-freiburg.de/publications/2019_TOG_strongCoupling_v2.pdf), §1.
- **Rising sphere** (100 kg/m³ in 1,000 kg/m³ fluid, 50 mm particles, 2D): Akinci's weak coupling is unstable at 2 ms and needs 0.02 ms to match the strong method at 2 ms — same, §4.1.1, Table 2.
- **Propeller** (1,500 kg/m³): weak coupling needs 0.3 ms, against 3 ms strong — same, §4.1.2.
- **Orion capsule** (1,200 kg/m³): weak coupling at 20 ms leaves a void and goes unstable; 2 ms is needed — same, §4.1.3.
- Strong coupling updates the rigid body's speeds in every pressure iteration — same, §1.

**Macklin et al. 2014 (FleX, unified position-based particles)**
- Fluid–solid contact is solved as solid contact at the fluid rest distance, because "our time-steps are typically large enough that we cannot rely on fluid pressure to prevent interpenetration and tunneling" — [Macklin et al. 2014](https://mmacklin.com/uppfrta_preprint.pdf), §7.1.
- Its constraint averaging "is not guaranteed to conserve momentum when neighboring particles have differing number of constraints" — same, §4.2.
- Stacks converge faster with mass scaling (lower particles made heavier, k = 1–5): a deliberate change to the physics — same, §5.2.
- Particle-built rigid shapes converge slowly. "Our mass ratios do not correspond to real-world submergence depths"; the method suits "smaller debris-like rigid bodies" — same, §11.
- Rule of thumb: 1:10 between the smallest and largest feature. A thin layer of particles "places some time-step restrictions in order to prevent tunneling" — same, §5.
- Speed: 2–3 steps and 2–12 iterations per frame, 3.8–12.1 ms per frame for 10k–73k particles on a GTX 680; 300k particles took about 150 ms per frame — same, Table 1 and §10.

**Hu et al. 2018 (MLS-MPM with CPIC)**
- Two-way rigid coupling uses a coloured distance field. Each incompatible grid node hands an impulse to the nearest rigid body. A penetrating particle gets a penalty impulse, and "the reverse impulse" goes to the body "for conservation of momentum" — [Hu et al. 2018](https://yuanming.taichi.graphics/publication/2018-mlsmpm/mls-mpm-cpic.pdf), §5.3.3–5.6.
- Boundaries may be infinitely thin, but features are resolved only at the grid spacing Δx — same, §8.
- "Fully implicit rigid-MPM strong coupling is not formulated in this work": the coupling is explicit — same, §8.
- Water is weakly compressible (bulk modulus 10⁴ in their units). Steps were 5×10⁻⁵–10⁻⁴ s, with 1.4–5.3 M particles at 120–123 s per frame on a 4-core i7 (offline) — same, Table 3.

**wgsparkl** (Dimforge, last push 2025-05-21) **and its successor slosh** (last push 2026-11-02)
- MPM particle impulses are summed per body with integer atomics (fixed point, factor 10⁵) and applied each substep to bodies that live on the GPU — [wgsparkl rigid_impulses.wgsl](https://github.com/dimforge/wgsparkl/blob/main/src/solver/rigid_impulses.wgsl); [slosh rigid_impulses.slang](https://github.com/dimforge/slosh/blob/main/shaders/slosh/solver/rigid_impulses.slang).
- At most 16 bodies, "due to the CPIC affinity bitmask size"; slosh says `MAX_BODY_COUNT: usize = 16; // CPIC doesnt support more.` — same files; [slosh rigid_impulses.rs](https://github.com/dimforge/slosh/blob/main/src/solver/rigid_impulses.rs).
- After an impulse, the body's speed is capped "to not move more than a fraction of a cell-width in a given substep". The linear limit is 0.1 × cell width / dt; the angular limit is 1.0 rad/s, marked "TODO: what's a good angular limit?". The cap applies whenever the body received an impulse that substep — same `.wgsl` and `.slang` files.
- slosh keeps a "Staging buffer for CPU readback" of the total impulses — [slosh rigid_impulses.rs](https://github.com/dimforge/slosh/blob/main/src/solver/rigid_impulses.rs).

**Salva** (Dimforge, last push 2026-11-01)
- Pressure by DFSPH or IISPH, "optional two-way coupling with bodies from rapier", and WASM support — [Salva README](https://github.com/dimforge/salva).
- Boundary forces go to the Rapier body as impulses: force × dt × `force_coefficient` ("Use 1.0 for full force, 0.5 for half force"); the default is 1 — [salva fluids_pipeline.rs](https://github.com/dimforge/salva/blob/master/src/integrations/rapier/fluids_pipeline.rs).
- With `DynamicContactSampling`, a fluid particle found inside a collider is moved out and its velocity into the body is removed. That code gives the body no matching impulse — same file.
- The fluid step "may apply forces to some rigid-bodies … However, it will not integrate these forces": the coupling is explicit — same file.

### Inferences
- **A surfboard is a light body.** The measured reference board (2.54 kg, 25.75 L) is 99 kg/m³, and a 6 kg board of that volume is about 230 kg/m³. That is Gissler's unstable rising-sphere case. A board buried in a weakly coupled SPH lip would need 0.02–0.2 ms steps, which is 83–830 per frame [I].
- **The rider's parts** are near water density (about 1,000 kg/m³), an easy ratio [I].
- **wgsparkl and slosh's cap is a hidden brake.** It breaks rule 2: the momentum it removes goes nowhere [I].
  - With 5 cm cells and 1–2 ms substeps, the cap is 2.5–5 m/s, below a board's 6–8 m/s.
  - The 1 rad/s angular cap is below the 354 °/s (6.2 rad/s) roll this track has measured (`src/physics/BoardBody.ts:364`).
- **Sixteen bodies.** If the board and each of the rider's 7 parts are separate bodies, one rider is 8, so two riders fill the limit. (In the game the standing rider is one free body sampled at 7 parts; the fallen surfer's nodes are separate masses.) [I]
- **Determinism of the sums.** Integer-atomic sums do not depend on order, so that one sum is deterministic. The rest of the GPU pipeline was not checked [I].
- **Salva can be made rule-2 clean.** Its two breaks can be switched off: use `StaticSampling` and coefficient 1. What remains is Akinci's symmetric scheme: momentum-exact, but explicit, so the light-board limit applies [I].
- **No mass scaling.** FleX's mass scaling, applied to the rider, would be a hidden change to the rider's physics, which rule 2 forbids [I].
- **The stable form.** A velocity-level, perfectly inelastic exchange along the contact normal, J = −v_rel,n / (1/m_body + 1/m_particle), with +J to the body and −J to the particle [I, textbook]:
  - it conserves momentum exactly;
  - it never adds energy;
  - it has no stiffness, so it is stable for any mass ratio and any step.
  
  This is the game's current lip-strike form (section 3).

### Gaps
- I found no published test of these couplings with a thin (6–7 cm), fast (6–20 m/s), light board.
- I did not check whether wgsparkl or slosh use float atomics in particle-to-grid (P2G), which would make results change from run to run.
- I did not run Salva or slosh; these findings come from reading their source.

## 3. How the board–water path works today, and where a particle layer would slot in

### Takeaway
The game already has a momentum-conserving seam for this. Any `LipParcelSource` that offers its water near a body part, and takes back the velocity change, is coupled both ways to the standing rider and to the fallen surfer. A particle layer would be a finer `LipParcelSource`. But it must live on the CPU, step with the bodies, and be exactly what is drawn. Three gaps in today's path matter:
- the board is never struck;
- the strike moves only the rider's centre of mass, with no torque;
- the vertical reaction into the bulk water is dropped, by design.

### Cited Findings
- **Order per 1/60 s.** The bodies step, then `session.strike(lip)` runs once. It is off at swept spots, because there the parcels' strips are not drawn and "they would strike from where nothing is drawn" — `src/wave/SurfZoneRunner.ts:779-783`.
- **Who is struck.** `strike` reaches the rider on the board, or the fallen surfer; the board is not on the list — `src/physics/RideSession.ts:640-647`.
- **The seam.** `forEachContactNear(center, reach, visit)`; "a velocity the visitor changes goes back to the lip's water" — `src/physics/DetachedSurfer.ts:84-90`. The change is split back over a link's two parcels by weight, "so momentum is conserved" — `src/wave/PlungingLip.ts:1101-1110`.
- **Standing rider.** Each of the 7 parts is a sphere of its own volume: pelvis 20, torso 23, head 5, arms 5 + 5 and legs 7.5 + 7.5 kg (`src/physics/riderPosture.ts:8-10`). Each part is swept against the parcel's motion over the step — `src/physics/AttachedRider.ts:3289-3313`.
- **The exchange:**
  - effective parcel mass = min(0.05 m_parcel, 0.5 m_body);
  - impulse = min(−v_n/(1/m + 1/m_eff), m × 8 m/s), +J to the whole body's linear velocity (plus sway along the deck when upright), −J to the parcel;
  - each parcel strikes once per step.
  
  `src/physics/AttachedRider.ts:3314-3330`, `:2892`. The constants are "provisional contact parameters": `src/physics/DetachedSurfer.ts:145-146`, `:169-173`.
- **Fallen surfer.** The same exchange per node, each node with its own mass — `src/physics/DetachedSurfer.ts:595-640`.
- **Densities.** The strike uses 1,000 kg/m³ (`src/physics/DetachedSurfer.ts:138`). The bulk water books reactions at 1,025 kg/m³ (`src/physics/PhysicalSurfWater.ts:10`).
- **Lip parcels.** 8 per strip, each with volume = thrown / 8 — `src/wave/PlungingLip.ts:10`, `:735`, `:795`.
- **At swept spots:**
  - the curl's water moves with its lip (the tip's velocity) — `src/physics/PhysicalSurfWater.ts:1021-1034`;
  - a part in it gets drag and no buoyancy ("a falling jet") — `src/physics/AttachedRider.ts:4427-4428`, plus the ceiling's share — `:4429-4437`;
  - the drag is ½ρC_dA|v|v with C_dA = πr² × 0.9 — `src/physics/AttachedRider.ts:53`, `:4289`, `:4455`.
- **Reactions.** The rider's water impulses go through `addReaction` (`src/physics/AttachedRider.ts:3344-3351`). That gives Δq = −J/(ρA) over the four nearest wet cells, horizontal only; the vertical part "is only tallied" — `src/physics/PhysicalSurfWater.ts:484-490`, `:769-779`, `:802-818`.
- **The board.** Semi-implicit. 4 substeps by default; 32 when standing, or 16 for the new surfer. Each patch's impulse goes to the water once, after the step — `src/physics/BoardBody.ts:228`, `:305-312`, `:554`, `:859`; `src/physics/AttachedRider.ts:48`.
- **In-game scale.** At one tube-entry landing, across one substep boundary, the board's downward change was −17.14 N·s, of which −17.01 N·s was water impulse [M, in game] — [tube-board-water-response-2026-10-05/README.md](../../tube-board-water-response-2026-10-05/README.md).
- **The KB's contact advice:** board-to-lip speeds of 15–20 m/s; check contacts 4 times per step; plain float64 TypeScript; "never read back from the GPU", for determinism — [swept-barrel-build.md:27](../../water-physics/swept-barrel-build.md).

### Inferences
My proposed slot, all [I]:
- **Bodies.** The board (its deck and rails as a few spheres or a box), the 7 rider parts, and the fallen surfer's nodes.
- **The wrench per body per substep.** J = ΣJᵢ and L = Σ(xᵢ − x_CoM) × Jᵢ. Today the rider's strike drops L, so a hit at the head moves it like a hit at the hips (they should differ by 1.5 against 0.75).
- **Rate.** Inside the body's own substeps (16–32 per frame standing), with the swept sphere tests already there. For ballistic particles, today's once-per-frame sweep is acceptable.
- **The reaction.** −Jᵢ goes to particle i in the same substep. The particles carry it on and later land in the solver, as the lip's parcels do. Unlike the depth-averaged path, the vertical part is kept.
- **The sheet.** The swept surface is kinematic and cannot take a reaction. There are two choices: keep today's route (reaction into the solver, horizontal only), or turn the touched part of the sheet into particles, so the water that was touched carries the reaction.
- **One source per water.** When particles push the rider, the swept lip's drag must not also push for the same water, or the hit counts twice.
- **Add the board to the struck bodies.** The lip landing on the nose is the nose-dive (pearling) case. For example, about 0.1 m² of nose under a 5 m/s curtain takes about 2.5 kN.
- **The 1,000 against 1,025 kg/m³ mismatch.** If a struck parcel's momentum later lands in the solver at 1,025 kg/m³, the water loses 2.5 % more momentum than the body gained. It is small, but it is a rule-2 leak; check it.

### Gaps
- I did not trace how `PlungingLip` hands a struck parcel's momentum to the solver on landing (which density, which cells).
- There is no measurement of a lip landing on a board's nose.

## 4. Stability in practice: particle mass, time steps, substeps and latency

### Takeaway
At 3–10 cm spacing a particle weighs 28 g to 1 kg: 70–2,700 times lighter than the rider, and 6–220 times lighter than a 6 kg board. For a velocity-level inelastic exchange that is harmless. For explicit force coupling of the light board it is dangerous.

Time steps:
- the flow's own speed (advective CFL) needs 4–28 substeps per frame at 6–20 m/s;
- a weakly compressible fluid needs about 10 times more;
- MPM with real water stiffness would need about 1,200.

A 1–3 frame GPU readback lag does not make a velocity-level exchange unstable: it pushes about 5–14 % too hard and 17–50 ms late. But the same lag:
- makes a spring (penalty) contact unstable;
- puts the felt water 0.1–0.5 m from the drawn water;
- makes the online match and the stability report noisy unless the results are deterministic.

The stable, rule-2 recipe: the same step and the same snapshot as drawn, on the CPU; a velocity-level inelastic exchange; one wrench per body; sub-stepped with swept tests; every −J on the particle that gave it; no caps.

### Cited Findings
- **The rider's balance delays.** The senses reach the muscles 0.1 s late, and the muscles lag 0.05 s behind — `src/physics/humanBalance.ts:27`, `:29`.
- **A known open problem.** "The free roll grows at 1.2–1.9 Hz after a kick for every law tried" — `src/physics/humanBalance.ts:38`.
- **WebGPU readback is asynchronous.** `mapAsync` returns a promise that resolves "when the GPUBuffer's content is ready to be accessed" — [MDN, GPUBuffer.mapAsync](https://developer.mozilla.org/en-US/docs/Web/API/GPUBuffer/mapAsync).
- **Tunnelling.** It is prevented by putting the boundary speeds into the step size; steps that are too large tunnel — [Akinci et al. 2012](https://cg.informatik.uni-freiburg.de/publications/2012_SIGGRAPH_rigidFluidCoupling.pdf), §4, §6.
- **Weak coupling.** It needs steps 10–100 times below what strong coupling needs for light or fast bodies — [Gissler et al. 2019](https://cg.informatik.uni-freiburg.de/publications/2019_TOG_strongCoupling_v2.pdf), Table 2.
- **Softened MPM water.** It ran at 5×10⁻⁵–10⁻⁴ s steps — [Hu et al. 2018](https://yuanming.taichi.graphics/publication/2018-mlsmpm/mls-mpm-cpic.pdf), Table 3.
- **Contact speeds.** Board-to-lip speeds reach 15–20 m/s — [swept-barrel-build.md:27](../../water-physics/swept-barrel-build.md).
- **Continuous contact today.** The swept tests already make the lip contact continuous over the step — `src/physics/AttachedRider.ts:3292-3311`, `src/physics/DetachedSurfer.ts:603-620`.
- **The lip rule.** Our Basilisk runs keep at least 6 cells across the lip — [README.md:68](../../water-physics/README.md).

### Inferences
All [I]. Particle mass is ρs³ at 1,025 kg/m³. Lip counts use 0.012–0.27 H² for H = 2–2.5 m. Substeps use a Courant number of 0.4.

| Spacing | Particle mass | Rider (75 kg) / particle | 6 kg board / particle | 2.54 kg board / particle | Lip particles per m of crest | Particles across a 0.1 m tip | Substeps per frame at 8 / 20 m/s |
|---|---|---|---|---|---|---|---|
| 3 cm | 28 g | 2,700 | 220 | 92 | 1.8k–63k | 3–4 | 12 / 28 |
| 5 cm | 128 g | 590 | 47 | 20 | 380–13.5k | 2 | 7 / 17 |
| 10 cm | 1.03 kg | 73 | 6 | 2.5 | 50–1.7k | 1 | 4 / 9 |

- **Resolution.** Akinci's rule (no body thinner than a particle) needs ≤ 6 cm for a 6–7 cm board. Our 6-cells-across rule would need ≤ 1.7 cm for a 0.1 m tip. At 10 cm there is no lip at all; at 5 cm the tip is two particles thick.
- **Grain.** At 10 cm, one 1 kg particle at 5 m/s carries 5 N·s. On the whole rider that is 0.07 m/s, but on the fallen surfer's 5 kg head node it is 1 m/s: visible jitter.
- **Compressibility.**
  - A weakly compressible fluid (sound speed at least ~10 times the flow) multiplies the substeps by about 10: 70–280 per frame at 3–5 cm.
  - MPM with real water stiffness (sound speed about 1,480 m/s) would need about 1,200 substeps per frame at 5 cm, so MPM water is always softened.
  - A softened sheet hits longer and lower, so its impulse must be checked.
- **The curtain needs no pressure solve.** The jet is near free fall [M]. Particles under gravity plus the exchange are enough for the curtain until touchdown. CFL then only matters for contacts, and the swept tests already cover those.
- **A spring contact with lag is unstable.**
  - A contact spring fed back τ late is unstable unless ωτ ≪ 1.
  - A particle contact that stops 5 m/s within 1 cm has ω ≈ u/δ = 500 1/s.
  - With τ = 17–50 ms, ωτ ≈ 8–25: unstable.
- **A velocity-level inelastic exchange with lag is not unstable.** It has no ω.
  - During the lag the GPU's copy of the body has not slowed yet, so the GPU keeps exchanging.
  - The excess is about ṁ_water × Δv_body × lag ≈ 205 kg/s × 1.3 m/s × (0.017–0.05 s) ≈ 5–14 N·s on a 100 N·s hit.
  - So it is 5–14 % too much. That is bounded, not unstable.
- **Drawn against felt.** Water at 6–10 m/s moves 0.1–0.5 m in 1–3 frames, more than a head's radius. Either the rider is hit by water 0.1–0.5 m from where it is drawn, or the drawn particles lag the swept tube and the height field by the same distance. Both break "the rider hits exactly what is drawn".
- **The balance judge.** A late impulse is just a later kick. The judge reads the body's state, so the lag does not make it unstable, but the reserve will drop 17–50 ms after the drawn contact. Any lip kick will also exercise the known roll growth after a kick (`humanBalance.ts:38`).
- **The stability report.**
  - It compares rides, so anything non-deterministic adds noise to the fall count and the reserve; examples are GPU float ordering and readback timing.
  - Label lip falls the way reef falls are labelled (`src/physics/RideSession.ts:432-434`), so that correct knock-downs are not read as balance regressions.
- **Online.** Water the rider collides with must match exactly between players. GPU results differ between machines unless that is engineered. The settled KB advice is float64 TypeScript and no GPU readback for collision. A particle layer that collides on the GPU would reopen that decision.
- **The recipe (stable and rule-2 clean):**
  1. Exchange at the velocity level: inelastic (restitution 0), with the reduced mass, along the contact normal. Friction is capped by the normal impulse, as the board contact already does.
  2. Use the same step and the same snapshot as drawn: the particles near the rider live on the CPU.
  3. Use one wrench per body, J and L, applied once per substep, summed in a fixed order (sorted IDs, or fixed-point sums).
  4. Put every −Jᵢ on its particle in the same substep.
  5. Sub-step inside the body's 16–32 substeps and keep the swept sphere tests (15–20 m/s).
  6. No speed caps, no force coefficient below 1, no push-out without a reaction, no mass scaling. If a safety cap is ever needed, apply it to the exchanged impulse on both sides, as today's 8 m/s cap does, and count it.

### Gaps
- The 1–3 frame readback lag is the caller's premise; it was not measured here.
- GPU determinism across vendors for wgsparkl and slosh was not measured.
- The ωτ argument and the 5–14 % excess are my estimates, not tests.

## 5. Is per-particle weight worth it, against a cheaper physical model?

### Takeaway
Weight alone is not worth it: it is about 4 % of the push. Momentum is the hit. A momentum-flux contact against the swept tube's own flow gives the right knock, graze and miss at near-zero cost, with no lag and an exact online match. Particles are worth it for what the player **sees**: the curtain splitting on the shoulders, a hand cutting a trail in the wall, water pouring off the body. If the owner wants that, build a CPU ballistic patch around the rider, seeded from the swept lip, and keep GPU particles for drawn spray only.

### Cited Findings
- Today, at swept spots, the lip's push is drag only on the wetted share, with C_d = 0.9 — `src/physics/AttachedRider.ts:53`, `:4427-4437`, `:4455`.
- The jet is near free fall [M] — [correct-shape.md:16](../../water-physics/correct-shape.md); it is clear water before touchdown [S] — [lip-thickness-and-foam-2026-11-13.md](../../water-physics/lip-thickness-and-foam-2026-11-13.md).
- The 5 % lip contact fraction and the 8 m/s cap are provisional — `src/physics/DetachedSurfer.ts:145-146`, `:169-173`.
- Spray, decided: a 16k-particle CPU pool now, GPU spray later; the spit and veil models are provisional — [spray-and-mist.md:56](../../water-physics/spray-and-mist.md).
- Ruling 4: no new trigger; the jet's drag and the balance model decide — [consult-log.md:138](../../water-physics/consult-log.md).
- Slamming can reach 2.5 times the drag force; the slamming coefficient peaks at 2π [S] — [Wang et al. 2019](https://strathprints.strath.ac.uk/71861/1/Wang_etal_OMAE2019_Slamming_force_contribution_due_to_plunging_breakers.pdf).

### Inferences
All [I]. Ranked by payoff against cost (frame cost on the M4 Pro is estimated, not measured).

| Rank | Option | What the player sees and feels | Cost per frame | Risk | Numbers it must hit |
|---|---|---|---|---|---|
| 1 | Momentum-flux contact on the swept lip, no particles | Feels right: knocked down, shoved, or nothing. Sees nothing new. | Microseconds | Low | Square hit ≥ 3 times the threshold; graze 0.5–3 times; behind exactly 0 |
| 2 | CPU ballistic particle patch near the rider (2 m box, 5 cm: 800–27k particles) | Sees the curtain part on the rider, a trail where a hand cuts the wall, water off the shoulders. Feel comes from geometry, with no 5 % guess. | Contacts are cheap through a spatial hash. Drawing the patch and its seam to the swept sheet is the real work. | Medium: the seam, and counting the hit twice | Same bars, plus an exact momentum ledger |
| 3 | GPU MPM or SPH, two-way, with readback | Sees a full fluid; feels it late | GPU solve plus readback | High: breaks one water and the online match; light-board instability; hidden caps | Not recommended for collision. Keep GPU particles visual. |

- **Option 1 in detail:**
  - replace the drag-only curl push with ρ(u·n)²A_wet, the momentum flux of a sheet the part stops (twice today's ½·0.9);
  - add a first-contact slam impulse (coefficient from 2π, decaying, folded into one step);
  - apply the moment about the CoM;
  - add the board to the struck bodies.
  
  The reaction keeps today's route.
- **What could go wrong:**
  - the hit counts twice (sheet and particles);
  - coarse grain at 10 cm;
  - a lagged GPU over-pushes;
  - tunnelling without sweeps;
  - a weakly coupled light board blows up;
  - non-determinism breaks the online match and blurs the stability report;
  - the spit pushes before it is measured.

### Gaps
- There is no measurement of how often a real graze ends a tube ride.
- The patch's cost and its draw seam were not measured.

## 6. The smallest test, its pass bars, and the owner's calls

### Takeaway
One headless, deterministic CPU bench (the "lip-hit bench") answers both questions: is the coupling stable and momentum-exact, and does it feel right? It uses three placements (square, graze, behind), three spacings and three substep counts, and lag only if a GPU path is still on the table. It is cheap enough to run before anything is drawn. It was not run here.

### Cited Findings
- The threshold impulse m·ω₀·b — [Hof et al. 2005](https://braceworks.ca/wp-content/uploads/2016/05/hof-condition-for-dynamic-stability.pdf) — and the 30 % effective base — [Hof & Curtze 2016](https://research.rug.nl/en/publications/a-stricter-condition-for-standing-balance-after-unexpected-pertur/).
- The game's knock-to-fall time of 0.4–0.55 s, and the reef relabelling — `src/physics/RideSession.ts:17-21`, `:432-434`.
- The swept-lip slice, the speeds and the thickness — [correct-shape.md:16-17](../../water-physics/correct-shape.md), [consult-log.md:138](../../water-physics/consult-log.md).

### Inferences
All [I]. This is my design.

**Setup:**
- The new surfer standing in Compress on a board moving at C ≈ 7 m/s.
- A lip sheet from the Padang library at H ≈ 2.25 m: tip 0.045 H, leaving at 1.1–1.3 C, falling freely.
- Three placements:
  - **A** – the sheet lands on the head and shoulders;
  - **B** – the curtain's inner face 0.05–0.15 m into the back;
  - **C** – the lip lands 0.3–0.5 m behind the heels.
- A riderless 2.5–6 kg board held under a steady curtain for 5 s.
- Sweep: spacing 3, 5 and 10 cm; 1, 4 and 16 substeps; 10 seeds. Lag of 0–3 frames only if a GPU path is still considered.

**Pass bars:**
1. **Momentum ledger.** |ΣJ_body + ΣΔp_particles| ≤ 10⁻⁹ ΣJ per step in float64, with the vertical included. Anything handed to the depth-averaged water is reported, and the tallied vertical equals the body's vertical impulse.
2. **Energy.** Kinetic energy after each exchange ≤ before. Zero violations.
3. **No tunnelling.** No particle ends a substep inside a body sphere or the board, at relative speeds up to 20 m/s.
4. **No growth.** For the riderless board under the curtain, the velocity envelope does not grow over any 1 s window, in every cell of the sweep.
5. **Feel** (inferred bars):
   - A: impulse ≥ 3 times the toe/heel threshold (≥ 40–100 N·s), and a fall in 10 of 10 seeds within 0.6 s.
   - B: impulse 0.5–3 times the threshold; the reserve under 0.3 (red) in at least 8 of 10 seeds.
   - C: impulse exactly 0, and the reserve bit-identical to a control without the lip.
6. **Convergence.** A and B impulses within ±15 % between 5 cm and 3 cm.
7. **Determinism.** Two runs bit-identical.
8. **Drawn equals collided.** The contact uses the drawn snapshot: offset 0. With 1–3 frames of lag this fails by 0.1–0.5 m, by construction. If lag is tested, the A and B impulses must stay within ±20 % of no lag, and bars 2–4 must still pass.

**The owner's calls:**
- Whether particles may push the rider at all, or stay visual. ("One water" means anything collided must match exactly online.)
- Whether any delay between the drawn contact and the felt impulse is acceptable.
- Whether the lip's reaction may stay in the depth-averaged solver (horizontal only, vertical tallied), or must go back into the lip's own water.
- Whether the inferred feel bars (Hof thresholds) are the targets, since no lip-on-surfer measurement exists.
- Whether to retire the provisional 5 % contact share and the 8 m/s cap in favour of geometry.
- Whether physics-correct lip falls count against a surfer design in the stability report (rule 9's report groups), or are labelled apart like reef falls.
- Whether the board joins the struck bodies.
- Whether the spit may push the rider before its speed is measured.

### Gaps
- The bench has not been built or run (no game process was allowed).
- The bars for B depend on the inferred graze numbers, which no measurement backs.
