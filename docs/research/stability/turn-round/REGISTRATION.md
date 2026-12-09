# 3.9j registration: the turn round — a quicker turn and turn back that keep his speed

*The builder (Claude Opus 5.5), surfer track, 2026-12-09, written from 01:57 UTC in phase 1, before any Canyon row of this
round. Branch `claude/turn-round`: `claude/wave-hold` `355b78df` (W1b's interim head), the brief `fc29f773`, and the port of
`claude/exit-early` `ee08b86c`, merged as `56ee4672` (§1). The brief is [BRIEF.md](BRIEF.md); the plan is the work order
`docs/superpowers/handoffs/2026-12-09-work-order-turn-round.md` on `claude/ride-everything` (`99a29313`). The coordinator's
two messages of phase 1 (the S3 references and S1's two parts; the matching of rides by catch) are folded in (§6, §7).*

Tags: [M] measured, [I] inferred or a choice of mine. `<scratch>` is the round's scratch folder (`39j` under the session
scratchpad); no raw row goes in the repository.

## 0. Words used here

- **His address, "today"** (the brief): `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on`
  (the probes' and the report's `OWNER`) plus **BASE** = `&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb`.
  The report's form: `--extra '&cueLater=on&plantFloor=6&legTwist=braced&flows=three&deckHollow=dry&barBreak=vb'`.
- **Big:** Canyon B, Hs 2.4 m, Tp 14 s, `PERIODS=12`. Medium and the test wave are **not run on `vb`** in this round (his
  "just test big waves ignore medium for now"); the test wave and Medium appear only in the default-build report (S3 (ii)).
- **tS:** seconds from the stand (the probes' and the report's clock). **REL:** the stick's release, `TURN_AT + TURN_FOR`
  (tS 2.0 on the 1 s benches, 3.0 on the 2 s ones). On a reversal, **t_rev** = REL: the last frame of the first stick
  (3.8o's `reverse.py`); every reversal time is tS − t_rev.
- **Toward the steer:** the steer's side × the quantity (+1 for `:left`, −1 for `:right`; for a reversal, toward the new
  side). **Heading** H(t) = the board's heading change from tS 1.0 (`o.hdg`, 3.8v's `bench.py`); **course** = the ground
  track (`f.crs`). Both are reported; the lines name which one they judge.
- **vW** (benches): the board's horizontal speed through the water sampled at the board (`f.vW`, `vThrough`); **vG** its
  ground speed (`f.vG`). In the bot probe (part C), "through the water" is the solver's depth-mean flow at the board (W1b's
  definition, `bot-probe.ts`). **The two "through the water" speeds are different measures** and are never compared to each
  other [I].
- **Labels** (stood, fell, cause, lasting, cut): the stability report's own rule (`scripts/stability-report.ts` `measure`,
  run on the bench files with `--reuse`, as 3.8v's `label.sh`). **Lasting:** stood, no fall before the hold, not cut.
- **A balance fall's speed** (rule 5, S4): `o.vS`, the board's speed through the water, 0.25 s before the fall.

## 1. The port (part B's code) [M]

- `git merge --no-ff origin/claude/exit-early` (`ee08b86c`, code `fc2541b5`) onto `fc29f773`. One conflict, as the work
  order's trial merge found: the online pin list in `src/main.ts` (`SurfGame`'s `overrides`). **Resolved by keeping both
  sides' pins:** this branch's line (with `barBreak` and `flowW`) plus `stanceFwd`, `carveRelease`, `exitEarly`, placed
  after `entryPace` as on `exit-early`. A token check: the merged line holds every pin of both sides, and nothing else.
- Auto-merged without conflict: `PhysicalMode.ts` (the three switches, after `entryPaceSwitch`), `SurfZoneSimulation.ts`
  (the three config fields), and `exit-early`'s own files (`AttachedRider.ts`, `RideSession.ts`, `riderPosture.ts`,
  `standingBody.ts`, `SurfZoneRunner.ts`, `scripts/stability-ride.ts` `RIDER_KEYS`, the tests and research folders of
  3.9b, 3.9d and 3.9e).
- The switches, all off by default and pinned off online: `?stanceFwd=5|10|15` (3.9b), `?carveRelease=r1|r2|r3` (3.9d),
  `?exitEarly=x1|x2` (3.9e). `exitEarly=x2` is the stance 10 cm forward with the early exit.
- The phase-1 checks (`tsc`, the touched suites, the short byte checks) are in §9 and the hand-back.

## 2. The tools [M, from the code]

