# Round 3.9l, the hip's throw at the turn's onset (E1, `&hipLead=compress`): registration

*The builder, surfer track, 2026-12-09. Written before any row of the sweep is read (§5); §2 holds the first control's
reading, which the brief puts before this registration. The brief is [BRIEF.md](BRIEF.md). Tags: **[M]** measured,
**[I]** inferred. `<scratch>` is the round's scratch folder.*

Water: Canyon B, Big, `barBreak=vb`, his address (**BASE**, as 3.9j's README):
`?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb`.
Times are s after the first standing frame (tS); the stick goes on at tS 1.0. "+x s" is x s after the stick.

## 0. What is built (`7ede7253`)

- **The switch:** `?hipLead=compress` (`hipLeadSwitch`, `PhysicalMode.ts`), off by default, pinned off online
  (`main.ts`), plumbed `SurfZoneConfig` → `RideSessionOptions` → `AttachedRiderOptions.hipLead`. Anything else is today's
  rider.
- **The mechanism** (the design study's §4 E1, `AttachedRider.hipLeadStick` and `predictiveBank`):
  - the onset is `entryPaceStick`'s: the stick's first substep past STEER_DEADBAND from inside it; not when it left the
    other side no more than BOARD_FIRST_CROSS (0.25 s) ago (a reversal); not with Snap held; and only with Compress held
    (not the crouch);
  - from the onset, a planned demand of −side × HIP_LEAD_TORQUE is **added** to the hip-across rotor's own demand
    (`-SWING_SERIES × (wanted − ankleShare) + hipDrive`) for HIP_LEAD_TIME, then 0. Its sign turns the upper body away
    from the steer: a negative `swingTorque` pushes the body toward +x (the board's left, the steer's + side) and rolls
    the pair about `rollAxis` (−forward) toward +x (`solveStep`: `rhs[7] −= h τ / L`, `rhs[3..5] −= h τ rollAxis`);
  - the demand goes through the rotor's own MOTOR_LAG (0.05 s), its ±SWING_TORQUE (200 N·m) clamp on the burst, its
    range stop (`stanceRoom(depth, stanceReach).hipRange`), and the rotor returns under its own law (`back`). Snap pressed
    inside the window ends it. A fall or a landing forgets it;
  - no motor, bound, force, gain or ask changes. The reaction is the rotor's, already booked (`bankLedger` `swing`).
- **The sweep's knobs** (probes only, read by no address, `wobbleKnobs.ts`): `hipLeadTorque` (N·m, clamped to
  SWING_TORQUE) and `hipLeadTime` (s); −1 is the switch's own HIP_LEAD_TORQUE 200 and HIP_LEAD_TIME 0.10. The picked cell
  becomes the switch's constants before the full benches (§6), with the tests and the byte check run again.
- **The read-out:** `AttachedRider.hipLeadProbe` (`n`, `on`, `ck`, `dm`, `ac` = the fall test's hip credit `across`, written
  only with the switch on); the probe copy `hip-probe.ts` (3.9e's `exit-probe.ts` with `hipLead` in `RIDER_KEYS` and an
  `hl` object in the `o` row: `n`, `on`, `ck`, `dm`, `sw`, `ac`). `scripts/stability-ride.ts` passes `hipLead` through.
- **A finding on the premise [M, code and rows]:** the design study sized E1 on Compress's hip range of 0.4 rad
  (`stanceRoom` without `reach`). His address carries `stanceReach=keep`, which sets every stance's hip range to 1.2 rad
  and the arms to 1 (`humanBalance.ts` `stanceRoom`); 3.9j's `o` rows read `hip: 1.2` in Compress. The mechanism is built
  "within the stance's hip range" as the code reads it (1.2 rad on his address). With T_b ≤ 0.14 s the throw's impulse is
  at most τ T_b = 28 N·m·s, below the range's bound √(2 I τ θ) = √(2 × 6 × 200 × 1.2) ≈ 54 N·m·s, so the window, not the
  range, binds [I]. Nothing was widened.

**Checks at `7ede7253`** [M]: `tsc` clean; `hipLead.test.ts` (6, new: the switch and its online pin; off, every stance and
drive of the flat-water table frame for frame; on, every straight, tall, crouch and Snap ride frame for frame with nothing
fired; on, Compress today's up to the onset, the throw −side × 200 N·m for 0.10 s, once, never at a reversal; a second
onset only after more than BOARD_FIRST_CROSS centred; the knobs) and `PhysicalMode`, `RideSession`, `entryPace`,
`reverseDip`, `exitEarly` suites: 6 files, 191 passed.

## 1. The controls

- **K1 (the byte check on Canyon):** the switch-off variant A0 of this build against 3.9j's `b1/A0/big_s1.jsonl`
  (`claude/turn-round`, the base) on the rides both hold: every `f`, `o`, `w`, `b`, `r`, `stand` and `summary` row equal
  (`tools/same.py`). The `control` row differs by the two new knobs' keys only.
- **K2:** E1's rows equal A0's on every ride that is not a Compress single steer or his way (the switch acts only there),
  and up to the onset on those.

## 2. The first control: the stop rule

**Registered by the brief:** one Compress turn on b1, seed 1, his water, the throw at 200 N·m for 0.10 s. At +0.1 s, read
the `r` row's `dk`/`brd`/`bm` `swing` sources and `o.rail`. If the deck goes **out** (away from the steer), stop: E1 would
be a second ankle.

**The run** (09:51–10:04 UTC): `hip-probe` (`turn-ride.mjs` built from `7ede7253`), b1, Big seed 1, `PERIODS=12`, scripts
`compress:left,compress:right` only, variants A0 and E1 (`&hipLead=compress`, the switch's 200 N·m for 0.10 s) in one
process; 12 Compress turns stood in each (6 waves × 2 sides). Read by `tools/control.py` (`<scratch>/39l/control.out`).

**K1** [M]: this build's A0 against 3.9j's `b1/A0/big_s1.jsonl` on the two scripts: 10712 of 10712 rows equal, no ride in
one only. **K2** [M]: E1 against A0 before the stick (tS < 1.0, `hl` dropped): every `f`, `o`, `w`, `b`, `r`, `tw` and
`stand` row equal (3626 of 3638 rows; the 12 others are the summary rows, which carry the ride's end).

**The reading at +0.1 s** (paired E1 − A0, median, toward the steer, n 12) [M]:

| at +0.10 s | E1 | A0 | paired (up / n) |
|---|---|---|---|
| deck's roll acceleration from the swing, `r.dk.swing` (rad/s²) | +4.49 | 0 | **+4.23 (12/12)** |
| the swing's moment on the board's rows, `r.brd.swing` (N·m) | +121.8 | 0 | **+115.4 (12/12)** |
| the swing's moment on the body's bank row, `r.bm.swing` (N·m) | +121.8 | 0 | +115.4 (12/12) |
| the deck's total roll acceleration, `r.dkT` (rad/s²) | +34.0 | +1.6 | +29.6 (12/12) |
| `o.rail` (°) | +5.5 | −0.2 | **+6.7 (12/12)** |
| `o.roll` (°) / `o.bank` (°) | +7.1 / +9.7 | −0.2 / +0.4 | +7.4 / +9.7 (12/12) |
| H (°) | −4.5 | −0.3 | −4.1 (2/12) |
| the rotor's torque `o.swT` (N·m) / angle `o.sw` (rad) | −98.8 / 0.10 | 0 / 0 | |

**The deck goes in** (toward the steer) on every turn, with the body: the stop rule does not fire, and E1 is not a second
ankle. The sign read from code holds [M].

Also in the same rows, reported because they bear on the risks the study named (not judged here; the sweep and §3 judge)
[M]: the heading swings the wrong way far more than A0's (paired −4.1° at +0.1 s, −7.8° at +0.15 s, −6.7° at +0.2 s;
2 of 12 up); the rotor gives the couple back from about +0.17 s (at +0.2 s `brd.swing` −74 N·m, `swT` +90 N·m); the rail
reaches +26.6° at +0.2 s and +51° at +0.3 s (A0 +0.5° and +2.8°), and only 7 of the 12 turns are still standing at +0.3 s.
The 100 N·m and shorter cells of §5 are the sweep's answer to the size.

## 3. The lines

As the work order §6 registered them (3.9j's REGISTRATION and README), each arm against A0 on the same water, matched
rides only (the same `standSea`):

- **Stability:** S1 (a) no more balance falls than A0 on the bench's Compress 1 s turns, (b) at most 9; S2 no ride that
  lasts with A0 falls with the arm, any stance, straight rides included; S3 no group of the stability report has more
  balance falls (the quick report after the change, the full report before hand-back), CLAUDE.md's regression rule listed
  and explained; S4 Compress falls count at 3.5–4 m/s or more.
- **Agility:** G1 paired Compress H(2.5) median ≥ 0, faster at ≥ +3° with two thirds up, no stance's median below 0; G2 H at
  +0.5 and +1.0 s, paired; G3 the turn back on the reversal benches (Compress ≥ 0.1 s sooner, no stance slower); G4 the
  held line, reported only where part C is run (not in this round's scope unless part 0 runs).
- **Speed:** V1 paired vW and vG at tS 3, 4, 5 on every bench, medians ≥ 0. V2 is not run (C2b: the S-line cannot answer
  it from a held line).
- **Ready for his ride:** S1–S4, G1 and V1 on seeds 1–3 and on seeds 4–5.
- **G0, the entry** (DESIGN.md §6), paired E1 − A0 on b1 Compress turns, a turn counted at a time only if standing on
  every frame from the stick to that time in both arms (the coordinator's `h05.py` rule):
  - the body's lean (`o.bank`) at +0.3 and +0.5 s; the rail (`o.rail`) at +0.5 s;
  - H (`o.hdg` from tS 1.0) at +0.5 and +0.75 s;
  - the wrong-way minimum of H through +0.5 s;
  - M (−side × `o.rRider`) at +0.3 s, and the time M first passes 60 N·m (`mcross.py`'s rule, to tS 2.0);
  - the lowest reserve (`f.res`) through +0.5 s.
  - **E1 gains in the first half second** if H(+0.5) rises by **+1.5° or more with two thirds of the pairs up, and** the
    wrong-way minimum is no deeper by more than 0.5° (paired median).
- **The fall side,** every arm: balance falls (cause from the report's `rides.jsonl` labels) with the body banked more
  than 10° toward the steer on the last attached `o` row (in) against not (out), and how many come before the release
  (tS 2.0).
- **The caveat:** speed and line on his water carry C1's caveat (his water carries the rider to the foot within about 2 s).

## 4. Predictions (DESIGN.md §6, restated, the advisor's probabilities)

| | Prediction | p |
|---|---|---|
| P2 | E1's best sweep cell gains G0's H(+0.5) ≥ +1.5° | 0.45 |
| P3 | E1 gains H(+1.0) ≥ +3° (paired, two thirds up) | 0.5 |
| P4 | E1's wrong-way minimum is no deeper than A0's | 0.65 |
| P5 | E1 meets S1 (a) on b1 | 0.4 |
| P6 | E1 meets S2 on every bench | 0.3 |
| P7 | E1 meets V1 | 0.45 |

## 5. The sweep and the pick

- **Cells:** T_b 0.06, 0.10, 0.14 s × 100, 200 N·m (`KNOBS=hipLeadTorque=<τ>,hipLeadTime=<T_b>`), one cell a process,
  named `E1-<τ>-<ms>`, each with the variant `&hipLead=compress` on b1 (the 13 scripts), Big seed 1, `PERIODS=12`, his
  water. A0 on the same seed is K1's (the same water, rows equal across processes as 3.9j's K3 showed).
- **The pick:**
  1. A cell is a candidate if it **gains by G0** on seed 1 (§3's rule).
  2. Among candidates, those meeting **S1 (a) on seed 1** (Compress turn balance falls ≤ A0's on seed 1) come first.
  3. Then the largest paired H(+0.5) median; a tie within 0.25° goes to fewer Compress balance falls, then to the smaller
     impulse τ × T_b.
  4. If candidates exist but none meets S1 (a) on seed 1, the candidate with the fewest Compress balance falls is picked
     (then H(+0.5)) and carried to the benches, where the lines judge it.
  5. **If no cell gains by G0, stop and report** (no benches).
- The seed-1 table (every cell: G0's items, S1 on seed 1, S2 on seed 1) is reported in full.

## 6. The benches and the reports

- With the pick set as the switch's constants (the tests and K1 again):
  - the quick stability report (`npm run report:stability`'s quick run, alone with its 4 processes) with `&hipLead=compress`
    on BASE, against 3.9j's and W1b's scratch reference as 3.9j read it, and on the project's default build against the
    project's baseline (`baseline-quick.json`, read only); each regression listed and explained;
  - the full benches, E1 against A0 on seeds 1–3: b1, b2, rb1, rb2 and hw, 3.9j's job lines with `E1` beside `A0`;
  - if E1 is ready by the lines on seeds 1–3, the held-out seeds 4–5 (b1, b2, rb1, hw, 3.9j's registered held-out set);
  - the full stability report before hand-back.
- Readers: 3.9j's `lines.py`, `turnback.py`, `report.py` (copied unchanged but the environment's name), `g0.py` (§3's G0
  and the fall side, new), `control.py` (§2).

## 7. Part 0 (only if the port is small)

The placed standing start for part 0 is built only if it is C2b's placement (`turn-round/bot-probe.ts`) joined to the
benches' stick scripts with nothing else. Its check: on his water, the placed start reproduces 3.9j's caught b1 first
second within reason (M's path, M's first pass of 60 N·m, H(+0.5)). Then A0, A1, A2, A1+A2 and the picked E1 on
`&flowW=kinematic`, b1 and rb1 at least, read with the study's readers unchanged. If it needs more than that join, the
right-water half is skipped and said so.

**The port's size, read before any row [M, code]: not small, so the right-water half is skipped.**
- The placement lives in the bot probe (`turn-round/bot-probe.ts` 520–540): a ghost rider placed standing 2 m ahead of the
  curl at the first curl onset of each crest, found by W1's face analysis (the arm's breaking onsets, the steepest cell,
  the fall line), which is most of that file. Its rows are samples (ground, through, share, reserve, ψ, the budget), not
  the bench probe's `o`, `w`, `b` and `r` rows.
- The study's readers (`entry.py`, `step.py`, `paired.py`, `falls.py`, `review/`) and §3's G0 read the bench probe's rows
  (`o.rRider`, `o.hdg`, `o.rail`, `o.uA`, `w.aT`, `w.lL`, `f.res`, …).
- So either W1's onset and face code goes into the bench probe, or the bench probe's row instrumentation (the onset, wobble,
  budget and ledger rows and the balance's tick wrapper) goes into the bot probe. Either is more than "C2b's placement
  joined to the stick scripts, with nothing else", and the brief says to skip in that case.
- **What runs instead on his water** (no new code): A12 = A1 + A2 (`&reverseDip=sink-pace-compress&entryPace=pace-compress`,
  never measured together) beside E1 on b1 and rb1, seeds 1–3, from the catch, read by the same readers against 3.9j's A0,
  A1 and A2 rows. This is part 0's arm list on his water only; the right water's reading stays open.

## 8. Part 2: E1g through the remaining lines (registered 2026-12-09, from 11:28 UTC, before any part-2 row)

**Why, and what it is not.** The sweep (README §4) stopped the round: **no cell passed G0, because its wrong-way clause
failed in every cell** (the wrong-way minimum through +0.5 s 1.4–7.2° deeper than A0's). The coordinator accepted the stop
(11:27 UTC) and ruled:
- the 200 N·m × 0.14 s cell has no gain: **a G0 read needs at least two thirds of the cell's turns standing at the
  sample**, registered from now on (1 standing pair of 12 does not qualify);
- **the flick is the fins**: at +0.05 and +0.10 s, E1 − A0 for the fins' yaw (`o.yFins`) is −43.7 and −37.0 N·m toward
  the steer, 0 of 12 up; the deck and the body go in;
- so G0's wrong-way clause caught a different thing than it was written for: it guards against the board rolling out
  first (A2's route), which E1 does not do.

So **E1g = 100 N·m × 0.10 s** goes through the remaining lines **as a candidate for his feel ride, not as a cell that
passed G0**.

**Build.** E1g is the switch's built-in cell: `HIP_LEAD_TORQUE` 100 N·m, `HIP_LEAD_TIME` 0.10 s, behind `&hipLead=compress`,
off by default and pinned off online; the probe-only knobs stay. `tsc`, the touched tests (6 files, 192 passed) and the
byte checks (K2 on every bench: the rides E1g does not act on equal the base arm's rows) are rerun. The bot probe copy
`bot-probe.ts` is 3.9j's with `hipLead` in `RIDER_KEYS` (G4).

**Arms,** his water, Big `vb`, seeds 1–3, the five benches b1, b2, rb1, rb2 and hw (3.9j's job lines):
- **E1g** (`&hipLead=compress`) against **A0**;
- **A1E1g** (`&reverseDip=sink-pace-compress&hipLead=compress`, his current feel ride plus E1g) against **A1**.
- A0 and A1 are 3.9j's rows on the same water (this build's A0 equals them, K1; the switch-off path is unchanged), linked
  into each bench folder. Both arms ride in one process per bench and seed (variants do not disturb each other, 3.9j K3).

**The lines** (§3, unchanged): S1 (a)/(b), S2, S4; G1, G2, G3 and G4; V1. **G0 is reported, not gated** (with the
two-thirds standing rule). Added:
- **the flick**, per bench (`tools/flick.py`), on the Compress rides with a steer onset at tS 1.0 (the single steers, the
  reversal benches' first steer, his way's steers): the extra wrong-way depth against the base arm (the paired wrong-way
  minimum through +0.5 s), how long the heading stays wrong-way beyond the base (the paired time until H is back to ≥ 0),
  and the peak wrong-way yaw rate;
- **the fall side**, as §3.

**G4** (the held line, `bot-probe.ts`, `--rule vb --size big --gain 2.5 --periods 12`, seeds 1–3, today's water and
`&flowW=kinematic`): E1g and A1E1g against 3.9j's A0 and A1 bot files (`tools/bots.py`).

**Reports:** the quick stability report with E1g on, then with A1E1g on (default build plus the arm, against
`baseline-quick.json`); the full report (the default build plus the arm, against `baseline-full.json`, and the Big group
on `vb` against W1b's `vb` report, `report.py`) only for an arm that meets S1 (a), for S3. Every regression listed and
explained.

**Held-out seeds 4–5** (b1, b2, rb1, hw): only for an arm that meets S1–S4, G1 and V1 on seeds 1–3.

**Stop rule:** an arm that fails S1 (a) on seeds 1–3 stops there: no held-out seeds and no full report for it.

## 9. Budget

At most 4 game processes of mine (1 while the coordinator's `39k` probe runs, their message of 09:50 UTC), never above 8 on
the machine; the stability report alone with its 4. Raw rows stay in `<scratch>/39l/`.
