# W3: a steeper take-off on the corrected water (water-physics advisor)

*Read-only consult, high effort. Code read at `claude/one-physics` a22cc894; the branch `claude/steep-takeoff` 4e5a8742 adds only its brief, so nothing under `src` differs. The W1, W2c, 3.9g and hull-lift records are cited by branch. Tags: [S] sourced (I opened the source this round unless it is marked "via KB"); [M] measured from code or saved rows; [I] inferred.*

## The answer in five lines

1. **For a real 1:50 beach-break spiller at this swell, the face at the peak reaches 21–22° at onset and 25.5° just after.** About 1.4 s before onset it is about 17°. Plungers reach about 30° [S, Carini 2019, Duck, Hs 2.2 m, Tp 14 s, bed 0–1:50].
   - So 19–22° under the board is realistic, but only in about the last second before the peak spills.
   - 22–24° is the top of the spilling range and the start of the spill–plunge transition.
2. **The game's V&B wave is close to that at onset.** On Big it gives 21.0° [M, W1].
   - The window's 12.6–13.7° median and 17° peak match a real spiller 1.5–3 s before onset [S + M].
   - So the corrected-water rider is trying to catch the wave too early, or too high on the face, rather than on a wave that is too gentle.
3. **In this solver the face at the catch is set by the breaking onset, not by the bed.** The Kennedy rise-rate test is a slope limit [I, rule-15 consult, confirmed by W1].
   - Within published onsets (0.65 at most), the window's steepest face tops out at about 20°. Kennedy from −12 m already measured 20.0° and 8 of 39.
   - **No sourced wave knob puts 22–24° under the corrected-water board's middle** [I].
4. **"An earlier onset" steepens nothing here.** It does the opposite: an earlier onset gives a gentler face. A steeper take-off needs a **later** onset, the way a plunge-leaning peak breaks later and taller.
5. **Two traps for the builder.**
   - The start is fitted to the old 0.40 onset. Any later onset needs its own start.
   - On Big, `vb`'s "0.45" is only about 0.52 where the sets break, because of a depth-easing artefact.

## 1. Real take-off faces

**The game's Big** [M]:
- The sea:
  - Hs 2.4 m, Tp 14 s, spread slider 0.2, cos-2s exponent s = 150, direction 0 (`src/game/SurfConditions.ts:80`; `src/game/PhysicalMode.ts:115`);
  - JONSWAP γ 3.3 (`src/wave/SeaState.ts:41`);
  - the height is given at 5 m depth (`src/wave/SurfZoneSimulation.ts:1441,1448`).
- Deep-water equivalent [I, linear shoaling]:
  - H0 ≈ 1.9 m (Ks 1.28 at 5 m) and L0 = 306 m.
  - On the 1:50 bar, ξ0 ≈ 0.26 and ξb ≈ 0.21 (Hb 2.5–2.9 m). That is **spilling**: ξb < 0.4 [S, Battjes 1974, via the Iribarren table].
  - Along the rays the bar reads 1:40–1:45, which gives ξb 0.23–0.28 (`src/wave/Bathymetry.ts:403–405` says 0.2–0.3).

**Field: Carini 2019** [S]. Duck, NC, lidar and IR, 4,290 waves; 414 spilling and 110 plunging breakers with the onset checked by hand. On 08 Nov the AWAC at 3.5 m read **Hs 2.2 m, Tp 14.0 s** over a bed of 0 to 1:50. That is almost exactly our Big on our bar.
- **θq** is the steepest slope of a parabola fitted to the upper 80 % of the face. It is the steepest-point measure, comparable to W1's "local" [I].
- **At onset:**
  - spilling 22° on the onshore transect (bed 1:50–1:25) and **25.5° just after onset** offshore (bed ≤ 1:50);
  - plunging **30°** on both;
  - spilling breakers "maintain their maximum wave slope as they develop".
- **Breaking against non-breaking:** the two are equally likely at θq 10–20° and γ 0.45–0.8. Spilling and plunging are equally likely at **θq 22–28°**, γ 0.50–0.85.
- **γ at onset:** spilling 0.63 / 0.71, plunging 0.73 / 0.81 (onshore / offshore). Plungers break later and taller.
- **Before onset** (Fig. 3.7b, read off the plot, so ±1–2°; L ≈ c·T ≈ 7.3 × 14 ≈ 100 m [I]):

  | Time before onset | Spillers, θq | Plungers, θq |
  | --- | --- | --- |
  | 0.2–0.3 L (3–4 s) | 13–16° | 17–20° |
  | 0.1 L (about 1.4 s) | about 17° | about 23° |
  | 0.05 L (about 0.7 s) | 19–21° | — |
  | at onset | 21–22° | 27–29° |
  | just after onset | 25.5° | — |