- **The bench probe:** 3.9e's `exit-early/exit-probe.ts` (3.8u's `entry-probe.ts` lineage: the 1 s and 2 s turns, the
  reversal bench `<stance>:rev|revR`, his way `hisway`, `hisway:left|right|rev|revR`; rider variants on one sea, each its
  own folder; `RIDER_KEYS` with `reverseDip`, `entryPace`, `stanceFwd`, `carveRelease`, `exitEarly`; the eased release,
  env `EASE`). It is the newest probe with every switch of parts A and B; `entry-probe.ts` lacks the last three keys.
  Stances: `none|compress|crouch|snap`, so **Snap is ridden** (3.8v's benches rode none, Compress and Crouch only).
- **The tap in every Canyon bench process:** a two-line wrapper `turn-round/turn-ride.ts` = `import
  '../../canyon-bar-break/hold/hold-tap'; import '../exit-early/exit-probe';`, as `hold-ride.ts` wraps the report's ride
  process. `hold-tap.ts` is unchanged, `REVERSE` unset (it only reads). Its file is `<OUT>.tap.jsonl`: each job sets
  `OUT=<job dir>/<group>_s<seed>.jsonl` (the probe itself writes nothing there in organic mode without `BARE`).
  - **Its labels with variants** [M, code]: the tap numbers sessions in the order of their first step and names them
    `wave = ⌊id / S⌋ + 1`, `script = SCRIPTS[id mod S]` (S scripts, the twin included). The probe places one session per
    variant × script for each wave (variant outer, script inner) and steps a new wave's riders first, in that order. So
    the tap's `script` is right, but its `wave` is not when there are V > 1 variants. **The reader recomputes** wave =
    ⌊id / (V·S)⌋ + 1 and variant = ⌊(id mod V·S) / S⌋, and checks each standing rider's stand row (`t`) against the
    probe's `summary.standSea` of that variant, script and wave (equal to the step). A mismatch stops the reader.
  - The tap closes each ride at tS 5 (its own constant), so on b2 and his way it reads tS ≤ 5 only.
- **The stability report** (`npm run report:stability`, bundled from the branch), its `--only`, `--reuse` and `--extra`.
- **The bot probe:** W1b's `canyon-bar-break/hold/bot-probe.ts`, extended in phase 2 (§5) for part C, with its held line
  unchanged.
- **Readers** (copied into `turn-round/tools/` in phase 2, paths from an environment variable, never a local path in the
  file): 3.8v's `bench.py` (Snap added to its stances), `lost.py`, `same.py`, `ride.py`, `reverse.py`, `hisway_rev.py`;
  3.9e's `exit.py`, `hisway.py` (V5 = 3.5); W1b's `hold_report.py` (`ride_moves`, `bots`, `budget`), plus the new readers
  named in §4–§7. Every reader is written to the definitions below before it reads a row.
- **The queue:** 3.9e's `queue.py`, its scratch path from an environment variable: at most 4 of mine (node with
  `--max-old-space-size` and `/39j/` in its command, a report's parent counted), none started at 8 or more machine-wide,
  caps re-read from `<scratch>/caps`; `gate|` lines as 3.8v's.

## 3. The arms and drives

### Part A (no code change): A0 today; A1 `&reverseDip=sink-pace-compress`; A2 `&entryPace=pace-compress`

Not A1 with A2 (3.8v). Every job: `turn-ride` bundle, `EXTRA=BASE`, Big, `PERIODS=12`, `TURN_AT=1`, `C_AT=0.2`,
`TRIM_SPEED=4.4`, `EASE` unset (a step release, as every bench so far), `PITCH` and `PLACE` unset.

| bench | variants (`name=extra@TURN_FOR,HOLD`) | scripts |
| --- | --- | --- |
| **b1** | `b1/A0=@1,5;b1/A1=&reverseDip=sink-pace-compress@1,5;b1/A2=&entryPace=pace-compress@1,5` | **SB** = `none:left,none:right,none:straight,compress:left,compress:right,compress:straight,crouch:left,crouch:right,crouch:straight,snap:left,snap:right,snap:straight,twin` |
| **b2** | the same `@2,6` (`b2/…`) | SB |
| **rb1**, the reversal bench, 1 s each way | `rb1/A0=@1,5;rb1/A1=…@1,5;rb1/A2=…@1,5;rb1/X2=&exitEarly=x2@1,5;rb1/X2r=&exitEarly=x2&reverseDip=sink-pace-compress@1,5` | **SR** = `none:rev,none:revR,compress:rev,compress:revR,crouch:rev,crouch:revR,snap:rev,snap:revR,twin` |
| **rb2**, 2 s each way | the same `@2,6` (`rb2/…`) | SR |
| **hw**, his way, 1 s turn and reversed | `hw/A0=@1,8;hw/A1=…@1,8;hw/A2=…@1,8` | **SH** = `hisway,hisway:left,hisway:right,hisway:rev,hisway:revR,twin` |

- Seeds 1–3, one process per bench and seed (15 processes). "Both orders" = `:rev` (left first) and `:revR` (right first).
- **The reversal bench carries part B's X2 and X2r** with a step stick: the eased script never touches a reversal (3.9e,
  `stanceInput`), so the reversal bench is the same for both parts and X2, X2r share A0's water there [I].
- His way reversed with a 2 s stick is not in the brief; not run.

### Part B: X0 today, eased; X2 `&exitEarly=x2`; X2r X2 with `&reverseDip=sink-pace-compress`; X1 `&exitEarly=x1` gated

