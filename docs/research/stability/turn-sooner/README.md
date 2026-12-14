# 3.9w gate 0: would a sooner turn bring boards back near the wave with speed, with the fast-turn hold on?

*Surfer-track builder, Claude Opus 5.5, high effort, 2026-12-14. Branch `claude/turn-sooner` from
`claude/fast-rail-main` 1834de33. The work order is [BRIEF.md](BRIEF.md); the rules, fixed before any row was read,
and amendment A are in [REGISTRATION.md](REGISTRATION.md). This is checkpoint 1: the runs, the controls and the replay.
Nothing under `src` is changed. Labels: [M] measured on the bench's rows, [C] computed from them by a fixed rule,
[I] inferred (every replay number is [I]: it is a model of the ride, not a ride).*

## At checkpoint 2 (the probe)

1. **P1 passes, and P2 fails.** At dose 0 the hand holds each board on the ride's own heading. Before the rail parts,
   each ride's largest heading error is p50 0.32° and its largest moment p50 5.9 N m (over all held steps the moment
   is p50 4.0 N m). Even so, the rail parts by 2° about 0.8 s after the label on 40 of 42 rides, and riders fall
   sooner: 33 of 42 by 0.25 s or more, none later, p50 0.87 s. P2 fails on those one-sided falls and at 3 s, where
   15 rides stand on the on arm and none on d00. At 1 s and 2 s the speeds are within 0.2 m/s by the registered
   measure (§7.1, corrected at the orchestration's review, §7a).
   - By the coordinator's condition 1 the hand itself is an artefact.
   - So d06 and d10 are readings only, not a decision (§7).
2. **The readings.** At 0.6 and 1.0 s sooner, no probe ride comes back within 6 m of the crest at 8 m/s or more (0 of
   42 at each dose). None stands 4 s.
3. **Amendment A.4.** The falls come sooner the larger the shift: p50 0.87, 1.95 and 2.32 s sooner at 0, 0.6 and
   1.0 s. Two rides that stood the 4 s on the on arm fall on every dose; no ride goes the other way.
4. **The other reports.** The slip rises 1.1–1.8°, under the 3° that would add the bank arm. The forced turn takes a
   moment about 4–5 times the rider's own yaw push. 5 of 38 rides on d10 snap faster than a real carve. Neither half
   of the gap split clears anything.

## At checkpoint 1

1. **The decision by §3.4 is branch 3: only the soft reading clears the line, so the probe is next, at the
   coordinator's word.** On the on arm, 42 first climbs [M]; the line is 9 [C]. With the turn 1.0 s sooner and the
   arm's own falls, the soft reading brings 19 back within 6 m of the crest at 8 m/s or more, the strict reading 3,
   and the middle reading 3 [I].
2. **At 0.6 s, the plan's aim, the readings split the same way.** Soft brings back 11, strict 0 and middle 0 [I].
3. **Every soft arrival is on a ride that fell in its measured record (amendment A.1).** On each arm only 2 of the 42
   rides stood 4 s after the label [M], and neither comes back at 8 m/s or more at 1.0 s on any reading [I]. The
   replay brings the other 19 back before their own fall time. On the on arm 25 of the 42 measured rides stall
   under 6 m/s within 4 s of the label, and 24 of the 41 falls are balance falls under 6 m/s [M].
4. **The middle reading follows strict.** At 0.8–1.2 s it equals strict on both arms [I]. With the carve's own loss
   of speed moved earlier, what is left after `tk` adds nothing back. By the replay, most of the speed a sooner turn
   saves is the carve's own loss, kept at its own time [I].
5. **The hold does what 3.9v found, and the turn is no sooner for it.** With the hold on, the climbs reach keep-pace
   (`tk`) on 37 of 42 against 24 off. The fall before `tk` drops from 18 to 4 [M]. The time from full lock to `tk`
   is 2.38 s on against 2.22 s off [M], beside 3.9h's 2.20 s. Those medians are over different rides; paired on the 24 rides that reach `tk` on both arms it is 2.22 s on each (§4a.4). The rider's delay, the ledger's parts 1 and 2, is
   0.98 s against 0.85 s.
6. **The controls pass.**
   - R0: the bench is 3.9v phase 2's, row for row.
   - R1: on equals off until the hold first acts.
   - R2: the replay calls 38 of 42 on and 41 of 42 off right.
   - R3: the off arm sits close to 3.9h's published counts, though not on them.

## 1. What was run

- **The bench:** `../carve-falls/carve-probe.ts` at 6e1ff2c2 (its `src` is 1834de33's), bundled by
  `../carve-falls/tools/build.sh 39w` into `<scratch>/39w/bin/carve-probe-39w.mjs` and run by
  `../carve-falls/tools/queue.py` (unchanged) from [jobs-g0.txt](jobs-g0.txt).
- **The address:** `fast-rail/jobs-p2.txt`'s T1 line, his full address of today. The off and on arms ran side by side
  in one process a seed. On is the same address with `&fastRail=on`.
- **The rides:** Big waves, the Canyon with `vb`, seeds 1–5, 12 periods, 8 s rides, `PITCH=on,PLACE=on`, plus
  `BODYROW=on` for the `bd` rows the reader needs.
- **The drives:** `hisway` (for R0), `hisway:climb` and `hisway:climb1`.
- **The timing:** 4 game processes at once under `nice -n 15`, 13:31–13:58 UTC, 13–14 min a seed.
- **The rows:** `<scratch>/39w/runs/{off,on}/big_s<seed>.jsonl`. The reader's output is in `<scratch>/39w/read/turns.jsonl`.
- **The tools** ([tools/](tools/)):
  - `climbread.py` and `replay.py`: 3.9h's, copied unchanged from `origin/claude/climb-back`. The reader needed no
    adaptation: the `s`, `c`, `b`, `f`, `o`, `bd`, `lc` and `summary` rows carry every field it reads.
  - `dose.py` (new): the three ways, amendment A.1, the line, the decision and the picture's JSON. It imports
    `replay.py` and uses it as it stands for the check, soft and strict. Middle is a copy of `replay()` with only
    the change of speed's line changed. Checked against `replay.py` on soft and strict, 1,344 readings an arm:
    0 differ. Run on 3.9h's own rows, it gives 3.9h's published numbers: soft 0, 2, 11, 15, 17 and 20 of 42 at
    0.2–1.2 s; no fall 3, 11, 25, 31, 33 and 32; strict at the own delay 2, with no fall 8; the delay 0.87 s;
    full lock to `tk` 2.20 s ([out/gate-39h-A0.md](out/gate-39h-A0.md)).
  - `controls.py` (new): R0 and R1.
  - `all.sh`: every table below.
  - `plan.py` (new) and the bench's `&sooner=S` (header (7) of `carve-probe.ts`): the probe's code, written while the
    runs went. Not run (§6).
- **The outputs** ([out/](out/)):
  - [climb-tables.md](out/climb-tables.md): 3.9h's reader's own tables, both arms.
  - [gate.md](out/gate.md): the gate.
  - [replay-39h.md](out/replay-39h.md): 3.9h's `replay.py` printout, both arms.
  - [controls.txt](out/controls.txt).
  - [gate.json](out/gate.json): the picture's data.

## 2. The sample (§4)

| arm | first climbs labelled | in the sample (valid wave frame at the label) | stood 4 s from the label | fell within 4 s of the label | fell by 8 s after the stand | measured stalls (vW < 6 within 4 s) | balance falls under 6 m/s |
| --- | --- | --- | --- | --- | --- | --- | --- |
| on | 42 [M] | 42 | 2 | 40 | 41 | 25 | 24 |
| off | 42 [M] | 42 | 2 | 40 | 41 | 22 | 18 |

- **The climbs' ends** (3.9h's reader) [M]:

  | arm | fell before `tk` | fell between `tk` and the band | fell in a later climb | fell in the turn down | fell on the line | stood 8 s |
  | --- | --- | --- | --- | --- | --- | --- |
  | on | 4 | 7 | 4 | 19 | 7 | 1 |
  | off | 18 | 3 | 0 | 13 | 7 | 1 |

- **Speed at the label** [M]: vW p50 10.41 m/s on both arms; the label is 7.2 m ahead of the crest.
- **The fall from the label** [M]: p50 2.67 s on against 1.17 s off.

## 3. The time from full lock to `tk` (§4)

| arm | rides with a ledger | full lock to `tk`, p50 s | part 1 (stick to lean asked) | part 2 (ask to body's bank) | part 3 (bank to `tk`) | `tk` after the label, p50 s |
| --- | --- | --- | --- | --- | --- | --- |
| on | 37 | 2.38 [M] | 0.30 | 0.68 | 1.05 | 1.57 |
| off | 24 | 2.22 [M] | 0.30 | 0.55 | 1.21 | 1.48 |
| 3.9h (2026-12-11, no hold) | 23 | 2.20 | 0.30 | 0.57 | 1.28 | — |

The hold brings 13 more climbs to `tk`. They reach it later, and the median rises.

## 4. The replay (§3.2; all [I])

Rides back within 6 m of the crest after the farthest point, within 4 s of the label, at 8 m/s or more, of 42. Full
tables, with every arrival and its speed: [out/gate.md](out/gate.md).

**On arm (the decision's arm):**

| the turn sooner by | soft | strict | middle | soft, no fall | strict, no fall | middle, no fall |
| --- | --- | --- | --- | --- | --- | --- |
| nothing changed | 0 | 0 | 0 | 1 | 1 | 1 |
| the ride's own delay (p50 0.98 s) | 17 | 7 | 7 | 29 | 10 | 10 |
| 0.2 s | 0 | 0 | 0 | 2 | 0 | 0 |
| 0.4 s | 1 | 0 | 0 | 9 | 1 | 0 |
| **0.6 s** | **11** | **0** | **0** | 20 | 3 | 3 |
| 0.8 s | 15 | 2 | 2 | 25 | 5 | 5 |
| **1.0 s** | **19** | **3** | **3** | 32 | 5 | 5 |
| 1.2 s | 23 | 10 | 10 | 34 | 11 | 11 |

**Off arm:**

| the turn sooner by | soft | strict | middle | soft, no fall | strict, no fall | middle, no fall |
| --- | --- | --- | --- | --- | --- | --- |
| nothing changed | 0 | 0 | 0 | 2 | 2 | 2 |
| the ride's own delay (p50 0.85 s) | 12 | 2 | 2 | 30 | 7 | 7 |
| 0.2 s | 0 | 0 | 0 | 3 | 1 | 1 |
| 0.4 s | 1 | 0 | 0 | 11 | 1 | 1 |
| 0.6 s | 10 | 0 | 0 | 28 | 2 | 2 |
| 0.8 s | 14 | 1 | 1 | 31 | 6 | 6 |
| 1.0 s | 17 | 1 | 1 | 34 | 6 | 6 |
| 1.2 s | 17 | 5 | 5 | 33 | 10 | 10 |

- **The middle way's fill** (registered): until the ride's own `tk` the change of speed is read `shift` later, as
  strict. From the own `tk` on, it is read at its own time, as soft. A ride with no `tk` is strict throughout (5 on,
  18 off).
- **A fall comes sooner in the replay.** Under `replay.py`'s rule the yaw record runs out `shift` steps sooner, so
  each fall in the replay comes `shift` earlier too. That is the rule unchanged.
- **Amendment A.1, the rides that stood 4 s from the label** (2 on each arm) [I]: at 1.0 s none comes back at 8 m/s
  or more, on any way and either falls setting. At 1.2 s one does on soft. Every arrival counted above is on a ride
  whose measured record ends in a fall within 4 s of the label. The table by dose and way is in
  [out/gate.md](out/gate.md).

## 4a. Notes on checkpoint 1, added at the orchestration's review

*Added 2026-12-14 at 14:09 UTC, while the probe ran. The orchestration recounted checkpoint 1 from the rows with
its own replay, written from `replay.py`'s documented rule, and confirmed every number the decision uses.*

1. **Footnote: strict with no falls (cells reported only).** With `dvmoved` and `nofall` together, `replay.py`'s code
   reads `S[min(j, n - 1)]['dv']` while i < n. So on the steps between a ride's own fall and the read-ahead
   (i < n ≤ j), it holds the ride's last measured change of speed. Its docstring says the median of the standing rides
   is used past the last standing frame.
   - The cells above follow the code: strict with no falls, at 0.6, 1.0 and 1.2 s, is on 3, 5, 11 and off 2, 6, 10.
   - Read by the docstring (the orchestration's replay), they are on 2, 4, 11 and off 3, 4, 9 [I].
   - Nothing decides on these cells.
   - 3.9h's published strict count with no falls (8 of 42) was made the same way, by the code: this round's `dose.py`
     on 3.9h's rows gives the same 8.
2. **Strict clears the line only at 1.2 s sooner:** 10 of 42 on and 5 off [I].
   - With the on arm's 2.38 s p50 from full lock to `tk`, that is keeping pace about 1.2 s after full lock [C]. The
     plan aimed at 0.6 s sooner, keeping pace at 1.6 s or less.
   - 3.9s's own record ([snap-pivot README](https://github.com/vice7770/surfing-game/blob/claude/snap-pivot/docs/research/stability/snap-pivot/README.md),
     §1 and its table) puts its sketch's board on course "1.24 to 1.46 s after the stick, against today's 2.20 s".
   - On the strict reading, the turn would need to be over about as soon as 3.9s's fastest sketch (1.24 s, the full
     50° lean with the weight eased back) [I].
3. **Every lenient arrival is on a ride that fell anyway.** 40 of 42 climbs fall within 4 s of the label on both arms
   [M]. The 19 soft arrivals at 1.0 s are all on those rides: the replay brings them back 0.00–1.87 s before their
   shifted fall (the coordinator's recount). So the probe decides whether a forced sooner turn changes the falls as
   well as the speed. Its A.4 (new falls both ways) is reported with the same prominence as its count.
4. **A caution on 2.38 s against 2.22 s from full lock to `tk`.**
   - The two medians come from different survivors: 37 rides on against 24 off, because the hold brings 13 more to `tk`.
   - They do not show the hold slowing the turn. Paired on the 24 rides that reach `tk` on both arms, the time is
     2.22 s on each, and the paired difference is 0.00 s p50 [M]. 22 of the 24 are equal to the frame: the hold does
     not act before `tk` on them.
   - The higher median on the on arm is the 13 climbs the hold carries to `tk`. Off, those fall before it, and they
     come round later.

## 5. The line and the decision (§3.3, §3.4)

- **The line:** a fifth of 42, rounded up: 9 [C].
- **On the on arm at 1.0 s, own falls:** soft 19, strict 3 [I].
  - Rule 1 (soft under the line): no.
  - Rule 2 (strict at the line or over): no.
  - **Rule 3: only soft clears the line, so the probe (§3.5) runs, after the coordinator's word.**
- **The 0.6 s readings, which decide nothing:** soft 11, strict 0, middle 0. The plan's aim of 0.6 s sooner clears
  the line only on the soft reading.

## 6. The controls

([out/controls.txt](out/controls.txt))

| control | result |
| --- | --- |
| R0 (added): this round's `hisway` rows against 3.9v phase 2's T1 rows, same arm and seed | EQUAL: 79,796 rows paired on each arm, 0 differ, 0 unpaired (5 files an arm) [M] |
| R1: on equals off until the hold first acts | PASS: 213 rides paired (hisway and both climbs, seeds 1–5), 194 equal throughout. The 19 that part do so 0.017–0.217 s after their first `f` row above 11.0 m/s, at 11.03–11.28 m/s; the most before it 11.03–11.21 m/s. 0 against the rule [M] |
| R2: the replay with nothing changed against the measured rides | on 38 of 42 (90 %), off 41 of 42 (98 %); on the 2 that stood 4 s, 2 of 2 on each arm. Two thirds met [C]. The caution 3.9h gave holds: 40 of 42 are falls, which the replay calls "neither" or "stalled" by construction |
| R3: the off arm beside 3.9h's published counts | below |

**R3** (3.9h: [README §3.7 on `claude/climb-back`](https://github.com/vice7770/surfing-game/blob/claude/climb-back/docs/research/stability/climb-back/README.md)):

| reading | 3.9h (2026-12-11) | off arm (today's waves, no hold) |
| --- | --- | --- |
| first climbs labelled | 42 of 52 | 42 |
| measured: arrived / stalled / neither | 0 / 21 / 21 | 0 / 22 / 20 |
| the check | 40 of 42 | 41 of 42 |
| the ride's own delay, soft / strict at 8 m/s or more | 12 / 2 (0.87 s) | 12 / 2 (0.85 s) |
| the same, no fall | 30 / 8 | 30 / 7 |
| soft at 0.2–1.2 s | 0, 2, 11, 15, 17, 20 | 0, 1, 10, 14, 17, 17 |
| soft, no fall, at 0.2–1.2 s | 3, 11, 25, 31, 33, 32 | 3, 11, 28, 31, 34, 33 |
| strict at 0.2–1.2 s (not published; this round's `dose.py` on 3.9h's rows) | 0, 0, 0, 2, 4, 7 [C] | 0, 0, 0, 1, 1, 5 |
| full lock to `tk` | 2.20 s (23 rides) | 2.22 s (24 rides) |

- **The off arm is close to 3.9h, not equal to it.** The address now carries `canyonMiddle=shifted`, `climbUnder=on`
  and the look switches. Up to the label the climbs are much as before (42 labelled again). After it, the board
  arrives a little less often on the strict reading at 1.0 s (1 against 4) and on soft at 1.2 s (17 against 20).
- **The waves changed the counts by about a ride or three, less than the hold changed them.**

## 7. The probe (checkpoint 2: P2 fails, so d06 and d10 are readings only)

*Run at the coordinator's word (about 14:00 UTC), 14:04–14:31 UTC: bundle `carve-probe-probe` from 5fc11684, the plan
from the on arm's first pass (`tools/plan.py`: 42 rides, no step interpolated), [jobs-probe.txt](jobs-probe.txt),
`HANDS=yaw`. One process a seed with four variants side by side on the two climb drives: `on` (the first pass's on arm
again, P1's in-process control), `d00` (`&sooner=0`, P2), `d06` and `d10`. Rows: `<scratch>/39w/runs/probe/<variant>/`.
The readings were fixed in REGISTRATION amendment B before any probe row was written. Tables:
[out/probe.md](out/probe.md) (`tools/probe.py`) and [out/p2-why.md](out/p2-why.md) (`tools/p2why.py`, describing P2's
failure, deciding nothing). Every number here is [M] unless marked.*

### 7.1 The controls

| control | result |
| --- | --- |
| P1: each probe ride equals its first-pass on-arm ride until the hand starts | PASS. `on` equals the first pass on all 42 rides, throughout. On d00, d06 and d10 every ride equals it to the label and parts on the step after it (the hand's first command acts in step k0 + 1). On d06 two rides, and on d10 four, are equal throughout: their own record is shorter than the shift (they fell within 0.6 or 1.0 s of the label), so the hand lapsed at the label without a command, as registered |
| P2: d00 (the hand on the ride's own heading, no shift) reproduces the on arm | **FAILS.** The count passes only trivially: 0 at 8 m/s or more on both. By amendment B's measure (over the rides standing on both), the speeds are within 0.2 m/s at 1 s after the label (38 paired; paired difference p50 +0.011 m/s; medians 10.41 and 10.41) and at 2 s (13 paired; medians 8.11 and 8.08, −0.03; paired p50 −0.097). They cannot be compared at 3 s: 15 rides stand on the on arm and none on d00. With the one-sided falls (A.4), that is where P2 fails. Stood 4 s: on 2, d00 0. *Corrected at the orchestration's review (§7a): the first reading at 2 s compared each arm's own standers (8.38 against 8.08, 30 against 13) and marked it out.* |

**Why P2 fails** ([out/p2-why.md](out/p2-why.md)):
- **The heading is held, the rail is not.** On d00 the hand holds the heading to the ride's own: the largest error
  before the rail parts is p50 0.32°. The hand's largest moment in that time is p50 5.9 N m, against the rider's own
  yaw push of p50 35 N m over the held steps (first pass). Yet on 40 of 42 rides the board's rail parts from the on ride's by more
  than 2°, p50 0.79 s after the label. The rail then runs on: on the ride traced (seed 4, `hisway:climb1`, wave 1) it
  is 8.6° further over 1.67 s after the label (44.1° against 35.5°), the heading runs away from the hand, and the board rolls over.
- **The cost is one-sided.** The last standing step comes 0.25 s or more sooner on 33 of 42 rides and later on none
  (p50 0.87 s sooner).
- **It is the hand.** A random difference would push the falls both ways.
- **Where the cost comes from [I].** The hand serves the board's yaw rate about the world's up in every substep, so
  the board's yaw no longer yields to the rider's own push or the water's. Both of the following fit what was
  measured:
  - the balance needs that yield to hold the rail;
  - the moment about the world's up has a share about a pitched board's long axis.
  This round does not separate them.

**So by the coordinator's condition 1, the hand itself is an artefact, and d06 and d10 below are readings only, not a
decision.**

### 7.2 The readings (not a decision)

`replay.py`'s `measured()` on each probe ride's own rows: back within 6 m of the crest after the farthest point,
within 4 s of the label, at 8 m/s or more. The line would have been 9.

| variant | sooner by | arrived | at 8 m/s or more | stalled | neither (fell first) | stood 4 s from the label | at 8+ among those | L1's form (≤ 6 m of the crest at ≥ 8 m/s, 4 s after the stand) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| on | — | 0 | 0 | 25 | 17 | 2 | 0 | 0 |
| d00 | 0 s | 0 | 0 | 11 | 31 | 0 | 0 | 0 |
| d06 | 0.6 s | 0 | 0 | 2 | 40 | 0 | 0 | 0 |
| d10 | 1.0 s | 0 | 0 | 7 | 35 | 0 | 0 | 0 |

**Amendment A.4, the falls (with the same weight as the count):**
- **d00:** 2 probe rides fall where the on ride stood the 4 s (seed 2 `hisway:climb` wave 15 at 2.48 s after the label;
  seed 5 `hisway:climb1` wave 15 at 2.28 s); none the other way. Of the 41 that fall on both, the probe falls p50
  0.87 s sooner (p10 1.73 s sooner, p90 0.02 s sooner); 32 come 0.25 s or more sooner, none later.
- **d06:** the same 2 rides fall, at 0.67 and 0.80 s; none the other way. Of 41, p50 1.95 s sooner; 39 sooner by
  0.25 s or more, none later.
- **d10:** the same 2 fall, at 0.50 and 0.48 s; none the other way. Of 41, p50 2.32 s sooner; 37 sooner, none later.
- No probe ride stood 4 s, so back-with-speed among those is 0 of 0 at every dose.

**The hand and the slip:**

| variant | rides held | gap at the label p50 (p10–p90) | the hand's moment about the world's up, p50 / p90 | the rider's own yaw push over the same steps (first pass), p50 / p90 | slip through the forced turn, probe / own p50 | probe − own |
| --- | --- | --- | --- | --- | --- | --- |
| d00 | 42 | 0.0° | 4.0 / 43.4 N m | 34.7 / 84.4 N m | 0.8° / 0.8° | +0.1° |
| d06 | 40 | −10.2° (−14.1 to −0.3) | 76.4 / 135.6 N m | 20.6 / 44.9 N m | 2.6° / 0.9° | +1.8° |
| d10 | 38 | −18.5° (−25.4 to −8.6) | 95.3 / 158.5 N m | 21.0 / 44.7 N m | 2.2° / 1.1° | +1.1° |

- **The gap's sign.** The gap is the shifted heading less the heading at the label, in world degrees. These climbs
  turn toward negative world heading, so the gap is negative.
- **The forced turns.** They take a moment about 4 to 5 times the rider's own yaw push.
- **The slip condition does not fire.** The slip rises by 1.1–1.8° p50, not over 3°, so the bank arm was not added.
- **Where the hand lapses.** On d10 it lapses because the rider is no longer standing on 37 of 38 held rides, and the
  command saturates at 5 rad/s on 19 steps.

**Amendment A.2, the snap at the label.** The peak yaw rate in the 0.2 s closing window, p50 / max:
- d00: 28 / 154°/s;
- d06: 64 / 95°/s;
- d10: 105 / 227°/s.

The rides' own peak on the on arm (label to 4 s) is p50 145°/s. The real carve's rate at the probe's speed (v / 4.0 m)
is p50 151–153°/s. Rides over the carve's rate:
- **d10, 5 rides:** seed 1 `hisway:climb` wave 6, 167°/s; seed 3 `hisway:climb` wave 6, 227°/s; seed 4
  `hisway:climb` wave 1, 162°/s; seed 4 `hisway:climb` wave 8, 182°/s; seed 5 `hisway:climb` wave 9, 152°/s. All have
  gaps of 18–40°.
- **d00, 1 ride:** seed 5 `hisway:climb` wave 5, 154°/s against a carve rate of 56°/s. That board was already falling
  at 3.5 m/s; its own peak was 153°/s.

**Amendment A.3, the split at the median gap** (|gap| 10.2° on d06, 18.5° on d10): 0 at 8 m/s or more in either half
at either dose. The probe does not miss the line only in the large-gap half.

### 7.3 What checkpoint 2 says [I]

- **The probe cannot answer the gate as built.** The hand at dose 0 already drops riders about 0.9 s sooner. A forced
  sooner turn by this hand therefore measures the hand as much as the turn.
- **The readings point the same way as the strict replay.** No forced sooner turn brought a board back within 6 m of
  the crest at 8 m/s or more, at 0.6 or 1.0 s. Every dose made the falls come sooner, and more so the larger the
  shift: p50 0.87, 1.95 and 2.32 s sooner at 0, 0.6 and 1.0 s.
- **What this does not show.** Read beside P2, the readings do not show that a sooner turn cannot keep its speed,
  because the hand alone costs riders. Separating the two needs a hand that does not cost riders at dose 0.

## 7a. Notes on checkpoint 2, added at the orchestration's review

*The orchestration reviewed checkpoint 2 on 2026-12-14, about 14:45 UTC, with its own scripts on the raw rows. These
are `review-39w/probe/raw_probe.py` and `hand.py` in its scratch; they read `summary.fellAfterStand`, `f.vW`, `b.aoc`,
`o.rail` and `yh`, and use neither the reader nor this round's tools. The coordinator added this section at its
request. The coordinator's own recount (`<scratch>/coord/g0/probe_recount.py`, on the reader's files) also matches.*

1. **Confirmed** [M]: P1; P2's falls (41 on both, 32 sooner by 0.25 s or more, none later, p50 −0.867 s; the two
   rides that stood 4 s fall at 2.48 and 2.28 s); d06's and d10's falls; back with speed 0 on every arm; the hand's
   hold (heading error p50 0.31°; the rail parts on 40 of 42 at p50 0.79 s); the hand's moment over held steps, p50 and
   p90: d00 3.9 and 43.0 N m, d06 77.7 and 135.7, d10 96.2 and 158.9. Against the rider's own push, 3.8–4.6 times.
2. **Counted differently, by definition only:**
   - rides standing at 2 s on the on arm, 31 from the `f` rows against 30;
   - the split of stalled and fell-first on the on arm, 29 and 13 when the frames are read up to the summary's fall,
     against this table's 25 and 17.

   Arrivals are 0 either way.
3. **The causes of the falls** [M]:
   - on: 41 balance falls, and one ride never falls;
   - d00: 37 balance, 4 lost board, 1 impact;
   - d06: 11 lost board;
   - d10: 15 lost board.
4. **The correction.** P2's speed line at 2 s first used the difference of each arm's own medians (8.38 against
   8.08, 30 riders against 13), not amendment B's measure over the rides standing on both. That measure gives 8.11
   against 8.08 (−0.03), with a paired p50 of −0.097, within 0.2.
   - `tools/probe.py` now computes it, and `out/probe.md` was regenerated; nothing else in it changed.
   - P2 still fails: at 3 s no ride stands on d00, so there is no speed to reproduce, and the falls are one-sided
     (A.4).
5. **The moment's two figures.** The 5.9 N m in §7.1 is each ride's largest moment before the rail parts. The 4.0 N m
   in the table is the median over all held steps. They are named that way wherever they appear.
6. **The outcome does not hinge on P2.** Had P2 passed, d10's 0 of 42 is under the line of 9, and §3.5 says a probe at
   1.0 s under the line means stop. So "no design follows" holds either way.

## 8. How the Surfer Moves: the edits this round needs (listed, not made; it lives on `claude/ride-everything`)

- **Version line:** 3.9w gate 0 ran on `claude/turn-sooner`. It replays the fast-turn hold's climbs three ways. Only
  the soft reading clears the line: at 1.0 s sooner, 19 of 42 come back near the wave with speed against a line of 9,
  and strict gives 3. A forced sooner turn on the bench (the probe) is next, at the coordinator's word. Nothing is
  built.
- **The 3.9h passage on the climb back** (the replay and the dose): with the hold on, the time from full lock to `tk`
  is 2.38 s (2.22 s off, 2.20 s in 3.9h). The hold brings 37 of 42 climbs to `tk` against 24, but none of them sooner.
- **The fast-turn hold's passage** (3.9v phase 2, version 116–119): on the climb drives the hold cuts the fall before
  `tk` from 18 to 4 of 42. The falls move later, into the turn down (19 against 13) and later climbs (4 against 0).
  The share that stall under 6 m/s rises (24 of 41 falls against 18).

- **Version line, checkpoint 2:** the probe ran (the yaw hand inside the solve, the turn forced 0, 0.6 and 1.0 s
  sooner on the 42 climbs with the hold). Its control failed: the hand on the ride's own heading already drops riders
  about 0.9 s sooner (33 of 42 sooner, none later). So its readings, none back near the wave with speed at any dose
  and the falls sooner the larger the shift, are readings only.

## 9. The stability report

Not needed: nothing under `src` changes (the work order's §5.8). The probe's code is in the bench script only.
