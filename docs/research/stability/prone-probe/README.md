# 3.9i: the prone probe — why the board stays nose-up on the corrected water

*The builder (Claude Opus 5.5), surfer track, 2026-12-08, written from 16:08 UTC. Branch `claude/prone-probe` from `claude/flow-fix`
`b56de8e8`. Brief `c60c4675`; registration `3c573d73` (15:19, before any Canyon row); amendment A1 `c0e55796` (15:22). Rows
15:19–16:14. A measurement only: `src` and `scripts` are untouched.*

[M] measured, [I] inferred. km/h = m/s × 3.6. T = today's water, K = `&flowW=kinematic`, both on his address with the braced and
dry legs. Moments are about the board's centre of mass, nose up +, N·m. "Angle to the face" = pitch + the slope under the
board's middle: 0 lies along the face, + is nose-up from it. Readers: `tools/prone.py`, `tools/flat.py`, `tools/same.py`; outputs in
`out/`.

## 0. The answers

1. **The rider lies too far back, and the old water hid it** [M for the place and the moments, I for "too far back"].
   - The prone rider's centre of mass sits 0.51 m from the tail. The board's own centre of mass is at 0.83 m, so the rider is
     0.32 m behind it. His weight pushes the nose up by about 210–250 N·m on the face.
   - Something has to push the nose back down. On today's water the hull does it. Over the take-off window it gives −166 N·m on
     Big and −106 on Medium. The hull's load centre is 0.65–0.76 m from the tail, behind the board's centre of mass.
   - On the corrected water the hull gives only −17 and −7 N·m. Its load centre moves 0.21–0.31 m forward, to 0.96–0.97 m. The
     moment that goes is the pressure's (`mP`, 48–78 N·m) and the radiation's (`mRad`, 51–93 N·m). The old flow's extra rise
     under the tail had been lifting it.
   - With that gone, the only thing left to hold the rider's weight is his own body's buoyancy. So the tail and the body sink
     until it does. The board ends nose-up: 3–5° more against the face over the window, and 5–11° more in the second before it.
2. **The difference starts before the window** [M]. A second before T's window opens, both boards are nose-up at 30–33° to
   the face on Big (25–26° on Medium), with the nose 0.36–0.41 m out of the water. That is the same on both waters. Half a second
   later, on the same slopes, T's board has rotated down to 19° (Big) and K's is still at 31°. So the crest's shape (bridging)
   cannot be the first cause. The slopes under the nose and the tail are equal then (17.9° and 17.5°).
3. **On flat water the paddling board is already too nose-up** [M]. Lying still, the nose clears the water by 1.6 cm, which is
   what the posture was tuned for. Paddling, the board pitches to +11° and the nose rises 15 cm (cruise, 5.6 km/h) or 19 cm
   (sprint, 7.5 km/h). The coaching value for a shortboard is 2–3 cm. The hull's attack is 14–16°.
4. **The fix it points to, not built:** lie the prone body about 12 cm further forward (10–15 cm), as a posture place, behind a
   switch. That is one line of `riderPose`'s prone places (`riderPosture.ts:116–121`). On flat water (A1) a 12 cm shift gives the
   coaching's 2–3 cm nose clearance while cruising [M by interpolation]. It also closes K's window gap at 3.6° per 10 cm [I].
   - It is physics only. It moves where the mass and the body lie, with no added force. So it stays within rule 2, and it uses
     one water.
   - Beyond about 15 cm the legs reach the deck, and the flat-water response stops being monotonic.

## 1. Controls [M]

