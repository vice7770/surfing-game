# The stability benchmark (3.6a part 1)

*Surfer-track builder, Claude Opus 5.5, high effort, 2026-11-25. Branch `claude/stability-report`, from
`claude/take-off-stall` `b66eb87c` (the ride build's `src`, `claude/plant-rows` `1be12ee7`). The spec is the consult-log
entry "The stability system, agreed with Vicente by grilling; 3.6a dispatched" (`claude/the-record`). This note was
written and committed before any baseline was computed. Its thresholds are fixed from here on.*

The benchmark reads the game's own `balanceReserve` (`src/physics/AttachedRider.ts`): the least of the capture point's
margin, the grip left and the knees left. Only the margin can end a ride. The HUD's red line is 0.3 (`LOW_BALANCE`,
`src/ui/RideHud.ts`). Nothing here feeds back into the physics: the runner only reads, and no file under `src/` other
than the new gain-lock test changes.

## 1. How to run it

    npm run report:stability                      # quick: the test wave only
    npm run report:stability -- --mode full       # quick plus the Canyon rides
    npm run report:stability -- --extra '&fastRail='        # the address with a switch changed, added or (an empty value) taken out
    npm run report:stability -- --address <file>            # another address (default docs/research/stability/address.txt)
    npm run report:stability -- --update-baseline # write this run as the baseline (only when asked)

Options: `--jobs <n>` (processes at once, default 4, at most 4), `--out <dir>` (where the per-ride files go, default
`dist/stability/<mode>-<time>`), `--baseline <file>` (default `docs/research/stability/baseline-<mode>.json`),
`--only <id prefix>` (a subset, never compared as a whole run; several of them may share one `--out`), `--reuse` (re-read
the ride files already in `--out` instead of running them).

**Exit code:** 0 when no regression; 1 on a regression (§5); 2 when a ride was refused (its printed build is not the
requested one) or a ride process failed.

## 2. The address and the build check

**Since 2026-12-15 (§13) the report rides Vicente's whole address of today,** one line in
[`address.txt`](address.txt). Both scripts read it through `scripts/stability-address.ts`. Before, the address was written in the
ride script and `--extra` held the ride build's switches; that address is kept in
[`address-2026-12-02.txt`](address-2026-12-02.txt).

- **`--extra` adds to the address.** A switch that is already there is replaced in place, because the game reads the first value
  only. An empty value (`&bothHeld=`) takes the switch out, for a branch that does not have it yet. Taking out a switch that is
  not there is an error.
- **The build check.** Every ride process parses the address through the game's own `surfZoneConfigFor` and prints back, from the
  config it built, every requested switch (`canyonWaves=true` as `canyonBed: 'b'`), and from the rider's predictor its
  `plantFloor`, `plantSpeed` and whole weights. **The report refuses a ride whose printed switches are not the requested ones**
  (exit 2), and one whose files rode another address (`--reuse`).
- **The exceptions** are the seven switches that only the page reads, in `PAGE_ONLY` with the file that reads each: `seaGuard`,
  `foamAlbedo`, `frameCap`, `beachWalk`, `walkGait`, `bodyMoves` and `waterMood`. Any other switch that is not built stops the
  report until somebody has looked at it.
- **On the straight map** (`canyonLine=reef`) the game takes five switches of the old map's sandbars out of the config itself:
  `canyonMiddle`, `barBreak`, `canyonHold`, `canyonHoldLimit` and `canyonPocket` (`canyonReefConfig`). There, and only there, the
  report expects them to be built as nothing (`OFF_ON_REEF`). `scripts/stability-address.test.ts` holds the list against the game.
- **The game's own address since 2 January 2027** (102 switches): [`address-2027-01-02.txt`](address-2027-01-02.txt). Two words more than the one before: `swellForm=whole` (the Canyon's waves of the sets, each whole; the report's own test wave is a regular train, which it does not touch) and `turnStretch=long` (the drawn body in the long turn back; the ride is the same number for number).
- **The game's own address of 1 January 2027** (100 switches): [`address-2027-01-01.txt`](address-2027-01-01.txt). It differs from the one before in one word, `snapLine=always` in place of `throw`: the Snap answers on a straight line at any speed and from any stance
  ([`top-turn/README.md`](top-turn/README.md)). The one before, of the evening of 31 December (100 switches), is [`address-2026-12-31-evening.txt`](address-2026-12-31-evening.txt). That one differs from the one before in one word, `seaSets=on`: the Canyon's waves come in sets
  ([`wave-sets-2026-12-31/README.md`](../wave-sets-2026-12-31/README.md)). The report's test wave is one regular train, so its rides stay the same; a ride on a random Canyon sea meets the same waves in another order. The one before, of the afternoon (99 switches), is
  [`address-2026-12-31-afternoon.txt`](address-2026-12-31-afternoon.txt). That one differs from the one before it in one word, `snapLine=throw`:
  the Snap answers from a straight line too ([`right-reading/README.md`](right-reading/README.md)). The one before, of midday, is [`address-2026-12-31-noon.txt`](address-2026-12-31-noon.txt). That one differs from the one before it in one
  word that changes rides, `deckRead=board`: the balance reads the deck's tilt on the board itself ([`right-reading/README.md`](right-reading/README.md)); `snapLine=off` only wrote out that the Snap from a straight line was a trial then. The one of that morning (97 switches), is
  [`address-2026-12-31.txt`](address-2026-12-31.txt). It differs from the one of 30 December, with the new
  turns, only in what the page draws (`pictureGuard=on` in, `instruments=line` out), so the two ride the same rides:
  [`address-2026-12-30-evening.txt`](address-2026-12-30-evening.txt); before that [`address-2026-12-30.txt`](address-2026-12-30.txt). `address.txt` stays the one the baseline of 15 December rode.
- **When Vicente's address changes,** change `address.txt`. The baseline keeps the address it rode, and the report prints how the
  run's address differs from it, switch by switch.

*Note, wave track round W1b (2026-12-09, branch `claude/wave-hold`):* the print-back reads every key of the address, not a
fixed list (`printedSwitches` in `scripts/stability-ride.ts`), so it already checks W1's water switch `barBreak`
(`SurfZoneConfig.barBreak`, set on the Canyon). Checked before the round's runs: with
`--extra '…&barBreak=kennedy'` an organic process and a test-wave process each printed `barBreak` asked `kennedy`, built
`kennedy`. So the round changed no line of the tool. `RIDER_KEYS` (the rider's options read from the config) is a
different list; `barBreak` is not a rider option and was not added to it.

## 3. The rides

**Times** are seconds after the ride's first `standing` frame (`tS`). Every ride runs until 5 s after that frame or
until he separates. **The step** is the game's fixed 1/60 s.

**Stances:** none; Crouch (`crouch` 1: 0.195 m down on today's address, Vicente's Crouch; before 2026-12-15 `deepen=on` made it
the 0.45 m tuck); Compress (`compress` 1); Snap (`snap` 1). Each is held from +0.2 s to the end.
**The steer:** the stick at full lock from +1.0 s for 1.0 s, then centred. **Left** is `steer` +1 and **right** is
`steer` −1, in the session's own sign (`RideInput.steer`: +1 the board's left, its +x rail). This is 3.5x's `L` and `R`.
In the game the arrow keys are mapped through the camera (`PhysicalMode.screenSteer`). On the test wave the
coordinator's "right" key (D) turned the board toward +x, so his right steer is this benchmark's **left**; §7 pairs them
by the course. **Left** (+x) is away from the white on the older maps and into it with `canyonLine=reef` (§14).