- **The line fit to the upper 80 %** (all stages, a face average) has medians of 11.8° for spillers and 16.5° for plungers. The 95th percentiles are 22.2° and 27.5°.
- **About 1 breaker in 5 plunged** on this barred beach (110 of 524).

**Plungers, modelled:**
- Our own Basilisk C2 library (bed 1:28–1:9.5) [S via KB, `sources.md`]:
  - the steepest local front slope is 10–21° about 1.4 s before the face goes vertical, and 30–52° about 0.7 s before;
  - the face spends 1.2 s in 25–45° at 1:28–1:18, falling to 0.5–0.6 s at 1:9.5.
- Pick & Feddersen 2026 [S via KB]: the face steepens faster on steeper beds; the rate collapses on s/(H0/h0)^1.5.
- Derakhti 2020 [S via KB]: a plunger's crest face goes vertical as the crest water reaches about 0.85 c.

**The take-off itself:**
- Kimura & Kakinuma 2016 [S, modelled]: a 2 m, 10 s wave on 1:10 (plunging) against 1:100 (spilling).
  - The take-off needs enough paddling speed not to be overtaken, plus a net force down the face: gravity along the slope together with the surface's own acceleration.
  - With enough paddling speed, the plunging case offers a **larger surfable area seaward of the break point** than the spilling case.

**Is 19–24° under the board's middle realistic for Canyon Big?** [I, from the above]
- **19–21°: yes.** It is a 1:50 spiller within about 0.05–0.1 L (5–10 m, about 0.7–1.4 s) of onset. That is how spillers are caught, on the peak as it starts to feather. θq is the steepest point, so the board's middle reads a little less.
- **22–24°: only for the steeper sets,** the transition band and the plunging fifth. On a 1:50 bar it is not typical.
- **Above about 25° under the board** belongs to a plunge-leaning peak: ξb ≥ 0.4, which is a bar of about 1:25 or steeper.

**The game against the real wave** [M against S]:

| Measure | Game, Big | Real (Carini) |
| --- | --- | --- |
| Face at onset, `vb` | 21.0° local, 20.6° 2 m chord (W1) | spillers 22–25.5° |
| Face at onset, `kennedy` | 26.4° (W1) | at the spill–plunge transition |
| Crest speed | 6.1–6.8 m/s | 6.8–7.6 m/s |
| Window median, corrected water | 12.6–13.7° (W2c) | spillers 1.5–3 s before onset |
| Window steepest, corrected water | about 17° (W2c) | |

- **Reading the table:** at onset the game is about 1–4° below a real spiller. The window samples the wave too early.

## 2. Where the take-off face comes from in the game (Canyon B, Big, `barBreak=vb`, `flowW=kinematic`) [M]

**The harness.** The probe's base address is `?canyonWaves=true…` (`docs/research/stability/speed-read/speed-probe.ts:314`), so the bed is version B. `barBreak` acts only on bed `b` (`src/wave/SurfZoneSimulation.ts:1981`; switch at `src/game/PhysicalMode.ts:497–498,729–731`; bed at `:2000–2006`).

**Bathymetry and the bar:**
- `CANYON_B` is defined at `src/wave/Bathymetry.ts:574`.
- The upcoast peak (`src/wave/Bathymetry.ts:411`): tip x −112, `upSlope` 1/50, crest 2.6 m deep at z −130, rounding 12 m.
- The arm angle is 40°, with a knee of 15 m (`src/wave/Bathymetry.ts:406`). The floor is 5 m (`src/wave/Bathymetry.ts:386`).
- The profile is `top·d + (slope − top)·rounded(d + crestZ, barKnee)` (`src/wave/Bathymetry.ts:1012–1027`).
  - With top = 2.6/130 = 1/50 = `upSlope`, **the bar is a plain 1:50 ramp from the 5 m floor to the waterline**: no knee, no crest, no trough.

