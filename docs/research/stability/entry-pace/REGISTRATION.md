# 3.8u registration: the turn's entry through the body (the half sink with the faster lean, at the stick's onset)

*The builder (Claude Opus 5.5), surfer track, 2026-12-03, written from 10:27 UTC and pushed before any Canyon row of this
round (the push's time and commit are in the README's header). Brief: `BRIEF.md` (`fd070e65`). Branch `claude/entry-pace`
from `claude/reverse-check` `6c26edca`.*

## 0. What had been read and run when this was written

- **Read:** the brief; the project's `CLAUDE.md` and `AGENTS.md`; the handoff's rules 2, 5, 9, 10, 12 and 13
  (`origin/claude/ride-everything`); 3.8r's README with its review (`../reverse-dip/`, §15) and its `reverseDip` code
  (`75f2fd3b`); 3.8s's README with its review (`../reverse-check/`, §15), its jobs, queue and build; 3.8q's README with its
  review (§14), its jobs, `dip_bench.py`, `label.sh`, `controls.sh` and its `turnDip=sink-half` code (`origin/claude/dip-order`
  `84c53895`, from `a20dd697`, on 3.8n's `dipStep`); the answers of 3.6l (`origin/claude/lean-speed`), 3.6u
  (`origin/claude/calm-turn`), 3.6w (`origin/claude/less-stick`) and 3.8d (`origin/claude/lean-metres`).
- **Run:** `tsc -b` (clean); the touched suites by path (12 files, 353 passed and 8 expected fails, the new
  `entryPace.test.ts` 7 of 7 among them). No game process of this round has run; no Canyon row exists.

## 1. The port: E2 is not on this branch, so the sink is written again from it

- [M, by reading] This branch descends from `claude/board-first`, which does not carry 3.8n's sink (`dipStep`, `dipStance`,
  `TURN_DIP_LOW`, `TURN_DIP_RETURN`, `TURN_DIP_HOME`) nor 3.8q's `sink-half`. Only 3.8d's D1 (`turnDip=on`) and 3.8r's
  `reverseDip` are here.
- **So the entry's sink is E2 written again inside the new switch** (`entryPaceStick` and three lines in `prepareLeg`), with
  E2's own values (`ENTRY_SINK_HALF` 0.5, `ENTRY_SINK_LOW` 0.7 s, `ENTRY_SINK_RETURN` 0.6 s, `ENTRY_SINK_HOME` 0.005 m) and
  E2's order of operations: the clock advances before the return's test; the return starts when the stick is back inside its
  deadband or at 0.7 s, with no tolerance on 0.7 (as E2); a new onset restarts it only when idle or in its return; Snap ends
  it; the legs reach the target by their own motors, the target counted as compressing and its rise caught
  (`projectionCatch`), as E2's and 3.8r's.
- **The port control (C2):** the probe-only knob `entryNoPace=1` (`wobbleKnobs.ts`; read by no address) takes U1's pace
  away, leaving the sink alone. With it, `entryPace=sink-pace` on Big seed 1, b1 must equal 3.8q's E2 rows
  (`<scratch>/38q/runs/b1/E2/big_s1.jsonl`) on every shared `f`, `o`, `w` and `b` row. 3.8s showed that this lineage
  reproduces 3.8q's rows (D1, 42,553 of 42,553).

## 2. The design (`?entryPace=…`, off by default, pinned off online, carried by `scripts/stability-ride.ts`)

- **The onset** (the trigger): the stick past its deadband (0.05) from inside it, on a substep with Snap not held. Not an
  onset when the stick left the other side no more than `BOARD_FIRST_CROSS` (0.25 s) ago: that is 3.8p's and 3.8r's
  reversal, which this round leaves out (the brief). A stepped reversal never passes through the deadband, so it is never
  an onset.
- **Where it acts:** only when the stance held has a rung below it (tall to 0.15 m; Compress to 0.375 m), as E2. The tuck
  has none, and so the switch does nothing at all in Crouch, in every arm. U2 adds: Compress held and the crouch not.
