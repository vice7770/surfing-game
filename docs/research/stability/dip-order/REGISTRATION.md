# 3.8q registration: the dip's order and depth, three designs, the benches and my predictions

*The builder (Claude Opus 5.5), round 3.8q, 2026-12-03, written 03:24–03:32 UTC, pushed at 03:32 UTC (`35e9251e`) before any Canyon row. Branch
`claude/dip-order`; the build is `a20dd697` (bundles in `<scratch>/38q/{bin,rep,byte}`, built 03:31:11 UTC from it). Brief:
`BRIEF.md`. Labels: **M** measured, **I** inferred.*

## 0. What I had seen before writing this (disclosed)

Only 3.8n's rows (`<scratch>/38n/runs/`) and a flat-water drive. No Canyon row of E1, E2 or E3 exists yet.

- **The rail and the moment in braced's turns** (`tools/pre_rail.py`, `<scratch>/38q/out/pre-rail.out`; b1, from the stick's onset
  at tS 1.0) (**M**):
  - **Compress:** the rail toward the steer first reaches 8° at +0.53 s median (10–90 % 0.00–0.63 s; 32 of 36 rides by the
    release), with the rider's moment then 39 N·m; 6° at +0.43 s, 10° at +0.58 s, 12° at +0.63 s (50 N·m). Window medians: rail
    0.1 / 2.8 / 8.7 / 15.1° and moment 2 / 14 / 33 / 50 N·m in +0–0.2 / 0.2–0.4 / 0.4–0.7 / 0.7–1.0 s. The largest yaw rate at
    +0.67 s.
  - **Tall:** 8° at +0.42 s median (10–90 % 0.37–0.62 s; 30 of 36), moment 29 N·m; the largest yaw rate at +0.85 s.
- **The low in 3.8n's arms** (`tools/dip_bench.py` on 3.8n's b1, `<scratch>/38q/out/bench-b1-38n-refs.out`) (**M**): D2's
  Compress dip at its deepest frame has the rail 1.6° (braced at the same frames 12.7°, paired −9.3°) and the moment 13.0 N·m
  (braced 41.2, paired −20.5); D2's tall dip 21.0° (paired +1.6°) and 58.8 N·m (paired −5.6).
- **The speeds at the onset** (`o.vS` at tS 1.0, the rider's own `speed`; `pre-rail.out`) (**M**): b1's Compress turns 1.01–10.34 m/s
  (median 7.83). D1's one lost ride (`big:s3:w3:compress:right`) starts at 5.83 m/s; the four rides D1 saves at 8.49–10.19 m/s;
  his way's (m8) steered rides 4.08–8.56 m/s, and D1's sooner falls there (`s1:w10` 6.43, `s3:w12` 6.41, `s3:w6:right` 5.56, the
  whitewater `s2:w6` 5.70) all start at 6.43 m/s or less.
- **E3 composed** (`tools/pre_gate.py`, `<scratch>/38q/out/pre-gate.out`): E3 is D1 on a ride whose onset speed passes the gate
  and braced on any other, so its b1, b2 and m8 outcomes follow from 3.8n's rows ride by ride. I computed them (§5). **E3's gate
  is fitted on the same rides it is judged on**; only the full report's Medium and test-wave rides, whose speeds I have not
  read, are out of its sample.
- **The flat-water drive** (`explore/flat.test.ts`, 3.8n's with my arms; `<scratch>/38q/out/flat-summary.out`): every ride
  falls by tS 2.1–2.25 on this drive, off included; E1 starts at +0.43 s (tall) and +0.47 s (Compress) with the rail at 8.7–8.8°;
  E2's targets 0.150 and 0.375 m; the board is at 5.8 m/s at the onset, so E3 equals off there.

## 1. The designs (`?turnDip=…`, off by default, pinned off online; the code `a20dd697`)

| arm | value | what it does |
| --- | --- | --- |
| A0 | (none) | braced, his address: `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced` |
| E1 | `sink-rail` | 3.8n's D2 (`sink`), but the stick's onset only arms it. The sink starts once the board's rail toward the steer reaches 8° (`TURN_DIP_RAIL`), or 0.6 s after the onset (`TURN_DIP_WAIT`), whichever is first. Its hold (0.7 s or the stick's return) and its 0.6 s return run from that start. The stick back inside its deadband before the start disarms it. |
| E2 | `sink-half` | D2 to half the gap to the next rung (`TURN_DIP_HALF` 0.5): tall to 0.15 m, Compress to 0.375 m; timed as D2 |
| E3 | `on-fast` | 3.8d's D1 (`on`), only when the board's speed through the water at the onset is at least 7.5 m/s (`TURN_DIP_GATE`); below it, no dip on that press |

- **The rail E1 reads** is the one the balance already reads (`prepareBank`'s `rail`: the board's roll about the heading,
  from the water's surface under it), signed toward the steer. The probe's `o.rail` is the same quantity. No new sense.
- **Why 8°:** it is the rail braced's Compress board passes on its way onto the rail, at +0.53 s median, leaving about 0.45 s
  before the 1 s turn's release for the legs' own descent (0.3–0.45 s, 3.8n §0). D2's low had 1.6°; 3.8c's band below the step
  is 8–15°. **Why 0.6 s:** about the 90th percentile of that crossing (+0.63 s), so a turn whose board does not roll in still
  gets its dip before the release (rule 13: every turn).
- **Why 7.5 m/s:** the midpoint (7.46) of the gap between the onset speeds of D1's losses (at most 6.43 m/s) and of its gains (at
  least 8.49 m/s), rounded. This is a fit on 3.8n's rows, not a physical law (**I**).
- **The rules kept:** the legs move by their own motors along the target they already follow (rule 2); the target is never
  shallower than the stance held (rule 12); no dip under Snap or on a straight ride; the crouch (the tuck) has no rung below and is
  untouched; E3 changes only Compress, as D1. No force, motor, bound, gain, weight or sense is added.
- **Until E1's start, and on every E3 press below the gate, nothing differs from the switch off** (the unit test checks both bit
  for bit on flat water).

