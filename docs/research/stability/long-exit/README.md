# 3.8i: the way out of a long turn

*Builder: Claude Opus 5.5, high effort, 2026-12-02, 09:32–14:05 UTC (times below are UTC; part 1's runs 09:48–11:58, part
2's 11:59–13:32, the full reports 11:49–13:58). Branch `claude/long-exit`, from the
brief `5727d9af` (on `claude/after-turn` `fa4e516e`). Brief: `BRIEF.md`. Registration: `REGISTRATION.md` (`38777cca`, pushed
09:54 before any arm ran; amendment 1 `da8bd75c`, 10:02, his rule 12, before any arm's row was read; amendment 2 `4c9ab68c`,
committed 11:19 and on the remote 11:28, part 2's details, before any search ran).*

**Status: done; no design, nothing served.** Every arm is a probe-only knob or drive option, identity by default and read by
no address.

**The answer, in eight lines.**
- **No change to the way out alone keeps Compress up at the slow end** (part 1, §4). Seven exits that act only after the
  release (the lean's pace ×2 and ×4, the hips' twist held, let go or aimed at the body's own, his weight centred, the deck's dry
  hollow) leave `bl`'s six Compress slow-end falls at 6–7 (C-slow) and Crouch's at 6–7.
- **Asked up faster, the body comes down sooner, then stays at 11–17°** as the board slows; the run-on shrinks 3–4°, the turn
  dies sooner, and the tuck reaches 4 m/s leaning in further (§4.3).
- **Upright at 4 m/s is not enough** (§4.4): under every arm, each slow end that reaches 4 m/s nearly upright still goes over
  0.4–1.3 s later, board and body together, on a board crawling at 0.5–3.9 m/s (mostly under 2): 3.8f's slow-end roll-over.
- **His weight already sits 4 cm ahead of the feet's middle after a long turn** (§4.2), so centring it means trimming back; the
  trim moves it 0.3 cm in its half second, and changes nothing.
- **The dry hollow halves the tuck's water** (−39 against −93 N), keeps 0.2–0.3 m/s and gets the slowing turns upright; every
  slow end still falls, about 0.2 s later.
- **An exit search within the body's limits** (part 2, §5; 4,800 rides; every restore exact; every best replayed fresh and
  identical) **finds no way out on the four turns that had turned 45–70° along the flat foot by the release** (0 of 3,200), and
  finds one on the two that had barely turned (4.6° and 27°): a fast drop of the lean asked past zero with the hips toward the
  turn (607 and 411 of 800 last; their lasting plans share a direction, cosine +0.52, not one plan).
- **Letting the hips go for 0.3 s after the release (E-twist-drop)** cuts the run-on 3.5° and saves two Compress falls at speed;
  on the full report Big Compress 9 → 7 with nothing braced keeps lost, but 13 Snap turns fall 0.3–1.7 s sooner (§6).
- **So the slow end after a long turn is the crawling board's, not the way out's**: what is left is keeping the board fast
  there, or a balance that holds a crawling board (§12).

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
  at the release. That points to the hull's side of the pitch balance (its pressure centre and wetted length, the advisor's
  other candidates); this round did not measure it.
- **The trim reaches little:** full trim moves the pitch ankle's target by TRIM_PRESSURE × half the feet's span = 0.2 × 0.315
  m = 6.3 cm; in E-centre the target moved back 3.7 cm (Compress) and the load point 0.3 cm in the trim's half second
  (+3.5 cm against `idc`'s +3.8), then 1.5 cm in the half second after it (+4.1 against +5.6) (`out/load-centre.out`).

### 4.3 Each arm, read by its registered rule

- **E-pace2 and E-pace4: the lean's return pace is not the lever.**
  - The lean asked reaches 0 at REL + 0.4 s (×2) and + 0.2 s (×4), against + 0.7 s. On the deep turns that slow, the body
    comes down faster at first (its bank at + 0.3 s 26.7° with ×2 and 25.9° with ×4, against 31.2°), then **stays at
    11–17° from + 0.5 s to + 0.8 s whatever the pace** (`bl` 15–18°), that far past the lean asked, which is 0 by then
    (`out/release-pace*.out`).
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

## 5. Part 2: the exit search

*Amendment 2 (`REGISTRATION.md` §9; committed 11:19, on the remote 11:28 after a failed first push, before any search ran):
3.6x's `PlannedTurn` timed from the release (knots at 0.2, 0.4, 0.6, 0.8 s; zero at 0 and 1.0 s), its four channels within
3.6x's bounds and every game clamp; `exit-search.ts`; `bl`'s six Compress slow-end falls in six processes, two searches each
(λ 16, σ₀ 0.3, 400 rides); lasting beats any fall; the complete restore; "exists" by a fresh replay identical to its search
ride that lasts to the hold. Started 11:59 UTC.*

- **Its cost, measured first** (`smoke`, s3 w7, λ 4, two generations, 11:03–11:17 UTC; its planned rides' outcomes not read;
  `out/smoke-cost.out`, `out/smoke-ident.out`): reaching the wave 11.3 min (spin-up 81 s); a generation 84 s (the sea's 751
  steps 74–76 s, the riders 1.8–1.9 s each); about 70 min a process of two searches. The control equals `bl`'s ride (600 of
  600 rows on the shared fields); the restored generation's control equals the first's; the complete restore wrote 603 values,
  found 17,218 the same and none missing. Nothing was cut.
