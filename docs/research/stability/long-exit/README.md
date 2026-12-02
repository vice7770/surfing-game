# 3.8i: the way out of a long turn

*Builder: Claude Opus 5.5, high effort, 2026-12-02, from 09:32 UTC (times below are UTC). Branch `claude/long-exit`, from the
brief `5727d9af` (on `claude/after-turn` `fa4e516e`). Brief: `BRIEF.md`. Registration: `REGISTRATION.md` (`38777cca`, pushed
09:54 before any arm ran; amendment 1 `da8bd75c`, 10:02, his rule 12, before any arm's row was read).*

**Status: work in progress (part 1 running).** This file is filled in as the arms finish; the sections marked *(pending)*
are not yet measured.

## 1. The question

From the state a long turn leaves at the release, can the surfer come up before the board slows, and with what? (1) Can a
change to the way out alone keep Compress up after the 2 s turn, without touching the turn while the stick is held? (2) If
none does, does an exit exist at all within the body's limits? (His ruling of about 09:29 UTC under rule 5: "Yes, he should"
stay up after a long full turn into the flat bottom of the wave. Target: Compress's slow-end falls after a long turn, none;
Crouch's beside them; tall may fall.)

Two of his rulings arrived during the round and shape it:
- **Braced is normal** (about 09:35 UTC; relayed 09:40): every comparison is read against braced first. `bl` and `b1` are
  braced already; the full report's lines 3 and 4 are read against 3.8a's braced full report, with the old normal beside.
- **Rule 12** (about 09:56 UTC): "a low, compressed athletic stance with knees bent and weight centered", the legs "elevated
  and mostly dry". So no arm stands him up (E-rise withdrawn before it ran), the trim centres his weight instead of pushing
  it forward (E-trim became E-centre before it ran), and the water on his body is reported for every arm (amendment 1).

## 2. The arms and their mechanisms

*The bench is 3.8h's `bl` drive: his address with the braced legs (`?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`),
Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3, all ten scripts; the stance from tS 0.2 and held to the hold's end; the full
stick ±1 from tS 1.0 for 2.0 s; the release REL at tS 3.0; HOLD 6 s. The probe is `exit-probe.ts` (3.8h's `turn-probe.ts`
plus the exit's drive options and read-only columns). Each arm is identity by default, read by no address and never served,
and acts from the release (E-hollow excepted, §2.1).*

| arm | what changes after the release | how | the mechanism tested |
| --- | --- | --- | --- |
| E-pace2 | the lean asked comes back at 2× today's 1.4 rad/s (50° to 0 in 0.31 s) | knob `exitPace=2` | the body still leans when the board slows; asked up sooner, does it come up sooner? |
| E-pace4 | the same at 4× (0.16 s) | `exitPace=4` | the dose, and whether the body follows once the ankle binds |
| E-twist-hold | the hips' twist command held at its value before the release, for 0.3 s | `exitTwist=1` | the balance swings the twist ±100 N·m in the run-on; a steady hip instead |
| E-twist-drop | the hips' twist command at 0 for 0.3 s | `exitTwist=2` | the hips let go (the joint's passive spring and damper stay) |
| E-twist-ref (mine) | the twist the balance aims for set to the twist the body has at the release, for 0.3 s | `exitTwist=3` | today it aims at 0 and unwinds a 20–50° twist; the hips' reaction turns the board on, which is the run-on |
| E-centre | his weight centred fore and aft over the feet's middle, for 0.5 s | his trim input, per ride, from the load point without an arm (`idc`; amendment 1) | rule 12; the nose-high slow board |
| E-hollow | the existing deck hollow | `&deckHollow=on` | rule 12's dry legs; half of the advisor's fix |
| ~~E-trim~~ | his trim at +1 for 0.5 s | — | replaced by E-centre before it ran (rule 12) |
| ~~E-rise~~ (mine) | Compress or the tuck let go at the release | — | withdrawn before it ran (rule 12: no arm stands him up) |

- **"The twist asked" (the brief's E-twist) is read on the hips' command,** because the twist the balance is asked
  (`twistAsked`, the tick's reference) is 0 on every row on his address: `kTw` is 0 on all 34,613 frames of `bl` that carry it
  (no input asks a twist; Snap is not held), so holding it or dropping it would be today's ride. The command has a value at
  the release (−94 to +100 N·m on the 13 slow-end rides) and swings across its ±100 N·m limit every 0.1–0.2 s after it
  (`explore/twist0.py`). The literal reading, on the reference, is E-twist-ref.

### 2.1 E-hollow cannot meet the first control

The switch acts wherever one rail is out and the board planes, from the stand, so its rows differ before the release by
design. It is run as named (the advisor's half fix as it would ship); its turn by tS 3.0 and its state at the release are
reported beside its exit. No exit-only hollow was built: 3.8h's D-dry took all the standing body's water off and saved none of
the 13 slow-end falls.

### 2.2 The src (one guarded addition, `38777cca` and `9a35efe9`)

- `wobbleKnobs.ts`: `exitPace` (1) and `exitTwist` (0), covered by `wobbleOff()`.
- `AttachedRider.ts`: the exit's state (`exitPressed`, `exitSide`, `exitClock`, `exitTicks`, `exitTwistAt`; reset with the
  balance): the clock starts at 0 on the first substep with the stick back inside STEER_DEADBAND after a press. The lean
  asked's pace × `exitPace` while the clock runs; under `exitTwist`, over 18 control ticks from the release's first, the
  command or the reference set. For part 2: `planTick` starts a plan timed `from: 'release'` on the exit clock.
- `predictiveBalance.ts`: `twistHeld` (NaN): when finite, the twist command before its clamp; the filter and the predictor
  are fed the command sent.
- `plannedTurn.ts`: an optional timing (`from: 'press' | 'release'`, `step`); by default 3.6x's, bit for bit.
- `exitKnobs.test.ts` (6 tests).

## 3. The registration

`REGISTRATION.md`: the arms (§1), the measures (§3), the controls (§4), the predictions (§5), the reading rules (§6), part 2's
outline (§7) and amendment 1 (§8). The registered count is **C-slow**: of `bl`'s six Compress slow-end falls (a turn up at the
release that goes below vS 4 m/s on a standing frame after it and then falls by balance), those that still fall by balance
after the release, at any speed, plus the arm's own new Compress slow-end falls; the same for Crouch (X-slow). Part 2 runs
unless some arm has C-slow ≤ 1. An arm "helps" at C-slow ≤ 4 with the deep balance falls after the release ≤ 21 and tall's ≤ 12.

## 4. Part 1's results

*Every arm against 3.8h's `bl` (braced, his address), Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3; the turns up at the
release (tall 15, Compress 16, Crouch 17). Labels by the report's own cause rule. Toward the steer; vS the `o` row's speed
through the water along the heading; bank from the world's vertical; H the heading change toward the steer since tS 1.0
(world). `tools/table.py`, `tools/arms.py` (`out/arms-<arm>.out`), `tools/release.py` (`out/release-<arm>.out`).*

### 4.1 The table

*C-slow (X-slow): `bl`'s six Compress (Crouch) slow-end falls still falling by balance after the release, at any speed, +
the arm's new ones. Falls after REL: balance falls after the release among the turns up at it. Entry: |bank| at the first
standing frame after REL with vS < 4 m/s, median over the turns that enter. vS and the run-on (H(REL + 0.5) − H(REL)): paired
medians, the arm less `bl`, on the turns up at REL in both. H by REL: the largest |arm less `bl`| (0 by construction but for
E-hollow). The body's water: the `b` row's `Frw` along the board's level track through the water, REL to REL + 0.5, not the
last 0.25 s before a fall, pooled (− a drag). `out/table-part1.out`.*

| arm | C-slow (still + new) | X-slow | deep falls after REL (C, X) | tall | entry C / X / deep | vS REL+0.5 C / X | run-on C / X | H by REL | body's water C / X |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `bl` | 6 | 6 | 21 (11, 10) | 11 | 24.7° / 13.1° / 16.1° | — | — | — | −17 / −93 N |
| E-pace2 | 7 (6 + 1) | 6 | 20 (10, 10) | 12 | 20.5° / 30.4° / 23.5° | −0.05 / +0.01 m/s | −3.0° / −1.2° | 0.00° | −21 / −84 N |
| E-pace4 | 7 (6 + 1) | 7 | 20 (10, 10) | 12 | 14.2° / 35.1° / 23.7° | −0.07 / −0.01 | −4.3° / −2.5° | 0.00° | −14 / −80 |
| E-twist-hold | 6 (6 + 0) | 6 | 21 (11, 10) | 12 | 5.7° / 13.0° / 12.3° | +0.04 / −0.01 | +0.3° / −0.0° | 0.02° | −14 / −93 |
| E-twist-drop | 6 (5 + 1) | 7 | **19** (9, 10) | 11 | 10.9° / 17.8° / 12.9° | +0.00 / +0.01 | −3.5° / −2.8° | 0.04° | −14 / −88 |
| E-twist-ref | 6 (6 + 0) | 6 | 21 (11, 10) | 12 | 13.0° / 12.3° / 12.6° | −0.01 / −0.00 | +0.3° / −0.0° | 0.01° | −15 / −93 |
| E-centre | 6 (6 + 0) | 6 | 21 (11, 10) | 11 | 15.4° / 13.9° / 13.9° | +0.01 / −0.01 | +0.5° / +0.1° | 0.00° | −15 / −95 |
| E-hollow | 6 (6 + 0) | 6 | 21 (12, 9) | 12 | 10.5° / 18.1° / 11.2° | **+0.23 / +0.26** | −2.8° / +2.4° | 13.9° (from the stand) | −19 / **−39** |

- **No arm brings C-slow to 1 or fewer. None "helps"** (C-slow ≤ 4). So part 2 runs (§5), no arm gets the 1 s turn, and the
  full report goes to the arm first by the registered order (the lowest C-slow, then the fewest deep falls after the release):
  **E-twist-drop, labelled "helps none"** (§6).
- **The controls:** every exit arm's rows before the release equal `bl`'s, 98,300 of 98,300 rows and 162 of 162 rides each,
  first difference at tS 3.0, the release's own frame (`out/pre-<arm>.out`). E-hollow's differ from the stand (13,676 of
  98,300 equal; 11 of 162 rides), as registered (§2.1).

### 4.2 Where his weight sits fore and aft (amendment 1's read of `idc`, no arm)

*`idc`: the probe v2, no knob, `bl`'s address and drive; the turns that stood; the contact's centre of pressure along the
board (`cpZ`) less the feet's middle (`fMid`, 0.615 m from the tail), + toward the nose, and the front foot's share of the
load (`fSh`); each ride's mean over the window, frames within 0.25 s of a fall left out; medians over rides
(`explore/load.py`, `out/load-idc.out`).*

| window | Compress: offset / front share (n) | Crouch | tall |
| --- | --- | --- | --- |
| before the turn, tS 0.5–1.0 | −2.6 cm / 0.46 (36) | +1.3 cm / 0.52 (36) | −3.9 cm / 0.44 (36) |
| the turn's last half second, 2.5–3.0 | +4.5 cm / 0.57 (18) | +3.2 cm / 0.55 (19) | +5.1 cm / 0.58 (17) |
| REL to REL + 0.5 | +3.8 cm / 0.56 (14) | +2.6 cm / 0.54 (12) | +6.4 cm / 0.60 (13) |
| REL + 0.5 to + 1.0 | +5.6 cm / 0.59 (12) | +3.2 cm / 0.55 (12) | +8.5 cm / 0.64 (6) |

- **After a long turn his weight already sits ahead of the feet's middle**, in every stance: it moves forward through the
  turn and keeps moving forward as the board slows (the body runs on over the slowing board). So centring it, as rule 12
  asks, means trimming **back**: E-centre's registered trims are −0.68 (median) in Compress, −0.59 in Crouch, and −1 (the
  clamp) on 11 of 15 tall turns (`tools/centre_trims.py`, `out/centre-trims.out`, `out/centre-trims.json`).
- **So the nose-high slow board is not his weight sitting back.** The advisor's "as if the load sat 0.2–0.37 m from the tail"
  is the hull's pitch balance read in Savitsky's terms; his own load point is 4 cm ahead of the middle (0.65 m from the tail)
  at the release. The pitch comes from the hull's side (its pressure centre and wetted length, the advisor's other
  candidates).
