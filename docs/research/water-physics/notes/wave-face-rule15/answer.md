# The 1.5 m wave that holds a surfer's speed: what the wave must become (water-physics advisor)

*Claude Opus 5.5, water-physics advisor, read-only design consult, high effort, 2026-12-08, written from about 15:20 UTC.
Code: `origin/main` ef78cb8f. Knowledge base: `origin/claude/ride-everything` 7cd477f3. I ran no game probe and changed no file.
Tags: [S] sourced (I opened the source this round, unless marked "via KB"), [G] the game's code or saved rows, [I] my inference.*

## For Vicente

- A 1.5 m wave can give a stable speed. Real surfers show it every day. Your rule is right.
- Today the game's 1.5 m wave cannot do it, for two reasons.
  1. **The face near the breaking part is too gentle.** It reaches about 18–20° just before it breaks. Once it breaks it drops to 13–17°.
  2. **The breaking part may run along the wave faster than a normal surfer can follow.** We have not measured this at the take-off yet.
- **Reason 1 comes from our breaking rule.** On 23 October you asked for "a less steep wave body" on the Canyon's sandbar. So the bar's waves start breaking early, at about 18°.
- **A real 1.5 m wave on a gentle sandbar spills.** Its face near the break is about 22–25°, and it stays near that while it spills (Carini, 4,200 measured waves). Ours starts a little lower and then drops fast.
- **A board keeps its speed only if the face under it is steep enough for the line the rider wants.** For a normal line along the wave, that is about 20–25°. On our 15–17° he has to point down the wave, so he ends at the bottom at about 17.5 km/h. That is what the test rider does today.
- **First step:** a switch, off by default, that puts a published breaking rule on the sandbar. Then we measure the face and the speed it allows.
  - Nothing new is drawn. The rider feels exactly the water he sees, online too.
  - It costs almost nothing per frame.
- **Vertical faces by the curl belong to plunging waves:** the bowl, reefs, the pool. On a gentle sandbar a real wave does not go vertical.
  - A vertical pocket in the bowl needs the Basilisk shapes brought to the Canyon. That is a bigger job, and your call later.
- **Big (2.4 m) does not fix this.** The angles stay the same and only the speeds grow. You were right: 3 m waves are not needed.
- **Your decisions:**
  - reopening your 23 October sandbar choice;
  - which published rule to use;
  - later, whether the wave should peel more slowly.

## 1. Why the face clamps, and why the Canyon catch shows only 14–21°

### The breaking closure is a slope limit
- **Onset** [G]: a cell breaks when its rise rate exceeds a threshold, `BoussinesqSolver.ts:521`:
  - the threshold is √(g d) × (onset + (end − onset) × ramp);
  - the strength is B = min(1, rise/threshold − 1), at `:522`;
  - the viscosity is ν = B δ² d η_t, capped at 0.3 d √(g d), at `:525` and `:130`;
  - the defaults are end 0.15, transition 5 and δ 1.2, at `:241`. The GPU kernel is the same, at `gpu/boussinesqWgsl.ts:452–459`.
- **Why that is a slope limit** [I]: a face of angle θ moving at c rises at η_t = c tan θ, so a rise-rate threshold is a slope threshold, tan θ* = k √(g d) / c.
  - On Canyon B's arm at Medium, d ≈ 2.2–2.7 m and c ≈ 5.6 m/s [G, 2026-11-10 consult; Canyon C ruling 3], so c/√(g d) ≈ 1.2.
  - So the onset fires at θ* = atan(k / 1.2), and the strength reaches 1 at twice that rise rate.
- **The ramp** [G]: after onset the threshold falls toward `end` = 0.15 over 5 √(d/g), about 2.4 s at 2.2 m.
  - The strength then reaches 1 at atan(0.30 / 1.2) ≈ 14° [I].
  - This is the 13–17° bore: the pool's breaking cells read 15° (p99 28°) [G, thrown-lip consult §2].

