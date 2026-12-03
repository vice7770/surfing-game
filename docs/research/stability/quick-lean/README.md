# 3.8v: the quick lean-in in Compress, with the faster reverse turn, as one ride build

*The builder (Claude Opus 5.5), surfer track, 2026-12-03. Branch `claude/quick-lean` from `claude/reverse-deep` `940c8a0d`.
Brief: `BRIEF.md` (`8e5e0942`). Build: `02611e6c`. Registration: `REGISTRATION.md`, pushed at about 12:46 UTC (`b7a9d51d`)
before any Canyon row. The coordinator's ruling (§9 of it) pushed at 13:34 UTC (`798a4ae6`, `09926bf7`) before any of its
rows. Every claim is marked **[M]** measured or **[I]** inferred.*

> **Status:** done, 15:41 UTC. Measured. No arm passes. Pd (the dry legs) fails rule 9 on b1. P (the braced legs) meets the bench lines on seeds 1–3 and its full report's groups, but loses one lasting ride on the held-out seeds (line 3). PRd fails the pair's lines on the 1 s reversal. Nothing is served, and no default changes.

## 0. The answer

1. **On the dry legs the quick lean-in turns further but falls more. It fails rule 9 on the 1 s turn.** [M] Pd against Ad on
   b1 (Big seeds 1–3): the Compress turn is +2.82° by tS 2.5 (22 of 22 up). He leans in sooner: +3.8° at +0.25 s and +5.2° at
   +0.5 s. But Compress balance falls go from 8 to 10, and two lasting left turns are lost (`s1:w6`, `s3:w6`). Lines 1, 3 and
   4 are missed. On b2 (the 2 s turn) it turns +3.07° (20 of 20 up) with 18 falls against 19 and nothing lost.
2. **On today's braced legs, the same switch passes the bench lines on the 1 s turn.** [M by composition, and on seed 1 by a
   real run] P (braced + `pace-compress`) is 3.8u's U3 in Compress and A0 elsewhere: 7 falls against 9, +4.28° (23 of 23 up),
   none lost, 2 gained. The dry legs flip the entry pace's result, and on one ride exactly: `big:s3:w6:compress:left`
   falls with A0 and lasts with P, but lasts with Ad and falls with Pd. On the held-out Big seeds 4–5, P turns +3.45° (b1, 9 of 10 up) and +3.33° (b2), but on b1 it loses one lasting left turn (`s4:w3`, whose base reserve was already 0.06), so line 3 is missed there. Its full report has no group worse (Big 50 balance falls against 52), with 3 report regressions, all Compress falls that come sooner after the release.
3. **The quick lean-in and the faster reverse turn do not add up on the 1 s reversal.** [M] PRd against Rd (3.8t's
   candidate) on the reversal bench, Compress, b1: the new-way heading at +1.0 s is −0.02° (10 up, 10 down), balance falls
   are 7 against 6, and one lasting ride is lost (`big:s3:w6:compress:rev`). R1–R3 are all missed. On b2 they are all met
   (+1.46°, 19 against 19, none lost). Against the base (Ad) the pair still turns +12.75° (b1, 19 of 19 up) and +24.2° (b2)
   further, with falls 9 → 7 on b1. That is less than Rd alone gives (+15.1°, 9 → 6).
4. **On his way, the quick lean-in brings sooner falls, and all of them come after the release.** [M] m8 (Medium, his way
   steered): Pd turns +3.16° further by tS 2.5 (16 of 17 up) and loses no lasting ride. But 2 balance falls come 0.25 s or
   more sooner at 3 m/s or more (at 3.2 and 7.4 m/s), and 2 more below 3 m/s. Rule 5 is his call.
5. **U3's sooner Medium falls start after the release, not at the entry.** [M by the registered rule] All 7 of 3.8u's U3
   sooner falls on m8 are classed after the release. With the faster lean the body is ahead of its pull for less time in
   the steer (0.28–0.48 s against 0.38–0.52 s), not more. The board turns 2–7° further by the release, and the lean at the
   release is the same. The difference comes after it. The board swings back harder (the force line at tS 2.5 is −18° to
   −34° against −12° to −21°), and the falls come 1.5–3.0 s later at 2.2–5.6 m/s. Pd's own 4 sooner falls are classed the same
   way. One of them (`med:s3:w6:hisway:left`) goes over at the end of the steer itself (bank 31° against 18° at the
   release).
6. **PRd is Pd wherever there is no reversal, row for row.** [M] b1, b2 and m8: 178,505, 176,977 and 42,609 rows equal.

## 1. What was built (`02611e6c`)

