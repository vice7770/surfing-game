# 3.8h registration: the slow end after the turn (a measurement)

*Builder: Claude Opus 5.5, high effort. Written 2026-12-02, 07:02–07:08 UTC (pushed `99d67d92` at 07:08), after the
brief's reading and a first pass on the existing rows (below), while this round's two runs were running, and **before any
of their rows was read**. (The header first said 07:05–07:20; the commit time is the true one.) Addendum 1 (§5) follows.*

## 0. What was read before this was written

- The brief (`BRIEF.md`), the handoff's rules 2, 5, 8, 9 and 10 and its traps, 3.8g's README (§2, §4–§6, §16) and the
  coordinator's readers (`edge-ahead/review/rel_long.py`, `speed_long.py`, `slow_seq.py` and their outputs), 3.8f's README
  (§1, §5, §6, §14), 3.6p's README §1 (the falls after the steer on the 1 s bench: the run-on, the climb and the stall), and
  the consult log's slow-end history (the planing latch; 3.5v; 3.5w's taper; 3.6a part 2; the 3.8f review).
- The code: `AttachedRider` (`planingStep`, `prepareBank` and the lean cap, the balance's tick call), `predictiveBalance`
  (`PredictiveController.tick`, `predicted`, `ahead`, `keepDesign`), `BoardBody` (`forces`, the ledgers), `hullForces`
  (`patchForce`: the buoyancy is normal to the local surface), `SurfWater`'s sample, `waveFrame`.
- **Existing rows only** (read only): 3.8d's `braced-long` (the 2 s turn) and 3.8a's `fix-braced` (the 1 s turn), through
  `tools/first.py` and `explore/hbins.py`. Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3, his address with the braced legs;
  the turns up at the release; vS the `o` row's forward speed through the water along the heading (m/s); H the heading
  change toward the steer since tS 1.0 (the `o` row's `hdg`, world).
  - **On the 2 s turn the board goes on turning after the release.** The deep turns that fall within 1.5 s have H 43° at
    the release and 82° half a second later (yaw rate 80 deg/s toward the steer with the stick centred); the six deep turns
    that last have 18° and 27° (20 deg/s).
  - **The speed lost follows the heading reached.** Binned by H at REL+0.5: every 2 s turn at ≥ 60° falls after the release
    (18 of 18) and loses 2.2–2.8 m/s in the first 0.5 s; at 20–40° 1 of 5 falls and they lose 0.4 m/s. The 1 s turn's rides
    stay below 60° (H at REL+0.5 mostly 0–40°).
  - **Left and right are near mirrors** (the same wave and stand: H, roll and speed within a few units), so a ride's mirror
    is not an independent case.

## 1. The probe and the runs

**`turn-probe.ts`** (this folder): 3.8g's `ahead-probe.ts` with two read-only additions (its header lists every column):
1. a `b` row after each `w` row on standing frames: the wave frame the drive already measures (`WaveFrameGauge`), the
   board's and the rider's velocities, the water's flow and slope at the board, the board's axes and wetted area, the masses,
   the step's mean water forces on the board by part (`BoardBody.forces`) and the water's force on the rider;
2. a wrapper of `PredictiveController.tick` that calls the original with its own arguments and then reads: the speed,
   depth, lean and twist asked, the clamps, the raw and sent commands, the predicted state, and the balance's own loop run
   forward from it (`ahead`, 3.8g) at 0.10, 0.15, 0.20 and 0.25 s. It sets `keepDesign`, which copies the tick's model for
   `ahead` and changes nothing the tick reads (3.8g §8: the read-out knob that sets it left 106,189 rows equal).

No `src` change. Bundled from this worktree (`ddab4c43`'s src) to `<scratch>/38h/bin/turn-probe.mjs`.

| run | script | purpose |
| --- | --- | --- |
| `bl` | his address with the braced legs; the full stick ±1 from tS 1.0 for 2.0 s, `HOLD=6`; all ten scripts; seeds 1–3 | A and B on the 2 s turn: the speed's budget, the wave frame, the fall line, the commands' limits and the picture's error; the control against 3.8d's `braced-long` |
| `b1` | the same with the stick for 1.0 s, `HOLD=5` | C: the 1 s turn on the same waves; the control against 3.8a's `fix-braced` |

**The controls** (`tools/samerows.py`): `bl`'s f, o and w rows equal 3.8d's `braced-long`, and `b1`'s equal 3.8a's
`fix-braced`, row for row in order on every field the reference's row has. If they are not equal, the new columns are not
read until the cause is found. Labels: the report's own cause rule (`stability-report.mjs --mode full --only big --reuse`),
which must give the reference's labels ride for ride.

**The budget's closure** (a control on the `b` row, `tools/budget.py`): per frame, the pair's momentum change
M (V_k − V_{k−1})/Δt (V the pair's centre of mass from `vb`, `vr` and the masses) against the forces booked (the ten parts,
the rider's water force, M g). Registered: the residual along the track, integrated from the release to the window's end,
is within 0.3 m/s (median over the rides) or the residual is named as a term of its own.

## 2. The measures (`tools/budget.py`, `tools/slow.py`, `tools/picture.py`, `tools/route.py`)

*REL the release: tS 3.0 on `bl`, 2.0 on `b1`. A fall after the release: a balance fall (the report's cause) at tS > REL.
The window: from REL to the last standing frame before the fall, or REL + 1.5 s. "Slowing": vS below 4 m/s on a standing
frame after REL, before the fall. "Keeping": vS ≥ 6 m/s on every standing frame from REL to REL + 1.5 s. Deep: Compress and
Crouch; tall: `none`. Every ride is kept (s1 w9 marked). Medians unless said; mirror pairs counted as pairs where it
matters.*

**A. Where the speed goes.** The speed through the water u = |v_board − w| (3D; w the sample's flow at the board's centre,
as the latch reads it; vW and vS beside it). Per frame, along the direction of u (û at the step's middle), per unit of the
pair's mass M:
- **gravity along the track** −g û_y (the face's slope: + going down through the water, − climbing);
- **each water part** F·û/M (buoyancy, pressure, added mass, radiation, friction, bed, fins, rails, froth, suction; the
  rider's water force);
- **the rider's motion on the board** −(m_r/M) û·Δ(v_r − v_b)/Δt;
- **the water's own change along the board's path** −û·Δw/Δt;
- **the residual** (du/dt less the rest).

Integrated from REL to the first frame below 4 m/s (the slowing rides) and over the window (all), in m/s. Beside them: the
heading and the track against the fall line (the local slope's downhill direction; 0° straight down, 180° straight up), the
slope along the track, the wave frame (metres ahead of the crest, the height on the face 0–1, the board's shoreward speed
against the crest's), the roll, the stance depth. Splits: falls against rides that last; slowing against keeping; deep
against tall; left against right; the 2 s turn against the 1 s turn on the same seed, wave and script.

**B. What tips the rider over below 4 m/s.** From the first frame below 4 m/s to the fall (0.05 s steps back from the
fall, and the share of frames): the board's roll and roll rate, the body's bank and its rate, roll − bank, toward the side
the rider falls; the ankle's raw and sent command against its range and the rail's bite (`aSat`), the twist sent and
delivered against its limit (`kLimT`), the hip's swing; the lean cap and the latch (`cap`, `pl`); the water's roll moments by
part (the `o` row's `rBuoy`, `rPress`, `rRails`, `rFins`, `rRider`, `rTot`); the capture point.
**The picture's error:** the predicted state (`kP`) against the rows now, and the loop run forward (`kR`, `kB` at
0.10–0.25 s) against the rows then. The row that matches the tick's "now" is chosen before the release, at speed (the turns
at tS 1.0–REL with vS ≥ 6), as the offset of −1, 0 or +1 rows with the least median |roll error|; then the error below
4 m/s against 6–9 m/s on the same rides, paired (rides with at least 10 frames in each band).
**The counterexamples:** every standing ride, any script, with vS below 4 m/s for 1 s or more without a fall.

**C. The bench's route.** The same seed, wave and script on `bl` and `b1`: H at the release and at REL + 0.5, the track
against the fall line, the gravity term, the slowing and the falls; tall against deep on the same waves; within each bench,
binned by H at REL + 0.5.

## 3. Predictions (before any `bl` or `b1` row is read)

| # | prediction |
| --- | --- |
| P0 | The controls hold: `bl` = `braced-long` and `b1` = `fix-braced` row for row; the labels equal the references'. The budget closes within 0.3 m/s. |
| P-A1 | On `bl`'s slowing rides, **gravity along the track is the largest loss** from the release to the first frame below 4 m/s, ≥ 50 % of the summed losses (median); the hull (pressure and friction) 20–40 %; the rails and fins together ≤ 20 %. |
| P-A2 | On the keeping rides the gravity term from REL to REL + 1.5 is ≥ −1 m/s (level or downhill). |
| P-A3 | The slowing rides' track through the water points uphill (> 90° from the fall line) on ≥ 70 % of their frames from REL + 0.25 s to the first frame below 4 m/s; the keeping rides' on ≤ 30 %. |
| P-A4 | They climb the face: the height on the face rises by ≥ 0.2 from REL to the first frame below 4 m/s, and their shoreward speed falls below the crest's; the keeping rides stay below 0.6. |
| P-A5 | Left and right agree: the gravity term within 0.5 m/s on ≥ 80 % of the mirror pairs. Deep and tall share the mechanism where tall slows. |
| P-B1 | Below 4 m/s the falls are a joint roll-over toward the turn's inside (|roll − bank| < 10° 0.25 s before the fall on ≥ 70 %), with the lean cap 0 below 3 m/s, the ankle's raw command within its range on ≥ 60 % of the frames and the twist at its limit on ≤ 30 %. |
| P-B2 | The picture is worse below 4 m/s: the forward run's median \|roll error\| at 0.25 s is ≥ 2× its value at 6–9 m/s on the same rides (on ≥ 2/3 of the paired rides). |
| P-B3 | Buoyancy is the largest righting roll moment below 4 m/s, and the rider's moment the largest tipping one. |
| P-B4 | At least three rides stay up 1 s or more below 4 m/s; they enter it with the board flatter (\|roll\| < 10°) and the body nearer upright than the falls. |
| P-C1 | The route is a cause through the heading: on the same waves the 1 s turn reaches H ≥ 60° at REL + 0.5 on at most 3 deep turns; within each bench the slowing share rises with H at REL + 0.5, and the 1 s turn's slowing rides show the same climb (gravity the largest loss). |

## 4. A conditional diagnostic (probe only, never served)

**C-top, run only if** A finds gravity (the climb) the largest loss on the slowing rides **and** the heading reached does not
by itself separate the slowing rides from the keeping ones on the same waves (so the route and the turn's own state stay
confounded). The 2 s turn as `bl`, then the stick reversed (−1 toward the first turn's outside) for 1.0 s from the release,
then centred: a top turn by the stick (the probe's `:rev` drive with a new `REV_FOR` length, default unchanged). Left-first
turns only (`none:rev`, `compress:rev`, `crouch:rev`, `twin`), seeds 1–3; compared with `bl`'s `:left` rides; labels by the
game's separation, checked against the report's on `bl`.
- **Prediction:** if the route is the cause, the rides that slow on `bl` keep ≥ 2 m/s more speed at REL + 1.0 (median,
  paired) and at most half of them go below 4 m/s; if the turn's own state is the cause, they keep < 1 m/s more.

## 5. Addendum 1 (07:29 UTC, after `bl` and `b1` were read, before the diagnostic's run)

**What the rows showed (README §3, §4; `out/split-bl.out`, `out/dip.out`, `out/entry.out`).** §4's condition is not met:
gravity is not the largest loss (on `bl`'s slow-end falls the slope gives +0.06 m/s in the first half second after the
release), so **C-top is not run**. The largest loss there is new: **the water on the rider's body** (`Frw`), 1.28 of the
3.07 m/s lost in that half second (the hull's pressure 0.98, the rider's motion on the board 0.62). Its source, read in the
code: each body part's buoyancy and drag where it dips under the surface (`waterForces`) and, in Compress past 10° of bank,
the inside hand reaching to the water (`standingHand`, a few tens of N by design). On the turns' standing frames it grows
with the lean in the deep stances (mean −29 N along the track at 30–40° of bank, −103 N at 50–60°) and is about nothing
standing tall at any lean. The lean when the board goes below 4 m/s also sorts the falls (balance falls 2 of 10 entering
below 5° of bank, 7 of 7 at 20° or more).

**So two causes stay confounded:** the body's drag in the water (which comes with the deep body's lean) and the lean itself.

**D-dry, the diagnostic (probe only, never served).** A new knob, `bodyWater` (`wobbleKnobs.ts`, identity by default, read
by no address; 0 leaves the standing body and its reaching hand dry; `bodyWater.test.ts`). `bl`'s address and drive with
`KNOBS=bodyWater=0`, seeds 1–3, all ten scripts, the same bundle built from the changed src. Its rows must equal `bl`'s
until the first standing frame on which `bl`'s body met the water (the knob's own control). Controls for the src change
(the brief's Q5): the switch-off quick report 26 of 26 identical to `baseline-quick.json`, `tsc -b`, the gain lock and the
knob's suites by path; and `bl` again from the new bundle on seed 1 (`bl-new`), row for row.

**Prediction (before its rows):**
- the slow-end rides keep more speed: on `bl`'s 13 slow-end balance falls, vS at REL + 0.5 higher by 1.0 m/s or more
  (median, paired, rides up then in both);
- fewer turns go below 4 m/s before a fall: 22 on `bl` → 12–18;
- the deep turns' balance falls after the release: 21 on `bl` → 15–21 (fewer slow ends, but the dry body loses the hand's
  support, so some falls come sooner);
- tall changes little (its body takes almost no water): its falls after the release within ±2 of `bl`'s 11;
- the turn: H by REL (deep, paired) +0 to +4° (less drag).
If the slow-end falls do not drop by a third (13 → 8 or fewer among the same rides), the lean, not the body's drag, is
what tips the rider over once slow.
