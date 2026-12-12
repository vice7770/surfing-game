# 3.9i: the prone probe — registration

*The builder (Claude Opus 5.5), surfer track, 2026-12-08, written from 15:18 UTC, before any Canyon row of the registered runs.
Branch `claude/prone-probe` from `claude/flow-fix` `b56de8e8`; the brief is `BRIEF.md` (the work order, `c60c4675`). A measurement
only: `src` and `scripts` are not touched.*

## 1. The probe

`docs/research/stability/speed-read/speed-probe.ts` (3.9g's probe), one flag added, `PRONE=on` (default off), as `PITCH` and
`PLACE` are:

- **Off,** nothing of it is installed, and every row is 3.9g's.
- **On,** read-only wrappers of `AttachedRider.beginStep`, `prepare`, `wetForce` and `finish` (each calls the original with its
  own arguments and `this`, then reads) book, per substep, the prone rider's pitch moments on the board about the board's centre of
  mass, on the pitch ledger's own axis (`BoardBody.pitchOf`, nose up +):
  - `rG` the rider's weight, `arm × m g` (arm = the rider's centre of mass from the board's, as the solve takes it);
  - `rWb` the water on the body's seven parts and `rWh` on the two hands (the paddle), `Σ (p − c) × F` at each part's own point;
  - `rX` the rider's other external forces (zero prone, by the code);
  - `rIn` the rider's own inertia carried by the board, `−(arm × m Δv + I Δω)`;
  - `rCl` = the board ledger's `rider` residual (`BoardBody.pitch.rider`) less the sum of the five: **the closure check**. The
    board ledger's own `mTot` (the board's `I Δω`, i.e. its pitch acceleration) is the sum of its water entries and `rider` by
    construction, so `rCl ≈ 0` closes the whole budget against the board's pitch acceleration.