- **Its controls:** all six processes ran 25 generations; on every wave every restored generation's control is identical to
  the first's (24 of 24), the complete restore found no value missing (24 of 24 restores), and the first generation's control
  equals `bl`'s ride on every shared field (406, 468, 568, 640, 448 and 600 rows; `out/part2-ident-*.out`). The searches ran
  11:59–13:20 UTC (the s3 processes from 12:14, when slots freed).

### 5.1 Where an exit exists

*Canyon Big, his address with the braced legs, `bl`'s drive; two searches of 400 rides per case; a ride "lasts" with no fall to
tS 6.0. H at REL: the heading turned toward the steer from tS 1.0 to the release (world), `bl`'s and every plan's alike.
`tools/part2.py` (`out/part2-search.out`, `out/part2-replay-*.out`), `tools/shapes.py` (`out/part2-shapes.out`).*

| case | `bl` | H at REL, vS at REL | rides that last (of 400, seeds 1 / 2) | the best plan | fresh replay |
| --- | --- | --- | --- | --- | --- |
| `s1:w6:compress:left` | over at 3.37 (the body at 66° at the release) | 70.5°, 8.5 m/s | 0 / 0 | over at 3.37 | identical; over at 3.37 → **not found** |
| `s1:w6:compress:right` | over at 3.88 (the classic slow end) | 60.0°, 7.8 m/s | 0 / 0 | over at 5.52 (upright at 4 m/s, 6.2°) | identical; over at 5.52 → **not found** |
| `s2:w6:compress:left` | over at 5.32 (the slow topple outward) | 44.9°, 8.7 m/s | 0 / 0 | over at 5.68 (5.7° at 4 m/s) | identical; over at 5.68 → **not found** |
| `s1:w11:compress:left` | over at 4.72 (the stall under the wave) | 53.5°, 8.1 m/s | 0 / 0 | over at 5.58 (13.7° at 4 m/s) | identical; over at 5.58 → **not found** |
| `s3:w6:compress:right` | over at 3.72 (the body in to 70° at 9–10 m/s) | **4.6°**, 9.2 m/s | **322 / 285** | lasts (lowest reserve after the release 0) | identical; lasts → **exists** |
| `s3:w7:compress:right` | over at 4.98 (the re-lean at 7 m/s) | **27.0°**, 10.2 m/s | **223 / 188** | lasts (lowest reserve 0.229) | identical; lasts → **exists** (it reaches 4 m/s at 5.63 s at 15°, 0.37 s before the hold ends) |

- **No plan keeps him up on the four cases that had turned 45–70° by the release:** 0 of 3,200 rides. The best plans only
  delay the fall, by up to 1.64 s (none on `s1:w6:compress:left`, already going over at the release), and on the other three
  they bring him upright before 4 m/s (5.7–13.7°) and he still goes over. This is part 1's §4.4 again,
  now over the body's whole range of exits: once the board has turned 45–70° along the flat foot by the release, no exit
  within the body's limits keeps him up.
- **Plans keep him up on the two cases that had barely turned by the release** (4.6° and 27°, still at 9–10 m/s): 607 and 411
  of 800 rides last. These are the two of `bl`'s six that cross 4 m/s only inside their own roll-over or after a re-lean at
  speed; E-twist-drop alone saved `s3:w6:compress:right` in part 1.
- **What the lasting plans do** (`out/part2-shapes.out`; x = value / bound, toward the turn's side; knots at 0.2, 0.4, 0.6, 0.8 s):
  - the lean asked dropped past zero at once: its first knot's lasting median −0.78 (−39°) on s3 w6 and −0.79 on s3 w7; every
    s3 w6 ride with that knot positive fell, and 79 % with it negative lasted; on s3 w7 6 % against 54 % lasted;
  - the hips' twist toward the turn's side: +0.66 at 0.2 s on s3 w6; +0.76, +0.70, +0.78 through 0.6 s on s3 w7 (with it
    negative 11–18 % last there, positive 54–55 %);
  - the ankle and the twist asked matter less (lasting shares within 0.6–0.8 either way on s3 w6);
  - the two cases' lasting medians have a cosine of +0.52: a shared direction (the lean asked to zero or past it at the
    release, the hips toward the turn), not one plan. The two best plans themselves have a cosine of −0.07.