- **The merge** [M]. 3.8u's switch commit `e7e64fe5` is merged onto 3.8t's `940c8a0d`. There were three conflicts, all in
  the option types (`AttachedRiderOptions`, `RideSessionOptions`, `SurfZoneConfig`). Each keeps 3.8t's `reverseDip` values
  and adds `entryPace`. The rider's code merged with no conflict. 3.8u's trigger, pace and sink sit beside 3.8r's, and the
  two paces are an OR (`bfPace || rdPace || epPace`): they never compound.
- **`?entryPace=pace-compress`** [M]. It is U3's doubled pace with no sink, and it acts only at an onset with Compress held
  (`compress > 0 && crouch <= 0`, U2's gate). It is off by default. `main.ts` pins it off online, and `stability-ride`
  carries it. Nothing else in the rider changes. The code is one value in the type and two lines in the constructor
  (`AttachedRider.ts`), plus the switch's parser (`PhysicalMode.entryPaceSwitch`) and the option types.
- **Unit tests** (`src/physics/entryPace.test.ts`, the 3.8v block, 6 tests) [M]:
  - the value parses and is pinned off online;
  - every tall, crouch, Snap and straight ride is today's, frame for frame;
  - in Compress it is U3 frame for frame (turn, `rev`, `revR`), with no sink;
  - there is one onset per reversal ride, and the doubled pace has ended by the reversal's frame;
  - with both switches on: the two paces never run on the same frame; the entry's pace never runs from the reversal's
    frame on; V2's pace and sink never run before it; the ride equals the entry alone up to the reversal;
  - a single Compress turn with both switches on is the entry alone; every other stance is today's.

## 2. The benches as run [M]

His address with the braced legs, organic Canyon, `PERIODS=12`, the probe `../entry-pace/entry-probe.ts` (bundle built from
`02611e6c`). One queue (`tools/queue.py`, `jobs.txt`).
- b1: 12:46–13:31 UTC.
- m8: 13:07–13:33 UTC.
- The reversal bench: 13:30–13:58 UTC.
- His way reversed: 13:48–14:21 UTC.
- b2: 14:02–14:40 UTC.
- The byte check: 14:21–14:26 UTC.
- P's held-out seeds: 14:41–15:00 UTC. P's full report: 14:42–15:40 UTC.

Labels come from the report's own cause rule (`tools/label.sh`). The readers are `tools/bench.py`, `hisway.py`, `lost.py`,
`sides.py`, `rdesign.py`, `rlost.py`, `hisway_rev.py`, `u3read.py`, `compose_p.py`, `same.py` and `quickcmp.py`, all rerun
by `tools/read_all.sh`. Outputs are in `out/`.

**The gate's mis-read** [M]. The held-out gate file I wrote at 13:32 began with "skip:". The queue compared the first word
with `skip`, so it read the file as go. From 14:21 it started the dropped held-out jobs for Ad, Pd and PRd (seeds 4–5). I
stopped them at 14:41. Their partial rows were never read. They were moved, not deleted, to `<scratch>/38v/void-heldout/`.
The queue now strips punctuation from the word, and the file has `skip` alone on its first line. No line or read in this
README uses those rows.

## 3. b1, the 1 s turn: Pd against Ad, and P against A0 (`out/bench-b1.out`, `out/bench-b1-P.out`) [M]

*Balance falls of 36 steer rides per stance (inside the steer / after the release). H is the paired heading toward the
steer from tS 1.0 (median; pairs; up/down).*

| arm vs base | tall | Compress | Crouch | Compress H by tS 2.5 | the run-on | lost / gained |
| --- | --- | --- | --- | --- | --- | --- |
| Ad (dry) | 0/10 | 0/8 | 0/8 | — | — | — |
| Pd vs Ad | = (row for row) | 1/9 (10) | = | +2.82° (22; 22/0) | +1.34° | 2 / 1 |
| PRd vs Ad | = | 1/9 (10) | = | +2.82° (22; 22/0) | +1.34° | 2 / 1 |
| A0 (braced) | 0/13 | 0/9 | 0/6 | — | — | — |
| P vs A0 (composed) | = | 0/7 (7) | = | +4.28° (23; 23/0) | +1.37° | 0 / 2 |

- **The lost rides** (`out/lost-b1-Pd.out`):
  - `big:s1:w6:compress:left` lasts with Ad and falls with Pd at 4.40 s. It turns further and leans over: at tS 2.0–2.25
    the bank is 39–47° against 31–39°, and the rider's moment is 107–114 N·m against 87–100.
  - `big:s3:w6:compress:left` lasts with Ad and falls with Pd at 2.35 s. Its lowest reserve is 0.04 against 0.16.
  - Gained: `big:s2:w16:compress:right` (a wave fall at 4.00 s with Ad).
- **By side** (`out/sides-b1.out`):
  - Left: falls 3 → 5, two lost, H by tS 2.5 +2.69° (10 of 10 up).
  - Right: falls 5 → 5, one gained, H by tS 2.5 +4.06° (12 of 12 up).
  - On the dry legs, U2d (the sink and the pace) also lost left turns on w6 (3.8u).

**The lean he asked for, Compress, Pd against Ad** (P against A0 in brackets):

| after the onset | the body's bank | the rail |
| --- | --- | --- |
| +0.25 s | +3.83° (4.2 → 8.1; 30 up, 0 down) [+3.85°] | +1.64° (1.6 → 3.3) [+1.63°] |
| +0.5 s | +5.17° (10.6 → 16.0; 30 up, 0 down) [+5.22°] | +4.54° (6.6 → 10.3) [+4.52°] |
| +1.0 s | +2.33° (21 up, 6 down) [+2.37°] | +2.40° [+1.56°] |
| the steer's peak (tS 1.0–2.0) | the greatest bank +1.99° (26.7 → 28.8) [+0.69°] | at that frame +1.60°; the greatest rail +2.07° (20.4 → 26.1) [+0.62°] |

- **The wrong way, tS 1.0–1.3:**
  - Pd: the least yaw rate toward the steer is −13.8 → −21.8 deg/s (paired −8.95; 30 of 36 down).
  - Pd: the least heading is −2.1° → −3.8°.
  - P: −12.5 → −22.0 deg/s.
- **The doubled pace binds** for 0.283 s (the median, on every arm).
- **Rule 9, Pd against Ad on b1:**
  - line 1 missed (10 > 9);
  - line 2 met (+2.82°);
  - line 3 missed (2 lost);
  - line 4 missed on the bench's groups (Compress 8 → 10).
  - The held-out gate is therefore `skip`.
- **P against A0 on the bench, by composition:** it meets all four bench lines (7 ≤ 9, +4.28°, 0 lost, no group worse).

## 4. b2, the 2 s turn (`out/bench-b2.out`) [M]

| arm vs base | tall | Compress | Crouch | Compress H by tS 2.5 / 3.0 | the run-on | lost / gained |
| --- | --- | --- | --- | --- | --- | --- |
| Ad | 10/10 (20) | 9/10 (19) | 10/9 (19) | — | — | — |
| Pd vs Ad | = | 10/8 (18) | = | +3.07° (20; 20/0) / +2.44° (17; 14/3) | −1.61° (12; 5/7) | 0 / 1 |
| PRd vs Ad | = | 10/8 (18) | = | the same | the same | 0 / 1 |

- By rule 9's lines (line 1's bar is b1's 9): line 1 missed (18; Ad 19); lines 2, 3 and 4 met.
- By tS 4.0 the gain is gone: −0.65° (10; 4 up, 6 down).
- The lean in Compress is the same as on b1 up to +1.0 s. At the steer's peak (tS 1.0–3.0) the greatest bank is +1.04°
  (42.8 → 43.9) and the greatest rail +1.95° (34.5 → 37.1).

## 5. The reversal bench, Compress (`out/rev-*.out`, `out/rev-*-lost.out`) [M]

*Big seeds 1–3, 36 Compress reversal rides stood per arm. "H +1.0" is the paired new-way heading 1 s after the reversal.
Tall and Crouch are row for row the base in every arm.*

| bench | pair | balance falls (hold) | lasting (lost, gained) | H +1.0 (n; up/down) | old-way gain | R1 R2 R3 |
| --- | --- | --- | --- | --- | --- | --- |
| b1 | Rd − Ad (= 3.8t) | 9 → 6 | 15 → 18 (0, 3) | +15.08° (19; 19/0) | +0.90° | — |
| b1 | Pd − Ad | 9 → 9 | 15 → 15 (1, 1) | −2.66° (19; 7/12) | 0.00° | — |
| b1 | PRd − Ad | 9 → 7 | 15 → 17 (0, 2) | +12.75° (19; 19/0) | +0.57° | — |
| b1 | **PRd − Rd** | **6 → 7** | **18 → 17 (1, 0)** | **−0.02° (20; 10/10)** | 0.00° | **✗ ✗ ✗** |
| b2 | Rd − Ad (= 3.8t) | 19 → 19 | 3 → 3 | +20.67° (14; 14/0) | +2.20° | — |
| b2 | Pd − Ad | 19 → 19 | 3 → 3 | +8.15° (11; 6/5) | 0.00° | — |
| b2 | PRd − Ad | 19 → 19 | 3 → 3 | +24.23° (11; 11/0) | 0.00° | — |
| b2 | **PRd − Rd** | **19 → 19** | **3 → 3 (0, 0)** | **+1.46° (11; 6/5)** | −1.52° | **✓ ✓ ✓** |

- **b1, PRd against Rd** (`out/rev-b1-lost.out`):
  - `big:s3:w6:compress:rev` lasts with Rd and falls with PRd 0.58 s after the reversal. This is the same wave and left
    turn that Pd loses on the single-turn bench.
  - `big:s1:w5:compress:revR` falls before the reversal (1.98 s against 2.15 s), during the quick entry itself.
  - `big:s2:w12:compress:rev` is a wave fall 1.2 s sooner.
- [M] The read-out: V2 fires on all 27 Compress reversals that are up at the reversal, as in Rd (the sink to 0.375 m, the
  pace doubled). The entry's pace has ended by then (the unit test, and `ep.pc` is 0 from the reversal's frame on).