| control | result |
| --- | --- |
| C1, off = today | 3.9f's m8 T seed 1 job (5 scripts, `PITCH`, `PLACE`) from this build with the flag off: 23,831 of 23,831 rows equal 3.9f's, the wall-time fields aside (`out/c1.out`) |
| C2, on = today's rows | every arm's non-`q` rows equal, per script, 3.9f's T (`p` rows aside) and 3.9g's K rows: b1 T 8,810 + 8,522 + 10,138 of the same; b1 K 26 + 698 + 26; m8 T 4,551/4,239 + 9,022/8,818 + 6,706/7,210 (none:straight/hisway); m8 K 24/24 + 307/313 + 363/369. All equal |
| free check | on m8 the `hisway` prone rows equal `none:straight`'s, row for row, on all 6 files (3,877–6,407 rows each) |
| C3, quick report | `PRONE=on`, his address (braced and dry): `rides.jsonl` byte-identical to 3.9c's `quick-D`, and all 27 ride files equal with the wall-time fields set aside. Against the committed braced baseline it shows the same 4 regressions and 8 improvements as `quick-D` |
| C4 | `tsc -b` clean; `pitchLedger.test.ts` 7 of 7. Closure: `rCl` within max(1 N·m, 1 % of the rider's residual) on every lying row with no substep apart: b1 T 14,274, b1 K 16,738, m8 T 13,932, m8 K 16,336 rows (worst 0.64 N·m). 6–143 rows per arm with a substep solved apart (infeasible contact) are left out, and the `landing` rows (upright) are not booked |

## 2. The catch, T against K [M]

| bench | waves | window T / K | stand T / K | matched (T stands, K not) | K's window later by (median, q25–q75) |
| --- | --- | --- | --- | --- | --- |
| Big b1 | 42 | 26 / 14 | 18 / 2 | 17 (11 open on K) | 0.33 s (0.32–0.42) |
| Medium m8 | 35 | 21 / 15 | 13 / 2 | 11 (9 open on K) | 0.28 s (0.20–0.38) |

The counts repeat 3.9g's.

## 3. Read 1: the same waves, T against K (`out/timeline.out`) [M]

The medians over the matched waves are T / K, aligned on T's window opening. Speeds are through the water.

**Big b1, 17 waves**

| t − window | pitch ° | slope nose / mid / tail ° | angle to face ° | push along the wave N | vW | ahead of crest m | nose over water m |
| --- | --- | --- | --- | --- | --- | --- | --- |
| −1.0 s | 13.9 / 15.3 | 14 / 16 / 18 (both) | 30.6 / 32.3 | −37 / −40 | 1.83 / 1.81 | 5.8 | 0.41 / 0.39 |
| −0.5 s | 1.3 / 12.4 | 18 / 18 / 17 (both) | 19.2 / 31.3 | +7 / −29 | 2.18 / 2.06 | 4.2 | 0.44 / 0.55 |
| 0 | −14.1 / −1.6 | 19 / 18 / 14 | 4.1 / 16.1 | +60 / +1 | 3.22 / 2.70 | 3.1 / 2.9 | 0.20 / 0.34 |
| +0.5 s | −9.1 / −6.0 | 18 / 17–15 / 13–10 | 7.1 / 9.3 | +60 / +13 | 3.58 / 3.07 | 2.6 / 2.2 | 0.24 / 0.20 |
| +1.0 s | −7.6 / −2.2 | 17–15 / 15–12 / 12–7 | 7.5 / 10.6 | +37 / +1 | 4.14 / 3.13 | 2.2 / 1.5 | 0.25 / 0.22 |
| window (T's window → T's pop) | −10.7 / −3.8 | 18.7–18.4 / 17.3–16.7 / 13.6–12.9 | 6.5 / 11.5 | +58 / +7 | 3.43 / 2.79 | 2.7 / 2.4 | 0.24 / 0.26 |

**Medium m8, 11 waves:** at −1 s, 24.9 / 26.0° to the face (the same on both waters); at −0.5 s, 14.5 / 20.7°; at the window, 5.9 / 12.4°.
Over the window: pitch −6.8 / −2.8°, angle to the face 8.0 / 11.3°, push +34 / +3 N, vW 3.39 / 2.82 m/s.

- K's board rotates down later and less. The gap in its angle to the face is largest just before and at the window (11–12° on Big,
  6° on Medium). It narrows to 3–5° over the window as K's board, which stays nearer the crest, comes onto a gentler slope.
- Through the water, over the window, K is at 10.0 km/h against 12.3 on Big, and 10.2 against 12.2 on Medium. The cue needs 13 km/h.
- The push along the wave: T gets +58 N (Big) and +34 N (Medium), K +7 and +3.
- The bridging (H3) comes after the lag. Its slopes are equal at −0.5 s, when K is already 11° more nose-up. At the window the
  tail's slope is 4–5° gentler than the nose's on both waters. Later K's tail sits on 3–7° near the crest, because K is still there.

## 4. Read 2: the pitch-moment budget on the matched waves (`out/budget.out`) [M]

Lying rows only. Medians per wave, then over waves. T / K (K − T).

