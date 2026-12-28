# W5: why the top of the wave gives no speed (water-physics advisor)

*Read-only consult on Opus at xhigh, measuring only, 2026-12-14. Code is read at his build `b9a1e495` (`claude/ride-look-legs`). The sea is the 3.9w bench sea: Canyon B, shifted middle, Big, his address without `fastRail`, CPU solver. Probes and outputs are in `<scratch>/w5/probe` and `<scratch>/w5/out`. Tags: [M] measured, [C] computed, [L] literature, [S] sourced (opened this round unless marked "via KB" or "via W3"), [I] inferred.*

## The answer in five lines

1. **The game's top is round, not steep** [M]. Along the board, 2–6 s after the stand (3 seeds, 524 sections), the slope is 3.0° at 0–1 m ahead of the crest, 10.8° at 1–2 m and 17.7–17.9° at 2–6 m. The steepest point is 19.9°, 4.25 m ahead, and the crest's radius is 7.7 m. The board rides exactly this surface: its slope differs from the section by a median of −0.06° (n 1130).
2. **A real wave at the same depth and height has its steepness at the top** [C, S]. At d 3.1 m, H 2.2 m and T 14 s, a fully nonlinear steady wave has a 1.5 m crest radius. It reads 14° at 0–1 m, 22° at 1–2 m and 18° at 2–4 m, its steepest is 22.7° at 1.4 m, and it is gentler lower down, 11° at 4–6 m. A 1:50 spiller at Hs 2.2 m and Tp 14 s peaks at 21–25.5° at onset (Carini).
3. **The cause is the game's equations, not the breaking or the grid** [C, M]. The Madsen–Sørensen terms take dispersion on still depth (`src/wave/BoussinesqSolver.ts:155–169, 755–783`). Their own steady wave at the board's d and H reproduces the game's top: 4.3°/11.9° at 0–1/1–2 m, a 6.5 m radius, steepest 19.0° at 3.75 m. In a 1D copy, switching the closure (vb, kennedy, off) changes the slopes by under 0.6°, and 0.25 m cells add under 1° at the top.
4. **The real lever is one sourced crest shape in the shared surface** (`src/physics/PhysicalSurfWater.ts:370–380`, drawn = felt), keyed on the solver's local H/d, behind an off-by-default switch [I]. It would move 14–24° into the top 2 m. A fully nonlinear solver is not shown to do this, since Serre's closed form gives an 8 m radius here [C]. Finer cells, a later onset, the bed and wind all leave the top as it is [M, C]. No push and no felt-only slope.
5. **Two risks to measure before building** [I]:
   - **The rail may still lose.** Even the real top gives an angled board only 7–10 km/h each second of slope drive at 45° from the fall line. That beats the flat-board drag (6–6.5) but not the rail drag (10–12), so the builder must measure the board's drag budget first.
   - **The take-off band changes.** The real shape makes 4–6 m gentler (18° → 11°), which touches the catch and 3.9y.

## 1. Where the steepness sits at the riding place, and why the top is flat

**How measured** [M]:
- **The probe** (`<scratch>/w5/probe/profile-probe.ts`) re-runs the 3.9w bench sea and follows each hisway:climb and climb1 board, rebuilt from the 3.9w rows.
- **The frame:** it rebuilds the wave frame on the felt surface (`src/physics/waveFrame.ts`: crest as the maximum at 0.5 m spacing, refined by a parabola).
- **The sections:** every 0.1 s, 2–6 s after the stand, from −8 to +16 m in 0.25 m steps. They are taken through the board and at ±6 and ±12 m along the crest.
- **Seeds:** 1, 3 and 4 (32 rides). Seeds 2 and 5 are in the rows only.

**Check against the rows** [M]: my frame matches the rows' frame to |aheadOfCrest| p50 0.05 m and |faceFraction| p50 0.002. The board's own row slope minus the section's slope under it is p10/p50/p90 −0.45/−0.06/+0.36°. **The board rides the surface measured here.**

Slope (median) by metres ahead of the crest:

| Source | −1–0 | 0–1 | 1–2 | 2–4 | 4–6 | 6–9 | 9–14 | Steepest, at | Crest radius |
|---|---|---|---|---|---|---|---|---|---|
| Game, through the board, H/d 0.77, d 3.08 m [M] | 4.4 | **3.0** | **10.8** | 17.7 | 17.9 | 10.0 | 2.1 | 19.9° at 4.25 m | 7.7 m |
| Game, faces not breaking, H/d 0.69 [M] | 3.7 | 2.8 | 9.9 | 16.4 | 16.0 | 8.9 | 2.2 | 17.6° at 3.75 m | 9.1 m |
| Coordinator's speed-map rows (all boards) [M] | 2.4 | 4.1 | 13.4 | 18.2 | 17.4 | 9.4 | 2.1 | | |
| Game's own equations, steady, d 3.08, H 2.38 [C] | | 4.3 | 11.9 | 17.8 | 17.2 | 10.3 | 2.8 | 19.0° at 3.75 m | 6.5 m |
| Game's own equations, steady, d 3.12, H 2.18 [C] | | 3.7 | 10.2 | 15.6 | 15.6 | 9.7 | 2.9 | 16.9° at 3.9 m | 7.6 m |
| Fully nonlinear steady, d 3.12, H 2.18 [C] | | **14.0** | **22.4** | 18.3 | 11.3 | 5.5 | 1.6 | 22.7° at 1.4 m | 1.5 m |

**What the solver is doing there** [M]:
- The crest is dispersive in 100 % of sections, so the 0.8 switch is not acting.
- Breaking acts only 2–6 m ahead, in 44–51 % of sections, with ν 0.8–1.5 m²/s. It acts at none of 0–1 m or the crest.
- The roller lens adds 5–7 mm, which is negligible.
- **Breaking faces and unbroken faces have the same top:** 3.0°/10.8° against 2.8°/9.9° at 0–1/1–2 m.
- **The render nodes are not the cause:** felt and raw-cell slopes agree to 0.4° in every bin, and the crest radius is 7.7 m felt against 8.1 m raw.

**Attribution in a 1D copy of the transect** [M] (`<scratch>/w5/probe/onedee.ts`):
- **The setup:** the game's `BoussinesqSolver` on x = −122 m, a 1:50 bed, forced by a regular 14 s wave through the game's relaxation zone. Crests are sampled at d 2.9–3.4 m.

| Arm | 0–1 | 1–2 | 2–4 | 4–6 | Steepest, at | Radius | H/d |
|---|---|---|---|---|---|---|---|
| 1 m, vb (as the game) | 4.2 | 13.1 | 19.5 | 18.0 | 20.2° at 3.5 m | 8.8 m | 0.72 |
| 1 m, breaking off | 4.3 | 13.2 | 19.8 | 18.0 | 20.5° at 3.5 m | 8.6 m | 0.74 |
| 1 m, kennedy 0.65 | 4.1 | 13.1 | 19.5 | 17.8 | 20.3° at 3.5 m | 8.8 m | 0.72 |
| 0.5 m, vb | 5.0 | 13.4 | 19.5 | 18.7 | 20.8° at 3.75 m | 6.7 m | 0.75 |
| 0.25 m, vb | 5.0 | 13.6 | 19.7 | 19.0 | 21.0° at 3.8 m | 5.9 m | 0.77 |

- **What the arms show:**
  - The 1D copy matches the 2D sea to within 1–2°.
  - The closure changes nothing at the top.
  - Finer cells shrink the radius but add under 1° at 0–2 m.
  - **One more arm:** dispersion off, with breaking on, makes a shallow-water bore with H/d 0.34. Dispersion is what holds the crest up at all.