- [I] The pair loses on b1 through the board's state at the reversal, not through any overlap of the two actions. The
  quick entry changes the first turn, and with it which rides V2 then saves. 3.8s read V2 with D1 the same way.

**His way reversed** (`out/hwrev-*.out`, `hisway:rev|revR`, hold 8; the paired new-way heading at +1.0 s; balance falls 0.25 s
or more sooner):

| read | PRd − Rd: balance falls | lost | H +1.0 | sooner | R1 R2 R3 | PRd − Ad: H +1.0 | Pd − Ad: H +1.0 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Medium, 1 s | 14 → 15 | 0 | +2.18° (16; 11/5) | 7 | ✓ ✗ ✓ | +12.23° | +1.70° |
| Medium, 2 s | 14 → 15 | 0 | −1.85° (7; 3/4) | 3 | ✗ ✗ ✓ | +35.4° | −4.52° |
| Big, 1 s | 19 → 20 | 1 | −0.02° (20; 10/10) | 3 | ✗ ✗ ✗ | +12.75° | −2.66° |
| Big, 2 s | 22 → 22 | 0 | +1.46° (11; 6/5) | 7 | ✓ ✓ ✓ | +24.2° | +8.15° |

- [I] On Big waves his way's reversal headings equal the Compress reversal bench's to the hundredth (−0.02° on 20 pairs;
  +1.46° on 11). His way releases the trim once the board passes 4.4 m/s, which a Big wave always gives, so for the first
  seconds his way is Compress.
