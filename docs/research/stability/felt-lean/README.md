# The felt lean and the late pace: checkpoint 1

*The builder (Claude Opus 5.5, high effort), 2026-12-15, written at 22:25 UTC. Work order: [BRIEF.md](BRIEF.md). The lines, the
readings and the controls were fixed before any ride: [REGISTRATION.md](REGISTRATION.md) (6b92b798, 20:44 UTC). Seeds 1 to 5, 240
standing rides in the control, every arm in the same sea.*

**[M]** measured in a ride, **[C]** computed, no ride, **[I]** inferred.

| Arm | Switch | What it does |
| --- | --- | --- |
| **F1** | `?feltLean=deep` (new) | adds what surprised the balance 0.1 s ago to its forecast of now, only far over on the rail |
| **F2** | `?feltLean=turn` (new) | the same, through the whole turn |
| **P** | `?entryPace=late-compress` (new) | Compress: from 0.25 s after the stick, the lean asked comes in 3 times as fast |
| **E** | `?fastRail=early` (exists) | the yardstick for steadiness |
| **P0** | `?entryPace=pace-compress` (exists) | the yardstick for the pace |

## 0. The answers

**No arm passes.** None is steadier by the lines, and the quicker ones fall more. Nothing in Vicente's build or address changed.

1. **Does the rider hold better when the balance believes what the body feels? No** [M].
   - F1: run-aways 18 to 16, balance falls 46 to 43. Chance does as much (§3.6).
   - F2: balance falls 46 to 64, falls before 2 s 54 to 67, rides that last 16 to 4.
2. **Does the rider turn further? Yes, and the board is slower after it** [M, the 2 s turn, 1 s after the stick comes back].
   - F1: 5.0° further, 0.20 m/s slower. On the 2 s turn and the climbs 46 deep leans come back instead of 28, and at 8 m/s or more 20 fall
     instead of 19.
   - F2: 27° further, 1.1 m/s slower, on the 18 rides that still stand in both.
3. **The late pace starts the turn sooner, as planned** [M]: 5° of heading comes 0.10 s sooner, and the board is 3.4° further round at 1.5 s.
   The wrong-way swing is 0.46° deeper. Run-aways go from 18 to 25 and balance falls from 46 to 50. That rise may be chance.
4. **Only E cuts the balance falls by more than chance** [M]: 46 to 32, and the run-aways 18 to 8. It keeps 0.21 m/s more after the 2 s
   turn. It costs 4.9° of that turn, and 20° in the deep leans that hold.

**Why F1 does not save the hard turns**

- **The misreading is mended in the ride** [M]. In the leans that fall, the body leaned in 15.6°/s faster than the balance read. With F1 it is
  4.0°/s.