- **U1 `sink-pace`:** at the onset, E2's sink, and the lean asked's pace (`LEAN_IN_RATE`, 1.4 rad/s) doubled.
- **U2 `compress`:** U1, only with Compress held. Standing tall, today's entry.
- **U3 `pace`** (a diagnostic): U1's doubled pace on U1's onsets, no sink. U1 − U3 is what the sink adds.
- **The entry window (the doubled pace):** from the onset until the lean asked reaches the stick's own ask
  (|ask − own| < 1e-9, 3.8r's V2 rule), or the stick leaves the onset's side (back inside the deadband, or straight over to
  the other side), or Snap. Why:
  - It is V2's rule moved from the reversal to the entry, so the round tests what 3.8r and 3.8s tested at the reversal.
  - The pace binds only while the ask runs behind the stick, which on a full stick is the ramp from 0 to the stick's lean:
    about 0.63 s at today's pace to 50°, about 0.32 s doubled (3.8o). After the ramp the ask follows its target by the
    0.05 s ease alone, and doubling the bound changes nothing. I measure how long the doubled bound binds (frames where
    the ask moves more than 1.4 rad/s) and report it.
  - Ending it when the stick leaves the onset's side keeps every reversal's own lean at today's pace, and starts the
    sink's return there too.
- **The rules kept:** rule 2 (the legs' and the balance's own actuators, inside today's limits; no motor, bound, gain,
  weight or sense changes); rule 10 (the stick sets the turn, the switch shapes the lean's pace); rule 12 (the sink comes
  back to the stance held, never above it; unit-tested); rule 13 (the sink at each turn's entry, by itself).

## 3. The arms and the benches (`jobs.txt`, one queue, `tools/queue.py`; at most 4 game processes of mine, none started while 8 or more run machine-wide; caps re-read from `<scratch>/38u/caps`)

- **Arms** (his address, `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`):
  A0 (braced); A0d `&deckHollow=dry`; U1 `&entryPace=sink-pace`; U2 `&entryPace=compress`; U3 `&entryPace=pace`;
  U2d `&deckHollow=dry&entryPace=compress`. The bases run beside the arms in the same processes, on the same water.
- **Probe:** `entry-probe.ts` (3.8r's `dip-probe.ts` with `entryPace` in `RIDER_KEYS` and a read-only `ep` object in the `o`
  row), bundle `<scratch>/38u/bin/entry-probe.mjs`, organic mode, `PERIODS=12`, one process per bench, sea and seed.
- **b1:** Canyon Big seeds 1–3, the single-turn scripts (`none|compress|crouch` × `left|right|straight`, `twin`), the stick
  1 s from tS 1.0 (`@1,5`, hold 5). **b2:** the same, the stick 2 s (`@2,6`, hold 6).
- **m8:** Canyon B Medium seeds 1–3, `hisway:left`, `hisway:right`, `hisway`, `twin` (his way: Compress from 0.2 s, the trim
  at +1 released once vW ≥ 4.4 m/s), the stick 1 s, hold 8 (`@1,8`).
- **The port control:** seed 1, b1, `E2ctl=&entryPace=sink-pace` with `KNOBS=entryNoPace=1`.
- **Conditional (after b1, b2 and m8 are read; written into `jobs-2.txt` before its rows):**
  - **held-out:** b1 on Canyon Big seeds 4–5, for A0 (or A0d) and every arm that meets rule 9's lines 1, 2 and 3 on b1
    seeds 1–3 against its base;
  - **the full report** (`stability-report.mjs --mode full --jobs 2`) for every arm that meets lines 1 and 2 on b1;
    U1–U3 against the braced baseline (`baseline-full.json`), U2d against 3.8j's full report with the dry legs
    (`<scratch>/38j/full-dry`).

## 4. The read (labels by the report's own cause rule: `stability-report.mjs --mode full --only big|med --reuse` on each arm's folder with its own `--extra`, as 3.8q's `label.sh`)

Each arm paired with its base on the same sea, seed, wave and script: U1, U2, U3 against A0; U2d against A0d.
`tools/bench.py` (3.8q's `dip_bench.py`, extended):
- balance falls by stance over the hold, inside and after the release (REL = tS 2.0 on b1, 3.0 on b2);
- H, the heading change toward the steer from tS 1.0 (`o.hdg`), paired: by tS 2.5 (b1) and 3.0 (b2), also by REL, REL + 0.5;
- the run-on: H(REL + 0.5) − H(REL), paired;
- the body's bank and the rail toward the steer (`o.bank`, `o.rail`, × the steer's side) at +0.25, +0.5 and +1.0 s after
  the onset (tS 1.25, 1.5, 2.0), paired;
- the wrong way: the board's yaw rate toward the steer (`f.yaw`), its least value over tS 1.0–1.3, and the least H over the
  same frames, paired;
- lasting rides lost and gained (lasting = stood, no fall, not cut, by the labels);
- the sink (the `ep` read-out): its low, the legs' depth (`o.yd`), the time the doubled pace binds.
`tools/hisway.py` for m8: per steered ride the fall, its cause, and the board's speed `o.vS` 0.25 s before it.

## 5. The lines

- **Rule 9** on b1 (seeds 1–3), against braced (U1, U2, U3) and against the dry legs (U2d):
  1. at most 9 balance falls on the 36 Big Compress turns;
  2. the paired H by tS 2.5 in Compress, median ≥ 0;
  3. no ride that lasts with the base falls (every stance; the bench, and the full report where it is run);
  4. no group of the full report with more balance falls than the base's report (where it is run; until then, read on the
     bench's groups and so marked).
- **Rule 5** on m8 steered, against the base: no balance fall 0.25 s or more sooner than the base's (or on a ride that lasts
  with the base) at a board speed of 3 m/s or more 0.25 s before it. Below 3 m/s ("Physics decides", 2026-12-02) such falls
  are counted and reported apart.
- **An arm passes** when it meets lines 1–4 and rule 5, and the held-out seeds keep lines 1–3. Each arm is also reported on
  b2 by the same lines (H by tS 3.0 beside H by tS 2.5), per stance, as both goals (falls and turn).

## 6. Controls

- C1: the quick report with every switch off: 26 of 26 identical to the braced baseline (`baseline-quick.json`,
  `claude/braced-baseline` `d5331fba`).
- C2: the port (§1): U1 with `entryNoPace=1`, seed 1, b1, equals 3.8q's E2 rows.
- C3: A0 equals 3.8n's braced rows (`<scratch>/38n/runs/b1/braced`, `b2`, `m8`) and A0d equals 3.8s's A0d single-turn rows
  (`<scratch>/38s/runs/s/b1/A0d`), on every shared row.
- C4: every arm equals its base row for row on every straight ride and the twin, and on every Crouch ride; U2 and U2d equal
  their base on every tall ride; every arm equals its base up to the first onset (tS 1.0).
- C5: reversals: the unit test (a stepped reversal, and one through the deadband within 0.25 s, is never an onset; the
  doubled pace ends at it; no sink starts there). No reversal ride is on this round's benches.
- C6: the Canyon byte check at the reference (snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`), `src` having changed.
- C7: `tsc -b` clean; the touched suites by path, the gain lock (`stabilityGains.test.ts`) among them.

## 7. Predictions (before any row)

Priors: E2 alone at the entry (3.8q, b1 Compress): 6 falls against 9, −0.85° by tS 2.5, tall 7 against 13 at −5.4°, rule 5
failed (7 sooner falls on m8). D1: 5 falls, +2.0°. The doubled pace alone at the reversal (3.8o's W1) cost rides, and with
the sink (3.8r's V2) it turned +16° with fewer losses. 3.6l found, on the balance's own picture, that every faster lean
turns the board the wrong way first; 3.6u's and 3.6w's faster turn (B) went over after the release; 3.8d's M turned more
and fell more after the release.

- **P1 (U3, the pace alone):** Compress H by tS 2.5 +2 to +8°; the wrong way's least yaw rate in tS 1.0–1.3 more negative
  than braced's (p 0.6); Compress balance falls 9–14, more after the release than braced (p 0.6); line 1 missed (p 0.6).
- **P2 (U1):** Compress H by tS 2.5 0 to +6° (above E2's −0.85; p 0.65 that the median is ≥ 0); falls 5–10; tall falls
  fewer than 13 with the tall turn slower than braced's (p 0.6); at least one lasting ride lost on b1 (p 0.6).
- **P3 (U2):** Compress row for row as U1 (it is U1 there); tall, Crouch and straight as braced row for row (certain by
  design, C4). So lines 1–2 as U1's Compress; line 3 only Compress losses.
- **P4 (U2d against A0d):** the same sign as U2 against braced in Compress (p 0.6).
- **P5 (rule 5):** U1 and U2 bring sooner falls on m8 as E2 did (p 0.6), some at 3 m/s or more.
- **P6:** at least one arm meets lines 1–3 on b1 (p 0.4); an arm passing all lines and rule 5 (p 0.15).