- **The trim reaches little:** full trim moves the pitch ankle's target by TRIM_PRESSURE × half the feet's span = 0.2 × 0.315
  m = 6.3 cm; in E-centre the target moved back 3.7 cm (Compress) and the load point 0.3 cm in the trim's half second
  (+3.5 cm against `idc`'s +3.8), then 1.5 cm in the half second after it (+4.1 against +5.6) (`out/load-centre.out`).

### 4.3 Each arm, read by its registered rule

- **E-pace2 and E-pace4: the lean's return pace is not the lever.**
  - The lean asked reaches 0 at REL + 0.4 s (×2) and + 0.2 s (×4), against + 0.7 s. On the deep turns that slow, the body
    comes down faster at first (its bank at + 0.3 s 26.7° with ×2 and 25.9° with ×4, against 31.2°), then **stalls at
    11–15° from + 0.5 s to + 0.8 s whatever the pace** (`bl` 15–18°), 11–17° past the lean asked (`out/release-pace*.out`).
  - The run-on shrinks (−3.0° and −4.3° in Compress, paired medians, none of 13 more), and the turn dies sooner.
  - Compress's lean at the 4 m/s entry drops (24.7° → 20.5° → 14.2°), Crouch's rises (13.1° → 30.4° → 35.1°: the tuck slows
    soonest, and with less run-on it reaches 4 m/s still leaning in), and the deep median rises (16.1° → 23.5° → 23.7°).
  - Not one of `bl`'s Compress slow-end falls is saved: C-slow 7 and 7 (s2:w6:compress:right becomes one), Crouch 6 and 7.
    The ankle does not bind more (its share at the bound from REL to REL + 0.5: Compress 0.28 → 0.27 → 0.21).
  - So, by the rule: the lean at the entry drops in Compress and the falls do not, and in the tuck it rises; asked up faster,
    the body comes up only as far as the slowing board lets it.
- **E-centre: centring his weight does not move it in time, and changes nothing.** The trims were backward (§4.2). The
  load point moved 0.3 cm in the trim's half second and 1.5 cm in the next one. C-slow 6, Crouch 6, deep falls after the
  release 21, tall 11; vS at REL + 0.5 +0.01 m/s; the run-on +0.5°.
- **E-twist-hold: a steady hip makes the slow ends come sooner.** The held command is the last value before the release on
  the 18 ticks, then the loop takes the twist back with a kick (raw 178 N·m on `s1:w11:compress:left`, sent 100). C-slow 6,
  every one sooner (median −0.17 s); the lean at the entry in Compress 5.7° (median of 7) but the falls stay; deep 21; tall 12
  (s2:w15:none:left, which lasts in `bl`, falls at 5.85 s).
- **E-twist-drop: the hips let go for 0.3 s: two Compress falls fewer, no slow end saved.** Compress's balance falls after the
  release 11 → 9 (`s3:w6:compress:right`, the body that went in to 70° at 9–10 m/s with the twist at +49°, and
  `s3:w9:compress:left` last to the hold); the run-on −3.5° (none of 13 more). C-slow is still 6: five of `bl`'s six still fall
  (each 0.07 s sooner, median) and `s1:w11:compress:right`, a fall at speed in `bl`, now crosses 4 m/s inside its roll-over
  (68° of bank). Crouch 7 (s3:w7:crouch:left new), deep 19, tall 11.
  - By the rule: the twist's run-on is the hips': letting them go cuts the run-on, holding them steady does not (+0.3°).

- **E-twist-ref: asking for the twist the body has changes almost nothing.** C-slow 6, Crouch 6, deep 21, tall 12 (s2:w15:none:left
  falls at 6.00 s, as under E-pace and E-twist-hold); the run-on +0.3°; the release timeline is `bl`'s within 1–2°. My
  registered mechanism (the unwinding drives the run-on, so −2 to −10°) is refuted: the twist's reference is not what moves
  the board; the hips' command is (E-twist-drop).
- **E-hollow (the switch as it ships): drier legs and a little more speed, and every slow end only comes later.**
  - It acts from the stand, so the turn differs: H by the release within 8.4° (Compress) and 13.9° (tall) of `bl`'s on the
    same rides (paired medians −0.11° and −0.41°), vS just before the release +0.10 (Compress), +0.17 (Crouch), +0.39 m/s
    (tall); 18 Compress turns reach the release against 16 (`s3:w6:compress:left` among the new ones, then over at 3.02 s), and 16
    Crouch turns against 17.
  - The water on the tuck's body halves (−39 N against −93 N; on `bl`'s Crouch slow ends −92 N against −217 N); Compress's is
    unchanged (−19 against −17 N: its legs sit higher). vS at REL + 0.5 +0.23 (Compress) and +0.26 m/s (Crouch).
  - The deep turns that slow come up cleanly: their bank is 13.7° at REL + 0.5 and 4.5° at + 0.8 s (`bl` 14.8° and 16.3°),
    within 4–6° of the lean asked (`bl` 9–18°) (`out/release-hollow.out`).
  - **And still every one of `bl`'s Compress slow ends falls**, later (median +0.22 s; `s1:w6:compress:right` 3.88 → 4.75 s,
    entering 4 m/s at 1.3° of bank). Crouch's too (6 of 6; `s3:w6:crouch:left` now lasts). Deep falls after the release 21,
    tall 12.

