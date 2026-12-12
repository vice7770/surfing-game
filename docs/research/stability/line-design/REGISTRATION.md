# 3.9t: a line the rider can hold — the registration for phase 2

**Claude (Fable 5.2, xhigh), the round's designer. 2026-12-12, 13:58 UTC.**

Frozen before any probe. Phase 2 runs only at Vicente's word. Nothing here has run. The design is in
[README.md](README.md); the work order is [BRIEF.md](BRIEF.md).

**An amendment** is allowed once per gate. It is written here, with its reason, and pushed before the rows it
governs. A line is never changed after its rows are read.

## 1. The benches

- **The address:** his address in the brief, on the Canyon with `barBreak=vb`, plus the switches each arm names.
- **The bench (stages A, B and D):** `claude/held-line` 31718979's U.7: Big seeds 1–4, A0, 8 s, `PEEL=on`, the 15
  boards placed on the line at the stand and tilted 3° or more at the placement. One process per seed carries every arm
  on the same sea.
- **His way (stages C and D):** the same seeds, his own catches (`hisway`: Compress from 0.1–0.3 s after the stand,
  trim forward at the stand), the 22 stands of seeds 1–4, 8 s, with one of two stick scripts:
  - **S1, the easy turn:** the stick 0.6 toward the wave from tS 0.3 s until the course is 35° from the wave's travel,
    then inside the zone at the hold (centred under choice 1 A; 0.25 toward the wave under B);
  - **S2, the climb:** no stick until the board is 8 m ahead of the crest, then full lock toward the wave until the
    course is 35° from the wave's travel, then inside the zone at the hold.
- **The first turn up (stage D):** `claude/held-line` phase 1a's S-line from his catch, seeds 1–5, its 42 first up
  turns.
- **The hands:** every test hand acts inside the solve (`HANDS=`, the fix of `claude/held-line` phase 16). No
  `applyImpulse`.
- **The words:** "on the face", "ahead of the crest", "standing", the push up the face (M a·s) and the fall's cause
  are read by `claude/held-line`'s readers as phase 16 read them (`tools/p16hread.py`, `tools/p14falls.py`). A
  **crest fall** is a fall whose rider was within 1.5 m ahead of the crest 0.25 s before it.

## 2. The controls (every stage)

1. **Reproduce.** `slip0` and `bank20` run again must give phase 16's ride table: the standing and on-the-face counts
   equal at 1, 2, 3, 4, 6 and 8 s, and the p50 speeds within 0.1 m/s. If not, stop and report before reading any arm.
2. **Inert.** With no arm's switch or hand set, the rows are byte-equal to the control's on the same sea.
3. **The ledgers close** with each hand inside them, as phase 16's control 2 (slopes 0.99–1.01).
4. **The re-aim is exact** (stages B and C): on a control ride with the line's aim set equal to today's aim, the
   re-aimed command equals today's on every tick.

## 3. Stage A: the board, with hands (6 arms × 15 rides = 90)

| arm | the bank hand's target | the yaw hand |
|---|---|---|
| A0 | none (`slip0`) | on |
| A1 | 20° fixed (`bank20`) | on |
| A2 | the holding bank + 2° per metre below the height asked + 6° per m/s away from the crest | on |
| A3 | the holding bank + 4° per metre + 9° per m/s | on |
| A4 | as A3 | off |
| A5 | as A3, the height asked 4 m, then 3 m from tS 3 s, then 5 m from tS 5.5 s | on |

- **The holding bank** is the face's slope under the board less 3°, read from the water's normal.
- **The height asked** is 4 m ahead of the crest unless said.
- **The target** is kept within 8° under and 10° over the holding bank, never over 25°, and moves at most 25°/s.

**Gate A passes if A2 or A3 meets all of:**
- **A.1** riders on the face: at least 13 of 15 at 4 s, 12 at 6 s and 11 at 8 s;
- **A.2** p50 ground speed at least 9.0 m/s at 4 s and 6 s, and at least 8.5 m/s at 8 s;
- **A.3** p50 distance ahead of the crest within 2–6 m at 2, 3, 4, 6 and 8 s;
- **A.4** at most 1 crest fall of 15;
- **A.5** no more falls within 2 s than A1.

**Read beside the gate, not part of it:**
- the hand's and the rider's roll moments by bank and by speed (the table the build needs);
- A4 against A3: the heading's drift and the slide with no yaw hand;
- A5: the time from each step to within 0.5 m of the height asked, and the speed at each height;
- each ride's lowest reserve.