**The take-off and the start:**
- Big breaks at 0.95 + 1.11 Hs = **3.61 m** (`src/wave/SurfZoneSimulation.ts:1543,1583–1591`). That is z ≈ −180 on the tip's axis (`takeOffPoint`, `:1688–1716`).
- The start is 3 m seaward (`CANYON_RIDE_LINEUP`, `:1617–1621`) and 10 m toward −x (`:1672`; probe `:1322–1323`). There the break contour lies about 3.0 m further in than at the tip.
- Both fits were measured on the bars' **0.40** onset ("Re-measure if the bars, their breaking or the swells change", `:1541,1615`).

**The bar-break rule:**
- The threshold is √(g·still)·(onset + (end − onset)·ramp) and the strength is rise/threshold − 1 (`src/wave/BoussinesqSolver.ts:531–538`). The defaults are end 0.15, transition 5 and δ 1.2 (`:254`). The onset is multiplied by the wind's `onsetScale` (`:505`) and by the per-cell factor (`:638–648`).
- `vb` is 0.45 / 0.35 and `kennedy` is 0.65 (`src/wave/Bathymetry.ts:1149–1152`).
- Both are blended by depth: the bars' value at ≤ 3 m, easing back to the spot's 0.65 / 0.15 by 4.5 m (`onsetShallow` and `onsetDeep`, `:422`; `canyonOnset` `:1131–1137`; `canyonEnd` `:1160–1166`). They are wired at `src/wave/SurfZoneSimulation.ts:1979–2001`.
- **Big's break depth sits inside that easing.** At 3.61 m the depth share is 0.64, so `vb` works out to an **onset of 0.52 and an end of 0.28**, and today's 0.40 works out to 0.49 [M, arithmetic on the code].
- This matches W1's Big onset faces as atan(k/1.31–1.39): 19.4°, 21.0° and 26.4° for today, `vb` and `kennedy`.

**Shoaling:** the Madsen–Sørensen solver at B = 1/15 under-shoals ("shorter and less steep", Bacigaluppi 2019 [S via KB]). The face rises until the onset test fires. That makes the onset the face's ceiling.

**The swell:** see §1. Tp matters only through L0 and ξ, which the solver's closure does not read. The game's lip-type test does read ξ, but the Canyon never throws a lip (below).

**The crest along the shore:**
- s = 150 gives long crests.
- The V of 40° arms with 12 m of rounding focuses the swell on the tip, so the arms carry 0.65–0.75 of the tip's height (`src/wave/Bathymetry.ts:399–402`).
- Breaking starts at the tip and passes along the crest by rule A (`barJoin` 0, `:432`). The inherited age eases its neighbours' threshold, but on Big `vb` that costs only about 0.3° (W1: chord2 20.5° inherited against 20.8° fresh) [M].

**The corrected water** changes only the water's vertical velocity (`flowY`, `src/physics/PhysicalSurfWater.ts:721–731`). The surface, and so the face, is identical on today's water and the corrected water [M].

**The window and the measure:**
- The window opens at ≥ 0.8 c and ≥ 3 m/s, at least halfway up the face, 2–4 m ahead of the crest on Big (`src/physics/takeOffCue.ts:28–41`).
- `sM` is the slope along the board's **heading** at its middle (`speed-probe.ts:1094–1101,1128`).

**Lips:** the Canyon is a spilling spot and throws no lip at any ξ (`src/wave/SurfZoneSimulation.ts:1038,2911–2915`).

## 3. The levers: at most three, ranked by realism

The table below scales each onset to the face it gives, as atan(k/1.31–1.39) from W1. It then scales the window's steepest face as 0.75–0.80 of the onset tangent, the ratio W2c's best starts gave (`vb` 21.0 → 17.3; `kennedy` 26.4 → 20.0) [I].

| Effective onset where Big breaks | Face at onset | Window's steepest |
| --- | --- | --- |
| 0.52 (`vb` today) | 21° | 16–17° (measured 17.0–17.3) |
| 0.58 | 23° | 17.5–19° |
| 0.62 | 24.5° | 18.5–20.5° |
| 0.65 (`kennedy`) | 25–26° | 19.5–21° (measured 20.0–20.4) |
| 0.70 / 0.75 / 0.80 | 27 / 29 / 31° | 21–23 / 22–24 / 23–26° (**above any published onset**) |

**Drive:** each step of face adds gravity drive along a board lying on it. From 17° to 20 / 22 / 24° that is +38 / 64 / 89 N for about 79 kg [I, W·Δsin θ]. Today's water carried a hidden push of 60–150 N (3.9g). So replacing that push needs a face of about 22–26° under the board, which is the plunging range.

### Lever 1 (most real for this wave): a later onset where Big breaks, within the measured range for 1:50 spillers