- [M] Against Rd, PRd's sooner balance falls are 3–7 per read. Some come within 0.4 s of the reversal at 5–8.5 m/s (Big 2 s:
  `s1:w6:revR`, `s2:w6:rev`, `s2:w6:revR`).

## 6. m8, his way, and rule 5 (`out/hisway-m8.out`, `out/bench-m8.out`) [M]

*26 steered rides per arm (`hisway:left|right`), hold 8 s. The unsteered `hisway` and the twin are Ad's, row for row.*

| arm vs base | balance falls (by 5 s) | lost / gained | sooner balance falls at ≥ 3 m/s | sooner below 3 m/s | later | H by tS 2.5 |
| --- | --- | --- | --- | --- | --- | --- |
| Ad | 14 (7) | — | — | — | — | — |
| Pd, PRd | 15 (11) | 0 / 0 | **2** (3.2, 7.4 m/s) | 2 (2.2, 2.7 m/s) | 1 | +3.16° (17; 16 up) |

- The sooner falls are:
  - `med:s2:w6:hisway:left`: 5.50 → 4.87 s;
  - `med:s3:w6:hisway:left`: 5.20 → 2.12 s;
  - `med:s3:w12:hisway:left`: 6.52 → 5.60 s;
  - `med:s3:w6:hisway:right`: 5.55 → 4.98 s.
- 3.8u's U3 on braced legs (the same pace) had 5 sooner falls at ≥ 3 m/s.
- The lean on m8, Pd against Ad: +3.45° at +0.25 s, +5.05° at +0.5 s (9.7 → 15.4), +2.17° at +1.0 s. The greatest bank in the
  steer is +5.07° (18.5 → 22.7). The wrong way is −16.2 → −25.7 deg/s.

## 7. The read of U3's sooner Medium falls (`out/u3read.out`, `out/u3read-Pd.out`; REGISTRATION.md §6) [M, the class by the registered rule]