### 4.4 Upright at 4 m/s is not enough: the slow board capsizes him

*`explore/after_entry.py`, `out/after-entry.out`: `bl`'s deep slow-end rides that, under an arm, reach 4 m/s nearly upright
(|bank| < 10°).*

- **In every arm, every one of them still falls**: 0.37–1.28 s after the entry, on a board then moving at 0.5–3.9 m/s
  (mostly under 2 m/s), board and body going over together (|roll − bank| at the end 3–31°), with the ankle at its bound on
  0–0.9 of those frames. In `bl` four of them already entered upright (7–10°) and fell 0.67–1.28 s later.
  - E-hollow: `s1:w6:compress:right` (1.3° at the entry, over 0.77 s later at 0.9 m/s), `s2:w6:compress:left` (9.8°, 1.07 s,
    0.9 m/s), `s1:w6:crouch:right` (5.1°, 0.50 s).
  - E-twist-drop, E-twist-hold, E-pace4: the same rides and the same end (0.37–1.20 s, 1.3–3.4 m/s).
- **So the lean at the entry decides how soon he goes over (3.8h), not whether.** After a long turn the board keeps slowing
  on the flat foot of the wave, to 1–2 m/s, and there the pair capsizes slowly whatever the lean was: the same slow-end
  roll-over 3.8f found on every his-way ride held to 8 s on Medium ("today too"). None of the way-out levers here (the lean's
  pace, the hips' twist, his weight fore and aft, dry legs) keeps the board fast enough to avoid it, and none makes the
  balance hold a board at a crawl.
