# 3.9b registration: the stance further forward

*The builder (Claude Opus 5.5), surfer track, 2026-12-03, written from 23:40 UTC, before any Canyon row. Branch
`claude/stance-forward` from `claude/rider-place` `472bfeeb` and the brief `21d34237`. The build is `25e85b63`. The only rows
that exist are the unit test's (flat water, §2).*

## 1. The switch (`?stanceFwd=5|10|15`)

- **What it does.** `riderPosture.stanceFeet(shape, forward)` puts the rear foot at −L/2 + 0.30 + forward and the front foot
  0.63 m ahead of it. `forward` is 0.05, 0.10 or 0.15 m with the switch, 0 without it. Off, the arithmetic is today's
  (x + 0 = x).
- **What moves with it.** Every read of `stanceFeet` in the game: `AttachedRider`'s `feet` (the feet's span, the drawn feet,
  the stand-up's foot check, the leg's drive foot, the twist's grip points, the pressure's front share and the trim's
  target), and `riderPose`'s places and base (`regularPlaces`, the stance point `base`). So the upright postures (standing,
  landing), their support, and the stance point all sit `forward` further toward the nose. The pitch ankle's pressure
  target is the stance point plus the trim's target (`copTarget.z`), so it moves too.
- **What does not.** The lying and push postures' parts are constants and do not move. Their `base` moves with the stance,
  so the stance point is one place in every phase. The base is read only while upright and at the remap between lying and
  upright. No motor, bound, gain, weight or sense changes.
- **Rule 2, stated.** A geometric change: the feet are placed elsewhere on the deck. No actuator limit is widened.
- **Where it sits.** Front foot at +0.091 / +0.141 / +0.191 m (today +0.041); the support's front edge 6 cm ahead of it,
  at most +0.251, short of the nose (+0.889). The feet's middle at −0.224 / −0.174 / −0.124 (today −0.274).
- **Plumbing.** `PhysicalMode.stanceFwdSwitch` → `SurfZoneConfig.stanceFwd` → `RideSession` → `AttachedRiderOptions.stanceFwd`
  (`'5' | '10' | '15'`). `main.ts` pins it off online; `stability-ride` carries it (`RIDER_KEYS`).

## 2. Unit tests (`src/physics/stanceFwd.test.ts`, 4, passing at the build)

1. The switch is read only as its three values, off by default, pinned off online.
2. `stanceFeet` and `riderPose` at 0 equal today's exactly; at d the feet, the upright parts, the upright support and the base
   (every phase) move by d; the lying and push parts and support do not; the front foot's support stays on the deck.
3. Off, every stance and drive rides today's table (`525646bb`), frame for frame.
4. On, a straight ride at 10 m/s on flat water stays up in every stance, the feet sit d forward, and the centre of mass in the
   board's frame follows them by 0.4–1.2 d on the mean over 0.5–2.5 s.
   - [M, flat water, seen while writing the test] It moves forward about d at first and then settles back: for 15 cm,
     tall +0.18 m at 0.5 s and +0.07 m at 2.5 s; Compress +0.16 → +0.11; Crouch +0.20 → +0.12. The bench reads where it
     settles on a wave (§6).

## 3. Arms and benches

His address with the braced legs, organic Canyon, `PERIODS=12`, the probe `stance-probe.ts` (§4) bundled from the build.
`BASE` = `&cueLater=on&plantFloor=6&flows=three&legTwist=braced` after the probe's own owner address (3.8z's queue).

| arm | address added | judged against (rule 9) | also read against |
| --- | --- | --- | --- |
| A0 | — | — | 3.8z's and 3.8y's A0 (control C4) |
| F5 | `&stanceFwd=5` | A0 | — |
| F10 | `&stanceFwd=10` | A0 | — |
| F15 | `&stanceFwd=15` | A0 | — |
| Ad | `&deckHollow=dry` | — | 3.8z's Ad (control C4) |
| F10d | `&stanceFwd=10&deckHollow=dry` | A0 (braced is rule 9's today) | Ad (the stance's own effect on dry legs) |

Every arm rides in the same process as its bases, on the same water.

- **b1:** Big seeds 1–3, the single turns and straight rides (`none|compress|crouch` × `left|right|straight`, twin), the stick
  1 s from tS 1.0, hold 5, `PITCH=on`, `PLACE=on`.
- **b2:** the same with the stick 2 s, hold 6, `PITCH=on`, `PLACE=on`.
- **m8:** Medium seeds 1–3, his way steered and unsteered (`hisway:left`, `hisway:right`, `hisway`, twin), the stick 1 s,
  hold 8, `PITCH=on`, `PLACE=on`.