### Canyon B's bar runs a lowered onset
- `CANYON.barOnset` = 0.4 is the bars' onset where the bed is 3 m deep or less, easing to the spot's 0.65 at 4.5 m (`Bathymetry.ts:422`, `canyonOnset` `:1131`, wired at `SurfZoneSimulation.ts:1798–1813`). `BREAKING_ONSET.canyon` = 0.65 (`:1202`) [G].
- Its origin is your 2026-10-23 ruling, "a less steep wave body on the beach" (`Bathymetry.ts:413–421`) [G].
- At 0.40, θ* ≈ 18° [I]. That matches what was measured [G]:
  - B's arms: onset faces of 14–18° (Canyon C ruling 3);
  - B's arm: 20.7° at most over 3,356 faces, none of them 30° (C2 step 5e);
  - the catch rows: 14–21° under the board (3.9g).
- The bowl keeps 0.65 and the reef's gate (`bowlFrom` `:475`, `ageJoin` `:365`), where onset faces reach about 23° [G, ruling 3].
- **Correction to my 3.9g answer (§6c):** I quoted 27–33° ahead of the break. That is the 0.65 figure. On B's ridden arm the solver allows about 18–21°. C2 step 5e's attribution of its 20.7° to Sørensen's φ_B = 20° is a coincidence of numbers; the cause in our code is Kennedy at 0.40.

### Near the curl it is lower still: the inherited age
- The arm uses rule A (`barJoin` 0, `Bathymetry.ts:432`) [G].
- Under rule A a cell takes the breaking age of its up-slope parent and of both diagonals (`breakingAge.ts`, `inheritedAge`) [G]. That age enters the ramp even while the cell itself is not breaking yet (`BoussinesqSolver.ts:518–521`) [G].
- So the shoulder next to the curl starts with an eased threshold [I]:
  - a section that broke 0.5 s earlier lowers its neighbour's onset from 0.40 to about 0.35, which is 16°;
  - after 1 s it is about 0.30, which is 14°.
- This is why the faces under the board near the curl read 14–17° rather than the fresh 18–20°. The mechanism is inferred; the round's probe must count it.

### The roller does not change the slope
`SpillingRoller.ts` lays a thin aerated lens on the solver's face, 0.5–3 cm when young, and "never writes" the water [G]. The slope the board meets is the solver's.

### What the solver could reach without the closure, and what stops it [I unless tagged]
- **The best sourced closures.**
  - Kennedy at 0.65 gives 23.4° at the onset cell (p50; 18.3–27.7) and 25.9° as the steepest rising face in the 1 s after (max 32.8°), measured on the pool [G].
  - Every sourced closure fires at a front slope of 20–30°:
    - Sørensen, Madsen & Schäffer: 20°, easing to 10° [S via KB];
    - Bacigaluppi on our equations: 14–33°, default 30° [S via KB];
    - Kennedy: 0.65.
  - An onset above 0.65 is a hidden rule (thrown-lip consult §2).
- **Dispersion.** Madsen–Sørensen is weakly nonlinear and "under-shoals", giving shorter, less steep shapes (Bacigaluppi 2019) [S via KB]. The dispersive terms do not hold a face up.
- **Grid.** Without breaking, the crest passes η > 0.8 d (`SWITCH_RATIO`, `:11`) and turns hydrostatic. The front then sharpens to a shock spread over 2–3 cells: atan(1.4 / 2–3 m) ≈ 25–35° for a 1.4 m wave on 1 m cells. It never goes vertical.
- **Stability.**
  - Taller pre-break crests put more cells over 0.8 d and Froude 2 (`:598`), which means more mask edges. That is where thin cells blow up (`solver-stability.md`).
  - Hybrid switches oscillate and become sensitive to the mesh (Kazolea & Ricchiuto 2018) [S via KB].
