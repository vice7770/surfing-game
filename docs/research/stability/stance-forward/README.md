# 3.9b: the stance further forward — the turn, the balance and the speed

*The builder (Claude Opus 5.5), surfer track, 2026-12-03/04. Branch `claude/stance-forward` from `claude/rider-place` `472bfeeb`
and the brief `21d34237`. Build `25e85b63`; registration `1b388f8d`, pushed 23:40 UTC before any Canyon row. Runs 23:40–00:57
UTC. Written from 00:58 UTC. Every claim is marked **[M]** measured or **[I]** inferred. km/h = m/s × 3.6.*

> **Status:** done; measured; every control holds (C1 added 01:51 UTC). **No arm passes.** Every forward stance turns further (Compress +1.6° / +5.6° / +9.3° by tS 2.5 for
> 5 / 10 / 15 cm on b1) and leans in more while you steer, but it holds the rail after the release, and he goes over. Compress
> balance falls on b1: 9 → 12 / 15 / 20; lasting rides lost 11 / 19 / 30. The reverse turn gets slower. So no held-out seeds and
> no full report were run (registered gate). Nothing is served; no default changes.

## 0. The answer

1. **The stance moves him, almost one for one, from the stand** [M]. His centre of mass in the Compress turns sits +0.048 /
   +0.094 / +0.142 m further forward on b1 (36 of 36 rides each), and +0.045 / +0.087 / +0.131 m on his way (m8). The stance
   point `Sz` reads exactly −0.224 / −0.174 / −0.124 m (today −0.274). No lag: it is there from the first standing frame (C2).
2. **Rule 9 fails on lines 1, 3 and 4 for every arm, dose by dose; line 2 is met** [M] (b1, against braced A0 on the same water):

   | arm | Compress balance falls (of 36; base 9) | H by tS 2.5 (paired) | lasting lost / gained (any stance) | stance groups worse |
   | --- | --- | --- | --- | --- |
   | F5 | **12** (1 in the steer / 11 after) | +1.63° (20; 18 up) | **11** / 3 | Compress 9→12, Crouch 6→11 |
   | F10 | **15** (1 / 14) | +5.56° (18; 18 up) | **19** / 4 | tall 13→16, Compress 9→15, Crouch 6→12, straight 3→4 |
   | F15 | **20** (4 / 16) | +9.34° (16; 15 up) | **30** / 2 | tall 13→22, Compress 9→20, Crouch 6→13, straight 3→5 |
   | F10d (dry) | **12** (1 / 11) | +5.26° (19; 18 up) | **14** / 3 | tall 13→18, Compress 9→12, Crouch 6→10 |

   F10d against its own base Ad (dry legs, 8 falls): 12 falls, H +4.95°, 17 lost / 2 gained [M].
3. **The extra turn is all after the release; the steer itself is unchanged** [M]. Compress H at the release (tS 2.0) is
   −0.31° / +0.34° / +0.62° (paired medians, about half up, half down). From the release on, the board **keeps its rail**:
   H by tS 3.0 is +5.0° / +14.3° / +29.8°, and the run-on in the half second after the release +1.8° / +4.9° / +8.2°.
   - The lost rides read the same way (`out/lost-b1.out`). Example, `big:s1:w6:compress:left`, F10 against A0: the rail at
     tS 2.5 is 42.3° against 24.4°, the body's bank 46.9° against 30.0°; at tS 3.0 the bank is 56.2° against 9.5°, and he goes
     over at 3.37 s. The others: the rail 29–55° against 15–39° at tS 2.5, the bank still 15–56° at tS 3.0 against 1–10° [M].
   - [I] This is 3.8z's finding without 3.8z's lag: a forward place keeps the deep rail set when he lets go, so the exit
     becomes a carve he is not leaning for. 3.8z put the cause partly on the lag; here the place is there from the stand, and
     the release still fails. So it is the place itself, not when it arrives, that holds the rail after the release.
