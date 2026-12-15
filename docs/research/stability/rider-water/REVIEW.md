# 3.9z phase 1: the coordinator's review

*Claude (Opus 5.5), the surfer track's coordinator. Written 2026-12-15, about 12:00 UTC, on `claude/rider-water`
bcfa6650. The builder's README and registration are unchanged above this file.*

**Verdict:**
- The registration came first, nothing under `src` changed, and the controls hold.
- Every fall count reproduces with my own reader, and so do the Q1 and Q2 numbers.
- Two of the Q3 conclusions need correcting (§2). The legs in the water are mostly the last half second of a fall. When
  they are wet, the cause is not the leg sphere reaching below the deck.

My reader is in [review/](review/): `rc.py` to `rc4.py`. It shares nothing with the builder's `tools/`. Each script
takes `<scratch>` as its argument.

## 1. What I checked, and what holds

- **Order and scope:**
  - The registration is ee19a6be, pushed at 11:35:34 UTC. The tables are 1014307a, pushed at 11:39:50 UTC.
  - Its §0 lists what the builder had seen before writing it: three 3.9w reader records, six summaries, one `b` row
    and the published headlines. None of these is a count the registration defines.
  - `git diff cab804a8 bcfa6650 -- src scripts` is empty. The one bench change is the read-only `WETROW` key in
    `carve-falls/carve-probe.ts`.
  - The privacy grep of the branch's diff is 0.
- **R0, re-run with my own parse.**
  - 3.9w's seed-1 `hisway:climb` rows equal the rows of today's game with the key unset: 9,826 rows, the same hash.
  - With the key set they equal those rows too, once the 892 `wr` rows are removed.
  - So on that seed, 3.9w's rows are today's game.
- **The key against the game's code.**
  - `wetRow` repeats `applyWater` (AttachedRider.ts:6662–6668 at c885add4): the floor, the hollow's branch and the
    lip's branch.
  - It also repeats the standing body's missing deck floor. `onDeck` is `!this.upright` (:6514), so `deckY` is −∞
    for a standing rider.
- **The fall classes:** every cell of the README's §2.1 class table reproduces.
- **The margin that goes:**
  - On the last step, the margin is least on 9 and 10 climb falls, the knees on 2 and 1, and the posture on 1 and 1.
    Every full-lock fall ends on the margin.
  - The capture point's formula in the registration is the code's (`humanBalance.ts:472`, `capture`). The split is
    exact: the largest residual is 0.0000 m.
  - The medians reproduce. On T2 `left` the speed term is +0.285 m against the README's +0.277; I used standing
    steps, and the README used standing and attached.
  - The speed term is the largest of the three on 6 of 12, 9 of 12, 10 of 11 and 6 of 7 falls. "Mostly" is right;
    "every" is not.
- **The water's share of the drain,** on all 46 class (iii) falls:
  - at most 0.040 on any fall (the README says 0.032);
  - under 0.006 on 43 of them.

  My share is per source, not per group.
- **Q2 at full lock** (T1 and T2, 26 locks a drive, `?fastRail=on`), over the 1.5 s after the lock:

  | Measure | My count | The README |
  | --- | --- | --- |
  | Heading turned in 1.5 s, median | 17.8–22.3° | 14–22° (with the climbs' first turns, which I did not recount) |
  | Peak rate, median | 42–56°/s | 38–57°/s |
  | Lean asked reaches 47.5° | 0.58 s | 0.58 s |
  | Body's lean at +1 s | 24.5–25.9° | 22–26° |
  | Rail at +1 s | 19.5–19.6° | 16–19° |
  | Speed through the water | 8.67 → 9.69–10.00 m/s | 8.6 → 9.6–9.9 m/s |
  | HUD speed | 10.19 → 9.74–10.13 m/s | 10.2 → 9.7–10.1 m/s |
  | Yaw moment: the rider | +17.3 to +19.3 N·m | +17 to +22 N·m |
  | Yaw moment: the hull's pressure | −13.1 to −17.8 N·m | −13 to −20 N·m |
  | Yaw moment: the fins | −0.9 to −6.1 N·m | −0.4 to −6 N·m |
  | Yaw moment: net | −0.12 to +0.11 N·m | about +0.1 N·m |

  The README's "median rate 11–15°/s" is the heading turned over 1.5 s.
- **Q3's wet shares** (my phase rule, close to the builder's):
  - the legs are wet on 0.32 and 0.33 of the turn down's steps (README 0.33 and 0.38);
  - on 0.005–0.011 of the up turn's steps.

  **Along the velocity in the turn down:**
  - the legs carry 0.72 and 0.65 of the rider's water (README 0.76 and 0.68);
  - the rider's water is 1.14 and 0.91 times the hull's pressure term (README 0.88 and 1.01).

  **Compress against without, in the run-out** (paired by seed, wave and tS, both standing, 23,625 steps):
  - the legs are wet on 0.140 against 0.053 of the steps;
  - the median |`Fleg`| when wet is 84 N against 45 N.
