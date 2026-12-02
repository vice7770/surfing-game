# 3.8i registration: the way out of a long turn

*Builder: Claude Opus 5.5, high effort. Written 2026-12-02, 09:45–09:54 UTC, after the brief's reading and a look at 3.8h's
`bl` rows (below), while the identity control and the switch-off quick report ran, and **before any arm's row existed**.
No arm has been run. The commit that carries this file is pushed before the first arm starts.*

*A change of normal arrived at about 09:40 UTC (the coordinator, on Vicente's "Yes, braced is normal" of about 09:35):
"today" in rule 9's lines 2–4 is now his address with `&legTwist=braced`. `bl` and `b1` are already braced. Every
comparison below is read against braced first; the old normal (`&cueLater=on&plantFloor=6`, no braced) is kept beside it
where a report reads it (the full report's lines 3 and 4, as 3.8g's `full4.py` reads them). The baseline files and
`scripts/stability-report.ts` are not edited here.*

## 0. What was read and seen before this was written

- **Read:** the brief; the handoff's rules 2, 5 (with his 09:29 ruling), 8, 9 and 10 and its traps; 3.8h's README (all,
  §3–§7, §13 and §16 closely), `REGISTRATION.md`, `advisor-drag.md` with the coordinator's check, its `tools/` (`rows.py`,
  `release.py`, `split.py`, `budget.py`'s rides, `entry.py`, `samerows.py`, `samelabels.py`, `samequick.py`, `queue.py`,
  `read-all.sh`) and its outputs; the consult log's exit history on `claude/the-record` (3.6p's review, 3.6u's and 3.6w's,
  3.8d's, 3.8e's and 3.8f's, 3.8h's and the 3.8i dispatch); `claude/compress-exit`'s README head (the catch there is the
  old rider's legs rising no faster than the stance's spring can catch the body: not this exit); 3.6x's README §0.1–§0.5,
  §0.16 (amendment 5's complete restore) and §1 (one ride's cost), and `plannedTurn.ts`.
- **The code:** `AttachedRider` (`prepareBank` and the lean's pace, LEAN_IN_RATE's note, `twistStep` and the twist asked,
  `predictiveBank` and its tick call, `planTick`, `balanceStep` and the trim, `waterForces`, `overHollow`, `resetBalance`),
  `PredictiveController.tick` (its commands, the `planned` hook, the clamps, the command history the filter is fed),
  `BoardBody.placeHollow` and `hollowWetAt`, `RideSession.step`'s inputs, `stability-report.ts`'s jobs and options.
- **Seen in `bl`'s rows (3.8h's, read only; `explore/peek.py`, `twist0.py`, `view.py`):**
  1. **The twist asked is 0 on every row.** The probe's `kTw` (the tick's twist asked) is 0 on all 34,613 frames that carry
     it. On his address no input asks a twist (`RideInput.rotate` is never sent, and Snap is not held), so `twistAsked` is 0
     and "hold it at its value at the release" or "drop it to 0" would both be today's ride. What has a value at the
     release is **the hips' twist torque the balance sends** (`heldTwist`, the balance's second command beside the ankle):
     on the 13 slow-end rides it is −94 to +100 N·m at the release and swings across ±100 N·m (its limit) every 0.1–0.2 s
     in the half second after it. And the twist body itself is turned toward the steer at the release (+20° to +49° on 5
     of the 6 Compress slow-end rides). §1 reads the brief's E-twist on the command, and adds the reference as an arm of my
     own.
  2. **The six Compress slow-end falls are not one kind** (toward the steer; tS):
     - `s1:w6:compress:left`: the body at 66° at the release, past the lean asked; over at 3.37, at speed.
     - `s3:w6:compress:right`: the body at 21° at the release, then in to 70° by 3.5 at 9–10 m/s (yaw up to 200 deg/s), the
       twist at +49°; over at 3.72.
     - `s1:w6:compress:right`: the body 53° at the release, 25° at 3.5; the turn dies at 25° and both go over at 3.88. The
       classic slow end.
     - `s2:w6:compress:left`: upright by 3.78, then a slow topple to the outside at 2–4 m/s, over at 5.32.
     - `s1:w11:compress:left`: upright by 3.70, then the board stalls (0.5 m/s) under the breaking wave; over at 4.72.
     - `s3:w7:compress:right`: up to 12° by 4.0, the board speeds up again to 7 m/s and the body leans back in with no
       stick; over at 4.98.
  3. **The probe's `bl` rows were also read with this round's reader** (`tools/arms.py` on `bl` against itself and on
     3.8h's D-dry, which it reproduces: Compress 6, Crouch 6 and tall 1 slow-end falls; deep balance falls after the
     release 21 and 19, tall 11 and 11).

