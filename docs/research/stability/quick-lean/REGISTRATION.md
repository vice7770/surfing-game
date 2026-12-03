# 3.8v registration: the quick lean-in in Compress, with the faster reverse turn, as one ride build

*The builder (Claude Opus 5.5), surfer track, 2026-12-03, written from 12:45 UTC and pushed before any Canyon row of this
round (the push's commit is in the README's header). Brief: `BRIEF.md` (`8e5e0942`). Branch `claude/quick-lean` from
`claude/reverse-deep` `940c8a0d`. The build: `02611e6c` (the merge of 3.8u's `e7e64fe5` and `?entryPace=pace-compress`).*

## 0. What had been read and run when this was written

- **Read:** the brief; 3.8u's brief, registration, README draft (`claude/entry-pace` `81579394`) and tools; 3.8t's README with
  its review and tools; 3.8s's README, `design.py`, `reverse.py`, `ride.py`, `hisway.py`; the project's `CLAUDE.md`;
  `docs/research/lean-in-study.md` (`origin/claude/ride-everything`).
- **Run:** `tsc -b` (clean); `entryPace.test.ts` and `reverseDip.test.ts`, 22 of 22 (13 and 9). The other touched suites are
  running. No game process of this round has run; no Canyon row of it exists.

## 1. The build (`02611e6c`)

- **The merge.** 3.8u's switch commit `e7e64fe5` merged onto `940c8a0d` (both from `6c26edca`). Three conflicts, all in the
  option types (`AttachedRiderOptions`, `RideSessionOptions`, `SurfZoneConfig`): each keeps 3.8t's `reverseDip` values and adds
  3.8u's `entryPace`. The rider's code paths merged without conflict: 3.8u's trigger, pace and sink sit beside 3.8r's.
- **`?entryPace=pace-compress`.** U3's doubled pace without the sink (`epSink` false), with U2's gate (`epCompressOnly`: an
  onset acts only with `compress > 0 && crouch <= 0`). Off by default; `main.ts` already pins `entryPace` off online;
  `scripts/stability-ride.ts` already carries it. Nothing else in the rider changes.
- **Unit tests** (`entryPace.test.ts`, the 3.8v block, 6 tests): the value parses and is pinned off online; every tall, crouch,
  Snap and straight ride (turn, `rev`, `revR`) is today's frame for frame, nothing fires; in Compress it equals U3 (`pace`)
  frame for frame and read-out for read-out (turn, `rev`, `revR`), with no sink; one onset per reversal ride, the doubled
  pace ended from the reversal's frame on; **with both switches on** (`pace-compress` + `sink-pace-compress`): never both
  paces on one frame, the entry's pace never from the reversal's frame on, V2's pace and sink never before it, the ride equal to
  the entry alone up to the reversal and different after it; a single Compress turn equals the entry alone; every other
  stance's ride is today's.

## 2. The arms (his address with the braced legs, `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`)

| arm | address additions |
| --- | --- |
| Ad | `&deckHollow=dry` |
| Pd | Ad + `&entryPace=pace-compress` |
| Rd | Ad + `&reverseDip=sink-pace-compress` |
| PRd | Ad + both |
| P | braced + `&entryPace=pace-compress` |

Probe: 3.8u's `../entry-pace/entry-probe.ts` (merged here; `ep` and `rv` read-outs), bundle `<scratch>/38v/bin/entry-probe.mjs`
built from `02611e6c`; organic, `PERIODS=12`.

## 3. The benches and the reused rows (`jobs.txt`, one queue, `tools/queue.py`: at most 4 of mine, none started at 8 or more machine-wide; caps re-read from `<scratch>/38v/caps`)

In the brief's order:
1. **b1** (Canyon Big seeds 1–3, single turns, the stick 1 s, hold 5): Pd and PRd on every seed; on seed 1 the controls Ad, Rd, P.
2. **m8** (Canyon B Medium seeds 1–3, `hisway:left|right`, `hisway`, twin, hold 8): Pd and PRd; Ad on seed 1.
3. **The reversal bench** (`none|compress|crouch:rev|revR`, `compress:left`, twin; Big seeds 1–3; b1 1 s each way hold 5, b2
   2 s hold 6): Pd and PRd; Ad and Rd on seed 1. **His way reversed** (`hisway:rev|revR`, twin; hw1 1 s, hw2 2 s, hold 8;
   Medium then Big seeds 1–3): Pd and PRd; Ad and Rd on Medium seed 1.
4. **b2** (as b1, the stick 2 s, hold 6): Pd and PRd; Ad and Rd on seed 1.
5. The Canyon byte check.
6. **Held-out Big seeds 4–5**, only if Pd meets rule 9's lines 1–3 on b1 against Ad (a gate file `<scratch>/38v/gate-heldout`
   holds `go` or `skip`, written once b1 is read): b1 and b2 single turns (Ad, Pd, PRd) and the reversal bench (Pd, PRd; Ad and
   Rd re-run on seed 4).
