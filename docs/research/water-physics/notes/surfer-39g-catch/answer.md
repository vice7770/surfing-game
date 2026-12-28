# 3.9g follow-up: the catch on the corrected water, and the 1.5 m wave (water-physics advisor)

*Claude Opus 5.5, water-physics advisor, read-only, 2026-12-04, written from 19:26 UTC. Code `b56de8e8`. Rows: b1 D (39c), b1 K and m8 K (39g), m8 T (39f).
Labs in this folder: `tw2.py` (prone speed through the water, from `tw` rows), `cat.py` (catch-phase medians from `s` rows).
[S] sourced, [G] game rows/code, [L] lab, [I] inferred.*

## The finding in one line

The old upward flow was paying for the catch by **tipping the board's nose down the face**. On the corrected water the prone board stays nose-up on the face, and the face's push never reaches it. The board is then stuck at the crest's speed, 2.1–2.5 m ahead of the crest, and the wave passes under it [G]. That is the same failure a real paddler has when the nose does not go onto the face. A 1.5 m wave at 15–17° can drive a board that lies along it. It cannot carry a rider across it at a down-the-line angle and hold his speed. That second part is the face's shape.

## 1. The real catch, against the game's

**Gravity along the face** [I, geometry]
- The push reaches the board only as the water's pressure, which acts normal to the hull. So the board has to lie along the face to get it.
- Aligned on a 17° face, the horizontal push is about W·tan 17° ≈ 0.28–0.30 W, roughly 210–225 N for 75.5 kg. On 30° it is about 0.55 W.
- Real onset faces go vertical at the crest. Their crest water reaches 0.85–0.88 of the crest's speed (Derakhti 2020, via `correct-shape.md`) [S].

**Same wave, same instant (Big seed 2, wave 12, pop-up), old water (D) against corrected (K)** [G]
- D, old water:
  - The board's pitch is −15° to −20° on a face of 17–21°. It lies along the face.
  - The forward pressure Fp_z is +80 to +150 N.
  - It drops down the face: distance ahead of the crest 2.9 → 6.0 m, place on the face 0.78 → 0.52.
  - Its speed through the water goes 3.8 → 6.6 m/s.
- K, corrected water:
  - The pitch is −8° on 17°, then 0°, then +29°, so the board goes nose-up.
  - Fp_z is +27 N, then −56 N, then −190 N.
  - It stays 2.5 → 1.8 m ahead of the crest while its place on the face rises 0.85 → 0.95.
  - The slope under it falls from 17° to 8° as the rounded crest arrives.
  - Its speed through the water stays at 3.3–3.8 m/s, with ground speed 6.2–6.7 m/s, which is the crest's speed.
  - It never drops in.
- Over all catch rows (medians):
  - Big pop-up: D pitch −10°, Fp_z +58 N; K pitch 0°, Fp_z −11 N.
  - Medium pop-up: T pitch −7°, +45 N; K −0.5°, −11 N.
  - K has only 2 catch events per bench, so read it with the matched wave above.