4. **The lean you asked for does come, while you steer** [M] (b1 Compress, paired): the body's bank toward the steer at +0.5 s
   +0.11° / +0.49° / +0.81°; at +1.0 s +2.3° / +4.6° / +7.1° (medians 24.2° → 25.3° / 29.2° / 32.3°); at the steer's peak
   +1.9° / +4.0° / +6.8°. The rail follows (+1.4° / +5.1° / +8.4° at +1.0 s). The wrong way at the entry grows a little: the
   least yaw rate toward the steer is −0.9 / −2.1 / −5.5 deg/s lower (base −12.5 deg/s); the least heading is unchanged.
5. **The speed** [M] (paired, medians; vG the HUD's ground speed, vW through the water; §5):
   - **At the stand:** unchanged. b1 28.4 km/h on the HUD, 18.8 through the water, in every arm (vW +0.01 to +0.09 m/s).
   - **On his way on Medium waves (m8), the straight ride holds more speed:** over tS 1–5, +0.19 / +0.40 / +0.61 m/s through the
     water (+0.7 / +1.4 / +2.2 km/h), 7–10 of 10 up; on the HUD +0.3 / +0.6 / +0.9 km/h. After his turns the least speed
     through the water is +0.46 / +1.12 / +1.27 m/s higher (+1.7 / +4.0 / +4.6 km/h).
   - **On Big waves (b1, 8–10 m/s), the straight ride holds slightly less:** Compress −0.01 / −0.08 / −0.13 m/s (0 / −0.3 /
     −0.5 km/h), tall −0.00 / −0.04 / −0.05. After the Compress turn the least speed is +0.17 / +0.15 / +0.35 m/s.
   - This matches 3.9a's lab: forward is worth speed at 5–6 m/s, neutral at 7, a cost at 8–10 m/s [I, the lab's reading
     carried to the bench].
   - **The loss over the 3 s after a turn** cannot be read paired: too few rides stand to tS 5 in both (b1 9–11 pairs, m8 1–3).
6. **The board trims flatter** [M]: the pitch to the horizontal −0.6° / −1.3° / −1.9° on b1's straight Compress rides, −1.0° /
   −1.7° / −3.3° on m8's; the local attack (its trim on the water) −0.1° on b1 and −0.7° / −1.2° / −1.6° on m8.
7. **His place against 3.8y's band** [M]: b1's deep windows are still mostly off the 5–7 m/s grid (16 of 17 with A0; 21 of 23
   with F10 and F15). Where on the grid: A0 0 in / 1 behind; F10 1 in / 1 behind; F15 2 in / 0 behind. On m8: A0 0 in /
   2 behind; F10 1 / 4; F15 5 in / 1 behind / 1 ahead. **15 cm forward puts him in the band where the grid reaches him.**
8. **The pull** [M] (G from the path, after the rail first reaches 27.5° toward the steer, b1 Compress): more rides reach a deep
   rail (17 → 16 / 23 / 23), and at +0.25 s they pull G 1.05 / 1.08 / 1.03 against A0's 0.29 (medians of each arm's rides;
   paired on the few rides both have: +0.41 (10), +0.81 (9), −0.03 (8)).
9. **The stand-up is unchanged** [M]: every ride that stood stands in every arm (b1 162, b2 162, m8 39 of each); pop → stand
   1.20 s in every arm; no fall before the stand; cue, pop and stand times identical on every ride (C2).
10. **The 2 s turn (b2)** [M]: he leans in much further while steering (peak bank medians 42.6° → 49.1° / 69.7° / 70.0°) and
    falls sooner, inside the steer: Compress balance falls 9 / 11 → 10 / 9, 12 / 10, 20 / 2 (inside / after; totals 20 → 19 /
    22 / 22). H by tS 2.5 +1.4° / +5.4° / +8.9°. Lasting lost 4 / 7 / 12. Straight rides' balance falls 6 → 5 / 5 / 10.