## 2. The benches as run

- **Probe:** 3.8l's `pitch-probe.ts`, unchanged (it carries `turnDip`; the `o` row's `dep`, `yd`, `dC`, `rail`, `pM`), bundled
  from `a20dd697` (`<scratch>/38q/bin/dip-probe.mjs`). One process per sea and seed, the arms as its variants. Queue
  `tools/queue.py`, jobs `jobs-main.txt`: at most 3 of mine, and none started while the surfer track (`/38q/` and `/38p/`) has 6 or
  the machine 8.
- **Canyon Big** (Hs 2.4 m, Tp 14 s), seeds 1–3, tall / Compress / Crouch × left / right / straight and the twin: b1 (stick tS
  1.0–2.0, hold 5) and b2 (stick 1.0–3.0, hold 6) for E1, E2, E3. A0, D1 and D2: 3.8n's rows (`runs/{b1,b2,m8}/{braced,D1,D2}`
  link them), standing in once my control (seed 1, b1: braced, D1 and D2 rerun in this build) equals them row for row.
- **m8:** Medium (Hs 1.4 m, Tp 11 s), seeds 1–3, `hisway:left|right` (his way steered) plus `hisway` and the twin, held to 8 s,
  E1, E2, E3; A0, D1, D2 from 3.8n.
- **Labels:** the report's own cause rule (`tools/label.sh`). **Readers:** `tools/dip_bench.py` (3.8n's, plus the start and the
  rail and moment at the low), `windows.py`, `lost.py`, `m8_falls.py`, `samerows.py`; full reports `lines.py`, `regs.py`.
- **The full report** (`--mode full`, the baseline's build plus the arm's switch) for every arm that meets rule 9's lines 1 and 2
  on b1. **The switch off:** the quick report (26) against the braced baseline (`d5331fba`), and the Canyon byte check.

## 3. Measures

As 3.8n's (REGISTRATION §3 there): balance falls by stance inside / after the release; H toward the steer from tS 1.0 by tS 2.5
(b1) and 3.0 (b2), paired with braced; the run-on H(REL + 0.5) − H(REL); vS at REL + 0.5 and + 1.5; bank and rail over the
steer and after; the dip's timeline (90 % of the way, the time at the low, home, the hips' share, the largest yaw rate). **Added:**
E1's start from the stick's onset and the rail then; **at the low** the rail and the rider's moment (`o.pM`) toward the steer at
the deepest frame and over the frames at the low, with braced's on the same frames of the same ride.