- **The reversal bench (Compress):** Big seeds 1–3, `compress:rev`, `compress:revR`, twin; b1 (1 s each way, hold 5) and b2
  (2 s each way, hold 6). Arms A0, F5, F10, F15, and on dry legs **Adr** = `&deckHollow=dry&reverseDip=sink-pace-compress`
  (3.8t's candidate) and **F10dr** = `&stanceFwd=10&deckHollow=dry&reverseDip=sink-pace-compress`, judged against Adr.
- **Held-out (gated):** Big seeds 4–5, b1 and b2 single turns, for each arm that meets lines 1–3 on b1, with A0 (and Ad for
  F10d), labelled by `label_py.py` (3.8v's copy of the report's cause rule).
- **The full report (gated):** `--mode full --jobs 2 --extra '&cueLater=on&plantFloor=6&legTwist=braced&stanceFwd=X'` (3.8v's
  form) for each arm that meets lines 1–3 on b1, against the braced baseline (`baseline-full.json`, `d5331fba`).
- The held-out and full-report jobs are queued (`jobs2.txt`) only after b1 is read, for the arms that qualify; a gate file
  `<scratch>/39b/gate-<arm>` holds `go` or `skip`.

## 4. The probe (`stance-probe.ts`)

3.8y's `place-probe.ts` with `stanceFwd` added to `RIDER_KEYS` and nothing else. With the switch on, the `p` row's `Sz` reads
the moved stance point.

## 5. The lines (rule 9, against braced A0 on the same water)

Read by `bench.py` (3.8z's, with "acted" now meaning the o rows differ), labels by the report's own cause rule (`label.sh`):
1. **Line 1:** at most 9 balance falls on b1's 36 Big Compress turns (any time in the hold).
2. **Line 2:** the paired Compress heading toward the steer by tS 2.5 (from tS 1.0, the run-on after the release counted),
   median ≥ 0.
3. **Line 3:** no ride on the bench that lasts with A0 falls with the arm (any stance, the straight rides included).
4. **Line 4:** no report group with more balance falls (the full report); on the bench, no stance group and not the straight
   rides with more balance falls.

**The hand-back trigger:** an arm that meets lines 1–3 on b1 → one line to the coordinator, its held-out seeds and its full
report. b2, m8 and the reversal bench are reported against the base, line by line.

## 6. Also reported (descriptive; no line)

By `tools/stance.py` (written before any row), each arm against its base, per script group (turns pooled by side; straight):
- **The speed, as he sees it and as the water does:** the HUD's ground speed `f.vG` and the speed through the water `f.vW` at
  the stand (tS 0) and at tS 1, 2, 3, 4, 5; the loss over the 3 s after the release (b1, m8 tS 2 → 5; b2 tS 3 → 6), and the
  least vW after it; on the straight rides the speed held (mean over tS 1–5). In m/s and km/h, paired.
- **His place:** `p.Cz` − 0.889 over the stick's frames (turns) or tS 1–5 (straight); the stance point `p.Sz` − 0.889; 3.8y's
  deep window (0.5 s from the rail's first 27.5° toward the steer) with 3.8y's band verdict (`38y/lab/band-off.json`, B, the
  5–7 m/s grid, margin 0.025 m).
- **The board's pitch:** `p.pit` (to the horizontal, nose up +) and `p.at` (the pressure-weighted local attack, its trim on the
  water), straight and in the turn.
- **The lean he asked for:** the Compress body's bank toward the steer at +0.5 and +1.0 s and at the steer's peak, paired
  (`bench.py`).
- **The pull:** 3.8y's `sag` G at +0.1, +0.25, +0.5, +1.0 s after the deep rail's first frame.
- **The stand-up:** pop → stand and cue → stand (the `summary` row), and rides that popped and never stood (falls before tS 0),
  every scripted ride.
- **Rule 5 (his call), m8:** every balance fall 0.25 s or more sooner than the base's (or on a ride lasting with the base), with
  the speed 0.25 s before it, at ≥ 3 m/s and below apart (`hisway.py`).
- **The reverse turn:** 3.8r's `rdesign.py` lines R1–R4 and the new-way heading 1 s after the reversal; F10dr against Adr.

## 7. Controls

- **C1:** the quick report with every switch off against the braced baseline (26 of 26 identical expected).
- **C2:** each arm against its base (`tools/firstdiff.py`): `placed`, `cue` and `pop` equal on every ride; where the rows first
  differ (the twin's `tw` rows by phase; the stand's time; the first standing `f` row). Expected: nothing differs before the
  pop-up's landing.
- **C3:** A0 equals 3.8z's A0 rows (b1 and m8, Compress turns and the twin, f o w b r p; b2 f o w b r) and Ad equals 3.8z's Ad
  (b1), row for row (`same.py`); Adr equals 3.8t's `Cd` on the reversal bench (f o w b r).
- **C5:** `tsc -b`; the touched suites (`stanceFwd`, `riderPosture`, `AttachedRider`, `AttachedRider.deepCrouch`, `snapStance`,
  `entryPace`, `reverseDip`, `deckHollow`, `pitchLedger`, and the rig's posture-point suites); the Canyon byte check (3,600
  steps; reference hashes `a367d938f15fa934` / `9e5831f80e38abd9`).

## 8. Processes

One queue (`tools/queue.py`): at most 5 of mine (node with `--max-old-space-size` and `/39b/` in its command), none started
at 8 or more machine-wide; the caps re-read from `<scratch>/39b/caps`. Jobs in `jobs.txt`. Run in the background; no sleep-polls.

## 9. Predictions (p = my probability)

| | prediction | p |
| --- | --- | --- |
| P1 | F10 moves his place (`Cz`) in the Compress turns forward by 0.05–0.10 m, paired median, b1 | 0.6 |
| P2 | On the straight rides the board's local attack is lower with F10 than A0 (paired median < 0), b1 | 0.65 |
| P3 | F10's Compress H by tS 2.5 is ≥ 0 (paired median), b1 | 0.5 |
| P4 | F15 has more Compress balance falls than A0 on b1 | 0.5 |
| P5 | On the straight rides F10 holds more speed through the water over tS 1–5 (paired median > +0.05 m/s), b1 | 0.5 |
| P6 | At least one arm meets lines 1–3 on b1 | 0.35 |
| P7 | No arm changes the number of rides that stand by more than 1 on any bench; pop → stand moves by < 0.05 s (median) | 0.6 |
| P8 | F10dr's new-way heading 1 s after the reversal is within ±3° of Adr's (paired median), b1 | 0.5 |
| P9 | His place in 3.8y's deep window is "in" the band on more b1 Compress rides with F15 than with A0 | 0.4 |

— Claude (*builder, surfer track*), 2026-12-03