11. **The reverse turn is slower** [M] (§6): the new-way heading 1 s after the reversal, Compress 1 s each way, paired: −5.5° /
    −18.6° / −35.7° (17 / 15 / 13 pairs, all down); falls in the hold 9 → 11 / 15 / 21. **On dry legs with the reverse dip
    (3.8t's ride), 10 cm forward costs −8.6°** (17 pairs, 15 down), falls 6 → 13, 7 lasting rides lost.
12. **Rule 5, his call** (m8, his way) [M]: falls 0.25 s or more sooner at 3 m/s or more: 2 / 6 / 10 (F10d 5), at 4.2–7.5 m/s.
    None below 3 m/s. The balance-fall count is unchanged (12 in every arm); falls by 5 s 7 → 8 / 10 / 12. H by tS 2.5 +1.9° /
    +3.9° / +7.6°.

## 1. What was built (`25e85b63`)

- **`?stanceFwd=5|10|15`** (REGISTRATION.md §1): `riderPosture.stanceFeet(shape, forward)` and `riderPose(shape, phase, stance,
  forward)`; `AttachedRider.stanceForward` (m) passed to every read of them (`AttachedRider.ts` constructor, `beginTransition`,
  `updatePosture`). The feet, the upright postures, their support, and the stance point move; the pitch ankle's pressure target
  (the stance point plus the trim's) moves with it. The lying and push postures' parts do not. Off, the arithmetic is today's.
- **Rule 2:** a geometric change. No limit, motor, gain, weight or sense changes.
- **Plumbing:** `PhysicalMode.stanceFwdSwitch` → `SurfZoneConfig` → `RideSession` → `AttachedRiderOptions`; `main.ts` pins it off
  online; `stability-ride` carries it.
- **Unit tests** (`src/physics/stanceFwd.test.ts`, 4) [M]: the switch's values and the online pin; the posture at 0 equals
  today's and at d moves what it should and nothing lying; off, today's table frame for frame; on, a straight ride on flat
  water stands with his centre of mass 0.4–1.2 d forward.
- **The probe** `stance-probe.ts`: 3.8y's `place-probe.ts` with `stanceFwd` in `RIDER_KEYS`.
- **Readers** (`tools/`): 3.8z's `bench.py` ("acted" = the o rows differ), `hisway.py`, `lost.py`, `rdesign.py`, `same.py`,
  `label.sh`; new `stance.py` (the speed, place, pitch, pull and stand-up) and `firstdiff.py` (C2); `read_all.sh`.

## 2. The benches as run [M]

His address with the braced legs, organic Canyon, `PERIODS=12`, every arm in the same process as its bases (REGISTRATION.md §3).
One queue, at most 5 of mine.
- b1 23:40–00:13; m8 23:41–00:12; b2 00:06–00:43; the reversal bench 00:12–00:57; the byte check 00:35–00:40 UTC.
- **A process count slip:** at 23:48 UTC the queue started m8 seed 2 in a gap between two of the quick report's rides, so six of
  mine ran for about three minutes. I stopped the quick report at 23:51 (its rows unfinished, kept as `rep/quick-off-killed`),
  fixed the queue to count a report's parent (`tools/queue.py`), and ran the quick report again after the benches (`jobs2.txt`,
  from 00:57 UTC).
- No held-out or full-report job: no arm met lines 1–3 on b1 (gate files `<scratch>/39b/gate-*` say `skip`).

## 3. b1, the 1 s turn (`out/bench-b1.out`, `out/lost-b1.out`, `out/stance-b1.out`) [M]

*Balance falls of 36 steer rides per stance (inside the steer / after the release); lasting of 36; straight balance falls of 54.*

| arm | tall | Compress | Crouch | straight | Compress lasting |
| --- | --- | --- | --- | --- | --- |
| A0 | 0/13 | 0/9 | 0/6 | 3 | 15 |
| F5 | 0/13 | 1/11 | 0/11 | 3 | 12 |
| F10 | 0/16 | 1/14 | 0/12 | 4 | 9 |
| F15 | 3/19 | 4/16 | 0/13 | 5 | 4 |
| Ad | 0/10 | 0/8 | 0/8 | 3 | 16 |
| F10d | 0/18 | 1/11 | 0/10 | 3 | 12 |

**Compress, paired against A0:**

| | F5 | F10 | F15 | F10d |
| --- | --- | --- | --- | --- |
| H by tS 2.0 (the release) | −0.31° | +0.34° | +0.62° | −0.16° |
| H by tS 2.5 | +1.63° | +5.56° | +9.34° | +5.26° |
| H by tS 3.0 | +5.04° | +14.34° | +29.83° | +11.44° |
| bank +0.5 s / +1.0 s | +0.11° / +2.28° | +0.49° / +4.62° | +0.81° / +7.12° | +0.63° / +5.12° |
| the steer's peak bank | +1.90° | +3.97° | +6.76° | +4.37° |
| least yaw rate in tS 1.0–1.3 | −0.88 deg/s | −2.14 | −5.47 | −2.72 |
| his place in the stick (Cz) | +0.048 m | +0.094 | +0.142 | +0.090 |
| pitch / local attack in the stick | −0.89° / −0.19° | −1.39° / −0.40° | −2.56° / −0.53° | −1.23° / −0.50° |

- **Tall turns** (H by tS 2.5): +3.37° / +6.12° / +11.09° / +5.96°, with the same run-on after the release [M].
- **The lost rides** (`out/lost-b1.out`): nearly all balance falls 0.3–2.7 s after the release, with the rail still deep and the
  body still banked in at tS 2.5–3.0 where A0's has flattened [M]. One F10 straight ride (`s1:w9:none:straight`) falls at 1.87 s.

## 4. m8, his way, and rule 5 (`out/hisway-m8.out`, `out/bench-m8.out`, `out/stance-m8.out`) [M]

| arm vs A0 | balance falls (by 5 s) | lasting lost / gained | sooner at ≥ 3 m/s (speeds) | H by tS 2.5 | place in the turn | least vW after the release |
| --- | --- | --- | --- | --- | --- | --- |
| A0 | 12 (7) | — | — | — | −0.249 | — |
| F5 | 12 (8) | 0 / 0 | 2 (4.2, 7.3 m/s) | +1.91° (17; 14 up) | +0.045 | +0.46 m/s |
| F10 | 12 (10) | 0 / 0 | 6 (4.6–7.5) | +3.89° (17; 13 up) | +0.087 | +1.12 m/s |
| F15 | 12 (12) | 0 / 0 | 10 (4.6–7.2) | +7.63° (16; 15 up) | +0.131 | +1.27 m/s |
| F10d | 14 (10) | 0 / 0 | 5 (4.8–7.7) | +3.49° (17; 11 up) | +0.086 | +2.16 m/s |

- On his way the base's falls that the arms bring forward mostly came at a crawl (F15's ten: 0–4.7 m/s 0.25 s before them,
  8 under 3 m/s); the arms' come sooner, at 4.2–7.5 m/s [M]. [I] They go over still turning, as on b1. No m8 ride lasts its 8 s in any arm, so no lasting ride can be lost there.