- **Crest water.** The depth-mean crest water stays near η/(d+η) × c, about 0.3–0.45 c, whatever the closure [KB, `breaking.md`]. It cannot reach Derakhti's 0.85.

## 2. What the face must give, and the routes to it

### What a rider needs [I, mechanics; k from the game's rows]
- **The balance.** Riding at station on a face of slope θ, at heading ψ from the fall line, the drive along the heading must equal the drag: W sin θ cos ψ = k W. Here k is drag/weight.
- **The game's k.** The 3.9f rows give k ≈ 0.17–0.22 at 6–8 m/s [G, from its 40–55° on 17°].
- **The speeds that follow** (u is the water's onshore flow at the board):
  - speed along the crest: V_a = (c − u) tan ψ;
  - ground speed: √(c² + V_a²).
- **Medium's values** [G]: c 5.6 m/s and depth-mean u ≈ 1.9 m/s at the catch.
- **Check against today** [I]: a 15° slope over the board gives ψ_max 32–49° and 4.4–5.6 m/s through the water. That is today's 17.5 km/h ending at the foot.
- **To stay with the curl** the rider needs V_a ≥ c / tan α, where α is the peel angle. So the slope over the board's 2 m must be:

| Peel α | Ground speed asked | Slope over the board, k 0.17 to 0.22 |
|---|---|---|
| 30–36° (the 2026-11-10 consult's inference from the arm's 32° contours) | 9.7–11.2 m/s (35–40 km/h) | 23–38° |
| 43–51° (visible peel on B's upcoast +x arm at Medium, canyon-b frame probe, 2 seeds; arm angle at that time not checked) [G] | 7.2–8.2 m/s (26–30 km/h) | 16–25° |
| 50–55° (everyday) | 6.8–7.3 m/s (24–26 km/h) | 14–21° |

- **The real reference** [S]: Shormann & in het Panhuis 2020, Tables 3–4; GPS ground speeds on Oahu reef breaks:
  - the skill-6 rider: 10 ± 3 kW/m, about 1.3–1.4 m at 11–12 s [I]; maximum 7.3 m/s (26 km/h); bottom-turn entry 6.2 m/s (22 km/h);
  - skills 7–9 peak at 9.2–10.1 m/s;
  - a bottom turn lasts 0.8 s.
- **So the face must give** a 2 m chord of about 20–25° near the curl, held for at least about 1 s. If the peel is 30–36°, no 1.5 m face serves an everyday rider, in reality or in the game.

### What a real wave on this bed gives [S]
- **The bed.** B's arm is 1:50 (`upSlope`, `Bathymetry.ts:411`). At Medium ξb ≈ 0.02 / √(1.4/189) ≈ 0.23, which is spilling [I].
- **Carini 2019 (Duck lidar).** Hs 2–2.5 m, local bed 1:50–1:25 inshore.
  - The peak slope of a parabola fitted to the upper 80 % of the face (θq) peaks "just after the onset": 22° for spillers and 30° for plungers, inshore; 25.5° for spillers offshore.
  - "Spilling breakers maintain their maximum wave slope as they develop".
  - On a straight line fitted to the upper 80 %, the medians are 11.82° spilling and 16.45° plunging (95th percentiles 22.17° and 27.46°).
- **Derakhti 2020.** B ≈ 0.85 is reached "close to a time at which a vertical tangent appears on the crest front face", for plungers on 1:8. A vertical face at the curl belongs to the bowl (1:18, ξb 0.43–0.60 [G]), not to the arm.
- **Martins 2018.** The roller's face eases from 25° to 16–22° [S via KB].

### The routes

| Route | Face by the curl at onset | Roller after breaking | Held speed on Medium against Shormann | CPU / GPU cost | Risks | Code and spots |
|---|---|---|---|---|---|---|
| **(i-a) Vincent & Briggs pair on the bars: onset 0.45, end 0.35** (FUNWAVE's documented pair; Choi 2018's direction: a lower onset, a higher end) | ~20–22° [I] | Breaking stops below ~16° and reaches full strength at ~30°, so the bore can sit ~16–25° [I]. Spillers hold 22–25° (Carini), the roller 16–22° (Martins) | At a 43–55° peel, ~24–27 km/h held at 45–60° from the fall line, which is Shormann's band [I]. At 30–36°, no | One more per-cell value read per cell per step, under 1 % [I] | Less damping, so bores keep height and the inner bars and the white change. **Reopens your 10-23 ruling.** Its 0.45 is the start value the 10-23 consult advised. | A per-cell `end` field beside `onsetFactor` (`BoussinesqSolver.ts:183,521`), a WGSL `FIELD` slot and `P.endShare` → field (`boussinesqWgsl.ts:455`). Canyon B only |
| **(i-b) Kennedy's 0.65 on the bars** (Canyon before 10-23) | 23–28° (pool measured 23.4° p50 at 0.65) | Unchanged at 13–17° | Steep only ~0.5–1 s after onset, then the 13–17° bore again. Helps the take-off, not the hold [I] | None: the onset field already exists in WGSL (`FIELD.ONSET`, `:454`) | Breaks later and shallower. The 10-23 stalls and patches may return. **Reopens 10-23.** | `CANYON_B.barOnset` override behind a switch. Canyon B only |
| **(i-c) 0.5 m cells near the curl (D1)** | A few degrees at most: the slope limit does not depend on the cell [G, thrown-lip F4; 0.5 m render nodes gave +0.5°] | Unchanged | No gain | About 8× the zone's solver cost [KB] | Thin-cell blow-ups | Solver grid. Not recommended |
| **(i-d) Another closure** (Sørensen's slope trigger, or a Tissier/Kazolea slope switch to a shallow-water shock) | 20–30° (the triggers are 20–30°) | Either 10° (Sørensen) or a numerical 25–35° shock (2–3 cells) | No better than (i-a) | Small to moderate | Kazolea: switch oscillation, mesh sensitivity. The shock's slope is numerical, not sourced | A new breaking path. Not recommended |
| **(ii) The library's face near the curl (C2 `?wave=library` brought to the Canyon)**: the case's single-valued face written into the nodes, drawn = felt | Pool library: 35.9° then 47.3° local, chord2 30.9° then 38.2°, over 6–9 m of crest for ~1.1 s before the throw [G] | The library's broken frames (29.5° local, 18° upper80), then the live 13–17° bore | In the bowl, at least 25 km/h in the pocket while it lasts. On the arm, nothing: no case exists at 1:50 (the box is s 0.036–0.105), and a real 1:50 case would spill at ~22–25° anyway [I] | Pool blend under 0.2 ms [KB]; the GPU tier's path is unchecked | One water holds if the nodes are felt and the crest keys are synced (C2's design). But: pops where crests are seen late (T3), seams (J1–J6), the felt case flow. The pool's tube-body falls were under the loft; the bottom-turn face has no loft (step 5e) | `ZoneNodes` and `zoneSurface` at the Canyon, a lane field and keep rule (C2's scaling step); new Basilisk cases for any bed outside the box. Weeks |
| **(iii) Near-surface flow** (the profile's u at z = η, instead of the depth mean) | None: it does not change the face | None | No gain. u rises from ~0.35 c to ~0.4–0.55 c [KB], c − u falls 10–25 %, so V_a falls by the same share [I] | Microseconds per board sample, CPU | Second derivatives blow up at sharp fronts. It must be the one flow for every reader, or it becomes a hidden push | Probe on saved rows only |

### Big (Hs 2.4 m, Tp 14 s) [I]
- **The arm.** It still spills at 1:50 (ξb ≈ 0.23). It breaks at 3–3.5 m, where the onset field gives ~0.43–0.5 and faces of ~19–22°.
- **No change in angle.** The face limit is a slope limit, so the angles do not change with size. Speeds grow by c, about 1.2×, and the peel's demand grows the same.
- **Under (i-b)** Big's sets break a few metres further in. Your "no close-out across the floor" is safe, because the depth easing already returns 0.65 at 4.5 m.

## 3. Prior attempts (checked)

- **Do not retry the thrown lip** on a sea that does not make its own steep face (`ONBOARDING.md` on main). Kennedy holds the pool's face near 23°. Nothing here throws a lip.
- **No onset above 0.65** (a hidden rule, thrown-lip §2). (i-a) and (i-b) use published values of 0.65 or less.
- **The crest-speed (U/C) trigger** cannot work on the depth mean (`breaking.md`, 2026-09-30). Not used.
- **Finer cells (F4/D1)** do not lift a slope limit. C2 5e: 0.5 m nodes gave +0.5°. Not recommended.
- **Switching Kennedy off over the throw (F5):** unsourced. Not used.
- **The Bernoulli crest rule (F3):** our crest is too low. Not used.
- **2026-10-23:** the bars' onset was lowered to 0.40 by your ruling. Rule A was chosen because the gate broke the arms in patches.
  - (i-a) and (i-b) reopen the onset.
  - I do not propose changing rule A. I propose measuring its easing at the curl.
- **2026-11-08, Canyon C ruling 3:** onset and gate tweaks gained nothing at C's take-off. That was because C's take-off waves rarely broke there (H 0.86 m). B's arm does break at the take-off (4 of 11, at 15.8–20.8°), so the closure binds there.
- **2026-11-10:** "leave Kennedy onsets alone; a steeper ridden face comes only from the swept profile's pre-throw frames."
  - That held for the plunging face. For a spilling bar, the measured target is now Carini's 22–25° maintained, and only the closure sets that.
  - That consult's other advice, an opt-in arm with ~60° contours for a 50–55° peel, is still waiting for you.
- **C2 step 5e:** the steep face exists only under `?wave=library` at the pool. Bringing it to the Canyon is "a round of its own".
- **3.9g:** the corrected flow is kept. The old flow is not restored for the prone phase.

## 4. A first round behind a switch, off by default

**What it builds** (W1, Canyon B only, `?barBreak=vb|kennedy`):
- `vb`: the bars' onset 0.45 and end 0.35, keeping the depth easing back to 0.65/0.15 at 4.5 m and the bowl's rules. This needs a per-cell `end` field on the CPU and in WGSL.
- `kennedy`: the bars' onset 0.65. This needs no new field.
- A face-and-hold probe. One game process, files outside the repository.

**Its bars** (Medium and Big; 3 seeds × 12 periods; the arm from x −112 to `bowlFrom`; CPU, plus a GPU parity run):

| Bar | Pass | Source |
|---|---|---|
| Face by the curl at onset | Local p50 ≥ 22°; 2 m chord p50 ≥ 20° (today: at most 20.7°) | Carini spilling θq 22–25.5° [S] |
| Face held 0.5–2 s after onset, 2–6 m ahead of and behind the curl | 2 m chord p50 18–25° | Spillers "maintain" (Carini); roller 16–22° (Martins) |
| Crest water | Depth-mean and reconstructed surface u/c at onset, reported, within ±10 % of today | Not a target: 0.85 c is out of reach (§1) |
| Inherited onsets | Share of curl-adjacent onsets with age > 0, and their faces, reported | Tests the mechanism in §1 [I] |
| Stability | No NaN; Froude-cap hits and switched cells within +20 % of today; CPU/GPU parity within the existing tolerance | `solver-stability.md` |
| The break line | Arm white-line length ≥ 80 % of today (frame probe); take-off breaks ≥ today's; Big no close-out across the floor | Your 10-23 bars |
| The peel | Visible peel at the take-off, and the ground speed it asks (c / sin α) | Settles the table in §2 |
| Held speed | From the measured chord slope: ψ_max = acos(k / sin θ) and the held ground speed, with k from the rider's rows. Then one bot line at ψ 50° and 60° for 3 s after the stand: on the face (≥ 0.3 of its height) for ≥ 2 s at ≥ 6 m/s ground | Shormann skill 6: 6.2–7.3 m/s [S]. A probe of the wave, not of feel (rule 3) |
| Rule 1 | Switch off: Canyon bytes and the default game byte-identical; `tsc` and suites pass | — |

**Expected** [I, p is my confidence]:
- `vb`: the onset bar p 0.4, the hold bar p 0.6.
- `kennedy`: the onset bar p 0.6, the hold bar p 0.2.
- The held-speed bar on the arm: p 0.5 if the peel measures 43–51°, and under 0.1 if it measures 30–36°.

## 5. His to decide

1. **Reopen your 2026-10-23 "less steep wave body" on the bars**, behind a switch: yes or no.
2. **Which published rule leads:** `vb` (my recommendation: it is the only one that keeps the spilling face, as real spillers do) or `kennedy`.
3. **If the peel measures 30–36°:** the slower-peel arm (the 2026-11-10 advice) as a separate bed round.
4. **Later:** a vertical pocket in the bowl from the Basilisk library at the Canyon (route ii), a multi-week round.

## Sources

- [Carini 2019, UW PhD thesis](https://digital.lib.washington.edu/researchworks/items/62cc24f5-5f09-43b5-9a42-ced8a78187b8): θq, upper-80 % medians, Duck FRF, 1:50–1:25 [S, field lidar].
- [Derakhti et al. 2020, arXiv 1911.06896](https://arxiv.org/pdf/1911.06896): B ≈ 0.85 near the vertical tangent [S, BEM and LES models].
- [FUNWAVE-TVD, wave breaking](https://fengyanshi.github.io/build/html/wavebreaking.html): Kennedy 0.65/0.15, Vincent & Briggs 0.45/0.35, δ 1.2, Choi 2018's direction, the 0.8 switch [S].
- [Shormann & in het Panhuis 2020, PLOS ONE 15(4): e0232035](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0232035): Tables 3–4, GPS speeds, Oahu breaks [S, field].
- Via the knowledge base, not reopened this round: Martins et al. 2018 (roller); Sørensen, Madsen & Schäffer 1996; Bacigaluppi et al. 2019; Kazolea & Ricchiuto 2018.
- Game rows: the thrown-lip consult §2, C2 step 5e, Canyon C ruling 3, `docs/research/canyon-b-2026-11-01/runs/medium-s1.txt` and `-s2.txt`, the 3.9f and 3.9g rows.

## The coordinator's check (Claude Opus 5.5, 2026-12-08, about 15:35 UTC)

I read the cited code on `origin/main` `ef78cb8f`:
- `Bathymetry.ts:411`: `upSlope: 1 / 50`. `:413`: the owner's 2026-10-23 ruling, "a less steep wave body on the beach". `:422`: `barOnset: 0.4`. `:432`: `barJoin: 0` (rule A). All as quoted.
- `BoussinesqSolver.ts:515–527`: the threshold is `√(g · still) · (onsetHere + (kennedy.end − onsetHere) · ramp)`, and the ramp takes the inherited age (`inheritedAge`) before the cell's own strength. `:241`: the defaults end 0.15, transition 5, δ 1.2. As quoted.
- `SurfZoneSimulation.ts:1202`: `BREAKING_ONSET.canyon` 0.65. `:1798–1811`: the bed's onset field through `canyonOnset`. As quoted.
- **The slope limit, recomputed:** atan(0.40 / 1.2) = 18.4°, and atan(0.30 / 1.2) = 14.0° at full strength. Both match the measured 14–21°.

**What I did not check:** the sources' numbers (Carini, Shormann, FUNWAVE). I take them as cited. The routes' predictions are the advisor's inferences, and the round's probe settles them.