- **The real wave.**
  - 1:50 spillers at this swell peak at 22–25.5° (Carini). `vb` stops at 21°.
- **The knob,** in its smallest form: `onsetDeep` 4.5 → 4.0 / 3.8 m for the bars, read only with `barBreak=vb`.
  - This is a dev switch on the research branch, for example `?barDeep=`.
  - It gives an effective onset of **0.58 / 0.62** at 3.61 m [M, arithmetic].
  - It keeps `vb`'s 0.45 / 0.35 at 3 m and less, so Medium (2.5 m) is unchanged.
  - A third size, 3.7 m, gives 0.64, about `kennedy`'s onset with `vb`'s end.
- **The expected result,** in the window: about 18.5 / 19.5 / 20° [I]. 20–24° is not reachable this way.
- **What else it changes:**
  - **Breaking:** Big breaks later and a little further in, so the start must move with it (§4.5).
  - **Stands:** the wave stands up longer before it breaks. That is the trait he called "unrealistic" in `kennedy` (12-09), here milder.
  - **The floor:** breaking across the floor falls, since the onset rises only toward 0.65.
  - **The curl:** it starts at about 23–25° and then relaxes to `vb`'s about 20° hold, because the end is unchanged.
  - **The white line:** unchanged at Medium.
  - **Lip and tube:** none.
  - **The look:** a slightly taller, later peak on Big.
- **Realism:** 23–25° at onset is inside Carini's 1:50 spilling range, so the face values are sourced. The mechanism, a depth-keyed onset, is the game's own artefact (§4.4) [I].

### Lever 2 (real, but it changes the spot): a plunge-leaning peak, a steeper seaward face at the tip with the onset its breaker type calls for

- **The real wave.**
  - ξb 0.21 → 0.35 (1:30) or 0.43 (1:25) puts the peak in the spill–plunge band.
  - Carini: 22–28° equally likely, with γ rising to 0.73–0.81.
  - Pick & Feddersen: the face steepens faster.
  - Kimura & Kakinuma: a larger take-off area.
- **The knob,** in two parts that must be tried together and apart.
  - **The bed:** a crest, or knee, at about 3.0 m on the tip's axis with a 1:25–1:30 face seaward of it.
    - The fields are `upCrestDepth`, `upCrestZ`, `upSlope` and `barKnee` (`src/wave/Bathymetry.ts:406,411`).
    - It should be limited to about ±15 m of the tip and faded over about 10 m along the shore. The bar's profile is per bar, so this needs a small dev switch.
  - **The onset:** keyed to the game's own local ξ (`iribarren()`, `src/wave/SurfZoneSimulation.ts:2650`).
    - 0.45 at ξb ≤ 0.3 (V&B, a spilling mound) up to 0.65 at ξb ≥ 0.45 (Kennedy, calibrated on plunging cases).
    - The endpoints are sourced. The blend between them is inferred.
- **The expected result:** the same about 20° in the window as `kennedy` [I].
  - **The bed alone will move the face little.** The closure is the slope limit, and the 1:15 and 1:27 bends of the reef arm moved no faces (`src/wave/Bathymetry.ts:244–246`) [M, earlier round].
  - A null bed-only arm says that about the solver, not about real bars.
- **What else it changes:**
  - **Where it breaks:** Big's take-off moves about 20–25 m shoreward onto the new face. Medium and Small break on the gentle top.
  - **Closeouts and peel:** risk. A 2 m knee in 2026-10 "broke the arms in patches" and stalled them (`src/wave/Bathymetry.ts:395–398`). The peel, 28–34° on Big, is already the binding limit (W1).
  - **The curl:** steeper at onset.
  - **Lip and tube, his decision:** a plunging peak drawn without a lip. The Canyon is a spilling spot (`:2911–2915`). His rule "tubes wherever the physics plunges" would then ask for a tube at the Canyon, and the reef tube is his last stage.
  - **His earlier decisions:** this reopens his 10-23 "one bar, spilling all the way in".

### Lever 3 (real, smallest): a peakier crest at the tip

- **The real wave.** Refraction over a sharper bar tip focuses the peak: it is taller, breaks deeper and has a shorter crest.
- **The knob:** `upRounding` 12 → 6 m, or `barAngle` 40 → 45–48° (`src/wave/Bathymetry.ts:406,411`).
- **The expected result** [I]:
  - the tip's height rises about 5–15 %;
  - Big breaks about 0.2–0.5 m deeper;
  - through the depth easing the onset rises to about 0.55–0.60 and the face about 1–2°.
  - The gain comes through the artefact, not real physics.