**The cause, named** [C, I]:
- **The mechanism:** a crest's curvature is set by the balance of nonlinearity and dispersion. The game's terms are weakly nonlinear: `B g d³ η_xxx` and `α d² P_xxt` on the still depth `d` (`BoussinesqSolver.ts:158–163`; still depth in the recovery at `:734, 743` and in the sources at `:769, 779`). That balance gives a broad, sech²-like crest.
- **The equations' own steady wave matches the game** within 0.1–1.3° in every bin, with a radius of 6.5–7.6 m against 7.7–9.1 m. The extra 1–2° of mid-face in the sim is the unsteady shoaling asymmetry [I].
- **A fully nonlinear reference** (Fenton's stream-function method, my own code, `<scratch>/w5/probe/streamfn.mjs`) differs at the same d, H and T:
  - its crest stands at 0.91 H over still water, against the game's 0.79;
  - its crest radius is 1.1–1.5 m;
  - it is converged: N 96 and N 128 agree within 0.03 m radius and 0.1°.
- **It is not plain smooth-crest geometry.** Every crest is level at the very top; the real one is 9° only 0.25 m ahead. The game's is 5–7× rounder than a real crest at the same H/d.

**Aside, outside W5's question but worth a builder's look** [M, I]:
- **What the rows show:** in the bench rows the wave frame's `crestBreaking` is 0 and `curlDistance` finds nothing on almost every standing step, even while the face breaks under the board 25–58 % of the time.
- **Why:** `waveFrame.ts:216–233` reads breaking at crest points. Kennedy's trigger is the rise rate, which is about 0 at a crest.
- **Who is affected:** `pocketReflex.ts:35`, the pocket and curl timers in `rideAnalysis.ts:398–403`, the hints and the autopilot's curl all read nothing on this water. I did not check this in play.

## 2. What a real upper face looks like at this swell and bed, and how surfers gain speed there

**This wave** [M, S via W3]:
- **The measured wave:** d about 3.1 m at the crest, H 2.2–2.4 m, a 1:50 bed (x = −122 m, `canyonSeaDepth`), and Big at Hs 2.4 m and Tp 14 s.
- **Breaker type:** at ξb about 0.21 it is a spilling breaker.

**On the shoulder, before it breaks** (fully nonlinear, steady, symmetric) [C]:

| H/d | 0–1 | 1–2 | 2–4 | 4–6 | 6–9 | Steepest | Radius | Face fraction at 1/2/4 m |
|---|---|---|---|---|---|---|---|---|
| 0.63 (d 3.4, H 2.14) | 8.5 | 17.7 | 17.5 | 12.4 | 6.7 | 18.9° at 2.1 m | 2.9 m | 0.93/0.78/0.49 |
| 0.70 (d 3.12, H 2.18) | 14.0 | 22.4 | 18.3 | 11.3 | 5.5 | 22.7° at 1.4 m | 1.5 m | 0.88/0.70/0.39 |
| 0.73 (d 3.1, H 2.25) | 17.3 | 23.8 | 18.4 | 11.1 | 5.3 | 24.5° at 1.2 m | 1.1 m | 0.86/0.66/0.37 |

- **The game's face fractions,** from the coordinator's table, are 0.99/0.94/0.74 at 0–1, 1–2 and 2–4 m [M].
- **A real shoaling wave leans forward,** so its front is, if anything, steeper than this symmetric reference [I].

**Near the curl, at and just after onset:**
- **Carini 2019** [S via W3 and KB]: Duck NC, Hs 2.2 m, Tp 14 s, bed 1:50.
  - The steepest-point slope θq is about 17° 1.4 s before onset, 21–22° at onset and 25.5° just after. Spillers "maintain their maximum wave slope".
  - Plungers reach 27–30°.
  - γ at onset is 0.63–0.71 for spillers and 0.73–0.81 for plungers.
  - So the board's crests, H/d 0.77 on breaking faces, would be spilling in the sea.
- **Martins 2018** [S via KB]: the roller face is about 25° at onset and eases to 16–22°. The roller is about 2.1 H long at onset (about 5 m here), and its top flattens toward the crest.
- **Not checked:** I did not read Carini's metre-by-metre ensemble profiles (Fig. 4.11). The bins near the curl are therefore inferred: about 20–25° in the top 0.5–4 m [I].
- **At the game's breaking-face H/d of 0.77,** the steady reference is near its limit [C, indicative only, under-resolved at N 96]:
  - a crest radius under 0.5 m and a peak of about 30–35° within 0.5 m;
  - crest water at 0.87 c, which is Derakhti's breaking-onset ratio (0.85 c, via KB).
  - The real wave would already be spilling there.

**How surfers gain speed on the top:**
- **Slope drive** [I, mechanics]: gravity along the board's heading is g·sinθ·cosψ, with ψ the angle from the fall line. In km/h each second, from `<scratch>/w5/out/drive.txt`:

  | ψ | Game 0–1 / 1–2 m | Real 0–1 / 1–2 m (H/d 0.73) | Slope to break even, flat drag 6–6.5 | Slope to break even, rail drag 10–12 |
  |---|---|---|---|---|
  | 30° | 1.7 / 6.1 | 9.1 / 12.3 | 12° | 21° |
  | 45° | 1.4 / 5.0 | 7.4 / 10.1 | 14° | 26° |
  | 60° | 1.0 / 3.5 | 5.3 / 7.1 | 21° | 39° |

  - **The drag figures** are the coordinator's rows: a flat board loses 6–6.5 km/h each second, a board banked 35° or more 10–12.
  - **On today's top,** every angle loses.
  - **On a real top,** a flat or lightly railed board at ψ up to 45° gains 1–6 km/h each second. A hard rail at ψ 45° or more still loses.
- **Near-crest water moving forward** [C, I]:
  - **Real:** the surface water at a real crest moves shoreward at 0.66–0.71 c here [C], and at 0.85 c at a plunger's onset (Derakhti, via KB).
  - **The game:** the board reads the depth-mean flow, q/h about 0.39–0.42 c at the crest, times a linear profile factor of about 1.06 (`PhysicalSurfWater.ts:693–726`).
  - **The effect:** faster crest water lowers the flow across a board that keeps pace with the wave. That means about 15–25 % less drag at 8 m/s along the crest [I].
  - **What it is not:** it is less drag, not a push along the crest.
- **Pumping** [I]: this is the rider's work, unsteady planing load. The water offers no extra energy for it. Pumping is the separate front-pump button on the surfer track. I opened no surfing source for it, and the search found none.

## 3. Levers that put the steepness 0–2 m ahead of the crest

Ranked by riding payoff, with realism, look, frame cost and risk. Frame costs are inferred and not timed (I ran no fps or GPU timing).

1. **A sourced crest shape in the shared surface** (`?crestShape=`, off by default). **Recommended**.
   - **The change:**
     - At each node near a crest, remap the solver's profile to the fully nonlinear profile for the local d and H/d.
     - Use a table built offline from the stream-function probe, provisional until our own Basilisk 1:50 run confirms it (lever 2).
     - Keep the volume.
     - Fade it out where the face is breaking strongly or the roller lens is on.
     - Apply it where the roller lens and carve already apply (`PhysicalSurfWater.ts:370–380`), so drawn equals felt and online stays exact.
   - **Payoff:**
     - 0–1 m from 3° to about 14–17°, and 1–2 m from 11° to about 22–24°.
     - Slope drive at ψ 45° on the top rises from 1–5 to 7–10 km/h each second.
   - **Realism:** the steady shape is sourced [C] and agrees with Carini's onset slopes [S]. It is symmetric and steady, so mark it provisional.
   - **Look:**
     - a peakier crest, about 0.25 m taller (0.91 H against 0.79 H);
     - a narrower face, with 4–6 m gentler (18° → 11°).
   - **Cost:** a crest search and a 1D table lookup per node. That is microseconds per felt sample on the CPU, and one pass over the zone's nodes on the GPU, probably under 0.2 ms on the M4 Pro [I].
   - **Risks:**
     - **Oblique and peeling crests:** finding the crest line there can leave kinks; see the staircase in `wave-methods.md` D.
     - **Crest-keyed parts sit low:** the lip launch, roller, foam and tube carve key on the solver's crest, so they would sit 0.2–0.3 m low unless they read the same shape.
     - **The catch band changes,** which matters for the catch and 3.9y.
     - **Classic:** it draws the same nodes, so it changes too (owner decision).
2. **Our own Basilisk 2D run of the Canyon bar** as the shape source for lever 1: 1:50, a regular 14 s wave of about 2.3 m at 3.1 m depth. This is the owner's named shape source. It gives the forward lean and the spilling crest that the steady reference lacks. It costs only offline compute and changes nothing in the game. The coordinator or the owner decides whether to spend it.
3. **A fully nonlinear solver** (the FUNWAVE-TVD form, `solver-rewrite-sketch.md`).
   - **Not for this.** The payoff for the crest is unproven:
     - Wei et al. 1995 claim better heights, speeds and kinematics [S, abstract].
     - Bacigaluppi et al. say this solver family under-shoals, with shorter, less steep shapes [S via KB].
     - The classic fully nonlinear, weakly dispersive model (Serre–Green–Naghdi) has a solitary crest radius of 2d²(d+a)/(3a²) ≈ 8.2 m here [C, closed form, not opened].
   - **Cost:** weeks of work, and 2–3× the step.
4. **Finer cells in the riding band** (0.5 or 0.25 m). Worth under 1° at 0–2 m [M, 1D] for 4–16× the cells. No.
5. **W3's levers** (a later onset, a plunge-leaning tip, a peakier tip) **and offshore wind.** The closure does not shape the top here [M, 1D]. In the game's own steady wave, raising H/d from 0.63 to 0.77 moves 0–1 m only from about 3° to 4.3° [C].
   - A plunging tip would be steep up top, but only for about 1 s at the break.
   - It would reopen his "spilling all the way in" decision and his tube rule.
6. **Rejected as fakes:** a push along the crest, a felt-only slope, or any extra drive on the top. They break one water and the no-hidden-push rule.

- **Later, not this round:** the reference also gives the crest's surface flow, 0.66–0.71 c against the game's 0.40 c. Feeding it to the board would lower drag up top. That touches the corrected-water flow and the rider's drag, so it belongs in its own round.

## 4. A measurement plan for the builder

**Phase A: today's water, measuring only, no switch.**
- **A1. The profile table.** Run the profile probe on seeds 1–5, through the board and at ±6/±12 m: slope bins, steepest point, crest radius, H/d and breaking share. This round has seeds 1, 3 and 4.
- **A2. The drag budget at the top. This is the gate.**
  - From the b rows (`carve-probe.ts:1391–1415`), for angled boards (ψ ≥ 30°) at 0–2 and 2–4 m, split dV/dt into slope drive, hull drag, rail and fin drag, and the relative-flow term.
  - Give each board's break-even slope, asin(drag/(g·cosψ)).
  - If most angled boards on the top need more than about 25°, report that before phase C. The headline line would then hang on the rail drag, which is surfer track.
- **A3. A wave-only measure.** Take the steepest 2 m chord 0–2 m ahead of the crest, in the board's column ±4 m.

**Phase B: an offline reference, no game change.**
- Build a table of stream-function profiles over H/d 0.45–0.75, d 2–4.5 m and T 10–16 s, using the existing probe at N 96.
- Above H/d of about 0.75 the steady wave nears its limit, so cap or hold the table there.
- Optionally, run our Basilisk 1:50 bar for the forward lean.

**Phase C: the switch, `?crestShape=ref`, with `=half` as a dose arm.**

**Arms:**
- off (the control);
- ref;
- half.

**Runs:**
- seeds 1–5;
- the 3.9w search string;
- the hisway:climb and climb1 drives;
- the 3.9x straight rides and the take-off bench.

**Pass lines:**
- **The headline:** angled boards (ψ ≥ 30°) at 0–2 m ahead show a median dV/dt of at least 0 km/h each second, over at least 10 rides per bin across seeds. Today's is −0.6 and −1.5 on 2 rides each [M, coordinator].
- **The shape:** at matched H/d, the 0–1 and 1–2 m bins sit within ±2° of the reference; the crest radius is at most 2 m; the steepest point is 0.8–2 m ahead.
- **One water:**
  - felt and drawn agree at the same points to 1 mm or better;
  - CPU and GPU tiers are identical;
  - the off arm is byte-identical to today, checked by hashing the sea at fixed steps.
- **The catch:** no worse than the control on the take-off bench.
- **The stability quick run:** no regression by the CLAUDE.md definitions.
- **60 fps at the Canyon** on his M4 Pro with his address, sea ≥ 0.99. The coordinator times it in a quiet window.
- **The look:** stills at midday with his switches (foam band, soft bar edge, midday face light, smooth see-through). The foam band, roller and lip must sit on the new crest.

**Controls:**
- the same seeds and drives;
- report the H/d at each crest;
- leave 3.9y's water and defaults untouched;
- give the arms their own worktree.

## Decisions only the owner can make

- **A shape layer over the solver for the face.** It would sit alongside the roller lens and the carve, drawn and felt the same. Is that "the water" for him?
- **Whether Classic shows the new crest.** One water says yes. His Classic rule says unchanged.
- **Whether to spend a Basilisk run** on the 1:50 bar.
- **Whether a gentler take-off band is acceptable** at 4–6 m (18° → 11°), which is real.

## What I did not check

- **Seeds and windows:** the profiles for seeds 2 and 5, and any time outside 2–6 s.
- **The reference's limits:**
  - The stream-function reference is steady and symmetric, with no forward lean and no roller.
  - It is under-resolved at H/d 0.77, so those numbers are indicative only.
  - No Basilisk run was done for the 1:50 bar.
- **Sources not reopened or not read:**
  - Carini's per-metre profiles (Fig. 4.11).
  - Bacigaluppi's under-shoaling sentence, which is via KB: the arXiv abstract I opened does not contain it.
  - Derakhti's 0.85 c, which is via KB.
  - The Serre formula, which I did not open.
- **The drag figures** are the coordinator's rows, not mine.
- **Untimed costs:** I ran no fps or GPU timing, so lever 1's cost is inferred.
- **The aside** about `crestBreaking` and `curlDistance` is not checked in play.
- **Downloads:** I downloaded no files. One web fetch of an arXiv PDF was saved automatically by the tool and was not used.

## Sources

- **Carini, R. J. (2019).** *Geometry, Kinematics & Energetics of Surf Zone Waves Near the Onset of Breaking Using Remote Sensing.* PhD thesis, University of Washington, https://digital.lib.washington.edu/researchworks/items/62cc24f5-5f09-43b5-9a42-ced8a78187b8. Read by W3; numbers via W3 and KB.
- **Martins et al. (2018),** *JGR Oceans,* https://purehost.bath.ac.uk/ws/files/170060912/Martins_et_al_JGR2018.pdf. Via KB.
- **Derakhti, Kirby, Banner, Grilli & Thomson,** a unified breaking-onset criterion, https://arxiv.org/abs/1911.06896. The abstract was opened; the 0.85 c is via KB.
- **Bacigaluppi, Ricchiuto & Bonneton (2019),** https://arxiv.org/abs/1902.03021. The abstract was opened; the under-shoaling point is via KB.
- **Wei, Kirby, Grilli & Subramanya (1995),** *JFM* 294, 71–92, https://www.cambridge.org/core/journals/journal-of-fluid-mechanics/article/fully-nonlinear-boussinesq-model-for-surface-waves-part-1-highly-nonlinear-unsteady-waves/9E86289EAA49580DEBF7202481786660. Abstract.
- **Bonneton et al. (2010),** fully nonlinear weakly dispersive modelling, https://arxiv.org/abs/1004.3480. Abstract: late shoaling needs fully nonlinear models.
- **Method, not opened:** Rienecker & Fenton (1981) and Fenton (1988), the stream-function method, implemented in `<scratch>/w5/probe/streamfn.mjs`.
- **Knowledge base and repository:**
  - `docs/research/water-physics/` (breaking, roller, correct shape, wave methods, solver rewrite sketch);
  - W3's answer (`claude/ride-everything:docs/research/water-physics/notes/w3-steep-takeoff/answer.md`);
  - the coordinator's speed-map table (17:41 UTC).

*The water-physics advisor (Claude Opus 5.5), 2026-12-14, 18:50 UTC.*

## Review by the orchestration (Claude Opus 5.5, 2026-12-14, about 18:53 UTC)

Checked against the outputs and the code. The other reviewer's text above is kept as written.

- **The profile through the board** (`out/analysis-all.txt`: 524 sections, 2–6 s after the stand) reads:
  - 3.0° at 0–1 m, 10.8° at 1–2 m, 17.7° at 2–4 m and 17.9° at 4–6 m;
  - the steepest point 19.9° at 4.25 m, and a felt crest radius of 7.7 m.

  It agrees with the orchestration's own speed map from 3.9w's rows (56 rides with a first turn, the slope read at each board's own place): 4.1°, 13.4°, 18.2° and 17.4°. The board's slope sits a median −0.06° from the section's (n 1130).
- **The breaking split** fits the reading that the equations set the top, not the breaking closure:
  - the top 0–2 m is as flat on sections that break as on those that do not: 3.0° and 10.8° against 2.8° and 9.9°;
  - the breaking sits 2–6 m ahead, where b > 0 on 44–90 % of the sections.
- **The game's equations reproduce the top.** Their own steady wave (`out/matched.txt`) reads 4.3°, 11.9°, 17.8° and 17.2°, with a 6.5 m crest radius.
- **The real-wave reference.** The stream-function solve at H/d 0.69–0.72 (N 128, `out/streamfn-conv.txt`) gives:
  - 12.8–16.2°, 21.7–23.2°, 18.0–18.4° and 10.7–11.7° in the same bins;
  - a crest radius of 1.2–1.7 m.

  At these heights N 160 did not converge, so the convergence check is N 96 against N 128 only.
- **The code:**
  - `src/wave/BoussinesqSolver.ts` takes the Madsen–Sørensen terms on the still depth d (the comment at :157–170; pBar and qBar at :733–744);
  - `PhysicalSurfWater.nodeHeight` (`src/physics/PhysicalSurfWater.ts:370–381`) is where the roller lens and the carve shape the one surface that is both drawn and felt.
- **The aside, checked in the code only:**
  - `waveFrame.ts:215–233` samples breaking at the crest's own place and height (CURL_BREAKING 0.3);
  - b is 0 at the crest in every profiled bin;
  - so `pocketTrim` (`src/game/pocketReflex.ts`) returns 0.

  It was not checked in play.
- **A procedural note:** one web read saved a paper's PDF automatically. It was not used, and the brief said to download nothing.