The eased release (3.9e): on a single steer the stick goes from its held value to 0 along a linear ramp of 0.3 s centred on
REL (env `EASE=0.3`; `stanceInput`). Reversals and the straight rides are untouched. With `PITCH=on PLACE=on` (the exit read
needs the `p` row's place).

| bench | variants | scripts |
| --- | --- | --- |
| **e1** (b1 eased) | `e1/X0=@1,5;e1/X2=&exitEarly=x2@1,5;e1/X2r=&exitEarly=x2&reverseDip=sink-pace-compress@1,5` | SB |
| **e2** (b2 eased) | the same `@2,6` (`e2/…`) | SB |
| **ehw** (his way eased) | `ehw/X0=@1,8;ehw/X2=…@1,8;ehw/X2r=…@1,8` | `hisway,hisway:left,hisway:right,twin` |
| reversal bench | in rb1 and rb2 above (step) | SR |

- Seeds 1–3 (9 processes). **X1** (`&exitEarly=x1`) only if X2 fails a stability line (S1 (a), S2 or S4) on seeds 1–3:
  e1, e2 and ehw with X0 and X1 (gate file `<scratch>/gate-X1`, `go` or `skip` with the reason, written after X2 is read).
- **Judged against X0** (the eased base, on the same water); X0 against A0 is read for the ease's own effect (3.9e's C2:
  equal until REL − 0.15).

### Part C: the line on the face (§5)

For A0 and for each arm that passes part A's or part B's stability lines on seeds 1–3 (S1 (a), S2 and S4 on its benches;
gate file per arm, `<scratch>/gate-C-<arm>`): the bot probe on Big seeds 1–3, `--rule vb`, gain 2.5, 12 periods, once on
today's water and once with `&flowW=kinematic` (6 processes per arm). Each process rides C1 and C2 together (§5).

### The held-out seeds 4–5 (gated)

An arm that passes S1 (a), S2, S4, G1 and V1 on seeds 1–3 is run on Big seeds 4–5: its benches, with A0 (part A) or X0
(part B) in the same process. Gate file `<scratch>/gate-H-<arm>`.

## 4. The readers' definitions (written before any row)

### Stability