- **The two best plans, replayed** (`out/part2-replay.out`): on `s3:w6:compress:right` the board then turns on 43.7° in the half
  second (`bl` 56°, into its fall), keeps 7.8 m/s at REL + 0.5 and never drops below 4 m/s to the hold; the ankle is at its
  bound on 0.07 of the frames from REL to REL + 1.0, the twist at its limit on 0.15. On `s3:w7:compress:right` the lean asked
  is held 33–50° to the turn's outside through the second (its four knots −0.94, −0.66, −1.00, −0.71) with the hips pushing
  toward the turn (+89 and +86 N·m at 0.2 and 0.4 s): the run-on is 6.6° (`bl` 14.8°), vS 9.2 m/s at REL + 0.5.
- **So an exit exists where the turn has not yet put the board along the flat foot at the release, and is a sharp drop of the
  lean asked (past zero) with the hips toward the turn. Where the board is already turned 45–70° and slowing, none does.**
  That is the same line 3.8h drew with the heading half a second after the release (every turn at 60° or more fell).

## 6. The full report: E-twist-drop's (it helps none)

*`stability-report.mjs --mode full` from this round's bundles (`rep2`, `9a35efe9`'s src) with `--ride-bundle
exit-probe-v2.mjs` (`PROBE=off`, `KNOBS=exitTwist=2`) and `--extra '&cueLater=on&plantFloor=6&legTwist=braced'` given
explicitly; run in one-process pieces (`--only`, 13:17–13:58 UTC) and read whole (`--reuse`). The 1 s turn: the exit acts from
tS 2.0. Against braced first: 3.8a's braced full report (`<old scratch>/38a/full-on/`, read only), which the coordinator's new
braced baseline (`claude/braced-baseline` `d5331fba`) equals on 227 of 227 rides; the old normal (`baseline-full.json`) beside.
`tools/full4.py`, `tools/regs.py`, `tools/same_nosteer.py`; `out/full4-twdrop.out`, `out/regs-twdrop.out`,
`out/full-twdrop.out`, `out/full-twdrop-vsbraced.out`, `out/twdrop-vs-braced.out`, `out/twdrop-nosteer.out`.*

- **The control:** every ride with no steer (41: his way, the straights, the twins) is identical to braced's in every field,
  and so is every turn that comes off by tS 2.0 (42 of 42): the exit acts only after the release.
