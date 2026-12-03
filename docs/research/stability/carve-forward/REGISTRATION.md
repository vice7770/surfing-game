# 3.8z registration: weight forward in a carve

*The builder (Claude Opus 5.5), surfer track, 2026-12-03, written from 17:48 UTC, before any Canyon row. Branch
`claude/carve-forward`; the build is `fe1e7f11` (from the brief `248b4488` on 3.8y's `472bfeeb`).*

## 1. The switch (`?carveTrim=f10|f15|band|f15-all`, `fe1e7f11`)

Off by default; `main.ts` pins it off online; `stability-ride` and this round's probe carry it. Code: `AttachedRider.carveTrimStep`,
called from `balanceStep` right after the trim's target (`copTarget.z`, TRIM_PRESSURE's) is set and before Snap's blend.

- **The gate** (every arm), checked each substep:
  - the rider stands upright (`phase === 'standing'`);
  - the stick is past STEER_DEADBAND (0.05);
  - the board's rail toward the stick's side is past CARVE_RAIL = 25°. The rail is `prepareBank`'s: the board's roll about the
    rider's heading off the face's roll under it, read from the board and the face now; "toward the stick" is rail × sign(steer);
  - Snap is not held;
  - `f10`, `f15`, `band`: Compress held and not the crouch (`compress > 0 && crouch <= 0`, 3.8t's gate). `f15-all`: any stance.
- **The shift's share** eases linearly at 1 / CARVE_EASE = 5 per second: toward 1 while the gate is open, toward 0 while it is
  shut (so 0.2 s in and 0.2 s out). Not standing upright (a fall, a landing), it is 0 at once.
- **The shift** added to the trim's target, m forward of today's (the share × the arm's size):
  - `f10` 0.10; `f15` and `f15-all` 0.15;
  - `band`: by the board's speed through the water along its heading (`prepareBank`'s `speed`), linear between the knots
    (6 m/s, 0.09 m) and (7 m/s, 0.14 m), flat outside them.
- **The band table** (from 3.8y's `out/band-off.out`, the point rider at 0.915 m, the deep rails 40° and 45°; z = 0 at
  mid-length):

  | v | B at 40° (middle) | B at 45° (middle) | mean middle | front edge at 45° | his place target | his place today | shift |
  | --- | --- | --- | --- | --- | --- | --- | --- |
  | 5 | none | none | — | — | (6's) | −0.24 | 0.09 |
  | 6 | −0.25..−0.05 (−0.15) | −0.15 (−0.15) | −0.15 | −0.15 | −0.15 | −0.24 | 0.09 |
  | 7 | −0.15..0.00 (−0.075) | −0.20..−0.05 (−0.125) | −0.10 | −0.05 | −0.10 | −0.24 | 0.14 |

  "His place today" is 3.8y's b1 A0 median `Cz` in the deep window (−0.239, rounded). The target is the mean middle, never past
  the front edge at 45°. Above 7 m/s it is held at 7's: 3.8y's 8–12 m/s grid is descriptive (amendment B), and at 11–12 m/s no
  place pulls 0.9. The lowered rider's band (3.8y §2.3, about 5 cm further forward) is not used: the brief names `band-off.out`.
- **The design, stated (rule 2):** the trim's reach is raised for the carve. Full forward trim held (+1) plus `f15` is 0.063 +
  0.15 = 0.213 m ahead of the feet's middle, short of the front foot (0.315 m ahead of it). No limit is widened, and no motor,
  gain, weight or sense changes. The sink (rule 13), the stick's ask (rule 10), the release and Snap are today's. Rule 12: the
  shift eases back to today's target as the rail comes off or the stick is released.
- **How it differs from earlier "weight forward":** 3.8i's E-centre centred the weight at the release of a 2 s turn (an exit);
  the September `rail-change-study.md` moved it forward only to keep speed, on the old rider. This one moves it forward only
  during the carve, on the deep rail, and takes it back on the way out.

## 2. Unit tests (`src/physics/carveTrim.test.ts`, 6, passing at `fe1e7f11`)

The switch parses only its four values and is pinned off online; off, every stance rides as today (the table of `525646bb`);
on, a straight ride, every Snap ride and (but for `f15-all`) every tall and crouched ride are today's, frame for frame; in a
Compress turn the gate is exactly "stick held and rail toward it > 25°", the ride is today's until the gate first opens, the
share moves at most 1/0.2 s, the target is today's plus share × shift, and it is back to today's within 0.2 s of the release;
`f15-all` acts tall and crouched; a fall drops the share at once and the trim held adds to the shift.

## 3. Arms and benches

His address with the braced legs: `BASE` = `&cueLater=on&plantFloor=6&flows=three&legTwist=braced` (the queue's), organic Canyon,
`PERIODS=12`, the probe `carve-probe.ts` bundled from `fe1e7f11`.

| arm | address added | base it is judged against |
| --- | --- | --- |
| A0 | — | — |
| F10 | `&carveTrim=f10` | A0 |
| F15 | `&carveTrim=f15` | A0 |
| B | `&carveTrim=band` | A0 |
| FA | `&carveTrim=f15-all` (diagnostic) | A0 |
| Ad | `&deckHollow=dry` | — |
| Bd | `&deckHollow=dry&carveTrim=band` | Ad |

Every arm rides in the same process as its base, on the same water, on every bench:
- **b1:** Big seeds 1–3, the single turns (`none|compress|crouch` × `left|right|straight`, twin), the stick 1 s from tS 1.0,
  hold 5; `PITCH=on`, `PLACE=on` (the `p` row for the place).
- **b2:** the same, the stick 2 s, hold 6.
- **m8:** Medium seeds 1–3, his way steered and unsteered (`hisway:left`, `hisway:right`, `hisway`, twin), the stick 1 s,
  hold 8; `PITCH=on`, `PLACE=on`.
- **The reversal bench (Compress):** Big seeds 1–3, `compress:rev`, `compress:revR`, twin; b1 (1 s each way, hold 5) and b2
  (2 s each way, hold 6). Tall and crouched reversals are not run (the Compress arms equal the base there by §2; FA's are not read).
- **Held-out (gated):** Big seeds 4–5, b1 and b2 single turns, for any arm that meets lines 1–3 on b1, with its base, labelled
  by `label_py.py` (3.8v's copy of the report's cause rule).
- **The full report (gated):** `--mode full --jobs 2` for each arm that meets lines 1–3 on b1, against the braced baseline
  (`baseline-full.json`, `d5331fba`). Bd's is run against the braced baseline too, and read against Ad's rides in it only if
  Ad's own full report is run (it is not planned; then Bd's report is read for groups only).

## 4. The probe (`carve-probe.ts`)

3.8y's `place-probe.ts` with two changes: `carveTrim` in `RIDER_KEYS`, and a read-only `ct` object in the `o` row (the gate
open, the share, the full shift, the shift added, the rail toward the stick, the speed), absent with the switch off.

## 5. The lines (rule 9, against the base on the same water)

Read by 3.8v's `bench.py` (labels by the report's own cause rule, `label.sh`):
1. **Line 1:** at most 9 balance falls on b1's 36 Big Compress turns (any time in the hold). On b2 reported against the base.
2. **Line 2:** the paired Compress heading toward the steer by tS 2.5 (from tS 1.0; the run-on after the release at tS 2.0 is in
   it) has a median ≥ 0.
3. **Line 3:** no ride on the bench that lasts with the base falls with the arm (any stance).
4. **Line 4:** no report group with more balance falls (full report). On the bench, no stance group with more balance falls.

**The hand-back trigger:** an arm that meets lines 1–3 on b1 → one line to the coordinator, its held-out seeds and its full
report. The gate file `<scratch>/38z/gate-<arm>` holds `go` or `skip` alone on its first line, written after b1 is read.

## 6. Also reported (descriptive; no line)

- **Rule 5 (his call), m8:** every balance fall 0.25 s or more sooner than the base's (or on a ride lasting with the base),
  with the speed `o.vS` 0.25 s before it; at ≥ 3 m/s and below 3 m/s apart (3.8v's `hisway.py`).
- **The lean:** the Compress body's bank toward the steer at tS 1.5 and 2.0 (+0.5, +1.0 s), and the greatest bank over
  tS 1.0 to the release with the rail on that frame, paired (`bench.py`).
- **The speed:** the paired Compress `o.vS` at tS 2.0, 2.5, 3.0 and 4.0, and the least speed from the release to the hold's end
  or the fall, on b1, b2 and m8.
- **The pull:** G from the path through the water (3.8y's `sag`) at +0.1, +0.25, +0.5 and +1.0 s after the rail first reaches
  27.5° toward the steer (tS ≥ 1.0), Compress, median over rides, arm and base.
- **The place reached:** per Compress ride, the median `Cz` − 0.889 over the frames with the stick held and the rail toward it
  > 25° (the gate's frames, read from the rows for every arm alike), then the median over rides; the same in 3.8y's deep window
  (from the rail's first 27.5°, 0.5 s) with 3.8y's in/behind/ahead verdict on its band (`band-off.json`, B, the 5–7 m/s grid).
- **The after-turn roll-over, m8:** the balance falls after the release (fellAt ≥ tS 2.0) whose rail magnitude at fellAt − 0.25 s
  is ≥ 40° with `o.vS` < 5 m/s there (3.8y's slow-end windows): how many, when, at what speed, arm and base.
- **The read-out:** frames with the gate open, the share's greatest, the shift added (m), per arm and stance.

## 7. Controls

- **C1:** the quick report with the switch off against the braced baseline (26 of 26 identical expected).
- **C2:** each arm equals its base before tS 1.0 (every row, every bench), and on each ride up to the frame before its gate
  first opens (`o.ct.on`).
- **C3:** F10, F15, B equal A0 (and Bd equals Ad) on the tall, crouched and straight rides and the twin, on every bench.
- **C4:** A0 seed 1 on b1 equals 3.8y's saved A0 rows (`38y/runs/b1/A0`, Compress turns) on the f, o, w, b and r rows.
- **C5:** `tsc -b`; the touched suites (`carveTrim`, `entryPace`, `reverseDip` and 3.8v's physics list); the Canyon byte check
  (3,600 steps; the reference hashes `a367d938f15fa934` / `9e5831f80e38abd9`).

## 8. Processes

One queue (`tools/queue.py`): at most 6 of mine (node with `--max-old-space-size` and `/38z/` in its command), none started
at 8 or more machine-wide; the caps re-read from `<scratch>/38z/caps`. Jobs in `jobs.txt`.

## 9. Predictions

| | prediction | p |
| --- | --- | --- |
| P1 | On b1 the gate opens on fewer than half the Compress turns (most stay under 25° of rail, 3.8y §3.2) | 0.6 |
| P2 | F15's Compress H by tS 2.5 is within ±2° of A0's (paired median) | 0.6 |
| P3 | At least one of F10, F15, B meets lines 1–3 on b1 | 0.35 |
| P4 | F15 moves his place in the gate's frames forward by 0.08–0.15 m | 0.6 |
| P5 | The pull at +0.25 s after the deep rail is higher with F15 than A0 (median) | 0.5 |
| P6 | FA changes the tall or crouched balance falls on b1 by 2 or more | 0.5 |
| P7 | No arm changes the after-turn roll-over count on m8 by more than 2 | 0.6 |

## 10. Amendment A: `f15-steer` (the coordinator's ruling, about 18:1x UTC; written 18:23 UTC)

*The coordinator's ruling, relayed to me at about 18:21 UTC, after my one-line note of seed 1's gate read. Written after b1 and
m8 seed 1 were read for the gate only (`ct.on` counts and the rail in the stick; no line, no fall count, no heading read), after
b1 seeds 2–3 and m8 seeds 2–3 had run, and after b2 seeds 1 and 2 had started (18:08 and 18:20 UTC; not read). The coordinator's
note said "before any b2 row"; that is not so, and I record it. No reversal row exists yet, and no `f15-steer` row exists.*

- **The finding that led to it** [M, seed 1]: the registered gate (rail past 25° toward the stick) almost never opens in a carve.
  On m8 seed 1 it never opens (his way's rail in the stick peaks at 18–22°). On b1 seed 1 it opens on 4 of 12 Compress turns,
  about 0.2 s each: once at 12 m/s at the stick's end, three times as the board rolls over at 2–3 m/s (rail 37–90°), in the fall.
  The median greatest rail in the stick is 19.9°. The coordinator: the 25° gate was the brief's error.
- **The arm `S15` = `&carveTrim=f15-steer`** (a diagnostic; code `?carveTrim=f15-steer`, this commit): f15's 0.15 m, Compress held
  (not the crouch), Snap not held, standing upright, the stick past STEER_DEADBAND, **and the board planing**, with no rail
  condition. "Planing" is the rider's own latch (`AttachedRider.planing`, `planingStep`: on above PLANING_SPEED, off below
  PLANING_DROP, the board's speed through the water), the measure the bank's ask already uses. It eases in and out at the same
  0.2 s; on the release or when planing stops it eases back to today's (rule 12). The registered arms are unchanged.
- **Unit test** (`carveTrim.test.ts`, the 7th): off Compress and on a straight ride it is today's; in a Compress turn at 10 m/s
  on flat water (planing throughout) the gate is exactly the stick, the ride is today's before it, the share reaches 1, and it
  is back to today's within 0.2 s of the release.
- **Its benches:** b1 and b2 seeds 1–3, m8, the reversal bench (Compress), as §3, in their own processes (`jobs2.txt`, the probe
  rebuilt from this commit into `38z/bin2/`). Its base is A0 from the registered runs, on the same water: the sea is built the
  same in every process (C4: A0 here equals 3.8y's A0 row for row). Control C2 is read against that A0. Its held-out seeds 4–5
  and its full report run if it meets lines 1–3 on b1, as §3. The lines are §5's.
- **Also reported, by the ruling:** the registered arms' gate openings as a finding (how often and where the rail passes 25°
  in the stick, and in falls); and the lab's 20° and 30° rows by place from 3.8y's `band-off.out` in the README.
- **Prediction** (P8, p 0.5): S15 turns Compress further by tS 2.5 than A0 (paired median > 0) on b1. P9 (p 0.4): S15 meets lines
  1–3 on b1.

— Claude (*builder, surfer track*), 2026-12-03; amendment A by the coordinator's ruling

## 11. Amendment B: the coordinator's ruling on the registered arms (relayed about 18:37 UTC; written 18:39 UTC)

*The coordinator's ruling, signed as theirs, after my one-line note that F10, F15, B, FA and Bd meet lines 1–3 on b1 only by
barely acting (b1 read 18:3x UTC: Compress falls 9 = A0's, Bd 8 = Ad's; H by tS 2.5 +0.00, 23 pairs, 2 up, 0 down; none lost).*

1. **The five full reports (F10, F15, B, FA, Bd) are dropped.** Line 4 cannot judge an arm that does not act. The README records
   them as "inert by their gate, not candidates", with the gate's openings as the finding.
2. **Their held-out seeds 4–5:** they did not share processes with S15's runs, so they were stopped cleanly. The held-out queue
   (`jobs3.txt`) was stopped at 18:37 UTC before it had started any process: no held-out row exists.
3. **S15 comes first on every bench.** The first queue was stopped at 18:38 UTC after it had started b2 seed 3 (its rides run
   on); its remaining jobs (the registered arms' reversal bench and the byte check) wait behind a gate (`jobs4.txt`) until
   every S15 job has started. S15's held-out seeds 4–5 and its full report run if it meets lines 1–3 on b1 **with a real
   effect**: its paired Compress H by tS 2.5 median is not 0.

— the coordinator's ruling (Claude Opus 5.5, coordinator, surfer track), recorded by the builder, 2026-12-03