| term (N·m) | Big, 1 s before the window | Big, window | Medium, 1 s before | Medium, window |
| --- | --- | --- | --- | --- |
| hull pressure `mP` | −20 / −12 (+9) | −53 / +25 (**+78**) | −5 / 0 (+6) | −22 / +26 (**+48**) |
| hull radiation `mRad` | −2 / +32 (**+35**) | −72 / +21 (**+93**) | +11 / +30 (+19) | −44 / +7 (**+51**) |
| hull buoyancy `mB` | −38 / −38 | −35 / −39 | −41 / −38 | −41 / −34 |
| hull added mass `mAm` | −8 / 0 | −4 / −15 | −5 / −1 | 0 / −9 |
| **hull, all** | −62 / −16 (**+45**) | −166 / −17 (**+149**) | −47 / −4 (**+43**) | −106 / −7 (**+99**) |
| rider's weight `rG` | +230 / +249 | +206 / +224 | +232 / +240 | +214 / +226 |
| rider's body in the water `rWb` | −208 / −274 (−65) | −71 / −195 (−124) | −219 / −262 (−43) | −121 / −222 (−102) |
| **rider's weight and body** | +31 / −22 | +135 / +26 | +13 / −23 | +97 / +5 |
| the paddle `rWh` | +8 / +14 | −1 / 0 | +7 / +7 | 0 / +1 |
| the rider's inertia `rIn` | +8 / +13 | +29 / −16 | +4 / +8 | +6 / −4 |
| fins, friction, rails | under 1 | under 1 | under 1 | under 1 |
| the board's own `I α` (`mTot`) | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| hull load centre `Lz` (m from tail) | 0.71 / 0.76 | **0.65 / 0.96** | 0.81 / 0.84 | **0.76 / 0.97** |
| buoyancy centre `Bz` | 0.49 / 0.53 | 0.42 / 0.61 | 0.53 / 0.59 | 0.49 / 0.65 |
| hull load `L` (N) | 162 / 161 | 288 / 188 | 186 / 170 | 281 / 186 |
| attack (°) | 22 / 24 | 14 / 15 | 20 / 19 | 13 / 13 |

The rider's centre of mass is at 0.509 m from the tail and the pair's at 0.520, the same on both waters. The board's own centre of
mass is at 0.833 m and the board is 1.778 m long.

- **Which moment holds K's nose up** [M/I]. It is the rider's weight, at +224–226 N·m, sitting 0.32 m behind the board's centre of
  mass. On T the hull carries it, with −106 to −166 N·m. On K the hull's load centre moves forward of the board's centre of mass and
  the hull gives almost nothing (−7 to −17). The body's own buoyancy (`rWb`) then has to carry the weight. It does so only once the
  tail and the legs are deep, which is the nose-up attitude.
- **The gap** [M as a difference; I as "what K lacks"]. The old water's hull gave 43–45 N·m more nose-down moment in the second
  before the window, and 99–149 N·m more over it. That is at T's attitude, so it is an upper bound on what K needs to sit at T's
  angle. The hull's moment would grow as K's board pitched down.
- **Not the cause:** the paddle (about 0 over the window, +7–14 before it); the fins and friction (under 1 N·m); and the hull's
  attack (13–15° on both, and 20–24° before the window).
- **On every window, not only the matched ones** (`out/all.out`, each arm from its own window to its pop or 2 s), the picture
  is the same:
  - The hull, as the sum of its terms' medians: T gives −148 N·m on Big and −95 on Medium; K gives −14 and −20.
  - The hull's load centre: T 0.70 / 0.77 m, K 0.96 / 0.96 m.
  - The angle to the face: T 7.0 / 8.5°, K 10.9 / 10.9°.

## 5. Read 3 and A1: the nose on flat water (`out/flat.out`, `out/a1.out`) [M]

His rider, prone on still water. Each value is the median over the settled part of each segment.

| body moved forward | lying: pitch, nose over water | cruising (5.6–6.8 km/h): pitch, nose | sprinting (7.5–7.8 km/h): pitch, nose |
| --- | --- | --- | --- |
| 0 (today) | +6.3°, +1.6 cm | +11.0°, **+14.7 cm** | +11.5°, +18.7 cm |
| 5 cm | −1.5°, −14.0 cm | +9.5°, +11.2 cm | +9.7°, +14.3 cm |
| 10 cm | −3.8°, −18.9 cm | +7.4°, +6.6 cm | +8.9°, +12.1 cm |
| 15 cm | −5.8°, −22.7 cm | +3.1°, −3.0 cm | +6.8°, +7.0 cm |
| 20 cm | −4.7°, −21.4 cm | +9.1°, +6.8 cm | +11.1°, +13.3 cm |