- **Line 4 (balance falls by group): against braced met; against the old normal missed on Medium by braced's own two his-way
  rides** (15 against 14; without braced's own, 13).

  | group | old normal | braced | E-twist-drop |
  | --- | --- | --- | --- |
  | tw-catch | 11 | 11 | 11 |
  | tw-ride | 13 | 13 | 12 |
  | med | 14 | 16 | 15 |
  | big | 77 | 52 | 50 |
  | … big tall / Compress / Crouch / Snap / his way | 15 / 19 / 20 / 22 / 1 | 13 / 9 / 6 / 23 / 1 | 13 / **7** / 6 / 23 / 1 |

- **Line 3:** against braced, no ride braced keeps is lost; against the old normal, three lost, all braced's own
  (`big:s3:w6:none:left`, `med:s1:w6:hisway`, `med:s2:w11:hisway`).
- **Four rides braced loses now last** (`big:s3:w6:compress:left`, `big:s3:w13:compress:right`, `med:s3:w6:none:right`,
  `tw-ride:none:left`).
- **But against braced by the report's own rule it has 20 regressions** (12 improvements): **13 Snap turns fall 0.3–1.7 s
  sooner** (`big:s3:w13:snap:right` 4.30 → 2.63 s, `big:s1:w9:snap:right` 3.65 → 2.18 s, …), and `big:s2:w10:compress:left`
  (3.77 → 2.70 s), `tw-catch:compress:right` (4.28 → 3.65), `big:s2:w10:crouch:left` (3.70 → 3.40), `med:s2:w2:none:right`
  (4.47 → 4.15) fall sooner, and three lowest reserves drop by more than 0.1. Against the old normal, 19 regression lines: braced's
  16 and three of its own, all Snap.
- **So E-twist-drop is a trade, not a fix:** the hips let go for 0.3 s after the stick comes back help the Compress and tall
  exits a little (Big Compress 9 → 7, four rides saved, none lost) and badly hurt Snap's: the same count of Snap falls comes
  much sooner. My reading, not measured here: Snap's turn is the twist's own (`AttachedRider.snapAim`: the shoulders lead
  and the hips take the board round through the feet), so letting the hips go after the stick comes back takes that away.
  It is a diagnostic; it is not offered. *(It helped none of the long turn's slow ends.)*

## 7. The controls

| control | result |
| --- | --- |
| Each knob at identity equals `bl`: the probe v1 from `38777cca`'s src, no knob, no option (`id`, seeds 1–3, 09:48–10:09 UTC), against 3.8h's `bl` in order on every field `bl` prints (`after-turn/tools/samerows.py`, KINDS f,o,w,b) | **138,578 of 138,578** rows; labels **162 of 162** identical (`out/samerows-id.out`, `out/samelabels-id.out`) |
| The same for the probe v2 (the load-point columns) from `9a35efe9`'s src, the final src (`idc`, 10:06–10:31 UTC) | **138,578 of 138,578** rows; labels **162 of 162** (`out/samerows-idc.out`, `out/samelabels-idc.out`) |
| Each exit arm's rows before the release (`tools/same_pre.py`) | 98,300 of 98,300 rows and 162 of 162 rides for each of the six exit arms; the first difference on every ride that differs at tS 3.0 (`out/pre-*.out`) |
| The switch-off quick report, `38777cca`'s two bundles, `--mode quick --jobs 2` (09:48:52–10:15:24 UTC, 26.5 min) | "Exit 0", 0 regressions, **26 of 26** ride lines identical to `baseline-quick.json` (`out/same-quick-off.out`) |
| The switch-off full report, `9a35efe9`'s bundles (the final src), the old normal build (as `baseline-full.json`), run in one-process pieces (`--only`, 11:49–13:37 UTC) and read whole (`--reuse`) | "Exit 0", 0 regressions, **227 of 227** ride lines identical to `baseline-full.json` and its **26** test-wave lines to `baseline-quick.json` (the quick report on the final src) (`out/same-full-off.out`, `out/full-off.out`) |
| `tsc -b` | clean (09:47 UTC on `38777cca`'s src; 10:02 and 14:01 on `9a35efe9`'s, the final src; `out/tsc-final.out`) |
| The gain lock and the touched suites, by path | 100 of 100 in 10 files at 09:47 (`exitKnobs` 5, `bodyWater`, `stabilityGains`, `plannedTurn`, `predictiveBalance`, `edgeAhead`, `lowerStance`, `ankleLever`, `rollEdge`, `threeFlow`; `out/vitest-1.out`); after the part 2 hook, `exitKnobs` (6), `plannedTurn`, the gain lock, `threeFlow`, `predictiveBalance`, `bodyWater`: 79 of 79 (`out/vitest-2.out`); on the final src at 14:01, the same ten files: 101 of 101 (`out/vitest-final.out`) |
| `SurfZoneSimulation.test.ts`, in the background with a 4 h watchdog | **107 of 107 passed** in 6,799 s (**113.3 min**, 09:55:33–11:48:52 UTC), on the src it loaded at 09:55 (`38777cca`'s; the part 2 hook's edit came at 09:56) (`out/szs-vitest.out`) |
| Part 2's machinery (the smoke) | the control equal to `bl`'s ride; the restore exact (above) |
| Part 2's searches and replays | every first-generation control equal to `bl`'s ride on the shared fields (406, 468, 568, 640, 448, 600 rows), every restored control identical to the first (24 of 24 on each of 6 processes), no restored value missing; every best plan's fresh replay identical to its search ride (6 of 6), the replays' controls equal to `bl`'s rides (`out/part2-ident-*.out`, `out/part2-replay.out`) |
| E-twist-drop's full report | the 41 rides with no steer identical to braced's in every field; the 42 turns off by tS 2.0 identical (`out/twdrop-nosteer.out`) |

## 8. Prior attempts, and what is new here

- **The lean's return after the release, all on the 1 s turn and against falls at speed:** 3.6p's `?afterSteer=body` and
  `=pace` (half the return rate) gave 34 pooled falls each against 32; 3.6u's B and 3.6w's B′ went over after the release
  (tamed only by a shorter stick); 3.8d's `-body` and `-stick` (the lean asked below the body from the release, and the late
  falls still came: they are decided by the board's state at the release); 3.8e's `keep`. **New here:** the long turn's slow
  end, and the pace run faster than today's (×2, ×4): asked up sooner, the body stays at 11–17° as the board slows.
- **The twist after the release:** 3.8f found tall's Big edge ride is today's twist swinging back after the release while
  braced's stays on the rail. **New:** the twist asked is 0 on every row of his address; the hips' command swings ±100 N·m in
  the run-on; letting the hips go cuts the run-on 3.5° and saves two Compress falls at speed, holding them or asking for the
  twist the body has does not.
- **The trim:** his way's trim (+1 from the stand to 4.4 m/s) is the only trim the bench had ridden. **New:** the fore-aft
  load point read in the rows: after a long turn it is already 4 cm ahead of the feet's middle, and the trim moves it about a
  tenth as far as its target within half a second.
- **The deck hollow** (`?deckHollow=on`, 2026-11-10, built for the Compress turn's drag) had never been ridden on the long
  turn. 3.8h's D-dry (all the standing body's water off) saved none of the 13 slow ends. **New:** the hollow halves the tuck's
  water, keeps 0.2–0.3 m/s and gets the slowing turns upright, and every slow end still falls, later.
- **The slow end itself:** 3.8f (every his-way Compress ride on Medium held to 8 s rolls over at 1–3 m/s, today too) and 3.6a
  part 2 (no valid slow-board plant; `plantFloor=6`). **New:** after a long turn the same roll-over takes every slow end that
  reaches 4 m/s upright, under every arm (§4.4).
- **Searches:** 3.6x searched plans from the press over 2.0 s on the 1 s turn (a plan per case exists in Compress, one plan
  per side did not); 3.6y's library and 3.7a's look-ahead were not chosen. **New:** a search timed from the release, over the
  first second, on the long turn's slow ends (§5).

## 9. Predictions against results

| # | predicted (`REGISTRATION.md` §5, amendment 1) | result | |
| --- | --- | --- | --- |
| E-pace2 | C-slow 5 (4–6), Crouch 5 (4–6), deep 19 (17–23), tall 10 (9–13); the entry lean lower by 3–8°; run-on −5 to +5°; vS −0.3 to +0.2 | 7, 6, 20, 12; deep entry +7.4° (Compress −4.2°); −3.0°; −0.05 | C-slow and the deep entry **refuted**; the rest held |
| E-pace4 | 5 (4–6), 5 (4–6), 19 (16–24), 10 (8–13); entry lower by 4–10°; −8 to +8°; −0.4 to +0.2 | 7, 7, 20, 12; deep entry +7.6° (Compress −10.5°); −4.3°; −0.07 | C-slow, Crouch and the deep entry **refuted**; the rest held |
| E-twist-hold | 6 (5–7), 6 (5–7), 22 (20–24), 11 (10–13); entry ±3°; run-on +0 to +6°; vS −0.3 to +0.1 | 6, 6, 21, 12; deep entry −3.8°; +0.3°; +0.04 | held but the entry (−3.8°, just past ±3°) |
| E-twist-drop | 6 (5–7), 6 (5–7), 21 (19–23), 11 (10–13); entry ±3°; run-on −5 to +3°; vS ±0.2 | 6, 7, 19, 11; deep entry −3.2°; −3.5°; +0.00 | held but the entry (just past ±3°) |
| E-twist-ref | 5 (4–6), 6 (5–7), 20 (18–22), 10 (9–12); entry ±4°; **run-on −2 to −10°**; vS 0 to +0.3 | 6, 6, 21, 12; −3.5°; +0.3°; −0.01 | **the run-on refuted** (its mechanism); the counts at their edges |
| E-centre | 6 (5–6), 6 (5–6), 20 (19–22), 11 (10–12); vS −0.1 to +0.3 | 6, 6, 21, 11; +0.01 | held; its trims came out backward (§4.2), which the prediction did not foresee |
| E-hollow | 6 (5–7), 6 (5–7), 20 (18–23), 11 (9–13); entry ±4°; run-on ±4°; vS 0 to +0.5; H by 3.0 0 to +3° | 6, 6, 21, 12; deep entry −4.9°; −2.8° / +2.4°; +0.23 / +0.26; −0.11° (paired median; up to 8–14° on single rides) | held but the entry (just past ±4°) |
| overall | no arm reaches C-slow ≤ 1 (about 90 %); part 2 runs | none did; part 2 runs | held |
| part 2 (amendment 2) | an exit exists on 2–4 of 6, not on `s1:w6:compress:left` and likely not on `s1:w11:compress:left`; where one exists it lowers the lean before 4 m/s (under 10°); no single shape recurs (cosines under 0.5) | exists on 2 of 6 (`s3:w6`, `s3:w7`), not on `s1:w6` left or `s1:w11` left; `s3:w6`'s best never reaches 4 m/s, `s3:w7`'s at 15°; lasting medians' cosine +0.52, the bests' −0.07 | the count and the two named cases **held**; "under 10°" refuted on `s3:w7`; the shape: the lasting directions share more than predicted |

**The prediction that failed most:** I expected the faster lean return to bring the body up before the slow speed and save
one or two Compress slow ends (`s1:w6:compress:right`). The body does come down sooner at first, but it stays at 11–17° as
the board slows, the turn dies sooner, and the tuck reaches 4 m/s leaning in further. And where an arm did get the body
upright before 4 m/s (E-hollow, E-twist-hold), the board's crawl took him over anyway.

## 10. For Vicente

- I tried ways to bring him up after a long turn, all starting when you let go of the stick: bringing his lean back
  faster, his hips (held still, let go, or keeping his shoulders where they are), his weight centred front to back, and the
  board's dry pocket for his legs. He stays low in Compress the whole time, as you asked.
- None of them keeps him up at the slow end. The best get him upright before the board slows. But after a long turn the
  board keeps slowing on the flat bottom, down to walking speed, and then he and the board roll over slowly anyway.
- Then the computer searched many ways out (about 4,800 tries), using only what his body can do. On the four turns that had
  already turned far along the bottom when you let go, nothing kept him up. On the two turns that had not turned much yet, a
  way out exists: drop the lean quickly, even a little the other way, and turn the hips toward the turn.
- Two small things. Letting his hips go for a moment after the turn makes the board turn on less, and two Compress falls at
  speed went away. The dry pocket dries the tuck's legs, keeps a little more speed, and the falls come a bit later.
- After a long turn his weight is already a little forward (4 cm), not back. Centring it means leaning back a little, and that
  changed nothing.
- So the slow end is not about how he leaves the turn. It is the board crawling at the bottom. To stay up there, the board
  must keep its speed, or the balance must learn to hold a crawling board.
- Nothing changed in the game you ride.

## 11. The edits How the Surfer Moves needs (for the coordinator; the page lives on `claude/ride-everything`)

1. **In the 3.8h item's bullet "He falls because he is still leaning when the board gets slow":** after "he mostly stays up (8
   of 10)", add: "After a long turn this is not enough: the board keeps slowing on the flat bottom, and even upright he goes
   over once it crawls at 1–2 m/s (3.8i)."
2. **Add a 3.8i item after 3.8h's:** "3.8i: the way out of a long turn. (The bots' 2 s turns on the big waves, with the braced
   legs; changes that act only after you let go, as tests.)
   - Bringing his lean back 2 or 4 times faster: his body comes down sooner at first, then stays at 11–17° as the board slows.
     No fall saved.
   - His hips: letting them go for 0.3 s cuts the board's run-on by 3.5° and saves two Compress falls at speed, but no slow
     end. Holding them still makes the slow ends come sooner. On the 1 s turns of the full report, letting them go saves two
     Compress falls of 36 but makes 13 Snap turns fall much sooner.
   - His weight: after a long turn it already sits 4 cm ahead of the middle of his feet. Centring it moves it little in half a
     second and changes nothing.
   - The dry pocket (`?deckHollow=on`): the tuck's legs take half the water, the board keeps 0.2–0.3 m/s more, he comes up
     straighter, and every slow end still falls, about 0.2 s later.
   - Even when he reaches 4 m/s upright, the board keeps slowing to 1–2 m/s and he rolls over with it.
   - A search of about 4,800 ways out, within the body's limits: none keeps him up once the board has turned 45–70° along the
     flat bottom when you let go; on the two turns that had barely turned, dropping the lean fast (even a little the other
     way) with the hips toward the turn keeps him up."