**Predictions (the designer's, before any row):**
- A3 passes A.1–A.5, and A2 passes all but A.3 at 3 s.
- A1 reproduces its 10 crest falls; A3 has 0 or 1.
- The water's roll at the holding bank is 60–70 N·m at 9–10 m/s.
- A4 keeps the line on at least 10 of 15 rides to 6 s, with a slide under 4°.
- A5's steps of 1 m take 2–3.5 s.

## 4. Stage B: the body, with the balance re-aimed from the probe (4 arms × 15 rides = 60)

Runs only if gate A passes. The loop is the better of A2 and A3. The re-aim sets the balance's aim to the line's
equilibrium each tick (README, D3), with `faceTrim=model` in the address for the filter, and feeds the filter the
command sent.

| arm | the bank hand | the re-aim | the yaw hand |
|---|---|---|---|
| B0 | none | off | none |
| B1 | on from tS 0.25 s; its share of the moment falls from all to none over tS 1–3 s | on | as gate A decided (off if A4 held) |
| B2 | none | on from tS 0.25 s | the same |
| B3 | none | on, the height asked stepped as A5 | the same |

- **B0 is his address as it is.** B1–B3 differ from it by the re-aim and by `faceTrim=model` together. The filter's
  bias is read on each arm; the design expects it under 1° of the ankle's rest on the line.
- **If A4 did not hold its heading,** B runs with the yaw hand on, and a pass is then a pass with the heading held.
  The heading becomes the build's open item, and the hand-back says so in its first line.

**Gate B passes if B2 meets L1, L2, L3 and L7 below. B1 is read first:**
- **B1 holds** if, over tS 3–6 s with no hand left, at least 10 of 15 stand on the face, the rider's own roll moment
  on the board is p50 55 N·m or more, and the bank is within 3° of its target (p50).

**Predictions:**
- B1 holds, with the rider's moment 60–70 N·m and the lean 8–11° from the plumb line in Compress.
- B2 meets L3 and L7; it meets L1 at 4 s and I give it an even chance at 6 s.
- B2's falls within 2 s are 2 or fewer of 15.
- The ankle's p90 over tS 0.5–8 s is 75–93 N·m.

## 5. Stage C: his way (4 arms × 22 rides = 88)

Runs only if gate B passes.

| arm | script | the re-aim |
|---|---|---|
| C0 | S1 | off |
| C1 | S1 | on |
| C2 | S2 | off |
| C3 | S2 | on |

**It passes on L5** for either script.

**Predictions:**
- On S1 the board is still at the foot by 2.5 s on both arms, and C1 is back within the band by 6 s on at least half
  of the rides standing.
- C3 meets L5; C1 meets it at 8 s only.

## 6. Stage D: the build (218 rides and the stability reports)

Runs only at Vicente's word after stages A–C. `?lineAim=on`, off by default.

| arm pair | rides |
|---|---|
| the bench, off and on | 2 × 15 |
| his way with the script that passed stage C, off and on | 2 × 22 |
| the first turn up from his catch, off and on | 2 × 42 |
| turns out of the line, up and down, off and on | 4 × 15 |

- **The turn out of the line** is at full lock from tS 4 s for 1.0 s, toward the wave (up) or toward the beach (down).
  The "on" arm is on the line when the turn starts. The "off" arm is the hands' line (A3's hand until tS 4 s, then
  released as the stick moves), so both start the turn from the same place and speed.

## 7. The lines

**L1, the line** (the bench, no hands):
- riders on the face: at least 13 of 15 at 4 s and 12 at 6 s (the hands' `bank20`), and at least 11 at 8 s;
- p50 ground speed at least 9.0 m/s at 4 s and 6 s, and at least 8.5 m/s at 8 s.
- *Changed from the brief:* the 8 s marks are added. The hands had 5 of 15 at 8 s because their line climbed. A line
  that holds the band must do better, and the hands' `bank15` had 11 of 15 at 8.5 m/s at 8 s.

**L2, the band:**
- the p50 distance ahead of the crest is within 2–6 m at 2, 3, 4, 6 and 8 s;
- at most 1 crest fall of 15, and none while the height asked was 4 m or lower.
- *Changed from the brief:* "no crest falls" is given a count and a definition (§1), so one ride caught by its own
  wave's change does not fail the line by itself.

**L3, falls:** no more falls by 8 s, and no more within 2 s, than today's balance on the same rides (B0 on the bench,
C0 or C2 for his way).
- *Changed from the brief:* the 2 s count is added, because the early falls are the entry's.

**L4, agility:**
- **The first turn up from his catch:** with the switch on, every row up to the stick's release is byte-equal to the
  switch off. So its time stays today's (2.20 s median, the lock to on course) by construction.
- **Turns out of the line:** the heading turned at +0.5 s and at +1.0 s after the stick is no less than the "off"
  arm's median less 2°, up and down; and the time to on course is no more than the "off" arm's median plus 0.10 s.
- **Falls:** no more within 2 s of the stick, and no more by 8 s, than the "off" arm.
- *Changed from the brief:* "no slower" is given a tolerance of 2° and 0.10 s, so that a difference inside the bench's
  own scatter does not decide it. The "off" arm's scatter is reported beside it. The first turn's check is made exact.