- **What else it changes:**
  - at 60–65° the arms peeled at 60–70° and their white stalled 10–20 m from the tip (`:399–402`);
  - lower arms mean more of `vb`'s patches;
  - the start moves.

**Not a bar, but free: offshore wind.**
- The in-game "offshore" setting (−5 m/s, `src/game/SurfConditions.ts:149`) scales the onset by 1.04 at Big's depth (`windOnsetScale`, `src/wave/SurfZoneSimulation.ts:1424–1434`, clamped at 1.1).
- That is about +0.5–1°, and +2° at the clamp [M, arithmetic].
- The direction is sourced: offshore wind raises Hb/hb by up to about 10 % (Douglass 1990; King & Baker 1996, as cited in the code). Offshore wind also gives fuller overturns (Feddersen 2023, via KB).
- It is a zero-code control arm (C2).

**An optional bound, not a candidate.** One arm at an effective onset of 0.75 would answer "is a steeper face enough at all?": about 22–24° in the window. It is above every published onset, which earlier consults called a hidden rule. Label it unsourced and never ship it. Whether to run it is the coordinator's call.

**My expectation** [I]:
- Lever 1 at 0.62–0.64 with its own start: L1 (≥ 12 of 42 at 15–19 km/h) with p ≈ 0.2. It is about `kennedy`'s 8 of 39, plus `vb`'s steadier curl.
- The bound arm: p ≈ 0.4.

## 4. What the builder should know before steepening

1. **Most of the face gap is the board's place, not the wave.**
   - Today's water and the corrected water have the same surface (`PhysicalSurfWater.ts:721–731`). On the identical `vb` waves, today's board read a 16.9° median and the corrected board 12.6°. Their steepest readings were 17.5° and 17.0° (W2c `out/existing.txt`).
   - The corrected board reaches 0.8 c only near the crest, on the convex shoulder.
2. **But the wave's face does select the stands** [M, small n].
   - Two of K0's three stands were on the two waves where today's board read the steepest faces (s2 w12 21.6°, s3 w10 22.9°).
   - Waves today read at 19–20.6° (s1 w9, s2 w5, s2 w16) did not stand on the corrected water.
   - So the corrected water needs about 21–23° offered in the window's band of 2–4 m ahead of the crest. A real 1:50 spiller offers that only about 1 s from onset.
3. **Add a wave-only face to every arm,** with `sM` beside it.
   - **The measure:** the steepest 2 m chord 2–4 m ahead of the crest, in the start's column ±4 m, from the window's opening to 1 s after it, and at each wave's onset.
   - **Why:** this separates "the wave got steeper" from "the board sat lower". A board that drops in moves onto steeper water, so `sM` before the pop is partly an effect of the stand.
   - **The window's length:** misses run 2 s and stands under 1 s. The steepest face is therefore a maximum over unequal lengths.
4. **The depth-easing artefact.**
   - Big breaks inside `onsetShallow`/`onsetDeep` (3 → 4.5 m). Moving Big's break 0.3 m deeper raises the effective onset by about 0.05 and the face by about 2°, whatever the cause.
   - Report the effective onset at each arm's break cell.