3. **In "What is open" (the 3.8h line):** replace "Running: 3.8i, …" with: "3.8i: no change to the way out alone keeps him up
   at the slow end; the board crawling at 1–2 m/s rolls him over whatever his lean. The levers left: keeping the board's speed
   (3.8j's dry legs, the route) or a balance that holds a crawling board. The search found ways out only on turns that had
   not yet turned along the bottom when you let go."

## 12. What is his to decide

1. **Which road to the slow end after a long turn.** No way out keeps him up once the board crawls at 1–2 m/s on the flat
   bottom (parts 1 and 2). Two roads are left, both need his word: a balance that can hold a crawling board (3.6a part 2's open
   question: no valid slow-board picture yet; the balance reads the water at 6 m/s below 6 m/s, `plantFloor=6`), or keeping the
   board from crawling there (3.8j's dry legs are one piece; a turn back up the face is the other, and his 09:29 ruling asks for
   the long turn without it).
2. **Whether the exit that exists is worth a design round:** on the two turns that had not turned far by the release, a fast
   drop of the lean (past zero) with the hips toward the turn keeps him up. Under rule 10 a plan may shape the lean and the
   twist; it would not touch the slow end, and 3.6x's lesson (one plan per side does not transfer) applies.
3. **E-twist-drop** (the hips let go for 0.3 s after the release): two Compress falls at speed fewer on the long turn, no slow
   end saved; on the full report Big Compress 9 → 7 and no ride braced keeps lost, but 13 Snap turns fall 0.3–1.7 s sooner
   (20 regressions against braced). A design round on the hips after the release would have to leave Snap's twist alone.
4. His rulings still open, unchanged: the ankle by height, the 0.25 s reading, the damping's size; the deck hollow's default
   (3.8j).

## 13. What is not done

- **No design and nothing served.** Every arm is a probe-only knob or drive option, at identity by default and read by no
  address.
- **E-rise (the stance let go at the release) and E-trim (+1 for 0.5 s) never ran** (rule 12; amendment 1).
- **E-hollow could not meet the first control** (it acts from the stand); no exit-only hollow was built.
- **E-centre's trims centre the weight only in their target:** the load point moved 0.3 cm in the half second; a trim held
  longer, or a closed loop on the load point, was not tried.
- **No arm helped, so no 1 s turn (`b1`) ran.**
- **The load point is not in `bl`'s rows** (3.8h's probe did not print it); it is read on `idc` (the same physics,
  138,578 of 138,578 rows equal).