- The coaching value is 2–3 cm for a shortboard (the advisor's source). While cruising, 2–3 cm comes at about 12 cm forward
  (11–12.5 cm for 2–5 cm), by interpolating between 10 and 15 cm [M/I].
- While cruising the pitch falls 3.6° for the first 10 cm. The sprint needs more than 15 cm to reach 2–3 cm.
- At 20 cm the response turns back. The legs, which today float past the tail (parts at z = −1.05 m, the tail at −0.889 m), come
  onto the deck, where their buoyancy is cut [I, from `waterForces`' `onDeck`].
- Lying still, any forward shift puts the nose under water: at 5 cm it is 14 cm under. Whether a real shortboard with a 73 kg rider
  lies that way at rest is not sourced here.
- While paddling, the hands' pull adds +13 N·m (cruise) to +26 N·m (sprint) of nose-up moment, on average. Their force acts
  0.18–0.25 m below the bottom.

## 6. Read 4: the ranked cause and the fix (not built)

1. **The prone rider's place, unmasked by the corrected flow** (H2 with H1) [M/I].
   - The weight sits 0.32 m behind the board's centre of mass. The posture was placed so that the nose "just clears the water"
     at rest (`riderPosture.ts:117`).
   - On the old water the excess rise under the tail (3.9g: 0.5–1.4 m/s) loaded the hull's pressure and radiation aft. That gave
     45–149 N·m of nose-down moment, which hid the aft weight.
   - On the corrected water that moment is gone. The body's buoyancy alone holds the weight, at a nose-up attitude.
   - Flat water says the same without any wave: paddling, the nose is 15–19 cm up, against 2–3 cm.
2. **The crest's shape (H3)** comes second, as an amplifier [M]. Once K lags, it stays nearer the crest, so its tail sits on 3–7°
   while its nose sits on 13–15°.
3. **The window's timing (H4)** is a symptom [M]: it opens 0.28–0.33 s later because the board is slower.
4. **The hull at 1–4 m/s (H5)** [M]: the attack is the same on both waters, 13–15° in the window, so it does not separate them.
   Flat water's 14–16° is high, but that follows from the place.
5. **The paddle (H6)** [M]: it raises the nose on flat water (+13–26 N·m) but gives about 0 on the face over the window. It is
   minor.

**The fix it points to.**
- **What:** lie the prone body about 12 cm further forward, behind a switch (for example `?proneFwd=8|12|15`). That means moving
  `riderPose`'s prone places (`riderPosture.ts:116–121`) and checking the transitions that start from them: the pop-up, the
  duck-dive and the climb-on.
- **Why that size:** the target is the sourced 2–3 cm of nose clearance while paddling on flat water, which A1 puts at about 12 cm.
  It also covers K's 3–5° window gap at 3.6° per 10 cm [I]. The 6–11° gap just before the window would need more than 15 cm, and
  past that the legs reach the deck. So 12 cm may not be enough alone. The advisor's sourced 2–3 cm shift into the catch can be
  added on top, as a body movement.
- **Size of the work:** one round. That is the switch, one place in the posture, and a test on K: the catch counts on b1 and m8,
  the speed through the water at the stand, and the quick report. Then a second round if the catch is still short.
- **Physics only:** no force is added, and it uses one water.
- **Its cost:** lying still, the nose goes under (−14 to −23 cm in A1), so the duck-dive and the lying-still state need checking.

**Predictions checked:**
- P1 holds: the pressure's moment is 48–78 N·m less nose-down on K, against ≥ 30, and its centre is 0.21–0.31 m further forward.
- P2 fails: the weight's moment differs by 6–9 %, against 5 %, because it follows the pitch.
- P3 holds: 0.28–0.33 s.
- P4 is mixed: at the window the tail's slope is 5.0° gentler on Big and 3.9° on Medium. It is not the first cause (§3).
- P5 holds on flat water (+26 N·m sprinting) but not on the face over the window (about 0).
- A1's prediction: the pitch holds (3.6° per 10 cm, against 2–4); the nose drops 8.1 cm per 10 cm, against 5–8. But 2–3 cm needs
  about 12 cm, not the predicted 15–25.

## 7. For Vicente

- On the right water, the surfer lies too far back on the board.
- His weight sits about 32 cm behind the board's balance point. On the old water, the wrong water pushed the tail up and hid that.
- On the right water nothing pushes the tail up. The tail sinks, the nose stays up, and the slope cannot push him in.
- You can see it on flat water too. When he paddles, the nose is 15–19 cm out of the water. Coaches say 2–3 cm for a shortboard.
- So he paddles at about 10 km/h on the wave instead of 12, and never reaches the 13 km/h needed to stand.
- The fix is to have him lie about 12 cm further forward. On flat water that gives the coaches' 2–3 cm. It adds no hidden push.
  It is not built yet.

## 8. His to decide

- Whether to build the next round, behind a switch: the prone body about 12 cm forward (8, 12 and 15 cm tried), tested on the
  corrected water's catch.
- Whether the 2–3 cm nose clearance while paddling is the target he wants. It comes from coaching, not a measurement.
- The standing direction holds: the wave side comes first, and movement rounds wait for the new wave. This fix is a movement round
  for after that.

## 9. Edits How the Surfer Moves needs (the page lives on `claude/ride-everything`)

In the 3.9g item ("3.9g fixed how fast the water rises under the board"), replace the last sentence of its fifth bullet, "Why the
board stays nose-up is not measured yet.", with a new bullet:

> 3.9i measured why (`claude/prone-probe`). Lying down, his weight sits about 32 cm behind the board's balance point. The old
> water's extra rise pushed the tail up and hid it. On the right water the tail sinks and the nose stays up: 3–5° more against the
> face over the take-off window, and up to 11° more just before it. On flat water, paddling, the nose is 15–19 cm out of the water,
> where coaches say 2–3 cm. Lying about 12 cm further forward gives 2–3 cm on flat water. That fix is not built.

No function the page names moved, and no number it quotes was measured again.

## 10. Where everything is

- This folder: `BRIEF.md`, `REGISTRATION.md`, `README.md`, `jobs.txt`, `tools/` (`queue.py`, `build.sh`, `same.py`, `prone.py`,
  `flat.py`), `out/`.
- The probe: `docs/research/stability/speed-read/speed-probe.ts` (`PRONE=on`, `MODE=flat`, `FLAT_SHIFT`).
- Scratch `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/39i/`:
  `runs/{b1,m8}/{T,K}/`, `runs/flat/`, `runs/a1/`, `runs/ctl/`, `quick-T/`, `bin/` and `rep/` (built from `3c573d73`), `bin-a1/`
  (`c0e55796`), `smoke/` (the uncommitted smoke runs disclosed in the registration), `queue.log`.

## 11. The coordinator's review

*Claude Opus 5.5, coordinator of the surfer track, 2026-12-08, written from 16:22 UTC. My readers, run on the raw rows in the
scratch folder of §10: `review/r39i.py` (counts, read 1, read 2, closure, flat water) and `review/ctl39i.py` (C1–C3). They
share no code with `tools/`. I interpolate between rows where the builder takes the nearest one, and I give per-wave means
beside the medians.*

**Accepted as a measurement.** What changed between the two waters is confirmed. The fix's size is not, because its coaching
number is a resting one (correction 1). Nothing is built. The fix is a movement round, so it waits for the new wave and his word.

### What I checked [M]

1. **Controls.**
   - C1: 23,831 of 23,831 rows are equal.
   - C2: every arm's other rows are equal. On Big K, I first set aside 3.9g's `tw` rows: 3.9g's job ran the `twin` script and
     this one did not.
   - The free check holds: on all six m8 files, `hisway`'s prone rows equal `none:straight`'s.
   - C3: `rides.jsonl` is byte-identical to `quick-D`, and 27 of 27 ride files are equal.
   - The closure: the worst is 0.642 N·m over 61,280 lying rows, none over the limit, and 6–143 rows per arm are solved apart.
   - The order: the registration (15:19:30) came before the first Canyon row (15:19:53), and A1 (15:22:09) before its rows
     (15:33). Only the docs and the probe changed.
2. **The catch.**
   - The counts are the same: Big 26/14 windows, 18/2 stands, 17 matched, K's window 0.33 s later; Medium 21/15, 13/2, 11 and
     0.28 s.
   - The `sx` and summary rows agree, and the placings are equal on both waters.
3. **Read 1.**
   - The medians are the same with interpolation: 30.6/32.3° at −1 s, and 19.2/31.3° at −0.5 s on equal slopes.
   - Over the window, the angle to the face is 6.5/11.5° on Big and 8.0/11.3° on Medium. The push is 58/7 N and 34/3 N.
   - The speed through the water is 12.3/10.0 km/h on Big and 12.2/10.2 on Medium.
   - The per-wave means agree.
4. **Read 2.**
   - Every term matches. The terms sum to the board's own I·α within 0.7 N·m.
   - The per-wave means agree with the medians in sign and size for every term but the paddle (correction 2).
5. **Flat water and A1.** The values are the same. I take each segment's second half as settled, which gives 14.4 cm while
   cruising against the builder's 14.7.

### Corrections

1. **The coaching's 2–3 cm is a resting value, so it cannot size the fix** [S, M].
   - The source ([Rapture, prone positioning](https://www.rapturecamps.com/learn-to-surf/surf-fundamentals/prone-positioning))
     finds the sweet spot lying still in calm water. There the board "sits level in the water with the nose just slightly above
     the surface": 2–5 cm, or 2–3 cm on a shortboard.
   - It checks paddling apart: three strokes, then stop, and the nose should stay level.
   - The round applied 2–3 cm while cruising. Measured against the source instead:
     - At rest the game's nose clears by 1.6 cm, but the board is not level. It is 6.3° nose-up with the tail's bottom 26 cm
       under. That is the source's "too far back" sign (the tail drags), with about the right nose height.
     - The 12 cm move puts the resting nose about 20 cm under (A1: −18.9 cm at 10 cm, −22.7 at 15). That is the source's "too
       far forward" sign: the nose submerges and pearls.
     - No place in A1 gives the source's resting picture, level with the nose just out. Near level (5 cm, −1.5°), both ends
       are 14–18 cm under.
   - So the place alone cannot meet the source both at rest and while paddling [I]. Two more things belong in the fix's design
     beside the place: how deep the board and the body float, and what tips the nose up while paddling (+4.6° from rest to
     cruising).
2. **The paddle is not "about 0"** [M].
   - Its moment comes in strokes, so the median understates it. P5 was registered on the mean.
   - In the mean, the paddle gives +21 to +33 N·m nose-up in the second before the window, on both waters. P5 holds there.
     Over the window it gives −3 to +12, so P5 fails there. Every one of these rows is a sprint.
   - It does not separate T from K: they are 4–13 N·m apart, against the hull's 43–149. So the ranking of what changed holds.
   - But it lifts the nose on both waters, as on flat water (+13 N·m cruising, +25 sprinting).
3. **"Byte-equal" should read "row-equal"** [M]. The registered flat run and A1's zero-shift run differ only in the control row,
   where A1's adds `shift: 0`. The other 261 rows are equal.

### What it means [I]

- **Measured:** on the corrected water, the hull's nose-down moment goes. That is 99–149 N·m over the window, and the hull's load
  centre moves 0.21–0.31 m forward. Only the body's own buoyancy is left to hold the rider's weight. The nose stays up, and the
  face cannot push the board. That explains the lost catch.
- **"He lies too far back" rests on the attitude, not on the 0.32 m arm.** A prone body's weight sits behind the board's balance
  point, and the body's own buoyancy carries part of it. The attitudes are the source's too-far-back picture: at rest, 6.3°
  nose-up with the tail 26 cm under; paddling, 11° with the nose 15–19 cm out.
- **A fix round, when it comes**, should use the source's four checks as pass lines:
  - at rest, the board level with the nose 2–3 cm out;
  - after three strokes, the nose stays level;
  - a 2–3 cm shift into the catch;
  - once caught, centred or slightly back.
  Then it checks the catch counts on K and the quick report. Its candidates are the place, how deep the board and the body float,
  and the paddle's moment.

### The next step (his)

- No change now. The fix is a movement round, which waits for the new wave (his 12-06 word).
- When movement resumes, the prone round above, behind a switch, on the corrected water.

I put §9's page edit onto `claude/ride-everything` with correction 1, because §9's text quotes the 12 cm.
