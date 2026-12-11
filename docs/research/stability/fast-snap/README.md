# Round 3.9r, the fast snap: phase 1

Builder: Claude Fable 5.2 at xhigh (Vicente's rule 19). Work order: [BRIEF.md](BRIEF.md). Registration, with its two
amendments: [REGISTRATION.md](REGISTRATION.md). Branch `claude/fast-snap`, from `claude/held-line` 31718979.

**Phase 1 only. Nothing in `src` is changed, no switch is built, and no default or baseline moves.** Every row here is
from a probe (`snap-probe.ts`, `snap-face.ts`, the shared read-only tap `snap-tap.ts`).

## 1. The answer

**His question:** how fast does today's Snap turn the board on his ride, what limits it, and can the rider's own movement
make a quarter turn in about half a second (clip 41)?

1. **Today's Snap is a leaned carve, not a pivot.** With a full stick on flat water at 9.4 m/s the board has turned 0.7°
   half a second after the press and 13–14° after a second. No snap of D1, D2 or D3 reaches 45° within a second of
   the press. On the face it is 4.3° (turning back down from mid-face) and 7.1° (cutting back) at half a second.
   From a real catch, where the snap reverses an up turn, the board is still turning the old way a second after the
   press (−32.1°). The clip's pace is 90° in half a second.
2. **What limits it is the lean, in two steps, and then the carve itself.**
   - The lean asked comes in at 80°/s (`LEAN_IN_RATE`), so it needs half a second to ask for 40°.
   - The body's lean is 30° behind that: 10° at half a second, 13–36° at a second. With the lean asked eight times as
     fast the body still has only 9–28° at half a second: its own lean-in is the slow link.
   - The board follows its path (the centre slips under 2° while Snap is held, no fin reaches its 18° stall), so the
     heading turns as fast as a banked turn at that lean: g tan(lean) / V. At the lean's full 50° that is 59°/s at
     11.4 m/s, 71°/s at 9.4 and 96°/s at 7.0. **No lean, however fast, makes the clip's 180°/s.** The clip's snap is a
     pivot: the board turns faster than its path.
3. **Nothing in today's Snap makes a pivot.** About the rider-and-board's centre the water's yaw moment and the rider's
   are each under 10 N m. The shoulders' wind is the only yaw the rider makes, and while it winds its reaction on the
   board is against the turn (up to 7 N m). The weight on the tail makes none.
4. **The board and the water would let it pivot; the rider does not stay on.** A test couple on the board (probe-only,
   not a proposal) of 100–200 N m swings it 45–90° in 0.26–0.34 s at 7.0 and 9.4 m/s. In all 18 cells of 100 N m or
   more the rider is off 0.2–0.55 s after the couple begins, thrown to the outside of the turn, whether or not his lean
   leads. The rider's own twist at its bound adds 11–17° and the board swings back 32–46°; the shoulders' wind released
   through the hips (the brief's own example) adds 11–17° over 0.3 s and drops him within 0.4–0.95 s.
5. **So the brief's stop conditions hold, and phase 2 was not started.** Every lever that makes a pivot trades the
   rider's balance for it (his rule of 2026-11-05), and a pivot he can ride needs a new, designed move. Section 7 gives
   the options. They are Vicente's calls.

![Today's Snap against the clip's quarter turn](out/snap-today.png)

## 2. What ran

| Drive | What | Arms | Rides |
| --- | --- | --- | --- |
| D1 | Flat water, placed standing at 8, 10, 12 m/s (7.0, 9.4, 11.4 m/s at the press), Compress from 0.1 s, Snap pressed at 0.6 s his way, held 0.6 or 1.0 s, stick 1, 0.8, 0.5, both sides; with it the same held without letting Compress go (`held`) and the plain carve (`carve`). `D1b`: the press at 1.0 s | A0, A1 | 72 cells per arm and set |
| what-ifs | D1's cells with one probe-only change (sets `x`, `x2`, `x3`) | A0 | 46 + 27 + 9 cells |
| D2 | The face from C2b's held start: Canyon, Big, `barBreak=vb`, 6 periods, seeds 1–5, today's water and `flowW=kinematic`. Bots per crest: `top` at three speeds (placed at mid-face 100° off the fall line, Snap back down after 0.25 s), `cut` at three (50° off the fall line, Snap after 0.5 s), the S-line and its twin with Snap in place of the turn back (`slinesnap`) | A0; A1 on seed 1 of each water | 496 snaps on A0 (114 `top`, 117 `cut`, 24 `slinesnap` on today's water; 114 `top`, 115 `cut`, 12 `slinesnap` on kinematic) |
| D3 | From a real catch: 3.9q's bench, Big, 12 periods, seeds 1–5, `hisway:sline` and `hisway:slinesnap` | A0, A1 | 12 snaps per arm (17 plain turn backs beside them) |
| D4 | The stability report's own Snap rides, from 3.9q's saved full run (the baseline's build, not his whole address) | — | 36 Big Snap rides |

- **A0** is his address: `OWNER` and `&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb`.
  **A1** adds `&reverseDip=sink-pace-compress`.
- **His way around Snap** (registered as an assumption): Compress is held; Snap is pressed; Compress is let go 0.1 s
  later; on the release Snap goes and Compress comes back 0.2 s later. On D2 and D3 Snap is held until the board has
  turned 90° or for 1.0 s.
- **Signs and frames.** The heading is the board's nose in the world's horizontal plane. "Turned" is the heading's change
  since the press, the stick's way positive. Leans are from the vertical about the heading, the snap's side positive;
  on a face "from the water's normal" takes the face's tilt across the board off. Speeds are through the water. Times
  are from the press. Yaw moments are about the rider-and-board's centre of mass, the turn's way positive.

**The registration's timing** (UTC, 2026-12-11):

| Commit | Time | Governs | First run of that batch |
| --- | --- | --- | --- |
| f00e0d9c, the registration | 17:19:08 | D1, D1b, set `x`, D2, D3 | 17:19:23 |
| cfdb8de9, amendment A | 17:26:57 | set `x2` | 17:30:01 |
| 710eaa71, amendment B | 17:42:59 | set `x3` | 17:43:39 |

The smoke runs before the registration are listed in its section 9. D4 is a read of a saved report; nothing ran for it.

## 3. Today's pace, by drive and speed

A1's rows are A0's byte for byte on D1 and on every snap ride of D2 and D3 that was compared (section 6), so one table
serves both arms. Long tables: [out/d1-pace.md](out/d1-pace.md), [out/d1b-pace.md](out/d1b-pace.md),
[out/d2-pace.md](out/d2-pace.md), [out/d3-pace.md](out/d3-pace.md), [out/d4.md](out/d4.md).

**D1, flat water, his way, medians of both sides and both holds (4 cells each).**

| Speed at the press | Stick | Turned at +0.5 s | at +1.0 s (hold 0.6 / 1.0) | Reach 45° in 1.0 s | Lean asked at +0.5 s | Lean at +0.5 s | Lean at +1.0 s (0.6 / 1.0) | Peak turn rate while held (0.6 / 1.0) | Peak after the release, and when |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 7.0 m/s | 1 | 1.1° | 23.9° / 19.1° | 0 of 4 | 40° | 10.4° | 31° / 36° | 16 / 94 °/s | 98 / 165 °/s at +0.95 / +1.23 s |
| 9.4 m/s | 1 | 0.7° | 14.4° / 13.1° | 0 of 4 | 40° | 9.1° | 13° / 13° | 16 / 49 °/s | 50 / 131 °/s at +0.87 / +2.05 s |
| 11.4 m/s | 1 | −0.4° | 12.0° / 7.9° | 0 of 4 | 40° | 10.3° | 19° / 27° | 8 / 26 °/s | 44 / 111 °/s at +0.83 / +1.43 s |
| 7.0 m/s | 0.8 | 1.1° | 24.0° / 19.5° | 0 of 4 | 39° | 10.4° | 27° / 32° | | |
| 9.4 m/s | 0.8 | 0.7° | 12.8° / 10.9° | 0 of 4 | 39° | 9.1° | 9° / 9° | | |
| 11.4 m/s | 0.8 | −0.4° | 11.3° / 7.0° | 0 of 4 | 39° | 10.3° | 13° / 18° | | |
| 7.0 m/s | 0.5 | 2.2° | 17.5° / 14.8° | 0 of 4 | 25° | 9.1° | 15° / 19° | | |
| 9.4 m/s | 0.5 | 1.9° | 6.3° / 4.9° | 0 of 4 | 25° | 7.4° | 5° / 6° | | |
| 11.4 m/s | 0.5 | 0.7° | 5.7° / 3.6° | 0 of 4 | 25° | 8.5° | 7° / 11° | | |

- **No cell of D1 or D1b reaches 45° within 1.0 s of the press** (0 of 144 cells per arm), and none reaches 90° in its
  whole window (3.1–3.5 s).
- **Snap adds almost nothing to the carve.** The plain carve at the same full stick in Compress turns 18.9°, 10.3° and
  7.5° at +1.0 s (hold 1.0) against Snap's 19.1°, 13.1° and 7.9°. Letting Compress go or holding it makes no difference
  before +0.5 s.
- **The board first swings the wrong way,** 1.5–2.3°, in every full-stick cell, the carve's too. It is the lean-in's own
  counter-steer: holding the twist asked at zero (`notwist`) leaves it.
- **The fastest turning comes after the release** in every hold-0.6 cell (24 of 24): the body is still leaning in when
  the stick is let go.
- **Most rides fall.** His-way cells: 25 of 36 (20 within 2 s of the release). The plain carve: 15 of 24.

**D2, the face (A0, seeds 1–5, medians).** `top` and `cut` start from a held line with the body along the face's
normal; `slinesnap` reverses the S-line's up turn, so its turn starts negative (the board still turning the old way).

| Water | Bot | Speed at the press | Snaps | Turned at +0.5 s | at +1.0 s | Reach 45° / 90° in 1.0 s | Peak turn rate (median; most) | Lean from the water's normal at the press, +0.5 s, +1.0 s | At the crest within 1.0 s | Fall within 2 s of the release |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| today's | `top` | 6–8 m/s (7.4) | 38 | 5.8° | 7.4° | 0 / 0 | 89; 208 °/s | −2.5°, −2.8°, 28.2° | 33 | 38 of 38 |
| today's | `top` | 8–10 m/s (8.9) | 58 | 4.0° | 4.8° | 0 / 0 | 76; 327 °/s | −2.1°, 9.0°, 23.0° | 56 | 55 of 58 |
| today's | `top` | 10–12 m/s (10.5) | 18 | 3.5° | 4.4° | 0 / 0 | 45; 164 °/s | −1.5°, 9.6°, 23.2° | 18 | 17 of 18 |
| today's | `top` | all (8.6) | 114 | 4.3° | 5.1° | 0 / 0 | 82; 327 °/s | −2.1°, 7.7°, 23.3° | 107 | 110 of 114 |
| today's | `cut` | 6–8 m/s (7.6) | 38 | 5.3° | 16.8° | 0 / 0 | 97; 143 °/s | −1.5°, 2.3°, 27.2° | 0 | 19 of 38 |
| today's | `cut` | 8–10 m/s (9.2) | 40 | 8.3° | 19.9° | 0 / 0 | 92; 156 °/s | −0.9°, 4.2°, 35.6° | 0 | 28 of 40 |
| today's | `cut` | 10–12 m/s (10.8) | 38 | 6.8° | 19.6° | 0 / 0 | 75; 125 °/s | −0.4°, 7.5°, 42.7° | 0 | 31 of 38 |
| today's | `cut` | 12+ m/s (14.0) | 1 | −6.0° | −9.2° | 0 / 0 | 68; 68 °/s | 4.1°, −7.4°, 11.8° | 0 | 0 of 1 |
| today's | `cut` | all (9.2) | 117 | 7.1° | 19.3° | 0 / 0 | 90; 156 °/s | −0.9°, 4.2°, 34.7° | 0 | 78 of 117 |
| today's | `slinesnap` | all (9.9) | 24 | −20.8° | −60.9° | 0 / 0 | −52; 102 °/s | −45.5°, −47.6°, −15.6° | 0 | 21 of 24 |
| today's | plain S-line turn back (no Snap) | all (9.9) | 25 | −15.8° | −57.5° | 0 / 0 | −54; 91 °/s | −50.4°, −47.2°, −56.1° | 0 | 21 of 25 |
| kinematic | `top` | 6–8 m/s (7.8) | 37 | −1.8° | 15.4° | 0 / 0 | 69; 200 °/s | −3.1°, 10.9°, 60.1° | 36 | 37 of 37 |
| kinematic | `top` | 8–10 m/s (9.0) | 46 | 0.8° | 11.9° | 0 / 0 | 55; 188 °/s | −2.8°, 11.7°, 20.5° | 45 | 46 of 46 |
| kinematic | `top` | 10–12 m/s (10.1) | 31 | 1.3° | 9.6° | 0 / 0 | 36; 294 °/s | −2.7°, 16.6°, 37.1° | 30 | 31 of 31 |
| kinematic | `top` | all (9.0) | 114 | 0.3° | 12.8° | 0 / 0 | 52; 294 °/s | −2.8°, 12.9°, 34.6° | 111 | 114 of 114 |
| kinematic | `cut` | <6 m/s (6.0) | 1 | 4.6° | 19.7° | 0 / 0 | 124; 124 °/s | −1.1°, 3.3°, 29.1° | 0 | 0 of 1 |
| kinematic | `cut` | 6–8 m/s (6.8) | 39 | 4.4° | 13.9° | 0 / 0 | 108; 212 °/s | 0.2°, −1.5°, 23.5° | 0 | 17 of 39 |
| kinematic | `cut` | 8–10 m/s (8.8) | 38 | 0.3° | 12.0° | 0 / 0 | 84; 181 °/s | −5.0°, −1.5°, 28.8° | 0 | 20 of 38 |
| kinematic | `cut` | 10–12 m/s (10.7) | 36 | 2.5° | 15.0° | 0 / 0 | 79; 113 °/s | −3.6°, 3.1°, 33.9° | 0 | 32 of 36 |
| kinematic | `cut` | 12+ m/s (13.5) | 1 | 4.8° | 2.3° | 0 / 0 | 85; 85 °/s | −0.2°, −8.8°, 6.6° | 0 | 1 of 1 |
| kinematic | `cut` | all (8.7) | 115 | 2.6° | 13.7° | 0 / 0 | 86; 212 °/s | −3.2°, 0.1°, 28.8° | 0 | 70 of 115 |
| kinematic | `slinesnap` | all (7.8) | 12 | −18.3° | −14.7° | 0 / 0 | −21; 104 °/s | −38.7°, −21.2°, −14.0° | 0 | 12 of 12 |
| kinematic | plain S-line turn back (no Snap) | all (7.8) | 13 | −19.6° | −14.6° | 0 / 0 | 11; 119 °/s | −39.1°, −24.8°, −9.4° | 0 | 12 of 13 |

In the table the peak turn rate is over the whole window, falls included. On kinematic water the `top` snap starts
slower and ends further round; on neither water does a snap pass 45° in its first second.

**D3, from a real catch (medians; the plain S-line's turn back beside its Snap twin).** Every one of these snaps is
pressed out of an up turn, the body leaning about 41° the old way; the rows under 8 m/s hold one to five snaps each.

| Arm | Script | Speed at the press | Snaps | Lean at the press | Turned at +0.5 s | at +1.0 s | Reach 45° in 1.0 s | The lean passes zero | Peak turn rate, and when | Swing back | Fall within 2 s of the release |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A0 | Snap in place of the turn back | <6 m/s (4.0) | 1 | −70.0° | −31.5° | —° | 0 | — s (1 never) | −19 °/s at +0.18 s | 48.1° | 1 of 1 |
| A0 | Snap in place of the turn back | 8–10 m/s (9.3) | 8 | −41.2° | −30.8° | −32.1° | 0 | 0.88 s (2 never) | 85 °/s at +1.19 s | 39.9° | 7 of 8 |
| A0 | Snap in place of the turn back | 10–12 m/s (10.1) | 3 | −43.2° | −21.9° | −31.6° | 0 | 0.92 s (1 never) | 91 °/s at +1.20 s | 29.9° | 3 of 3 |
| A0 | Snap in place of the turn back | all (9.5) | 12 | −41.8° | −25.9° | −32.1° | 0 | 0.89 s (4 never) | 85 °/s at +1.17 s | 39.9° | 11 of 12 |
| A0 | the plain turn back | <6 m/s (5.2) | 5 | −15.7° | −37.4° | —° | 0 | 0.02 s (4 never) | −49 °/s at +0.02 s | 59.2° | 5 of 5 |
| A0 | the plain turn back | 6–8 m/s (6.5) | 1 | −30.6° | −16.2° | —° | 0 | — s (1 never) | −7 °/s at +0.33 s | 35.0° | 1 of 1 |
| A0 | the plain turn back | 8–10 m/s (9.3) | 8 | −41.2° | −30.6° | −25.0° | 0 | 0.87 s (2 never) | 91 °/s at +1.32 s | 7.6° | 4 of 8 |
| A0 | the plain turn back | 10–12 m/s (10.1) | 3 | −43.2° | −20.9° | −37.8° | 0 | 0.85 s (2 never) | −17 °/s at +0.37 s | 26.2° | 1 of 3 |
| A0 | the plain turn back | all (8.9) | 17 | −40.6° | −29.3° | −26.8° | 0 | 0.86 s (9 never) | −7 °/s at +0.33 s | 26.2° | 11 of 17 |
| A1 | Snap in place of the turn back | <6 m/s (4.0) | 1 | −70.0° | −31.5° | —° | 0 | — s (1 never) | −19 °/s at +0.18 s | 48.1° | 1 of 1 |
| A1 | Snap in place of the turn back | 8–10 m/s (9.3) | 8 | −41.2° | −30.8° | −32.1° | 0 | 0.88 s (2 never) | 85 °/s at +1.19 s | 39.9° | 7 of 8 |
| A1 | Snap in place of the turn back | 10–12 m/s (10.1) | 3 | −43.2° | −21.9° | −31.6° | 0 | 0.92 s (1 never) | 91 °/s at +1.20 s | 29.9° | 3 of 3 |
| A1 | Snap in place of the turn back | all (9.5) | 12 | −41.8° | −25.9° | −32.1° | 0 | 0.89 s (4 never) | 85 °/s at +1.17 s | 39.9° | 11 of 12 |
| A1 | the plain turn back | <6 m/s (5.6) | 2 | −40.0° | −47.8° | —° | 0 | — s (2 never) | −52 °/s at +0.34 s | 46.7° | 2 of 2 |
| A1 | the plain turn back | 6–8 m/s (7.1) | 1 | −10.4° | −21.3° | −37.1° | 0 | 0.73 s (0 never) | 93 °/s at +1.10 s | 44.6° | 1 of 1 |
| A1 | the plain turn back | 8–10 m/s (9.3) | 8 | −41.2° | −31.3° | −6.1° | 0 | 0.52 s (2 never) | 129 °/s at +1.26 s | 20.0° | 7 of 8 |
| A1 | the plain turn back | 10–12 m/s (10.1) | 3 | −43.2° | −21.8° | −19.6° | 0 | 0.53 s (2 never) | 30 °/s at +1.00 s | 31.8° | 1 of 3 |
| A1 | the plain turn back | all (9.3) | 14 | −41.2° | −28.3° | −14.8° | 0 | 0.53 s (6 never) | 77 °/s at +1.05 s | 41.2° | 11 of 14 |

**D4, the stability report's 36 Big Snap rides** (the stick's 1.0 s; the baseline's build): 1.6° turned at +0.5 s and
14.4° at +1.0 s, none past 45° within 1.0 s, peak turn rate 104°/s (median; 264 the most); 20 fall within 2 s of the
stick and the other 16 later in the ride. The report's Compress rides with the same stick: 0.5° and 9.6°. (Of its two
test-wave Snap rides one passes 45° inside the second, spinning at 350°/s into its fall.)

## 4. What limits it, term by term

Code lines are this branch's `src/physics/AttachedRider.ts` unless named.

| # | Term | What the rows show | Where |
| --- | --- | --- | --- |
| 1 | The lean asked's pace | 80°/s from the press: 40° asked at +0.5 s and the full 50° from about +0.62 s. Twice as fast (`pace2`) the lean at +0.5 s is 17–21° in place of 9–10° | `prepareBank()` :4780, the pace at :4828; `LEAN_IN_RATE` 1.4 rad/s :778; the Snap's radius `SNAP_RADIUS` 2.2 m :1093 at :4799; `RAIL_RANGE` 50° :645 |
| 2 | The body's lean behind it | 10° at +0.5 s (30° behind), 13–36° at +1.0 s. Eight times the pace (`pace8`): 8.7°, 23° and 28° at +0.5 s at 7.0, 9.4 and 11.4 m/s, with a wrong-way swing of 7° first | the balance's follow, `predictiveBank()` :5078; the pace's own derivation from the body's torque bound, g d / h², :787 |
| 3 | The path follows the lean, and the heading follows the path | Window by window the heading's rate equals the path's and the banked turn's g tan(lean) / V within a few °/s ([out/d1-chain.md](out/d1-chain.md)); the centre slips 1.7° at most while Snap is held; no fin passes 18° in 32 of 36 his-way cells | `FIN_STALL` 18°, `src/physics/finForces.ts`:37 |
| 4 | The carve's own ceiling | At the lean's 50°: 96, 71 and 59°/s at 7.0, 9.4 and 11.4 m/s. A quarter turn then takes 0.94, 1.27 and 1.53 s after the lean is all there | `RAIL_RANGE` :645 |
| 5 | No yaw source | About the composite centre, window means over 0–1.0 s: the water's sum −2 to +9 N m, the rider's −8 to +4 N m, of it the twist's −7 to +5 N m (−7 to +1 while it winds, to +0.6 s) ([out/d1-ledger.md](out/d1-ledger.md)). A quarter turn in half a second needs of the order of 100–150 N m for 0.3 s (the couples below; the yaw inertia the couple meets is 2.0–2.4 kg m²) | `twistStep()` :6119 only sets the twist asked on the new rider, `snapAim()` :6151 (45° on flat water; the twist is at 18° by +0.5 s); `coupleYaw()` :6956 carries its torque, bound `TWIST_BODY_TORQUE` 100 N m :734 |
| 6 | The weight on the tail | The pressure centre moves from 0.08 m to 0.33–0.39 m behind the stance's middle and makes no yaw: 0.10 m further (`tail10`) changes the heading at +0.5 s by 0.3° at most | `balanceStep()` :8059, `SNAP_PRESSURE` 0.7 :1088 |

**The old rotor rests on the new rider.** The brief's section 3.1 describes `SNAP_TWIST_FREQUENCY`, the stamp's lean
back and `SNAP_SHIFT_TIME`; on `rider=new` standing free `twistStep()` returns after setting the twist asked (:6126–6129),
so none of them acts. Snap reaches the new rider through three things only: the twist asked, the pressure target, and
the lean's cap (`SNAP_RADIUS`) with the legs at Compress's depth.

**On the face the same chain, with less lean.** At the press the body stands along the face's normal (the lean from the
water's normal is −1.6°). Half a second later it is 7.7° (`top`) and 4.2° (`cut`); a second later
23.3° and 34.7°. 107 of 114 `top` snaps reach the crest (share 0.95 or more) inside the first
second, before the board has come round.

**From an up turn the body must cross first.** On the snaps that reverse a lean of 5° or more (48 snaps of D2 and
D3) the lean passes zero 0.90 s after the press (median of the 17 that cross; 31 never
cross before the ride ends), and until then the board keeps turning the old way. This is the face-hold study's failure
(the board comes round before the body has crossed), now timed under Snap.

## 5. The what-ifs: would the board pivot, and would the rider stay on?

All on flat water, A0, his way, full stick, probe-only. None is a proposal: the couples are an outside hand, and the
twist cells write the rider's own twist torque. Times are from the press. Full table: [out/x-pace.md](out/x-pace.md).

| What-if | 7.0 m/s | 9.4 m/s | 11.4 m/s |
| --- | --- | --- | --- |
| Plain Snap (hold 1.0) | 1.1° at +0.5 s; falls at 1.42 s | 0.7°; falls at 2.07 s | −0.4°; falls at 3.33 s |
| Couple 50 N m from +0.3 s for 0.5 s | 13.8° at +0.5 s; falls 1.00 s | 11.3°; 0.88 s | 8.7°; 1.12 s |
| Couple 100 N m, the same window | 26.6°; 45° at 0.61 s; fins to 40°; falls 0.68 s | 22.3°; 45° at 0.64 s; fins to 19°; falls 0.67 s | 17.7°; fins to 8°; falls 0.63 s |
| Couple 200 N m, the same window | 57°; 90° at 0.56 s; fins to 86°; falls 0.58 s | 49°; 90° at 0.56 s; fins to 83°; falls 0.58 s | 38°; fins to 26°; falls 0.53 s |
| Couple 150 N m from +0.4 s for 0.3 s | 90° at 0.71 s; the centre slips 92°; falls 0.82 s | 45° at 0.64 s, 85° the most; falls 0.75 s | 42° the most; fins to 14°; falls 0.67 s |
| The same with the lean leading (`pace8`) | 90° at 0.73 s; falls 0.88 s | 90° at 0.77 s; falls 0.80 s | 63° the most; falls 0.78 s |
| The lean asked twice as fast (`pace2`, hold 0.6) | 4.1° at +0.5 s, 37° at +1.0 s; falls | 3.7°, 19°; falls | 2.0°, 19°; rides on |
| The lean asked eight times as fast (`pace8`, hold 0.6) | 12.3°, 28°; falls | 10.1°, 23°; falls | 8.6°, 26°; rides on |
| The twist's torque at its bound for 0.2 s from +0.3 s (`tw100`) | +17° at +0.5 s, swings back 43°; falls 1.22 s | +14°, back 46°; falls 0.80 s | +11°, back 32°; falls 0.72 s |
| The wind released at +0.7 s (`rel100@0.7/0.26`) | +11° in 0.3 s, then back past its start; falls 1.65 s | +17°; falls 1.18 s | +14°, then back 80°; falls 1.42 s |

- **The board swings freely at 7.0 and 9.4 m/s; at 11.4 m/s the fins hold** (150 N m turns it 42° with the fins under
  14°). The water's hold grows with speed.
- **Every swing drops the rider.** With 100 N m or more he is off 0.2–0.55 s after the couple begins (18 of 18 cells);
  with 50 N m, 0.4–1.8 s after. With the fins holding, the path turns with the board and the rider, leaning 4–20°, is
  thrown to the outside (his lean is pushed to between −1° and −44° at +0.5 s). With the fins let go (150–200 N m at 7.0
  and 9.4 m/s) the board is across its path and he comes off 0.3–0.4 s after the couple begins.
- **A lean that leads does not save it:** the fall under 100 N m comes 0.05–0.15 s later with `pace8` ahead of it.
- **The rider's own twist is an exchange, not a source.** The trunk above the hips (1.97 kg m²) and the board with the
  legs and the water's share (2.0–2.4 kg m²) turn against each other; what the board gains it gives back when the trunk
  returns, and the rider falls sooner than in the plain cell in 8 of 9 twist cells of set `x2` and 7 of 9 release cells
  of set `x3`.
- **A quicker lean is the one change that does not cost falls here,** and it is small: +9–11° of lean at +0.5 s for
  twice the pace, +3° of heading at +0.5 s, +4° to +13° at +1.0 s. It was built before as a general switch: 3.6b's
  `?leanPace=stance` (2.33 times in Compress) gained 1.1° at +0.5 s and 3.4° at +1.0 s and regressed 51 rides of the
  stability report (`docs/research/stability/turns/README.md`).

## 6. The lines, the predictions and the controls

**Where A0 and A1 stand on the brief's lines** (phase 1 builds nothing, so nothing passes or fails an arm):

| Line | A0 = A1 today |
| --- | --- |
| G1, the press to 90° in 0.8 s; the middle 60° in 0.4 s | No snap of D1, D2 or D3 reaches 90° within 1.0 s. The middle 60° is run in 0.44 s only after the release, at 7.0 m/s |
| G2, the stick sets the sharpness | At +1.0 s: ordered 0.5 < 0.8 < 1.0 in 8 of 12; at 7.0 m/s the 0.8 stick turns as far as the full stick. A 0.5 stick passes a fin's stall in 4 of 12 cells, later in the window; before +0.6 s its fins stay under 4° |
| R1, the tail lets go and grips again | It never lets go while Snap is held: the centre slips 1.7° at most; no fin past 18° in 32 of 36 cells |
| R2, the swing back after the release | Flat water: 0° at 7.0 m/s, 11° at 9.4, 7° at 11.4 (medians). On the face: 11.8° (`top`), 0.3° (`cut`); from a catch 39.9° |
| V1, speed lost per 90° turned | Not meaningful today: the board turns too little. On flat water the Snap and the plain carve shed the same speed (9.4 to 7.9 and 7.8 m/s by +0.5 s) |
| S1, falls during the snap and 2 s after | D1: 20 of 36 his-way cells. D2: 405 of 496 snaps. D3: 11 of 12. D4: 20 of 36 within 2 s of the stick, all 36 by the ride's end |

**Predictions** (the registration's P1–P20 and the amendments' PA1–PA5, PB1–PB4), scored in
[out/predictions.md](out/predictions.md). Of the registration's 20, 14 hold (P1, P2, P4, P5, P6, P8, P9, P13–P18, P20), P19 holds but for a printed
column, P11 holds in its second half only, and 4 fail: P3 (the board turned less than the band I gave), P7, P10 (the
wrong-way swing is the lean-in's, not the twist's) and P12 (a quicker ask does raise the lean). Of the amendments' 9,
PA1, PA2, PB2 and PB3 hold, PA3, PA4, PA5 and PB1 fail (the twist moved the board a little more, and dropped the rider
sooner, than I gave), and PB4 could not be scored (no rider was still on).

**Controls** ([out/controls.md](out/controls.md)):

1. **The tap is read only:** 72 of 72 cells byte-equal with the tap off (39,809 rows).
2. **A0 equals 3.9q's A0 on the shared drive:** 104 of 104 (kind, wave) groups of the plain S-line's `f` and `s` rows equal 3.9q's byte for byte, seeds 1–5, both arms (19,996 rows).
3. **The snap rides equal the plain rides until the press:** D3: 52 of 52 snap rides equal their plain twin until the press (both arms, 22,887 rows). D2: 80 of 80 snap bots.
4. **The what-ifs are shut outside their windows:** 46 of 46, 27 of 27 and 9 of 9 cells equal their plain cell until
   the window opens.
5. **The couple is the couple, as amendment A corrects it.** The registered wording was ill-posed (the ledger's
   remainder also holds the rider's own reaction). The check that holds: the couple's first step changes the yaw rate by
   M / 60 over an inertia of 2.0–2.4 kg m² in all 25 plain couple cells.
6. **A1 where no reversal is ridden:** A1's D1 and D1b rows equal A0's byte for byte on every `f`, `w`, `sn`, `ev` and
   `summary` row; the `o` rows differ only by A1's own probe column, all zeros. On D2 (seed 1, both waters) A1's rows equal A0's on 111 of 112 snap bots and on 10 of
   16 plain S-line bots; on D3, on 72 of 78 (kind, wave) groups of the snap script's rows. The one bot and the two D3
   rides that differ never press Snap. A1's option acts on a plain turn back, never under Snap, so every A0 snap row
   here is A1's too.

## 7. Phase 2: stopped, with the options

The brief stops the round after phase 1 if the fix needs a design choice or if every physical lever trades the rider's
balance for the pivot. Both hold on these rows. Nothing was built.

| Option | What it is | What the rows say it buys | Cost and risk |
| --- | --- | --- | --- |
| **1. Leave Snap as it is** | No change | Nothing. Snap stays a carve with the weight on the tail: 13–14° in a second at 9.4 m/s | None |
| **2. A quicker lean under Snap** | A rider-side switch, off by default: while Snap is held the lean asked comes in about twice as fast. Every ride without Snap stays byte-equal | +9–11° of lean at half a second; the board +3° at half a second and +4° to +13° at a second on flat water. A quicker carve, far from the clip (G1 fails by a wide margin) | One short round. The general form of it (3.6b) regressed 51 rides; held to Snap it cannot touch the other rides, but most Snap rides already fall |
| **3. A designed pivot** | A new move, as the front pump was: the board swung round under a body that leans in first. It needs three things the model lacks: a lean of about 45° inside 0.2–0.3 s (today 10° in 0.5 s), a yaw couple of 100–150 N m for 0.3 s from the stance that the body can react (the twist gives 11–17° and takes it back), and a balance that rides a board turning under it | The only route to the clip's pace. The rows give the size of each gap, not a design that closes it | A design round with the advisor first, then several build phases on the balance's core. The earlier relatives failed (the face-hold study's turn back, 3.9l's hip lead, 3.8r's unweighting) |
| **4. A push on the board** | A yaw assist while Snap is held | The pace, in the couple cells; and the rider off the board in every one of them | The brief forbids it (no hidden force, no scripted yaw). Listed only because the couples were measured |

My reading: option 2 is not worth a round on its own, and option 3 is the real question. It should start from the lean
(how a body gets across the board in 0.3 s), because every pivot tried here failed for want of it.

## 8. For Vicente

- Today's Snap turns the board about 1° in the first half second and 13–14° in a second at 9.4 m/s. The clip turns 90°
  in half a second. On the face it is slower still to start.
- It is a leaned carve with the weight on the tail. The board follows its path, the fins never let go, and it turns only
  as fast as the body leans in: about 10° of lean in half a second.
- No lean gets there. Even at the full 50° a carve turns 60–95° a second at these speeds. The clip's snap is a pivot: the
  board swings round under the rider.
- In tests a hand that swings the board reaches the clip's pace, and the rider is off within half a second every time.
  His own twist gives 11–17° and the board swings back.
- So I built no switch. The choices are yours: leave Snap, a small quicker lean under Snap, or a designed pivot move.

## 9. How the Surfer Moves: the edits this round asks for

The page (version 95) names Snap only in passing. These are for the coordinator to apply; anchors are the page's ids.

1. **`h-chain`, step 5e (the lean asked, `prepareBank()`):** add that under Snap the cap's radius is `SNAP_RADIUS`
   2.2 m in place of `TURN_RADIUS`, and that the same 1.4 rad/s pace applies: 40° asked at half a second on a full stick.
2. **`h-chain`, step 5d (the twist asked, `twistStep()`):** under Snap the twist asked is `snapAim()`, 45° on flat water;
   measured, the shoulders are at 18° half a second after the press and their reaction on the board is 1–8 N m against
   the turn while they wind. The old rotor (`SNAP_TWIST_FREQUENCY`, the stamp) does not act on the new surfer.
3. **`h-chain`, step 5a (the weight along the board, `balanceStep()`):** Snap moves the pressure centre from 0.08 m to
   0.33–0.39 m behind the stance's middle; it makes no yaw (measured).
4. **`h-wrong`, a new measured item (3.9r):** today's Snap is a banked carve: 0.7° at +0.5 s and 13–14° at +1.0 s at
   9.4 m/s on flat water, the heading's rate equal to g tan(lean) / V, no fin past its stall, no yaw moment over 10 N m;
   a carve at the lean's 50° cap turns 59–96°/s at 11.4–7.0 m/s, so no lean makes a quarter turn in half a second.
5. **`h-advice`, a new option block (the snap):** section 7's four options, as his calls.

## 10. Files

- `snap-tap.ts`: the shared read-only tap. `snap-probe.ts`: D1, the what-ifs and D3 (3.9q's S-line probe with the flat
  mode and the Snap script). `snap-face.ts`: D2 (3.9q's held-start probe with the snap bots). `jobs.txt`: every run's
  command (`<scratch>` is the session's scratch folder).
- `tools/run.py` (the runner, inside the process cap), `tools/snapread.py` (the per-snap reader and the yaw ledger),
  `tools/snapsum.py` (the pace tables), `tools/chain.py`, `tools/controls.py`, `tools/controls2.py`, `tools/d4read.py`,
  `tools/digest.py` (the predictions and the picture's curves), `tools/picture.py`, `tools/phase1.sh` (all of it in order),
  `tools/readme-fill.py` (this page's face and catch tables).
- **No stability report was run:** nothing in `src` changed, so there is nothing for it to compare.
- `out/`: the pace tables, the per-snap tables and items (`*-snaps.md`, `*-snaps.jsonl`), the ledgers, the chain table,
  the controls, the predictions and the picture.

## Coordinator's correction (Claude, Opus 5.5, 2026-12-11, about 19:15 UTC)

The orchestration noticed that the picture's two face curves read 1.5° and 0.1° at +0.5 s, against §3's 4.3° and 7.1°.
- **The cause.** `digest.py`'s `series()` looked a curve up by ride and snap number only. Ride 43 (`top`) and ride 54 (`cut`) exist in both waters' files, and the first match in `d2-curves.json` was the kinematic one (`d2/k-A0-s1`, at 9.0 and 9.06 m/s). So the picture showed kinematic rides under today's-water labels and speeds.
- **The fix.** The lookup now also matches the file, and the face labels say "one ride". `picture.json` and `snap-today.png` are regenerated. `predictions.md` regenerates byte-equal.
- **Today's water, the same two rides:**
  - `top` ride 43 turns 5.2° by +0.5 s and 4.0° by +1.0 s, and falls 1.55 s after the press;
  - `cut` ride 54 turns 8.5° and 20.3°, and falls 1.08 s after the press.

  They sit near their own items (4.8°, 8.8°) and the medians of §3. Those medians, over 114 and 117 snaps, were right and are unchanged.
- **The × marks are falls** (the separation, cause `balance`), and they are typical of these drives:
  - On today's water, 110 of 114 `top` snaps and 78 of 117 `cut` snaps fall within 2 s of the release.
  - 107 of the `top` snaps are at the crest inside the first second.
  - The plain S-line turn back without Snap falls about as often as its Snap twin: 21 of 25 against 21 of 24.
  - On flat water, his way, 25 of 36 Snap cells fall, against 15 of 24 for the plain carve.

## Coordinator's second correction (Claude, Opus 5.5, 2026-12-11, about 20:30 UTC)

The water-physics advisor (round 3.9s, phase 0, `claude/snap-pivot` b399e44e) found these two errors in §4, term 6 and §9, item 3. I checked both on the raw rows (`<scratch>/39r/runs/flat/A0/d1.jsonl` and `x.jsonl`).

1. **The reference point.** `cop`, `copPre`, `copMin` and `Ch` are measured from the board's mid-length, about 0.89 m from the tail, not from the stance's middle (0.615 m). Through a 1.0 s hold of today's Snap (his way, full stick), measured from the tail:
   - **the feet's centre of pressure** (`pc.Nz`): 0.77–0.91 m before the press, 0.62–0.63 m at +0.3–0.6 s, 0.54–0.60 m at +0.6–1.0 s, and 0.46–0.51 m after the release;
   - **the centre of mass:** 0.72 m before the press, and 0.52–0.60 m at +0.6–1.0 s;
   - **Snap's pressure target:** 0.39 m (`SNAP_PRESSURE`: 0.22 m behind the stance's middle);
   - **the fins' centroid:** 0.217 m.

   So "0.33–0.39 m behind the stance's middle" should read "0.33–0.39 m behind the board's mid-length". That is 0.06–0.12 m behind the stance's middle, and about 0.35 m ahead of the fins. At that station the fins hold the board on its path.
2. **`tail10` barely moved the weight.** Its target asked 0.10 m further back. From the press, the feet's centre of pressure moved 0.002–0.003 m by +0.1–0.3 s and 0.011–0.019 m by +0.3–0.6 s. "0.10 m further changes the heading by 0.3° at most" therefore tests only that small move. Whether the weight further back makes a yaw is untested.

Neither error changes the round's verdict: today's Snap is a banked carve, and nothing in it makes a yaw. The corrected text goes into How the Surfer Moves version 98, step 5a.