**His way** (his answers of 2026-11-25): Compress 1 from +0.2 s to the end; the trim at +1 from the first standing
frame, released (0, latched) from the step after the first standing frame whose speed through the water is
≥ 4.4 m/s; the stick centred. This is 3.5z's `cueCTv`, whose drive code is reused verbatim.

**Inputs** are sent as the probes send them: a stance, trim or steer field only when nonzero, so the base drives' input
objects are the probes' byte for byte.

| group | mode | sea | rides |
| --- | --- | --- | --- |
| `tw-catch` | quick | the test wave, `&testWave=catch`: lying down, paddling from the first step, popping on the cue's first frame | 4 stances × {straight, left, right}, plus his way (13), plus the prone twin |
| `tw-ride` | quick | the test wave, `&testWave=ride`: placed standing on the face at sea time 62.5 s (with `canyonLine=reef` another place and 59.5 s, §14) | the same 13 |
| `med` | full | Canyon B Medium (`physicalSettingsFor('canyon', { swell: 'medium' … })`), organic seeds 1–3, `PERIODS=12` | his way, steer left and steer right (no stance), plus the prone twin |
| `big` | full | Canyon at the Surf screen's Big (`swell: 'big'`: Hs 2.4 m, Tp 14 s, spread 0.2), organic seeds 1–3, `PERIODS=12` | his way, and every stance (none included) steering left and right (9), plus the prone twin |

**The drives.** The test wave runs on the game's own `SurfZoneRunner`, exactly as 3.5t–3.5z's catch mode drives it:
the recorded sea restored, the rider placed on the first step, the cue read from the runner's status. The Canyon rides
run 3.5o–3.5z's organic drive: the sea stepped once, a rider placed prone at the lineup for each wave the probe
detects, paddling, sprinting and popping on the player's cue (`playerCue`, with `cueLater`). Riders there read the water
and never push it.

**Processes.** One fresh process per ride on the test wave (3.5t's warning: in-process restarts carry state on this
line). On the Canyon, one process per sea and seed, carrying every script of that group (his way, the steer rides and
the twin) on every wave of that seed, as 3.5x and 3.5z ran them. At most 4 processes at once, from one queue. Each runs
with `node --max-old-space-size=3200`.

*Amended 2026-11-25, about 12:42 UTC, before any baseline:* the note first said one process per (sea, seed, script).
One such process, Canyon Medium seed 1 with one script, had stepped its sea for 6 min and stood once, so the full mode's
42 of them would take well over an hour with 4 at once. The Canyon riders read the water and never push it, and 3.5z
§2 reproduced every frame row of `cue` and `cueC` from processes with other script sets, so the rides do not depend on
which other scripts share the sea. §8's inertness control checks this again: a one-script process against the grouped
ones.

*Amended 2026-11-25, about 13:40 UTC, after the first full run and before the full baseline:* the probes' organic drive
drops a wave's whole trial 20 s (`TRIAL`) after placing its riders. On the first full run that cut 12 late stands
(Medium s3w5, Big s2w5) at about 1.2 s; 10 of them had not fallen, and the report would have counted those as lasting. The runner now drops
only the riders that have not stood at 20 s, exactly as before, and lets a rider that stood ride on to its hold or its
fall. No rider stands that did not stand in the probes, and nothing before 20 s changes. The report also marks any ride
that neither fell nor reached 5 s as **cut**, never as lasting.

**A ride** is one stand: on the test wave, one per process; on the Canyon, one per (sea, seed, wave, script). Its id is
`tw-catch:compress:left`, `med:s2:w6:hisway`, and so on.

## 4. What each ride records (`rides.jsonl`, one JSON line per ride)

- **stood**, the stand's time on the sea's clock and its speed through the water (vW, horizontal |v_board − flow|, m/s).
- **fell**, and **when** (`tS` of the first frame he is off the board: phase `fallen` on the test wave, not attached on
  the Canyon, as the probes read it). For take-offs (`tw-catch`, `med`, `big`) also **fell within 3 s**.
- **The lowest reserve**, over the standing frames from the stand to the fall or to +5 s.
- **The time in the red:** the standing time with the reserve below 0.3, s (frames × 1/60 s).
- **Recovery** (steer rides): from the release (+2.0 s), the time until the reserve is above 0.3 again. 0 if it is above
  0.3 on the release frame; `null` with `recoveryFell` if he falls first; censored at the end of the hold.
- **Turning** (steer rides), from the board's ground velocity (course = atan2(vx, vz), world, deg) and its yaw rate
  (`angularVelocity.y`, world, deg/s): the course change from the steer's start (+1.0 s) to +1.5 s and to +2.0 s, and the
  peak yaw rate in +1.0 to +3.0 s. Each is signed **toward the steer** (positive: the board turns the way the stick
  asks), with the raw world value beside it.
- **Warning** (every fall): how long the reserve had been continuously below 0.3 at the fall, s (the last run of red
  frames ending at the last standing frame; gaps ≤ 0.05 s bridged). 0 if the last standing frame was not red.
- **The cause** of a fall (§4.1).

### 4.1 The cause labels (fixed before the baseline)

In this order:

1. **wave** (take-offs only): the prone twin on the same wave is slower than **3.6 m/s through the water at +0.7 s after
   the stand's sea time** (3.5z §5.1's line). The twin is 3.5z's `never` on the Canyon (the same sea, the same lineup,
   placed with the same wave; never pops, keeps paddling and sprinting) and the test wave's `paddle` on the test wave
   (the same recorded sea; never pops). Its vW is read on its frame at the stand's sea time + 0.7 s (the nearest step). A
   twin with no frame there (its run has ended because the crest passed it) counts as below the line.