- **The `q` row,** per non-twin rider, from the placing at every 6th frame (`dn` 0), and every frame (`dn` 1) once the sprint, the
  take-off window or the pop has come, to the first standing frame (or the first frame off). Fields:
  - the board's pitch `pit`, roll `rol`, pitch rate `wp` (deg/s) and the hull's pressure-weighted attack `atk` (deg);
  - at five stations (nose tip, ¾, middle, ¼, tail): the surface's fall toward the nose along the board's level heading
    (`sN sF sM sA sT`, deg, + = the face falls toward the nose) and the bottom's height over the surface (`cN … cT`, m);
  - the place on the face (`aoc`, `ff`, `fh`, `cs`, `vSh`, `dX`, `dZ`, the wave frame before the step);
  - `vW`, `vG`, `vH`; the water's flow `w`, `w0y` (K only: today's upward flow at the same point, 3.9g's twin), `ub`, `sl`, `rg`;
  - the hull's forces `Fp Fb Ffr Ffin Fam` (world, N), the pressure along the board's forward `pF` and up `pU`, the buoyancy's up
    `bU`, the friction along `frF`; the pressure's normal load `L` and its centre `Lz`, the buoyancy's `B`, `Bz` (m from the tail),
    the wetted area, length and span;
  - the rider's centre of mass along the board `xr` and over the deck `hr`, the board's `xc`, the pair's `xk` (m from the tail);
  - the paddle: the hands' water force `hF` (world, N, step mean), its part along the board `hFf`, its |F|-weighted point along the
    board `hz` and over the bottom `hy`;
  - the moments (N·m, step means): the board ledger's `mB mP mAm mRad mFr mBed mFin mRl mFro mSuc mGy mTot mRid`, and `rG rWb rWh
    rX rIn rCl`, `ap` substeps solved apart;
  - flags: `sp` sprinting, `win` the take-off window this frame, `cue` the player's cue, `pop` the pop this frame, `ph` the phase,
    `spr` the sprint's share.
- **`MODE=flat`:** the same rider (his address's options) prone on still water (`PlaneWater`, 20 m deep): 8 s lying, 12 s
  cruising, 6 s sprinting, a `q` row every 6th frame.

## 2. Arms and benches

His address with the braced and dry legs: `&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry`.

- **T:** today's water. **K:** the same with `&flowW=kinematic` in the sea's address. The sea is the same in both (the switch only
  changes how the water is sampled), so the waves and the placings match by seed and index.
- **Big b1** (hold 5, stick 1 s) seeds 1–3, `none:straight`; **Medium m8** (hold 8) seeds 1–3, `none:straight` and `hisway`. The
  scripts act only after the stand, so the prone rows of the two m8 scripts must be the same (a free check).
- `PRONE=on`, `PITCH` and `PLACE` off. Rows to `<scratch>/39i/runs/<bench>/<arm>/`. Queue `tools/queue.py` (3.9g's, paths
  moved), at most 4 of mine and none started that takes the machine past 8. Jobs in `jobs.txt`.

## 3. Controls

- **C1, off = today:** 3.9f's m8 T seed 1 job (5 scripts, `PITCH=on`, `PLACE=on`) from this build with the flag off, against
  `39f/runs/m8/T/med_s1.jsonl`: every row equal, the wall-time fields (`control.spinUp`, `done.seconds`) aside.
- **C2, on = today's rows:** each arm's non-`q` rows (stand, f, o, w, b, r, s, summary, sx), per script, against the same script's
  rows in 3.9f's T (`39f/runs/{b1,m8}/T`, `p` rows left out there) and 3.9g's K (`39g/runs/{b1,m8}/K`). `control`, `built`,
  `weights` and `done` are left out, as the script lists differ.
- **C3, the quick stability report** (`stability-report.mjs --mode quick --jobs 2 --extra
  '&cueLater=on&plantFloor=6&legTwist=braced&deckHollow=dry'`, `PRONE=on` in its environment) equals 3.9c's `quick-D` (the braced
  and dry legs, today) ride for ride: the same falls, causes, times and lowest reserves. The report's ride is
  `scripts/stability-ride.ts`, which this round does not touch, so this checks the build, not the probe.
- **C4,** `tsc -b` and the pitch-ledger suite (`src/physics/pitchLedger.test.ts`) pass; `rCl` stays within 1 % of `|mRid|` or
  1 N·m on the prone rows read.

## 4. The reads (registered)

Medians over rows; per wave first where a wave is the unit. Phases on the prone rows: **paddle** (dense rows before the window),
**window** (from the window's first frame to the pop, or to the wave passing), **pop-up** (the pop to the stand).

1. **T against K on the same waves.** The matched waves are those `none:straight` stands on in T and does not in K (same bench,
   seed and wave). On them, aligned on T's window opening (t − T's `today`): pitch, the slope under the nose, middle and tail, the
   pitch against the slope under the middle (`pit + sM`, the board's angle to the face), the forward push (`pF` and `Fp` along the
   wave's travel `dX, dZ`), vW, the place on the face; at −1, −0.5, 0, +0.5, +1, +1.5 s and over T's window-to-stand span. Also the
   window's opening, T against K.
2. **The pitch-moment budget** on the matched waves over the same span: each term's median on T and on K, and K − T. Which terms
   hold K's nose up against T, and the gap in N·m: the nose-down moment K lacks to sit at T's angle to the face. The hull's load
   centre `Lz` against the pair's centre of mass `xk`.
3. **The nose's clearance on flat water** (`MODE=flat`): `cN` and the pitch lying, cruising and sprinting, against the coaching's
   2–3 cm for a shortboard (the advisor's source).
4. **A ranked cause, and the fix it points to,** with its size, inside rule 2 (physics only) and one water. Not built.

## 5. Candidates and predictions

Candidates (the advisor's, and one added from the smoke run below): (H1) the hull's pressure along the board on the corrected flow;
(H2) the prone rider's place (`PRONE_SHIFT.z = 0`, the prone posture's centre of mass); (H3) the board bridging the rounded crest
(the tail on a gentler slope); (H4) the window's timing; (H5) the hull at 1–4 m/s (high attack); (H6, added) the paddle's own
moment (the hand's pull acts below the board).

Predictions, mine, before the registered rows:
- **P1** (p 0.6): on the matched waves over the window, K's hull pressure moment `mP` is less nose-down than T's by ≥ 30 N·m, and
  its centre `Lz` sits further forward. The old flow's extra upward flow loaded the tail.
- **P2** (p 0.7): the rider's weight moment `rG` agrees between T and K within 5 % (the rider lies fixed on the board).
- **P3** (p 0.6): K's window opens 0.2–0.5 s later than T's on the matched waves.
- **P4** (p 0.5): on K the slope under the tail is ≥ 5° gentler than under the nose at the window's opening (H3).
- **P5** (p 0.6): while sprinting the paddle's moment `rWh` is nose-up, 20–80 N·m in the mean.

**Seen before this registration (disclosed):** while checking the build I ran two smoke runs from an uncommitted bundle
(`<scratch>/39i/smoke/`): `MODE=flat`, whose rows I read (lying: pitch +6.3°, nose clearance 1.6 cm; cruising: pitch +10–13°,
nose 13–17 cm over the water, `rWh` +40–46 N·m while a hand pulls; sprinting: nose 17–20 cm), and a 3-period m8 K seed 2 run,
of which I read only the `sx` rows (3 windows, no cue). P5 and H6 follow from the flat smoke. Read 3 is therefore a repeat of a
seen measurement from the committed build, not a prediction.

## 6. Amendment A1 (15:22 UTC, after the registered queue started at 15:19 and before any of its rows was read)

**Why.** Read 4 asks for the fix's size. If the cause is the prone body's place, its size is how far the body must lie further
forward. A moment's arithmetic needs the board's pitch stiffness, which the rows do not give directly. A what-if on still water
measures it.

**What.** `MODE=flat` with `FLAT_SHIFT=x` (m): after `updatePosture`, while lying still in the prone posture, every body part
moves x along the board toward the nose (its height by the deck's rise there) and the body's centre of mass with it. A probe-only
diagnostic that writes the rider's posture; never a design, and never run on the Canyon. Built to its own bundle
(`<scratch>/39i/bin-a1/`), so the registered queue's bundle is not touched.

**Runs.** x = 0, 0.05, 0.10, 0.15, 0.20 m, on his address (braced and dry). **Read A1:** the nose's clearance `cN` and the pitch
lying, cruising and sprinting, against x; the x at which cruising gives 2–3 cm (and 2–5 cm), and the pitch change per 10 cm.
**Prediction** (p 0.5): cruising, each 10 cm forward lowers the pitch by 2–4° and the nose by 5–8 cm; 2–3 cm needs 15–25 cm.