- **S1** (the coordinator's two parts, his rule 9 kept): on the stability report's Big group, the rides `compress:left` and
  `compress:right` (the 1 s Compress turns; 38 on W1b's `vb` report, 19 waves stood):
  - **S1 (a):** the arm's balance falls ≤ A0's on `vb`. Counted **on all rides and on the matched rides** (§7).
  - **S1 (b):** rule 9's cap, at most 9 balance falls. A0 on `vb` does not meet it: W1b's `vb` report has 18 (9 left,
    9 right), 6 falls to the wave and 14 lasting [M, counted from `ref/w1b-report-vb/rides.jsonl`; today's wave without
    `vb`: 36 turns, 8 balance falls, 12 to the wave, 16 lasting].
  - An arm meeting (a) and not (b) is reported as **"no worse than `vb`"**, not "ready by rule 9". Both parts per arm, with
    the counts.
  - The same count on the bench b1 (e1 for part B), against A0 (X0) on the same water, is reported beside it as a check.
  - Part B's arms ride the eased stick on the bench but a step stick in the report (the report has no ease); so for X2
    and X2r, S1 on the report tests the forward stance with the exit at the centre [I, as 3.9e's §4 noted].
- **S2:** per bench, every ride lasting with the base (A0; X0 for e1, e2, ehw) that falls with the arm, any cause, the
  straight rides and every stance included; listed with its cause and time. The report's Big group has no straight
  rides, so the straight rides are judged on b1, b2, e1 and e2.
- **S3** (two parts, the coordinator's message):
  - **(i)** each gated arm's Big report on `vb` (`--mode full --only big`, `--extra` BASE in the report's form plus the
    arm) against **W1b's `vb` report**, `ref/w1b-report-vb/` (171 rides, `rides.jsonl` sha1 `c531c386…`; "W1b's report-vb
    and report-today, wave track, copied 2026-12-09 01:51 UTC"), provided the reference control K0 (§9) finds it equal to
    A0's; otherwise against A0's own Big report on `vb`.
  - **(ii)** the arm on the project's default build (`--extra '&cueLater=on&plantFloor=6&legTwist=braced'` plus the arm),
    `--mode full`, all groups, against the project's `baseline-full.json`, read by the report itself (never
    `--update-baseline`).
  - **The rule:** no group with more balance falls; and `CLAUDE.md`'s three regression rules, judged **on matched rides
    only** (§7), each regression listed and explained.
- **S4** (rule 5): a Compress balance fall counts in S1 and S2 when its speed through the water 0.25 s before it (`o.vS`;
  in the report's rows the f row's `vW` at fellAt − 0.25 s) is 3.5 m/s or more. Below that it is listed apart ("physics
  decides"). Each count is also given at 4.0 m/s.
- **The switch-off checks:** §9.

### Agility

- **G1:** on b1 (e1 for part B), H(2.5) toward the steer, arm − base on the same ride (stood and up at tS 2.5 in both),
  per stance; Compress's median ≥ 0 passes; **a faster turn** is a Compress median ≥ +3° with at least two thirds of the
  Compress pairs > 0; no stance's median below 0 (none, Crouch, Snap). b2's H(3.5) is reported, not judged.
- **G2:** paired H and course toward the steer at +0.5 s and +1.0 s after the stick (tS 1.5, 2.0), per stance.
- **G3, the turn back** (rb1, rb2; per stance, both orders pooled; tS − t_rev):
  - **board:** the first frame from t_rev that starts 6 frames (0.1 s) of yaw rate (`f.yaw`) toward the new side (W1b's
    `backYaw`, with t_rev in place of its fixed tS 2.0);
  - **ground track:** the frame of the course's furthest point the old way over t_rev … t_rev + 2 s, none if that is the
    window's last standing frame (W1b's `backCourse`);
  - **the heading the new way** at +0.5 s and +1.0 s: H(t_rev + x) − H(t_rev), toward the new side; and the course likewise;
  - a ride that falls or ends before the event is "not reached": counted, never put in a median;
  - **faster:** the median of the paired differences (arm − A0, rides reaching in both) for Compress is −0.1 s or less on
    the board's time, and no stance's paired median is positive by more than one frame (1/60 s). The ground track's
    time and the unpaired medians are reported beside it.
- **G4:** C1's held ψ and full-lock share per arm (§5), and W1's pass counts.
- **The peak yaw rate** toward the steer (tS 1 … REL; for reversals t_rev … t_rev + TURN_FOR): reported, not judged.

### Speed

- **V1:** on every bench (b1, b2, rb1, rb2, hw; e1, e2, ehw), per stance or drive, the paired difference arm − base of vW
  and vG at tS 3, 4 and 5 on the rides standing at that tS in both; the median ≥ 0 at each time passes. How many rides
  stand at each tS is given, because a ride that falls drops out (a survivor's speed).
- **The face** (the tap, A and B benches): the share of the local wave height and the nearest break along the crest at tS
  1–5, per arm and drive (W1b's `speed` definitions); the tap's speed budget per 0.25 s bin (`budget.ts`), reported.

### Part B's exit read (3.9e §6, reported)

`exit.py` with `EASE=0.3` on e1, e2 and ehw's Compress steers: rail and bank at REL − 0.15, REL, REL + 0.15 and that + 0.25,
+ 0.5, + 1.0 s; the balance falls during the ease and within 0.25 s of the centring; his place `Cz` − 0.889 at REL + 0 …
1.0 s; the act's time from REL. **If X2 moves the stand itself** (the stance is 10 cm forward from the stand), that is a
finding, reported with the stand times and sea times, not a regression (the coordinator's message).

## 5. Part C's drives (the bot probe, extended in phase 2)

The changes to `bot-probe.ts`, and nothing else:
1. **`--extra <address part>`**, appended to the address (default empty): `&flowW=kinematic` and the arms' switches reach
   the config; the probe's build check (every asked key built) covers them.
2. **`RIDER_KEYS` += `stanceFwd`, `carveRelease`, `exitEarly`** (the merged report's list), so the arms reach the rider.
3. **`heldSteer`**, a new top-level array: each held line's stick per sample (the value it already computes), so the full
   lock is read, not guessed. The `bots` rows are not touched.
4. **C2, the S-line**, a new driver beside the held line, its riders in their own list (`slines`) with their own budget
   object, stepped after the held lines on the same ghost water (riders read the water and never push it).

**The control:** on Big seed 1, today's water, A0: the extended probe against the same probe with `--sline 0` (no S-line
riders): every key but the wall-clock fields and the new keys equal. W1b's seed-1 table (`runs/bots-today-s1-gain.md`) is
the reference for today without `vb`, not a control.

### C1, the held line (W1b's, unchanged)

ψ 50° and 60°, standing tall and holding Compress, 3 s, gain 2.5. **Held ψ:** `psiNow` of the standing samples from 0.5 s,
p50 and p10–p90. **Full-lock share:** the share of the same samples with |stick| = 1 (`heldSteer`). On rows without
`heldSteer` (W1b's) a proxy: |ψ − psiNow of the previous sample| ≥ 180/(π · gain) degrees, checked against `heldSteer` on
this round's A0 rows before it is quoted. **W1's pass:** at least 2 s standing with share ≥ 0.3 at ≥ 6 m/s over the ground.
Ends, speeds at 1, 2, 3 s and the lowest reserve as `hold_report.py bots`.

### C2, the S-line (registered here; the brief's rule, my choices marked)

- **Placed** as C1: at each crest's first curl onset in the take-off's columns, 2 m ahead of the curl at the face's
  steepest cell, standing, heading ψ 50° toward the peel, 5 m/s along the heading on top of the water's flow. One rider
  per crest, **Compress held** (1) from the first step to the end.
- **Turns** (ψ measured from the local fall line toward the peel, the board's heading; a turn "up" raises ψ toward the
  crest, the stick +1 toward the peel's side; "down" the stick −1):
  - **released:** stick 0. From the placement the rider is released.
  - **up:** starts on the first step a released rider's share of the face is below 0.2. It holds the full stick up.
  - **down:** starts on the first step an up turn has the share above 0.6, or 1.2 s after the up turn started. The stick
    goes from +1 to −1 in that step [I: the brief says the stick is released *between* turns; I read the down turn as
    following the up turn directly, as the bench's reversal does, and the release as coming after the down turn].
  - **the down turn ends** [I, not in the brief] once ψ is back to 50° or less, or 1.2 s after it started; then the rider
    is released until the next up turn.
- **To tS 8** (8 s from placement) or a fall.
- **Per ride:** ground speed and through-water speed (W1b's depth-mean definition) at 1–8 s; **the time above 0.3 of the
  face**: seconds standing with share ≥ 0.3 over 8 s (a fall counts as time off the face), also over the time standing;
  **each turn**: its side, start, length, the heading change toward its side (start to end), and **the speed kept**:
  ground speed at its end over that at its start (and through the water); **the end**: held 8 s, or the separation and
  its time.
- **V2:** per crest, arm − A0 paired: ground speed at 5 s and 8 s (a fallen ride counts 0 m/s; the median over rides
  standing in both is given beside it), and the time above 0.3; the median > 0 passes ("higher than today's").
- The work order's C2 also asks for a ride "from a real catch". The brief places it as C1 only, so that is not run here;
  listed for the coordinator.

## 6. The lines (quoted from the brief, unchanged)

Seeds 1–3 first. An arm that passes is run again on the held-out seeds 4–5.

- **Stability:**
  - S1: on the 36 Big Compress 1 s turns, no more balance falls than today, and at most 9.
  - S2: no ride that lasts today falls, in any stance, straight rides included.
  - S3: no group of the stability report has more balance falls than today.
    - The full report on `vb`, against today's on `vb`. Use W1b's run if the coordinator gives you its file; otherwise run
      A0's full report once, as a scratch baseline.
    - The report on the project's default build, against the project's baseline.
    - List and explain each regression under `CLAUDE.md`'s three rules.
  - S4 (rule 5): Compress falls count at 3.5–4 m/s or more.
  - With every switch off, the base frame for frame; `tsc` clean; the touched tests passing.
- **Agility:**
  - G1: the paired Compress heading toward the steer by tS 2.5, the run-on counted, with a median ≥ 0. A faster turn is
    +3° or more, with two thirds of the pairs up, and no stance's median below 0.
  - G2: the heading at +0.5 s and +1.0 s after the stick, paired.
  - G3, the turn back. On the reversal bench, measure:
    - the time from the reversal until the board turns the new way (the yaw rate across to the new side, staying there
      for 0.1 s), for the board's yaw and for the ground track;
    - the heading the new way at +0.5 s and +1.0 s.
    - Faster means Compress at least 0.1 s sooner on the median, with no stance slower.
  - G4, the line on the face, reported: C1's held ψ and full-lock share per arm, and W1's pass counts.
  - The peak yaw rate is reported, not judged.
- **Speed:**
  - V1: on every bench, the paired speed through the water and over the ground at tS 3, 4 and 5, with the median no lower
    than today's.
  - V2: C2's ground speed at tS 5 and tS 8, and its time above 0.3 of the face, higher than today's on the median.
    Shormann & in het Panhuis 2020 give 6.2 m/s into a bottom turn, 5.7 m/s in a cutback and 7.3 m/s as the mean top
    speed: a reference, not a line.
- **Ready for his ride:** S1–S4, G1 and V1, on seeds 1–3 and on seeds 4–5.

**S1 and S3, as the coordinator set them in phase 1** (§4): S1 is read in two parts, (a) against A0 on `vb` and (b) rule 9's
cap of 9, which A0 on `vb` does not meet; S3 is (i) each arm's Big report on `vb` against W1b's `vb` report and (ii) the
default build against the project's baseline, all groups. Medium and the test wave are not run on `vb`.

## 7. Matching rides between runs (the coordinator's second message)

- **Why** [M, the orchestration session's count, relayed]: between `vb` and today's wave only 54 of the 162 shared ride ids
  stand at the same sea time; the rest are different catches.
- **Matching:** an arm's ride matches A0's (or X0's) when `id` **and** `standSea` are equal (to the step). The match count
  is given per arm, bench and group.
- **CLAUDE.md's three rules** (a ride that lasted its hold now falls; a balance fall 0.25 s or more sooner; the lowest
  reserve down by more than 0.10) are judged on matched rides only. S2 and the paired G and V lines use matched rides only.
- **Unmatched rides** are listed apart as different catches, with their ends.
- **S1 (a)'s count** is given on all rides and on the matched rides.
- **`vb`'s own differences** from today's wave are the wave track's finding, settled there; they are not this round's
  regressions and are not counted.
- On the benches every variant rides the same water and is placed at the same moment, so a different `standSea` there
  means **the arm moved the stand** (the forward stance may): a finding, reported, not a regression.

## 8. Planned jobs (phase 2; not run)

Order (`turn-round/jobs.txt`, written in phase 2 with `<scratch>` as a placeholder; the queue fills it from its
environment). At most 4 game processes of this round; none started at 8 or more machine-wide; a stability report runs
alone with its 4 (K0's single process excepted, counted as one of the 4).

1. **Controls (4 processes):**
   - **K0** (the coordinator's reference control): `stability-report.mjs --mode full --only big:s1 --jobs 1 --extra BASE`,
     the merged bundle; its `big_s1.jsonl` against `ref/w1b-report-vb/big_s1.jsonl`, every row but the wall-clock fields
     (`hold_report.py verify`). Equal: W1b's `vb` report stands as A0's. Not equal: A0's own Big report on `vb` is run and
     the first differing row is reported.
   - **K1** (the brief's "b1 seed 1's rows equal to the base"): 3.8u's `entry-probe.ts`, bundled once from the base tree
     (`fc29f773`) and once from the merged tree, `VARIANTS=b1/A0=@1,5`, SB, Big seed 1, BASE: every f, o, w, b, r row equal
     (`same.py`), the two files whole but the wall-clock fields.
   - **K3** (the tap, "show once on b1 seed 1"): the merged `exit-probe.ts` without the tap, b1's three variants, seed 1;
     against part A's b1 seed 1 (with the tap): every row of the three folders equal. With K1 it also shows the probe's
     lineage: A0's folder here equals K1's merged one.
2. **K2** (the brief's quick report, alone): `--mode quick`, the merged bundle, the default `--extra`, against the
   project's `baseline-quick.json` (read only): 26 of 26 rides identical expected. If not, the base tree's quick report
   is run to tell the merge from the base.
3. **Part A:** b1 s1–3; rb1 s1–3; rb2 s1–3; hw s1–3; b2 s1–3.
4. **Part B:** e1 s1–3; ehw s1–3; e2 s1–3; then `gate-X1`.
5. **Labels** (`--reuse`, each variant with its own `--extra`) and the readers; then the gates for part C, the held-out
   seeds and the reports.
6. **Part C:** A0's 6 bot processes (and the S-line control), then each gated arm's 6.
7. **Held-out seeds 4–5** for each gated arm.
8. **S3:** for each arm that passes the Big bench lines: its Big report on `vb` (3 processes, alone), then its default-build
   full report (alone).
- **Time:** if the round would pass about 6 hours of wall time, parts A and B on seeds 1–3 are finished first and the rest
  is reported as remaining (the brief).

## 9. Controls and phase-1 checks

- **`tsc -b`** on the merge: clean (exit 0, no output) [M].
- **The touched suites** [M] (`npx vitest run <files>`; with this config `--dir src` finds no file, because the `include`
  patterns start at the root):
  - 3.9d's eleven suites (`carveRelease`, `stanceFwd`, `standingBody`, `AttachedRider`, `AttachedRider.deepCrouch`,
    `riderPosture`, `reverseDip`, `entryPace`, `deckHollow`, `pitchLedger`, `snapStance`) and 3.9e's `exitEarly`: 12 files,
    236 passed and 11 expected fails (3.9d's run: 11 files, 230 and 11; `exitEarly` adds its 6);
  - `PhysicalMode` and `RideSession`: 2 files, 157 passed;
  - `SurfZoneSimulation`: **not finished.** Run alone, its first 35 tests passed (02:10–02:16 UTC); the next, "spills at the
    Canyon at every size", ran on past 4 minutes and I stopped it (an earlier wave-track run timed it out at 30 minutes;
    `docs/research/wave-strategy-alternatives/c2-step5d-runs/suite.txt`). The merge's only change to that file's subject is
    three optional config fields (types), and the short byte checks below cover the Canyon's water [I].
- **The short byte checks** (phase 1, at most 2 processes at once, about a minute of game each) [M]:
  `scripts/m1-cpu-bench.ts` bundled from the base tree (`fc29f773`, unmerged) and from the merged tree, each run from a
  fresh spin-up for 300 steps (its rider idles, then paddles; it never stands), the snapshot and state hashes compared:

  | Sea (prelude) | base `fc29f773` | merged |
  | --- | --- | --- |
  | Canyon B Medium, `?canyonWaves=true` | `5c2069a8f13411d6` / `ff1d4f7f8a94612e` | `5c2069a8f13411d6` / `ff1d4f7f8a94612e` |
  | Canyon B Big, his address with `vb` | `2f539802f4e4a65d` / `af29da42c185fde6` | `2f539802f4e4a65d` / `af29da42c185fde6` |

  The standing rider is not in these; it is covered by the unit tests' frame-for-frame tables (`exitEarly.test.ts`,
  `stanceFwd.test.ts`, `carveRelease.test.ts`, flat water) and in phase 2 by K0 and K1 on Canyon. The 3,600-step byte check
  of earlier rounds was not run in phase 1 (the brief's minute limit).
- **Phase 2:** K0–K3 above; A1 on b1 and b2 equals A0 row for row (reverseDip acts only at a reversal) and A1 and A2 equal
  A0 on every non-Compress ride (both are gated on Compress), or the difference is reported; X0 equals A0 until REL − 0.15.

## 10. What the brief could not take as written [M, from the code and the reference files]

1. **S1's cap on `vb`:** A0 has 18 balance falls on W1b's `vb` report against the cap of 9; read in two parts (§4), as the
   coordinator set it.
2. **The tap with variants:** `hold-tap.ts` names waves for one variant per process; its `wave` is wrong with more. The
   reader recomputes it (§2). The tap stops at tS 5.
3. **The bot probe** has no address extra and lacks `stanceFwd`, `carveRelease` and `exitEarly`, so C1 per arm and
   `&flowW=kinematic` need §5's changes 1–2; W1b's held-line rows carry no stick, so the full-lock share needs change 3.
4. **"Through the water"** is the water's sample at the board on the benches and the depth-mean flow in the bot probe.
5. **The report's Big group has no straight rides;** S2's straight rides come from the benches.
6. **C2's turn rules** leave the down turn's end and the release between an up and a down turn open; §5 fixes them [I].
   The work order's C2 from a real catch is not in the brief and is not run.
7. **3.8v's `bench.py` reads none, Compress and Crouch only;** Snap is added to its stances for this round.

## 11. Predictions (p = my probability, before any row)

| | prediction | p |
| --- | --- | --- |
| P1 | K0: W1b's `vb` `big_s1` equals the merged build's, row for row | 0.85 |
| P2 | A1 cuts the Compress board's turn-back time (rb1) by 0.1 s or more on the paired median | 0.5 |
| P3 | A2 meets G1 on b1 (Compress median ≥ 0) | 0.7; "faster" (≥ +3°): 0.35 |
| P4 | A1 meets S1 (a) on the report | 0.6 |
| P5 | X2 meets S2 against X0 | 0.3 |
| P6 | C1: A0's held ψ on `vb` stays below 45° (p50) at ψ 50 and 60 | 0.75 |
| P7 | C1 on `&flowW=kinematic`: fewer passes than on today's water | 0.7 |
| P8 | V1 (median ≥ 0 at tS 3–5) holds for A1 on rb1 | 0.5 |

## 12. Amendments before phase 2 (the coordinator's acceptance and rulings, about 02:20 UTC; written from 02:29 UTC, before any row)

- **C2** (§5): my reading stands. The down turn follows the up turn directly; it ends at ψ ≤ 50° or after 1.2 s; the rider is
  released until the next up turn. **The S-line from a real catch is not in this round** (listed under what remains).
- **S1 and rule 5:** the S4 filter applies to S1. A0's S1 on `vb` is given three ways (unfiltered, at ≥ 3.5 m/s, at ≥ 4.0 m/s),
  with whether A0 then meets part (b). From W1b's `vb` report, read now by `tools/report.py` [M]: **18 / 15 / 15** balance
  falls on 38 Compress turns, so part (b) is not met at any of the three; the three below 3.5 m/s are `big:s2:w16:compress:right`
  (2.58 m/s), `big:s2:w16:compress:left` (3.03) and `big:s1:w6:compress:right` (3.46). These stand as A0's once K0 finds W1b's
  `big_s1` equal to this build's. Part (b) is judged on the S4 count (≥ 3.5 m/s); the other two are reported.
- **S3 (ii)** stays the braced default build against `baseline-full.json` (braced, without the dry legs). **For an arm proposed
  for his ride**, its full report is also run with `&deckHollow=dry` added, after the braced one, time permitting, and compared
  with W1b's report-today (`ref/w1b-report-today/`, its rides matched as in §7) by `tools/report.py` (all groups).
- **The interim summary:** when the controls and parts A and B on seeds 1–3 are read, a summary goes to the coordinator (each
  arm's line verdicts with their numbers, and its log entry: what changed and its switch; the effect on speed, turn rate,
  turn-back time and falls; the address to ride); the gated parts go on without waiting. The brief's 6-hour limit counts from
  phase 2's start.
- **The job order** (`jobs.txt`): the controls (K0, K1, K3), then K2 alone; part A's b1, rb1, rb2; part B's e1; his way (hw,
  ehw); b2 and e2; the X1 gate; part C (A0 and its S-line control, then the gated arms); the held-out seeds; S3. b1, the
  reversal bench and e1 go first so that parts A and B's main lines are read early if time runs short.

### The tools, written before phase 2 (no game process; the readers run on the reference copies only)

| file | what |
| --- | --- |
| `turn-ride.ts` | the bench probe with the tap: `hold-tap.ts` then `exit-probe.ts`, both unchanged |
| `bot-probe.ts` | W1b's bot probe copied with §5's four changes (`--extra`, the three rider keys, `heldSteer`, the S-line with `--sline 0` to turn it off); W1b's file is unchanged |
| `jobs.txt` | the queue's jobs, with `<scratch>` and `<wt>` placeholders |
| `tools/queue.py` | 3.9e's queue: the scratch from `R39J`, the worktree from `WT`, the tap's `OUT` per job, `wait` lines, at most 4 of mine |
| `tools/build.sh` | the bundles (the tap wrapper, the probe alone, the base and merged entry probes, the bot probe, the report) |
| `tools/label.sh`, `tools/label_py.py`, `tools/ride.py` | the labels: the report's own rule (`--reuse`) for seeds 1–3; 3.8v's Python copy for seeds 4–5 |
| `tools/lines.py` | S1 (bench check), S2, S4, CLAUDE.md's rules, G1, G2, V1 and the peak yaw, on matched rides |
| `tools/turnback.py` | G3 on the reversal bench |
| `tools/tap.py` | the tap's rows mapped to variant and wave, checked, and the face per arm |
| `tools/report.py` | S1 three ways and S3 on report folders, matched by `id` and `standSea` |
| `tools/bots.py` | C1, C2, V2, and the S-line control (`--same`) |

The readers' checks before any row [M]:
- `label_py.py --check` on W1b's `vb` report: 171 of 171 rides labelled as the report.
- `report.py` on W1b's `vb` report against itself: 171 matched, no regression; on `vb` against today's report: **54 matched of
  162** shared ids, the orchestration session's count; S1 18 / 15 / 15 on `vb` and 8 / 7 / 7 on today's wave.
- `lines.py` on the same pair (no `o` rows in report files, so G1 reads nothing there): S1 counts equal `report.py`'s.
- `turnback.py` on a synthetic reversal (yaw turning back 0.32 s and 0.12 s after t_rev): 0.32 and 0.12 s, paired −0.20 s.
- `bots.py` on synthetic bot files: the tables, the full-lock share against the proxy, and `--same`.
- `tsc` on the two new TypeScript files with the project's options: clean except W1b's own unused `GRAVITY` import, which
  the copy keeps (`noUnusedLocals`; `tsc -b` does not include `docs/`).
- `tap.py` has no rows to read before phase 2; its own checks (the stand's sea time, the tap's speed against `vG`) stop it
  on any mismatch.

### The job order at phase 2's start (the coordinator's fourth message, about 02:33 UTC; written before any row)

- **Caps** `2 8` until W1b's pipeline is done (the coordinator owns `<scratch>/caps` and moves it to `4 8`). No stability
  report runs before then except K0.
- **Order** (`jobs.txt`): K1 (base, merged), K0, K3, with no wait; part A's b1, rb1, rb2; part B's e1, hw, ehw, b2, e2;
  the X1 gate; the held-out gates (moved before part C, so a part-C gate written later does not hold them); then
  `gate|<scratch>/gate-C-case` (the coordinator's, after W1b's vb bot line) before A0's bot runs and the S-line control,
  then the per-arm part-C gates; then `gate|<scratch>/gate-reports` (the coordinator's, when W1b's pipeline ends) before
  K2, A0's own Big report on vb (my gate `gate-A0-vb`, written only if K0 is not equal) and every S3 block.
- **K0 as run**: the report's own `big:s1` ride process, started with the env the report gives it (MODE organic, SWELL
  big, SEED 1, PERIODS 12, the full mode's Big scripts, HOLD 5, TURN_AT 1, TURN_FOR 1, the vb `--extra`). One game
  process, no report parent; its file is verified ride for ride against W1b's `big_s1.jsonl`.

## 13. C2b, the S-line from a held line, and two reads (the coordinator's follow-up, 07:57 UTC; written before any C2b row)

**Why** [M, §6 of the README]: the registered S-line, released at the placement, ended 44 of 44 lines within 1.33 s, so
V2 could not be read. The released start's rows and section stay as the record of that finding.

**The drive** (`bot-probe.ts --sstart held`; the default `released` is §5 unchanged):
- Placed as C1 and §5 (ψ 50°, Compress held, 5 m/s along the heading on the water's flow).
- From the first step until the first trigger, the stick is C1's controller: `clamp(gain × wrap(target − heading), −1,
  1)`, target the fall line's heading + ψ 50° toward the peel, gain 2.5, the same code as `stepBots`. The samples' `ph`
  is −1 meanwhile.
- The first trigger is §5's: the first step the share of the face is below 0.2 starts the up turn. From then on §5's
  drive applies unchanged (its triggers, turns and stick).
- Everything else as §5: to 8 s or a fall; V2 (ground speed at 5 and 8 s, paired by water, seed and crest; a fallen line
  counts 0, with the median over lines standing in both beside it; the time above 0.3 of the face; the median > 0
  passes); the turns' lengths, heading change toward the side and speed kept.

**The control**: until the first trigger (and while C1's bot stands, at most 3 s), the held start's samples equal the C1
ψ 50° Compress bot's on the same crest: ground, through, res, riding and the budget row on the same sample index; the
share and ψ on the next index (C1 records them before its step, the S-line after); and the stick sent (`st` against
C1's `heldSteer`). Any difference is reported with its first row.

**Runs**: A0 and A1 (BASE + `&reverseDip=sink-pace-compress`), today's water and `&flowW=kinematic`, Big `vb` seeds 1–3,
12 periods, gain 2.5: 12 processes, at most 4 at once. The probe re-runs the held-line bots too (they hold the control).

**Read a, the speed A1 loses** (rows already recorded: the tap's budget per 0.25 s bin, `hold-tap.ts` and `budget.ts`):
rb1's `compress:rev` and `compress:revR`, seeds 1–3, A0 against A1 on the same wave and script (the tap's ids mapped
as `tap.py`), rides standing in both through the bin. Per bin from tS 2.0 to 5.0: each term's sum (m/s), paired A1 − A0,
the median and the sum over rides; and cumulative from tS 2.0. The terms, as named: hull pressure (`Fp` + `Fb`),
friction (`Ffr`), fins (`Ffin`), the rails' lift (`Frl`), gravity along the line (`slope`), the legs' pump (`rel`, the
rider's motion on the board), and the rest (`Fam`, `Frad`, `Fbed`, `Ffro`, `Fsuc`, `Fr`, `wch`, `res`). The term that
carries the loss is the one whose cumulative paired median is the most negative and of the size of `du`'s.

**Read b, the anatomy of A1's lost rides**: rb1 `s3:w6:compress:revR`, hw `s3:w7:hisway:rev`, rb2 `s2:w5:compress:rev`,
hw `s4:w8:hisway:rev` (seeds 4–5), and the sooner fall rb1 `s4:w3:compress:revR` (3.57 → 2.77 s). For each, A0 and
A1 from t_rev to the fall, per 0.05 s: the lean asked (`o.ask`) and the body's bank (`o.bank`), the rail (`o.rail`),
the yaw rate (`f.yaw`), the legs' depth (`o.dep`, and A1's `o.rv`), the reserve (`f.res`), `f.vW`, and the share of the
face (the tap, every 0.25 s). **The first channel to diverge**: the first time after t_rev that a channel's A1 − A0
exceeds its threshold and stays over it for 0.1 s: 2° for ask, bank and rail; 5 deg/s for yaw; 1 cm for the depth; 0.05
for the reserve; 0.1 m/s for vW.

**Fix c**: V1 on rb2 at tS 5 rests on one ride per script (−0.22, −0.28), and at tS 4 A1 is +0.45 m/s faster (n 3 and
5); said beside the miss in the README.

— Claude (*builder, surfer track*), 2026-12-09