**L5, his way:**
- of the rides standing at 6 s, at least two thirds are on the face within 2–6 m ahead of the crest at 6 s and at 8 s;
- p50 ground speed at least 8.5 m/s at 6 s and at 8 s;
- no more falls by 8 s than the control.
- *Changed from the brief:* judged at 6 s and 8 s, not from the stand. His board is at the foot by 2 s before any aim
  can act (README, D5), so the line can only hold from his first climb.

**L6, stability:** a quick report after each change and a full one before review:
- switch off: 0 regressions, and the rides' rows byte-equal to the ride build's;
- switch on: each regression listed and explained, by the rule in `CLAUDE.md`.

**L7, the body** (added):
- the ankle's torque p90 is 93 N·m or less over tS 0.5–8 s while the aim is on;
- the contact is at its edge (`tip`) on 2 % of the standing steps or fewer;
- each ride's lowest reserve from tS 2 s is p50 0.30 or more.
- *Why added:* the design's claim is that the moment stays inside what the feet can pass and inside the fall test's
  reserve. This line holds it to that.

**Stability and agility are reported side by side for every arm:** falls within 2 s, within 4 s and by 8 s; the
heading turned at +0.5 s and +1.0 s in every turn. No trade is left out.

## 8. The stop rules

1. **His rule of November 5.** If gate A fails on both loops, or B1 does not hold, the round stops with that evidence:
   the line cannot be had without falls.