7. **PRd's full stability report** (`--mode full --jobs 2`, `tools/controls.sh`). Pd's full report only if time allows (the
   report has no reversal ride, so PRd's is Pd's by construction where the benches show PRd = Pd row for row).

**References (linked under `<scratch>/38v/ref/`), each used only if its control on the named seed is equal row for row:**

| reference | rows | control |
| --- | --- | --- |
| Ad on b1, b2, m8 | 3.8u's A0d (`38u/runs/{b1,b2,m8}/A0d`) | my Ad on seed 1 of each |
| Ad on the reversal bench | 3.8o's dry (seeds 1–3), 3.8s's held-out A0d (seeds 4–5) | my Ad on seed 1 (and seed 4 if held-out runs) |
| Rd on the reversal bench | 3.8t's Cd (seeds 1–5) | my Rd on seed 1 (and seed 4) |
| Ad, Rd on his way reversed | 3.8s's A0d, 3.8t's Cd (`w/{hw1,hw2}`) | my Ad and Rd on Medium seed 1 |
| P's composition | 3.8u's U3 (Compress rides) and A0 (the rest), b1 | my P on seed 1 |

"Equal" is every `f`, `o`, `w`, `b` and `r` row on every field but the read-outs `ep`, `rv`, `bf` (`tools/same.py`,
`tools/compose.py`). Any control that differs is reported, and its reference is not used (the arm is then re-run on every seed).

## 4. The reads

- **Single turns** (`tools/bench.py`, 3.8u's, labels by the report's own cause rule via `tools/label.sh`): per stance, balance
  falls inside / after the release (b1 REL 2.0, b2 3.0); H, the heading toward the steer from tS 1.0, paired, by tS 2.5 (and
  3.0 on b2), REL, REL + 0.5; the run-on H(REL + 0.5) − H(REL); lasting rides lost and gained.
- **The lean he asked for, Compress** (added to `bench.py` before any row): the body's bank and the rail toward the steer at
  +0.25, +0.5 and +1.0 s after the onset, paired; **at the steer's peak**: the greatest body bank toward the steer over
  tS 1.0–REL and the rail on that frame, and the greatest rail over the same frames, paired; **the wrong way**: the least
  yaw rate toward the steer over tS 1.0–1.3 and the least H over the same frames, paired.