- **Part 2 searched Compress only** (the brief's six cases); no Crouch or tall search. With two cases where an exit exists, no
  law can be read; their lasting plans share a direction (cosine +0.52), their best plans do not (−0.07).
- **`s3:w7:compress:right`'s exit "lasts" by the bench's hold**: its best replay reaches 4 m/s at 5.63 s at 15° of bank, 0.37 s
  before the hold ends at 6.0 s; what happens after the hold is not measured.
- **The exit search scores lasting rides by their lowest reserve after the release:** on `s3:w6:compress:right` every lasting
  ride touched 0, so the search's choice among them is by order, not margin.
- **Only E-twist-drop has a full report** (the registered order's first; it helps none). Its knob acts after every release,
  Snap's too, which the 2 s bench (no Snap scripts) did not show; a version that leaves Snap alone was not run.
- **The pitch balance itself** (where the hull's pressure acts on the slow, nose-high board) was not measured; the advisor's
  suggested pitch ledger is still open.
- **The switch-off quick report ran on `38777cca`'s src**; the final src (`9a35efe9`, the part 2 hook) is covered by the
  switch-off full report, whose 26 test-wave rides equal `baseline-quick.json`.

## 14. Where everything is

- **This folder** (`docs/research/stability/long-exit/`): `BRIEF.md`; `REGISTRATION.md` (`38777cca`; amendment 1 `da8bd75c`;
  amendment 2 `4c9ab68c`); this README; `exit-probe.ts` (the probe, v2 since 10:00); `exit-search.ts` and `restore.ts` (part 2);
  `tools/` (`arms.py` the per-arm read, `table.py`, `same_pre.py` the pre-release control, `rows.py` the loader, `release.py`,
  `centre_trims.py`, `ident_bl.py`, `part2.py` and `shapes.py` (part 2's read), `same_nosteer.py`, `label.sh`, `full.sh`,
  `full4.py`, `regs.py`, `same.py`, the launchers `queue.py`, `p2run.py`, `cmdq.py` and `replay_watch.sh`, and the job files);
  `explore/` (`peek.py`, `twist0.py`, `view.py` read before the registration; `load.py`,
  `sides.py`, `after_entry.py`); `out/` (every reader's output; `centre-trims.json`).
- **The code:** `src/physics/wobbleKnobs.ts` (`exitPace`, `exitTwist`), `src/physics/AttachedRider.ts` (the exit's state and
  clock; the pace; the twist; `planTick`'s release time base), `src/physics/predictiveBalance.ts` (`twistHeld`),
  `src/physics/plannedTurn.ts` (the timing), `src/physics/exitKnobs.test.ts`.
- **The raw rows** (`<scratch>/38i/`, `<scratch>` =
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`):
  `runs/<arm>/big_s{1,2,3}.jsonl` with `rides.jsonl` (`id`, `idc`, `pace2`, `pace4`, `twhold`, `twdrop`, `twref`, `centre`,
  `hollow`, `smoke`); `p2/` (the six searches `s1w6-a`, `s1w6-b`, `s1w11`, `s2w6`, `s3w6`, `s3w7` and the replays
  `replay-s*w*.jsonl` with their `.plans.json`); `full-off/`, `full-twdrop/` and `full-twdrop-vsbraced/` (the full reports;
  `braced-baseline-full.json`, the coordinator's braced baseline from `d5331fba`, used for the regressions against braced);
  `bin/` (`exit-probe.mjs` v1, `exit-probe-v2.mjs`, `exit-search.mjs`, `stability-report.mjs`); `rep/` and `rep2/` (the
  report's bundles from `38777cca` and `9a35efe9`); `quick-off/`; `centre-trims.json`; the queue logs (`queue-*.log`,
  `p2run*.log`, `cmdq-*.log`, `cmdq/`). 3.8h's `38h/` was only read.
- **Recompute:** `python3 -I tools/table.py <scratch>/38h/runs/bl <scratch>/38i/runs/<arm>=<label> …`;
  `LIST=1 python3 -I tools/arms.py <scratch>/38h/runs/bl <scratch>/38i/runs/<arm>`; `python3 -I tools/part2.py search|replay
  <scratch>/38i/p2`; `python3 -I tools/shapes.py <scratch>/38i/p2`; `python3 -I tools/full4.py <scratch>/38i/full-twdrop
  <old scratch>/38a/full-on ../baseline-full.json`.

## 15. The coordinator's review

*Claude Opus 5.5, the surfer track's coordinator, 2026-12-02, 14:02–14:07 UTC. Every number here is from my own readers
(`review/`) on the builder's raw rows (`<scratch>/38i/`) and 3.8h's `bl`. Canyon Big seeds 1–3, his address with the braced
legs, 3.8h's 2 s bench (the release REL at tS 3.0); vS the `o` row's speed through the water; headings in the world frame,
toward the steer.*

### 15.1 What I reproduced

- **The controls** (`r38i.py`): the knobs at identity (`id`, `idc`) equal `bl` on every f, o and w row (103,965 of 103,965)
  and every label (162 of 162). Every exit arm equals `bl` before the release (73,744 of 73,744 rows). The hollow arm
  differs from the stand, as it should.
- **Part 1, every cell of the table** (§4): the falls after the release by stance (`bl` 11/10/11; E-twist-drop 9/10/11;
  E-hollow 12/9/12), C-slow and X-slow (6 and 6 for `bl`; 6–7 on every arm), the lean at the 4 m/s entry, vS at REL + 0.5 and
  the run-on, paired with `bl`.
- **Part 2** (`p2_i.out`, from the search's own ride rows): 800 planned rides per case. 607 and 411 last on
  `s3:w6:compress:right` and `s3:w7:compress:right` (heading at the release 4.6° and 27.0°). None of the 3,200 lasts on the
  four cases that had turned 44.9–70.5° by the release. The fresh replays: the two exits last, and the four best plans fall
  (balance, or the board lost at 5.3–5.7 s).
- **E-twist-drop's full report** (`rule9_i.out`), against the braced baseline: test wave 11 and 12, Medium 15, Big 50
  (braced 11, 13, 16, 52), so line 4 is met; none of braced's 61 lasting rides is lost; Big Compress 7 against 9; 20
  regression lines by the report's rule, 13 of them Snap turns.
- **The code:** the exit knobs and the planned-turn hook's time base are probe-only, identity by default, read by no
  address. The builder's own `tsc -b`, the ten touched suites (101 of 101) and `SurfZoneSimulation.test.ts` (107 of 107 in
  113 min) stand. I did not rerun them.

### 15.2 Readings

1. **The answer holds.** The way out after a long turn does not decide the slow end. Even arms that bring him nearly upright
   at 4 m/s (E-twist-hold: 5.7° in Compress) still fall: the board keeps slowing on the flat foot, to 0.5–3.9 m/s, and the pair
   rolls over 0.4–1.3 s later. This refines 3.8h's entry table: an upright entry helps only where the board gets its speed back,
   as on the 1 s turn.
2. **The search draws a line at how far the board has turned.** Exits exist only where the board had turned little by the
   release (4.6° and 27°). None exists from 45–70°. That is the long turn's own heading: the turn itself, not the way out,
   puts the board where it will stall.
3. **E-twist-drop is worth a second look as its own design.** It saves two Compress falls at speed on the 2 s turn and two on
   the 1 s full report, loses no lasting ride, and leaves the turn while the stick is held unchanged. But it also acts on
   Snap turns, which then fall sooner (13 regressions). A version for Compress and Crouch only, with rule 9's lines 1 and 2
   read on the 1 s bench, did not run.
4. **"Centred" meant trimming back.** After a long turn his weight already sits about 4 cm ahead of the feet's middle. So the
   board's nose-high running (the advisor's 3.8h §2) is not his weight's place: it is the hull's own pitch balance. That
   points the advisor's "measure the pitch ledger first" at the hull.

### 15.3 Verdict

- **No arm passes, and nothing is served.** The slow end after a long turn is the board crawling at the flat foot, not the
  way out of the turn.
- **What is left:** keep the board fast there (3.8j's dry legs, the hull's pitch balance, his route), or a balance that holds a
  crawling board. The second meets an old open call in the handoff ("TWO CALLS ONLY THE OWNER CAN MAKE", after step ten's answer): a real shortboard sinks under a
  standing rider below about 3 m/s, so carrying him there is a game-design choice, not physics. That call is his.