- **The cause split** reproduces the README's §4.4 table:

  | Cause | Steps |
  | --- | --- |
  | (a), the board sunk at its middle, hollow open | 105 |
  | (a), the same, hollow shut | 4 |
  | (b), below a dry deck's plane | 2 |
  | (c), outside the planform | 12 |
  | (c), face water over a dry deck | 2 |
  | **All wet leg-steps** | **125** |

  The hand-back's "113" for (a) and "8" outside the planform are slips; the table is right.

## 2. Corrections

### 2.1 The legs in the water are mostly the last half second of a fall

This check was not registered; it is mine. It splits each wet leg-step by how long before the ride's fall it comes.
- **The climbs** (3.9w `on`, seeds 1–5, both drives; my phase rule):

  | Phase | Wet leg-steps | Under 0.5 s before the fall | 0.5–1.5 s before | 1.5 s or more before |
  | --- | --- | --- | --- | --- |
  | First turn | 187 | 146 | 41 | 0 (of 2,080 steps) |
  | Up turn | 40 | 32 | 8 | 0 |
  | Turn down | 437 | 311 | 119 | 7 |

- **The turn down's drag,** along the velocity, by time before the fall:

  | Time before the fall | Rider's water | Hull's pressure | Legs wet on |
  | --- | --- | --- | --- |
  | Under 0.5 s | −272 N | −125 N | 51 % of steps |
  | 0.5–1.5 s | −28 N | −154 N | 20 % |
  | 1.5 s or more | −9 N | −143 N | 10 % (67 steps) |

- **The `WETROW` run:** 108 of its 125 wet leg-steps come within 0.5 s of the fall, and the other 17 within 1.5 s.
- **So:**
  - "In the turn down the rider's water takes 42–45 % of all losses" is mostly the falling rider's last half second.
  - Before that, the water's drag is about a sixth of the hull's pressure term or less.
  - In these rows the wet legs look more like a symptom of the falls than a cause of them. The README's own guess
    about the straight line's 12–13 % (§4.1) points the same way.

### 2.2 The open hollow does not leave the leg wet below the deck plane

- **The README's reading** (§4.4 [I], and §9's third question): the hollow dries only the part of the sphere above the
  deck plane, and the part below stays wet.
- **The rows do not show it.** In none of the 109 (a) steps does the leg sphere reach below the deck plane: `D` > −r
  never holds. At the quartiles, the plane under the leg's centre is 0.27–0.64 m below it, so the board is far over
  on its rail.
- **What leaves the legs wet** is the hollow's share. In at least three quarters of the 105 open-hollow steps, the
  applied share equals the surface line's share (the smallest ratio is 0.245). So `hollowWetAt` returned 1 there, which
  means no drying (BoardBody.ts:2316–2319 at c885add4). It returns 1 when:
  - the leg's station has no air path, that is, both rails are under with the transom wet (`hollowVent`, :2268);
  - or the water there is covered, has a floor, or is under a lip.
- **So §9's third question becomes:** should a board sunk to its deck on a steep rail leave a standing rider's legs
  wet, as the surface line says? For a board that is going over, that looks physically right.

**Correction, 2026-12-15, about 12:07 UTC (the coordinator):** the list above of when `hollowWetAt` returns 1 was
incomplete.
- **What I missed:** through `hollowWetShare` (`deckHollow.ts:28` at c885add4), it also returns 1 when either of these
  holds:
  - the water along the board is too slow for the deck's depth there (speed < 1.5·√(g·depth));
  - the hollow has sealed that far behind the rail's entry.
- **The run:** on the one run, 100 of the 105 open-hollow (a) leg-steps are as wet as the surface line says.
  - On 65 of them the speed rule fails. The board is far over, with a median rail of 54°, so the deck lies deep
    under the surface at the leg.
  - The other 35 are one of three cases: a station with no air path, a sealed hollow, or covered water. The rows do
    not separate them.
- **What stands:** the sphere below the deck plane is still 0 of 109.
- **Where it is fixed:** How the Surfer Moves v129 uses this corrected wording.

### 2.3 Smaller points