## 4. Rule 9 against braced (b1, the 36 Big Compress turns), rule 5, and the controls

1. at most 9 balance falls; 2. the paired H by tS 2.5, median ≥ 0; 3. no ride that lasts with braced falls (the bench, and the full
report against the baseline); 4. no report group with more balance falls than the baseline. **Rule 5:** on m8 steered, no balance
fall 0.25 s or more sooner than braced's at low speed (and none of a ride lasting with braced).

**Controls:** the quick report 26 of 26 identical to the braced baseline with the switch off; the Canyon byte check at the
reference (`a367d938f15fa934` / `9e5831f80e38abd9`); `tsc -b` clean and the touched suites by path (done before this
registration: 328 passed, 8 expected fails, `<scratch>/38q/out/vitest-1.out`); D1 and D2 rerun on seed 1 b1 equal to 3.8n's rows;
E3's rides each equal to D1's or braced's row for row, by the onset speed; every straight and crouch ride of E1 and E2 equal to
braced's.

## 5. Predictions

- **E3** (composed from 3.8n's rows, §0; its rows must reproduce this exactly): b1 Compress 5 balance falls of 36 (braced 9),
  H by tS 2.5 median **+0.00** (23 pairs: 9 up, 5 down, 9 zero), 0 rides lost; the dip fires on 18 of 36 Compress turns. b2:
  Compress balance falls 19 (braced 20). m8: 12 steered balance falls (braced 12), none 0.25 s sooner. So E3 meets lines 1–3 on
  b1 **in sample**, line 2 only by the tie at 0. Its full report: Big as D1's on the rides at or above 7.5 m/s; Medium and the test
  wave unknown to me.
- **E1:** the start at +0.45–0.6 s for Compress (tall +0.4–0.5 s), the rail then 8–9°; the low near the release on b1 (+0.8–1.0 s);
  at the deepest the rail within −4 to +2° of braced's and the moment 5–15 N·m below it (D2: −9.3°, −20.5). Compress: H by tS 2.5
  −4 to 0° (the deficit moves into the run-on), balance falls 6–10, rides lost 1–3; tall H −2 to +2°, falls 11–14. **Line 2 more
  likely missed than met.**
- **E2:** the low (0.375 m) at +0.25–0.35 s; the moment at the deepest 8–14 N·m under braced's; Compress H by tS 2.5 −4 to −1°,
  falls 7–10, lost 1–3; tall H −2 to +2°.
- **b2:** the same signs. **m8:** E1 and E2 bring 2–5 falls 0.25 s or more sooner (as D2's five, fewer for E2), so rule 5 likely
  fails for them.
- **Rule 9:** I expect E3 to meet lines 1–3 on b1 (in sample) and E1 and E2 to miss line 2.

## Note 1 (written 04:31–04:32 UTC, pushed 04:32 as `a73ee0a7`, after b1, b2 and m8 were read; before any row of what it registers): a held-out check of E3's gate

- **Why:** E3 met rule 9's lines 1–3 on b1 exactly as composed, but its gate (7.5 m/s) was fitted on those rides. Seeds 4 and 5 of
  Canyon Big have never been run by any arm in this track that I know of, and I have read no row of them.
- **What:** b1 (stick tS 1.0–2.0, hold 5) on Canyon Big seeds 4 and 5, the same scripts, three variants: braced, D1 (`on`) and E3
  (`on-fast`), one process per seed (jobs `jobs-heldout.txt`), into `<scratch>/38q/runs/h1/`. Read with the same readers: rule 9's
  lines 1–3 on the Compress turns against braced, D1 beside it, and E3's rides against its composition.
- **Predictions:** E3's rides each equal D1's (onset ≥ 7.5 m/s) or braced's; E3's Compress balance falls ≤ braced's; the paired H
  by tS 2.5 median ≥ 0; no ride lost by E3. D1, ungated, loses at least one ride there or not, as chance gives (I do not predict
  it). If E3 loses a ride at an onset of 7.5 m/s or more, the gate does not carry and E3's pass on b1 is in sample only.