**U3 against A0 (3.8u's rows), 7 sooner balance falls: all 7 classed after the release.**
- **In the steer, the body is not further ahead of its pull. It is ahead for less time.**
  - Ahead of the force line by more than 2°: 0.42 → 0.28 s, 0.52 → 0.27, 0.42 → 0.35, 0.38 → 0.32, 0.47 → 0.48, 0.38 → 0.37
    and 0.50 → 0.40 s.
  - The turn's pull builds with the faster lean: at tS 1.5 the force line is 14–20° against −5 to 5° on the s2 rides.
  - The lowest reserve over tS 1.0–2.0 is within 0.05 of A0's on every ride.
- **At the release (tS 2.0):**
  - The board has turned 2–7° further.
  - The body's bank is about the same (0.5–3° less).
  - The speed is 0.03–0.32 m/s lower.
  - The rider's moment is lower on four of the rides (9–17 N·m against 21–28).
- **After the release:**
  - The board swings back the other way harder. At tS 2.5 the force line is −31°, −30°, −18° and −34° against −21°, −19°,
    −14° and −12° on the four s2 rides.
  - On the s2 rides, the moment at tS 2.5 points the other way: +24 against −15 N·m, and +17 against −12.
  - The falls come 1.5–3.0 s after the release, at 2.2–5.6 m/s.
- [I] **The path starts after the release.** The quicker entry turns the board further by the release. Letting go of a
  board turning faster sends it back harder, and the rider, now outside the swing, falls on the slowing board. The
  September study's force line, "a body that leans faster than its turn pulls falls in", is not what happens here. The
  doubled pace binds for only 0.28 s, and the pull keeps up.
- **Pd against Ad (this round), 4 sooner falls: all 4 classed after the release.** One, `med:s3:w6:hisway:left`, nearly
  meets the entry test. Its reserve falls to 0.025 by tS 2.0 (Ad 0.457), with the bank 30.7° against 18.1° and the moment
  107 against 69 N·m. But its time ahead of the pull is not longer (0.48 against 0.50 s), so it is classed after the
  release by the rule. [I] It goes over at the end of the steer, with the bank past the turn: the over-lean after the
  turn that 3.6u's B, 3.8d's M and 3.8u's U2 showed.
- **For the next design** [I]: the cost of the quick entry is in the return, not in the entry. A design that keeps the quick
  lean-in would need the release of a faster-turning board handled, for example by the run-on kept and the return paced to
  the board's swing. 3.8i's E-pace2/E-pace4 and 3.6p tried a faster return and lost the run-on, so a faster return is not
  the answer.

## 8. P on held-out seeds, and P's full report (the coordinator's ruling, REGISTRATION.md §9)

**Held-out Big seeds 4–5, P against A0, both on the same water** (`out/held-b1-P.out`, `out/held-b2-P.out`,
`out/held-lost-b1-P.out`) [M]. Labels for seeds 4–5 come from `tools/label_py.py`, which is `ride.py`'s copy of the report's
cause rule. The report's own job list holds seeds 1–3 only. Checked first: 702 of 702 rides on seeds 1–3 are labelled as the
report labels them (`out/label-h.out`).

| bench | tall | Compress (of 14 stood) | Crouch | Compress H by tS 2.5 | lost / gained | lines 1 2 3 (4 on the bench) |
| --- | --- | --- | --- | --- | --- | --- |
| b1 | = | 2 → 3 | = | +3.45° (10; 9/1) | 1 / 0 | ✓ (≤ 3) ✓ ✗ (✗) |
| b2 | = | 11 → 11 | = | +3.33° (10; 9/1) | 0 / 0 | ✗ (base 11) ✓ ✓ (✓) |

- The lost ride is `big:s4:w3:compress:left`. It lasts with A0, whose lowest reserve was already 0.06 at tS 1.93, and falls with
  P at 2.68 s. With P it is flat at the release (rail −0.2° against 20.6° at tS 2.0). It then rolls hard onto its rail (56.8°
  against 27.2° at tS 2.25), with a moment of 72 against 32 N·m.
- The lean on seeds 4–5 is the same as on seeds 1–3: +4.2° at +0.25 s and +5.5° at +0.5 s (8.6 → 15.2). The wrong way is
  −14.6 → −24.4 deg/s.
- Controls: P = A0 before tS 1.0 (18,900 rows on each bench) and off Compress (64,099 and 64,620 rows).

**P's full stability report against the braced baseline** (`out/full-P-against-baseline.out`, `out/full-P-cmp.out`;
14:42–15:40 UTC, `--jobs 2`) [M]:

| group | balance falls (P / baseline) | lasted 5 s |
| --- | --- | --- |
| tw-catch | 11 / 11 | 2 / 2 |
| tw-ride | 13 / 13 | 0 / 0 |
| med | 16 / 16 | 6 / 6 |
| big | 50 / 52 | 55 / 53 |