- **The climbs' phase code** (`tools/tables.py`, `phases_climb`) uses the S-line's phases (`s.ph` ±1, 2) only while
  the climb controller is idle (`c.m` = 0). The registration's order does not say that.
  - By the registration's literal order, the 24 climb balance falls are: up turn 14, turn down 7, first turn 2, line 1.
  - The README's table gives up turn 11, turn down 8, first turn 2, line 2, run-out 1.
  - Either way, 19–21 of 24 come in the up turn or the turn down. The README's "only where the drive turns hard"
    should read "mostly".
- **Not rechecked:**
  - the climbs' first-turn headings (13–15°);
  - "9 of 104 turns reach 90 % of the ask";
  - "no T turn reaches 45°";
  - the deck's roll split by source.

## 3. What phase 1 answers, for the orchestration

1. **The balance with Compress:**
   - Held straight, it never gives out (0 of 109 on `hisway` and 0 of 109 on `compress:straight`). The straight
     rides' falls are take-off falls and run-out stalls.
   - It gives out in the hard turns: the climbs' up turn and turn down (12 of 30 rides on each climb drive), and a full
     lock held 2 s (11 and 7 of 30).
   - There the capture point leaves the feet, carried mostly by the body's speed across them. That speed is measured
     against the board's own velocity at the feet (`captureStep`, AttachedRider.ts:7449–7457), so the board moving
     under the feet counts in it as well as the body's own lean.
   - The water pushes the balance by at most 4 %.
2. **The turn at full stick:**
   - The board comes round about 18–22° in 1.5 s, peaking at 42–56°/s.
   - The body reaches about half the 50° asked (25° at +1 s), with the rail at about 20°.
   - The rider's yaw moment is matched by the hull's pressure moment and the fins'.
   - The speed is kept.
   - This is 3.9h's chain and the first turn Vicente closed with "Stop here" (3.9s). It is a finding, not a lever.
3. **The legs and body in the water** are neither a push on the balance nor a torque against the turn. Their drag sits
   mostly in the falling half second. Nothing in these rows says that rule 12's dry legs are broken while riding.
   (d), the surface's resolution, is untested.

**The builder's first question stands as the one open lead:** what moves the body across the feet in the hard turns,
its own lean or the board under it? It touches the ankle ruling (2026-12-11) and 3.9w's closure. It is the
orchestration's call. No design starts before its word.

## 4. How the Surfer Moves

The edits the README's §8 lists wait for the orchestration's review. They are amended by §2 here:
- the rider's water is not "in the turn down" as a cost of riding;
- the hollow's line becomes §2.2's.

## Review by the orchestration (Claude Opus 5.5, 2026-12-15, about 12:05 UTC)

**Phase 1 is accepted, with the coordinator's corrections (§2).** No design starts.

**Recounted with my own reader** (`recount.py`, sharing no code with the builder's or the coordinator's). It applies registration §3's classes (take-off, then the 2–8 s stall rule, then cause `balance`) to the raw `summary` and `f` rows:

| drive (set) | stands | lasted | take-off | stall | balance gives out | other |
|---|---|---|---|---|---|---|
| `hisway` (S, seeds 1–20) | 109 | 13 | 22 | 74 | **0** | 0 |
| `compress:straight` (S) | 109 | 14 | 23 | 72 | **0** | 0 |
| `none:straight` (S) | 109 | 12 | 22 | 74 | 1 | 0 |
| `hisway:climb` (C, seeds 1–5) | 30 | 1 | 6 | 11 | **12** | 0 |
| `hisway:climb1` (C) | 30 | 0 | 6 | 12 | **12** | 0 |
| `hisway` (C) | 30 | 5 | 7 | 18 | 0 | 0 |

These match the round's counts: 0 of 109 straight with Compress, and 12 of 30 on each climb drive. The stalls match 3.9y's 74, 72 and 74 of 75.

**Read as reported, not re-run:**
- the full-lock falls (11 and 7 of 30);
- the turn numbers (18–22° in 1.5 s, the body at 25° of the 50° asked, the rail at about 20°);
- the reserve's drain by term;
- the wet split by time to the fall. The coordinator's independent reader made that split, which kills the legs-in-the-water lead.

**For the owner's two problems:**
- The balance with Compress gives out only in hard turns, where the body is carried across its feet.
- The turn at full stick is slow because the body leans only half as far as asked.
- The open lead may join them: whether the board moves out from under the body in the hard turns.

It touches the ankle ruling of 2026-12-11 and 3.9w's closure, so it goes to the owner as a question. Any new round waits for the 14:00 UTC usage reset (98 % at 12:03 UTC).