## 1. The arms

*Each is identity by default, read by no address and never served. Each acts only after the release (REL, tS 3.0 on the
2 s bench), except E-hollow (§1.6). The bench: 3.8h's `bl` (his address with the braced legs, `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`;
Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3; all ten scripts; the stance from tS 0.2, the full stick ±1 from tS 1.0 for
2.0 s, HOLD 6 s), with this round's probe `exit-probe.ts` (3.8h's `turn-probe.ts` plus the two drive options and the exit's
clock in the `o` row).*

**The exit's clock (`src`, for the knobs):** `AttachedRider` keeps, on every standing ride, `exitClock`: −1 until the stick
has been past its deadband (STEER_DEADBAND, 0.05) and while it is, then 0 on the first substep with it back inside, rising
by the substep. Nothing reads it unless an exit knob is set. The drive options use the drive's own REL (TURN_AT + the
steer's span), which is the same frame on this bench.

| arm | what | how | mechanism (why it might keep him up) |
| --- | --- | --- | --- |
| **E-pace2** | the lean asked returns at 2× today's pace after the release (2.8 rad/s) | knob `exitPace=2` (`prepareBank`: the lean asked's pace × 2 while `exitClock` ≥ 0) | the body is still leaning when the board slows (19° at the 4 m/s entry); the reference falls 50° → 0 in 0.31 s instead of 0.63 s, so the balance asks the body up sooner |
| **E-pace4** | the same at 4× (5.6 rad/s; 0 in 0.16 s) | `exitPace=4` | the dose: is faster always better, or does the body stop following (the ankle at its bound) |
| **E-twist-hold** | the hips' twist command held at its value at the release for 0.3 s | `exitTwist=1`: over the 18 control ticks from the release's first, the balance's twist command `u[1]` is the command it sent on the last tick before the release, set before its clamp (which still binds); the filter and predictor are fed it | the balance's own twist swings ±100 N·m in the run-on; a steady hip torque takes that out of the first 0.3 s |
| **E-twist-drop** | the hips' twist command dropped to 0 at the release for 0.3 s | `exitTwist=2`: the same ticks, `u[1]` = 0 (the joint's passive spring and damper stay) | the hips let go; the board's yaw is free of their kicks |
| **E-trim** | his own trim forward (W) at +1 from the release for 0.5 s | drive option `EXIT_TRIM=1` (`EXIT_TRIM_FOR=0.5`): the trim input on scripts with a steer | the weight forward lowers the hull's attack (the advisor: the slow, nose-high board pays the planing hump's drag; a real surfer re-planes by moving the weight forward) |
| **E-hollow** | the existing deck hollow | `&deckHollow=on` on the address (the switch as it is; the transom's air path left out) | the deck and the standing legs over the hollow stay dry; half of the advisor's fix |
| **E-twist-ref** (mine) | the twist the balance is asked (its reference, `twistAsked`) set to the twist body's own angle at the release, for 0.3 s | `exitTwist=3`: over the same 18 ticks the tick's twist asked is the twist body's angle latched on the release's first tick (within TWIST_BODY_RANGE), in place of 0 | the twist is turned +20° to +49° toward the steer at the release on most Compress slow ends; the balance, aiming at 0, unwinds it, and the hips' reaction turns the board toward the steer: the run-on. Asking for the twist it has removes that unwinding. It is also the brief's word "the twist asked" read literally on the reference (§0 item 1), so both readings are run |
| **E-rise** (mine) | the held stance let go at the release (Compress or Crouch), his own keys | drive option `EXIT_RISE=on`; tall has no stance to let go and is unchanged | 12 of 3.8h's 13 slow-end falls are deep, and tall falls at speed instead; the deep body's water is in the low legs; the sport's exit straightens as the board comes flat (the Kirra read: tall → low → tall). A diagnostic of the stance's part: rule 5 asks Compress held, so this cannot be his Compress answer |

### 1.6 E-hollow cannot meet the first control

The switch is the brief's "existing switch", and it acts whenever one rail is out and the board planes, from the stand.
During the 2 s turn one rail is out, so **its rows differ before the release by design**. It is run as named (the advisor's
half fix as it would ship), and its control is replaced by: the turn by tS 3.0 and the state at the release, paired with
`bl`, reported beside its exit. I do not build an exit-only hollow: 3.8h's D-dry already took all the standing body's
water away from the landing on, and saved none of the 13 slow-end falls.

## 2. The src change (one guarded addition)

- `wobbleKnobs.ts`: `exitPace` (1) and `exitTwist` (0); `wobbleOff()` covers both.
- `AttachedRider.ts`: the exit's state (`exitPressed`, `exitClock`, `exitTicks`, `exitTwistAt`; reset in `resetBalance`);
  the clock in `prepareBank`; the pace's factor; in `predictiveBank`'s tick, only under `exitTwist`, the ticks and the
  command or reference set; `EXIT_TWIST_TICKS` = 18.
- `predictiveBalance.ts`: `twistHeld` (NaN): when finite, the twist command before its clamp. NaN unless `exitTwist` 1 or
  2 acts.
- `exitKnobs.test.ts`: identity by default; each knob is today's ride, frame for frame, up to the release's frame and differs
  after it; `exitPace=4` steps the lean asked 4× on the release's frame; `exitTwist` 1 and 2 put the held or zero command on
  the release's frame and the 17 after it, and not on the 19th; no knob acts on a ride with no release. 5 of 5, with the
  gain lock and the touched suites (100 of 100 tests in 10 files, run by path) and `tsc -b` clean, before this commit.

## 3. The measures (`tools/arms.py`; committed with this file)

*Every arm against `bl`, ride by ride. Labels by the report's own cause rule (`stability-report.mjs --mode full --only big
--reuse`, the bundle built from this src). REL = 3.0. Signs toward the steer; vS the `o` row's speed through the water along
the heading; bank and roll from the world's vertical; H the heading change toward the steer since tS 1.0 (world).*

- **The turns up at the release:** stood, no fall at or before REL, a standing frame at REL.
- **A slow-end fall:** a turn up at the release that goes below vS 4 m/s on a standing frame after REL, before its fall,
  and then falls by balance (3.8h's S).
- **Compress's slow-end falls, the registered count (C-slow):** of `bl`'s six Compress slow-end falls, those that still
  fall by balance after the release in the arm, at any speed; plus the arm's own Compress slow-end falls on rides that were
  not among them. (So a ride that now goes over at speed is not counted as saved.) The same for Crouch beside it (X-slow),
  and the S rule's plain count beside both.
- **Every deep balance fall after the release** (Compress + Crouch turns up at REL), and **tall's**.
- **The lean at the 4 m/s entry:** |bank| at the first standing frame after REL with vS < 4, median over the rides that
  enter, by stance, and over the slow-end falls alone.
- **Paired with `bl`** (turns up at REL in both): vS at REL + 0.5; **the run-on** H(REL + 0.5) − H(REL); H by REL (the turn
  by tS 3.0; 0 by construction for every arm but E-hollow). Medians of the arm less `bl`, with the count of rides each way.
- **The limits after the release** (REL to REL + 0.5, standing frames): the share with the ankle's command at its bound
  (`aSat`) and with the twist's raw command past its limit.
- **Both goals per arm:** stability (the falls above) and agility (the turn by 3.0, the run-on, the speed kept).

## 4. The controls

1. **Each knob at identity equals `bl`:** the probe from this src with no knob and no option (`id`, seeds 1–3, started
   09:48 UTC) equals 3.8h's `bl`, f, o, w and b rows in order on every field `bl` prints (`samerows.py`, KINDS f,o,w,b),
   and its labels equal `bl`'s ride for ride.
2. **Each arm's rows before the release equal `bl`'s** (`tools/same_pre.py`): per ride, every f, o, w and b row with
   tS < REL equal on every field `bl` prints, and the first difference on each ride at tS ≥ REL. E-rise's tall rides and
   every arm's straight rides and twins equal `bl`'s whole. E-hollow is the exception (§1.6).
3. **The src change:** the switch-off quick report (this src's two bundles, `--mode quick --jobs 2`, started 09:49 UTC)
   gives 26 of 26 ride lines identical to `baseline-quick.json`; the switch-off full report (this src's bundles, `--mode
   full`) gives 227 of 227 identical to `baseline-full.json`, before the hand-back; `tsc -b` clean; the gain lock and the
   touched suites by path; `SurfZoneSimulation.test.ts` in the background with a generous timeout, its time stated.

If a control fails, its arm's rows are not read until the cause is found.

## 5. Predictions (before any arm's row; low confidence)

*C-slow is `bl`'s 6; Crouch's 6; deep balance falls after the release 21; tall 11; the lean at the 4 m/s entry (deep,
median over the rides that enter) Compress 24.7°, Crouch 13.1°.*

| arm | C-slow | Crouch's | deep falls after REL | tall | the lean at the entry | the run-on (Compress, paired median) | vS at REL + 0.5 (deep, paired median) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E-pace2 | 5 (4–6) | 5 (4–6) | 19 (17–23) | 10 (9–13) | lower by 3–8° | −5 to +5° | −0.3 to +0.2 |
| E-pace4 | 5 (4–6) | 5 (4–6) | 19 (16–24) | 10 (8–13) | lower by 4–10° | −8 to +8° | −0.4 to +0.2 |
| E-twist-hold | 6 (5–7) | 6 (5–7) | 22 (20–24) | 11 (10–13) | ±3° | +0 to +6° (the held command unwinds the twist on most) | −0.3 to +0.1 |
| E-twist-drop | 6 (5–7) | 6 (5–7) | 21 (19–23) | 11 (10–13) | ±3° | −5 to +3° | ±0.2 |
| E-trim | 6 (5–6) | 6 (5–6) | 20 (19–22) | 11 (10–12) | ±3° | −3 to +3° | +0.1 to +0.4 |
| E-hollow | 6 (5–7) | 6 (5–7) | 20 (18–23) | 11 (9–13) | ±4° | ±4° | 0 to +0.5; H by 3.0 0 to +3° |
| E-twist-ref | 5 (4–6) | 6 (5–7) | 20 (18–22) | 10 (9–12) | ±4° | **−2 to −10°** (no unwinding) | 0 to +0.3 |
| E-rise | 5 (4–6) | 4 (3–6) | 20 (17–24) | 11 (by construction) | ±5° | ±5° | 0 to +0.4 (Crouch) |

- **Overall: no arm brings C-slow to 1 or fewer** (about 90 %). At most two Compress rides look savable by an exit:
  `s1:w6:compress:right` (the classic, by the lean's pace) and `s3:w6:compress:right` (the body going in after the
  release with the twist at +49°, by the twist's reference). The other four are decided at the release (`s1:w6`, left), or
  come later than any exit acts (the outward topple, the stall under the wave, the re-lean at 7 m/s).
- **So I expect part 2 to run.**

## 6. The reading rules

- **The part 2 condition (the brief's Q3):** part 2 runs unless some part 1 arm has **C-slow ≤ 1**.
- **"Helps":** C-slow ≤ 4 (at least two fewer than `bl`'s 6: one ride is the null-change floor) with the deep balance
  falls after the release ≤ 21 and tall's ≤ 12.
- **The 1 s turn** (3.8h's `b1` drive: the stick for 1.0 s, HOLD 5, REL tS 2.0) for every arm that helps, against 3.8h's
  `b1`: the deep and tall balance falls after the release, the run-on, vS at REL + 0.5, the turn by 2.0 (unchanged) and by
  2.5.
- **The full report** (`stability-report.mjs --mode full --jobs 3 --ride-bundle exit-probe.mjs`, the arm's knob or option,
  `--extra '&cueLater=on&plantFloor=6&legTwist=braced'` given explicitly) for the arm that helps most: the lowest C-slow,
  then the fewest deep balance falls after the release, then the lowest Crouch count. If none helps, the same order picks
  the arm, and it is labelled "helps none". Lines 3 and 4 read against braced first (3.8a's braced full report,
  `<old scratch>/38a/full-on/`, read only) and against the old normal beside (`baseline-full.json`), with 3.8g's
  `full4.py`. Its rides with no steer must equal braced's full report ride for ride (the exit never acts there).
- **Each arm's reading:**
  - **E-pace:** if the lean at the entry drops ≥ 5° (deep median) and C-slow by ≥ 2, the lean's return pace is a lever.
    If the lean drops and the falls do not, the lean at the entry is not the only decider. If the lean does not drop, the
    body cannot follow a faster reference: read with the ankle at its bound from REL to REL + 0.5 (a rise of 0.1 or more
    says the ankle binds).
  - **E-twist (hold, drop, ref):** the sign of the run-on's paired change says which way the hips' twist after the release
    drives the run-on; C-slow and the lean at the entry beside it.
  - **E-trim:** if vS at REL + 0.5 rises ≥ 0.3 m/s (deep median) and the falls do not drop, speed in that range does not
    decide them; if the speed does not rise, the trim's lever is too small at +1 for 0.5 s.
  - **E-hollow:** read with its turn by 3.0 and its state at the release beside its exit; against D-dry.
  - **E-rise:** Compress and Crouch beside each other; if the deep falls drop with the stance let go, the deep stance's
    exit is a lever, but it is not the Compress answer rule 5 asks for.

## 7. Part 2 in outline (detailed in an amendment before any part 2 run, if §6's condition is met)

- **The hook:** 3.6x's `PlannedTurn` with a time base at the release: its clock starts on the first control tick with the
  stick back inside its deadband after the press, the side latched at the press; knots every 0.2 s over about the first
  second (zero at 0 and 1.0 s); the same four channels and bounds (the ankle ±0.25 rad, the twist ±100 N·m, the lean asked
  ±50° within the full stick's ask, the twist asked ±0.87 rad), every game clamp binding the totals. The turn by tS 3.0 is
  then unchanged by construction.
- **The search:** 3.6x's CMA-ES (λ 16, σ₀ 0.3, 400 rides per search, two generator seeds) on `bl`'s six Compress slow-end
  rides, one process per wave (five), the sea's restore used only where every restored control is identical to the first
  generation's (amendment 5's complete restore where the plain one is not exact); every best plan replayed fresh.
- **"Exists":** the fresh replay lasts to the hold (tS 6.0), with the turn by 3.0 unchanged, identical to its search ride.
- **The cost** is sized from one ride's measured cost before the searches start; the cap is about 6 h at 6 processes.

## 8. Amendment 1 (2026-12-02, 09:58–10:02 UTC): his rule 12, before any arm's row is read

*Written after the coordinator relayed Vicente's guidance of about 09:56 UTC (now rule 12 in the handoff,
`claude/ride-everything` `ab20d230`): "I recommend maintaining a low, compressed athletic stance with knees bent and weight
centered—and yes, keeping your legs elevated and mostly dry above the water's surface is essential for speed, stability,
and control." When it arrived, only `pace2` seed 1 had started (09:54:40) and no arm's row had been read. The first queue
was stopped at 09:58 and restarted at 10:00 with the changes below; `pace2` seed 1 kept running.*

1. **E-rise is withdrawn.** It let the stance go at the release, and rule 12 keeps the stance low and compressed through
   the way out: no arm stands him up. It never ran.
2. **E-trim is replaced by E-centre: his weight centred over the feet's middle, not pushed forward.** E-trim (+1 for 0.5 s)
   never ran.
   - **The load point is read in the rows** with the probe's v2 (`exit-probe.ts` §(4), read-only columns, the same
     physics): the contact's centre of pressure along the board `cpZ`, the front foot's share `fSh`, the feet's middle
     `fMid`, half their span `fHalf`, and the trim's target `cpT`. Every arm queued after 10:00 runs on v2.
   - **Without an arm:** `idc`, v2 with no knob, seeds 1–3 (first in the queue). It is also v2's identity control against
     `bl` (§4 item 1).
   - **E-centre's trim, per ride, computed from `idc`'s own rows by this rule and nothing else:** over the standing frames
     from REL to REL + 0.5 s, the mean offset of the load point from the feet's middle, o = mean(`cpZ` − `fMid`) (m, + toward
     the nose). The trim moves the pitch ankle's target by trim × TRIM_PRESSURE (0.2) × `fHalf`, so the trim that centres it
     is **−o / (0.2 × `fHalf`), clamped to ±1**, sent from REL for 0.5 s (`EXIT_TRIM_FILE`). A ride whose offset is within
     ±0.01 m gets no trim (it is centred already). If the clamp binds on most turns, the trim cannot centre the load, and
     that is the finding; the ride is still run at ±1.
   - **Reported:** the load point (the median over rides of each ride's mean `cpZ` − `fMid`, and of `fSh`) from REL to REL
     + 0.5 s, with the arm (E-centre) and without it (`idc`), by stance; and vS at REL + 0.5, the hull's attack if it moves
     (the `b` row's board axes against the flow), beside E-centre's falls.
   - **Its prediction:** C-slow 6 (5–6), Crouch's 6 (5–6), deep falls after the release 20 (19–22), tall 11 (10–12); vS at
     REL + 0.5 (deep, paired) −0.1 to +0.3 m/s. If the load already sits within ±0.01 m of the middle on most turns, E-centre
     is today's ride there and changes nothing.
   - **Its reading:** as E-trim's (§6), with the load point beside: if the load moves to the middle and neither the speed
     nor the falls move, where his weight sits fore and aft is not the lever at the slow end.
3. **The water on his body (the `b` row's `Frw`) is reported for every arm**, with `bl`'s beside: its mean along the board's
   level track through the water (N, − a drag) and its mean size, from REL to REL + 0.5 s, without the last 0.25 s before a
   fall (the coordinator's correction to 3.8h), by stance. E-hollow is the direction he wants for the legs; the advisor's
   transom air path is not built here (a separate round, 3.8j).
4. **Unchanged:** the other arms, the measures, the controls, the predictions and the reading rules; "helps" and the part 2
   condition (§6). With E-rise gone there are seven arms: E-pace2, E-pace4, E-twist-hold, E-twist-drop, E-centre, E-hollow
   and E-twist-ref.

## 9. Amendment 2 (2026-12-02, about 11:20 UTC): part 2's details, before any search runs

*Written after E-pace2, E-pace4 and E-centre were read (C-slow 7, 7 and 6) and while E-twist-hold, -drop, -ref and E-hollow
run. **Part 2 starts only once all seven arms are read and none has C-slow ≤ 1** (§6); if one has, part 2 does not run.*

- **The hook** (`src`, committed at `9a35efe9`; `exitKnobs.test.ts`): `PlannedTurn(values, { from: 'release', step: 0.2 })`.
  Its clock starts on the first control tick with the stick back inside STEER_DEADBAND after a press, on the side the stick
  was pressed to; four knots per channel at 0.2, 0.4, 0.6 and 0.8 s, zero at 0 and 1.0 s; 3.6x's four channels toward the
  turn's side, each within its bound (the ankle's command ±0.25 rad, the twist's command ±100 N·m, the lean asked ±50°, the
  twist asked ±0.87 rad), and every game clamp binds the totals (the lean asked within the full stick's ask at the speed then,
  the ankle's range and the rail's bite with the overflow to the hip, the twist's limit and the feet's grip). Rule 12: the
  stance is not a channel; Compress stays held to the hold's end.
- **The probe:** `exit-search.ts` (3.6x's `search.ts` plus: the plans from the release; the score below; the release
  measures in the outcome; `RIDER_KEYS` with the switches since 3.6x). His address with the braced legs, `bl`'s drive.
- **The cases:** `bl`'s six Compress slow-end falls, by wave: s1 w6 (left and right; split in two processes by generator
  seed, as 3.6x split s1 w5), s1 w11 (left), s2 w6 (left), s3 w6 (right), s3 w7 (right): six processes. Two searches per case
  (generator seeds 1 and 2), CMA-ES λ 16, σ₀ 0.3, 400 rides each (3.6x's).
- **The score:** a ride that lasts to the hold (no fall, last standing frame at tS ≥ 6.0): 4000 + 0.001 × its lowest balance
  reserve from REL on; a fall at tS T: 100 T + that reserve; never stood: −1.
- **The restore:** the complete restore (`RESTORE=complete`, 3.6x's amendment 5) on every wave. A search counts only if every
  restored generation's control is identical to the first generation's (its `ctl` rows), and the first generation's control
  equals `bl`'s ride on every shared field (`tools/ident_bl.py`).
- **"Exists":** the case's best plan, replayed fresh (`MODE=replay`: a new process, the sea from its start, no restore),
  lasts to the hold, and its stand, f and o rows equal its search ride's in every field (the `rid` tag left out). **"Not
  found":** both searches of 400 rides without a lasting ride.
- **Reported** (`tools/part2.py`): per case, exists or not; for the best plan, the lean at the 4 m/s entry, the run-on, vS at
  REL + 0.5, the ankle at its bound and the twist at its limit from REL to REL + 1.0, and the plan's parts sent; whether one
  shape recurs across the cases that exist (the plans' signs per channel and their cosines).
- **The cost, measured before any search** (`smoke`, the search probe on s3 w7, λ 4, two generations, 11:03–11:17 UTC; its
  planned rides' outcomes were not read): reaching the wave 11.3 min (spin-up 81 s); a generation 84 s (the sea's 751 steps
  74–76 s; the riders 1.8–1.9 s each). The control was identical to `bl`'s ride (600 of 600 rows on the shared fields) and the
  restored generation's control to the first's; the complete restore wrote 603 values and found 17,218 the same, none missing.
  **So a process of 2 searches (32 riders and its controls) costs about 75 + 34 × 1.9 ≈ 140 s a generation, 25 generations
  ≈ 60 min, plus 5–12 min to its wave: about 70 min, six processes at once.** Under the 6 h cap; nothing is cut. If the
  machine gives fewer than six slots (another round shares it), the wall time grows, not the searches.
- **Predictions (before any search number):** an exit exists on 2–4 of the 6 cases, not on `s1:w6:compress:left` (the body
  past 60° at the release, over 0.37 s later) and likely not on `s1:w11:compress:left` (the board stalls under the breaking
  wave); where one exists it lowers the lean before the board slows (the entry's |bank| under 10°), and no single shape
  recurs (cosines under 0.5), as in 3.6x.
