# W5 phase A: today's water at the top of the wave, measured (checkpoint 1)

*The builder (Claude Opus 5.5, xhigh), wave track, round W5, 2026-12-14, written 20:25–21:35 UTC. Branch
`claude/wave-top` from fce358dd (his build b9a1e495 plus 3.9x's bench tools; `src` unchanged). Measuring only: no game
file changed. Tags: [M] measured, [C] computed, [S] sourced, [I] inferred. km/h each second = m/s² × 3.6.*

## 0. The answers

1. **The gate: no, most angled boards on today's top would not need more than about 25° to break even, but the top's
   sample is tiny** [M]. Only 4 of the 56 rides stand angled (ψ ≥ 30° from the fall line) 0–2 m ahead of the crest after
   tS 0.5 s, for 83 steps; two of them carry 75 of those steps. Their break-even slopes are 6.3°, 20.6° and 25.2° (and
   3.0° on a single step); median 13.5°, 1 of 4 over 25°. The one over is 7 steps at the very crest on a 43° rail.
2. **What an angled board's drag asks for elsewhere on the face** [M, C]. Pooled per ride over every place ahead of the
   crest (42 rides with ≥ 5 angled steps), at a heading of 45° from the fall line: boards on a rail under 45° drag
   6.4–7.7 km/h each second (median by rail bin) and would break even at 15–18°, inside a real top's 14–23°; boards on
   a rail of 45° or more drag 16.4 and would need about 41° (26 of 30 rides over 25°). At their own headings (median
   57° from the fall line), 30 of 42 rides need more than 25°.
3. **The rail force itself costs almost nothing; a railed board loses speed to its hull's pressure and to the rider's
   legs in the water** [M]. The rail term is ≤ 0.2 km/h each second in every bin. Angled boards on a rail of 10° or
   more lose 5–10 to the hull at 0–9 m, mostly its pressure (flat ones 2–3 at 0–4 m), and 4–10 to the rider's water at 2–9 m ahead, nearly all on the
   legs (wet on 73 % of the angled steps at 4–6 m, about 250 N when wet). Why the legs are wet is surfer-track work; not
   checked.
4. **On today's top even a board pointing down loses** [M]: at 0–1 m ahead the drive is +2.2 km/h each second on a 4.1°
   slope and the hull takes 6.1 (net −3.9, 6 rides, mostly the first 2 s after the stand).
5. **A static what-if** [C]: with the reference top's drive (stream function, H/d 0.69) in place of today's on the same
   steps, and every other term as measured, the angled boards at 0–1 and 1–2 m go from −1.8 and −1.5 to +1.8 and +3.8
   km/h each second (medians); pointing down, from −3.9 and +3.2 to +2.8 and +7.8. It ignores the faster board's extra
   drag and the changed line.
6. **The pass line's sample** [M, I]: the headline needs ≥ 10 rides per bin at 0–2 m with ψ ≥ 30°; today the bench's
   drives put 4 (0–1 m) and 2 (1–2 m) there by the fall line, and 2 and 2 by the speed map's wave-frame angle. Unless
   the new top changes the line, the climb drives will not reach the floor (see §4).
7. **A1, seeds 1–5: the top is round on every seed and along the crest** [M]. Through the board, tS 2–6 s, 968
   sections, 48 rides: 2.9° at 0–1 m and 10.7° at 1–2 m (3.8° and 11.6° as chords), the steepest point 19.4° at 4.0 m,
   a 7.8 m crest radius, H/d 0.76, the face breaking on 0.52 of sections. Seeds 2 and 5, new here, read 3.0/11.0 and
   2.7/10.5; seed 3 is the roundest (2.5/8.8, 9.5 m). Seeds 1, 3 and 4 re-run match the advisor's value for value.
8. **A3, the wave-only measure** [M, C]: the steepest 0–2 m chord in the board's column ±4 m is 8.1° (p25–p75
   7.1–8.7°; 968 samples, 48 rides), 8.5° at H/d 0.70–0.75. The reference wave's is 17.7–20.9° at H/d 0.69–0.73.