- **The push comes, and the balance takes it back** [M, the control's 18 run-aways and the same rides in F1]. The correction adds 13, 33, 55 and
  72 mrad of ankle at 0.1, 0.2, 0.3 and 0.4 s after the deck passes 30°. That is what the review worked out. But the command rises by 2, 9
  and 8 mrad, and then is 11 under today's. The stick still asks for 50°, so as soon as the body leans less, the balance pushes less.
- **So the lean only slows** [M]: by 25°/s at 0.4 s. 17 of the 18 still fall for balance, 0.24 s later.
- **Round B's let-go did more on the same seven leans** [M]. It moved the ankle by 22 to 46 mrad and slowed the lean by 49°/s. 6 of 7 came back,
  and the rides fell 1.70 s later. F1 moved it by 15 to 23 mrad and slowed the lean by 15°/s. 2 of 7 came back, and the rides fell 0.23 s later.
- **Over all the deep leans F1 breaks even** [M]: it brings back 5 of the 21 that fall today, and loses 6 of the 28 that come back.
- **What is missing is not the reading but the aim** [I]. The let-go lowers the lean asked too, so nothing pushes back.

**Why F2 falls more**

- **Early in the turn the misreading is a brake** [M for the numbers, I for the word]. F2 takes it away: the miss over the first 1.5 s goes from
  −10.3 to −2.4°/s, and the body is 4.4° deeper in at 1.0 s.
- **There a correction 0.1 s late is often wrong** [C, on the control's rows]. In the stick's first 0.6 s the miss changes too fast. Added 0.1 s late
  it makes the miss 1.34 times as large. In the deep leans that fall it leaves only 0.40 of it.
- **So the body rocks** [M]: 91 of 209 rides swing in and out four times or more in the first 1.2 s, against 48. On the climbs 13 more waves end
  before 2 s, the ankle going from one limit to the other.
- **My paper check missed this.** It said the slow sway (3 Hz) keeps 0.93 to 1.03 of its damping. The rocking has that same period.

**For the coordinator**

1. **F1, F2 and P stop here, unless you say otherwise.** No stability report, no new seeds and no combination was run.
2. **F1 is the one arm that turned further without more falls.** That was not one of the two goals. As a goal it needs its own line, new seeds, the other
   stances and the report. Its price is the 0.20 m/s.
3. **The open lever is the lean asked while the body runs away.** It touches Vicente's rule that the movement follows the stick, so I
   stop there.
4. **E's price is now known on all eight drives.** Choosing it is Vicente's.
5. **Size the chance before the next round:** one arm that changes next to nothing (`feltWeight=0.02`). Lines that allow one ride a drive are finer
   than the rides' own noise. Not run.

## 1. Every arm against every line

Full cells, with every drive that fails: [out/table.md](out/table.md). All [M].

| Line (passes when) | Control | F1 | F2 | P | E | P0 |
| --- | --- | --- | --- | --- | --- | --- |
| **1, run-aways** (at most half) | 18 | **16, fails** | **20, fails** | **25, fails** | 8, passes | **22, fails** |
| **2, falls** (each drive: no class up by more than 1, at most 1 fewer lasting) | | **fails:** `climb` balance 12 to 14 | **fails** on all eight drives | **fails** on T2 `left` and `climb` | passes | **fails** on four drives |
| balance falls, all eight (no higher) | 46 | 43 | **64** | **50** | 32 | **58** |
| falls before 2 s | 54 | 54 | 67 | 63 | 51 | 58 |
| stalls (postponed, left out of the line) | 124 | 126 (7) | 104 (4) | 111 (4) | 140 (17) | 111 (4) |
| rides that last 8 s | 16 | 17 | 4 | 16 | 17 | 13 |
| **3, the turn** | | passes | passes | passes | **fails** | passes |
| heading at +1.0 s, T1 and T2 (at most 1° lower) | | 0.0, 0.0° | +0.3, +0.3° | +2.7, +2.7° | 0.0, 0.0° | +4.2, +4.2° |
| heading at +1.5 s, T1 and T2 (the same) | | +0.3, +0.1° | +4.2, +5.3° | +3.2, +2.7° | −0.2, −0.4° | +4.6, +4.4° |
| heading 1 s after the release, T1 and T2 (the same) | | +0.3, +5.0° | +5.6, +27.3° | +2.4, +5.4° | −0.7, **−4.9°** | +4.1, +7.2° |
| speed at +1.5 s, T1 and T2 (at most 0.10 m/s lower) | | 0.00, +0.01 | −0.01, +0.02 | 0.00, −0.02 | 0.00, 0.00 | −0.06, −0.04 |
| peak turn rate, T1 and T2 (at most 3°/s lower) | | −0.2, +3.4 | +7.8, +21.2 | +10.2, +3.5 | −0.2, −1.3 | +4.8, −0.4 |
| the climbs' first turn up (at most 0.05 s later) | | −0.02 s | −0.15 s | −0.05 s | **+0.08 s** | −0.05 s |
| **4, the good leans** (at most 1 of 28 falls; at most 1° less heading) | 28 | **6 fall**; +3.1° | **23 fall**; +31.7° | **14 fall**; +8.2° | 0 fall; **−20.3°** | **11 fall**; +8.0° |
| **5, the wrong-way swing** (at most 0.5° deeper) | 1.93° | 0.00° | 0.00° | +0.46° | 0.00° | **+1.74°** |
| **6, the stick thrown across** (at most 0.03 s later) | 0.40 s | 0.00 s | **+0.05 s** | 0.00 s | 0.00 s | +0.02 s |
| **7, the stability report** | | not yet | not yet | not yet | not yet | not yet |
| **Quicker:** 5° sooner by 0.07 s on two thirds of the pairs | 0.80 s | 0.00 s, 0 of 23 | −0.01 s, 0 of 22 | 0.10 s, 18 of 23 | 0.00 s, 0 of 23 | 0.16 s, 22 of 23 |
| or 3° further at +1.5 s, the pairs | | +0.3° | +4.3° | +3.4° | −0.2° | +4.5° |
| the quicker line by itself | | **fails** | passes | passes | **fails** | passes |
| **Steadier (1 to 6)** | | **fails** | **fails** | **fails** | **fails** | **fails** |
| **Quicker (2 to 6 and the last)** | | **fails** | **fails** | **fails** | **fails** | **fails** |

## 2. The controls

All hold, on every seed ([out/controls.txt](out/controls.txt), [out/second.txt](out/second.txt)) [M].

- **R0:** the control equals 3.9z phase 2's saved rows as text, on all eight drives of all five seeds. So the 18 run-aways and the 28 good leans are
  the same rides as the saved ones. Vicente's new address (`bothHeld`, `mapEdge`, no `deepen`) changes nothing on these drives.
- **R1:** with their weight at nothing, F1, F2 and P equal the control as text (seed 1, all eight drives).
- **R2:** each arm equals the control up to the first step on which it can act, and to the end where it never acts. P's quicker pace starts 0.25 s after the stick,
  P0's on its first step. E first differs above 10.51 m/s.
  - One thing to read right: on one wave (seed 3, wave 12) the rider falls 0.45 s after the stand. F2's eight rides differ from the control there on the
    step of the fall only. The body's lean passes 8° on it. So F2 also acts on the lean of a bad stand, before any stick.
- **The correction is what I say it is:** gain × (forecast + weight × miss − aim) gives the command to 0.00007 rad on every step.
- **R3:** the second reader agrees on all 670 values. Before any arm's row was opened, it found a step that the first reader left out of the
  stall's window. I corrected the first reader then (f762567a).

**What I looked at, and when:** the lines after seed 1 and after seeds 1 to 3. I changed no line, no reading of a line and no arm after that. The
controls' reader changed once (after seed 3): it now lists apart the rides that differ on the fall's own step only.

## 3. Inside the rides

§3.1 and §3.5's first table were registered. The rest is not: I thought of it after I had seen the rides, and it decides nothing.

### 3.1 The misreading, the ride's own ([out/beside.txt](out/beside.txt)) [M]

| The body's lean rate less what the command read, °/s | The falls | The come-backs | The turn's first 1.5 s |
| --- | --- | --- | --- |
| today | +15.6 | +4.5 | −10.3 |
| F1 | +4.0 | +1.5 | −9.9 |
| F2 | +4.2 | +0.8 | −2.4 |

**Does the command ring?** F1's hardly does: nine steps in ten from tick to tick are under 22 mrad, against 19, and it sits at a limit 4 % of the time against 2 %. F2's is
twice as rough: 49 against 23 mrad, 6 % against 2 %.

### 3.2 Where F1's push goes ([out/takeback.txt](out/takeback.txt)) [M]

The control's 18 run-aways and the same rides in F1, at the same moment; means, so that they add up; mrad, + stands the body up.

| After the deck passes 30° | The correction's push | The lean's term | Its rate's term | The deck's roll term | The rest | **The command** | The lean | Its rate |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.1 s | +13 | −6 | −9 | +3 | +2 | **+2** | +0.3° | −8°/s |
| 0.2 s | +33 | −16 | −19 | +9 | +2 | **+9** | −0.7° | −12°/s |
| 0.3 s | +55 | −45 | −38 | +25 | +10 | **+8** | −2.2° | −19°/s |
| 0.4 s | +72 | −90 | −59 | +46 | +19 | **−11** | −4.4° | −25°/s |

**The ankle has room.** In today's falls the command stays within 47 mrad from 0 to 0.4 s, of 250. It is small because two large terms cancel: at 0.4 s the lean asks
for 239 mrad toward standing up, and the deck's roll for 186 the other way ([out/terms.txt](out/terms.txt), medians).

### 3.3 The same seven leans, let go and with F1 ([out/dose.txt](out/dose.txt)) [M]

Round B's probe P1 let the stick go just after the crossing (the climbs, seeds 3 to 5). Less the plain ride, medians:

| After the crossing | Let go: ankle, lean's rate | F1: ankle, lean's rate |
| --- | --- | --- |
| 0.1 s | +22 mrad, 0°/s | +15 mrad, −1°/s |
| 0.2 s | +37 mrad, −9°/s | +23 mrad, −5°/s |
| 0.3 s | +46 mrad, −28°/s | +16 mrad, −7°/s |
| 0.4 s | +30 mrad, −49°/s | +23 mrad, −15°/s |
| the lean comes back | 6 of 7 | 2 of 7 |
| the ride falls later by | 1.70 s | 0.23 s, every one for balance |

### 3.4 When the surprise of 0.1 s ago is still true ([out/stale.txt](out/stale.txt)) [C, on the control's rows]

| Window | The miss, °/s | What the whole correction leaves of it | Windows it makes worse |
| --- | --- | --- | --- |
| the stick's first 0.6 s | 14 | 1.34 | 169 of 210 |
| 0.6 to 1.2 s after the stick | 24 | 0.66 | 46 of 190 |
| deep leans that fall, the first 0.5 s | 22 | 0.40 | 1 of 19 |
| deep leans that come back, the same | 7 | 0.72 | 4 of 28 |

### 3.5 The deep leans by speed at the crossing ([out/lines.txt](out/lines.txt)) [M]

Come back, fall first; the 2 s turn and the climbs.

| Speed, m/s | Control | F1 | F2 |
| --- | --- | --- | --- |
| under 8.25 | 0, 2 | 0, 6 | 0, 2 |
| 8.25 to 8.75 (F1 × 0.32 on paper) | none | none | none |
| 8.75 to 9.25 | 3, 1 | 9, 1 | 0, 0 |
| 9.25 to 9.75 (F1 × 0.33 at 35° of rail) | 1, 1 | 8, 1 | 8, 1 |
| 9.75 to 11.25 | 24, 17 | 29, 18 | 19, 19 |
| 11.25 and more (F1 × 0.41, × 0.20, unstable) | none | none | none |

- **The falls the paper check led me to expect did not come.** No deep lean crossed 30° in F1's two bad cells at that rail. In the one at 35° one lean fell, as today.
- **F1's four more slow falls** are late stalls, at 4 to 6 m/s.
- **F1's extra deep leans are real but modest** ([out/deeper.txt](out/deeper.txt)): on 19 rides that come back, the body leans 48° deep where today it stops at 43°, and the board
  turns 53° there against 44°.
- **The control's own deep leans, one by one:**

| | F1 | F2 | P | E | P0 |
| --- | --- | --- | --- | --- | --- |
| the 21 that fell: come back, fall, no deep lean there | 5, 14, 2 | 1, 6, 14 | 2, 12, 7 | 7, 6, 8 | 2, 11, 8 |
| the 28 that came back: come back, fall, no deep lean there | 22, 6, 0 | 5, 12, 11 | 13, 12, 3 | 16, 0, 12 | 15, 10, 3 |

### 3.6 What is more than chance ([out/chance.txt](out/chance.txt), [out/after.txt](out/after.txt)) [C]

The drives of one wave share their sea, so each wave has one vote: how many waves go up and down, and how often an even coin splits that unevenly.

| | F1 | F2 | P | E | P0 |
| --- | --- | --- | --- | --- | --- |
| run-aways | 3, 4 (1.00) | 9, 7 (0.80) | 9, 3 (0.15) | 1, 6 (0.13) | 8, 4 (0.39) |
| balance falls | 5, 7 (0.77) | **14, 2 (0.004)** | 8, 4 (0.39) | **1, 8 (0.04)** | **10, 2 (0.04)** |
| falls before 2 s | 0, 0 | **12, 1 (0.003)** | 3, 0 (0.25) | 0, 1 | 1, 0 |
| heading 1 s after the 2 s turn | **14, 4 (0.03)** | **11, 1 (0.006)** | **13, 4 (0.05)** | **1, 16 (0.000)** | **13, 2 (0.007)** |
| speed there | **4, 14 (0.03)** | **0, 12 (0.000)** | 4, 12 (0.08) | **15, 1 (0.001)** | 6, 9 (0.61) |

Also: line 4 is hard for any arm that changes the ride. Drawn again at today's own odds, 12 of the 28 good leans would fall [C].

### 3.7 Against what I expected

| | Expected | Came |
| --- | --- | --- |
| F1 | at most half the run-aways, line 3 within 1°, at most one good lean lost | **wrong:** 16 of 18, 5° further on the 2 s turn, 6 lost |
| F2 | 1 to 3° further at +1.5 s on T2, not enough for "quicker" | **wrong:** 5.3° further, enough, and far more falls |
| P | about 0.09 s sooner, the swing at most 0.5° deeper, no help on line 1, a risk on line 2 | right |
| E | passes line 1, fails line 3 on T2 | right |
| P0 | fails line 5 | right |

## 4. What is built (3de9bf6d), all of it off by default

- **The felt lean:** `PredictiveController.feltForecast()` in `src/physics/predictiveBalance.ts`, called in `tick()` right after the forecast. It keeps the last 6
  forecasts as they were before any correction. When a sense arrives, it takes the sense less the forecast made for that moment, for the lean, its rate, the deck's roll and its rate.
  It adds that miss, times the weight, to the copy of the forecast the command reads. `FELT_LEAN` holds the weights: `deep` by the forecast deck roll, 0 at 20° to 1
  at 30°; `turn` by the forecast lean, 0 at 8° to 0.75 at 16°.
- **The late pace:** `entryPaceStick()` and `prepareBank()` in `src/physics/AttachedRider.ts`. Compress must be held, and the crouch not full, when the stick leaves the middle. At `ENTRY_LATE_AFTER`
  (0.25 s) the lean asked comes in `ENTRY_LATE_PACE` (3) times as fast, until it reaches the stick's ask. The stick back, a reversal, Snap or Compress let go end it.
- **The wiring:** `PhysicalMode.feltLeanSwitch()` and `entryPaceSwitch()`, `RideSession`, `SurfZoneRunner`, `SurfZoneSimulation`. Online rooms pin both off.
- **Two knobs for probes,** read by no address: `feltWeight` and `entryNoPace`.
- **Tests:** the three files of the switches pass (166), and `npx tsc --noEmit` is clean.

## 5. What I did not check

- **The stability report, seeds 6 to 10 and any two arms together:** your answer comes first.
- **The other stances.** Only Compress was ridden. F1 and F2 act in all three.
- **Other waves.** Only Big on the Canyon.
- **Vicente's pump** (L2 held, R2 pulsed). By the code, the late pace does nothing there. It starts only if R2 is down and L2 is not fully pulled when the stick leaves the
  middle (a rule it shares with the other `entryPace` arms), and letting R2 go ends it for that turn.
- **The size of chance.** No arm that changes nothing was ridden. §3.6 is a stand-in.
- **Why E works.** E's rides did not write the balance's row.
- **Why the balance misreads.** The small-angle cause is the coordinator's.
- **The feel.** Nobody has ridden any of this.
- **Tests:** the rest of `src/wave` and `src/scene` were not run. Two tests in `src/wave/SurfZoneRunner.test.ts` ("waits for planing speed through the peeling small (big) face before
  prompting") fail here, and fail the same way on e3f104c0 without my change.

## 6. What "How the Surfer Moves" needs

The page lives on `claude/ride-everything` (v135). Its step 6c, step 6a, step 5e, the "Next" list and card M concern this round.

| Where | Now | Should say |
| --- | --- | --- |
| **Step 6c,** "What it could do: add what surprised it 0.1 s ago …" | "It has not been ridden yet (card M)." and "the balance would press about as hard as in the test rides that were saved" | Ridden (`claude/felt-lean`). The misreading shrinks from 16 to 4°/s, and the hard turns still run away: 16 against 18. The correction pushes, but the stick still asks for 50°, so as the body leans less the balance takes the push back. On the same seven leans the ankle moved 15 to 23 mrad, against 22 to 46 with the stick let go, which brought six of them back. |
| **Step 6c,** "Early in an ordinary turn it errs the other way …" | it holds the body back | Add: that also keeps the rider up. Without it (`?feltLean=turn`) the board turns 27° further a second after the 2 s turn, and 64 rides fall for balance instead of 46. |
| **Step 6a,** `?fastRail=early` | "It has not been ridden on the climbs yet (2026-12-15; card M)." | On the climbs, balance falls go from 24 to 17 of 60 and run-aways from 11 to 7. The first turn up comes 0.08 s later. The deep leans that hold turn 20° less. |
| **Step 5e,** the last point of "Why the turn starts late" | "The same pace, three times as fast from 0.25 s and in Compress only, is being built …" | Built and ridden (`?entryPace=late-compress`): 5° comes 0.10 s sooner on 18 of 23 pairs, the board is 3.4° further round at 1.5 s, and the wrong-way swing is 0.5° deeper. Not passing: 25 run-aways against 18, 50 balance falls against 46. The rise may be chance. |
| **Step 5e,** "Doubled from the first step …" | "0.17 s sooner and about 9° further round at 1.5 s" | Here: 0.16 s sooner and 4.5° further at 1.5 s on 20 pairs, 1.7° deeper the wrong way. I could not place the 9°. |
| **"Next",** "Running since the evening of 2026-12-15 …" | two fixes side by side | Back: neither passes. |
| **Card M** | "Being built and tested", "Not known yet: whether it works" | Ridden on five seeds, not passing. The results are §0's. The paper check did not see F2's rocking. |

If a switch is merged, the page's code references need new lines too: `feltForecast()` is at `predictiveBalance.ts:2486` here, `entryPaceStick()` at `AttachedRider.ts:5562`.

**For the stability report:** `scripts/stability-ride.ts` on `claude/stability-today` needs `feltLean` in its `RIDER_KEYS` before any report with it. This branch's copy has it.

## 7. How to run it again

- **Build:** `tools/build.sh`. **Jobs:** `jobs-p1.txt` (seed 1 and the weight at nothing), `jobs-p2.txt` (seeds 2 to 5), through `../carve-falls/tools/queue.py`.
- **Read,** from this folder, with `FL1` the folder of the rows: `controls.py`, `lines.py 1-5 --json out/lines.json`, `second.py 1-5 --against out/lines.json`, `table.py out/lines.json`,
  then `beside.py`, `takeback.py`, `stale.py`, `ring.py`, `deeper.py`, `chance.py`, `after.py`, `later.py`, `terms.py`, `rates.py`, `runs.py`, each with `1-5`. `dose.py` also reads round B's rows (`DT1`).
- The rows stay on the machine that rode them and are not in the repository.
