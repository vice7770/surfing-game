# 3.6q: the board measured on the rail — readable nudges in the turn, a rail-fitted picture, checked on the models

*Surfer-track builder, Claude Opus 5.5, xhigh effort, 2026-11-28. Branch `claude/rail-picture`, from
`claude/measured-picture` `f9664840` with 3.6n's `physical-refit/` folder (`claude/physical-refit` `9cacc2df`) and the
brief (`d27d00e1`). The brief is `BRIEF.md` in this folder and is the authority for scope. Model-first: no game build, no
arm, no `src` change planned. His address throughout (the probe's):
`?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6`.*

## 0. Pre-registration, part 1: the probe, the runs and the pilot (committed before any pilot row is read)

**What I had read when writing this.** The brief; `CLAUDE.md`; 3.6m's README §0–§11 (all of it), its
`tools/nudges.ts` and `nudge-run.sh`; 3.6n's README §0–§10 with the coordinator's correction, its `refitLib.ts` (all of
it) and the structure of its frozen fits (`results/fit/fit-<stance>.json`: keys and R1's Compress bin-1 multipliers, as
its README prints them); 3.6d's README (all of it), `responseLib.ts` (`group`, the checks, `linearity`) and
`response-probe.ts` (the scripts, the twins, the kick, the clamp masks, `emitTwins`); 3.6e's `fitLib.ts` (`buildPlant`,
`loadRuns`, `fitSets`, `ltvResp`, `scalesOf`, the bins); 3.6j's `first-probe.ts` (its `long` script); in `src`,
`predictiveBalance.ts` (`plantAt`'s rail correction, `railCorrection`, `SCHEDULE_RAILS`, `blend`'s rail weights) and
`AttachedRider.ts` (the tick's rail argument: the lean asked through `railPull`, capped at `SCHEDULE_RAIL_CAP` 12°).

**What had been run.** The probe of §0.2 bundled (`36q/bin/rail-probe.mjs`, sha1 `e7e70af4…`); **the pilot runs launched
at 21:52:27–21:52:33 UTC** (Big seed 1, three processes) and **the seed-2 Compress run at 21:53:20** (§0.2), whose rows
nobody has opened; the pilot reader (`tools/pilot.ts`) tested for its code path on a copy of 3.6m's seed-1 Compress rows
(already read by 3.6m) with made-up per-frame masks (each frame given the 90-frame OR), whose numbers mean nothing and
are not reported. No fit, design or response of this round has been computed.

### 0.1 Frames, signs and times (3.6d's, 3.6m's)

- The model's signs and state order, x = [φ, φ̇, θ, θ̇, r, β, θ_t, ω_u, δ, τ_a]; a response is per unit model-sign
  command, m = 0 … W ticks (60 Hz) after the kick tick; the eight mechanical states are x's first eight.
- Times tS are s after the ride's first standing frame. The steer starts at tS 1.0.
- **The rail of a set** is the base's tick argument at the kick tick, `kbase.args.rail[ARGS_PRE]` (rad): the
  schedule's rail the balance is designed at, from the lean asked through `railPull`, capped at 12°. It is what
  `scheduledDesign` and every picture in this round are evaluated at. The board's own roll (φ = y0 − y5) is reported
  beside it, not used.
- **A rail set** has a rail at the kick tick ≥ 8° (0.1396 rad) and a kick-tick speed ≥ 4 m/s (3.6e's floor).

### 0.2 The probe and the runs

**The probe** (`rail-probe.ts`): 3.6d's `response-probe.ts` with these additions and nothing else changed:
1. **the held turn** `<stance>:long`: the steer +1 from TURN_AT (1.0 s) for 2 × TURN_FOR (2.0 s), as 3.6j's
   `first-probe.ts` codes it (read-only: the script sends the stick; nothing in the game is written);
2. **`DELTA_SCALES`** (default `1`): the kicked twins are built for every scale s listed, the kick δ × s
   (δ_a = 0.005 rad × s, δ_t = 1 N·m × s), each kick row carrying `scale` and its own `delta`;
3. **`MODES`** (default `open,closed`): which twin modes are built; this round builds open twins only (the open twins
   are the response; no closure is read);
4. **the clamp mask per frame**: each kick row carries `mAf` (the base's) and `mTf` (the twin's) over frames
   kf − 2 … kf + 90 (3.6d's 90-frame ORs `maskA`, `maskT` kept unchanged), so a mask can be read on a shorter window
   and the base's state at the kick frame can be seen.

With its defaults the probe's twins are 3.6d's. The kick and the replay stay the probe's own wrapper of
`PredictiveController.prototype.tick` (no `src` change).

**The runs** (`tools/run.sh`): Canyon Big, PERIODS 12, HOLD 5, TURN_AT 1, TURN_FOR 1, his address, knobs off; one process
per seed and stance (none, compress, crouch), `SCRIPTS` = `TWINS` = `<stance>:left,<stance>:right,<stance>:long`,
`MODES=open`, at most 4 of my processes at once, each started only while fewer than 8 game processes run machine-wide.
- **The pilot:** Big seed 1, `DELTA_SCALES=1,0.5,0.25`, into `scratchpad/36q/pilot/`.
- **The fitting runs:** Big seeds 1–3 at the pilot's chosen scale. Seed 1 is the pilot's own files (the chosen scale's
  twins); seeds 2–3 run after the pilot at the chosen scale only, except seed 2 Compress, started with the pilot at
  all three scales to use a free slot. Not one of their rows is opened before part 2 of this pre-registration is
  committed.
- **The held-out runs:** fresh Big seeds 8–9, the same scripts and the chosen scale, into `scratchpad/36q/heldout/`;
  watched only by the processes' exit and the files' sizes until the fits, σ and every reader are committed; then read
  once.
- The riders read the water and never push it, so a twin's rows do not depend on which other twins share its process.

**The identity control** (before any pilot count is used): on Big seed 1, the pilot's base rides for `<stance>:left`
and `<stance>:right` must give 3.6m's `f` rows (`36m/nudge/big_s1_<stance>.jsonl`) identically, line for line per
script, and every open kick row at scale 1 must equal 3.6m's of the same wave, script, channel, kick time and size in
every field 3.6m's rows carry (`delta` … `d`). 3.6m's bundle was built from this branch's `src` before 3.6m's unread
`DesignWeights.picture` was added; 3.6m's full report showed that addition changes no ride. If the control fails the
round stops and reports.

### 0.3 The pilot (Part 1): readable rail nudges

**The levers** (the brief's Q2), on Big seed 1's rail sets of all three stances and both turn scripts:
- **the kick size:** δ scale s ∈ {1, ½, ¼};
- **the read window:** W ∈ {60, 30, 20} ticks (the 2.5 Hz swing's period is 24), with the mask and the linearity read
  on that window only;
- **the held turn:** `long` beside `left|right`; reported apart; both scripts' sets count in the rule.

**A set** (3.6d's `group()`, unchanged, on the rows of one scale; zero twins excluded): a base ride, a channel and a
kick time with its three sizes (+1, −1, +2 × δ s). The sets counted are those whose base stood at the kick tick (a
`kbase` row) with a kick-tick speed ≥ 4 m/s. **It is readable at (s, W)** if, in this order:
1. it is complete (all three twins kicked, with their differences), passes 3.6d's `pre` (every twin equals the base bit
   for bit before the kick) and `held` (the held command differs by exactly δ s × size);
2. its window W_eff = min(W, the frames to the earliest fall of the base or a twin) is at least 15 ticks;
3. **no clamp bit is met** on any frame kf … kf + W_eff by the base or any of its three twins (`mAf`, `mTf`); a frame
   missing inside the window fails;
4. **3.6d's linearity** over m = 1 … W_eff on y0–y6 and Ω: e_sym ≤ 0.05 and e₂ ≤ 0.10.

**The readable fraction** of a setting: readable rail sets / rail sets, pooled over the three stances, both scripts
(the turn, `left|right`; the held turn, `long`) and the four kick times.

**The rule** (the brief's, with my order and the case it leaves open):
- **The order of cost**, cheapest first: (1, 60), (½, 60), (¼, 60), (1, 30), (½, 30), (¼, 30), (1, 20), (½, 20),
  (¼, 20). *Why smaller kicks before shorter windows:* a smaller kick costs the fit nothing if the board is linear
  (the response is per unit command; the rows keep ten significant digits of each difference), and the linearity lines
  guard the rest; a shorter window throws away the response's later ticks, and at W = 20 less than one period of the
  swing.
- **Take the first setting in that order whose readable fraction is ≥ 40 %.**
- **If none reaches 40 %** and the highest is ≥ 20 %, take the setting with the highest fraction (a tie to the cheaper),
  labelled as below the brief's 40 % line, and go on.
- **If no setting reaches 20 %, stop and report** (open twins cannot read the rail).

**Reported** per setting: the readable fraction pooled, per stance, per script and per stance × script × kick time; the
off-rail sets beside; per check, how many rail sets it stops; per clamp bit (1 the rest at the room, 2 past the hip's
share, 4 the rotor at its torque, 8 the rotor at its range, 16 the twist past its range, 32 the controller's clamp,
64 the kicked twist past the limit), over the rail sets that fail on the mask: the sets meeting it, those where the base
meets it in the window, those where **the base is at it on the kick frame** (the substeps of frame kf, the kick tick's
own), and those where only a twin meets it.

### 0.4 Part 2 (the fit, the control, the held-out reader, the bar, the amended gate)

Part 2 is pre-registered in a second commit **after the pilot's counts and before any row of the fitting runs is read
beyond those counts** (seed 1's response values included), as the brief orders. Nothing in part 2 may be chosen from
a response value.

### 0.5 My predictions for the pilot (made before any pilot row)

1. The identity control passes (bit for bit).
2. **The base is at its clamps in the turn:** of the rail sets that fail on the mask at (1, 60), most meet the ankle's
   rest at the room (bit 1) or the controller's clamp (bit 32) with the base at it on the kick frame, so a smaller kick
   gains little (≤ 5 points of readable fraction from s 1 to ¼).
3. A shorter window gains more than a smaller kick (the base leaves and meets its clamps through the swing): +5 to +15
   points from W 60 to 20.
4. The held turn's kicks at 1.5–2.5 s are read more often than the turn's at 1.5–2.0 (a steadier rail), but not twice
   as often.
5. **The rule:** no setting reaches 40 % (probability 0.3 that one does); the best lies at 20–35 % (W 20 or 30), so the
   round goes on below the line; probability 0.25 that none reaches 20 % and the round stops.

### 0.9 The order of the round (UTC, 2026-11-28)

| time | step | commit |
| --- | --- | --- |
| 21:46 | the brief and the reading (§0) | — |
| 21:52:27–21:52:33 | the probe bundled; **the pilot runs launched** (seed 1; 3 processes; 2 others running machine-wide) | — |
| 21:53:20 | the seed-2 Compress run launched (all three scales) | — |
| (this commit) | **part 1 of the pre-registration**, before any pilot row is read | |
