# 3.8p registration: the board-first reversal

*The builder (Claude Opus 5.5), surfer track, 2026-12-03, written from 02:03 UTC and pushed before any Canyon row of this
round (the push's time and commit are in the README's header). Brief: `BRIEF.md` (`525646bb`), and the coordinator's note of
about 02:00 UTC (two prior attempts, a guard for R2, falls by side, R1 read first). Branch `claude/board-first` from
`claude/reverse-turn` `f62bb603`.*

## 0. What had been read or run when this was written

- The brief, the handoff's rules 2, 9, 10, 12 and 13 (`origin/claude/ride-everything`), 3.8o's README with §15, its probe and
  readers, the footage reference (`38o-ref/direction-changes.md`), 3.8k's README (§0, §2, §10), 3.6j's README §0 and 3.6l's
  A2 notes (on the coordinator's note).
- **No Canyon row of this round.** Before this registration I rode the switch only on flat water (`PlaneWater`, 10 m/s, the
  unit test's harness; `<scratch>/38p/explore/`), to check its signs and its window: Compress, tall and Crouch, a 0.75 s left
  turn reversed for 1 s. What I saw there (§2.4) shaped two choices, both stated below: the hand-back I tried and dropped,
  and the feet's guard.
- 3.8o's raw rows (`<scratch>/38o/runs/b1/braced/big_s1.jsonl`, one Compress `:rev` ride, seed 1 wave 6) were read for the
  twist command's sign against the joint's torque on the board (§2.2). No other reversal row was read.

## 1. The question

At the stick's reversal, can the hips' twist (R1), and the feet (R2), turn the board the new way first, while the lean asked
keeps its pace (R3 adds 3.8o's doubled pace for the reversal only)? Does the reverse turn get faster, without more falls?
Both goals are reported per stance.

## 2. The design as built

### 2.1 The switch

`?boardFirst=hips|feet|pace` (`AttachedRiderOptions.boardFirst`; through `PhysicalMode.boardFirstSwitch`,
`SurfZoneConfig`, `SurfZoneRunner`, `RideSessionOptions`; pinned off online in `main.ts`; carried by
`scripts/stability-ride.ts`'s `RIDER_KEYS`). Off by default; read only as its three values. Off, nothing in the rider reads
or writes its state (`src/physics/boardFirst.test.ts`: every drive and stance frame for frame as at `525646bb`).

### 2.2 The signs (measured)

- The hips' joint puts τ_b = τ_a + k θ_t + c θ̇_t on the board about its up axis and −τ_b on the upper body
  (`coupleYaw`). The active torque τ_a (`twistBody.active`) is the controller's twist command negated (`heldTwist = −u[1]`).
  So τ_a > 0, a controller command u[1] < 0, turns the board's nose toward its +x, the side of the stick's +1.
- Checked on 3.8o's rows (seed 1, wave 6, Compress `:rev`, b1): each rise of the controller's command `kSent[1]` comes with
  the joint's torque on the board (`jTw/sH`) toward the right (tS 1.10–1.20: `kSent[1]` 2 → 12 N·m, `jTw/sH` −3 to −5 N·m;
  1.80–1.85: 17 → 29, −4 to −6), and at the reversal its fall (2.05–2.15 s: 18 → 2 N·m) puts +8 to +10 N·m on the board
  toward the left, the old way.
- **So 3.8o's "the hips' command stays the old way" is a label, not the torque's direction.** 3.8o's readers sign the
  commands "+ for a left turn" (`reverse.py`'s header). In a left turn the command is + (the shoulders turned into the turn),
  and its reaction on the board is toward the right. At a reversal from a left turn the command that stays + therefore
  pushes the board the new way, and its fall pushes the board the old way. R1 drives that same command, physically the new
  way, to its present limit.
- On flat water (§0) R1 turns the board's yaw rate the new way within 4–10 ticks (Compress: +40°/s the old way with the
  switch off, −13°/s the new way with R1, 0.08 s into the window). The unit test checks the sign on both sides.

### 2.3 The trigger, the window, the arms

- **The trigger** (`AttachedRider.boardFirstStick`, every substep, before the lean asked moves): the stick past its deadband
  (0.05) on one side, then past it on the other side, with no more than BOARD_FIRST_CROSS = 0.25 s spent inside the
  deadband between, and Snap not held. A release to centre, a single turn and a straight ride never make one.
  - Why 0.25 s: a pad flicked through centre spends one or two frames inside the deadband, and the keys' ramp (0.2 s for a
    full stick) crosses it in 0.02 s. A press the other way within a quarter second of letting go is a reversal by intent,
    and the old turn's run-on is still turning the board then (3.8k: about half a second).
- **The window** (`AttachedRider.boardFirstTick`, each control tick): it opens on the reversal's first control tick. It
  shuts on the first of:
  1. the board's yaw rate the new way, as the rider feels it, BOARD_FIRST_DELAY = 6 ticks (0.1 s, BALANCE_DELAY) late;
  2. BOARD_FIRST_CAP = 0.3 s;
  3. the stick leaving the new side (centred, or reversed again, which can open a new window);
  4. Snap pressed; a fall or a landing (the reset).
  - Why 0.3 s: the hips' full 100 N·m swings the upper body (its yaw inertia 2.0–2.4 kg·m² in Compress, measured on flat
    water) through the twist's range in about this time: from rest to one end, ½ (100 / 2.2) t² = 0.87 rad, at 0.20 s; from
    one end to the other, 0.28 s. On flat water the twist went from 24° to 44° in 0.17 s. Past the range the end stop
    (TWIST_STOP) would hand the torque straight back. A real top turn takes 0.17 s of video time (V10).
- **R1 `hips`:** in the window the controller's twist command is held at the present limit the new way, `u[1] = −s ×
  min(TWIST_BODY_TORQUE, the feet's grip)`, s the new side in the rider's sign (`PredictiveController.held`, in place of the
  loop's command before the clamp, which still binds; the filter and the predictor are fed the command sent). The ankle's
  command is the loop's own.
- **R2 `feet`:** R1, and the ankle's rest command held at its present bound toward the old side, `u[0] = s × restRange()`
  (0.25 rad), so the ankle's torque rolls the deck toward the new rail and its reaction leans the body the old way; the
  existing clamps (the feet's reach and the rail's bite) still bind downstream.
  - **The guard** (the coordinator's note; 3.6j A's 41 of 47 outside-rail falls): the feet drive only while the body's lean
    over the deck the old way (bank − roll, as the rider feels it, 0.1 s late) is under the ankle's rest range (0.25 rad,
    14°). Past it the feet stop and the loop's own ankle command returns. Why: the ankle's rest is what brings the body back
    over the feet; past its range it cannot, and 3.6j's notes found ±14° is where the ankle sits in a steady turn. So the
    feet may roll the deck under the body by no more than the ankle could take back.
  - On flat water I also tried a guard on the body's bank rate (the feet off while the body tips further in); there it kept
    the feet off for the whole window (R2 = R1), so it is not registered.
- **R3 `pace`:** R2, and the lean asked's pace doubled (2 × LEAN_IN_RATE) from the reversal until the lean asked reaches the
  stick's ask, or the stick leaves the new side. On these benches that is 3.8o's W1 (K = 2) up to the stick's centring.
- **Dropped before any Canyon row: a hand-back.** On flat water, once R1's window shut, the board swung back the old way at
  up to 100°/s within 0.1 s (the upper body's spin, wound up by the window, handed back to the board; and the fins turning
  the board back to its course). I tried handing the twist back to the balance gradually (its twist asked set to the angle
  the window reached, eased back at LEAN_IN_RATE). The swing back was the same (heading at +0.5 s within 1°), so the hand-back
  is not part of the design.
- **Rules.** Rule 2: no force is added and no motor is new; the two commands are held inside their present limits, each a
  limb's torque with its reaction. Rule 10: the balance shapes the twist (and the feet) it goes for; his stick sets where and
  how hard (the window opens only on his reversal). Rule 12: the stance is his; nothing changes the depth. Rule 13 (the dip)
  is 3.8n's and is left out; it would join at the same trigger (the dip's clock starts when the stick leaves its deadband;
  a reversal would restart it on the new side).

### 2.4 What flat water showed (§0; not a bench)

Compress, the window: R1 yaws the board the new way within 0.1 s, then (the window shut by the felt yaw rate at 0.17 s)
the board swings back the old way faster than with the switch off; R2 yaws the board the new way harder (−62°/s) and the
body goes over toward the old side, the new turn's outside, 0.4 s later. Tall and Crouch fell on flat water with the switch
off too. These are the reasons for the predictions in §7, not results.

## 3. The benches

His address with the braced legs, `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`,
Canyon Big (Hs 2.4 m, Tp 14 s), organic seeds 1–3, `PERIODS=12`, the probe `board-probe.ts` (3.8o's `reverse-probe.ts`
plus `boardFirst` in `RIDER_KEYS` and a read-only `bf` read-out in the `o` row), one process per seed, the arms as
variants on the same water. Jobs: `jobs-*.txt`; queue `tools/queue.py` (at most 3 of mine, none started while the surfer
track's 38n + 38p processes reach 6 or 8 run machine-wide).

1. **The reversal bench, braced** (`jobs-main.txt`, first): b2 (TURN_FOR 2.0 s, hold 6) and b1 (1.0 s, hold 5) for each
   arm `hips`, `feet`, `pace`; scripts `none:rev`, `none:revR`, `compress:rev`, `compress:revR`, `crouch:rev`,
   `crouch:revR`, `compress:left`, `twin` (his way left out: 3.8o's C4 found it equal to Compress at the table's digits).
   Seed 1's process also rides `b2/braced` and `b1/braced` with the switch off (the control C1).
2. **The standard benches** (`jobs-std.txt`): 3.8l's b1 and b2 scripts (`none|compress|crouch` × `left|right|straight`,
   `twin`) and m8 (Canyon B Medium, Hs 1.4 m, Tp 11 s, `hisway`, `twin`, hold 8), with `boardFirst=pace` (the arm with
   every part; before the trigger the three arms run the same code), seeds 1–3.
3. **The reversal bench, dry** (`jobs-dry.txt`, last): the same as 1 with `&deckHollow=dry`, each arm.
4. **The quick report** (`npm run report:stability`, `--jobs 3`, its bundles in `<scratch>/38p/rep/`): the switch off, and
   `--extra` with each arm.

## 4. The read (`tools/`; 3.8o's readers, plus `design.py` and `same.py`)

- **Per ride** (3.8o's `reverse.per_ride`, its events and signs; t_rev the last frame with the first stick; + the new way):
  the heading the new way at +0.25, +0.5 and +1.0 s (`hdg`); the most old-way gain within 1.0 s (H old-way extra); the yaw
  rate's zero crossing and 20°/s the new way; the bank's and the rail's zero crossings; the falls by the report's own labels
  (balance before / during / after the reversed stick; lasting to the hold).
- **The commands against their limits**, windows A [0, 0.1), B [0.1, 0.25), C [0.25, 0.5) s: the hips' command toward the
  board's new yaw (−`kSent[1]` × s_new, N·m) against `kLimT`, the share of frames within 0.5 N·m of it; the ankle's command
  (`kSent[0]` × s_new, rad) and `aSat`; the window's own read-out (`bf`: open ticks, the feet's ticks, how it shut).
- **Paired against braced** (the same seed, wave and script; `design.py`): arm − braced, median, quartiles, n, up and down,
  per stance, both sides pooled, Compress first.
- **The falls by side** (the coordinator's note): each balance fall from t_rev on, by the sign of the body's bank at its last
  standing frame: the old side (the old turn's inside, the new turn's outside) or the new side.
- **Braced:** 3.8o's rows (`<scratch>/38o/runs/b*/braced/`) stand in for seeds 2 and 3 if C1 holds on seed 1.

## 5. The lines

**The design's lines on the reversal bench, braced, per stance (Compress first), against braced:**
1. the heading at +1.0 s gains: the paired median > 0;
2. the old-way gain shrinks: the paired median of H old-way extra > 0 (less old way);
3. no more balance falls within the hold than braced (on the same 36 reversal rides);
4. no lasting ride lost: no ride that lasts with braced falls.

An arm "passes the reversal bench" in a stance when it meets all four there. The dry bench is read the same way, against
3.8o's dry rows.

**Rule 9 on the standard benches:** with no reversal in them, every row must be braced's.
- b1, b2, m8: every f, o, w and b row of `boardFirst=pace` equals 3.8l's braced row (`<scratch>/38l/runs/*/braced/`), every
  field but the `bf` read-out, and `bf.n` is 0 on every row (`same.py`).
- The quick report: 26 of 26 rides identical to the braced baseline (`claude/braced-baseline` `d5331fba`) for each arm.
- If any is not identical, the full report runs and rule 9's four lines are read.

## 6. Controls

- C0: `tsc -b` clean; the touched suites by path (the gain lock `stabilityGains`, `AttachedRider`, `AttachedRider.deepCrouch`,
  `RideSession`, `predictiveBalance`, `PhysicalMode`, the surf zone's, and `boardFirst`).
- C1: the switch off, seed 1, b1 and b2: every f, o, w, b and r row equals 3.8o's (`same.py`).
- C2: each arm's reversal ride is braced's, row for row, up to and including t_rev (`same.py --prefix`), and its
  `compress:left` ride is braced's whole.
- C3: the quick report with the switch off, 26 of 26 identical to the braced baseline.
- C4: the Canyon byte check at the reference (snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`).
- The trigger never fires on a ride without a reversal: `bf.n` 0 on every row of `compress:left` and of the standard
  benches.

## 7. Predictions (from flat water and 3.8o; Compress, b1 and b2, paired medians against braced)

- P1 (R1): the yaw rate turns the new way sooner (its zero crossing 0.2 s or more sooner) and the most old-way gain shrinks
  by 3° or more; but the heading at +1.0 s gains less than 5° (the swing back after the window), and on one of b1 and b2 it
  is ≤ 0. Balance falls within ±2 of braced.
- P2 (R2): the feet drive on most windows' first ticks and the guard stops them in under half the window; the old-way gain
  shrinks more than R1's; balance falls rise by 3 or more in Compress on b1, most of the added falls toward the old side.
- P3 (R3): the heading at +1.0 s gains 5–15° (as W1 alone did) and balance falls rise as in W1 or more.
- P4: no arm passes all four lines in Compress on both b1 and b2.
- P5: the standard benches and the quick report are identical (the trigger never fires).