2. **B1 holds and B2 fails:** one amendment to the entry (the ramp's rate or its start), registered before its rows.
   If B2 fails again, stop.
3. **Any arm with 3 more falls within 2 s than its control** is stopped at the first seed pair that shows it, and
   reported.
4. **A control fails** (§2): stop and report before reading any arm.
5. **The size.** Stage A is 90 rides, B 60, C 88, D 218 and the reports. No arm is added without Vicente's word.
6. **The budget.** The coordinator costs each stage before it starts, and Vicente gives the word for each.

## 9. What is not registered

- Feel. A bot's ride is not evidence of feel; his ride of the build is.
- The stick's zone (README, open choice 1) and where the line starts on his rides (choice 2) are his to choose. The
  scripts in §1 follow his choice 1.

## 10. His picks and the amendments

**His picks** (relayed by the orchestration, just before 16:58 UTC on 2026-12-12), in his button words:
1. **"Hold line (Recommended)".** Centred, the rider holds the line: his ruling of 2026-11-23. On the keyboard the line holds the middle of the band. The scripts in §1 use choice 1 A.
2. **"Today's take-off".** The take-off is unchanged, and the line holds him from his first climb. No angled take-off round.
3. **"Two gates (Recommended)".**
   - Gate A runs on Opus at high, with no Fable.
   - Gate B runs on Fable at xhigh, only if gate A passes.
   - If a gate fails, the round stops there with the evidence (his rule of November 5).
   - Stages C and D need his word again, re-costed first.

### Amendment A1 (gate A): the bench's code and address

*Claude (Opus 5.5), coordinator. Registered at 17:00 UTC, before any row of phase 2.*

**The code.** Gate A runs on `claude/line-design`: the ride build 7ab2d09a plus this round's probe files. Nothing under `src/` or `scripts/` changes. Phase 16 ran on `claude/held-line`'s base. The ride build has gained switches since then, and each is off unless the address sets it.

**The address.** The brief's address gained three switches on 2026-12-12, after phase 16: `canyonMiddle=shifted`, `bandReach=lens` and `climbUnder=on`. `canyonMiddle=shifted` changes the Canyon's middle channel and may move the bench's waves. So:
- **Control 1** (§2) runs `slip0` and `bank20` on two addresses:
  - (a) phase 16's own address, as its probe and jobs set it;
  - (b) the brief's address.
- **The arms run on (b)** if (b) meets control 1.
- **Otherwise they run on (a),** if (a) meets it. The report gives both controls' ride tables side by side, so the difference is visible.
- **If neither meets control 1,** stop and report before any arm (§8.4).

**The machine.**
- Vicente may play on port 5193 at any time.
- Every bench process runs under `nice -n 15`, at most one process per seed (four at once).
- No browser and no server are used.

**Reason:** to make control 1 decidable on today's code without moving any pass line. No line in §3 or §7 changes.

### Amendment A2 (gate A): the entry re-run, by his word

*Claude (Opus 5.5), coordinator. Registered at 19:12 UTC on 2026-12-12, before any row of it.*

**His word.** The orchestration relayed it at about 18:25 UTC, in his button words: "Re-run the entry (Recommended)".
- **What he saw:** `3.9t-gateA.png` and the question:
  - one new pair of arms, 30 rides, on Opus with no Fable;
  - the firm loop enters as the fixed 20° test did, then hands over to the loop at 1 s;
  - the same pair again without the yaw hand;
  - the same lines, frozen before any rows;
  - if it passes, gate B follows on Fable at xhigh; if it fails, the round stops for good.
- **What it authorises:** this is the new arm §8.5 asks his word for. §8's one-amendment-per-gate rule binds the coordinator, and this amendment is his.

**Why** (README, "Phase 2, gate A"):
- **The registered entry:** the target started at the placement's bank and moved at most 25°/s.
- **What it did:** the hand held the board back as it rolled in. On both loops, 10 of 15 riders fell 0.37–1.67 s after the stand.
- **`bank20`'s entry,** a 0.25 s ramp to 20°, had no fall within 2 s.

**The two arms.** Both are new scripts in the probe on `claude/line-design`, `hisway:lineA3e` and `hisway:lineA4e`.

| arm | the bank hand's target | the yaw hand |
|---|---|---|
| A3e | Before the hand-over, A1's: from the placement's bank, ramped to 20° over 0.25 s, then 20°. From the hand-over, A3's loop, its 25°/s limit starting from the last target (20°). | on |
| A4e | as A3e | On until the hand-over. Then measured but not served, as A4's. |

- **The hand-over** is the first step whose next time (tS + one step) reaches 1.0 s. Both hands change at that same step.
- **Before the hand-over** the arms are A1 row for row. No row of theirs carries a field that A1's lacks, and their `B` is 20.
- **A3's loop is unchanged:**
  - the holding bank, which is the face's slope less 3°;
  - + 4° per metre below 4 m ahead of the crest;
  - + 9° per m/s away from the crest;
  - kept within 8° under and 10° over the holding bank, and never over 25°.
- **Why A4e keeps the yaw hand through the entry:**
  - Both arms enter as `bank20` did, and `bank20` held the yaw.
  - A4e then asks gate A's open question: whether a banked board that is past the entry keeps its heading without the hand.

**The bench:** §1's, on (a) phase 16's address, as Amendment A1 settled.
- U.7 Big seeds 1–4, A0, 8 s, PEEL on, U.7's 15 placed rides, `HANDS=yaw+bank+push`.
- One process per seed runs `hisway:slip0`, `hisway:bank20`, `hisway:lineA3e` and `hisway:lineA4e`.
- That is 30 new rides, with the two controls run again beside them.
- The machine rules are Amendment A1's.

**The controls:**
1. **Reproduce and inert** (§2.1–2.2). The `slip0` and `bank20` rows equal gate A's arms run (`armsa`) byte for byte, on all four seeds. If not, stop and report before reading the arms.
2. **The entry is A1's.**
   - Every A3e and A4e row up to tS 0.95 s equals A1's on the same ride, byte for byte, apart from the script's name.
   - Each ride's first difference falls between 0.95 and 1.05 s.
   - If not, stop and report.
3. **The ledgers close** (§2.3), slopes 0.99–1.01, on every arm.

**The gate.** §3's lines are unchanged. Gate A passes if A3e meets all of A.1–A.5, with A1 of the same run as A.5's control:
- **A.1** riders on the face: at least 13 of 15 at 4 s, 12 at 6 s and 11 at 8 s;
- **A.2** p50 ground speed at least 9.0 m/s at 4 s and 6 s, and at least 8.5 m/s at 8 s;
- **A.3** p50 distance ahead of the crest within 2–6 m at 2, 3, 4, 6 and 8 s;
- **A.4** at most 1 crest fall of 15: within 1.5 m of the crest 0.25 s before the fall;
- **A.5** no more falls within 2 s than A1.

**Read beside the gate:**
- A4e against A3e after the hand-over: the heading from the wave's travel and the slide, at 1, 1.5, 2, 3, 4, 6 and 8 s;
- the hand's, the rider's and the water's roll moments, by arm;
- the ankle's |aT| p50 and p90 over tS 0–0.5 s and 0.9–1.5 s;
- the bank against its target;
- each ride's lowest reserve.

**The stop:**
- **If A3e fails any line,** gate A fails for good and the round stops (his word, and §8.1).
- **§8.3** is read by seed pair, as before.
- **If A3e passes,** gate B is costed first. It then runs on Fable at xhigh, with A3e's entry and loop as §4's "the loop".

**The coordinator's expectation, before any row:**
- **A3e:** its falls within 2 s can only come after the hand-over, since A1 has none.
  - The risk is the hand-over itself: on A3 the loop asked about 24° at 1 s, so the target climbs again from 20° at 25°/s.
- **A4e:** unknown. On A4 the slide grew to a p50 of 5.7°, with the entry's falls mixed in.

**Reason:** his word. It tests the loop after an entry known to keep the riders standing, and moves no line.