**The water's flow at the board during the pop-up** [G]
- Horizontal: 2.5 m/s on Big (u/c 0.37) and 1.9 m/s on Medium (0.33), from the depth-mean current. The linear profile is near uniform at these depths (`PhysicalSurfWater.ts:494`).
- Upward: old 1.5–2.4 m/s; corrected 0.6–0.9 m/s.
- On the matched wave the old excess was 1.4 m/s. Its gradient along the board lifted the tail [I, consistent with 3.9f's row].

**The hull and the paddling**
- Hull [G]: prone at 3.3–3.9 m/s it carries a lift of 260–370 N at 11–18° of attack. That is a pressure drag of about 50–100 N plus about 20 N of friction, 0.1–0.17 W.
  - A length Froude number near 0.8 puts it in the transition hump [I].
- Paddling [G code, `AttachedRider.ts:66–139`]: the sprint settles at 2.1 m/s on flat water. Nessler 2019 and Sheppard, cited in the code, give 1.5–2.1 m/s [S via code].
  - Above about 2.5 m/s through the water the hand adds little.
  - Real and game agree here.

**The pop-up** [S]: 1.20 ± 0.19 s, 23 surfers, simulated on a lab floor ([Parsonage et al., Sensors 2021, PMC7961430](https://pmc.ncbi.nlm.nih.gov/articles/PMC7961430/)). The game's 1.2 s matches.

**Where real catches happen** [S/I]: high on the face, as the crest steepens toward onset. The board reaches the crest's speed over the ground, then drops onto the steep upper face.
- The crest's speed is 6.4–7.0 m/s on Big and 5.5–5.7 on Medium in the rows [G].
- Coaching gives a nose clearance of 2–5 cm (shortboards 2–3 cm) and a forward shift of only 2–3 cm into the catch ([Rapture, prone positioning](https://www.rapturecamps.com/learn-to-surf/surf-fundamentals/prone-positioning)) [S, coaching, not measured].

**Speed through the water while prone, from window to cue** [G, `tw2.py`]
- K: the per-wave peak is 3.1–3.6 m/s, median about 3.2 (11.5 km/h). It reaches 3.6 on only 2 of 14 windows.
- D: the catching waves cross 3.6 within 0.03–0.4 s of the window opening.
- K's window opens 0.2–0.5 s later than D's on the same waves.

## 2. Is the broken catch physical, or a model gap? (ranked)

1. **The board's pitch on the face** (strongest, [G] matched wave above).
   - On the corrected water the prone board does not get its nose onto the face, so the face's push is lost.
   - Missing from the rows: the prone torque terms before the cue. The probe writes no prone `s` or `r` rows.
   - The prone body cannot move fore and aft (`AttachedRider.ts:285`, `PRONE_SHIFT.z = 0`, "fore and aft is trim"). Real paddlers shift only 2–3 cm [S, coaching]. At +1.4° per 10 cm (3.8l) that is about 0.4°, far short of the 10–15° gap.
   - So the cause is more likely the moment balance between the hull's centre of lift at 3–4 m/s and the prone rider's place [I]. The board bridging the rounded crest also plays in: its tail sits where the slope is 5–10° [I].
   - Not traced.
2. **The face's slope at the catch point** [G/S].
   - The slope is 15–17° under the board and falls to 8–11° as the crest arrives.
   - Real onset faces are vertical at the crest. 16–22° is a roller's face after breaking (Martins 2018, via `correct-shape.md`).
   - A steeper face would drive even a slightly nose-up board [I].
3. **The cue's 3.6 m/s gate (`cueLater`)** [G]. It is the gate that now binds: 12 of 14 windows peak below it.
   - It is a symptom. Lowering it would stand the board at about 3.2 m/s through the water, below the 4.4 m/s every lasting stand had (3.5u). Those stands fall, which ruling 4 calls physics.
4. **`inTakeOffWindow`** [G]: 14 windows against 26, opening later. Also a symptom: it needs ground speed ≥ 0.8 c, and the same lost drive delays that.
5. **The hull at 1–4 m/s**: not traced. 11–18° of attack prone is high [I].
6. **The paddling**: matches its sources [S via code]. Not the cause.
7. **The pop-up's 1.2 s**: matches the lab mean [S]. Not the cause.

## 3. Is the gentle face the real cause?

**Partly.**
- For the catch, the first cause is the board's pitch. A board lying along a 17° face gets about 0.28 W of push against 0.1–0.17 W of prone drag, which is enough to drop in [I].
- For holding speed after the drop, yes, the face is the cause.
  - On 17° the drive beats the drag only within about 40–55° of the fall line at 6–8 m/s (3.9f row) [I].
  - So the rider has to point down the fall line and ends at the foot.
  - The sources put that slope on a broken wave's roller, not on the face by the curl [S].
- No wave work is planned. Steeper faces are paused ("Not now").

## 4. The routes, inside rule 2 and one water

**(a) Corrected flow only once standing: no physical case.**
- The water's upward flow does not depend on whether the rider is lying or standing.
- A board that follows the surface sees a relative flow tangent to the surface. That is the kinematic condition, an identity.
- The old flow put about 1 m/s of water through the bottom of a prone board that was riding on that same surface.
- Keeping it for the prone phase keeps a hidden push of about 60–150 N (D against K Fp_z), which is against rule 2. It also runs two waters by phase.

**(b) Re-tune the catch on the corrected water**, in this order:
1. **A prone probe first** (probe only, no game change): write `s`, `r` and `w` rows from the window to the cue. This finds which moment holds the nose up: the hull's centre of lift, the rider's place, or the crest bridging.
2. **The prone place.** Check the flat-water nose clearance against 2–3 cm for a shortboard [S, coaching], and allow the sourced forward shift of about 2–3 cm into the catch as a real body movement, with its reaction.
   - It is small, so it alone will not close a 10° gap [I].
3. **The window.** Re-read it against the pitch trace.
   - 3.9a's earlier cue (25 of 42 on the old water) points the other way, nearer the crest.
   - So move the window only with the trace in hand.
4. **Keep the 3.6 m/s gate, the 1.2 s pop-up and the paddling.** Each matches a source or a measured survival line.

**(c) A steeper face by the curl** (paused, his call).
- It is the only route the sources give for holding speed across a 1.5 m wave.
- Targets: vertical at onset, crest water 0.85–0.88 c (Derakhti), roller 16–22° only after breaking (Martins).

## 5. Predictions (Big b1: catch today 18 of 42; stand 18.9 km/h through the water)

| route | catch on Big | speed at the stand | p |
| --- | --- | --- | --- |
| (a) fix only once standing, blended | 18 ± 2 | 18.9 at the stand; 1–3 km/h less than today at tS 1–3, with more falls | 0.8 / 0.6 |
| Lower the gate to about 3.2 m/s on K | ≥ 14 stands | about 11.5–13 km/h; ≥ 80 % fall within 1.2 s | 0.7 |
| (b) probe, then a prone pitch fix found and built | ≥ 12 of 42 | 15–19 km/h | 0.35 |
| (b) as above | ≥ 18 of 42 | ≥ 18 km/h | 0.15 |
| (c) a steeper face (not planned) | ≥ 18 of 42 on the corrected water | ≥ 19 km/h | 0.5 [I, speculative] |

## 6. Why a 1.5 m game wave does not hold his speed

**a. The 1.5 m wave is Medium (m8)** [G].
- Medium: Hs 1.4 m, Tp 11 s, face 1.4–1.6 m at the catch, crest 5.6 m/s.
- Big (b1): Hs 2.4 m, Tp 14 s, face 2.2–2.5 m, crest 6.7 m/s.

**b. "The water mass": not the cause** [I, mechanics].
- A board does not feel the wave's mass. It feels the slope of the surface under it and the local flow.
- Its push is gravity along that slope, passed through the hull's pressure.
- The game gives the board the depth-mean current with a near-uniform profile, about 0.33–0.40 c at the catch [G].
  - Real crest water near onset moves at 0.85–0.88 c [S]. The near-surface excess on the face below the crest is unmeasured [I].
- More forward flow carries a board shoreward. It also cuts its speed through the water, so it does not add planing speed.
- A real check, if wanted: compare the Boussinesq solution's own near-surface velocity with the depth mean at the board, on saved rows. That stays one water.

**c. The face** [S/G].
- Ahead of the break the solver allows about 27–33° (Reef peaks near 27°, Point near 21°: `breaking.md`). Canyon's catch rows show 14–21° under the board.
- Once breaking, the face clamps near 13–17°.
- The real face by the curl is vertical at onset (Derakhti). 16–22° belongs to the roller after breaking (Martins).
- The game's 17° is a bore's slope.

**d. Where a real rider holds speed** [S/I].
- Shormann & in het Panhuis 2020 (via the 3.9f row): a 73 kg rider on 1.3–1.4 m waves reaches 26 km/h at most and 22 km/h into the bottom turn.
- Real riders climb back into the upper face near the curl after the bottom turn. The open curl runs about 2.6 H/tan α, roughly 4–7 m on a 1.5 m wave at 30–45° (O'Dea, via `correct-shape.md`) [I].
- Their heading limit grows with the slope: about 62–70° from the fall line on 30°, 71–76° on 45°, against 40–55° on 17° [I, 3.9f row].
- Pumping adds drive [I].
- Ours is at the foot after about 2 s, 0.07–0.12 of the face up, at 17.5 km/h on Medium (3.9f).

**e. 3.9g's corrected water** removes a hidden forward push of about 60–150 N. On a 17° face that makes him slower still. On a steep face the gravity drive (about 0.5 W) would dwarf that error. The fix shows the gap; it does not create it.

**Ranked:**
1. The face is a bore's 17° where the pocket should be steep.
2. His line ends at the foot.
3. The prone pitch, for the catch.
4. The water mass: not supported.

**Plainly: to hold speed across a 1.5 m wave, the face by the curl must be steeper. That is the wave's shape, and it is his decision.**

## For Vicente

- The old water pushed the board's nose down the wave. That is why the catch worked. It was a mistake in the water.
- With the right water, the board stays nose-up on the wave. It rides along at the wave's speed but never drops in. It moves at about 11–12 km/h through the water and needs 13 km/h to stand.
- A real surfer gets his nose onto the face, and the slope does the rest. We have to find why our board doesn't. The next step is a measurement, not a change.
- Keeping the old water only while lying down has no physical reason. It would be a hidden push.
- Medium is your 1.5 m wave. Real surfers on waves that size reach about 26 km/h and hold about 20–22 km/h.
- Ours keeps speed only pointing almost straight down. Then he ends at the bottom at about 17–18 km/h.
- The reason is the slope. Our wave's face is about 17°, like a wave that has already broken. A real face by the curl is much steeper, near vertical at the top.
- The water's "mass" is not the problem. A board only feels the slope and the water moving under it.
- To keep his speed across a 1.5 m wave, the face by the curl has to be steeper. That is your call, and it is paused.

## His to decide

- (a): I advise against it. There is no physical case.
- Whether to run the prone probe, then a pitch fix behind a switch (route b).
- Whether to reopen steeper faces. That is the only route the sources give for holding speed across a 1.5 m wave.
- Whether the bot's line, or the rider, climbs back to the face after a turn.

## Proposed consult-log row

| 2026-12-04 | Surfer track, 3.9g follow-up (`claude/flow-fix` b56de8e8; read-only; rows 39c D, 39f T, 39g K) + his requirement on 1.5 m waves | Why does the catch break on the corrected upward flow (2 of 42 Big stands against 18), is it physical, which route fits rule 2 and one water; and why does a 1.5 m wave not hold his speed when real ones do? | **Catch** [G]: on the same wave (Big s2 w12) the old flow kept the prone board along the face (pitch −15 to −20° on 17–21°, forward pressure +80–150 N, dropped in, 3.8 → 6.6 m/s through the water); corrected, it went nose-up (−8° → +29°, +27 → −190 N), stayed 2.5 → 1.8 m ahead of the crest at its speed, and never dropped in. Prone peaks 3.1–3.6 m/s (median 3.2) against the 3.6 gate. Ranked: prone pitch (moment not traced: probe writes no prone rows; `PRONE_SHIFT.z = 0`; coaching shift only 2–3 cm, [Rapture](https://www.rapturecamps.com/learn-to-surf/surf-fundamentals/prone-positioning)), face slope, then gate and window as symptoms. Paddling 2.1 m/s and the 1.2 s pop-up match sources ([Parsonage 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC7961430/): 1.20 ± 0.19 s, lab). **(a) the fix only once standing: no physical case** (the relative flow on a surface-following board is tangent to the surface; it keeps a hidden 60–150 N push). **1.5 m wave** = Medium (Hs 1.4, face 1.4–1.6 m). "Water mass" not supported: the board feels the slope and local flow (depth-mean, 0.33–0.40 c, against 0.85–0.88 c crest water at onset, Derakhti). Cause: a 17° bore face where the pocket should be steep (vertical at onset), which forces the line to the foot. | Answered to the 3.9g coordinator. Next is his: a prone probe (window to cue), then a pitch fix behind a switch; (a) advised against; steeper faces stay his paused call. |

## The coordinator's check

*Claude Opus 5.5, coordinator of the surfer track, 2026-12-04, about 19:37 UTC. My reader, `r39g_adv.py` in the scratchpad's `39g-review/`,
run on the raw rows. The advisor's text above is unchanged.*

- **Confirmed** [M]. Big seed 2, wave 12, `none:straight`, over the pop-up (from the pop to the stand):
  - Old water: the prone board holds −14° to −20° of pitch on a 17–21° slope. The forward pressure is +16 to +165 N. It drops in,
    3.75 → 6.71 m/s through the water.
  - Corrected water: the pitch goes from −7.7° to +9.1° while the slope under the board falls from 17.4° to 10.0°. The forward pressure
    goes from +27 to −39 N. The board stays at 3.2–3.8 m/s through the water.
- **Correction:** the +29° of pitch and the −190 N in §1 come after the stand, as he falls, not during the pop-up.
- **Confirmed:**
  - the wave heights, from the runs' control rows: Big is Hs 2.4 m, Tp 14 s; Medium is Hs 1.4 m, Tp 11 s;
  - `PRONE_SHIFT = { x: 0.1, z: 0 }` at `AttachedRider.ts:285` (`b56de8e8`).
- **Note:** on this wave the old water's stand also ends 0.95 s after the stand, by a lost board. So the old catch is not a lasting ride
  here either.
- **Not checked:** the hull's prone lift and attack (§1), the window's timing (§1), and the sources cited through the knowledge base.
- **Since the answer was written,** he set the direction (relayed, shortly before 19:26 UTC): "once it refreshs the objective is too
  understand what is needed from the wave side, without it is not worth it to keep giving feedback on the movement for now".
  - So, wherever this answer says steeper faces are "paused" (§3, §4c, §6, "For Vicente"): after the weekly reset the wave side is the
    objective, and the wave track plans it with him from this answer. Builds still need his word.