- **Line 4 is met:** no group has more balance falls.
- **193 of 227 rides are identical to the baseline** on every field. The 34 that differ are all Compress rides, and each of
  the 42 Compress rides is identical to 3.8u's full report for U3 (`<scratch>/38u/full-U3`) on every field. So the report is
  U3's in Compress and today's elsewhere, as the composition says.
- **Regressions: 3.** Each is a Compress balance fall that comes sooner, and each comes after the release:
  - `big:s2:w10:compress:left`: 3.77 → 3.02 s. This is the b1 bench ride above.
  - `tw-catch:compress:right`: 4.28 → 3.88 s. The stick is released at 2.0 s, and the fall comes 1.9 s later.
  - `tw-ride:compress:right`: 4.82 → 4.03 s. The fall comes 2.0 s after the release.
  - [I] These are the same path as the sooner Medium falls in §7.
- **Improvements: 5**, among them two lasting rides gained: `big:s3:w6:compress:left` and `big:s3:w13:compress:right`.
- [I] By rule 9, P meets lines 1, 2 and 4 on seeds 1–3, line 4 on the report, and lines 1–2 on the held-out seeds. It misses
  line 3 there by one ride. Rule 5 is its own: on m8, P is U3 (his way is Compress), with 5 sooner balance falls at 3 m/s or
  more (3.8u).

## 9. Controls

| control | result |
| --- | --- |
| C1: the quick report, every switch off, against the braced baseline | 26 of 26 identical on every field; 0 regressions (`out/quick-cmp.out`) [M] |
| C2: each arm = its base before tS 1.0 | b1 48,558, b2 48,558, m8 11,334, the reversal bench 37,772 (b1) and 37,772 (b2), his way reversed Medium 7,556 and Big 10,800 rows per stick: all equal [M] |
| C3: Rd = Ad on b1 and b2 (seed 1); PRd = Pd on b1, b2, m8 | 53,246 and 51,775; 178,505, 176,977 and 42,609 rows equal [M] |
| C4: P (seed 1) = U3 in Compress + A0 elsewhere; Pd = Ad off Compress | 52,383 rows equal; b1 140,864 and b2 142,047 (tall, Crouch, straight, twin); reversal bench tall and Crouch 75,258 (b1) and 66,052 (b2) for Pd and PRd; `compress:left` PRd = Pd (18,271 and 16,715) [M] |
| C5: the references | Ad b1, b2, m8 seed 1 = 3.8u's A0d (53,246; 51,775; 9,214); the reversal bench seed 1 Ad = 3.8o's dry (37,960; 33,077), Rd = 3.8t's Cd (37,870; 32,642); his way reversed Medium seed 1 Ad = 3.8s's A0d (5,886; 5,311), Rd = 3.8t's Cd (5,991; 5,346): all equal [M] |
| C6: the Canyon byte check (3,600 steps, 14:21–14:26 UTC) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: the reference (`out/byte-check.out`) [M] |
| C7: `tsc -b`; the touched suites | clean; 10 physics files 390 passed and 8 expected fails (`out/vitest-physics.out`); 4 wave files 158 passed (`out/vitest-wave.out`, 98 min under load) [M] |

"Equal" means every `f`, `o`, `w`, `b` and `r` row on every field, except the read-outs `ep`, `rv` and `bf`.

## 10. Predictions against results

| prediction | result |
| --- | --- |
| Q1: Pd b1 Compress 6–9 falls, +2 to +5° with ≥ 18 pairs up (p 0.65); line 3 met (p 0.45) | 10 falls ✗; +2.82°, 22 of 22 ✓; 2 lost ✗ |
| Q2: Pd meets lines 1–3 on b1 (p 0.4); b2 +2 to +5° (p 0.6) | ✗; +3.07° ✓ |
| Q3: PRd = Pd row for row on b1, b2, m8 (p 0.95) | ✓ |
| Q4: PRd vs Rd Compress H +1.0 within ±3° (p 0.6); R1–R3 met on b1 (p 0.4) | −0.02° and +1.46° ✓; b1 ✗ (all three), b2 ✓ |
| Q5: Pd brings 3–6 sooner falls at ≥ 3 m/s on m8 (p 0.7) | 2 ✗ (2 more below 3 m/s) |
| Q6: most U3 sooner falls classed after the release (p 0.6) | 7 of 7 ✓ |

## 11. For Vicente

- You asked for a quicker turn, with him leaning in to cut the wave. This round makes him lean in twice as fast when you start
  a turn in Compress, and nowhere else.
- He does lean in sooner: about 5° more after half a second, and the board goes on its rail sooner. The turn is about 3°
  further after a second and a half.
- With the dry legs it falls more: 10 falls in 36 Compress turns instead of 8, and two left turns that used to last now fall.
  So it does not pass your rule.