- **The reversal bench** (`tools/rdesign.py`, 3.8s's `design.py`): per stance, balance falls within the hold, lasting, lost and
  gained, the heading the new way at +0.25, +0.5, +1.0 s after the reversal (paired), the old-way gain. His way reversed:
  `tools/hisway_rev.py` and `hisway_sym.py` (3.8s's).
- **m8** (`tools/hisway.py`, 3.8u's): per steered ride the fall, its cause and the board's speed 0.25 s before it.

## 5. The lines (registered before any row)

**Rule 9, Pd against Ad on b1** (seeds 1–3):
1. at most 9 balance falls on the 36 Big Compress turns;
2. Compress H by tS 2.5 paired median ≥ 0 (the run-on is inside it: the release is at tS 2.0);
3. no ride that lasts with Ad falls with Pd, in any stance;
4. no group worse: the bench's stance groups and straight rides; and PRd's full report (= Pd's, §3.7) against 3.8j's full
   report with the dry legs (`<scratch>/38j/full-dry`), no group with more balance falls. Also read against the braced
   baseline (`baseline-full.json`) and reported, not a line.

b2 is read by the same four lines with line 1's bar of 9 (b1's), H by tS 2.5 and 3.0 beside each other.

**The two switches together:**
- **PRd against Rd on the reversal bench** (b1 and b2, seeds 1–3, each stance; and his way reversed, hw1 and hw2, Medium and
  Big): R1 the heading the new way at +1.0 s, paired median ≥ 0; R2 balance falls within the hold, PRd ≤ Rd; R3 no ride that
  lasts with Rd falls with PRd.
- **PRd against Pd on b1 and b2:** none worse: per stance balance falls ≤, Compress H by tS 2.5 paired median ≥ 0, no
  lasting ride lost. (Expected row for row equal: neither bench has a reversal.)

**Held-out** (if run): Pd against Ad by lines 1–3 on b1 and b2 seeds 4–5 (line 1's bar scaled to the turns stood: at most
a quarter of the Compress turns, as 9 of 36); PRd against Rd by R1–R3 on the reversal bench seeds 4–5.

**Also reported, not lines:**
- **Rule 5 (his call):** on m8, Pd (and PRd) against Ad: every balance fall 0.25 s or more sooner than Ad's (or on a ride
  that lasts with Ad), with the board's speed `o.vS` 0.25 s before it; those at 3 m/s or more apart from those below.
- **Pd against Ad on the reversal bench** (what the quick entry does to a reversal ride), and **PRd against Ad**.
- **Arm P** against braced on b1 by composition (U3's Compress rows, A0's elsewhere), and the dry legs' effect: Pd − Ad
  beside P − A0 in Compress.

## 6. The read of U3's sooner Medium falls (3.8u's rows, no new runs)

On m8 (`38u/runs/m8/U3` against `A0`), for each balance fall 0.25 s or more sooner under U3 (3.8u's hisway.py list: five at
≥ 3 m/s, two below), I read the path to the fall (`tools/u3read.py`, written before it is run on these rows):
- **The force line** (the lean-in study): the lean at which the turn's pull balances the body, atan(vS · yaw rate / g), with
  the board's yaw rate `f.yaw` (rad/s) and its speed `o.vS`; "the body ahead of its pull" = bank toward the steer more than
  2° past it.
- **At the entry** when both: over tS 1.0–2.0 the U3 body is ahead of its pull at least 0.1 s longer than A0's on the same
  ride; and U3's lowest balance reserve (`f.res`) over tS 1.0–2.0 is at least 0.05 below A0's.
- **After the release** otherwise, with the bank, the rider's moment `pM` and the speed `vS` at the release (tS 2.0) and at
  +0.5 s, paired.
- Reported per ride, with the classification and the numbers behind it. This read is for the next design, not a line.

## 7. Controls

- C1: the quick report with every switch off, 26 of 26 identical to the braced baseline (`baseline-quick.json`).
- C2: each arm equals its base before the onset (tS 1.0), on every bench.
- C3: Rd = Ad row for row on b1 and b2 seed 1 (no reversal); PRd = Pd on b1, b2 and m8 (every seed).
- C4: P on b1 seed 1 = U3 on the Compress rides and A0 on every other ride; Pd = Ad on every tall, Crouch and straight ride.
- C5: the references of §3, each by its control.
- C6: the Canyon byte check at the reference (snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`).
- C7: `tsc -b` clean; the touched suites by path (`stabilityGains`, `AttachedRider`, `AttachedRider.deepCrouch`,
  `RideSession`, `predictiveBalance`, `PhysicalMode`, `boardFirst`, `reverseDip`, `entryPace`; `SurfZoneRunner`,
  `SurfZoneSimulation`).

## 8. Predictions (before any row)

Priors: U3 on braced b1 Compress: 7 falls against 9, +4.28° (23 of 23 up), no Compress ride lost; its tall losses are gone
by the gate. U2d (the sink + pace on dry) against A0d: 7 against 8, +0.12°, 3 lost. 3.8r/3.8t: V2d on the reversal bench
+15.1° (b1) / +20.7° (b2) at +1.0 s, falls 9 → 6 / 19 → 19.

- **Q1:** Pd b1 Compress: 6–9 balance falls (A0d 8), H by tS 2.5 +2 to +5° with at least 18 of the pairs up (p 0.65); line 3
  met (p 0.45): the dry legs moved three left-turn rides under U2d.
- **Q2:** Pd meets lines 1–3 on b1 (p 0.4); on b2 Compress +2 to +5° (p 0.6).
- **Q3:** PRd = Pd row for row on b1, b2 and m8 (p 0.95).
- **Q4:** On the reversal bench, PRd against Rd in Compress: the heading at +1.0 s within ±3° (p 0.6); R1–R3 all met on b1
  (p 0.4); the entry's wrong-way swing shows before the reversal and the reversal itself is V2's.
- **Q5:** Rule 5 on m8: Pd brings 3–6 sooner balance falls at ≥ 3 m/s (p 0.7), as U3 did (5).
- **Q6:** The U3 read: most sooner falls classed "after the release" (p 0.6), because U3's entry on his way turned no further
  (−0.08°) yet fell sooner.

## 9. The coordinator's ruling, about 13:36 UTC (registered by the builder at 13:34 UTC on the clock here, before any of its rows)

*The coordinator's ruling, relayed to the builder after the b1 read (`feece43a`); the builder records it and adds nothing to
it.*

- **Held-out gate:** Pd misses rule 9's lines 1 and 3 on b1 (10 Compress balance falls against Ad's 8; two lasting rides lost),
  so the gate file says `skip` and Pd's and PRd's held-out runs (§3.6) are dropped.
- **PRd's full report is dropped.** Pd fails lines 1 and 3, so line 4 cannot change the verdict.
- **Added: P on held-out Big seeds 4–5.** P (braced + `&entryPace=pace-compress`) against A0 (braced), b1 and b2 single
  turns, both arms on the same water in one process per bench and seed (`jobs.txt` §8). P meets lines 1–3 on b1 seeds 1–3 by
  composition (3.8u's U3 in Compress, A0 elsewhere: 7 against 9, +4.28°, none lost), which is the gate 3.8u registered for
  its own held-out run. Read by lines 1–3 against A0, with line 1's bar scaled as §5 (a quarter of the Compress turns stood).
- **Added: P's full stability report** (`--mode full --jobs 2`, `tools/controls.sh full-P`) against the braced baseline
  (`baseline-full.json`), as P's line 4: no group with more balance falls; the report's own regressions listed.
- **Kept as registered:** m8, the reversal bench and his way reversed (with the Ad and Rd reference controls), b2 and the
  byte check.
- **Caps:** at most 4 game processes; 6 once 3.8u's full reports end, never at 8 or more machine-wide.
- **The README keeps Pd and P apart:** the dry legs flip the entry pace's result.