- His way unsteered (`hisway`): place +0.042 / +0.080 / +0.124 m; pitch −1.0° / −1.7° / −3.3°; local attack −0.7° / −1.2° /
  −1.6°; the speed held over tS 1–5 +0.19 / +0.40 / +0.61 m/s through the water, +0.08 / +0.15 / +0.25 m/s on the HUD (10 pairs).

## 5. The speed, as he sees it and as the water does (`out/stance-*.out`) [M]

Medians, km/h, HUD (vG) / through the water (vW). Paired differences in the text above; these are each arm's own medians over
the rides standing at that time, so later columns compare different survivors.

| bench, group | arm | stand | tS 1 | tS 2 | tS 3 | tS 4 | tS 5 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| b1 Compress turns | A0 | 28.4 / 18.8 | 35.8 / 27.2 | 36.7 / 36.8 | 30.2 / 30.6 | 27.2 / 26.8 | 19.4 / 19.4 |
| | F10 | 28.6 / 18.8 | 36.0 / 27.2 | 37.2 / 37.4 | 28.0 / 28.9 | 24.2 / 25.7 | 18.8 / 20.2 |
| | F15 | 28.7 / 18.9 | 36.1 / 27.1 | 37.2 / 37.0 | 28.3 / 27.8 | 23.9 / 25.3 | 24.2 / 22.8 |
| b1 Compress straight | A0 | 28.4 / 18.8 | 35.8 / 27.2 | 37.2 / 36.9 | 33.0 / 32.3 | 26.5 / 28.5 | 19.0 / 19.4 |
| | F10 | 28.6 / 18.8 | 36.0 / 27.2 | 38.4 / 37.1 | 33.0 / 34.7 | 25.9 / 27.9 | 18.6 / 20.1 |
| m8 his way, turns | A0 | 23.3 / 16.1 | 30.7 / 23.1 | 27.3 / 24.7 | 21.4 / 22.2 | 15.7 / 16.9 | 11.1 / 7.5 |
| | F10 | 23.5 / 16.4 | 30.7 / 22.1 | 27.4 / 27.8 | 22.5 / 21.5 | 17.0 / 18.4 | 10.9 / 9.5 |
| m8 his way, straight | A0 | 23.3 / 16.1 | 30.7 / 23.1 | 27.5 / 25.3 | 21.7 / 22.1 | 14.6 / 14.6 | 9.3 / 6.2 |
| | F10 | 23.5 / 16.4 | 30.7 / 22.1 | 26.7 / 26.3 | 20.9 / 21.5 | 15.6 / 17.4 | 10.0 / 10.1 |