- With the legs you ride today (braced), the same switch did better: 7 falls instead of 9, nothing lost. On new waves it turned further again, but one left turn that used to last now falls.
- Together with the faster reverse turn, the quick lean-in takes back a little of what the reverse turn gained on the short
  reverse. On the long reverse it is the same.
- On your own way of riding, a few falls come sooner, all after you let go of the turn, not as you start it.
- Nothing changes in the game unless the switches are on.

## 12. The edits How the Surfer Moves needs (the page lives on `claude/ride-everything`)

1. **The switches list:** the `?entryPace` item already names `=pace-compress` (3.8v). Add: "With the dry legs it turns
   Compress about 3° further but falls more (10 against 8 of 36 on the 1 s turn, two left turns lost). With the braced legs
   it is 3.8u's pace-only result in Compress (7 against 9, none lost)." On new waves (Big seeds 4–5) P turns +3.3–3.5° further and loses one left turn on the 1 s turn; its full report has 3 regressions, all Compress falls after the release.
2. **The 3.8u item (line 1054):** replace "With today's braced legs it is being checked on new waves" with "With the braced
   legs it turns about 3.4° further on new waves too, but one left turn of 14 that lasted now falls; its full report has no
   group worse and 3 Compress falls that come sooner after you let go."
3. **The reverse turn (3.8t's item, line 1045):** add "3.8v: with the quick lean-in on as well, the short reverse loses
   what the lean-in costs (one ride more falls of 36, the reverse's extra turn unchanged); the long reverse is unchanged."
4. **`prepareBank()` (the lean's pace):** add one sentence: "3.8v: the sooner falls the doubled entry pace brings on his
   way come after the release (the board swings back harder), not at the entry."
5. **"What is open":** after the 3.8u line, add "**3.8v**: the quick lean-in in Compress only. With the dry legs it fails
   (more falls); with the braced legs it is the best Compress entry so far. Together with the faster reverse turn it costs
   one ride on the short reverse."
- No function or line the page names moves. The numbers it quotes for 3.8u and 3.8t are not measured again; they are
  reproduced (§9, C5).

## 13. What is his to decide, and the coordinator's

- **The legs.** The quick lean-in helps on the braced legs and hurts on the dry legs (§3). The dry legs' default (3.8j)
  is his, and so is which legs a ride build carries.
- **Rule 5.** His way's sooner falls after the release (2 at ≥ 3 m/s on m8; 3–7 per read on his way reversed) are his to
  read, with "Physics decides" for those below 3 m/s.
- **Whether to ride PRd.** It fails the pair's lines on the short reverse. Rd alone remains the reverse-turn candidate.
  P (braced) is the best entry so far. It holds the turn on new waves and its report has no group worse, but it loses one
  lasting left turn on the held-out seeds, and its sooner falls after the release are his to read under rule 5 (§8).

## 14. What is not done

- Pd's and PRd's held-out seeds (the gate is closed; the rows the gate let through are unread, §2).
- PRd's full report (dropped by the coordinator's ruling).
- Pd's full report (not registered as run; PRd = Pd wherever there is no reversal).
- The cause of the dry legs' flip on `w6` left turns is not measured; there is no ledger of the board's roll by source.
- The two test-wave regressions of P's full report (`tw-catch|tw-ride:compress:right`) are read only by their timing (falls about 1.9 s after the release); no ledger was read.

## 15. Where everything is

- **This folder:** `BRIEF.md`, `REGISTRATION.md`, `README.md`, `jobs.txt`, `tools/`, `out/` (every reader's output).
- **Scratch** (`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38v/`):
  - `runs/{b1,b2,m8}/{Ad,Pd,PRd,Rd,P}/`;
  - `runs/r/{b1,b2}/{Ad,Rd,Pd,PRd}/`;
  - `runs/w/{hw1,hw2}/{Ad,Rd,Pd,PRd}/`;
  - `runs/h/{b1,b2}/{A0,P}/` (seeds 4–5);
  - `ref/` (the reused rows, linked);
  - `read/` (the read folders);
  - `full-P/`, `rep/quick-off/`, `byte/`, `void-heldout/` (unread), `queue*.log`.
- **Recompute:** `zsh tools/read_all.sh ctl-b1 b1 ctl-m8 m8 ctl-r r ctl-w w ctl-b2 b2 h full quick`.

## 16. The coordinator's review

*Claude Opus 5.5, coordinator, surfer track, 2026-12-03, written from 15:44 UTC. My readers are in*
*`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38v-review/`.*

**Verdict: no arm passes.** P, the braced legs with `?entryPace=pace-compress`, comes nearest. It meets lines 1, 2 and 4 on
seeds 1–3 and in its full report. On the held-out seeds it misses line 3 by one ride. Rule 5 on his way on Medium waves is his
call.

### 16.1 What I checked with my own readers

**`spot.py` (b1, seed 1, every `f`, `o`, `w`, `b` and `r` field but the read-outs).** Each of these has 0 differing rows:
- PRd = Pd (52,972 rows);
- Rd = Ad (53,246);
- Pd = Ad off Compress (35,749);
- P = 3.8u's U3 in Compress (17,017) and A0 elsewhere (35,366);
- Ad = 3.8u's A0d (53,246).

In Compress, Pd differs from Ad on 6,857 of 17,527 rows, as it should.

**`r38v_b1.py` (b1, seeds 1–3, PRd = Pd against Ad).**
- Falls 10/10/8 against 10/8/8.
- Lost: `s1:w6` and `s3:w6` `compress:left`. Gained: `s2:w16:compress:right`.
- Compress H by tS 2.5: +2.82° (22 pairs, 22 up); the run-on +1.34°.
- The body +3.83° at +0.25 s and +5.17° at +0.5 s.
- The wrong way: −11.25 deg/s paired.

**`r38v_h.py` (held-out seeds 4–5, P against A0).**
- The labels (`tools/label_py.py`) agree with the probe's own summary rows on fell or not, on 261 of 261 rides in each of the
  four folders.
- b1:
  - Compress falls 2 → 3; tall and Crouch unchanged;
  - lost `big:s4:w3:compress:left`, gained none;
  - H by tS 2.5 +3.45° (10 pairs; 9 up, 1 down).
- b2: falls 11 → 11, none lost, +3.33° (10 pairs; 9 up, 1 down).
- No ride outside Compress changes fate.

**`full38v.py` (P's full report against `claude/braced-baseline`'s `baseline-full.json`).**
- Big balance falls 50 against 52; Medium and the test wave equal. So line 4 is met.
- The 34 rides that differ are all Compress rides.
- All 42 Compress rides equal 3.8u's full-U3 in every field.
- 3 regressions, by the inclusive rule, all Compress falls that come sooner:
  - `big:s2:w10:compress:left` (3.77 → 3.02 s);
  - `tw-catch:compress:right` (4.28 → 3.88);
  - `tw-ride:compress:right` (4.82 → 4.03).
- 2 lasting rides gained: `big:s3:w6:compress:left` and `big:s3:w13:compress:right`.

**Not read again by me.** These stand as the builder's reads:
- the reversal bench and his way reversed (§5);
- m8 for Pd (§6);
- the class of U3's sooner Medium falls (§7, by the registered rule).

### 16.2 The incident

From 14:21 to 14:41 UTC the queue ran the dropped dry held-out jobs, because it read a gate file that began "skip:" as "go".
- The builder found it, stopped them, and moved their partial rows unread to `38v/void-heldout/`, with nothing deleted.
- The gate word is now alone on its first line, and the queue strips punctuation from it.
- No result here uses those rows.
- It cost about 20 minutes of the machine.

### 16.3 What I take from it

1. **The braced legs and the dry legs disagree on the entry pace.** [M]
   - On the braced legs, the doubled pace in Compress turns 3.3–4.3° further, on seeds 1–3 and on new waves, with Big falls
     equal or fewer.
   - On the dry legs it turns about as much, but costs the two w6 left turns.
   - [I] The case is one ride flipping each way, so the cause is a property of those turns, not a general cost.
2. **The faster entry's cost comes after the release.** [M by the registered rule]
   - The body is not ahead of its pull during the steer.
   - The board has turned further by the release, and then swings back harder.
   - [I] This is the same exit failure as every faster turn so far (3.6u's B, 3.8d's M, 3.8m's grip, U2's left turns). The next
     round measures that swing back rather than designing another entry.
3. **On the dry legs, the two switches do not add up on the 1 s reversal** (the builder's read): the entry's extra turn costs the
   reversal its new-way gain.
   - [I] For his ride they are offered as separate addresses, not together.

### 16.4 For Vicente

Nothing is served.
- **The ride list keeps the faster reverse turn with the dry legs first.**
- **Added for feel, if he asks:** the quicker lean-in on today's braced legs, at his address + `&entryPace=pace-compress`.
  - It nearly passes: about 3–4° more turn in Compress, with no more falls on Big waves in the full report.
  - On new waves it lost one ride that was already close to falling.
  - On his own way on Medium waves, falls come sooner after he lets go.
- **One server built from `claude/quick-lean` carries every address on the list.** Rd there equals 3.8t's Cd, per the builder's
  seed-1 controls, which I did not re-run.

— Claude (*coordinator, surfer track*), 2026-12-03