5. **The start.**
   - `CANYON_TAKE_OFF_DEPTH` and the 3 m start were fitted on 0.40. W2c's `kennedy` went from a steepest face of 16.9° at 0 m to 20.0° at −12 m: that was the start, not the wave.
   - Each arm needs its own 90 % break depth at the tip (the fit's own definition) and the start placed 3 m seaward of it, plus your startOut sweep.
   - Otherwise an arm measures where it started.
6. **`sM` is along the heading** (`speed-probe.ts:1100`). It reads tan θ·cos ψ off the fall line, an error of 1° at most for ψ ≤ 15°. Log |∇η| from the row's `sl` too.
7. **Wrong-way premises.**
   - "An earlier onset" gives a gentler face. The 10-23 0.40 onset was an earlier onset, made for "a less steep wave body".
   - Do not compare the arms with today's 12.7° stands: those carry the hidden 60–150 N push.
8. **The board's float is unchanged by any wave arm.**
   - The corrected-water board sits tail-deep: 46 cm under before the window, 11° to the face within it (hull-lift note, rank 1).
   - So a steeper face drives it less than a board lying along the face. The drive numbers in §3 are an upper bound.

## His decisions (not mine)

- **Lever 1:** a later onset where Big breaks. The wave stands up longer, which is milder than what he disliked in `kennedy`.
- **Lever 2:** a plunge-leaning tip. It reopens his 10-23 "spilling all the way in", and it raises the tube question at the Canyon.
- **Whether the window may open as the peak starts to spill.** That is the realistic spilling take-off, and his L3 rule bounds it.

## Sources read this round

Per the coordinator's request, each item below is what I fetched, and how. I made no downloads after the coordinator's message. The file named `core.pdf` turned out to be an HTML page, not the paper, and I did not use it.
- **Downloaded (PDF) and read as text, with figure pages 53–54 rendered to read Figs. 3.7 and 3.9:** Carini, R. J. (2019). *Geometry, Kinematics & Energetics of Surf Zone Waves Near the Onset of Breaking Using Remote Sensing.* PhD thesis, University of Washington. https://digital.lib.washington.edu/researchworks/items/62cc24f5-5f09-43b5-9a42-ced8a78187b8 (PDF: https://digital.lib.washington.edu/researchworks/bitstreams/0a6d0673-4183-4560-9a9e-2f27c7b3f7f4/download)
- **Downloaded (PDF) and read as text:** Kimura, A. and Kakinuma, T. (2016). Physical requirements for a takeoff in surfing. *Coastal Engineering Proceedings* (ICCE 2016). https://icce-ojs-tamu.tdl.org/icce/article/download/8249/pdf/32221
- **Downloaded, not used:** https://core.ac.uk/download/483550855.pdf. It returned an HTML page.
- **Read as a web page:** Iribarren number, Wikipedia, with the breaker-type table citing Battjes, J. A. (1974), Surf similarity, *Coastal Engineering Proceedings* 1(14), 466–480. https://en.wikipedia.org/wiki/Iribarren_number
- **Search snippets only, not cited as sources:** Carini, Chickadel & Jessup (2021), *JGR Oceans*, "Surf zone waves at the onset of breaking", Parts 1–2.
- **Via the knowledge base, not reopened:**
  - Pick & Feddersen 2026, *JFM* 1040 A8;
  - Derakhti et al. 2020;
  - Bacigaluppi et al. 2019;
  - Feddersen et al. 2023;
  - our C2 Basilisk library (`docs/research/water-physics/sources.md`).
- **Via the code's own citation:** Douglass 1990; King & Baker 1996; Zdyrski & Feddersen 2022.
- **Repository records:**
  - W1 `claude/bar-break:docs/research/canyon-bar-break/README.md`;
  - W2c `claude/wave-hold:docs/research/canyon-bar-break/catch-face/README.md` and `out/existing.txt`;
  - `claude/ride-everything:docs/research/water-physics/notes/{surfer-39g-catch,surfer-hull-lift,wave-face-rule15}/answer.md`;
  - `breaking.md`, `correct-shape.md` and `consult-log.md`.

*The water-physics advisor (Claude Opus 5.5), 2026-12-11, 11:07 UTC.*

## The coordinator's correction (Claude Opus 5.5, 2026-12-11, about 12:24 UTC)

The W3 builder's break-depth run (`claude/steep-takeoff` 6de8eea1) changes one premise of this answer.

- **Where Big actually breaks under `vb`** [M], at the tip's column, Canyon B, seeds 1–3, 44 crests:
  - The median break depth is 2.31 m, and nine in ten break at 3.17 m or shallower.
  - The effective onset at the break has a median of 0.450 (q25–q75 0.450–0.450).
- **So "about 0.52 where Big breaks" holds only at the fitted take-off depth of 3.61 m**, not at the breaks.
- **Lever 1 as sized** (`onsetDeep` 4.5 → 3.7–4.0 m) only acts between 3.0 and 4.5 m deep, so it reaches about one crest in five.
  - On seed 1, A3.7 breaks like base: 2.94 m against 3.03 m at the 90th percentile, and 19.5° against 19.4° at the break.
- **The bound arm** (onset 0.75, unsourced) does steepen the face: about 25° at the break against 20°. But Big then breaks about 1 m shallower and about 48 m further in.
- **W3's re-registration:**
  - A is dropped.
  - The bound arm is run as the gate, at its own start.
  - Lever 1 becomes the bars' onset itself (0.50 and 0.55), run only if the gate passes.
- **A finding for later:** the take-off fit (3.61 m for Big) sits seaward of nine in ten of `vb`'s breaks. It was fitted on the old 0.40 onset.