- **The screen against the water:** at the stand the HUD reads 9–10 km/h over the water's speed in every arm, as 3.9a found;
  the stance does not change it (paired vG − vW at the stand within 0.1 m/s) [M].
- **Dry legs:** F10d against Ad, the stance's own effect on dry legs: straight held −0.09 to −0.10 m/s on b1, +0.13 on m8 [M].

## 6. The reversal bench, Compress (`out/rev-b1.out`, `out/rev-b2.out`) [M]

| bench | arm vs base | balance falls in the hold (before / during / after) | lasting (lost, gained) | H +1.0 s new way (pairs; up/down) | old-way gain |
| --- | --- | --- | --- | --- | --- |
| b1 | A0 | 0/7/2 (9) | 15 | — | — |
| b1 | F5 | 1/7/3 (11) | 13 (4, 2) | −5.49° (17; 0/17) | −4.70° |
| b1 | F10 | 1/9/5 (15) | 9 (6, 0) | −18.56° (15; 0/15) | −8.86° |
| b1 | F15 | 4/9/8 (21) | 3 (12, 0) | −35.69° (13; 0/13) | −10.68° |
| b1 | Adr (3.8t's ride) vs A0, for scale | 0/5/1 (6) | 18 (1, 4) | +13.11° (18; 16/2) | +2.32° |
| b1 | **F10dr vs Adr** | 1/8/4 (13) vs 6 | 11 (7, 0) | **−8.62° (17; 2/15)** | −5.41° |
| b2 | A0 | 9/7/3 (19) | 3 | — | — |
| b2 | F5 / F10 / F15 | 19 / 22 / 22 | 3 / 0 / 0 | −6.65° (5) / −22.5° (1) / −5.7° (1) | |
| b2 | F10dr vs Adr | 22 vs 19 | 0 vs 3 | −18.2° (3) | −12.47° |

- [I] The reversal is a release followed by a new steer (3.8o). The forward stance holds the old rail at the release, so the
  new turn starts later and he falls more often on the old side (b1 F15: 15 old-side falls against 8).

## 7. Controls [M]

| control | result |
| --- | --- |
| C1: the quick report, every switch off, against the braced baseline | 26 of 26 rides identical on every baseline field (`out/quick-cmp.out`; the rerun 00:57–01:37 UTC, 39.8 min) |
| C2: each arm against its base (`firstdiff.py`) | b1, b2, m8 and the reversal bench: `placed`, `cue`, `pop` and `stand` equal on every ride; the twins' `tw` rows equal; every standing ride's rows differ from its first standing frame (tS 0: the pop-up's landing already ran with the moved feet) |
| C3: A0 = 3.8z's A0 | b1 45,735 rows (f o w b r p), m8 31,094, b2 34,294 (f o w b r), reversal b1 37,856 and b2 35,048: all equal |
| C3: Ad = 3.8z's Ad; Adr = 3.8t's `Cd` | Ad b1 46,430, m8 33,626, b2 36,381; Adr b1 39,513, b2 35,823 rows: all equal |
| C5: `tsc -b` | clean at `25e85b63` |
| C5: the touched suites (24 files: `stanceFwd`, `riderPosture`, `AttachedRider`, `AttachedRider.deepCrouch`, `snapStance`, `DetachedSurfer`, `entryPace`, `reverseDip`, `deckHollow`, `pitchLedger` and the rig's posture suites) | 377 passed, 11 expected fails (`out/vitest-touched.out`, 23:40 UTC) |
| C5: the Canyon byte check (3,600 steps) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: the reference (`out/byte-check.out`) |

## 8. Predictions against results

| | prediction | result |
| --- | --- | --- |
| P1 | F10's Compress place +0.05–0.10 m (p 0.6) | ✓ +0.094 |
| P2 | straight local attack lower with F10 on b1 (p 0.65) | ✓ barely: −0.06° (11 of 18 down) |
| P3 | F10's Compress H by tS 2.5 ≥ 0 (p 0.5) | ✓ +5.56° |
| P4 | F15 more Compress balance falls on b1 (p 0.5) | ✓ 20 against 9 |
| P5 | F10 straight speed held > +0.05 m/s on b1 (p 0.5) | ✗ −0.04 (tall), −0.08 (Compress); on m8 +0.40 |
| P6 | an arm meets lines 1–3 on b1 (p 0.35) | ✗ none |
| P7 | stands within 1, pop → stand < 0.05 s (p 0.6) | ✓ identical |
| P8 | F10dr within ±3° of Adr (p 0.5) | ✗ −8.6° |
| P9 | F15 more "in" than A0 in b1's deep window (p 0.4) | ✓ 2 against 0 (most windows off the grid) |

## 9. For Vicente

- I moved the surfer's feet forward on the board: 5, 10 or 15 cm.
- He does stand further forward. His weight moves almost the whole distance, from the moment he stands.
- The board sits a little flatter, 1–3° less nose-up.
- While you steer, he now leans into the turn more: 2–7° more at the end of a 1 s turn.
- The turn goes further: about 5° more half a second after you let go with 10 cm, 9° more with 15 cm.
- But that extra turn comes after you let go. The board keeps carving, he stays leaned in, and he falls over.
- On big waves in Compress, falls go from 9 to 12, 15 and 20 of 36 turns. Many rides that used to last now fall.
- Turning quickly back the other way gets slower: about 19° less after a second with 10 cm.
- Speed: on medium waves he keeps more speed. About 1.4 km/h more going straight with 10 cm, and 4 km/h more at the slowest
  point after a turn.
- On big waves at 30–37 km/h he is slightly slower going straight, by up to 0.5 km/h.
- The speed shown on screen at the stand does not change: about 28 km/h on screen and 19 km/h through the water.
- Standing up is exactly the same.
- Nothing is ready to ride. Nothing changes in the game unless the switch is on.

## 10. The edits How the Surfer Moves needs (the page lives on `claude/ride-everything`)

1. **The switches list** (after `?carveTrim`, 3.8z): add `?stanceFwd=5|10|15` (3.9b, on `claude/stance-forward`): "both feet,
   the stance point and the feet's pressure target 5, 10 or 15 cm toward the nose. He stands there from the stand. The steer
   leans in more and the turn runs on after the release, but he goes over: b1 Compress falls 9 → 12 / 15 / 20, the reverse turn
   −5 / −19 / −36° at +1 s. More speed kept on Medium waves, slightly less on Big."
2. **"What goes wrong in Compress and Crouch (measured)",** after the 3.8z item, **3.9b:** "With the whole stance forward there is
   no lag (his place moves 0.9–0.95 of the shift from the stand), and the release still fails: the board keeps its rail after
   the release and he goes over. So the forward place itself, not its timing, holds the rail at the exit."
3. **"Where the turn comes from"** (the 3.8y/3.8z line about where his weight sits): add "3.9b: standing 10 cm forward turns
   Compress +5.6° by tS 2.5, all of it after the release; the steer itself is unchanged at the release."
4. **"What is open":** add **3.9b**: "the stance further forward, measured; not a candidate on b1 (lines 1, 3, 4). It keeps
   speed on Medium waves (+0.4 m/s straight, +1.1 m/s at the slowest after a turn). A design that keeps it would need the board
   to come off the rail at the release."
5. **Line numbers:** `riderPosture.stanceFeet` gains a `forward` parameter (its body moves by 3 lines of comment). In
   `AttachedRider.ts` the options and fields grow by about 14 lines before the constructor; lines the page quotes after about
   line 1830 move by up to +14.

## 11. What is his to decide

- **Rule 5:** on his way, forward stances bring falls 0.25 s or more sooner at 4–7.5 m/s (2 / 6 / 10). Nothing is offered to
  ride, so this is for the record.
- **Whether to try the stance forward on Medium waves only, or with an exit that flattens the board at the release.** The speed
  on Medium waves is the one gain here. Earlier exit designs (3.8i, 3.8k) did not pass, so this would be a new round.
- Nothing is served. No default changes. The stance's place stays his default.

## 12. What is not done

- **C1 ran once in full**, after the benches (§2's slip): 26 of 26 identical. The first, stopped run is kept, not read.
- **No held-out seeds and no full report:** no arm met lines 1–3 on b1 (registered gate).
- **The loss over the 3 s after a turn** is not readable paired (too few rides stand to tS 5 in both arms).
- **The cause of the run-on is inferred from the rows, not traced** (no bank or pitch ledger read at the release).

## 13. Where everything is

- **This folder:** `BRIEF.md`, `REGISTRATION.md`, `README.md`, `jobs.txt`, `jobs2.txt`, `stance-probe.ts`, `tools/`, `out/`.
- **Scratch** (`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/39b/`):
  `runs/{b1,b2,m8}/{A0,F5,F10,F15,Ad,F10d}/`, `runs/r/{b1,b2}/{A0,F5,F10,F15,Adr,F10dr}/`, `rep/` (quick reports), `byte/`,
  `bin/` (built from `1b388f8d`, src equal to `25e85b63`), `queue.log`, `queue2.log`, `gate-*`.
- **Recompute:** `zsh tools/read_all.sh ctl-b1 b1 ctl-b2 b2 ctl-m8 m8 r quick byte`.

## 14. The coordinator's review

*Claude Opus 5.5, coordinator, surfer track, 2026-12-04, written from 01:52 UTC. My reader is `r39b.py` (3.8z's, pointed at 3.9b's rows) in*
*`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38z-review/`.*
*Committed from a scratch worktree, because of the app's worktree guard.*

**Verdict: no arm passes.** The forward stance brings what he asked for while steering: more lean, more turn, and more speed on Medium
waves. But the board keeps its rail after the release and he goes over. This is the exit failure of every faster turn this week, now
without 3.8z's lag.

### 14.1 What I checked

**`r39b.py` on F10 against A0, braced:**
- **b1:**
  - falls 16/15/12 against 13/9/6;
  - 19 lasting rides lost, 4 gained;
  - Compress H by tS 2.5 +5.56° (18 pairs, 18 up), and by tS 3.0 +14.34° (16 pairs, 16 up).
- **m8, his way:**
  - H by tS 2.5 +3.89° (17 pairs; 13 up, 4 down);
  - the least through-water speed over tS 2–4 +0.39 m/s (20 pairs; 17 up);
  - 7 falls 0.25 s or more sooner, at 2.5–7.4 m/s.

These agree with the README within definitions.

**Under his ruling 4** (handoff `4177bc23`: a fall below about 3.5–4 m/s is physics), 4 of F10's 7 sooner falls on m8 count against rule 5:
4.2, 4.3, 5.5 and 7.4 m/s.

**The process slip** (the queue started jobs inside the quick report's gap at 23:48, for about 3 minutes) is recorded. C1 was rerun in full,
and it holds.

### 14.2 What I take from it

1. **His place is now where the lab says a deep rail holds,** with no lag: 0.9–0.95 of the shift, from the stand. [M] And the turn holds
   its rail. But it holds it past the release too.
   - [I] The exit, not the entry or the lean, is what every faster or deeper turn now fails on.
   - The board must leave its rail when he lets go of the stick. It does not.
2. **On Medium waves the forward stance keeps speed:** about 1.4 km/h more straight, and up to 4 km/h more at the slowest point after a
   turn, through the water. On Big waves it costs a little. [M] That matches 3.9a's lab.
3. **The next round, if the limit allows,** is the exit itself: what in the game lets the board drop its rail when the stick is released.
   - 3.8i and 3.8k's exits did not pass, and 3.6p found the lean's return pace is not a lever.
   - 3.9c (the deck dry with the hull's support) is measuring the rail's righting tonight. The advisor said that with correct righting
     "the release has to be the rider's own act".

— Claude (*coordinator, surfer track*), 2026-12-04