## 1. A2: the drag budget at the top

**Input.** 3.9w's `on` rows (his address with `&fastRail=on`; Big, Canyon B shifted, CPU sea; seeds 1–5; drives
`hisway:climb` and `hisway:climb1`), read only. b rows (forces, frame), f rows (speeds) and o rows (rail), joined on
script, wave and tS.

**Sample.** Every pair of consecutive frames (1/60 s) of one ride with both standing and attached (f `ph` standing,
`at` 1), a valid wave frame at the first (b `fv` 1), and tS ≥ 0.5 s: 10,486 steps from 56 rides (the speed map's
sample: same steps, same rides).

**Frame.** World axes; the board's level velocity over the ground (the HUD speed, f `vG`), and through the water
(`vW`) for the second budget. Metres ahead of the crest = the wave frame's `aheadOfCrest` at the step's start.
ψ = the angle between the board's level ground velocity and the fall line −∇η (the b row's `sl`). Rail = |o `rail`|.

**The split** (`a2_budget.py`; 3.9f's level budget, exact up to a closure residual). Along the level direction e of
the speed:
- **drive** = −σ ΣF_y / M, σ the surface's slope along e: gravity along the face, carried by the water's support
  (for a pair in vertical balance, g tanθ cosψ);
- each force's push along the surface's track, (F·e + σF_y)/M, so that a force normal to the surface gives 0:
  **hull** = pressure + friction + added mass + radiation + buoyancy; **rail**; **fins**; **rider's water** (the
  step's mean water force on the body and hands); **other** = bed + froth + suction;
- **rider** = −(m_r/M) e·Δ(v_r − v_b), the rider's motion on the board (internal: it moves speed between the two);
- **flow** (through the water only) = −e·Δw, the water's own change along the path: the relative-flow term;
- **res** = the measured change less the rest.

**Closure** [M]. The pair's momentum: |R|/Mg p50 0.0011, p90 0.0026 per step (3.9f: 0.0007, 0.0015). The split
against the b rows' own speeds: |res| p50 0.016, p90 0.038 km/h each second per step. Against the f rows: p50 0.06,
p90 0.15 per step (the f rows keep speeds to 1 mm/s, which is 0.22 km/h each second over one step). Bin means: the
terms' sum is within 0.01 km/h each second of the f rows' mean rate in every bin of 20 steps or more (0.10 at most in
the 2-step bins).

**Table A2-1. The HUD speed's budget, by metres ahead of the crest** [M] (km/h each second, step means; "measured" is
the f rows' rate, median (mean); slope, ψ, rail and speed are medians).

Pointing down the fall line (ψ < 30°):

| m ahead | steps | rides | slope | rail | km/h | measured | drive | hull | rail | fins | rider's water | other | rider | res |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0–1 | 205 | 6 | 4.1° | 10.4° | 20.5 | −3.9 (−3.9) | +2.2 | −6.1 | −0.0 | −0.1 | −0.8 | 0.0 | +0.8 | 0.0 |
| 1–2 | 333 | 7 | 13.4° | 3.2° | 24.6 | +3.2 (+3.2) | +7.4 | −4.8 | −0.0 | −0.2 | −0.2 | 0.0 | +1.0 | 0.0 |
| 2–4 | 952 | 34 | 18.2° | 1.8° | 31.1 | +7.1 (+7.8) | +9.9 | −2.4 | −0.0 | −0.4 | −1.2 | −1.1 | +3.0 | 0.0 |
| 4–6 | 1320 | 42 | 17.4° | 1.8° | 36.2 | +6.9 (+7.5) | +10.3 | −2.7 | −0.0 | −0.8 | −0.0 | 0.0 | +0.7 | 0.0 |
| 6–9 | 1890 | 45 | 9.5° | 12.6° | 38.8 | −0.2 (−0.1) | +6.5 | −5.3 | −0.0 | −1.0 | −0.3 | 0.0 | 0.0 | 0.0 |

Angled from the fall line (ψ ≥ 30°; median ψ 45° at 0–2 m, 47° at 2–4 m, 79–83° at 4–9 m):

| m ahead | steps | rides | slope | rail | km/h | measured | drive | hull | rail | fins | rider's water | other | rider | res |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0–1 | 42 | 4 | 3.5° | 7.0° | 20.2 | −1.8 (−1.1) | +1.1 | −3.4 | −0.0 | −0.6 | −0.6 | 0.0 | +2.3 | 0.0 |
| 1–2 | 41 | 2 | 10.6° | 6.8° | 21.9 | −1.5 (−4.7) | +4.2 | −6.4 | +0.0 | −0.6 | −0.2 | 0.0 | −1.7 | 0.0 |
| 2–4 | 130 | 8 | 17.5° | 26.4° | 16.7 | +0.2 (−3.9) | +5.8 | −5.5 | −0.1 | −0.2 | −3.3 | 0.0 | −0.6 | 0.0 |
| 4–6 | 217 | 14 | 15.8° | 23.9° | 15.4 | −7.5 (−9.2) | +1.6 | −7.4 | −0.1 | −0.7 | −9.8 | 0.0 | +7.1 | 0.0 |
| 6–9 | 666 | 26 | 8.3° | 27.7° | 20.3 | −9.9 (−12.3) | +0.5 | −9.0 | −0.1 | −0.5 | −5.5 | 0.0 | +2.2 | 0.0 |

- The speed map's own binning (the wave frame's angle, as the orchestration's) reproduces its medians exactly: angled
  −0.6 and −1.5 at 0–1 and 1–2 m (2 rides each), pointing down +7.1 and +6.9 at 2–4 and 4–6 m [M].
- The hull is mostly pressure: angled 0–1 / 1–2 m Fp −2.7 / −5.6, friction −0.5 / −0.6; pointing down Fp −5.1 / −3.5
  (`out/a2-detail.txt` §1) [M].
- The drive against g sinθ cosψ: within 0.5 km/h each second at 0–2 m, 0.9 at 2–4 m pointing down [M].

**Table A2-2. Angled boards (ψ ≥ 30°) by rail** [M] (HUD, as A2-1).

| rail | m ahead | steps | rides | measured | drive | hull | fins | rider's water | rider |
|---|---|---|---|---|---|---|---|---|---|
| < 10° | 0–1 | 26 | 2 | −1.0 (+1.5) | +1.1 | −2.5 | −0.5 | 0.0 | +3.3 |
| | 1–2 | 21 | 1 | −0.2 (−0.2) | +3.5 | −2.4 | −0.1 | 0.0 | −1.1 |
| | 2–4 | 51 | 2 | +4.5 (+5.4) | +5.8 | −2.2 | −0.1 | −1.5 | +3.5 |
| | 4–6 | 54 | 4 | −16.2 (−16.2) | +0.4 | −9.1 | −0.8 | −7.7 | +1.1 |
| | 6–9 | 99 | 13 | −15.1 (−12.6) | −0.3 | −8.6 | −0.6 | −1.1 | −1.9 |
| ≥ 10° | 0–1 | 16 | 3 | −8.2 (−5.2) | +1.2 | −4.7 | −0.7 | −1.6 | +0.7 |
| | 1–2 | 20 | 1 | −7.4 (−9.3) | +4.9 | −10.5 | −1.1 | −0.4 | −2.2 |
| | 2–4 | 79 | 7 | −14.1 (−9.9) | +5.8 | −7.7 | −0.3 | −4.4 | −3.2 |
| | 4–6 | 163 | 14 | −5.4 (−6.9) | +2.1 | −6.8 | −0.7 | −10.5 | +9.2 |
| | 6–9 | 567 | 25 | −8.2 (−12.2) | +0.6 | −9.0 | −0.4 | −6.3 | +2.9 |

The rail force is −0.0 to −0.2 in every row; other is 0.

**Table A2-3. Through the water, with the relative-flow term** [M] (speed through the water `vW`; drive, hull, …
along the board's level velocity through the water).

| heading | m ahead | measured | drive | hull | fins | rider's water | rider | flow | res |
|---|---|---|---|---|---|---|---|---|---|
| ψ < 30° | 0–1 | −3.7 (−3.4) | +2.1 | −5.4 | −0.1 | −0.7 | +1.3 | −0.7 | 0.0 |
| | 1–2 | +3.0 (+2.9) | +7.4 | −4.8 | −0.2 | −0.2 | +1.0 | −0.3 | 0.0 |
| | 2–4 | +9.0 (+8.6) | +9.5 | −2.5 | −0.5 | −1.1 | +3.5 | +0.7 | 0.0 |
| | 4–6 | +12.5 (+12.9) | +10.3 | −2.6 | −0.8 | −0.1 | +0.8 | +5.4 | 0.0 |
| ψ ≥ 30° | 0–1 | −1.8 (−1.9) | +0.6 | −3.2 | −0.2 | −0.6 | +1.8 | −0.2 | 0.0 |
| | 1–2 | −2.8 (−5.6) | +2.0 | −3.9 | −0.3 | −0.2 | −2.6 | −0.6 | 0.0 |
| | 2–4 | −7.8 (−8.1) | +1.8 | −5.7 | −0.2 | −4.1 | 0.0 | +0.2 | 0.0 |
| | 4–6 | −11.2 (−13.2) | −1.2 | −7.9 | −0.4 | −10.6 | +5.4 | +1.7 | 0.0 |

The relative-flow term is small at the top (−0.2 to −0.7) [M].

**Table A2-4. Break-even slope of each angled board at 0–2 m** [M, C] (HUD; drag D = −(hull + rail + fins + rider's
water + other), the ride's mean over its steps there; break-even = asin(D / (g cosψ)) with the ride's mean cosψ).

| seed | drive | wave | steps | tS | km/h | ψ | rail | slope | drag | measured | break-even |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | climb1 | 6 | 1 | 5.13 | 6.9 | 36° | 75.7° | 0.8° | 1.5 | +1.3 | 3.0° |
| 1 | climb1 | 13 | 7 | 1.98–2.08 | 17.4 | 46° | 42.9° | 1.2° | 10.5 | −8.0 | 25.2° |
| 2 | climb | 9 | 35 | 2.35–2.92 | 20.2 | 46° | 19.1° | 9.7° | 8.5 | −4.0 | 20.6° |
| 2 | climb | 15 | 40 | 6.62–7.27 | 21.9 | 45° | 4.1° | 6.2° | 2.8 | −1.0 | 6.3° |

Median 13.5°; 1 of 4 over 25°. By the speed map's wave-frame angle, only seed 2's waves 9 and 15 count (41 and 40
steps): 17.5° and 6.3°. The two seed 1 rides sit at 0.03–0.19 m ahead, where the slope is about 1° and the fall line's
direction is loose; their wave-frame angle is 11–16°.

**Table A2-5. An angled board's drag by rail, every place ahead of the crest** [M, C] (aoc ≥ 0, 30° ≤ ψ < 90°; per
ride with ≥ 5 steps in the rail bin; HUD; break-even at ψ 45°, the heading of the boards that reach the top, and at the
ride's own mean heading).

| rail | rides | steps | km/h | ψ | drag p25 / p50 / p75 | break-even at ψ 45°, p50 | over 25° at ψ 45° | at own ψ, p50 | over 25° at own ψ |
|---|---|---|---|---|---|---|---|---|---|
| 0–5° | 11 | 157 | 21.8 | 53° | 5.7 / 7.1 / 7.6 | 16.4° | 1 / 11 | > 90° | 6 / 11 |
| 5–10° | 14 | 153 | 21.0 | 54° | 6.0 / 6.4 / 8.8 | 14.9° | 2 / 14 | 37.0° | 8 / 14 |
| 10–20° | 19 | 254 | 21.9 | 69° | 6.4 / 7.7 / 8.8 | 17.9° | 3 / 19 | 36.9° | 12 / 19 |
| 20–30° | 23 | 443 | 32.2 | 50° | 6.6 / 7.5 / 8.4 | 17.6° | 2 / 23 | 25.7° | 12 / 23 |
| 30–45° | 27 | 755 | 30.0 | 53° | 7.0 / 7.6 / 8.9 | 17.8° | 5 / 27 | 23.4° | 12 / 27 |
| ≥ 45° | 30 | 585 | 29.9 | 62° | 11.8 / 16.4 / 23.1 | 41.0° | 26 / 30 | > 90° | 29 / 30 |
| all | 42 | 2417 | 28.6 | 57° | 7.3 / 10.0 / 12.9 | 23.6° | 16 / 42 | 32.2° | 30 / 42 |

At ψ 45°, a slope of 14°, 18°, 23° and 25° drives 6.0, 7.7, 9.8 and 10.6 km/h each second (g sinθ cosψ) [C]. "> 90°":
no slope breaks even at that heading (D > g cosψ).

**Table A2-6. A static what-if** [C] (`a2_more.py` §4). The same steps, with g sinθ_ref cosψ in place of the measured
drive, θ_ref the advisor's stream-function wave at d 3.2 m, H 2.2 m, T 14 s (H/d 0.69, N 128) at the step's metres
ahead, every other term as measured. It ignores that the board would be faster and on another line.

| m ahead | heading | steps | rides | today, median (mean) | reference top, median (mean) | drive today | drive, reference |
|---|---|---|---|---|---|---|---|
| 0–1 | ψ < 30° | 205 | 6 | −3.9 (−3.9) | +2.8 (+2.0) | +2.2 | +8.1 |
| 0–1 | ψ ≥ 30° | 42 | 4 | −1.8 (−1.1) | +1.8 (+3.0) | +1.1 | +5.2 |
| 1–2 | ψ < 30° | 333 | 7 | +3.2 (+3.2) | +7.8 (+8.7) | +7.4 | +12.9 |
| 1–2 | ψ ≥ 30° | 41 | 2 | −1.5 (−4.7) | +3.8 (0.0) | +4.2 | +8.8 |

**Who reaches the top** [M] (`out/a2-detail.txt` §3). 10 of the 56 rides have a standing step 0–2 m ahead after tS 0.5:
621 steps, 538 of them pointing down (ψ < 30°), nearly all in the first 2 s after the stand. The 83 angled steps come
from the end of the first turn (the drives turn at tS 1–2 s: seed 1 climb1 wave 13, tS 1.98–2.08; seed 2 climb wave 9,
tS 2.35–2.92) and from two later climbs (seed 2 climb wave 15, tS 6.62–7.27; seed 1 climb1 wave 6, one step at 5.13).

## 2. A1: the profile table, seeds 1–5

**Input.** The bench's sea run again (`profile-probe.ts`, the advisor's probe with this worktree's code; his address's
sea, Big, Canyon B shifted, CPU, 1/60 s; the sea's address is `../out/search.txt` line 2), seeds 1–5. Runs 21:00–21:22
UTC, nice 15, at most 4 at a time.

**Sample.** At each board's place every 0.1 s of its standing ride (`hisway:climb` and `climb1`; tracks rebuilt from
3.9w's `on` rows by `tracks.py`, identical to the advisor's). Window tS 2–6 s (the advisor's): 968 samples, 48 rides;
`out/a1-profile-0.5-8s.txt` has tS 0.5–8 s (1770, 56 rides), within 0.3° of it.

**Frame.** Sections along the board's wave-frame direction through the crest the wave frame's own search finds on the
felt surface, through the board and 6 and 12 m either side along the crest; metres ahead of that crest. Point bins:
the mean felt |∇η| at the 0.25 m points in the bin (the advisor's measure). Chord bins: atan of the height drop over the
bin. Crest radius: a parabola through the felt surface at −1, 0 and +1 m. Breaking: any cell 0–12 m ahead with b > 0.05.

**Controls** [M]. Seeds 1, 3 and 4 match the advisor's runs value for value in every field (338, 466 and 326 samples;
`out/a1-same.txt`). The frame against the rows: |aoc| p50 0.046 m, p90 0.146 m; the board's slope in the rows minus the
section's under it p10/p50/p90 −0.54/−0.09/+0.31°.

**Table A1-1. Through the board, by seed** [M] (median point-bin slope, degrees, by metres ahead of the crest).

| seed | sections | rides | −1–0 | 0–1 | 1–2 | 2–4 | 4–6 | 6–9 | 9–14 | steepest, at | crest radius (raw) | d | H | H/d | breaking |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 142 | 8 | 4.9 | 3.4 | 12.3 | 19.3 | 17.6 | 7.7 | 2.1 | 20.5° at 3.25 m | 7.1 m (7.3) | 3.10 | 2.38 | 0.80 | 0.33 |
| 2 | 287 | 14 | 4.4 | 3.0 | 11.0 | 17.9 | 17.1 | 10.0 | 1.8 | 19.5° at 4.00 m | 7.8 m (8.2) | 3.02 | 2.37 | 0.80 | 0.52 |
| 3 | 216 | 12 | 3.8 | 2.5 | 8.8 | 15.0 | 17.9 | 12.3 | 2.7 | 18.3° at 4.50 m | 9.5 m (10.3) | 3.03 | 2.44 | 0.81 | 0.56 |
| 4 | 166 | 8 | 4.4 | 3.1 | 11.2 | 18.0 | 18.4 | 10.2 | 1.8 | 19.7° at 4.00 m | 7.6 m (7.9) | 3.10 | 2.26 | 0.73 | 0.67 |
| 5 | 157 | 6 | 3.9 | 2.7 | 10.5 | 17.3 | 17.6 | 10.9 | 2.3 | 18.7° at 3.75 m | 8.5 m (8.8) | 2.99 | 2.28 | 0.76 | 0.44 |
| all | 968 | 48 | 4.4 | 2.9 | 10.7 | 17.7 | 17.7 | 10.2 | 2.2 | 19.4° at 4.00 m | 7.8 m (8.2) | 3.06 | 2.32 | 0.76 | 0.52 |

**Table A1-2. Along the crest, all seeds** [M].

| offset | 0–1 | 1–2 | 2–4 | 4–6 | steepest, at | crest radius | H/d | breaking |
|---|---|---|---|---|---|---|---|---|
| −12 m | 2.8 | 9.8 | 16.2 | 16.3 | 17.8° at 4.00 m | 9.1 m | 0.72 | 0.27 |
| −6 m | 3.0 | 10.4 | 17.1 | 17.2 | 18.5° at 4.00 m | 8.2 m | 0.75 | 0.44 |
| 0 | 2.9 | 10.7 | 17.7 | 17.7 | 19.4° at 4.00 m | 7.8 m | 0.76 | 0.52 |
| +6 m | 3.0 | 11.0 | 17.8 | 17.9 | 19.8° at 4.00 m | 7.6 m | 0.78 | 0.69 |
| +12 m | 3.0 | 10.8 | 17.8 | 18.3 | 20.0° at 4.25 m | 7.6 m | 0.79 | 0.72 |
| faces breaking (2543) | 3.0 | 11.0 | 17.9 | 18.6 | 19.9° at 4.25 m | 7.6 m | 0.78 | 1.00 |
| faces not breaking (2297) | 2.7 | 9.5 | 15.7 | 15.6 | 17.2° at 3.75 m | 9.3 m | 0.73 | 0 |

**Table A1-3. Chord bins, with the reference** [M; reference C] (degrees; the game's medians; the reference is the
advisor's stream-function wave, chords from its printed face fractions, `a3_reference.py`).

| | 0–1 m | 1–2 m | 0–2 m | the game's point bins 0–1 / 1–2 |
|---|---|---|---|---|
| game, through the board, all seeds | 3.8 | 11.6 | 7.8 | 2.9 / 10.7 |
| game, all offsets, H/d 0.60–0.70 | 3.7 | 11.7 | 7.8 | 3.0 / 10.8 |
| game, all offsets, H/d 0.70–0.75 | 4.0 | 12.2 | 8.1 | 3.1 / 11.3 |
| game, all offsets, H/d 0.75–0.80 | 3.8 | 11.6 | 7.7 | 2.9 / 10.7 |
| game, all offsets, H/d 0.80–0.90 | 3.7 | 11.3 | 7.5 | 2.9 / 10.4 |
| reference, H/d 0.63 (d 3.4, H 2.14) | 8.5 | 17.8 | 13.2 | |
| reference, H/d 0.69 (d 3.2, H 2.2) | 12.4 | 22.7 | 17.7 | |
| reference, H/d 0.72 (d 3.0, H 2.15) | 16.8 | 23.3 | 20.1 | |
| reference, H/d 0.73 (d 3.1, H 2.25) | 17.5 | 24.2 | 20.9 | |

- **The game's top barely changes with H/d** (0.60–0.90: 3.7–4.0° and 11.3–12.2° by chords); the reference's 0–1 m
  doubles from H/d 0.63 to 0.73 [M, C].
- **A method note for phase C's shape line** [C]. The point bins include the crest's own near-zero slope at 0 m, so
  they read the game's 0–1 m about 0.9° under its chord. The reference's bins are midpoint means; read the same way as
  the game's point bins, its 0–1 m at H/d 0.69 would be about 10° instead of 12.8°. A ±2° line must compare like with
  like: chords, or the same points on both.

## 3. A3: a wave-only measure

**Input and sample.** The same runs and samples as A1. **Frame.** The board's column: nine lines 1 m apart, −4 to +4 m
along the crest from the board's crest point, each along the board's wave-frame direction through its own crest. On
each, the 0–2 m chord, atan((h(0) − h(2 m)) / 2 m), on the felt surface. Per sample: the steepest of the nine. It does
not depend on where the board is on the face (`a3_chord.py`, `out/a3-chord-*.txt`).

**Table A3-1** [M] (degrees; tS 2–6 s).

| | samples | rides | steepest in the column p25 / p50 / p75 | column median | through the board | H/d |
|---|---|---|---|---|---|---|
| seed 1 | 142 | 8 | 7.8 / 9.4 / 9.9 | 8.9 | 8.9 | 0.80 |
| seed 2 | 287 | 14 | 6.2 / 8.1 / 8.7 | 7.9 | 7.9 | 0.80 |
| seed 3 | 216 | 12 | 5.4 / 6.4 / 8.0 | 6.3 | 6.3 | 0.81 |
| seed 4 | 166 | 8 | 7.8 / 8.5 / 8.9 | 8.1 | 8.1 | 0.73 |
| seed 5 | 157 | 6 | 7.3 / 8.2 / 8.5 | 7.6 | 7.6 | 0.76 |
| all | 968 | 48 | 7.1 / 8.1 / 8.7 | 7.8 | 7.8 | 0.77 |
| H/d 0.60–0.70 | 161 | 11 | 6.3 / 8.9 / 9.8 | 8.3 | 8.3 | 0.68 |
| H/d 0.70–0.75 | 250 | 20 | 7.6 / 8.5 / 8.8 | 8.1 | 8.1 | 0.73 |
| H/d 0.75–0.80 | 214 | 19 | 7.8 / 8.2 / 8.5 | 7.8 | 7.8 | 0.77 |
| H/d 0.80–0.90 | 343 | 18 | 6.0 / 7.5 / 8.1 | 7.4 | 7.3 | 0.83 |

- The reference's 0–2 m chord: 13.2° at H/d 0.63, 17.7° at 0.69, 20.1° at 0.72 and 20.9° at 0.73 [C].
- The column is even along the crest: its steepest line is 0.3° above its median line [M].
- tS 0.5–8 s gives 8.2° (7.2–8.8), 1770 samples, 56 rides [M].
- For context, the steepest 2 m chord starting anywhere in 0–2 m (it reaches 4 m) is 18.3°: the game's steep part,
  2–6 m ahead [M].

## 4. What this means for phase C [I]

- **The gate does not stop phase C.** The boards that do ride the top angled drag little enough (2.8–10.5 km/h each
  second) for a real top's 14–23° to carry most of them; the static what-if turns their −1.8 / −1.5 into +1.8 / +3.8.
- **The headline's floor is not met by today's drives.** Angled boards at 0–2 m: 4 and 2 rides by the fall line, 2 and 2
  by the wave-frame angle, against ≥ 10 per bin. Adding the plain `hisway` drive or the first 0.5 s adds none. Unless
  the new top itself brings boards back up there, the arms will not reach 10 rides either. Options for the
  orchestration: count steps as well as rides, add a bench drive that holds a line 0–2 m ahead, or let A3's wave-only
  measure carry the shape line and the angled boards' rate stand as a report. Not mine to choose.
- **Which heading the headline counts** should be registered: ψ from the fall line (as the brief) or the wave frame's
  angle (as the speed map). At the very crest they differ (A2-4).
- **The hard rail will not be fixed by the water.** Angled boards on a rail of 45° or more need about 41° at ψ 45°;
  their loss is the hull's pressure and the rider's legs in the water. That is surfer-track work.

## 5. Edits *How the Surfer Moves* needs (the page lives on `claude/ride-everything`)

In the speed passage that ends "…It is off by default, and with it off the game is unchanged." (the paragraph on
Medium and Big and W5's measure of the top), add after that sentence:

> W5's first checkpoint (claude/wave-top, measuring only) split the speed on the top from 3.9w's rides your way. On
> today's round top even a board pointing straight down loses about 4 km/h each second in the first metre ahead of the
> crest. A board angled along the top loses little to the water there (the two that rode it would hold their speed on
> 6–21° of slope; a real top has 14–23°), so a real-shaped top could carry it. A board on a hard rail (45° or more)
> loses about 16 km/h each second, mostly to the hull's pressure and to your legs in the water, and would need about
> 41°: the top alone would not carry it. On the bench few rides come back to the top after the turn (4 of 56), so the
> test will also measure the wave itself.

In the levers paragraph, after "(W5's measure of the top, above, is that wave work: the game's top 2 m is round where a
real one is steepest)", add: "; its first checkpoint found a board angled along the top light enough for a real top to
carry, but not one on a hard rail".

No function or line the page names moved (`src` unchanged).

## 6. What I did not check

- **Why the rider's legs are in the water** on railed angled boards (A2-2: −4 to −10.5 km/h each second at 2–9 m;
  wet on 73 % of the angled steps at 4–6 m). Measured, not traced.
- **The what-if is static** (A2-6): the same steps with another drive; the faster board's extra drag and its new line
  are not in it.
- **The break-even uses the HUD track's drag** and the brief's sine form; the level budget's own form is the tangent
  (within 1° below 20°; both columns in `out/a2-budget.txt`).
- **The reference chords** come from the advisor's printed face fractions (rounded to 0.01, about ±0.3° on a 0–1 m
  chord); phase B computes them exactly. The stream-function wave is steady and symmetric (the advisor's caveats).
- **The profiles cover the bench rides' places only** (where hisway:climb and climb1 boards stood), not the whole wave.
- **No fps, GPU timing, stills or stability report**: phase A changes no game code (`git diff fce358dd -- src scripts`
  is empty).

## 7. Where everything is

- This folder: `README.md`, `run.sh`, `a2_budget.py`, `a2_more.py`, `a1_profile.py`, `a1_same.py`, `a3_chord.py`, `a3_reference.py`,
  `profile-probe.ts`, `tracks.py`, `out/`.
- Re-make every number: `ROWS=<3.9w on rows> W5B=<scratch> WT=<worktree> zsh run.sh a2|build|tracks|profiles 1 2 3 4 5|a1|a3`.
- The probe's sea rows (`prof_s*.jsonl`, 10–25 MB each) and the tracks stay in the round's scratch, not committed.