2. **whitewater**: the froth brake acts before the escape. On at least one standing frame with `tS` from 0 to the
   escape's onset, the froth force along the board's track through the water (`BoardBody.forces.froth` dotted with the
   horizontal unit of v_board − flow, 3.5z's `z35` budget) is **≤ −0.10 W**, where W = (board mass + rider mass) × g.
   - Why −0.10 W (3.5z §5.2): on the whitewater falls the term reached −0.16 to −0.25 W (N) and −0.15 to −0.46 W (L); on
     the one L fall with "no froth to speak of", s2w5, −0.04 to −0.09 W; on the stands that lasted, the least froth over
     0–1.5 s was a median 0.00 W, and 10 of 38 reached −0.05 W. −0.10 W lies between the two.
   - **The escape** is 3.5z's final escape (§0.4): the onset of the last run of margin loss that ends at the separation,
     gaps ≤ 0.05 s bridged. Margin loss on a frame is any of M1 (`headX ≤ 0`, the demanded pressure at the feet's edge
     across), M2 (a substep whose coupled contact was infeasible, `settleStanding` false), M3 (`beyond`, the capture point
     past the room's reach) and F (`pastZ > 0`, past the nose or the tail). With no margin loss, the escape is the fall.
3. **balance**: anything else.

Rides that start standing (`tw-ride`) have no twin: their falls are whitewater or balance. A take-off with no stand is
reported as **no stand**, not as a fall.

## 5. The regression rule

Against the committed baseline of the same mode (rides matched by id):

- **Fail** (exit 1) if a ride that lasted its hold (5 s) in the baseline now falls, or no longer stands.
- **Fail** if any ride's lowest reserve is lower than the baseline's by more than 0.10.
- **Report** every improvement (a baseline fall that now lasts or falls later, a lowest reserve higher by more than
  0.10), every changed cause, and every ride present in only one of the two. Nothing is written into the baseline
  unless `--update-baseline` is given.
- **Report** balance falls separately from wave and whitewater falls, per group, against the baseline's counts.

**Amended 2026-11-25 with Vicente's word, after the coordinator's review.** The text above stays as first written.
- **Fail** also if a baseline fall now falls 0.25 s or more sooner (`fellAt` lower by more than `LATER`) and the current
  fall's cause is `balance`. The line reads "falls sooner, +x s against +y s (balance)". Why: most falls already take the
  reserve to 0, so the 0.10 reserve test cannot catch a sooner fall. A sooner fall of another cause (wave, whitewater)
  stays under "Other changes".
- **Report**, under "Other changes", a baseline ride that stood and fell and now has no stand ("stood in the baseline,
  now no stand"). A baseline ride that lasted and now has no stand already fails.
- Nothing else changes: exit codes, improvements, tables, metrics and baselines.

**Amended 2026-12-30 (the coordinator's notes of 07:56 and 08:44 UTC, `docs/superpowers/handoffs/2026-12-26-two-computers.md` on `claude/ride-everything`).** "Lowest reserve" in the
two bullets above is read as the least of the balance's own parts. Without `turnForce=on` that is the same number, so nothing changes there; section 16 says why and how.

## 6. The file layout

| path | what |
| --- | --- |
| `scripts/stability-ride.ts` | one ride process: the drives, the build print-back, one row per frame from the stand, the summary |
| `scripts/stability-address.ts` | reads the address, puts `--extra` on it, holds the page-only list |
| `docs/research/stability/address.txt` | the address the report rides: Vicente's of today |
| `scripts/stability-report.ts` | the queue, the metrics, the labels, the tables, the comparison and the exit code |
| `scripts/stability-parts.ts`, `stability-parts-report.ts` | two runs side by side by the balance's own parts (section 16), `npm run report:parts` |
| `package.json` `report:stability` | bundles both into `dist/scripts/` and runs the report |
| `docs/research/stability/baseline-quick.json`, `baseline-full.json` | the committed baselines (one object per ride, with the run's address) |
| `docs/research/stability/baseline-quick.md`, `baseline-full.md` | their Markdown tables |
| `docs/research/stability/gains.md`, `gains.json` | the ride build's controller gains and the delay check's map (the gain lock's expected values) |
| `src/physics/stabilityGains.test.ts` | the gain lock (`npx vitest run src/physics/stabilityGains`) |
| `docs/research/stability/runs/*.tar.gz` | the raw runs behind the two baselines and the shipped-balance demonstration (1.8 MB) |
| `docs/research/stability/checks/*.py` | the control readers (determinism, inertness, summary) |
| `docs/research/stability/shipped-vs-ride-build.md` | the shipped balance's quick report against the ride build's baseline |
| `docs/research/stability/byte-check.txt` | the Canyon byte check |
| `dist/stability/…` | a run's raw files (not committed) |

## 7. Status (2026-11-25, about 14:30 UTC)

Done: the runner and the report, both modes; the controls below; the quick and full baselines of the ride build; the
gain lock. Everything in this section was measured on `claude/stability-report`, whose `src` is the ride build's
(`git diff b66eb87c -- src` shows only the new test).

### 7.1 Run times (this machine, on AC power, 4 processes at once)

| mode | processes | rides | wall time |
| --- | --- | --- | --- |
| quick | 27 (26 rides and the twin) | 26 | 10.2 min and 10.2 min (two runs) |
| full | 33 (the 27 and six Canyon processes) | 227 | 29.5 min (first run, before the §3 trial fix) and 29.3 min |

The quick mode is slower than the 5–8 min aimed at: each test-wave process spends about 62 s spinning the sea up before
its 5–10 s of riding (about 100 s a process with four running). A shared spin-up would need the recorded sea restored
in-process, which 3.5t warns carries state on this line, so I did not do it. A Canyon Big process takes 14–16 min and a
Medium one about 10 min.

### 8. Controls (all before the baselines were committed)

| control | result |
| --- | --- |
| Determinism: two quick runs (`q1`, `q2`) | 26 of 26 ride lines identical; 5 805 of 5 805 rows of the 27 ride files identical (the wall-clock fields `spinUp` and `seconds` left out). The full runs' test-wave part equals `q1` the same way. |
| Inertness, Canyon, the probes' drives: one grouped process per seed 1–3 with `TURN_AT` 0.3, `TURN_FOR` 0.9 (3.5x's turn), the old drive (trial cut at 20 s, as the probes) | `cue` (3.5z), `cueC` (3.5z), `cueL`, `cueR`, `cueCL`, `cueCR` (3.5x arm A): 35 of 35 riders each, 210 in all, with the same cue, pop, stand and fall time. Frame rows of `cue` and `cueC` against 3.5z's: 5 017 of 5 017 standing frames identical in vW, vG and phase. |
| Inertness, his way: the full runs' `hisway` against 3.5z's `cueCTv` (seeds 1–3) | 35 of 35 riders with the same cue, pop, stand and fall time, in both full runs. Two of them (Medium s1w6, s3w5) stood late and were cut by the 20 s trial in 3.5z and in the first full run; in the second they ride their 5 s and still last. |
| Inertness, one script per process: Medium seed 1, `compress:straight` alone, against 3.5z's `cueC` | 12 of 12 riders identical (the grouped processes do not change a rider). |
| Inertness, the test wave: `tw-catch` `none:straight` and `compress:straight` against 3.5x's catch runs (3.5v's probe, run 0, `cue` and `cueC`, held 3 s) | cue at 3.683 s and stand at 4.900 s on both; 182 of 182 standing frames (tS 0–3.02 s) identical in vW, vG and phase, each. |
| Every ride's printed build | every requested switch built as asked on all 120 processes of the four runs on the ride build (`q1`, `q2`, both full runs; the report refuses a ride otherwise, and all four exited 0); the predictor's `plantFloor` 6 and `plantSpeed` none on every stand. |
| The Canyon byte check (`byte-check.txt`) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: identical to the reference. |
| `npx tsc -b` | clean. The two scripts also typecheck on their own (`tsc --noEmit --strict`). |
| `npx vitest run src/physics/stabilityGains` | 5 of 5 pass in 0.9 s. |

The rule demonstrated is §8.3.

### 8.1 The test wave against the coordinator's browser rides

His runs were on the same build in the browser, lying down (catch), the keys sampled about once per frame at about
3 fps, the stance and steer keys ramped in by the game's `AxisRamp`. Mine are the bot's: the inputs at full value from
their first step. His "right" (D) turned the board toward +x, which is the session's steer +1, this benchmark's
**left** (`tw-catch:none:left`'s course goes +33.6° toward +x by +2.0 s).

| stance | straight: his / mine (s) | his right steer = my `left` (s) | his left steer = my `right` (s) |
| --- | --- | --- | --- |
| none | +4.82 / +4.80 | +3.75 / +3.50 | +3.42 / +3.78 |
| Crouch | +3.93 / +4.18 | +1.97 / +1.80 | — / +3.30 |
| Compress | +4.85 / lasts 5 s | +2.63 / +3.65 | — / +3.10 |
| Snap | +3.82 / +3.67 | +2.40 / +1.90 | — / +2.38 |

The straight rides agree within 0.25 s, Compress's apart (he fell at +4.85 s, the bot lasts the 5 s with the reserve
at 0.17 on its last frame). The steer rides differ by 0.17–1.02 s. Their inputs differ (a ramped key at 3 fps against a
full step input), so I read no more into it. In both, every steer throws him and Crouch falls inside the steer.

### 8.2 The baselines

**Since 2026-12-02 the baselines are the braced legs' (§12).** The table below is the first baseline's (2026-11-25, build
`&cueLater=on&plantFloor=6`, now `baseline-*-2026-11-25.json`); §12 has the braced one's.

`baseline-quick.md` and `baseline-full.md` list every ride. The summary below is recomputed from `baseline-full.json`
by `checks/summary.py`. Times are s after the stand; the reserve is `balanceReserve` (0–1); "toward" is signed toward
the steer; course is the ground track's (world, deg); yaw is the board's (world, deg/s). "Lowest reserve" is over the
lasting rides only; "recovery" counts the steer rides whose reserve came back above 0.3 after the release, fell first,
or were censored.

| group | drive | rides | lasted 5 s | cut | falls: balance / wave / whitewater | fell ≤ 3 s | lowest reserve, median (lasting rides) | red s, median | warning s, median (range) | recovery s, median (n back / fell first / censored) | course +0.5 / +1.0 deg toward, median | peak yaw deg/s toward, median |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-catch | none straight | 1 | 0 | 0 | 1 / 0 / 0 | 0 | — | 0.18 | 0.18 (0.18–0.18) |  |  |  |
| tw-catch | none steer | 2 | 0 | 0 | 2 / 0 / 0 | 0 | — | 0.57 | 0.31 (0.25–0.37) | 0.04 (2 / 0 / 0) | 0.19 / 33.22 | 129.62 |
| tw-catch | crouch straight | 1 | 0 | 0 | 1 / 0 / 0 | 0 | — | 0.32 | 0.00 (0.00–0.00) |  |  |  |
| tw-catch | crouch steer | 2 | 0 | 0 | 2 / 0 / 0 | 1 | — | 0.43 | 0.13 (0.10–0.17) | 0.00 (1 / 1 / 0) | -2.60 / 15.70 | 174.86 |
| tw-catch | compress straight | 1 | 1 | 0 | 0 / 0 / 0 | 0 | 0.00 | 0.48 | — (—) |  |  |  |
| tw-catch | compress steer | 2 | 0 | 0 | 2 / 0 / 0 | 0 | — | 0.62 | 0.23 (0.12–0.33) | 0.01 (2 / 0 / 0) | -1.82 / 4.15 | 167.78 |
| tw-catch | snap straight | 1 | 0 | 0 | 1 / 0 / 0 | 0 | — | 0.12 | 0.12 (0.12–0.12) |  |  |  |
| tw-catch | snap steer | 2 | 0 | 0 | 2 / 0 / 0 | 2 | — | 0.19 | 0.19 (0.12–0.27) | 0.00 (1 / 1 / 0) | 7.96 / 0.51 | 138.87 |
| tw-catch | his way | 1 | 1 | 0 | 0 / 0 / 0 | 0 | 0.00 | 0.48 | — (—) |  |  |  |
| tw-catch | all | 13 | 2 | 0 | 11 / 0 / 0 | 3 | 0.00 | 0.45 | 0.17 (0.00–0.37) | 0.01 (6 / 2 / 0) | 0.28 / 11.02 | 142.00 |
| tw-ride | none straight | 1 | 0 | 0 | 1 / 0 / 0 | — | — | 0.40 | 0.23 (0.23–0.23) |  |  |  |
| tw-ride | none steer | 2 | 0 | 0 | 2 / 0 / 0 | — | — | 0.97 | 0.35 (0.22–0.48) | 0.00 (2 / 0 / 0) | -2.09 / 5.95 | 111.79 |
| tw-ride | crouch straight | 1 | 0 | 0 | 1 / 0 / 0 | — | — | 0.38 | 0.15 (0.15–0.15) |  |  |  |
| tw-ride | crouch steer | 2 | 0 | 0 | 2 / 0 / 0 | — | — | 0.23 | 0.08 (0.08–0.08) | — (0 / 2 / 0) | -0.94 / — | 147.99 |
| tw-ride | compress straight | 1 | 0 | 0 | 1 / 0 / 0 | — | — | 0.62 | 0.00 (0.00–0.00) |  |  |  |
| tw-ride | compress steer | 2 | 0 | 0 | 2 / 0 / 0 | — | — | 0.26 | 0.11 (0.10–0.12) | — (0 / 2 / 0) | 0.55 / — | 73.19 |
| tw-ride | snap straight | 1 | 0 | 0 | 1 / 0 / 0 | — | — | 0.47 | 0.25 (0.25–0.25) |  |  |  |
| tw-ride | snap steer | 2 | 0 | 0 | 2 / 0 / 0 | — | — | 0.36 | 0.14 (0.08–0.20) | — (0 / 2 / 0) | — / — | 22.18 |
| tw-ride | his way | 1 | 0 | 0 | 1 / 0 / 0 | — | — | 0.62 | 0.00 (0.00–0.00) |  |  |  |
| tw-ride | all | 13 | 0 | 0 | 13 / 0 / 0 | — | — | 0.40 | 0.12 (0.00–0.48) | 0.00 (2 / 6 / 0) | 0.55 / 5.95 | 94.47 |
| med | his way | 13 | 8 | 0 | 0 / 4 / 1 | 4 | 0.07 | 0.15 | 0.15 (0.08–0.35) |  |  |  |
| med | none steer | 26 | 0 | 0 | 14 / 10 / 2 | 13 | — | 0.47 | 0.24 (0.07–0.52) | 0.15 (19 / 7 / 0) | 0.89 / 21.63 | 134.19 |
| med | all | 39 | 8 | 0 | 14 / 14 / 3 | 17 | 0.07 | 0.37 | 0.22 (0.07–0.52) | 0.15 (19 / 7 / 0) | 0.89 / 21.63 | 134.19 |
| big | his way | 18 | 11 | 0 | 1 / 6 / 0 | 5 | 0.33 | 0.02 | 0.23 (0.13–0.38) |  |  |  |
| big | none steer | 36 | 7 | 0 | 15 / 12 / 2 | 18 | 0.08 | 0.43 | 0.30 (0.02–0.50) | 0.00 (23 / 13 / 0) | 0.96 / 13.46 | 105.59 |
| big | crouch steer | 36 | 4 | 0 | 20 / 12 / 0 | 28 | 0.14 | 0.28 | 0.11 (0.00–0.50) | 0.00 (15 / 21 / 0) | -1.10 / 6.09 | 88.46 |
| big | compress steer | 36 | 5 | 0 | 19 / 12 / 0 | 24 | 0.26 | 0.25 | 0.15 (0.05–0.43) | 0.00 (16 / 20 / 0) | -0.29 / 9.84 | 91.29 |
| big | snap steer | 36 | 0 | 0 | 22 / 12 / 2 | 33 | — | 0.28 | 0.23 (0.00–0.57) | 0.00 (15 / 21 / 0) | 2.60 / 12.92 | 110.56 |
| big | all | 162 | 27 | 0 | 77 / 54 / 4 | 108 | 0.25 | 0.28 | 0.20 (0.00–0.57) | 0.00 (69 / 75 / 0) | 0.71 / 10.01 | 100.27 |

What the baseline shows (measured):
- **Most rides touch 0.** 149 of the 190 falls and 8 of the 37 lasting rides have a lowest reserve of 0; 14 of the 37
  lasting rides go below 0.10. On lasting rides the 0 is the grip term (`1 − frictionUsed`), late in the ride, as the
  board slows off the wave (`tw-catch:compress:straight` at +4.68 s). So the rule's "lowest reserve 0.10 lower" can
  only fire where the lowest is above 0.10 today: on 23 of the 37 lasting rides, and on few falls (149 of 190 reach
  0).
- **The warning is short.** Of the 190 falls, 54 had the reserve continuously red for 0.3 s or more at the fall.
- **The turn is slow to start.** Over the first 0.5 s of the full steer the ground course changes by a median 2.4° (all
  186 steer rides, absolute); most of the turn comes in the second half second, and 78 of the 186 fall before the
  release at +2.0 s.
- **On the Big swell the stances fall inside the steer.** With Crouch, Compress or Snap, 21, 20 and 21 of 36 rides fall
  before the reserve can recover after the release; with no stance 13 of 36. His way lasts 11 of 18.
- **The cause labels.** On the Canyon, 54 of 135 Big falls and 14 of 31 Medium falls are wave (the prone twin below
  3.6 m/s at +0.7 s), 4 and 3 whitewater; the rest balance. On the test wave every fall is balance: the twin is at
  6.06 m/s at +0.7 s and no froth reaches −0.10 W.

### 8.3 The rule demonstrated

- **An unchanged rerun passes:** `q2` against the quick baseline (`q1`): 0 regressions, 0 improvements, exit 0.
- **The shipped balance fails:** `--extra '&cueLater=on'` (no `plantFloor`), a fresh quick run (`s1`, 10.3 min), against
  the ride build's quick baseline: **exit 1, 2 regressions.** `tw-catch:compress:straight` and `tw-catch:hisway` lasted
  5 s on the ride build and fall at +4.90 s (balance) on the shipped balance. The report also lists 7 improvements, among
  them `tw-catch:none:straight`, which falls at +4.80 s on the ride build and lasts 5 s on the shipped balance, and four
  falls 0.27–0.35 s later. Every ride printed `cueLater` on and the predictor's `plantFloor` none, so none was refused.
  Its raw files are `runs/quick-shipped-s1.tar.gz`.

### 9. The gain lock

`gains.md` lists the ride build's gains (the ankle row K[0] and the twist row K[1], every state) at every schedule knot,
17 speeds (4–12 m/s) × 4 depths (0, 0.195, 0.30, 0.45 m), rail 0, through `scheduledDesign`, and checks that the
runtime's `PredictiveController.blend` reads the same values at the knots. The weights come from a `RideSession` built
with the ride build's rider options and equal what every ride printed. `gains.json` is the fixture.

`src/physics/stabilityGains.test.ts` fails if any gain moves by more than 1e-7 (relative, absolute below 1), if the delay
changes, or if a cell of the map below that is stable today becomes unstable. Checked by editing the fixture: one gain
moved by 2 × 10⁻⁷ (relative) failed the knot and blend tests, and a cell marked stable that is unstable today failed
the map test; the fixture restored, all 5 pass.

The delay check (3.5x §8, table truth, rail 0), least damping at 5 / 6 / 7 ticks of delay; −1.00 marks a real root
outside the unit circle:

Positive is a decaying loop; −1 marks a real root outside the unit circle (3.5x's "div"). The test asserts that every
cell positive here stays positive.

| stance (depth, m) | 5 m/s | 5.25 m/s | 5.5 m/s | 5.75 m/s | 6 m/s | 6.5 m/s | 7 m/s | 7.5 m/s | 8 m/s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tall (0) | -1.00 / -1.00 / -1.00 | 0.18 / 0.20 / 0.16 | 0.18 / 0.39 / 0.16 | 0.17 / 0.41 / 0.16 | 0.16 / 0.67 / 0.16 | 0.19 / 0.65 / 0.17 | 0.20 / 0.69 / 0.18 | 0.20 / 0.69 / 0.18 | 0.21 / 0.66 / 0.19 |
| crouch (0.195) | -1.00 / -1.00 / -1.00 | 0.17 / 0.20 / 0.16 | 0.16 / 0.40 / 0.16 | 0.16 / 0.42 / 0.16 | 0.15 / 0.64 / 0.16 | 0.20 / 0.65 / 0.17 | 0.20 / 0.66 / 0.18 | 0.21 / 0.66 / 0.18 | 0.22 / 0.70 / 0.19 |
| compress (0.3) | -1.00 / -1.00 / -1.00 | -1.00 / -1.00 / -1.00 | 0.16 / 0.41 / 0.16 | 0.16 / 0.43 / 0.16 | 0.15 / 0.68 / 0.16 | 0.20 / 0.66 / 0.18 | 0.21 / 0.68 / 0.18 | 0.21 / 0.68 / 0.19 | 0.22 / 0.69 / 0.20 |
| tuck (0.45) | -1.00 / -1.00 / -1.00 | -1.00 / -1.00 / -1.00 | 0.19 / 0.43 / 0.17 | 0.19 / 0.46 / 0.17 | 0.19 / 0.67 / 0.17 | 0.21 / 0.67 / 0.18 | 0.22 / 0.67 / 0.19 | 0.23 / 0.68 / 0.20 | 0.24 / 0.68 / 0.21 |

Each cell: 5 / 6 / 7 ticks.

All 108 cells agree with 3.5x's `model-table.jsonl` (arm A) to within 0.0005, its rounding. Below 5 m/s nothing is
asserted (3.5x §8: the linear model does not describe the game there); part 2 identifies the slow board from the
game's own ticks.

### 10. Recompute

- The baselines from the raw runs: `tar xzf runs/full-f2.tar.gz` (or `quick-q1.tar.gz`), then
  `node dist/scripts/stability-report.mjs --mode full --out f2 --reuse` (after `npm run report:stability` has bundled it,
  or bundle with the two rolldown lines of `package.json`).
- The summary: `python3 checks/summary.py baseline-full.json`. Determinism: `python3 checks/determinism.py <run A> <run B>`.
- Inertness: `checks/inert.py <run dir>` and `checks/inert_catch.py <run dir>` read 3.5z's and 3.5x's saved runs from the
  session scratchpad (`35z/runs/`, `35x/catch/`) and 3.5x's committed `run-summaries.jsonl.gz`.
- The gain table: `STABILITY_GAINS_WRITE=1 npx vitest run src/physics/stabilityGains`.

### 11. Not done

- The bar's UI (a later piece), part 2 of the gains (below 5 m/s), and skills in the benchmark.
- The quick mode's 5–8 min: it takes 10.2 min (§7.1).
- A fall's axis or limit name is in the frame rows (`lim`) but not in the tables.

## 12. The baseline moves to the braced legs (2026-12-02)

*The Claude coordinator (Opus 5.5), surfer track, 2026-12-02, about 11:20 UTC. Branch `claude/braced-baseline`.*

- **His ruling** (about 09:35 UTC; rule 9 in the handoff on `claude/ride-everything`, `3d8216a2`): asked whether the braced
  legs should become the new normal that new designs are tested against, he chose **"Yes, braced is normal"**. `CLAUDE.md`
  moves the baseline when he accepts.
- **The tool:** `--extra` now defaults to `&cueLater=on&plantFloor=6&legTwist=braced` (`scripts/stability-report.ts`,
  `638ff522`). The game's code default is unchanged: his address carries the switch.
- **The run:** `npm run report:stability -- --mode full --jobs 2 --update-baseline`, then `--mode quick`, from `638ff522`
  (the src of `claude/after-turn` `fa4e516e` with the tool's new default), 09:36–11:18 UTC (73.8 and 27.6 min). Both
  exited 0.
- **Controls** (`braced/check.out`):
  - the new `baseline-full.json`: 227 of 227 rides identical on every field to 3.8a's braced full report
    (`<old scratch>/38a/full-on/`), against which every braced reading since 3.8a was made;
  - the new `baseline-quick.json`: 26 of 26 identical to the full run's test-wave rides.
- **What moved**, balance falls by group:

  | group | the old normal (2026-11-25) | braced (now) |
  | --- | --- | --- |
  | tw-catch | 11 | 11 |
  | tw-ride | 13 | 13 |
  | med | 14 | 16 (his way 2) |
  | big | 77 | 52 |
  | rides that last 5 s | 37 | 61 |

- **The old baseline is kept** as `baseline-full-2026-11-25.json` and `baseline-quick-2026-11-25.json` (and their `.md`).
  To read a run against the old normal: `--baseline docs/research/stability/baseline-full-2026-11-25.json --extra
  '&cueLater=on&plantFloor=6'`.
- **Rule 9 re-read against braced** (`braced/rule9_braced.py`, `.out`): 3.8d's M, 3.8e's E-M and 3.8g's A-H all miss lines 3
  and 4 against braced (A-H: Big 53 against 52, and 6 of braced's 61 lasting rides lost). Nothing that failed passes now.
- **The braced baseline's summary** (`checks/summary.py` on the new `baseline-full.json`; `braced/summary.md`):

| group | drive | rides | lasted 5 s | cut | falls: balance / wave / whitewater | fell ≤ 3 s | lowest reserve, median (lasting rides) | red s, median | warning s, median (range) | recovery s, median (n back / fell first / censored) | course +0.5 / +1.0 deg toward, median | peak yaw deg/s toward, median |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-catch | none straight | 1 | 0 | 0 | 1 / 0 / 0 | 0 | — | 0.10 | 0.10 (0.10–0.10) |  |  |  |
| tw-catch | none steer | 2 | 0 | 0 | 2 / 0 / 0 | 0 | — | 0.50 | 0.27 (0.22–0.32) | 0.07 (2 / 0 / 0) | -1.09 / 31.67 | 127.00 |
| tw-catch | crouch straight | 1 | 0 | 0 | 1 / 0 / 0 | 0 | — | 0.37 | 0.00 (0.00–0.00) |  |  |  |
| tw-catch | crouch steer | 2 | 0 | 0 | 2 / 0 / 0 | 0 | — | 0.39 | 0.12 (0.10–0.15) | 0.00 (2 / 0 / 0) | 0.15 / 9.84 | 63.99 |
| tw-catch | compress straight | 1 | 1 | 0 | 0 / 0 / 0 | 0 | 0.00 | 0.47 | — (—) |  |  |  |
| tw-catch | compress steer | 2 | 0 | 0 | 2 / 0 / 0 | 0 | — | 0.12 | 0.12 (0.12–0.12) | 0.00 (2 / 0 / 0) | -1.30 / 8.24 | 58.07 |
| tw-catch | snap straight | 1 | 0 | 0 | 1 / 0 / 0 | 0 | — | 0.10 | 0.10 (0.10–0.10) |  |  |  |
| tw-catch | snap steer | 2 | 0 | 0 | 2 / 0 / 0 | 1 | — | 0.30 | 0.30 (0.23–0.37) | 0.00 (2 / 0 / 0) | 1.62 / 13.79 | 86.53 |
| tw-catch | his way | 1 | 1 | 0 | 0 / 0 / 0 | 0 | 0.00 | 0.47 | — (—) |  |  |  |
| tw-catch | all | 13 | 2 | 0 | 11 / 0 / 0 | 1 | 0.00 | 0.37 | 0.12 (0.00–0.37) | 0.00 (8 / 0 / 0) | -1.14 / 11.79 | 68.60 |
| tw-ride | none straight | 1 | 0 | 0 | 1 / 0 / 0 | — | — | 0.32 | 0.27 (0.27–0.27) |  |  |  |
| tw-ride | none steer | 2 | 0 | 0 | 2 / 0 / 0 | — | — | 0.57 | 0.16 (0.02–0.30) | 0.03 (2 / 0 / 0) | -2.02 / 13.96 | 124.39 |
| tw-ride | crouch straight | 1 | 0 | 0 | 1 / 0 / 0 | — | — | 0.13 | 0.03 (0.03–0.03) |  |  |  |
| tw-ride | crouch steer | 2 | 0 | 0 | 2 / 0 / 0 | — | — | 0.38 | 0.15 (0.02–0.28) | 0.00 (2 / 0 / 0) | 1.92 / 14.39 | 120.34 |
| tw-ride | compress straight | 1 | 0 | 0 | 1 / 0 / 0 | — | — | 0.25 | 0.05 (0.05–0.05) |  |  |  |
| tw-ride | compress steer | 2 | 0 | 0 | 2 / 0 / 0 | — | — | 0.22 | 0.12 (0.12–0.12) | 0.00 (1 / 1 / 0) | -4.65 / 30.32 | 83.81 |
| tw-ride | snap straight | 1 | 0 | 0 | 1 / 0 / 0 | — | — | 0.18 | 0.07 (0.07–0.07) |  |  |  |
| tw-ride | snap steer | 2 | 0 | 0 | 2 / 0 / 0 | — | — | 0.25 | 0.13 (0.12–0.15) | — (0 / 2 / 0) | — / — | 157.56 |
| tw-ride | his way | 1 | 0 | 0 | 1 / 0 / 0 | — | — | 0.25 | 0.05 (0.05–0.05) |  |  |  |
| tw-ride | all | 13 | 0 | 0 | 13 / 0 / 0 | — | — | 0.25 | 0.12 (0.02–0.30) | 0.00 (5 / 3 / 0) | -2.02 / 28.25 | 83.81 |
| med | his way | 13 | 6 | 0 | 2 / 4 / 1 | 4 | 0.08 | 0.15 | 0.15 (0.08–0.43) |  |  |  |
| med | none steer | 26 | 0 | 0 | 14 / 10 / 2 | 13 | — | 0.33 | 0.23 (0.05–0.47) | 0.03 (18 / 8 / 0) | -0.59 / 16.42 | 100.78 |
| med | all | 39 | 6 | 0 | 16 / 14 / 3 | 17 | 0.08 | 0.25 | 0.22 (0.05–0.47) | 0.03 (18 / 8 / 0) | -0.59 / 16.42 | 100.78 |
| big | his way | 18 | 11 | 0 | 1 / 6 / 0 | 5 | 0.34 | 0.03 | 0.13 (0.10–0.32) |  |  |  |
| big | none steer | 36 | 9 | 0 | 13 / 12 / 2 | 20 | 0.16 | 0.37 | 0.28 (0.03–0.58) | 0.00 (26 / 10 / 0) | -0.17 / 9.16 | 75.23 |
| big | crouch steer | 36 | 18 | 0 | 6 / 12 / 0 | 13 | 0.05 | 0.23 | 0.12 (0.00–0.30) | 0.00 (28 / 8 / 0) | -0.32 / 4.37 | 40.75 |
| big | compress steer | 36 | 15 | 0 | 9 / 12 / 0 | 15 | 0.34 | 0.10 | 0.13 (0.03–0.55) | 0.00 (28 / 8 / 0) | -1.10 / 4.85 | 46.06 |
| big | snap steer | 36 | 0 | 0 | 23 / 12 / 1 | 20 | — | 0.36 | 0.18 (0.02–0.68) | 0.00 (26 / 10 / 0) | -0.32 / 9.45 | 95.78 |
| big | all | 162 | 53 | 0 | 52 / 54 / 3 | 73 | 0.24 | 0.23 | 0.17 (0.00–0.68) | 0.00 (108 / 36 / 0) | -0.43 / 7.64 | 59.22 |

## 13. The baseline moves to Vicente's game of 2026-12-15

*Surfer-track builder, Claude Opus 5.5, medium effort, 2026-12-15, about 23:15 UTC. Branch `claude/stability-today`, from
Vicente's build b4a0dd21. The work order is [`today-2026-12-15/BRIEF.md`](today-2026-12-15/BRIEF.md).*

- **Vicente's words** (2026-12-15, about 19:15 UTC). Asked "Should the stability report ride your game as it is today, with a
  new baseline?", the answer was **"Yes, move it"**.
- **Why:** the report still rode the game of 2 December. It lacked the new wave (`barBreak=vb`, `canyonMiddle=shifted`), the dry
  legs, the quicker turn back, `flows`, `climbUnder`, `fastRail` and `bothHeld`, and its `crouch` rides were the tuck.
- **The tool** (§2): the whole address in `address.txt`, `--address`, an `--extra` that adds to it, the page-only list, and
  `frontPump` among the rider's options (the Canyon rides did not pass it). The baseline stores its address. No file in `src`
  changed. The rides, the thresholds and the regression rule are the same.

### 13.1 The two baselines can't be compared ride by ride

**The wave is another one,** so `big:s1:w5` no longer names the same wave. The counts below show what Vicente rides now. They do
not show that the rider got better or worse. The `crouch` rows also changed meaning: they are Vicente's Crouch (0.195 m) from now
on, and were the tuck (0.45 m) before.

| group | rides, old → new | lasted 5 s | balance falls | wave falls | whitewater falls |
| --- | --- | --- | --- | --- | --- |
| tw-catch | 13 → 13 | 2 → 2 | 11 → 11 | 0 → 0 | 0 → 0 |
| tw-ride | 13 → 13 | 0 → 1 | 13 → 12 | 0 → 0 | 0 → 0 |
| med | 39 → 48 | 6 → 14 | 16 → 29 | 14 → 5 | 3 → 0 |
| big | 162 → 180 | 53 → 95 | 52 → 43 | 54 → 33 | 3 → 9 |
| all | 227 → 254 | 61 → 112 | 92 → 95 | 68 → 38 | 6 → 9 |

Old is 2026-12-02, new is 2026-12-15. No ride was cut short in either. The new baseline by drive is in
[`today-2026-12-15/summary.md`](today-2026-12-15/summary.md).

### 13.2 The checks (`today-2026-12-15/checks/`)

| | result |
| --- | --- |
| R0, the new tool on the old address | 58 of 58 rides the same as the old baseline on every field: Big seed 1 (54) and the four test-wave rides (`r0.out`). |
| R1, the address as built | 31 of the 36 switches are built as asked; the other five are the page-only ones. An unknown switch (`&newThing=on`) was refused, exit 2. The rider options a Canyon ride printed are the game's own on all 13 keys that carry a switch. The game also passes `washOff: false`, which the ride leaves out, and `RideSession` reads the two alike (`r1.out`). |
| R2, the test wave's starts | Both still fit by the work order's rule (the table below, `r2.out`). **But the test wave now hardly breaks** (§13.3). |
| R3, quick against full | 26 of 26 rides the same on every field, and 5 777 of 5 777 rows. The quick run was one whole run and the full run was ridden group by group, so this also shows that the groups read the same as a whole run. |

| | face under the board at the placement | nearest breaking water at the placement | afterwards |
| --- | --- | --- | --- |
| `ride`, old address | 14.5 deg | 52.2 m (the wave before) | this wave's white 13.8 m behind at +1.0 s |
| `ride`, today | 14.2 deg | 53.2 m (the wave before) | none of this wave within 50 m up to +1.5 s; no froth force on the board |
| `catch`, old address | 0.3 deg | 46.3 m (the wave before) | stands at 4.90 s, in breaking water (0.70), face 16.1 deg |
| `catch`, today | 0.3 deg | 46.5 m (the wave before) | stands at 4.83 s in unbroken water, face 19.2 deg; `tw-catch:hisway` lasts its 5 s |

### 13.3 What the test wave no longer shows

With `barBreak=vb` this small wave barely breaks on the arm. At 5 s after the `ride` start, 25 cells of the arm break, against 219
on the old address, and no foam plume is drawn there, against 273 cells (`r2.out`, `sea-old` and `sea-today`). So the quick run
now measures balance on an almost unbroken face. It can't show a whitewater fault. The full run's Big rides can.

### 13.4 The runs, and how to ride against the old baseline

- **The runs:** one process at a time on a machine shared with other rounds, 20:06–23:11 UTC. Full: 33 processes, 133.7 min of
  riding. Quick: 27 processes, 49.9 min. Every one exited 0.
- **The old baseline is kept** as `baseline-full-2026-12-02.json` and `baseline-quick-2026-12-02.json` (and their `.md`). To ride
  against it: `--address docs/research/stability/address-2026-12-02.txt --baseline
  docs/research/stability/baseline-full-2026-12-02.json`. For the baseline of 2026-11-25, use the same address with
  `--extra '&legTwist='`; the commands in §12 are from before the address file.
- **The gain lock did not move.** `stabilityGains.test.ts` still locks the balance of the old ride build, **without `fastRail`**.
  The rides now run with the `fastRail` rows (`railRows` G12b in the baseline's weights), which the lock does not cover. It
  passes, 5 of 5.

## 14. The test wave starts where the map's wave breaks (2026-12-24)

Since 2026-12-23, 23:57 UTC, the owner's game has the straight map with the slanted reef (`?canyonLine=reef`). There the same
small train breaks farther out, at the reef, and its white runs the other way, toward −x. The two starts of 2026-11-20 are places on the
arm of the older maps, so with that address the surfer stood on flat water and fell after 2.3 s. **Every `tw` row ridden
with `canyonLine=reef` before this section says nothing.** (The Canyon rides take the map's own start and were right.)

- **The starts go by the map now** (`testWaveStart(mode, line)` in `src/game/testWave.ts`): with `canyonLine=reef` they are
  `TEST_WAVE_REEF_STARTS`, with every other address `TEST_WAVE_STARTS` as before. The game, the report and the probe all
  read the same function.
- **Nothing else changed:** the config and the placement of 24 of 24 addresses without `canyonLine=reef` (both modes; the
  report's own address, the owner's old one, main's, none) are the same key by key as in the build before (447e33803).
- **`left` and `right` swap their meaning.** `left` is the stick toward +x. On the older maps that is away from the white, on
  this one it is into it. The names stay, because they name the key, not the wave.
- **Never compare a `tw` row of one map with a `tw` row of the other.** The start is the same place on the wave, but the
  wave isn't the same: the face is lower (1.2 m against 1.3 to 1.4), the bottom is shallower, and the white runs on for 119 m, not 52.
- **The baseline has not moved.** It is ridden with the address of 2026-12-15, which has the older map. It moves only when
  the owner says so.

| | older maps (2026-11-20) | `canyonLine=reef` (2026-12-24) |
| --- | --- | --- |
| `ride`: standing on the open face | x −93.5, 94.65 m out, at 62.5 s | x 35.5, 134.35 m out, at 59.5 s |
| the white has run | 10.5 m along its arm | 9.5 m along the reef |
| the white one second later | 7.8 m behind the surfer | 10.6 m behind |
| the face there | 1.27 m, 15° | 1.17 m, 16° |
| with no input the surfer falls after | 2.5 s | 2.8 s |
| 27 surfers put in around it (1 m, 5°, 0.5 m/s): down within the first second | none | none |
| the same 27 fall after | 1.5 to 3.5 s | 1.9 to 5.0 s, two never in 5 s |
| `catch`: lying, paddling in | x −108, 109 m out, at 58 s | x 60, 155 m out, at 64.5 s |
| the crest then | 13.6 m seaward | 14.2 m seaward |
| the wave breaks first | 7.5 m nearer to the beach | 4.5 m nearer |
| ten paddle delays, 0 to 0.9 s | nine stand, after 4.75 to 6.70 s; one falls in the pop-up | all ten stand, after 4.80 to 4.90 s |
| where on the face they stand up | 0.57 to 0.74 of the way up 1.37 m | 0.12 to 0.23 of the way up 1.17 m |
| their speed through the water then | 4.0 to 5.3 m/s | 7.0 to 7.8 m/s |
| riding on with no input | all nine up for 3 s or more | all ten fall, after 2.4 to 2.9 s |
| how long the wave lasts (`life`) | 8 s and 12.5 s | 19 s and 25 s |

**How they were chosen.** The rule was written down before anything was measured. The older map is the ruler: how far the
white has run when `ride` starts, and how far off the crest is when `catch` starts. On the new map the surfer is put at the
same place on the wave. It is not the start from which the surfer lasts longest.

**The lying start is the second place tried.** From 160 m out all ten delays stand as long as the surfer only reads the water. In
the game's own loop the surfer pushes the water too, and there two of the ten fall in the pop-up. So the ten delays are
always ridden in the game's own loop (`runs`), on both maps. The nearest place from which at least nine stand is 155 m out.

**Why the reef and not the start patch.** The bigger waves of this map start in a patch at x 135. I looked there first, and it
doesn't work for this wave. Its white runs on for 25 m only, and a second after the start another part of the same wave is
white 24 m ahead of the surfer. Of 72 surfers lying at 18 places there none was caught. The map lets waves of about a metre and
more start in the patch; a smaller one gets steep first at the reef's corner, which is why the game's own Small day starts there
too. At the reef the train is as regular as a clock: every wave breaks first at x 59.5, 150.5 m out, 11.02 s after the one
before, and its white runs along the reef at 5.5 m/s.

**Two things to know when you read a row of this map.** The surfers stand up faster and lower on the face than on the older maps,
and one who then does nothing falls after about two and a half seconds. So a straight ride of `catch` that falls there isn't a
fault by itself.

`scripts/test-wave-probe.ts find` measures them (`--address <file>`), and `src/wave/testWave.test.ts` holds the `ride` start
to it: part way up the open face, ahead of the crest, and the white about 10 m behind a second later.

## 15. Comparing old with new outside this report (24 December 2026)

This report gives every surfer a session of its own, so none of the following touches it. It matters for any tool that lets one
surfer ride again and again.

**Rides one after another in the same session are not independent.** The game's runner keeps one session and only resets it
(`src/wave/SurfZoneRunner.ts`, `this.session?.reset`). The paddling clock (`strokePhase` in `src/physics/AttachedRider.ts`) then
runs on from ride to ride: `mount()` doesn't set it back. It changes when a paddled surfer stands and falls. In the direct test,
rides that start standing were not visibly changed by it. The builder of the board's groove measured it:

| Ride | Clock at the start | Stood | End | Steps |
| --- | --: | --: | --- | --: |
| paddled, as today, 1 | 0 | 5.13 s | fell after 1.43 s | 394 |
| paddled, as today, 2 | 0.6567 | 5.43 s | fell after 1.30 s | 404 |
| paddled, as today, 3 | 0.616 | 5.02 s | fell after 1.53 s | 393 |
| paddled, clock set back, 4 | 0 | 5.13 s | fell after 1.43 s | 394 |
| paddled, clock set back, 5 | 0 | 5.13 s | fell after 1.43 s | 394 |

- **Compare old with new only as whole lists of the same rides in the same order,** each side in one fresh process. That is the
  same to the bit (60 of 60 pairs). A list that was interrupted starts again from its first ride.
- **A tool that needs single rides** gives each surfer a new session, or sets the clock back before each ride:
  `(runner.session!.rider as any).strokePhase = 0;`. With the clock set back, standing up, falling and the second of the fall
  can be compared, but not the bits: a smaller remainder still carries over through the surfer's own object, up to 0.0008 of
  balance reserve and 4.2 mm in the test. Its source was not found.
- **Best of all, copy the surfer.** `docs/research/stability/first-turn-new-waves/turn.ts` (on `claude/stand-depth`) lets one
  surfer of today paddle in and copies them, session and all, on the step on which the pop-up is asked. All rows of a wave then
  have the same past.

**Both sides have to be ridden equally long.** On 24 December a regression had to be taken back: some old rides were ridden for
3 s and the new ones for 5 s, so a surfer still up at the end of a short ride counted as having lasted. Check it in the rows, not
only in the settings: for each pair in which both surfers stay up, the last row has to carry the same time.

## 16. Two runs side by side by the balance's own parts (30 December 2026)

`npm run report:parts -- <old run's folder> <new run's folder> [--every]`

**Why.** With `turnForce=on` the number this report calls "lowest reserve" is the turn's own bar (`bar` in `src/physics/turnForce.ts`). It shows how near the lean is to the deepest one a
board of that speed brings up again, and it reads 0.16 at full stick by design. Laid beside a run without the switch it makes a fault of every full turn: on 30 December 15 of the first 63
rides on the reef's Big waves were called worse for it, and not one was. The least of the feet's margin, the grip, the knee, the posture and the flight means the same on both sides. Without the switch
the bar is that least part: at most 0.0001 apart in 32,152 rows of today's game.

**What counts.** Worse: lasted 5 s and falls now; falls 0.25 s or more sooner; or stays up about as long and has its least part more than 0.10 lower. Better: the same the other way.

**Where it differs from section 5.**
- Every sooner fall counts, whatever its cause. The report takes only those of the balance.
- A ride that stays up 0.25 s or more longer is never worse for a lower part: it had more time to get there.
- A ride is followed for 5.000 s on both sides. The report also reads the one row, a sixtieth of a second later, that some rides have.

**What it says beside that.** The switches in which the two runs differ; how far the bar lies from the least part on each side; a table by size and sea and one by the hands; the rides that stood on one side only
and those cut short. It reads a run that isn't over: rides that aren't whole on both sides yet don't count, and nothing is said about a sea until both have ridden it to its end.

**Checked.** On 270 rides of the reef (30 December) the second of each fall is the report's own, and the lowest bar too, but for one ride whose lowest is in that one row after 5 s.

### The stability report itself (30 December 2026)

**The rule "lowest reserve more than 0.10 lower" of section 5 is read by the least part from now on, in `npm run report:stability` too.** Each ride's row carries `least` beside `lowest`. A line of the
comparison that rests on it says "least part"; where both sides have only the one number it says "lowest reserve", as before. The tables show the bar, and "(parts 0.211)" behind it where the two differ.

- **Baselines stay as they are.** The committed ones hold `lowest` alone. They were ridden without `turnForce=on`, and there it is the same number; a missing `least` is read as `lowest`.
- **Old pairs keep their verdicts.** The report before this change and the one after it, over the same stored rides without the switch: 26 rides of the short set against `baseline-quick.json`, and the 162
  of the reef's three Big seas against `baseline-full.json`. Word for word the same.
- **What it changes.** The same 162 rides with the test version's turns, against today's: 36 called worse before, 7 now. `report:parts` names 5. The other two, `big:s1:w5:crouch:left` and
  `big:s2:w16:compress:left`, fall 0.25 and 0.85 s later than today and get lower on the way; section 5 counts that, `report:parts` does not.
