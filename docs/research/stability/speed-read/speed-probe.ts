/**
 * **3.9i: the prone rows** (`PRONE=on`, default off; `docs/research/stability/prone-probe/REGISTRATION.md`). Off, nothing
 * of it is installed and every row is 3.9g's. On, read-only wrappers of `AttachedRider.beginStep`, `prepare`, `wetForce`
 * and `finish` (each calls the original with its own arguments, then reads) book the prone rider's pitch moments on the
 * board by source, and a `q` row per non-twin rider is written from the placing (every 6th frame) and every frame once
 * the sprint, the take-off window or the pop has come, to the first standing frame: the board's pitch, roll, pitch rate
 * and attack; the face's fall toward the nose and the bottom's height over the surface at five stations (nose, ¾, middle,
 * ¼, tail); the place on the face; vW, vG; the flow (`w`, `w0y` with `flowW`, `ub`, `sl`); the hull's forces and their
 * centres; the rider's and the pair's centre of mass along the board; the paddle's force and its point; and the pitch
 * moments about the board's centre of mass (the board ledger's `mB` … `mTot`, `mRid`, and the rider's share split as
 * `rG` weight, `rWb` body water, `rWh` hands, `rX` other, `rIn` inertia, `rCl` = `mRid` − their sum). `MODE=flat` puts
 * the same rider prone on still water (`PlaneWater`): lying, cruising, sprinting, a `q` row every 6th frame.
 *
 * **3.9a: `speed-probe.ts`** is 3.8y's `place-probe.ts` with these changes and nothing else (REGISTRATION.md §2). The game's
 * code is not touched; the drives send the game's own inputs, and every addition reads.
 *  (1) **A variant may carry its own whole address and its own scripts.** `name=!<search>@TURN_FOR,HOLD#a+b` : with `!` the
 *    variant's address is `<search>` as written (in place of his address and `EXTRA`), so the old rider rides beside the new
 *    one on the same water (`O=!?canyonWaves=true`); `#a+b` limits the variant to those scripts (default: all of `SCRIPTS`).
 *    The guard is the original's, with one key added to what may differ: `cueLater` (DRIVE_KEYS), which only the drive's cue
 *    reads (`takeOffCue.playerCue`; `src` reads it nowhere else). Each variant's cue now reads its own address's `cueLater`.
 *  (2) **The old rider gets only the rows it can fill.** The `o`, `w`, `b`, `p` and `r` rows and the `f` row's balance fields
 *    read the new surfer's own members; on a rider without `rider=new` (`AttachedRider.newRider` false) they are skipped. A
 *    new-surfer variant's rows are 3.8y's, field for field (the control, `tools/same.py`).
 *  (3) **A read-only `s` row** (`SPEED=off` drops it), on every variant and script but the twin, from the frame the cue shows
 *    until the ride ends: the speeds by every frame of reference (README §1), the wave frame, the water's forces on the board
 *    by part and on the body, the old rider's three gameplay pushes and their work, the hull's load, centre, wetted area and
 *    length and attack (`BoardBody.pitchCentres`, the pitch ledger on as in 3.8y), and the board's pitch and roll. Fields:
 *      `t` s since placed, `tS` since the stand (null before), `ph`, `at` attached 1/0, `vb`, `vr` the board's and the rider's
 *      centre of mass's velocity (world, m/s), `mb`, `mr` (kg), `w` the water's flow at the board's centre as the physics
 *      samples it (`sampleAt`, the f row's and the b row's), `ub` the depth-averaged current there (Σ weight·qx/h over the
 *      sample's four solver cells, as `sampleAt` forms it before its vertical profile; the same field the renderer's flow map
 *      carries, `SurfZoneSimulation.writeUniformFlow`), `rg` the sample's regime, `hdg` the heading (rad, as `RideSession`),
 *      `vG` |v_level| (the HUD's `ride.speed`), `vW` |v − w|_level (the f row's), `vH` (v − w)·heading (the analyzer's
 *      `throughWater`), `vU` |v − ub|_level (past the drawn ripples and foam), the wave frame (`fv`, `aoc`, `ff`, `fh`, `cs`,
 *      `vSh`, `vAl`, `dX`, `dZ`), `sl` the surface's slope, `sy` the surface over the board's centre (m), `brk`, the board's
 *      forces (`Fb` … `Fsuc`, as the b row), `Fr` the water on the body (the step's mean of `AttachedRider.reaction`, all
 *      parts), `Frw` (the last substep's), `as`, `cy`, `lo` the old rider's COMPRESS_PULL, CARVE_CARRY and LEAN_OUT_PULL
 *      forces (last substep, world N; zero on the new surfer by construction), `wk` the rider's work ledger [gravity, water,
 *      contact, assist, carry, leanOut, legDrive] (J since it mounted), `L`, `Lz`, `B`, `A`, `Lw`, `atk` (the hull's
 *      pressure load N and centre m from the tail, buoyancy N, wetted area m², wetted length m, pressure-weighted local attack
 *      deg), `pit` the board's pitch to the horizontal (deg, nose up +), `rol` its roll (deg, the board's +x up +), `bf`, `bu` its forward and up axes (world, unit),
 *      `st`, `tr`, `sc` the stick, trim and stance sent.
 *      3.9g: with `?flowW=kinematic` in the sea's address, also `w0y`, the upward flow today's water (the switch off) gives
 *      at the same point and sample time, from a twin `PhysicalSurfWater` over the same simulation; absent otherwise.
 *  (4) **A read-only `sx` row per rider at the end:** `today` (the take-off window first open: the game's `inTakeOffWindow`
 *    or the pop-up cue), `arr` (the crest first within 0.5 m), `cue`, `pop`, `stand`, `fell`, all s since placed.
 *
 * **3.8y: `place-probe.ts`** is 3.8u's `entry-probe.ts` with one read-only addition and nothing else (REGISTRATION.md §3):
 * with `PLACE=on` (and `PITCH=on`, which emits the `p` row) the `p` row carries the rider's place on the board in the
 * board's own frame, the frame 3.8x's lab places its point rider in (z = 0 at mid-length, the tail at -L/2):
 *   `hC` the rider's centre of mass above the deck (m, along the board's up, less `deckHeight` at its place), `Lb` the
 *   board's length (m), `xr`, `xc` the rider's and the board's centres of mass (world, m), `q` the board's orientation
 *   [x, y, z, w], `scz` the shape's centre of mass along the board (m), `trm` the trim the rider holds (-1..1), `pit` the
 *   board's pitch (deg, nose up +). `xr`, `xc`, `q` and `scz` let a reader recompute `Cz` by hand (the mapping's proof).
 * Without PLACE every row is the original's, field for field; with it only the `p` row grows.
 */
/**
 * **3.8u: `entry-probe.ts`** is 3.8r's `dip-probe.ts` with two changes and nothing else (README; REGISTRATION.md §3):
 *  (1) `entryPace` added to `RIDER_KEYS`, so a variant's `&entryPace=sink-pace|compress|pace` reaches the rider;
 *  (2) **a read-only `ep` object in the `o` row**, the entry's read-out (`AttachedRider.entryPaceProbe`): `n` onsets acted on
 *    so far, `sh` the sink's share (1 at the low, 0 idle), `low` its low (m, 0 idle), `tg` the legs' target with it (m, down),
 *    `pc` 1 while the lean's pace is doubled. Absent on a rider without the switch, so a switch-off variant's rows are 3.8r's,
 *    field for field.
 *
 * **3.8r: `dip-probe.ts`** is 3.8p's `board-probe.ts` with two changes and nothing else (README; REGISTRATION.md §3):
 *  (1) `reverseDip` added to `RIDER_KEYS`, so a variant's `&reverseDip=sink|sink-pace|up-pace` reaches the rider;
 *  (2) **a read-only `rv` object in the `o` row**, the reverse dip's read-out (`AttachedRider.reverseDipProbe`): `n`
 *    reversals so far, `sd` the reversal's new side (the rider's sign; 0 once the stick left it), `sh` the sink's share (1
 *    at the low, 0 idle), `low` its low (m, 0 idle), `tg` the legs' target with it (m, down), `up` 1 while Compress is let
 *    go, `pc` 1 while the lean's pace is doubled. Absent on a rider without the switch, so a switch-off variant's rows are
 *    3.8o's and 3.8p's, field for field.
 *
 * **3.8p: `board-probe.ts`** is 3.8o's `reverse-probe.ts` with two changes and nothing else (README; REGISTRATION.md §4):
 *  (1) `boardFirst` added to `RIDER_KEYS`, so a variant's `&boardFirst=hips|feet|pace` reaches the rider;
 *  (2) **a read-only `bf` object in the `o` row**, the board-first read-out (`AttachedRider.boardFirstProbe`): `on` 1 while
 *    the window holds the hips, `ft` 1 while the feet drive, `pc` 1 while the lean's pace is doubled, `tk` the window's
 *    ticks (−1 shut), `sd` the reversal's new side (the rider's sign), `fy` the felt yaw rate the new way (deg/s), `fa`
 *    the felt lean over the deck the old way (deg), `end` why the last window shut (1 the yaw rate, 2 the cap, 3 the stick,
 *    4 Snap, 5 down), `n` reversals so far. Absent (undefined) on a rider without the switch, so a switch-off variant's
 *    rows are 3.8o's, field for field.
 *
 * **3.8o: `reverse-probe.ts`** is 3.8l's `pitch-probe.ts` with three changes and nothing else (README; REGISTRATION.md §2):
 *  (1) **The right-first reversal and his way reversed** (drives, deciding nothing): `<stance>:revR` is `<stance>:rev`
 *    mirrored (the steer −1 from TURN_AT for TURN_FOR, then +1 for TURN_FOR); `hisway:rev` and `hisway:revR` are his way
 *    (Compress from C_AT, the trim at +1 from the stand released once vW ≥ TRIM_SPEED) with the same two reversals.
 *    `<stance>:rev` is 3.6j's, unchanged (left first).
 *  (2) **A read-only `r` row after each `b` row** (standing frames): the bank ledger's roll views (`bankLedger`, step
 *    3.3l/3.4i), the step's means, the ledger's sign (+ leans the body, and rolls the deck, toward the board's +x, about
 *    `AttachedRider.rollAxis`): `own` the body's own lean acceleration by source (rad/s²), `dk` the deck's roll
 *    acceleration by source (its `ω · rollAxis` half, rad/s²: the board's roll by source through A⁻¹, exact), `bm` the
 *    moment by source on the body's bank row about the stance point (N·m), `brd` the moment by source on the board's
 *    rows about the roll axis (N·m, the pair's rows), each an object of the sources that are not zero, in BANK_SOURCES
 *    order; `ownT`, `dkT`, `bmT`, `brdT` their totals off the whole right-hand side; `diag`, `cpl` the body row's own
 *    inertia term and the coupling (the stance point's acceleration under the feet); `cl` the closure (rad/s), `sp` the
 *    partition's (N·m·s), `rs` the residual against the game's solve, `st`, `apt` the substeps decided and solved apart;
 *    `rdp` the roll compliance `rollDeckPer` and `bh` the body's held roll inertia `bodyHeld` (kg·m²).
 *  (4) **Amendment A1's what-ifs** (REGISTRATION.md §8): a variant may carry a third number, `name=extra@TURN_FOR,HOLD,K`:
 *    while a reversal ride's stick is reversed (the steps with since ≥ TURN_AT + TURN_FOR and < TURN_AT + 2 × TURN_FOR,
 *    exactly the steps `stanceInput` sends the reversed stick on), the rider's lean pace (`AttachedRider.leanPace`, the
 *    lean asked's rate limit, LEAN_IN_RATE 1.4 rad/s) is K times its own; on every other step, and on every ride that is
 *    not a reversal, it is its own. K = 1 (the default) never writes it. K = Infinity makes the ask the eased step
 *    (REFERENCE_TIME's 0.05 s filter only). A probe-only knob, never served: it changes the game's state, so it is a
 *    diagnostic, not a design.
 *  (3) **The `p` row only with `PITCH=on`** (default off, to keep the files small). The pitch ledger stays switched on as
 *    3.8l's (it reads only), so every other row is computed exactly as 3.8l's.
 * The controls: the f, o, w and b rows of the rides both rounds share (`compress:left`) equal 3.8l's row for row, and each
 * reversal's rows before the stick reverses equal 3.8l's `:left` (`:rev`) or `:right` (`:revR`) ride's (`tools/samerows.py`).
 *
 * **3.8l: `pitch-probe.ts`** is 3.8j's `dry-probe.ts` with one read-only addition and nothing else changed: with PROBE on
 * (the default) the pitch ledger is switched on (`BoardBody.pitchLedger`, and the bank ledger with its pitch view,
 * `bankLedger.on` and `bankLedger.pitch`), and a `p` row follows every `b` row (README §2), the step's means:
 *   - the board-alone moments about the board's lateral axis through its centre of mass, N·m, nose up positive
 *     (`BoardBody.pitch`): `mB` buoyancy, `mP` pressure, `mAm` added mass, `mRad` radiation, `mFr` friction, `mBed`
 *     bed, `mFin` fins, `mRl` rails, `mFro` froth, `mSuc` suction, `mGy` gyro, `mTot` the board's own I·Δω/dt, `mRid` the
 *     rider's residual, `mFt` the feet's push (`−arm × J`, measured), `mHip` the pitch hip's couple, `mCpl` the rest;
 *   - the centres (`BoardBody.pitchCentres`), m along the board from the tail, loads N: `L` the pressure's normal load
 *     and `Lz` its centre, `B`/`Bz` the buoyancy's, `N`/`Nz` the feet's load and centre of pressure, `S` their shear
 *     along the board's forward (on the board), `Cz` the body's centre of mass along the deck's normal, `Gz` its weight line along the effective gravity (g less its acceleration) where it meets the deck, `Sz` the stance point, `A` the wetted
 *     bottom area (m²), `Lw` the strip wetted length, `wA`/`wF` the wetted span's aft and fore ends, `at` the
 *     pressure-weighted local attack (deg), `ap` substeps solved apart;
 *   - the pair view (`bankLedger.pitchMoment`, `pitchAccel`): `pm` the moments by source on the pair's rows (N·m) and
 *     `pa` the board's pitch acceleration by source through A⁻¹ (rad/s²), each an object of the sources that are not
 *     zero, in BANK_SOURCES order, with `pmT`, `paT` their totals off the whole right-hand side, `pcl` the closure
 *     (rad/s) and `psp` the partition's (N·m·s), `pst` the substeps the standing solve decided.
 * The control: the f, o, w and b rows equal 3.8j's braced rows row for row (README; `tools/samerows.py`).
 *
 * **3.8j: `dry-probe.ts`** is 3.8h's `turn-probe.ts` with two changes and nothing else (organic mode; the test-wave mode is
 * the original's, unused here):
 *  (1) **Rider variants in one process** (3.8f's `slow-probe.ts` design). `VARIANTS` is `name=extra;name=extra…`, each
 *    `extra` appended to his address and `EXTRA`. The sea is built from the base address (his address and `EXTRA`). Each
 *    variant's address is parsed through the game's own `surfZoneConfigFor`, and its rider options are taken from that
 *    config exactly as the original takes them (`RIDER_KEYS`). A variant whose config differs from the base's outside
 *    `RIDER_KEYS` stops the process. A variant may carry its own stick length and hold, `name=extra@TURN_FOR,HOLD`, and a
 *    name with a slash (`b2/dry`) is a folder path. Every script rides once per variant, each with its own twin, on the same water (the
 *    riders read the water and never push it: `addReaction` is a no-op, as in the original). Each variant's rows go to
 *    its own file, `OUT_DIR/<variant>/<big|med>_s<SEED>.jsonl`, with its own `control`, `built`, `weights` and `done`
 *    rows, in the original's format, so each variant's folder reads as one run of the original. `BARE` is not supported.
 *  (2) **Read-only columns in the `b` row**, on every variant (the last substep's, unless noted):
 *    - the hollow (`BoardBody.placeHollow`): `hO` open 1/0, `hM` the stations' air paths as a bit mask (bit 0 the tail's
 *      station), `hE` the entry (board z, m; null when shut), `hV` the hollow's speed (m/s);
 *    - the tail (3.8j, `BoardBody.tailDepth`, read on every variant): `tD` the tail's bottom edge under the surface (m;
 *      null out of the water), `tF` V/√(g·d_T) with V the water's speed along the board, `tO` 1/0 the tail's air path as
 *      the board itself opened it (`hollowTailOpen`, only ever 1 with `deckHollow: 'dry'`);
 *    - the deck: `dA` the deck's area under the surface line (m², Σ area × wettedShare(deck depth)), `dW` the part of it
 *      the water wets (the same × `hollowWetAt`, as `patchForce` takes it);
 *    - the water on the body by part, the step's mean (`AttachedRider.reaction` / step, world N): `Fleg` the two legs,
 *      `Fbod` the seven parts, `Fhd` the two hands (`Frw`, the original's, stays the last substep's whole force);
 *    - each leg's wet share (slots 5 and 6, `RIDER_PARTS`): `L5`, `L6` = [the sphere's wet share as the surface line says,
 *      the share `applyWater` gives with the hollow, the hollow's own share at the leg (1 wet, 0 open; null when the leg
 *      is not over the deck, the hollow is shut or the surface is below the deck plane there), the leg's board z (m), 1/0
 *      over the deck with the hollow open], rebuilt at the step's end with
 *      `waterForces`' own geometry (`partWorld`, `legFold`, `overHollow`, `applyWater`).
 *
 * **3.8h: `turn-probe.ts`** is 3.8g's `ahead-probe.ts` with two read-only additions and nothing else changed. Organic mode
 * only, with PROBE on (the default); the f, o and w rows are the original's, field for field and in order.
 *  (1) **A `b` row after each `w` row** (standing and attached frames), the speed's budget and the wave frame:
 *    - the wave frame the drive already measures each step (`WaveFrameGauge.update`, called before the step, so these
 *      describe the frame's start): `fv` valid 1/0, `aoc` metres ahead of the crest (+ on the face, − on its back), `cs`
 *      the crest's speed, `fh` the face's height, `ff` the height on the face (0 the trough, 1 the crest), `cb` the
 *      crest's breaking, `cd` the curl's distance along the crest (−1 for none), `vSh`, `vAl` the board's speed over
 *      ground shoreward and along the crest, `dX`, `dZ` the wave's travel direction (unit, world);
 *    - after the step, the board's velocity `vb` and the rider's centre of mass's `vr` (world, m/s), the water's flow at
 *      the board (`w`, the sample at the board's centre as `vThrough` and the planing latch read it; its y is the water's
 *      own reconstruction), the surface there (`sl` its slope [∂y/∂x, ∂y/∂z], `sy` its height over the board's centre, m,
 *      `brk` breaking, `vfr` the void fraction), the board's forward and up axes (`bf`, `bu`, world, unit), its wetted
 *      area `wet` (m²), the masses `mb`, `mr` (kg);
 *    - the step's mean water forces on the board by part (`BoardBody.forces`, world, N): `Fb` buoyancy, `Fp` pressure,
 *      `Fam` added mass, `Frad` radiation, `Ffr` friction, `Fbed` bed, `Ffin` fins, `Frl` rails, `Ffro` froth, `Fsuc`
 *      suction; and the water's force on the rider's body in the last substep (`Frw`, `AttachedRider.waterForce`).
 *  (2) **The balance's tick, read** (a wrapper of `PredictiveController.tick` that calls the original with its own
 *    arguments and then reads): the speed, depth, lean and twist asked (`kSp` m/s, `kDep` m, `kLean` deg and `kTw` N·m,
 *    the rider's signs), the clamps (`kLimA` rad, `kLimT` N·m), the schedule's rail (`kRail` deg), the raw and sent
 *    commands (`kRaw`, `kSent`: [ankle rad, twist N·m], the model's signs), the predicted state (`kP`: roll, bank, deg,
 *    yaw rate deg/s, the rider's signs) and the balance's own loop run forward from it (`PredictiveController.ahead`, 3.8g,
 *    with this tick's lean and twist asked held) at 6, 9, 12 and 15 ticks (0.10–0.25 s): `kR`, `kB` (roll and bank, deg)
 *    and `kY` (yaw rate, deg/s), the rider's signs. The wrapper sets `keepDesign` (a copy of the tick's model, gains and
 *    clamps; it changes nothing the tick reads, 3.8g §8). `kAt` 1 when the forward run had a kept design.
 * The control: the f, o and w rows equal the reference probe's, row for row (README; `tools/samerows.py`).
 *
 * **3.8g: `ahead-probe.ts`** is 3.8e's `edge-probe.ts` with one change and nothing else: the read-only `o` row carries the
 * read-out of the key ahead (`AttachedRider.aheadProbe`, filled only with the `edgeReadout` knob, `KNOBS=edgeReadout=1`):
 * `aOn` (1 while the stick is held and the read-out ran), and at each horizon of EDGE_AHEAD_READ (0.10, 0.15, 0.20, 0.25,
 * 0.30, 0.40 s) the board's roll `aR<ms/10>` (deg) and the rider's moment `aM<ms/10>` (N·m), the rider's sign, from the
 * balance's own loop run forward from `predicted` with the lean asked (before any edge) held. With `rollEdge=ahead` the
 * existing `edR`, `edM` are the key the edge read (ahead, while it could act). `rollEdge` is already in `RIDER_KEYS`.
 *
 * **3.8e: `edge-probe.ts`** is 3.8d's `metres-probe.ts` with two changes and nothing else: (1) `rollEdge` added to
 * `RIDER_KEYS`, so the address's `&rollEdge=on|low|tall` reach the rider; (2) the read-only `o` row carries the edge's
 * state (`edOn` 1/0, the board's roll and the rider's moment toward the steer as the balance predicts them, `edR` deg and
 * `edM` N·m, and the cut `edC` deg; all 0 with the switch off) and, on every ride, the balance's own predicted moment
 * `pM` (N·m, the rider's sign: the model's ankle torque k (θ̂ − φ̂ − δ̂) + c (θ̂̇ − φ̂̇), negated), read from
 * `predictor.predicted` whether or not the switch is on. Read-only, as the original.
 *
 * **3.8d: `metres-probe.ts`** is 3.8c's `lean-probe.ts` with two changes and nothing else: (1) `leanMetres` and `turnDip`
 * added to `RIDER_KEYS`, so the address's `&leanMetres=…&turnDip=on` reach the rider; (2) the read-only `o` row carries
 * the switch's k, its added lean and the lean sent to the balance (`mK`, `mX`, `mS`, deg, the rider's sign) and the dip's
 * clock (`dC`, s, −1 idle). Read-only, as the original.
 *
 * **3.8c: `lean-probe.ts`** is 3.8b's `twist-probe.ts` with three changes and nothing else: (1) `DIP=x` (s, default 0,
 * off): a held Compress or crouch is let go x s before the steer and pressed again `DIP_BACK` s (default 0.2) after the
 * steer starts, the player's own keys (3.8c's CF-D, the drop into the turn); (2) the read-only `w` row carries the
 * contact's centre of pressure across (`copX`, m, board +x) and the leg's length now (`lLen`, m, `legLength`); (3) the
 * knob `ankleLever` is read through `KNOBS` like every other. Read-only, as the original.
 *
 * **3.8b: `twist-probe.ts`** is 3.8a's `stance-probe.ts` with one change and nothing else: `twistPicture` and
 * `legTwistDamp` added to `RIDER_KEYS`, so the address's `&twistPicture=on&legTwistDamp=…` reach the rider.
 *
 * **3.8a's stance probe** (`docs/research/stability/lower-stance/README.md`): 3.6z's flow probe
 * (`../three-flow/flow-probe.ts`) with one change and nothing else: `legTwist` added to `RIDER_KEYS`, so the address's
 * `&legTwist=chain` reaches the rider. Read-only, as the original. The counterfactuals' knobs (`KNOBS=…`) are the
 * original's, extended in `src/physics/wobbleKnobs.ts`.
 *
 * **3.6z's flow probe** (`docs/research/stability/three-flow/README.md` Part A2): 3.6j's turn-first probe
 * (`../turn-first/first-probe.ts`) with two changes and nothing else: (1) `flows` added to `RIDER_KEYS`, so the address's
 * `&flows=three` reaches the rider; (2) the `f` row carries the bar's two further margins (`ps`, `fl`, with the switch) and,
 * on the first frame off, which of `endStep`'s tests separated the rider (`ft`). Read-only, as the original.
 *
 * **3.6j's turn-first probe** (`docs/research/stability/turn-first/README.md`): 3.6i's entry probe with three changes and
 * nothing else: (1) `turnFirst` added to `RIDER_KEYS`; (2) the read-only `o` row carries the felt lean now and as the
 * balance sensed it (`fL`, `fLs`, deg, the rider's sign: + toward the board's +x, as `bank`), the tilt asked and reached
 * (`tA`; `tR` = roll − bank, deg), the ankle's raw command and whether it sits at its range or the rail's bite
 * (`uRaw`, rad, the model's sign; `aSat` 1/0), whether the free reference acted (`frOn`); (3) two drives, deciding
 * nothing: `<stance>:rev` (the steer +1 from TURN_AT for TURN_FOR, then −1 for TURN_FOR: a reversal) and `<stance>:long`
 * (+1 from TURN_AT for 2 × TURN_FOR: a continued turn).
 *
 * **3.6i's entry probe** (`docs/research/stability/turn-entry/README.md`): 3.6h's drift probe with two changes and nothing
 * else: (1) the round's switches (`turnAim`, `turnPlan`, `notchScope`) added to `RIDER_KEYS`; (2) the read-only `o` row
 * carries the entry mark (`eOn`), whether the plan runs (`plOn`), the reference's board roll rate and bank rate (`rRollR`,
 * `rBankR`, deg/s, the rider's sign) and the command sent (`uA`, rad; `uT`, N·m; the model's sign).
 *
 * **3.6h's drift probe** (`docs/research/stability/drift/README.md`): 3.6c's wobble probe, unchanged but for one line: the
 * round's three switches (`pushAnkle`, `pushTwist`, `wobbleNotch`) added to `RIDER_KEYS`, so the Canyon rides carry them
 * from the address as the benchmark's `scripts/stability-ride.ts` does. Used for the deep-stance turns, the straight rides'
 * swing, his way with the steer, the release drives and the reference R (`KNOBS=designDelay=4,captureDelay=4`).
 *
 * **3.6c's wobble probe** (`docs/research/stability/wobble/README.md` §0): 3.6b's turn probe with these additions and
 * nothing else changed. (1) `KNOBS='knee=1.3,fins=0.7,…'` sets the diagnostic knobs (`src/physics/wobbleKnobs.ts`)
 * before anything is built; absent, every knob stays at its identity. (2) With PROBE=on the yaw ledger is booked closed
 * (`BoardBody.yawLedgerClosed`) and a read-only `w` row follows every `o` row (M1–M7's quantities), with per-step sums
 * from a read-only wrapper of `AttachedRider.finish` (the twist joint's work and its reaction on the board). (3) The
 * drives `release<x>`, `release<x>:left|right` (x = 0, 0.2, 0.4, 0.6): his way, Compress let go at TURN_AT − x.
 * (4) `BARE=on` (organic): a bare board copied from the `none:straight` ride at tS 0.5 s, stepped 120 steps on the same
 * water, its yaw ledger in `bare` rows (M1).
 *
 * 3.6b's header follows.
 *
 * **3.6b's turn probe** (`docs/research/stability/turns/README.md`): a copy of `scripts/stability-ride.ts` with two
 * additions and nothing else changed. (1) The drives `hisway:left` and `hisway:right`: his way (Compress from C_AT, the
 * trim at +1 from the stand released once vW >= TRIM_SPEED) plus the benchmark's steer (+-1 from TURN_AT for TURN_FOR).
 * (2) With PROBE=on (the default) the yaw and roll ledgers are switched on and a read-only `o` row follows every `f` row
 * of a standing frame: the onset's quantities (README §0.3). PROBE=off emits exactly the benchmark's rows.
 *
 * The benchmark's own header follows.
 *
 * **One ride process of the stability benchmark** (`docs/research/stability/README.md`; `npm run report:stability` runs it).
 *
 * READ ONLY. Nothing here writes into the game's state: the drives send the game's own inputs, and the rows read the
 * session after each step. The drives are 3.5z's probe's (`docs/research/new-rider/3.5/take-off-stall.ts`) verbatim, its
 * instruments dropped:
 *
 *  * `MODE=tw` — the test wave (`TW=catch|ride`) on the game's own `SurfZoneRunner`, as the probe's catch mode drives it:
 *    the recorded sea restored, the rider placed on the first step (`TEST_WAVE_STARTS`), the cue read from the runner's
 *    status, the pop on its first frame. One ride per process.
 *  * `MODE=organic` — 3.5o–3.5z's organic take-off drive on Canyon B (`SWELL=medium|big`, the Surf screen's sizes through
 *    `physicalSettingsFor`), `SEED`, `PERIODS`: a rider placed prone at the lineup for every wave the probe detects, per
 *    script in `SCRIPTS`. Riders read the water and never push it.
 *
 * Scripts: `<stance>:<steer>` with stance `none|crouch|compress|snap` (held at 1 from `C_AT` = 0.2 s after the stand) and
 * steer `straight|left|right` (±1, +1 the board's left, from `TURN_AT` = 1.0 s for `TURN_FOR` = 1.0 s); `hisway` (3.5z's
 * `cueCTv`: Compress from `C_AT`, the trim at +1 from the stand, released from the step after the first standing frame
 * with vW ≥ `TRIM_SPEED` = 4.4 m/s); `twin` (never pops: the probe's `paddle` on the test wave and `never` on the Canyon).
 *
 * One change to the organic drive: a rider that has stood is not dropped at the trial's `TRIAL` s; it rides to its hold.
 *
 * Rows (JSON lines to `OUT`): `control`, `built` (the requested switches as the config built them, the predictor's
 * weights), `stand`, `f` (each frame from the stand while attached, and the first frame off), `tw` (the twin's speed through
 * the water each frame), `summary`, `done`.
 *
 *   ./node_modules/.bin/rolldown scripts/stability-ride.ts -o dist/scripts/stability-ride.mjs --format esm --platform node
 *   env MODE=tw TW=catch SCRIPT=compress:left EXTRA='&cueLater=on&plantFloor=6' OUT=<f> node --max-old-space-size=3200 dist/scripts/stability-ride.mjs
 *   env MODE=organic SWELL=medium SEED=1 PERIODS=12 SCRIPTS=hisway EXTRA=… OUT=<f> node --max-old-space-size=3200 dist/scripts/stability-ride.mjs
 */
import '../../../../scripts/stability-location';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { TEST_WAVE_STARTS, testWaveOverrides } from '../../../../src/game/testWave';
import { AttachedRider, EDGE_AHEAD_READ } from '../../../../src/physics/AttachedRider';
import { BoardBody as BoardBodyClass } from '../../../../src/physics/BoardBody';
import { BANK_SOURCES, bankLedger } from '../../../../src/physics/bankLedger';
import { HUMAN_ANKLE_DAMPING, HUMAN_ANKLE_STIFFNESS, stanceRoom } from '../../../../src/physics/humanBalance';
import { WOBBLE, wobbleOff } from '../../../../src/physics/wobbleKnobs';
import type { BoardBody } from '../../../../src/physics/BoardBody';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { PredictiveController } from '../../../../src/physics/predictiveBalance';
import { RideSession, type RiderPlacement } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import { wettedShare } from '../../../../src/physics/hullForces';
import { RIDER_PARTS, deckHeight } from '../../../../src/physics/riderPosture';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge, type WaveFrame } from '../../../../src/physics/waveFrame';
import { SURF_ZONE_STEP, SurfZoneRunner, type RideRequest } from '../../../../src/wave/SurfZoneRunner';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';
import { TEST_WAVE, type TestWaveMode } from '../../../../src/wave/testWave';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI;
const STEP = 1 / 60;
const G = 9.81;
const OWNER = '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on';
const MODE = process.env.MODE ?? 'tw';
const EXTRA = process.env.EXTRA ?? '&cueLater=on&plantFloor=6';
const C_AT = Number(process.env.C_AT ?? 0.2);
const TURN_AT = Number(process.env.TURN_AT ?? 1.0);
const TURN_FOR = Number(process.env.TURN_FOR ?? 1.0);
const HOLD = Number(process.env.HOLD ?? 5);
const TRIM_SPEED = Number(process.env.TRIM_SPEED ?? 4.4);
// 3.8c (CF-D): the dip, the held stance let go DIP s before the steer and pressed again DIP_BACK s after it starts.
const DIP = Number(process.env.DIP ?? 0);
const DIP_BACK = Number(process.env.DIP_BACK ?? 0.2);
const OUT = process.env.OUT;
if (OUT) writeFileSync(OUT, '');
// 3.6c: the diagnostic knobs, set before anything is built.
for (const pair of (process.env.KNOBS ?? '').split(',').filter(Boolean)) {
  const [k, v] = pair.split('=');
  if (!(k in WOBBLE)) throw new Error(`unknown knob ${k}`);
  (WOBBLE as Record<string, number>)[k] = Number(v);
}
const KNOBS = { ...WOBBLE, off: wobbleOff() };
const BARE = process.env.BARE === 'on';
const r = (x: number | undefined | null, n = 4): number | null => (typeof x === 'number' && Number.isFinite(x) ? Number(x.toFixed(n)) : null);
const emit = (line: unknown): void => {
  if (OUT) appendFileSync(OUT, `${JSON.stringify(line)}\n`);
  else process.stdout.write(`${JSON.stringify(line)}\n`);
};

// ---------------------------------------------------------------------------------------------------------------
// The scripts.
// ---------------------------------------------------------------------------------------------------------------
type Stance = 'none' | 'crouch' | 'compress' | 'snap';
interface Script { name: string; stance: Stance; steer: number; trim: 'none' | 'release'; twin: boolean; shape: 'step' | 'ramp' | 'in' | 'out'; letGo?: number; pattern?: 'rev' | 'long' }
function parseScript(full: string): Script {
  // 3.6b amendment 0.11: `<script>~ramp|~in|~out`, the steer's shape (the keys' AxisRamp in and out, in only, out only).
  const [name, shape] = full.split('~');
  if (shape !== undefined && !['ramp', 'in', 'out'].includes(shape)) throw new Error(`unknown shape in ${full}`);
  const base = parseScriptBase(name);
  return { ...base, name: full, shape: (shape ?? 'step') as Script['shape'] };
}
function parseScriptBase(name: string): Omit<Script, 'shape'> {
  if (name === 'twin') return { name, stance: 'none', steer: 0, trim: 'none', twin: true };
  if (name === 'hisway') return { name, stance: 'compress', steer: 0, trim: 'release', twin: false };
  if (name === 'hisway:left' || name === 'hisway:right') return { name, stance: 'compress', steer: name.endsWith('left') ? 1 : -1, trim: 'release', twin: false };
  // 3.8o: his way reversed, left first (`hisway:rev`) or right first (`hisway:revR`).
  if (name === 'hisway:rev' || name === 'hisway:revR') return { name, stance: 'compress', steer: name.endsWith('revR') ? -1 : 1, trim: 'release', twin: false, pattern: 'rev' };
  // 3.6c (M7): his way with Compress let go `x` s before the steer (`release0.4:left`), or riding straight (`release0.4`).
  const rel = /^release(0|0\.2|0\.4|0\.6)(?::(left|right))?$/.exec(name);
  if (rel) return { name, stance: 'compress', steer: rel[2] === 'left' ? 1 : rel[2] === 'right' ? -1 : 0, trim: 'release', twin: false, letGo: Number(rel[1]) };
  const [stance, way] = name.split(':');
  if (!['none', 'crouch', 'compress', 'snap'].includes(stance)) throw new Error(`unknown stance in ${name}`);
  // 3.6j: the reversal and the continued turn (left first), deciding nothing.
  if (way === 'rev' || way === 'long') return { name, stance: stance as Stance, steer: 1, trim: 'none', twin: false, pattern: way };
  // 3.8o: the reversal mirrored, right first.
  if (way === 'revR') return { name, stance: stance as Stance, steer: -1, trim: 'none', twin: false, pattern: 'rev' };
  const steer = way === 'straight' ? 0 : way === 'left' ? 1 : way === 'right' ? -1 : Number.NaN;
  if (!Number.isFinite(steer)) throw new Error(`unknown steer in ${name}`);
  return { name, stance: stance as Stance, steer, trim: 'none', twin: false };
}
/** The stance and steer fields a script sends now (only nonzero ones, as the probes send them). */
/** The keys' ramp (`src/game/InputAxes.ts` AxisRamp, RAMP_TIME 0.2 s), per ride, for the shaped steers. */
const RAMP_TIME = 0.2;
const ramps = new WeakMap<object, { v: number }>();
function stanceInput(script: Script, standing: boolean, since: number, held = standing, key?: object, turnFor = TURN_FOR): Record<string, number> {
  const out: Record<string, number> = {};
  const dipped = DIP > 0 && (script.stance === 'compress' || script.stance === 'crouch') && since >= TURN_AT - DIP && since < TURN_AT + DIP_BACK;
  if (script.stance !== 'none' && held && since >= C_AT && !(script.letGo !== undefined && since >= TURN_AT - script.letGo) && !dipped) out[script.stance] = 1;
  const span = script.pattern ? 2 * turnFor : turnFor;
  const sign = script.pattern === 'rev' && since >= TURN_AT + turnFor ? -1 : 1;
  const target = script.steer !== 0 && standing && since >= TURN_AT && since < TURN_AT + span ? sign * script.steer : 0;
  if (script.shape === 'step' || key === undefined) {
    if (target !== 0) out.steer = target;
    return out;
  }
  let ramp = ramps.get(key);
  if (!ramp) { ramp = { v: 0 }; ramps.set(key, ramp); }
  const rising = target !== 0 && (Math.abs(target) > Math.abs(ramp.v) || Math.sign(target) !== Math.sign(ramp.v));
  const eased = script.shape === 'ramp' || (script.shape === 'in' && target !== 0 && rising) || (script.shape === 'out' && !rising);
  if (eased) {
    const step = STEP / RAMP_TIME;
    const gap = target - ramp.v;
    ramp.v = Math.abs(gap) <= step ? target : ramp.v + Math.sign(gap) * step;
  } else ramp.v = target;
  if (ramp.v !== 0) out.steer = ramp.v;
  return out;
}
/** 3.5z's `cueCTv` trim (`take-off-stall.ts` `trimOf`), verbatim for that script. */
const vSample = createWaterSample();
const released = new WeakSet<object>();
function trimOf(script: Script, standing: boolean, since: number, session: RideSession, water: SurfWater): number {
  if (!standing || since < 0 || script.trim !== 'release') return 0;
  if (released.has(session)) return 0;
  if (speedThroughWater(session.board, water, vSample) >= TRIM_SPEED) { released.add(session); return 0; }
  return 1;
}

// ---------------------------------------------------------------------------------------------------------------
// The read-only rows.
// ---------------------------------------------------------------------------------------------------------------
/** M2: substeps whose coupled contact was infeasible (`settleStanding` false), per rider, read through a wrapper. */
const infeasible = new Map<AttachedRider, number>();
{
  const AR = AttachedRider.prototype as Any;
  const settleStanding = AR.settleStanding;
  AR.settleStanding = function (this: AttachedRider, ...a: unknown[]): boolean {
    const ok = settleStanding.apply(this, a) as boolean;
    if (!ok) infeasible.set(this, (infeasible.get(this) ?? 0) + 1);
    return ok;
  };
}
const sample = createWaterSample();
function vThrough(board: BoardBody, water: SurfWater): { vW: number; ux: number; uz: number } {
  const under = water.sampleAt(board.position.x, board.position.y, board.position.z, sample);
  const flowX = under.outsideDomain ? 0 : under.flowX;
  const flowZ = under.outsideDomain ? 0 : under.flowZ;
  const ux = board.velocity.x - flowX;
  const uz = board.velocity.z - flowZ;
  return { vW: Math.hypot(ux, uz), ux, uz };
}
function frameRow(session: RideSession, water: SurfWater, input: Record<string, unknown>): Record<string, unknown> {
  const board = session.board;
  const rd = session.rider as Any;
  const { vW, ux, uz } = vThrough(board, water);
  const W = (board.mass + rd.mass) * G;
  const u = Math.hypot(ux, uz);
  const froth = u > 1e-6 ? ((board.forces as Any).froth.x * ux + (board.forces as Any).froth.z * uz) / u / W : 0;
  const out: Record<string, unknown> = {
    ph: session.phase, at: rd.attached ? 1 : 0, vW: r(vW, 3), vG: r(Math.hypot(board.velocity.x, board.velocity.z), 3),
    crs: r(Math.atan2(board.velocity.x, board.velocity.z) * DEG, 3), yaw: r(board.angularVelocity.y * DEG, 3), fr: r(froth, 4),
    st: input.steer ?? 0, tr: input.trim ?? 0, sc: input.crouch ?? input.compress ?? input.snap ?? 0,
  };
  // 3.9a (2): the balance's fields only on the new surfer (unchanged there).
  if (rd.attached && session.phase === 'standing' && rd.newRider) {
    const lim = rd.balanceLimits;
    const sup = rd.support as { xMin: number; xMax: number; zMin: number; zMax: number };
    const s = rd.human.state;
    const midX = (sup.xMin + sup.xMax) / 2;
    const midZ = (sup.zMin + sup.zMax) / 2;
    const headX = 1 - Math.abs(rd.desiredCop.x - midX) / ((sup.xMax - sup.xMin) / 2);
    const pastZ = Math.max(0, s.along - (sup.zMax - midZ), -s.along - (midZ - sup.zMin));
    const m2 = infeasible.get(session.rider) ?? 0;
    Object.assign(out, {
      res: r(rd.balanceReserve, 5), mg: r(lim.margin, 4), gr: r(lim.grip, 4), kn: r(lim.knee, 4), lim: lim.limit,
      m1: headX <= 0 ? 1 : 0, m2: m2 > 0 ? 1 : 0, m3: s.beyond ? 1 : 0, mf: pastZ > 0 ? 1 : 0,
      ...(lim.posture !== undefined ? { ps: r(lim.posture, 4), fl: r(lim.flight, 4) } : {}),
    });
  }
  if (!rd.attached && rd.fallTest !== undefined) out.ft = rd.fallTest;
  infeasible.set(session.rider, 0);
  return out;
}
const PROBE = (process.env.PROBE ?? 'on') !== 'off';
// 3.8o: the `p` row only on request (the ledger itself stays on, as 3.8l's).
const PITCH = process.env.PITCH === 'on';
if (PROBE) {
  (BoardBodyClass as Any).yawLedger = true;
  (BoardBodyClass as Any).rollLedger = true;
  // 3.6c (M1): the yaw ledger booked closed (`yawLedgerClosed`); `duplicate` carries what the shipped one adds.
  (BoardBodyClass as Any).yawLedgerClosed = true;
  // 3.8l: the pitch ledger, both views (read only).
  (BoardBodyClass as Any).pitchLedger = true;
  bankLedger.on = true;
  bankLedger.pitch = true;
}
/**
 * 3.6c: per-step sums over the substeps, read in a wrapper of `finish` (which runs once a substep after the board has
 * moved): the twist joint's active work −τ_a θ̇_t h (J; τ_a `twistBody.active`, θ̇_t the twist's rate after the solve),
 * the passive spring's and damper's (−kθ θ̇ h, −cθ̇² h), and the twist's reaction on the board, τ_b about the leg's line
 * projected on the world's up, as an angular impulse (N·m·s). Read only: the wrapper calls the original and reads.
 */
interface Sums { wAct: number; wK: number; wC: number; jTw: number; h: number; n: number }
const sums = new Map<AttachedRider, Sums>();
{
  const AR = AttachedRider.prototype as Any;
  const finish = AR.finish;
  AR.finish = function (this: Any, h: number, board: Any): unknown {
    const tb = this.twistBody;
    const coupled = PROBE && tb.coupled && tb.inertia > 0;
    const active = tb.active;
    const angle0 = tb.angle;
    const out = finish.call(this, h, board);
    if (coupled) {
      let m = sums.get(this);
      if (!m) { m = { wAct: 0, wK: 0, wC: 0, jTw: 0, h: 0, n: 0 }; sums.set(this, m); }
      const rate = tb.rate;
      const mid = (angle0 + tb.angle) / 2;
      m.wAct += -active * rate * h;
      m.wK += -this.twistStiffness * mid * rate * h;
      m.wC += -this.twistDamping * rate * rate * h;
      m.jTw += tb.torque * this.up.y * h;
      m.h += h;
      m.n += 1;
    }
    return out;
  };
}
const qc = new Vector3();
/** 3.6c's read-only `w` row (README §0.3): the closed yaw ledger, the roll ledger, the twist, the leg, the ankle, the capture point, the depths. */
function wobbleRow(session: RideSession, step: number): Record<string, unknown> | null {
  if (!PROBE) return null;
  const rd = session.rider as Any;
  const board = session.board as Any;
  if (!rd.attached || session.phase !== 'standing' || !rd.newRider) { sums.delete(session.rider); return null; }
  const y = board.yaw, q = board.roll;
  const tb = rd.twistBody;
  const leg = rd.leg;
  const s = rd.human.state;
  const sup = rd.support as { xMin: number; xMax: number };
  const along = qc.set(0, 0, 1).applyQuaternion(board.orientation);
  const p = board.angularVelocity.dot(along);
  const m = sums.get(session.rider) ?? { wAct: 0, wK: 0, wC: 0, jTw: 0, h: 0, n: 0 };
  sums.delete(session.rider);
  const held = Math.max(0, rd.heldDepth ?? 0);
  const yd = rd.yawDepth as number;
  const inv = qa.copy(board.velocity);
  const local = inv.applyQuaternion(board.orientation.clone().invert());
  const pf = rd.pairFelt as Vector3;
  return {
    yB: r(y.buoyancy, 3), yP: r(y.pressure, 3), yAm: r(y.addedMass, 3), yRad: r(y.radiation, 3), yFr: r(y.friction, 3), yBed: r(y.bed, 3),
    yFin: r(y.fins, 3), yRail: r(y.rails, 3), yFro: r(y.froth, 3), ySuc: r(y.suction, 3), yGy: r(y.gyro, 3), yRid: r(y.rider, 3), yTot: r(y.total, 3), yDup: r(y.duplicate, 3),
    qB: r(q.buoyancy, 3), qP: r(q.pressure, 3), qAm: r(q.addedMass, 3), qRad: r(q.radiation, 3), qFr: r(q.friction, 3), qBed: r(q.bed, 3),
    qFin: r(q.fins, 3), qRail: r(q.rails, 3), qFro: r(q.froth, 3), qSuc: r(q.suction, 3), qGy: r(q.gyro, 3), qRid: r(q.rider, 3), qTot: r(q.total, 3),
    p: r(p, 5), om: r(board.angularVelocity.y, 5), uy: r(rd.up.y, 5), turn: r(rd.up.dot(board.angularVelocity), 5),
    twA: r(tb.angle, 5), twR: r(tb.rate, 5), twAct: r(tb.active, 4), twT: r(tb.torque, 4), twU: r(tb.upper, 5), twI: r(tb.inertia, 4), held: r(rd.heldTwist, 4),
    low: r(rd.yawInertia - tb.beta, 4), grip: r(0.9 * Math.max(0, rd.legLoad) * 0.315, 3),
    wAct: r(m.wAct, 6), wK: r(m.wK, 6), wC: r(m.wC, 6), jTw: r(m.jTw, 6), sH: r(m.h, 6), sN: m.n,
    lr: r(leg.rest, 5), le: r(leg.extension, 5), lv: r(leg.rate, 5), lf: r(leg.force, 2), lL: r(rd.legLoad, 2), lk: r(rd.legStiffness, 1), lrr: r(rd.restRate, 5), lh: r(leg.height, 4),
    aT: r(rd.ankleTorque, 3), aRest: r(rd.ankleRest, 5), ank: r(rd.bank.angle, 5), swT: r(rd.swingTorque, 3), sw: r(rd.swing.angle, 5),
    cA: r(s.across, 5), cPA: r(s.pointAcross, 5), cSA: r(s.speedAcross, 5), cTA: r(s.tiltAcross, 5), cOA: r(s.offsetAcross, 5), cFA: r(s.feltAcross, 5),
    cH: r(s.height, 4), cW: r(s.omega, 4), cR: r(s.reach, 5), cM: r(s.margin, 5), cT: s.toward, cHalf: r((sup.xMax - sup.xMin) / 2, 5), cPast: r(s.pastAcross, 5),
    cAl: r(s.along, 5), bey: s.beyond ? 1 : 0, wp: s.weightPast ? 1 : 0, fz: rd.human.frozen ? 1 : 0,
    hd: r(held, 4), yd: r(yd, 4), kt: r(stanceRoom(held, rd.stanceReach).kneeTravel, 4), ktY: r(stanceRoom(yd, rd.stanceReach).kneeTravel, 4), kn: r(rd.human.knees, 4),
    vx: r(local.x, 4), vz: r(local.z, 4), pfX: r(pf.x, 4), pfY: r(pf.y, 4), pfZ: r(pf.z, 4), ffin: r(board.forces.fins.length(), 2), nS: rd.predictor?.senses?.length ?? null, step,
    copX: r(rd.contact.centreOfPressure.x, 5), lLen: r(rd.legLength, 5),
  };
}
const qa = new Vector3();
const qb = new Vector3();
/** 3.6j: whether the ankle's rest command sits at its bound (`predictiveBank`'s clamp: the range one way, the rail's bite the other). */
function atRange(wanted: number, rail: number, range: number, room: number): number {
  const lo = rail > 0 ? -room : -range;
  const hi = rail > 0 ? range : room;
  return wanted <= lo + 1e-9 || wanted >= hi - 1e-9 ? 1 : 0;
}
/** 3.6b's read-only onset row (README §0.3): everything in the rider's own signs except where noted. */
function onsetRow(session: RideSession): Record<string, unknown> | null {
  if (!PROBE) return null;
  const rd = session.rider as Any;
  const board = session.board as Any;
  if (!rd.attached || session.phase !== 'standing' || !rd.newRider) return null;
  const side = qa.set(1, 0, 0).applyQuaternion(rd.heading);
  const up = qb.set(0, 1, 0).applyQuaternion(board.orientation);
  const roll = Math.atan2(up.dot(side), up.y);
  const wu = rd.waterUp as Vector3;
  const rail = roll - Math.atan2(wu.dot(side), wu.y);
  const fwd = qa.set(0, 0, 1).applyQuaternion(board.orientation);
  const hdg = Math.atan2(fwd.x, fwd.z);
  const pr = rd.predictor;
  const ref = pr?.reference?.x ?? [];
  const xh = pr?.predicted ?? [];
  const lp = rd.leanProbe ?? {};
  const tb = rd.twistBody ?? {};
  const y = board.yaw, rl = board.roll;
  const depth = Math.max(0, rd.heldDepth ?? 0);
  return {
    hdg: r(hdg * DEG, 3), roll: r(roll * DEG, 3), rail: r(rail * DEG, 3), bank: r(rd.bank.angle * DEG, 3), bankRate: r(rd.bank.rate * DEG, 2),
    ask: r(rd.leanAsked * DEG, 3), cap: r(lp.cap * DEG, 3), want: r(lp.want * DEG, 3), vS: r(lp.speedThrough, 3), pl: lp.planing,
    aRaw: r(rd.heldAnkleRaw, 5), aRest: r(rd.ankleRest, 5), aRoom: r(rd.ankleRoom, 5), aBite: r(rd.ankleBite, 5),
    sw: r(rd.swing.angle, 4), swR: r(rd.swing.rate, 3), swT: r(rd.swingTorque, 2), hip: r(stanceRoom(depth, rd.stanceReach).hipRange, 3),
    tw: r(rd.heldTwist, 3), twA: r(tb.angle, 4), twAct: r(tb.active, 3),
    rRoll: r(-(ref[0] ?? NaN) * DEG, 3), rBank: r(-(ref[2] ?? NaN) * DEG, 3), rYaw: r(-(ref[4] ?? NaN) * DEG, 3),
    rRollR: r(-(ref[1] ?? NaN) * DEG, 3), rBankR: r(-(ref[3] ?? NaN) * DEG, 3), eOn: rd.entryOn ? 1 : 0, plOn: pr?.plan?.on ? 1 : 0,
    uA: r(pr?.sent?.[0], 5), uT: r(pr?.sent?.[1], 3),
    pRoll: r(-(xh[0] ?? NaN) * DEG, 3), pBank: r(-(xh[2] ?? NaN) * DEG, 3), pYaw: r(-(xh[4] ?? NaN) * DEG, 3),
    sRail: r(rd.schedRail * DEG, 3), dep: r(depth, 4), yd: r(rd.yawDepth, 4),
    fL: r(rd.feltLean * DEG, 3), fLs: r(-(pr?.feltSensed ?? 0) * DEG, 3), tA: r(rd.tiltAsked * DEG, 3), tR: r((roll - rd.bank.angle) * DEG, 3),
    uRaw: r(pr?.raw?.[0], 5), aSat: atRange(rd.heldAnkleRaw - (rd.anklePlumb ?? 0) * roll, rail, rd.ankleRoom, rd.ankleBite), frOn: pr?.freeOn ? 1 : 0,
    yRails: r(y.rails, 2), yFins: r(y.fins, 2), yPress: r(y.pressure, 2), yRider: r(y.rider, 2), yTot: r(y.total, 2), yFr: r(y.friction, 2), yAm: r(y.addedMass, 2),
    rRails: r(rl.rails, 2), rFins: r(rl.fins, 2), rPress: r(rl.pressure, 2), rRider: r(rl.rider, 2), rTot: r(rl.total, 2), rBuoy: r(rl.buoyancy, 2),
    asF: r(rd.assistForce.length(), 3), loF: r(rd.leanOutForce.length(), 3), cyF: r(rd.carryForce?.length?.() ?? 0, 3),
    // 3.8d: the lean in metres (k, the added lean and the lean sent to the balance, deg, the rider's sign; k 1 and 0s off)
    // and the dip's clock (s, −1 idle).
    mK: r(rd.metresProbe?.k ?? 1, 4), mX: r((rd.metresProbe?.extra ?? 0) * DEG, 3), mS: r((rd.metresProbe?.sent ?? 0) * DEG, 3), dC: r(rd.dipClock ?? -1, 3),
    // 3.8e: the edge (on, the roll and the moment toward the steer as the balance predicts them, the cut; 0 off) and, on every
    // ride, the balance's predicted moment in the rider's sign (the model's ankle torque, negated).
    edOn: rd.edgeProbe?.on ?? 0, edR: r((rd.edgeProbe?.roll ?? 0) * DEG, 3), edM: r(rd.edgeProbe?.moment ?? 0, 2), edC: r((rd.edgeProbe?.cut ?? 0) * DEG, 3),
    pM: r(-(HUMAN_ANKLE_STIFFNESS * ((xh[2] ?? 0) - (xh[0] ?? 0) - (xh[8] ?? 0)) + HUMAN_ANKLE_DAMPING * ((xh[3] ?? 0) - (xh[1] ?? 0))), 2),
    // 3.8g: the read-out of the key ahead (only with KNOBS=edgeReadout=1; 0 otherwise), the rider's sign.
    aOn: rd.aheadProbe?.on ?? 0,
    // 3.8p: the board-first read-out, only on a rider with the switch (no field otherwise).
    ...(rd.boardFirst ? { bf: { on: rd.boardFirstProbe.on, ft: rd.boardFirstProbe.ft, pc: rd.boardFirstProbe.pc, tk: rd.boardFirstProbe.tk, sd: rd.boardFirstProbe.sd, fy: r(rd.boardFirstProbe.fy * DEG, 2), fa: r(rd.boardFirstProbe.fa * DEG, 2), end: rd.boardFirstProbe.end, n: rd.boardFirstProbe.n } } : {}),
    // 3.8r: the reverse dip's read-out, only on a rider with the switch (no field otherwise).
    ...(rd.reverseDip ? { rv: { n: rd.reverseDipProbe.n, sd: rd.reverseDipProbe.sd, sh: r(rd.reverseDipProbe.sh, 4), low: r(rd.reverseDipProbe.low, 4), tg: r(rd.reverseDipProbe.tg, 4), up: rd.reverseDipProbe.up, pc: rd.reverseDipProbe.pc } } : {}),
    // 3.8u: the entry's read-out, only on a rider with the switch (no field otherwise).
    ...(rd.entryPace ? { ep: { n: rd.entryPaceProbe.n, sh: r(rd.entryPaceProbe.sh, 4), low: r(rd.entryPaceProbe.low, 4), tg: r(rd.entryPaceProbe.tg, 4), pc: rd.entryPaceProbe.pc } } : {}),
    ...(rd.aheadProbe?.on ? Object.fromEntries(EDGE_AHEAD_READ.flatMap((t, i) => [[`aR${Math.round(t * 100)}`, r(rd.aheadProbe.roll[i] * DEG, 3)], [`aM${Math.round(t * 100)}`, r(rd.aheadProbe.moment[i], 2)]])) : {}),
  };
}

// ---------------------------------------------------------------------------------------------------------------
// 3.8h: the balance's tick, read (a wrapper that calls the original with its own arguments, then reads).
// ---------------------------------------------------------------------------------------------------------------
/** The forward run's horizons, ticks (CONTROL_STEP = 1/60 s): 0.10, 0.15, 0.20, 0.25 s. */
const AHEAD_TICKS = [6, 9, 12, 15];
interface TickRead { speed: number; depth: number; bank: number; twist: number; limA: number; limT: number; rail: number; raw: number[]; sent: number[]; p: number[]; ok: boolean; x: number[][] }
const tickReads = new WeakMap<object, TickRead>();
if (PROBE) {
  const PC = PredictiveController.prototype as Any;
  const tick = PC.tick;
  PC.tick = function (this: Any, ...args: unknown[]): unknown {
    // `keepDesign` only copies the tick's model, gains and clamps for `ahead` (3.8g); nothing the tick reads.
    this.keepDesign = true;
    const u = tick.apply(this, args) as number[];
    const [, speed, depth, bank, twist, limits, rail] = args as [unknown, number, number, number, number, { ankle: number; twist: number }, number | undefined];
    const x: number[][] = AHEAD_TICKS.map(() => []);
    const ok = this.ahead(bank, twist, AHEAD_TICKS, x) as boolean;
    const xh = this.predicted as number[];
    tickReads.set(this, {
      speed, depth, bank, twist, limA: limits.ankle, limT: limits.twist, rail: rail ?? 0, raw: [this.raw[0], this.raw[1]], sent: [u[0], u[1]],
      p: [xh[0], xh[2], xh[4]], ok, x,
    });
    return u;
  };
}

// ---------------------------------------------------------------------------------------------------------------
// 3.8j: the hollow, the tail, the deck and the legs, read only (the `b` row's added columns).
// ---------------------------------------------------------------------------------------------------------------
/** `AttachedRider`'s own sphere law (`submergedFraction`, not exported): the share of a sphere `depth` under its centre. */
function sphereWet(depth: number, radius: number): number {
  if (depth <= -radius) return 0;
  if (depth >= radius) return 1;
  const wet = depth + radius;
  return (wet * wet * (3 * radius - wet)) / (4 * radius * radius * radius);
}
const hSample = createWaterSample();
const hPart = new Vector3();
const hLocal = new Vector3();
const hDeck = new Vector3();
const hUp = new Vector3();
/** A leg's wet share as `waterForces` and `applyWater` take it, rebuilt at the step's end (slot `i`). */
function legWet(rd: Any, board: Any, water: SurfWater, i: number): (number | null)[] {
  const frame = rd.upright ? rd.bodyFrame : board.orientation;
  hPart.set(rd.parts[i * 3], rd.parts[i * 3 + 1], rd.parts[i * 3 + 2]).sub(rd.localCenter).applyQuaternion(frame);
  hPart.add(rd.position).addScaledVector(rd.up, rd.legFold(i));
  const radius = Math.cbrt((3 * rd.partVolumes[i]) / (4 * Math.PI));
  const local = board.toLocal(hPart, hLocal);
  const z = local.z;
  const s = water.sampleAt(hPart.x, hPart.y, hPart.z, hSample);
  if (!s.wet || s.outsideDomain) return [0, 0, null, r(z, 3), 0];
  const bottom = Math.min(s.surfaceY, s.waterFloorY ?? -Infinity);
  const wet0 = sphereWet(s.surfaceY - hPart.y, radius) - (Number.isFinite(bottom) ? sphereWet(bottom - hPart.y, radius) : 0);
  let wet = wet0;
  let share: number | null = null;
  let over = 0;
  const shape = board.shape;
  const half = shape.curves.width(Math.min(1, Math.max(0, z / shape.length + 0.5))) / 2;
  if (rd.upright && board.hollowOpen && Math.abs(z) < shape.length / 2 && Math.abs(local.x) <= half) {
    over = 1;
    hUp.set(0, 1, 0).applyQuaternion(board.orientation);
    const deck = board.toWorld(local.setY(deckHeight(shape, z)), hDeck);
    const hollowY = deck.y - ((hPart.x - deck.x) * hUp.x + (hPart.z - deck.z) * hUp.z) / hUp.y;
    if (wet > 0 && s.surfaceY > hollowY) {
      share = board.hollowWetAt(z, s.surfaceY - hollowY, s) as number;
      if (share < 1) wet = share * wet + (1 - share) * sphereWet(hollowY - hPart.y, radius);
    }
  }
  return [r(wet0, 4), r(wet, 4), share === null ? null : r(share, 4), r(z, 3), over];
}
function hollowColumns(rd: Any, board: Any, water: SurfWater): Record<string, unknown> {
  let mask = 0;
  const vent = board.hollowVent as Uint8Array;
  for (let s = 0; s < vent.length; s += 1) if (vent[s]) mask |= 1 << s;
  const tail = board.tailDepth() as number;
  const along = board.alongFlow as number;
  let area = 0;
  let wetArea = 0;
  for (let k = 0; k < board.count; k += 1) {
    const depth = board.deckDepth(k) as number;
    const under = board.area[k] * wettedShare(depth);
    if (!(under > 0)) continue;
    area += under;
    wetArea += under * (board.hollowOpen ? board.hollowWetAt(board.alongBoard[k], depth, board.samples[k]) : 1);
  }
  const step = (from: number, to: number): Vector3 => {
    const f = new Vector3();
    for (let k = from; k < to; k += 1) f.add(new Vector3(rd.reaction[k * 3], rd.reaction[k * 3 + 1], rd.reaction[k * 3 + 2]));
    return f.multiplyScalar(1 / STEP);
  };
  return {
    hO: board.hollowOpen ? 1 : 0, hM: mask, hE: board.hollowOpen ? r(board.hollowEntry, 3) : null, hV: r(board.hollowSpeed, 3),
    tD: Number.isFinite(tail) ? r(tail, 4) : null, tF: Number.isFinite(tail) && tail > 0 ? r(along / Math.sqrt(G * tail), 3) : null, tO: board.hollowTailOpen ? 1 : 0,
    dA: r(area, 5), dW: r(wetArea, 5),
    Fleg: v3(step(5, 7)), Fbod: v3(step(0, 7)), Fhd: v3(step(7, 9)),
    L5: legWet(rd, board, water, 5), L6: legWet(rd, board, water, 6),
  };
}

// ---------------------------------------------------------------------------------------------------------------
// 3.8h: the `b` row (the speed's budget and the wave frame), read only.
// ---------------------------------------------------------------------------------------------------------------
const bSample = createWaterSample();
const bf = new Vector3();
const bu = new Vector3();
const v3 = (v: { x: number; y: number; z: number }, n = 2): (number | null)[] => [r(v.x, n), r(v.y, n), r(v.z, n)];
function budgetRow(session: RideSession, water: SurfWater, frame: WaveFrame | undefined): Record<string, unknown> | null {
  if (!PROBE) return null;
  const rd = session.rider as Any;
  const board = session.board as Any;
  if (!rd.attached || session.phase !== 'standing' || !rd.newRider) return null;
  const under = water.sampleAt(board.position.x, board.position.y, board.position.z, bSample);
  const out = under.outsideDomain;
  const F = board.forces;
  bf.set(0, 0, 1).applyQuaternion(board.orientation);
  bu.set(0, 1, 0).applyQuaternion(board.orientation);
  const k = rd.predictor ? tickReads.get(rd.predictor) : undefined;
  const row: Record<string, unknown> = {};
  if (frame) {
    Object.assign(row, {
      fv: frame.valid ? 1 : 0, aoc: r(frame.aheadOfCrest, 3), cs: r(frame.crestSpeed, 3), fh: r(frame.faceHeight, 3), ff: r(frame.faceFraction, 4),
      cb: r(frame.crestBreaking, 3), cd: Number.isFinite(frame.curlDistance) ? r(frame.curlDistance, 2) : -1, vSh: r(frame.speedShoreward, 3),
      vAl: r(frame.speedAlongCrest, 3), dX: r(frame.directionX, 4), dZ: r(frame.directionZ, 4),
    });
  }
  Object.assign(row, {
    vb: v3(board.velocity, 4), vr: v3(rd.velocity, 4), w: out ? [0, 0, 0] : [r(under.flowX, 4), r(under.flowY, 4), r(under.flowZ, 4)],
    sl: [r(under.slopeX, 5), r(under.slopeZ, 5)], sy: r(under.surfaceY - board.position.y, 4), brk: r(under.breaking, 3), vfr: r(under.voidFraction ?? 0, 3),
    bf: v3(bf, 5), bu: v3(bu, 5), wet: r(board.wettedArea, 4), mb: r(board.mass, 4), mr: r(rd.mass, 4),
    Fb: v3(F.buoyancy), Fp: v3(F.pressure), Fam: v3(F.addedMass), Frad: v3(F.radiation), Ffr: v3(F.friction), Fbed: v3(F.bed),
    Ffin: v3(F.fins), Frl: v3(F.rails), Ffro: v3(F.froth), Fsuc: v3(F.suction), Frw: v3(rd.waterForce),
  });
  // 3.8j: the hollow, the tail, the deck and the legs (read only).
  Object.assign(row, hollowColumns(rd, board, water));
  if (k) {
    Object.assign(row, {
      kSp: r(k.speed, 3), kDep: r(k.depth, 4), kLean: r(-k.bank * DEG, 3), kTw: r(-k.twist, 3), kLimA: r(k.limA, 5), kLimT: r(k.limT, 3), kRail: r(k.rail * DEG, 3),
      kRaw: [r(k.raw[0], 5), r(k.raw[1], 3)], kSent: [r(k.sent[0], 5), r(k.sent[1], 3)],
      kP: [r(-k.p[0] * DEG, 3), r(-k.p[1] * DEG, 3), r(-k.p[2] * DEG, 3)], kAt: k.ok ? 1 : 0,
      kR: k.x.map((x) => r(-x[0] * DEG, 3)), kB: k.x.map((x) => r(-x[2] * DEG, 3)), kY: k.x.map((x) => r(-x[4] * DEG, 3)),
    });
  }
  return row;
}

/** The switches the address asks for, as the config built them (`canyonWaves=true` is `canyonBed: 'b'`). */
function printedSwitches(search: string, config: Record<string, unknown>): Record<string, { asked: string; built: string | null }> {
  const out: Record<string, { asked: string; built: string | null }> = {};
  for (const [k, v] of new URLSearchParams(search)) {
    const built = k === 'canyonWaves' ? (config.canyonBed === 'b' ? 'true' : String(config.canyonBed ?? null)) : config[k] === undefined || config[k] === null ? null : String(config[k]);
    out[k] = { asked: v, built };
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// MODE=tw: the test wave, one ride per process (3.5z's catch mode).
// ---------------------------------------------------------------------------------------------------------------
function testWaveMode(): void {
  const TW = (process.env.TW ?? 'catch') as TestWaveMode;
  const script = parseScript(process.env.SCRIPT ?? 'none:straight');
  const SECONDS = Number(process.env.SECONDS ?? (TW === 'catch' ? 12 : 8));
  const search = `${OWNER}&testWave=${TW}${EXTRA}`;
  (globalThis as { location?: { search: string } }).location = { search };
  const settings = { ...physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), tide: 0, windSpeed: 0 };
  const config = surfZoneConfigFor(settings, TEST_WAVE.seed, false, testWaveOverrides(TW, undefined)) as SurfZoneConfig & Record<string, unknown>;
  const wall = Date.now();
  const runner = new SurfZoneRunner(config, { rider: true });
  const { simulation } = runner;
  const start = simulation.exportState();
  const session = runner.session!;
  emit({ kind: 'control', mode: 'tw', knobs: KNOBS, tw: TW, script: script.name, search, seaTime: simulation.seaTime, spinUp: (Date.now() - wall) / 1000, cAt: C_AT, turnAt: TURN_AT, turnFor: TURN_FOR, hold: HOLD, trimSpeed: TRIM_SPEED });
  emit({ kind: 'built', switches: printedSwitches(search, config) });
  simulation.importState(start);
  runner.invalidateTubeApproach();
  const placement: RiderPlacement = TEST_WAVE_STARTS[TW].placement;
  const seaAt0 = simulation.seaTime;
  let cueAt = Number.NaN, standAt = Number.NaN, fellAt = Number.NaN, passedAt = Number.NaN;
  let popped = false;
  let weights = false;
  const total = Math.round(SECONDS / SURF_ZONE_STEP);
  for (let step = 0; step < total; step += 1) {
    const t = (step + 1) * SURF_ZONE_STEP;
    const st0 = runner.status().ride;
    const lying = st0 ? st0.phase === 'prone' : true;
    const cue = st0?.cue ?? false;
    if (TW === 'catch' && lying && cue && Number.isNaN(cueAt) && step > 0) cueAt = t - SURF_ZONE_STEP;
    const popUp = TW === 'catch' && !script.twin && !popped && !Number.isNaN(cueAt);
    if (popUp) popped = true;
    const since = Number.isNaN(standAt) ? -1 : t - standAt;
    const standing = session.phase === 'standing';
    // The probe's catch mode holds the stance from C_AT after the stand whatever the phase; the steer needs 'standing'.
    const stance = stanceInput(script, standing, since, !Number.isNaN(standAt), session);
    const trim = trimOf(script, standing, since, session, runner.water);
    const steer = stance.steer ?? 0;
    delete stance.steer;
    const request: RideRequest = {
      paddle: TW === 'catch' && lying && !popped, popUp, steer, retry: false, ...stance, ...(trim ? { trim } : {}),
      ...(step === 0 ? { place: placement } : {}),
    };
    runner.advance(1, request);
    const st = runner.status().ride!;
    if (st.phase === 'standing' && Number.isNaN(standAt)) {
      standAt = t;
      emit({ kind: 'stand', t: r(t), sea: r(seaAt0 + t), refusal: (session.rider as Any).popUpReport.refusal ?? null });
    }
    if (!weights && st.phase === 'standing') {
      weights = true;
      const w = (session.rider as Any).predictor?.weights;
      emit({ kind: 'weights', plantFloor: w?.plantFloor ?? null, plantSpeed: w?.plantSpeed ?? null, weights: w ?? null });
    }
    if (st.phase === 'fallen' && Number.isNaN(fellAt)) fellAt = t;
    const wf = st.wave;
    if (script.twin) {
      if (Number.isNaN(passedAt) && !Number.isNaN(cueAt) && wf.valid && wf.aheadOfCrest < -1.5) passedAt = t;
      if (session.rider.attached) emit({ kind: 'tw', t: r(t), ph: session.phase, vW: r(vThrough(session.board, runner.water).vW, 3) });
      if (!Number.isNaN(passedAt) && t > passedAt + 1) break;
      continue;
    }
    if (!Number.isNaN(standAt) && (session.rider.attached || !Number.isNaN(fellAt))) {
      emit({ kind: 'f', t: r(t), tS: r(t - standAt), ...frameRow(session, runner.water, request as unknown as Record<string, unknown>) });
      const o = onsetRow(session);
      if (o) emit({ kind: 'o', tS: r(t - standAt), ...o });
      const w = wobbleRow(session, step);
      if (w) emit({ kind: 'w', tS: r(t - standAt), ...w });
    }
    if (!Number.isNaN(fellAt)) break;
    if (!Number.isNaN(standAt) && t - standAt >= HOLD) break;
  }
  emit({
    kind: 'summary', mode: 'tw', tw: TW, script: script.name, cue: r(cueAt), stand: r(standAt), standSea: Number.isNaN(standAt) ? null : r(seaAt0 + standAt), fell: r(fellAt),
    fellAfterStand: !Number.isNaN(fellAt) && !Number.isNaN(standAt) ? r(fellAt - standAt) : null, cause: runner.status().ride?.separation ?? null,
  });
  emit({ kind: 'done', seconds: (Date.now() - wall) / 1000 });
}

// ---------------------------------------------------------------------------------------------------------------
// 3.8l: the `p` row (the pitch ledger), read only, right after the step.
// ---------------------------------------------------------------------------------------------------------------
function pitchRow(session: RideSession): Record<string, unknown> | null {
  if (!PROBE) return null;
  const rd = session.rider as Any;
  const board = session.board as Any;
  if (!rd.attached || session.phase !== 'standing' || !rd.newRider) return null;
  const q = board.pitch;
  const c = board.pitchCentres;
  const pm: Record<string, number | null> = {};
  const pa: Record<string, number | null> = {};
  for (const key of BANK_SOURCES) {
    if (bankLedger.pitchMoment[key] !== 0) pm[key] = r(bankLedger.pitchMoment[key], 2);
    if (bankLedger.pitchAccel[key] !== 0) pa[key] = r(bankLedger.pitchAccel[key], 3);
  }
  const n = (x: number, d: number) => (Number.isFinite(x) ? r(x, d) : null);
  return {
    mB: r(q.buoyancy, 2), mP: r(q.pressure, 2), mAm: r(q.addedMass, 2), mRad: r(q.radiation, 2), mFr: r(q.friction, 2), mBed: r(q.bed, 2),
    mFin: r(q.fins, 2), mRl: r(q.rails, 2), mFro: r(q.froth, 2), mSuc: r(q.suction, 2), mGy: r(q.gyro, 3), mTot: r(q.total, 3),
    mRid: r(q.rider, 2), mFt: r(q.feet, 2), mHip: r(q.hip, 2), mCpl: r(q.couples, 2),
    L: r(c.lift, 1), Lz: n(c.liftAt, 4), B: r(c.buoy, 1), Bz: n(c.buoyAt, 4), N: r(c.feet, 1), Nz: n(c.feetAt, 4), S: r(c.shear, 1),
    Cz: n(c.body, 4), Gz: n(c.line, 4), Sz: n(c.base, 4), A: r(c.wetArea, 4), Lw: r(c.wetLength, 4), wA: n(c.wetAft, 4), wF: n(c.wetFore, 4), at: n(c.attack, 3), ap: c.apart,
    pm, pa, pmT: r(bankLedger.pitchMomentTotal, 2), paT: r(bankLedger.pitchAccelTotal, 3), pcl: bankLedger.pitchClosure, psp: bankLedger.pitchSplit, pst: bankLedger.steps,
    ...(PLACE ? placeOf(rd, board) : {}),
  };
}
// 3.8y: the rider's place in the board's frame (read only; REGISTRATION.md §3).
const PLACE = process.env.PLACE === 'on';
function placeOf(rd: Any, board: Any): Record<string, unknown> {
  const x = rd.position as Vector3;
  const c = board.centerOfMass as Vector3;
  const q = board.orientation;
  const along = board.alongOf(x) as number;
  const fwd = new Vector3(0, 0, 1).applyQuaternion(q);
  return {
    hC: r(board.heightOf(x) - deckHeight(board.shape, along), 5), Lb: board.shape.length,
    xr: [r(x.x, 6), r(x.y, 6), r(x.z, 6)], xc: [r(c.x, 6), r(c.y, 6), r(c.z, 6)], q: [r(q.x, 8), r(q.y, 8), r(q.z, 8), r(q.w, 8)],
    scz: r(board.shape.centerOfMass.z, 6), trm: r(rd.trim, 4), pit: r(Math.asin(Math.max(-1, Math.min(1, fwd.y))) * DEG, 3),
  };
}

// ---------------------------------------------------------------------------------------------------------------
// 3.8o: the `r` row (the bank ledger's roll views), read only, right after the step.
// ---------------------------------------------------------------------------------------------------------------
function rollRow(session: RideSession): Record<string, unknown> | null {
  if (!PROBE) return null;
  const rd = session.rider as Any;
  if (!rd.attached || session.phase !== 'standing' || !rd.newRider) return null;
  const L = bankLedger as Any;
  const pick = (src: Record<string, number>, n: number): Record<string, number | null> => {
    const out: Record<string, number | null> = {};
    for (const key of BANK_SOURCES) if (src[key] !== 0) out[key] = r(src[key], n);
    return out;
  };
  return {
    own: pick(L.own, 3), dk: pick(L.deck, 3), bm: pick(L.moment, 2), brd: pick(L.boardMoment, 2),
    ownT: r(L.ownTotal, 3), dkT: r(L.deckTotal, 3), bmT: r(L.momentTotal, 2), brdT: r(L.boardMomentTotal, 2), diag: r(L.diagonal, 2), cpl: r(L.coupling, 2),
    cl: L.closure, sp: L.split, rs: L.residual, st: L.steps, apt: L.apart, rdp: r(L.rollDeckPer, 6), bh: r(L.bodyHeld, 3),
  };
}


// ---------------------------------------------------------------------------------------------------------------
// 3.9a (3): the `s` row (the speeds, the wave frame and the forces along the path), read only, every variant.
// ---------------------------------------------------------------------------------------------------------------
const SPEED = (process.env.SPEED ?? 'on') !== 'off';
const sSample = createWaterSample();
const keepCells = new Int32Array(4);
const keepWeights = new Float64Array(4);
/**
 * The depth-averaged current at (x, z): Σ weight·qx/h over the sample's four solver cells, as `PhysicalSurfWater.sampleAt`
 * forms its `u` before the vertical profile (`horizontal`) and the lens. The sampler's own scratch (`cells`, `weights`) is
 * saved and restored around the call, so nothing it holds changes. Null outside the solver's domain.
 */
function meanCurrent(phys: Any, x: number, z: number): [number, number] | null {
  if (phys.outside(x, z)) return null;
  keepCells.set(phys.cells);
  keepWeights.set(phys.weights);
  phys.cellWeights(x, z);
  const { h, qx, qz } = phys.solver;
  let u = 0;
  let w = 0;
  for (let c = 0; c < 4; c += 1) {
    const i = phys.cells[c];
    if (h[i] <= 0.01) continue;
    u += (phys.weights[c] * qx[i]) / h[i];
    w += (phys.weights[c] * qz[i]) / h[i];
  }
  phys.cells.set(keepCells);
  phys.weights.set(keepWeights);
  return [u, w];
}
/** 3.9g: today's water (`flowW` off) over the same simulation, when the sea's address has `?flowW=kinematic`. */
let twinWater: PhysicalSurfWater | undefined;
const twinSample = createWaterSample();
const sAxis = new Vector3();
function twinFlowY(phys: Any, p: Vector3): number {
  twinWater!.setSampleTime(phys.sampleTime);
  return twinWater!.sampleAt(p.x, p.y, p.z, twinSample).flowY;
}
function speedRow(session: RideSession, water: SurfWater, phys: Any, frame: WaveFrame | undefined, t: number, standAt: number | undefined, input: Record<string, unknown>): Record<string, unknown> {
  const rd = session.rider as Any;
  const board = session.board as Any;
  const p = board.position as Vector3;
  const v = board.velocity as Vector3;
  const smp = water.sampleAt(p.x, p.y, p.z, sSample);
  const out = smp.outsideDomain;
  const w = out ? [0, 0, 0] : [smp.flowX, smp.flowY, smp.flowZ];
  const ub = meanCurrent(phys, p.x, p.z) ?? [0, 0];
  const hdg = session.heading;
  const F = board.forces;
  const R = rd.reaction as Float64Array;
  let rx = 0;
  let ry = 0;
  let rz = 0;
  for (let k = 0; k < R.length; k += 3) { rx += R[k]; ry += R[k + 1]; rz += R[k + 2]; }
  const c = board.pitchCentres;
  const fwd = sAxis.set(0, 0, 1).applyQuaternion(board.orientation);
  const bfw = v3(fwd, 5);
  const pit = Math.asin(Math.max(-1, Math.min(1, fwd.y))) * DEG;
  const left = sAxis.set(1, 0, 0).applyQuaternion(board.orientation);
  const rol = Math.asin(Math.max(-1, Math.min(1, left.y))) * DEG;
  const bup = v3(sAxis.set(0, 1, 0).applyQuaternion(board.orientation), 5);
  const wk = rd.work;
  const n = (x: number, d: number) => (Number.isFinite(x) ? r(x, d) : null);
  const row: Record<string, unknown> = {
    t: r(t), tS: standAt === undefined ? null : r(t - standAt), ph: session.phase, at: rd.attached ? 1 : 0,
    vb: v3(v, 4), vr: v3(rd.velocity, 4), mb: r(board.mass, 3), mr: r(rd.mass, 3),
    w: [r(w[0], 4), r(w[1], 4), r(w[2], 4)], ub: [r(ub[0], 4), r(ub[1], 4)], rg: out ? 'out' : smp.regime, hdg: r(hdg, 5),
    ...(twinWater ? { w0y: out ? 0 : r(twinFlowY(phys, p), 4) } : {}),
    vG: r(Math.hypot(v.x, v.z), 4), vW: r(Math.hypot(v.x - w[0], v.z - w[2]), 4),
    vH: r((v.x - w[0]) * Math.sin(hdg) + (v.z - w[2]) * Math.cos(hdg), 4), vU: r(Math.hypot(v.x - ub[0], v.z - ub[1]), 4),
    sl: [r(smp.slopeX, 5), r(smp.slopeZ, 5)], sy: r(smp.surfaceY - p.y, 4), brk: r(smp.breaking, 3),
    Fb: v3(F.buoyancy), Fp: v3(F.pressure), Fam: v3(F.addedMass), Frad: v3(F.radiation), Ffr: v3(F.friction), Fbed: v3(F.bed),
    Ffin: v3(F.fins), Frl: v3(F.rails), Ffro: v3(F.froth), Fsuc: v3(F.suction),
    Fr: [r(rx / STEP, 2), r(ry / STEP, 2), r(rz / STEP, 2)], Frw: v3(rd.waterForce),
    as: v3(rd.assistForce), cy: v3(rd.carryForce), lo: v3(rd.leanOutForce),
    wk: [r(wk.gravity, 2), r(wk.water, 2), r(wk.contact, 2), r(wk.assist, 2), r(wk.carry, 2), r(wk.leanOut, 2), r(wk.legDrive, 2)],
    L: r(c.lift, 1), Lz: n(c.liftAt, 4), B: r(c.buoy, 1), A: r(c.wetArea, 4), Lw: r(c.wetLength, 4), atk: n(c.attack, 3),
    pit: r(pit, 3), rol: r(rol, 3), bf: bfw, bu: bup, st: input.steer ?? 0, tr: input.trim ?? 0, sc: input.crouch ?? input.compress ?? input.snap ?? 0,
  };
  if (frame) {
    Object.assign(row, {
      fv: frame.valid ? 1 : 0, aoc: r(frame.aheadOfCrest, 3), ff: r(frame.faceFraction, 4), fh: r(frame.faceHeight, 3), cs: r(frame.crestSpeed, 3),
      vSh: r(frame.speedShoreward, 3), vAl: r(frame.speedAlongCrest, 3), dX: r(frame.directionX, 4), dZ: r(frame.directionZ, 4),
    });
  }
  return row;
}

// ---------------------------------------------------------------------------------------------------------------
// 3.9i: the prone rows (`PRONE=on`), read only. Off, nothing below is installed and every row is 3.9g's.
// ---------------------------------------------------------------------------------------------------------------
const PRONE = process.env.PRONE === 'on';
/**
 * Per rider, sums over the step's substeps (reset in `beginStep`), N·m·s on the pitch ledger's axis about the board's
 * centre of mass (`BoardBody.pitchOf`, nose up +), booked beside the game's own lines and never through them:
 *  - `g` the rider's weight, arm × m g (arm = the rider's centre of mass from the board's, as the solve takes it);
 *  - `wb`, `wh` the water on the body's seven parts and on the two hands (the paddle): Σ (p − c) × F at each part's own
 *    point p, c the board's centre of mass (= the rider's arm × F plus the body's own water moment, as `couple` adds both);
 *  - `x` the rider's other external forces (assist, carry, lean-out, drive), arm × F;
 *  - `inr` the rider's own inertia carried by the board, −(arm × m Δv + I Δω) over the substep (`finish`);
 *  - the hands' and the body's water forces (N·s, world) and the hands' |F|-weighted point (world, m·N·s).
 * Their sum is the board-alone ledger's `rider` residual when the coupling is exact; the row reports the difference.
 */
interface ProneSums { g: number; wb: number; wh: number; x: number; inr: number; hF: Vector3; bF: Vector3; hP: Vector3; hW: number; apart: number }
const proneSums = new Map<AttachedRider, ProneSums>();
const proneBoards = new Map<AttachedRider, Any>();
const pq = new Vector3();
const pr2 = new Vector3();
function proneCross(ax: number, ay: number, az: number, fx: number, fy: number, fz: number, board: Any): number {
  return board.pitchOf(ay * fz - az * fy, az * fx - ax * fz, ax * fy - ay * fx);
}
if (PRONE) {
  const AR = AttachedRider.prototype as Any;
  const beginStep = AR.beginStep;
  AR.beginStep = function (this: Any, ...a: unknown[]): unknown {
    proneSums.set(this, { g: 0, wb: 0, wh: 0, x: 0, inr: 0, hF: new Vector3(), bF: new Vector3(), hP: new Vector3(), hW: 0, apart: 0 });
    return beginStep.apply(this, a);
  };
  const prepare = AR.prepare;
  AR.prepare = function (this: Any, h: number, board: Any, water: unknown): unknown {
    proneBoards.set(this, board);
    const out = prepare.call(this, h, board, water);
    const s = proneSums.get(this);
    if (s && !this.upright) {
      const a = this.arm as Vector3;
      const g = this.gravity as Vector3;
      s.g += h * proneCross(a.x, a.y, a.z, g.x, g.y, g.z, board);
      const e = this.external as Vector3;
      const w = this.waterForce as Vector3;
      s.x += h * proneCross(a.x, a.y, a.z, e.x - g.x - w.x, e.y - g.y - w.y, e.z - g.z - w.z, board);
    }
    return out;
  };
  const wetForce = AR.wetForce;
  AR.wetForce = function (this: Any, slot: number, sample: unknown, wet: number, volume: number, dragArea: number, h: number, ...rest: unknown[]): unknown {
    const out = wetForce.call(this, slot, sample, wet, volume, dragArea, h, ...rest);
    const s = proneSums.get(this);
    const board = proneBoards.get(this);
    if (s && board && !this.upright) {
      const f = this.partForce as Vector3;
      const p = this.partWorld as Vector3;
      // The board's centre of mass as the solve took it this substep: the rider's position less its arm.
      const c = pq.copy(this.position).sub(this.arm);
      const m = h * proneCross(p.x - c.x, p.y - c.y, p.z - c.z, f.x, f.y, f.z, board);
      if (slot >= RIDER_PARTS.length) {
        s.wh += m;
        s.hF.addScaledVector(f, h);
        const n = f.length() * h;
        s.hP.addScaledVector(p, n);
        s.hW += n;
      } else {
        s.wb += m;
        s.bF.addScaledVector(f, h);
      }
    }
    return out;
  };
  const finishP = AR.finish;
  AR.finish = function (this: Any, h: number, board: Any): unknown {
    const s = proneSums.get(this);
    const prone = s !== undefined && !this.upright;
    const v0 = prone ? pr2.copy(this.velocity) : undefined;
    const w0 = prone ? [this.angularVelocity.x, this.angularVelocity.y, this.angularVelocity.z] : undefined;
    const out = finishP.call(this, h, board);
    if (prone && v0 && w0 && s) {
      const m = this.mass as number;
      const a = this.arm as Vector3;
      const dv = v0.subVectors(this.velocity, v0).multiplyScalar(m);
      const I = this.worldInertia as number[];
      const dx = this.angularVelocity.x - w0[0];
      const dy = this.angularVelocity.y - w0[1];
      const dz = this.angularVelocity.z - w0[2];
      s.inr -= proneCross(a.x, a.y, a.z, dv.x, dv.y, dv.z, board)
        + board.pitchOf(I[0] * dx + I[1] * dy + I[2] * dz, I[3] * dx + I[4] * dy + I[5] * dz, I[6] * dx + I[7] * dy + I[8] * dz);
      if (!this.feasible) s.apart += 1;
    }
    return out;
  };
}
const qSample = createWaterSample();
const qLocal = new Vector3();
const qWorld = new Vector3();
/** The surface's fall toward the nose along the board's level heading at a board-frame station z (deg), and the bottom's height over the surface there (m). */
function proneStation(board: Any, water: SurfWater, z: number, fx: number, fz: number): [number | null, number | null] {
  const shape = board.shape;
  const s = Math.min(1, Math.max(0, z / shape.length + 0.5));
  const p = board.toWorld(qLocal.set(0, shape.curves.rocker(s), z), qWorld);
  const smp = water.sampleAt(p.x, p.y, p.z, qSample);
  if (!smp.wet || smp.outsideDomain) return [null, null];
  return [r(Math.atan(-(smp.slopeX * fx + smp.slopeZ * fz)) * DEG, 3), r(p.y - smp.surfaceY, 4)];
}
/**
 * 3.9i's read-only `q` row, prone (and through the pop-up to the first standing frame): the board's pitch and the face
 * under it, the flow, the hull's loads and centres, the rider's place, the paddle, and the pitch moments by source.
 */
function proneRow(session: RideSession, water: SurfWater, phys: Any | undefined, frame: WaveFrame | undefined): Record<string, unknown> {
  const rd = session.rider as Any;
  const board = session.board as Any;
  const shape = board.shape;
  const L = shape.length as number;
  const p = board.position as Vector3;
  const v = board.velocity as Vector3;
  const smp = water.sampleAt(p.x, p.y, p.z, sSample);
  const out = smp.outsideDomain;
  const w = out ? [0, 0, 0] : [smp.flowX, smp.flowY, smp.flowZ];
  const ub = phys ? meanCurrent(phys, p.x, p.z) ?? [0, 0] : [0, 0];
  const fwd = sAxis.set(0, 0, 1).applyQuaternion(board.orientation);
  const pit = Math.asin(Math.max(-1, Math.min(1, fwd.y))) * DEG;
  const hl = Math.hypot(fwd.x, fwd.z) || 1;
  const fx = fwd.x / hl;
  const fz = fwd.z / hl;
  const fwdV = [fwd.x, fwd.y, fwd.z];
  const left = qb.set(1, 0, 0).applyQuaternion(board.orientation);
  const rol = Math.asin(Math.max(-1, Math.min(1, left.y))) * DEG;
  const upV = qa.set(0, 1, 0).applyQuaternion(board.orientation);
  const [sN, cN] = proneStation(board, water, L / 2 - 0.02, fx, fz);
  const [sF, cF] = proneStation(board, water, L / 4, fx, fz);
  const [sM, cM] = proneStation(board, water, 0, fx, fz);
  const [sA, cA] = proneStation(board, water, -L / 4, fx, fz);
  const [sT, cT] = proneStation(board, water, -L / 2 + 0.02, fx, fz);
  const F = board.forces;
  const along = (f: Vector3, a: number[]) => f.x * a[0] + f.y * a[1] + f.z * a[2];
  const upA = [upV.x, upV.y, upV.z];
  const c = board.pitchCentres;
  const q = board.pitch;
  const s = proneSums.get(session.rider as AttachedRider);
  const tail = -L / 2;
  const n = (x: number, d: number) => (Number.isFinite(x) ? r(x, d) : null);
  const mb = board.mass as number;
  const mr = rd.mass as number;
  const xrAlong = board.alongOf(rd.position) as number;
  const xcAlong = board.alongOf(board.centerOfMass) as number;
  const inv = 1 / STEP;
  const row: Record<string, unknown> = {
    ph: session.phase, at: rd.attached ? 1 : 0, spr: r(rd.paddleSprintShare, 3),
    pit: r(pit, 3), rol: r(rol, 3), wp: r(board.pitchOf(board.angularVelocity.x, board.angularVelocity.y, board.angularVelocity.z) * DEG, 3), atk: n(c.attack, 3),
    sN, sF, sM, sA, sT, cN, cF, cM, cA, cT, sy: r(smp.surfaceY - p.y, 4),
    vG: r(Math.hypot(v.x, v.z), 4), vW: r(Math.hypot(v.x - w[0], v.z - w[2]), 4), vH: r((v.x - w[0]) * fx + (v.z - w[2]) * fz, 4), vy: r(v.y, 4),
    w: [r(w[0], 4), r(w[1], 4), r(w[2], 4)], ub: [r(ub[0], 4), r(ub[1], 4)], sl: [r(smp.slopeX, 5), r(smp.slopeZ, 5)], rg: out ? 'out' : smp.regime, brk: r(smp.breaking, 3),
    ...(twinWater && phys ? { w0y: out ? 0 : r(twinFlowY(phys, p), 4) } : {}),
    Fp: v3(F.pressure), Fb: v3(F.buoyancy), Ffr: v3(F.friction), Ffin: v3(F.fins), Fam: v3(F.addedMass),
    pF: r(along(F.pressure, fwdV), 2), pU: r(along(F.pressure, upA), 2), bU: r(along(F.buoyancy, upA), 2), frF: r(along(F.friction, fwdV), 2),
    L: r(c.lift, 1), Lz: n(c.liftAt, 4), B: r(c.buoy, 1), Bz: n(c.buoyAt, 4), A: r(c.wetArea, 4), Lw: r(c.wetLength, 4), wA: n(c.wetAft, 4), wF: n(c.wetFore, 4),
    xr: r(xrAlong - tail, 4), hr: r(board.heightOf(rd.position) - deckHeight(shape, xrAlong), 4), xc: r(xcAlong - tail, 4),
    xk: r((mb * xcAlong + mr * xrAlong) / (mb + mr) - tail, 4), mb: r(mb, 3), mr: r(mr, 3),
    mB: r(q.buoyancy, 2), mP: r(q.pressure, 2), mAm: r(q.addedMass, 2), mRad: r(q.radiation, 2), mFr: r(q.friction, 2), mBed: r(q.bed, 2),
    mFin: r(q.fins, 2), mRl: r(q.rails, 2), mFro: r(q.froth, 2), mSuc: r(q.suction, 2), mGy: r(q.gyro, 3), mTot: r(q.total, 3), mRid: r(q.rider, 2),
  };
  if (s) {
    const sum = (s.g + s.wb + s.wh + s.x + s.inr) * inv;
    const hF = qWorld.copy(s.hF).multiplyScalar(inv);
    Object.assign(row, {
      rG: r(s.g * inv, 2), rWb: r(s.wb * inv, 2), rWh: r(s.wh * inv, 2), rX: r(s.x * inv, 2), rIn: r(s.inr * inv, 2), rCl: r(q.rider - sum, 3), ap: s.apart,
      hF: v3(hF), hFf: r(along(hF, fwdV), 2), bWF: v3(qLocal.copy(s.bF).multiplyScalar(inv)),
    });
    if (s.hW > 0) {
      const hp = qLocal.copy(s.hP).multiplyScalar(1 / s.hW);
      const hz = board.alongOf(hp) as number;
      Object.assign(row, { hz: r(hz - tail, 4), hy: r(board.heightOf(hp) - (shape.curves.rocker(Math.min(1, Math.max(0, hz / L + 0.5))) as number), 4) });
    }
  }
  if (frame) {
    Object.assign(row, {
      fv: frame.valid ? 1 : 0, aoc: r(frame.aheadOfCrest, 3), ff: r(frame.faceFraction, 4), fh: r(frame.faceHeight, 3), cs: r(frame.crestSpeed, 3),
      vSh: r(frame.speedShoreward, 3), vAl: r(frame.speedAlongCrest, 3), dX: r(frame.directionX, 4), dZ: r(frame.directionZ, 4),
    });
  }
  return row;
}

// ---------------------------------------------------------------------------------------------------------------
// 3.9i: MODE=flat, the prone board on still water (PlaneWater, 20 m deep), his address's rider: lying still, then the
// cruising paddle, then the sprint. A `q` row every 6th frame. Read only; the game's own `RideSession`.
// ---------------------------------------------------------------------------------------------------------------
/**
 * 3.9i amendment A1 (REGISTRATION.md §6), `MODE=flat` only: `FLAT_SHIFT=x` (m, default 0, never written at 0) moves the
 * steady prone body x along the board toward the nose, every part's z by x and its height by the deck's own rise there, and
 * its centre of mass with it, after `updatePosture` and only while lying still in the prone posture (not climbing, ducking
 * or in a transition). A probe-only what-if on still water, to size the prone place: it writes the rider's posture, so it is
 * a diagnostic, never a design, and it is never run on the Canyon.
 */
function installFlatShift(x: number): void {
  const AR = AttachedRider.prototype as Any;
  const updatePosture = AR.updatePosture;
  AR.updatePosture = function (this: Any, ...a: unknown[]): unknown {
    const out = updatePosture.apply(this, a);
    if (this.phase === 'prone' && !this.climbing && !(this.phaseDuration > 0) && this.duck.press === 0 && this.duck.knee === 0) {
      const parts = this.parts as Float64Array;
      const masses = this.partMasses as ArrayLike<number>;
      let m = 0;
      let dy = 0;
      for (let i = 0; i < RIDER_PARTS.length; i += 1) {
        const z = parts[i * 3 + 2];
        const rise = deckHeight(this.shape, z + x) - deckHeight(this.shape, z);
        parts[i * 3 + 1] += rise;
        parts[i * 3 + 2] = z + x;
        m += masses[i];
        dy += masses[i] * rise;
      }
      this.localCenter.z += x;
      this.localCenter.y += dy / m;
    }
    return out;
  };
}
function flatMode(): void {
  if (!PRONE) throw new Error('MODE=flat needs PRONE=on');
  const SHIFT = Number(process.env.FLAT_SHIFT ?? 0);
  if (SHIFT !== 0) installFlatShift(SHIFT);
  const search = `${OWNER}${EXTRA}`;
  (globalThis as { location?: { search: string } }).location = { search };
  const settings = physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
  const config = { ...surfZoneConfigFor(settings, 1, true), compute: 'cpu' } as Record<string, unknown>;
  const opts: Record<string, unknown> = {};
  for (const key of RIDER_KEYS) if (config[key] !== undefined) opts[key] = config[key];
  // 3.9k part 4 (H1): `FLAT_SEQ` set, the ocean states on still water instead (unset, nothing below changes).
  if (process.env.FLAT_SEQ) { oceanFlat(process.env.FLAT_SEQ, opts, search); return; }
  const LIE = Number(process.env.FLAT_LIE ?? 8);
  const CRUISE = Number(process.env.FLAT_CRUISE ?? 12);
  const SPRINT_S = Number(process.env.FLAT_SPRINT ?? 6);
  const water = new PlaneWater({ depth: 20 });
  const session = new RideSession(opts as ConstructorParameters<typeof RideSession>[0]);
  session.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone' }, water);
  emit({ kind: 'control', mode: 'flat', search, riderOptions: opts, shift: SHIFT, lie: LIE, cruise: CRUISE, sprint: SPRINT_S, boardLength: (session.board as Any).shape.length });
  const total = Math.round((LIE + CRUISE + SPRINT_S) / STEP);
  for (let k = 0; k < total; k += 1) {
    const t = (k + 1) * STEP;
    const seg = t <= LIE ? 'lie' : t <= LIE + CRUISE ? 'cruise' : 'sprint';
    session.step(STEP, water, { paddle: seg !== 'lie', sprint: seg === 'sprint', popUp: false, steer: 0 });
    if ((k + 1) % 6 === 0) emit({ kind: 'q', seg, t: r(t), ...proneRow(session, water, undefined, undefined) });
  }
  emit({ kind: 'done' });
}

// ---------------------------------------------------------------------------------------------------------------
// MODE=organic: 3.5z's organic drive (`take-off-stall.ts` `organicMode`), its instruments dropped.
// ---------------------------------------------------------------------------------------------------------------
const RIDER_KEYS = [
  'stroke', 'swim', 'extension', 'duckBody', 'snap', 'snapQuick', 'snapPivot', 'snapRecentre', 'snapDepth', 'snapStamp',
  'agile', 'legDrive', 'hull', 'railSuction', 'compressPull', 'carveFlex', 'snapLegs', 'snapCross', 'legPower', 'rider',
  'feltFrame', 'kneeRoom', 'stanceReach', 'ankleLimit', 'ankleRange', 'bankClamp', 'bodyBank', 'askCap', 'stanceDeep',
  'deepen', 'armCarry', 'trunk', 'buoyFrame', 'waterHeel', 'mountAgree', 'riderBody', 'riderCost', 'plantFloor', 'plantSpeed',
  'deckHollow', 'snapUpturn', 'swing', 'faceTrim', 'holdLine', 'slowStand', 'leanPace', 'turnGains', 'pushAnkle', 'pushTwist', 'wobbleNotch', 'turnAim', 'turnPlan', 'notchScope', 'turnFirst', 'flows', 'legTwist', 'twistPicture', 'legTwistDamp', 'ankleLever', 'leanMetres', 'turnDip', 'rollEdge', 'boardFirst', 'reverseDip', 'entryPace',
  // 3.9k part 7: the round's switch (`&climbUnder=on`).
  'climbUnder',
] as const;
// 3.9a (1): keys a variant may set apart from the base because only the drive reads them (`cueLater`: the cue's speed gate).
const DRIVE_KEYS = ['cueLater'] as const;
function organicMode(): void {
  const SEED = Number(process.env.SEED ?? 1);
  const PERIODS = Number(process.env.PERIODS ?? 12);
  const SWELL = (process.env.SWELL ?? 'medium') as 'medium' | 'big';
  const TRIAL = Number(process.env.TRIAL ?? 20);
  const SPRINT = 2;
  const CREST_PROBE = 36;
  const SCRIPTS = (process.env.SCRIPTS ?? 'hisway').split(',').filter(Boolean).map(parseScript);
  const search = `${OWNER}${EXTRA}`;
  (globalThis as { location?: { search: string } }).location = { search };
  const settings = physicalSettingsFor('canyon', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
  const config = { ...surfZoneConfigFor(settings, SEED, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
  // 3.8j (1): the variants, each with its own address, config, rider options and file; the sea is the base address's.
  if (BARE) throw new Error('BARE is not supported with VARIANTS');
  const OUT_DIR = process.env.OUT_DIR;
  if (!OUT_DIR) throw new Error('OUT_DIR is required');
  const GROUP = SWELL === 'big' ? 'big' : 'med';
  interface Variant { name: string; search: string; config: Record<string, unknown>; opts: Record<string, unknown>; out: string; weights: boolean; turnFor: number; hold: number; paceK: number; scripts: Script[]; cueLater: boolean }
  const variants: Variant[] = (process.env.VARIANTS ?? 'base=').split(';').filter(Boolean).map((whole) => {
    // 3.9a (1): `#a+b` limits the variant to those scripts (each must be in SCRIPTS, in SCRIPTS' order).
    const hash = whole.indexOf('#');
    const entry = hash < 0 ? whole : whole.slice(0, hash);
    const only = hash < 0 ? null : whole.slice(hash + 1).split('+').filter(Boolean);
    if (only) for (const n of only) if (!SCRIPTS.some((s) => s.name === n)) throw new Error(`variant ${whole}: script ${n} not in SCRIPTS`);
    const vScripts = only ? SCRIPTS.filter((s) => only.includes(s.name)) : SCRIPTS;
    // `name=extra@turnFor,hold`: the variant's own stick length and hold (the env's TURN_FOR and HOLD without the suffix),
    // so one sea carries the 2 s and the 1 s turns side by side; `name` may hold a slash (`b2/dry`), its folder.
    const at = entry.indexOf('@');
    const pair = at < 0 ? entry : entry.slice(0, at);
    const [turnFor, hold, paceRaw] = at < 0 ? [TURN_FOR, HOLD, 1] : entry.slice(at + 1).split(',').map(Number);
    if (!(turnFor > 0) || !(hold > 0)) throw new Error(`variant ${entry}: @turnFor,hold`);
    // 3.8o amendment A1: the reversal's lean pace × paceK (1, absent, is the identity and never writes).
    const paceK = paceRaw === undefined || Number.isNaN(paceRaw) ? 1 : paceRaw;
    if (!(paceK > 0)) throw new Error(`variant ${entry}: paceK must be > 0`);
    const cut = pair.indexOf('=');
    const name = cut < 0 ? pair : pair.slice(0, cut);
    // 3.9a (1): `!<search>` is the variant's whole address (the old rider's, `!?canyonWaves=true`).
    const extra = cut < 0 ? '' : pair.slice(cut + 1);
    const vSearch = extra.startsWith('!') ? extra.slice(1) : `${OWNER}${EXTRA}${extra}`;
    (globalThis as { location?: { search: string } }).location = { search: vSearch };
    const vConfig = { ...surfZoneConfigFor(settings, SEED, true), compute: 'cpu' } as Record<string, unknown>;
    for (const key of new Set([...Object.keys(config), ...Object.keys(vConfig)])) {
      if ((RIDER_KEYS as readonly string[]).includes(key) || (DRIVE_KEYS as readonly string[]).includes(key)) continue;
      if (JSON.stringify(config[key]) !== JSON.stringify(vConfig[key])) throw new Error(`variant ${name}: ${key} differs from the base outside RIDER_KEYS`);
    }
    const vOpts: Record<string, unknown> = {};
    for (const key of RIDER_KEYS) if (vConfig[key] !== undefined) vOpts[key] = vConfig[key];
    const out = `${OUT_DIR}/${name}/${GROUP}_s${SEED}.jsonl`;
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, '');
    return { name, search: vSearch, config: vConfig, opts: vOpts, out, weights: false, turnFor, hold, paceK, scripts: vScripts, cueLater: vConfig.cueLater === 'on' };
  });
  (globalThis as { location?: { search: string } }).location = { search };
  const emitTo = (v: Variant, line: unknown): void => appendFileSync(v.out, `${JSON.stringify(line)}\n`);
  const wall = Date.now();
  const sim = new SurfZoneSimulation(config);
  const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
  if ((config as Record<string, unknown>).flowW) {
    const today = Object.create(sim) as SurfZoneSimulation;
    Object.defineProperty(today, 'config', { value: { ...sim.config, flowW: undefined } });
    twinWater = PhysicalSurfWater.forSimulation(today, undefined, 1);
  }
  const water: SurfWater = {
    sampleAt: (x, y, z, o) => physical.sampleAt(x, y, z, o), surfaceAt: (x, z) => physical.surfaceAt(x, z),
    addReaction: () => {}, setSampleTime: (offset: number) => physical.setSampleTime(offset),
  };
  const focus = sim.breakPoint();
  const startX = focus.x + rideLineupAlong(config);
  const startZ = focus.z - rideLineupOffset(config);
  // 3.9a (1): each variant's cue reads its own address's `cueLater` (the base's was used for all before).
  const cueSample = createWaterSample();
  for (const v of variants) {
    emitTo(v, { kind: 'control', mode: 'organic', knobs: KNOBS, paceK: v.paceK, dip: DIP, dipBack: DIP_BACK, bare: BARE, swell: SWELL, hs: config.significantHeight, tp: config.peakPeriod, seed: SEED, periods: PERIODS, scripts: v.scripts.map((s) => s.name), search: v.search, riderOptions: v.opts, cAt: C_AT, turnAt: TURN_AT, turnFor: v.turnFor, hold: v.hold, trimSpeed: TRIM_SPEED, spinUp: (Date.now() - wall) / 1000, variant: v.name, variants: variants.map((x) => x.name), seaSearch: search });
    emitTo(v, { kind: 'built', switches: printedSwitches(v.search, v.config) });
  }
  interface Rider {
    v: Variant; script: Script; session: RideSession; gauge: WaveFrameGauge; sprinting: boolean; seenBehind: boolean;
    cueAt?: number; todayAt?: number; popAt?: number; standAt?: number; fellAt?: number; cause?: string; passedAt?: number; arrival?: number; done: boolean; sDone?: boolean; qDone?: boolean;
  }
  interface Trial { placed: number; riders: Rider[]; index: number }
  const trials: Trial[] = [];
  const active: Trial[] = [];
  const direction = (config.directionDegrees * Math.PI) / 180;
  const place = (index: number): Trial => {
    const trial: Trial = { placed: sim.solver.time, index, riders: [] };
    for (const v of variants) for (const script of v.scripts) {
      const session = new RideSession(v.opts as ConstructorParameters<typeof RideSession>[0]);
      session.place({ x: startX, z: startZ, heading: 0, speed: 0, phase: 'prone' }, water);
      trial.riders.push({ v, script, session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), sprinting: false, seenBehind: false, done: false });
    }
    return trial;
  };
  // 3.6c (M1): bare boards, each copied from a ridden board at tS 0.5 s and stepped on the same water, no rider.
  const bares = new Map<Rider, { board: Any; left: number; wave: number; k: number }>();
  // 3.8j: no bare boards (`BARE` is not supported with variants), so `spawnBare` is gone; `stepBares` steps none.
  const stepBares = (): void => {
    for (const b of bares.values()) {
      if (b.left <= 0) continue;
      b.board.step(STEP, water);
      b.left -= 1;
      b.k += 1;
      const y = b.board.yaw;
      const q = b.board.roll;
      const sum = y.buoyancy + y.pressure + y.addedMass + y.radiation + y.friction + y.bed + y.fins + y.rails + y.froth + y.suction + y.gyro;
      emit({
        kind: 'bare', wave: b.wave, k: b.k, rider: y.rider, shipped: y.rider - y.duplicate + y.suction, dup: y.duplicate, sum, total: y.total,
        fins: y.fins, rails: y.rails, pressure: y.pressure, buoyancy: y.buoyancy, addedMass: y.addedMass, radiation: y.radiation, froth: y.froth, bed: y.bed, suction: y.suction,
        rollRider: q.rider, rollTotal: q.total, vG: Math.hypot(b.board.velocity.x, b.board.velocity.z), yawRate: b.board.angularVelocity.y, wetted: b.board.wettedArea,
      });
    }
  };
  // 3.8o amendment A1: each rider's own lean pace, read once before the knob first writes it.
  const basePace = new WeakMap<object, number>();
  const stepRider = (rider: Rider, t: number, trial: Trial): void => {
    const { session } = rider;
    const board = session.board;
    const frame: WaveFrame = rider.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
    if (frame.valid && frame.aheadOfCrest > 3 && frame.crestSpeed > 2) rider.seenBehind = true;
    const closing = frame.crestSpeed - frame.speedShoreward;
    const toCrest = rider.seenBehind && frame.valid && frame.aheadOfCrest > 0 && closing > 0.5 ? frame.aheadOfCrest / closing : Number.POSITIVE_INFINITY;
    const prone = session.phase === 'prone';
    if (rider.arrival === undefined && rider.seenBehind && frame.valid && frame.aheadOfCrest <= 0.5 && frame.crestSpeed > 2) rider.arrival = t;
    const today = prone && (session.rider.popUpCue || inTakeOffWindow(frame));
    const cue = prone && playerCue(today, today && rider.v.cueLater ? speedThroughWater(board, water, cueSample) : 0, rider.v.cueLater);
    if (cue && rider.cueAt === undefined) rider.cueAt = t;
    if (today && rider.todayAt === undefined) rider.todayAt = t;
    let pop = false;
    if (prone && rider.popAt === undefined && rider.seenBehind) {
      if (!rider.sprinting && toCrest <= SPRINT) rider.sprinting = true;
      if (cue && !rider.script.twin) pop = true;
    }
    if (pop) rider.popAt = t;
    const since = rider.standAt === undefined ? -1 : t - rider.standAt;
    const standing = session.phase === 'standing';
    const stance = stanceInput(rider.script, standing, since, standing, session, rider.v.turnFor);
    const steer = stance.steer ?? 0;
    delete stance.steer;
    const trim = trimOf(rider.script, standing, since, session, water);
    const input = { paddle: prone && !pop && rider.popAt === undefined, sprint: prone && rider.sprinting && !pop, popUp: pop, steer, ...stance, ...(trim ? { trim } : {}) };
    // 3.8o amendment A1: the reversal's lean pace (only with paceK ≠ 1, only on a reversal ride).
    if (rider.v.paceK !== 1 && rider.script.pattern === 'rev') {
      const rd = session.rider as Any;
      let base = basePace.get(rd);
      if (base === undefined) { base = rd.leanPace as number; basePace.set(rd, base); }
      const reversed = standing && since >= TURN_AT + rider.v.turnFor && since < TURN_AT + 2 * rider.v.turnFor;
      rd.leanPace = reversed ? base * rider.v.paceK : base;
    }
    session.step(STEP, water, input);
    const emit = (line: unknown): void => emitTo(rider.v, line);
    if (session.phase === 'standing' && rider.standAt === undefined) {
      rider.standAt = t;
      emit({ kind: 'stand', script: rider.script.name, wave: trial.index, t: r(t), sea: r(trial.placed + t), refusal: (session.rider as Any).popUpReport.refusal ?? null });
      if (!rider.v.weights) {
        rider.v.weights = true;
        const w = (session.rider as Any).predictor?.weights;
        emit({ kind: 'weights', plantFloor: w?.plantFloor ?? null, plantSpeed: w?.plantSpeed ?? null, weights: w ?? null });
      }
    }
    const attached = session.rider.attached;
    if (rider.script.twin) {
      if (attached && rider.todayAt !== undefined && t >= rider.todayAt - 0.5) emit({ kind: 'tw', wave: trial.index, t: r(t), ph: session.phase, vW: r(vThrough(board, water).vW, 3) });
    } else if (rider.standAt !== undefined && (attached || rider.fellAt === undefined)) {
      emit({ kind: 'f', script: rider.script.name, wave: trial.index, t: r(t), tS: r(t - rider.standAt), ...frameRow(session, water, input as unknown as Record<string, unknown>) });
      const o = onsetRow(session);
      if (o) emit({ kind: 'o', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...o });
      const w = wobbleRow(session, Math.round(t / STEP));
      if (w) emit({ kind: 'w', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...w });
      // 3.8h: the speed's budget and the wave frame (read only); 3.8j's columns with it.
      const b = budgetRow(session, water, frame);
      if (b) emit({ kind: 'b', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...b });
      // 3.8l: the pitch ledger (read only).
      const pRow = PITCH ? pitchRow(session) : null;
      if (pRow) emit({ kind: 'p', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...pRow });
      // 3.8o: the bank ledger's roll views (read only).
      const rRow = rollRow(session);
      if (rRow) emit({ kind: 'r', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...rRow });
    }
    if (!attached && rider.fellAt === undefined) {
      rider.fellAt = t; rider.cause = session.separation ?? '?'; rider.done = true;
      // 3.9k part 4 (H2): with `TAIL`, the rider off its board is stepped on in its own list from the next frame.
      if (TAIL && !rider.script.twin) tails.push(startTail(session, emit, trial.index, rider.script.name, rider.standAt !== undefined));
    }
    // 3.9i: the prone row (PRONE=on), from the placing at every 6th frame, every frame once the sprint, the window or the
    // pop has come, to the first standing frame (or the rider's first frame off).
    if (PRONE && !rider.script.twin && !rider.qDone) {
      const dense = rider.sprinting || rider.todayAt !== undefined || rider.popAt !== undefined;
      if (dense || Math.round(t / STEP) % 6 === 0) {
        emit({ kind: 'q', script: rider.script.name, wave: trial.index, t: r(t), dn: dense ? 1 : 0, sp: rider.sprinting ? 1 : 0, win: today ? 1 : 0, cue: cue ? 1 : 0, pop: pop ? 1 : 0, ...proneRow(session, water, physical, frame) });
      }
      if (rider.standAt !== undefined || !attached) rider.qDone = true;
    }
    // 3.9a (3): the speed row, from the frame the cue shows to the ride's end (its first frame off included).
    if (SPEED && !rider.script.twin && rider.cueAt !== undefined && !rider.sDone) {
      emit({ kind: 's', script: rider.script.name, wave: trial.index, ...speedRow(session, water, physical, frame, t, rider.standAt, input as unknown as Record<string, unknown>) });
      if (rider.fellAt !== undefined) rider.sDone = true;
    }
    if (rider.passedAt === undefined && rider.arrival !== undefined && frame.valid && frame.aheadOfCrest < -1.5 && session.phase !== 'standing') rider.passedAt = t;
    if (rider.standAt !== undefined && t - rider.standAt >= rider.v.hold) rider.done = true;
    if (rider.passedAt !== undefined && t > rider.passedAt + 1) rider.done = true;
    if (rider.popAt === undefined && rider.standAt === undefined && t > TRIAL - 1) rider.done = true;
    if (rider.popAt !== undefined && rider.standAt === undefined && session.phase === 'prone' && t > rider.popAt + 3) rider.done = true;
  };
  const probeZ = startZ - CREST_PROBE;
  const span = Math.round((0.5 * config.peakPeriod) / STEP);
  const minRise = 0.3 * config.significantHeight;
  const history: number[] = [];
  let lastTrigger = Number.NEGATIVE_INFINITY;
  const end = sim.solver.time + PERIODS * config.peakPeriod;
  let waves = 0;
  // 3.9k part 4 (H2): the riders off their boards (`TAIL`); empty without it.
  const tails: OceanTail[] = [];
  while (sim.solver.time < end || active.length > 0 || tails.length > 0) {
    sim.step(STEP);
    const t = sim.solver.time;
    if (t < end) {
      history.push(water.surfaceAt(startX, probeZ));
      if (history.length > span) history.shift();
      const n = history.length;
      if (n >= 3 && history[n - 2] > history[n - 3] && history[n - 2] >= history[n - 1] && history[n - 2] - Math.min(...history) >= minRise
        && t - lastTrigger > 0.4 * config.peakPeriod) {
        lastTrigger = t;
        waves += 1;
        const trial = place(waves);
        trials.push(trial);
        active.push(trial);
      }
    }
    // 3.9k part 4 (H2): the tails first, so a rider that comes off this frame is stepped by its tail from the next.
    for (let k = tails.length - 1; k >= 0; k -= 1) {
      stepTail(tails[k], water);
      if (tails[k].done) tails.splice(k, 1);
    }
    for (let k = active.length - 1; k >= 0; k -= 1) {
      const trial = active[k];
      for (const rider of trial.riders) if (!rider.done) stepRider(rider, t - trial.placed, trial);
      // The probes drop the whole trial at TRIAL s after placing it, which cut a late stand short of its hold. Here a
      // rider that has not stood is dropped then exactly as before (so no rider stands that did not stand in the probes),
      // and a rider that stood rides on to its hold or its fall.
      if (t - trial.placed >= TRIAL) for (const rider of trial.riders) if (rider.standAt === undefined) rider.done = true;
      if (trial.riders.every((rider) => rider.done)) active.splice(k, 1);
    }
    if (BARE) stepBares();
  }
  for (const trial of trials) for (const rider of trial.riders) {
    emitTo(rider.v, {
      kind: 'summary', mode: 'organic', swell: SWELL, seed: SEED, script: rider.script.name, wave: trial.index, placed: r(trial.placed), cue: r(rider.cueAt), pop: r(rider.popAt), stand: r(rider.standAt),
      standSea: rider.standAt === undefined ? null : r(trial.placed + rider.standAt), fell: r(rider.fellAt),
      fellAfterStand: rider.fellAt !== undefined && rider.standAt !== undefined ? r(rider.fellAt - rider.standAt) : null, cause: rider.cause ?? null,
    });
  }
  // 3.9a (4): the take-off's times per rider (s since placed), after every summary row.
  for (const trial of trials) for (const rider of trial.riders) {
    if (rider.script.twin) continue;
    emitTo(rider.v, { kind: 'sx', script: rider.script.name, wave: trial.index, today: r(rider.todayAt), arr: r(rider.arrival), cue: r(rider.cueAt), pop: r(rider.popAt), stand: r(rider.standAt), fell: r(rider.fellAt) });
  }
  for (const v of variants) emitTo(v, { kind: 'done', waves, seconds: (Date.now() - wall) / 1000 });
}

// ---------------------------------------------------------------------------------------------------------------
// 3.9k part 4 (the ocean states, `docs/research/stability/ocean-states/REGISTRATION.md`): two probe-only additions, both
// off unless their env is set. Read only: start states are set directly (`place`, `separate`), never pushed.
// H1 `FLAT_SEQ` (MODE=flat): the riderless board, the duck dive and the falls on still water.
// H2 `TAIL` (MODE=organic): a rider that comes off is stepped on with a swim-back script, in its own list.
// ---------------------------------------------------------------------------------------------------------------
type OceanScript = 'idle' | 'swim' | 'reel' | 'both' | 'away';
const OCEAN_SCRIPTS: readonly OceanScript[] = ['idle', 'swim', 'reel', 'both', 'away'];
const oSample = createWaterSample();
const oA = new Vector3();
const oB = new Vector3();
const oC = new Vector3();
const wrapPi = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
/** The swim-back script's input for a session off its board (on it, nothing is pressed). */
function oceanInput(script: OceanScript, session: RideSession, n: number): Record<string, unknown> {
  const idle = { paddle: false, popUp: false, steer: 0 };
  if (session.rider.attached || session.ducking) return idle;
  const chest = session.surfer.getPartPosition('torso', oA);
  const c = session.board.centerOfMass;
  const bearing = Math.atan2(c.x - chest.x, c.z - chest.z);
  const toward = Math.max(-1, Math.min(1, 2 * wrapPi(bearing - session.surfer.heading)));
  const away = Math.max(-1, Math.min(1, 2 * wrapPi(bearing + Math.PI - session.surfer.heading)));
  if (script === 'idle') return idle;
  if (script === 'swim') return { paddle: true, popUp: true, steer: toward };
  if (script === 'reel') return { paddle: false, popUp: n === 0, steer: 0, reel: true };
  if (script === 'both') return { paddle: true, popUp: false, steer: toward, reel: true };
  return { paddle: true, popUp: false, steer: away };
}
/** The board's state on the water: trim, rates, the bottom's height over the surface and the deck's depth at stations, the net vertical water force. */
function oceanBoard(board: Any, water: SurfWater): Record<string, unknown> {
  const shape = board.shape;
  const L = shape.length as number;
  const fwd = oA.set(0, 0, 1).applyQuaternion(board.orientation);
  const left = oB.set(1, 0, 0).applyQuaternion(board.orientation);
  const pit = Math.asin(Math.max(-1, Math.min(1, fwd.y))) * DEG;
  const rol = Math.asin(Math.max(-1, Math.min(1, left.y))) * DEG;
  const w = board.angularVelocity as Vector3;
  const wr = (w.x * fwd.x + w.y * fwd.y + w.z * fwd.z) * DEG;
  const wq = (w.x * left.x + w.y * left.y + w.z * left.z) * DEG;
  const hl = Math.hypot(fwd.x, fwd.z) || 1;
  const [, cN] = proneStation(board, water, L / 2 - 0.02, fwd.x / hl, fwd.z / hl);
  const [, cM] = proneStation(board, water, 0, fwd.x / hl, fwd.z / hl);
  const [, cT] = proneStation(board, water, -L / 2 + 0.02, fwd.x / hl, fwd.z / hl);
  const deck = (z: number): number | null => {
    const p = board.toWorld(oC.set(0, deckHeight(shape, z), z), oC);
    return r(water.surfaceAt(p.x, p.z) - p.y, 4);
  };
  const F = board.forces;
  let Fy = 0;
  for (const k of ['buoyancy', 'pressure', 'addedMass', 'radiation', 'friction', 'bed', 'fins', 'rails', 'froth', 'suction']) Fy += F[k].y;
  const v = board.velocity as Vector3;
  const p = board.position as Vector3;
  const smp = water.sampleAt(p.x, water.surfaceAt(p.x, p.z) - 0.05, p.z, oSample);
  const fl = smp.wet && !smp.outsideDomain ? [smp.flowX, smp.flowY, smp.flowZ] : [0, 0, 0];
  return {
    pit: r(pit, 3), rol: r(rol, 3), wr: r(wr, 2), wq: r(wq, 2), spin: r(w.length(), 3), cN, cM, cT, dM: deck(0), dN: deck(L / 2 - 0.05), dT: deck(-L / 2 + 0.05),
    y: r(p.y, 4), eta: r(water.surfaceAt(p.x, p.z), 4), vy: r(v.y, 4), vG: r(Math.hypot(v.x, v.z), 4), dr: r(Math.hypot(v.x - fl[0], v.z - fl[2]), 4),
    fl: [r(fl[0], 4), r(fl[1], 4), r(fl[2], 4)], Fy: r(Fy, 2), bx: r(p.x, 3), bz: r(p.z, 3),
  };
}
/** The person: on the board or off it, the swimmer's state, the cord, the breath, the hold. */
function oceanPerson(session: RideSession, water: SurfWater): Record<string, unknown> {
  const s = session.surfer as Any;
  const row: Record<string, unknown> = {
    at: session.rider.attached ? 1 : 0, cl: session.rider.climbingOn ? 1 : 0, ph: session.phase, dk: session.ducking ? 1 : 0, rec: session.recovery.state,
    br: r(session.breath.level, 4), lt: r(session.leash.tension, 1), ls: session.leash.snapped ? 1 : 0,
  };
  if (s.active) {
    const com = s.centerOfMass(oA) as Vector3;
    const mom = s.linearMomentum(oB) as Vector3;
    const smp = water.sampleAt(com.x, com.y, com.z, oSample);
    const fl = smp.wet && !smp.outsideDomain ? [smp.flowX, smp.flowZ] : [0, 0];
    const chest = s.getPartPosition('torso', oC) as Vector3;
    Object.assign(row, {
      cb: r(chest.distanceTo(session.board.centerOfMass), 3), sv: r(Math.hypot(mom.x / s.mass - fl[0], mom.z / s.mass - fl[1]), 3),
      sy: r(water.surfaceAt(com.x, com.z) - com.y, 3), cg: r(s.controlGain, 3), uw: s.underwater ? 1 : 0, hd: r(s.heading, 3),
      jv: r(Math.hypot(mom.x / s.mass - session.board.velocity.x, mom.y / s.mass - session.board.velocity.y, mom.z / s.mass - session.board.velocity.z), 3),
    });
  }
  return row;
}
/** A swim-back episode's clock: from the separation to the grab, to the climb on, to lying; re-falls, breath, cord. */
interface SwimClock { t: number; cause?: string; tSep?: number; dSep?: number; tGrab?: number; tOn?: number; onKind?: string; tLie?: number; reFalls: number; brMin: number; ltMax: number; snapped: boolean; rescueAt?: number; wasOn: boolean; out?: number }
function newSwimClock(): SwimClock {
  return { t: 0, reFalls: 0, brMin: 1, ltMax: 0, snapped: false, wasOn: true };
}
function tickSwimClock(c: SwimClock, session: RideSession, dt: number): void {
  c.t += dt;
  const on = session.rider.attached && !session.ducking;
  if (c.wasOn && !session.rider.attached && !session.ducking) {
    if (c.tSep === undefined) {
      c.tSep = c.t;
      c.cause = session.separation ?? '?';
      c.dSep = session.surfer.active ? r(session.surfer.getPartPosition('torso', oA).distanceTo(session.board.centerOfMass), 3) ?? undefined : undefined;
    } else c.reFalls += 1;
  }
  if (c.tSep !== undefined && c.tGrab === undefined && session.recovery.state !== 'free') c.tGrab = c.t;
  if (c.tSep !== undefined && c.tOn === undefined && on && !c.wasOn) { c.tOn = c.t; c.onKind = session.rider.climbingOn ? 'climb' : 'prone'; if (c.tGrab === undefined) c.tGrab = c.t; }
  if (c.tOn !== undefined && c.tLie === undefined && on && !session.rider.climbingOn && session.phase === 'prone') c.tLie = c.t;
  c.wasOn = session.rider.attached || session.ducking;
  if (c.tSep !== undefined) {
    c.brMin = Math.min(c.brMin, session.breath.level);
    c.ltMax = Math.max(c.ltMax, session.leash.tension);
    c.snapped ||= session.leash.snapped;
    if (c.rescueAt === undefined && session.breath.empty) c.rescueAt = c.t;
  }
  if (c.out === undefined && (session.board as Any).outsideDomain) c.out = c.t;
}
const swimSummary = (c: SwimClock): Record<string, unknown> => {
  const since = (x?: number) => (x === undefined || c.tSep === undefined ? null : r(x - c.tSep, 3));
  return { cause: c.cause ?? null, tSep: r(c.tSep ?? null, 3), dSep: c.dSep ?? null, grab: since(c.tGrab), on: since(c.tOn), onKind: c.onKind ?? null, lie: since(c.tLie), reFalls: c.reFalls, brMin: r(c.brMin, 4), ltMax: r(c.ltMax, 1), snapped: c.snapped ? 1 : 0, rescue: since(c.rescueAt), out: since(c.out) };
};

/** H1: `FLAT_SEQ=bare,duck,fall` (any of them, in that order): fresh sessions of his rider on still water (`PlaneWater`, 20 m deep). */
function oceanFlat(seq: string, opts: Record<string, unknown>, search: string): void {
  const parts = seq.split(',').filter(Boolean);
  for (const p of parts) if (!['bare', 'duck', 'fall', 'bench'].includes(p)) throw new Error(`FLAT_SEQ: unknown ${p}`);
  const make = (): { water: PlaneWater; session: RideSession } => {
    const water = new PlaneWater({ depth: 20 });
    const session = new RideSession(opts as ConstructorParameters<typeof RideSession>[0]);
    session.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone' }, water);
    return { water, session };
  };
  emit({ kind: 'control', mode: 'flat', seq: parts, search, riderOptions: opts });
  if (parts.includes('bare')) {
    // The riderless board: placed level, the rider taken off it before any step (as the duck's own start does), the
    // board alone stepped. Settled 15 s; then released at rest from the settled state turned 15 deg in roll, 10 deg in
    // pitch (nose up), and moved 5 cm down.
    const { water, session } = make();
    const board = session.board as Any;
    board.rider = undefined;
    const run = (seg: string, seconds: number, every: number): void => {
      const n = Math.round(seconds / STEP);
      for (let k = 0; k < n; k += 1) {
        board.plateAllowed = false;
        board.step(STEP, water);
        if ((k + 1) % every === 0) emit({ kind: 'bare', seg, t: r((k + 1) * STEP), ...oceanBoard(board, water) });
      }
    };
    run('settle', 15, 1);
    const pos = (board.position as Vector3).clone();
    const q = (board.orientation as Any).clone();
    const fwd = new Vector3(0, 0, 1).applyQuaternion(q);
    const left = new Vector3(1, 0, 0).applyQuaternion(q);
    for (const [seg, axis, angle, dy] of [['roll15', fwd, 15, 0], ['pitch10', left, -10, 0], ['heave5', fwd, 0, -0.05]] as const) {
      const turn = new (q.constructor as Any)().setFromAxisAngle(axis, (angle * Math.PI) / 180);
      board.place(pos.clone().add(new Vector3(0, dy, 0)), turn.multiply(q.clone()), new Vector3(), new Vector3());
      emit({ kind: 'bare', seg, t: 0, ...oceanBoard(board, water) });
      run(seg, 10, 1);
    }
  }
  if (parts.includes('duck')) {
    // The duck dive (state 7): 2 s lying, then (cruise) 4 s paddling, then the press held `hold` s, then let go for 10 s.
    for (const from of ['rest', 'cruise'] as const) for (const hold of [1.5, 3]) {
      const { water, session } = make();
      const idle = { paddle: false, popUp: false, steer: 0 };
      for (let k = 0; k < 120; k += 1) session.step(STEP, water, idle);
      if (from === 'cruise') for (let k = 0; k < 240; k += 1) session.step(STEP, water, { ...idle, paddle: true });
      const board = session.board as Any;
      const seg = `duck${hold}@${from}`;
      emit({ kind: 'dk', seg, t: 0, ...oceanBoard(board, water), ...oceanPerson(session, water) });
      const start = oceanBoard(board, water);
      let end: string | null = null; let endAt: number | null = null; let joinV: number | null = null; let lastJv: number | null = null;
      let flips = 0; let flipsBig = 0; let lastSign = 0; let lastBig = 0; let rollMax = 0; let deck = 0; let nose = 0; let tail = 0; let pitch03: unknown = null; let brMin = 1;
      let lost = false; let lieAt: number | null = null;
      const n = Math.round((hold + 10) / STEP);
      for (let k = 0; k < n; k += 1) {
        const t = k * STEP;
        const wasDucking = session.ducking;
        session.step(STEP, water, { ...idle, duckDive: t < hold ? 1 : 0 });
        const b = oceanBoard(board, water);
        const pr = oceanPerson(session, water);
        emit({ kind: 'dk', seg, t: r(t + STEP), ...b, ...pr });
        if (pr.jv !== undefined && session.ducking) lastJv = pr.jv as number;
        if (Math.abs(t - 0.3) < STEP / 2) pitch03 = b.pit;
        if (t < hold) {
          const wr = b.wr as number;
          const sgn = Math.sign(wr);
          if (sgn !== 0 && lastSign !== 0 && sgn !== lastSign) flips += 1;
          if (sgn !== 0) lastSign = sgn;
          if (Math.abs(wr) > 0.5 * DEG) { if (lastBig !== 0 && sgn !== lastBig) flipsBig += 1; lastBig = sgn; }
        }
        rollMax = Math.max(rollMax, Math.abs(b.rol as number));
        deck = Math.max(deck, (b.dM as number) ?? 0); nose = Math.max(nose, (b.dN as number) ?? 0); tail = Math.max(tail, (b.dT as number) ?? 0);
        brMin = Math.min(brMin, session.breath.level);
        if (wasDucking && !session.ducking && end === null) {
          endAt = r(t + STEP - hold, 3);
          end = session.rider.attached ? 'hand-back' : session.recovery.state !== 'free' ? 'timeout' : 'grip-lost';
          joinV = lastJv;
          if (end === 'grip-lost') lost = true;
        }
        if (lieAt === null && end !== null && session.rider.attached && !session.rider.climbingOn && session.phase === 'prone') lieAt = r(t + STEP - hold, 3);
      }
      emit({
        kind: 'dkx', seg, hold, from, speed0: start.vG, pitch0: start.pit, pitch03, deck: r(deck, 3), nose: r(nose, 3), tail: r(tail, 3), rollMax: r(rollMax, 2),
        flips: r(flips / hold, 2), flipsBig: r(flipsBig / hold, 2), end, endAfterLetGo: endAt, joinV, lieAfterLetGo: lieAt, kept: !lost && (session.rider.attached || session.ducking || session.recovery.state !== 'free') ? 1 : 0, brMin: r(brMin, 4),
      });
    }
  }
  if (parts.includes('fall')) {
    // The falls (states 3-6): his rider prone at 4 m/s, or standing at 5 m/s, for 0.5 s, then let go (`separate`) if
    // still on; then 20 s of a swim-back script.
    for (const fall of ['prone-fling4', 'standing5'] as const) for (const script of OCEAN_SCRIPTS) {
      const water = new PlaneWater({ depth: 20 });
      const session = new RideSession(opts as ConstructorParameters<typeof RideSession>[0]);
      const standing = fall === 'standing5';
      session.place({ x: 0, z: 0, heading: 0, speed: standing ? 5 : 4, phase: standing ? 'standing' : 'prone', followSurface: true }, water);
      const seg = `${fall}:${script}`;
      const clock = newSwimClock();
      const idle = { paddle: false, popUp: false, steer: 0 };
      for (let k = 0; k < 30; k += 1) { session.step(STEP, water, idle); tickSwimClock(clock, session, STEP); }
      if (session.rider.attached) session.separate('balance');
      // 3.9k part 5: the climb rows (`CLIMB_DIAG=on`; read only).
      installClimbDiag(session, water, emit, { seg }, () => clock.t);
      let n = 0;
      const total = Math.round(20 / STEP);
      for (let k = 0; k < total; k += 1) {
        const input = oceanInput(script, session, n);
        if (!session.rider.attached) n += 1;
        session.step(STEP, water, input as unknown as Parameters<RideSession['step']>[2]);
        tickSwimClock(clock, session, STEP);
        climbDiagRow(session, water);
        if ((k + 1) % 6 === 0) emit({ kind: 'fw', seg, t: r(clock.t), ...oceanPerson(session, water), ...oceanBoard(session.board, water) });
      }
      emit({ kind: 'fwx', seg, fall, script, ...swimSummary(clock) });
    }
  }
  if (parts.includes('bench')) {
    // 3.9k part 7 (the climb bench, `docs/research/stability/climb-under/REGISTRATION.md`): falls from a ride on still
    // water, varied. His rider standing at `speed` m/s, the stick held at `steer` for `hold` s (the board leans into the
    // carve), then let go (`separate`) if still on; then 20 s of a swim-back script, as `fall`.
    for (const speed of [4, 5, 6]) for (const steer of [-1, 0, 1]) for (const hold of [0.3, 0.5, 0.8]) for (const script of ['swim', 'reel', 'both'] as const) {
      const water = new PlaneWater({ depth: 20 });
      const session = new RideSession(opts as ConstructorParameters<typeof RideSession>[0]);
      session.place({ x: 0, z: 0, heading: 0, speed, phase: 'standing', followSurface: true }, water);
      const seg = `s${speed}${steer < 0 ? 'R' : steer > 0 ? 'L' : 'C'}${hold}:${script}`;
      const clock = newSwimClock();
      const ride = { paddle: false, popUp: false, steer };
      const steps = Math.round(hold / STEP);
      for (let k = 0; k < steps; k += 1) { session.step(STEP, water, ride); tickSwimClock(clock, session, STEP); }
      const fellOwn = !session.rider.attached;
      if (session.rider.attached) session.separate('balance');
      installClimbDiag(session, water, emit, { seg }, () => clock.t);
      let n = 0;
      const total = Math.round(20 / STEP);
      for (let k = 0; k < total; k += 1) {
        const input = oceanInput(script, session, n);
        if (!session.rider.attached) n += 1;
        session.step(STEP, water, input as unknown as Parameters<RideSession['step']>[2]);
        tickSwimClock(clock, session, STEP);
        climbDiagRow(session, water);
        if ((k + 1) % 6 === 0) emit({ kind: 'fw', seg, t: r(clock.t), ...oceanPerson(session, water), ...oceanBoard(session.board, water) });
      }
      emit({ kind: 'fwx', seg, fall: 'bench', speed, steer, hold, fellOwn: fellOwn ? 1 : 0, script, ...swimSummary(clock) });
    }
  }
  emit({ kind: 'done' });
}

/** H2: `TAIL=<script>:<s>` (`reel+swim` is `both`). */
const TAIL = process.env.TAIL;
const TAIL_SCRIPT = (TAIL ? (TAIL.split(':')[0] === 'reel+swim' ? 'both' : TAIL.split(':')[0]) : 'both') as OceanScript;
const TAIL_S = TAIL ? Number(TAIL.split(':')[1] ?? 20) : 0;
if (TAIL && (!OCEAN_SCRIPTS.includes(TAIL_SCRIPT) || !(TAIL_S > 0))) throw new Error(`TAIL ${TAIL}`);
interface OceanTail { session: RideSession; emit: (line: unknown) => void; wave: number; script: string; cause: string; stood: number; clock: SwimClock; k: number; n: number; etaPrev?: number; done: boolean }
function startTail(session: RideSession, emitTo: (line: unknown) => void, wave: number, script: string, stood: boolean): OceanTail {
  const clock = newSwimClock();
  clock.tSep = 0;
  clock.wasOn = false;
  clock.dSep = session.surfer.active ? r(session.surfer.getPartPosition('torso', oA).distanceTo(session.board.centerOfMass), 3) ?? undefined : undefined;
  return { session, emit: emitTo, wave, script, cause: session.separation ?? '?', stood: stood ? 1 : 0, clock, k: 0, n: 0, done: false };
}
function stepTail(tl: OceanTail, water: SurfWater): void {
  const { session } = tl;
  const input = oceanInput(TAIL_SCRIPT, session, tl.n);
  if (!session.rider.attached) tl.n += 1;
  // 3.9k part 5: the climb rows (`CLIMB_DIAG=on`; read only).
  if (tl.k === 0) installClimbDiag(session, water, tl.emit, { script: tl.script, wave: tl.wave }, () => tl.k * STEP);
  session.step(STEP, water, input as unknown as Parameters<RideSession['step']>[2]);
  tickSwimClock(tl.clock, session, STEP);
  tl.k += 1;
  climbDiagRow(session, water);
  const p = session.board.position;
  const eta = water.surfaceAt(p.x, p.z);
  const dEta = tl.etaPrev === undefined ? null : (eta - tl.etaPrev) / STEP;
  tl.etaPrev = eta;
  if (tl.k % 6 === 0) tl.emit({ kind: 'sw', script: tl.script, wave: tl.wave, t: r(tl.k * STEP), dEta: r(dEta, 4), ...oceanPerson(session, water), ...oceanBoard(session.board, water) });
  if (tl.k * STEP >= TAIL_S - 1e-9) {
    tl.done = true;
    tl.emit({ kind: 'swx', script: tl.script, wave: tl.wave, tail: TAIL_SCRIPT, stood: tl.stood, ...swimSummary(tl.clock), cause: tl.cause });
  }
}

// ---------------------------------------------------------------------------------------------------------------
// 3.9k part 5 (the re-fall after climbing back on, `docs/research/stability/climb-hold/REGISTRATION.md`): `CLIMB_DIAG=on`,
// read-only rows on H1's falls and H2's tails. Unset, nothing below is installed and every row is part 4's.
//   `cj`: each climb on, from a wrapper of `RideSession.climbOn` (it reads, calls the original with its own argument, reads);
//   `cs`: each separation after the first, from a wrapper of `AttachedRider.separate` (it reads, then calls the original);
//   `cd`: every step from the first grab on (held, on the board, or free again).
// Lengths in m in the board's own frame (x to its left, y up, z to the nose; 0 at the board's centre); moments in N·m.
// The round's switch arms (`&climbLevel=world|water|rail`) were read by the bundle built at 310cc3e1; the switch is out of
// `src` since (phase 2 stopped, amendment A3), so this file no longer passes the key on.
// ---------------------------------------------------------------------------------------------------------------
const CLIMB_DIAG = process.env.CLIMB_DIAG === 'on';
interface ClimbDiag { emit: (line: unknown) => void; tag: Record<string, unknown>; clock: () => number; grabbed: boolean; onAt?: number; lieAt?: number; climbs: number }
const climbDiags = new WeakMap<RideSession, ClimbDiag>();
const climbSample = createWaterSample();
const dQ = new Vector3(); const dR = new Vector3(); const dS = new Vector3(); const dT = new Vector3();
const vec = (v: { x: number; y: number; z: number }, n = 3): (number | null)[] => [r(v.x, n), r(v.y, n), r(v.z, n)];
/** A world vector on the board's own axes. */
function onBoard(board: Any, world: Vector3, out: Vector3): Vector3 {
  return out.copy(world).applyQuaternion(board.orientation.clone().invert());
}
/** The board's attitude for the climb rows: `oceanBoard`'s, plus the deck normal's vertical part, its yaw rate and the roll and pitch ledgers. */
function climbBoard(board: Any, water: SurfWater): Record<string, unknown> {
  const up = dQ.set(0, 1, 0).applyQuaternion(board.orientation).y;
  const w = onBoard(board, board.angularVelocity, dR);
  const q = board.roll; const p = board.pitch;
  // The water's surface under the board (as `RideSession.waterLevel` reads it): `lw`, the deck's normal on the surface's
  // (1 lying level with the water); `ws`, the surface's slope from the horizontal, degrees; `rw`, the board's roll from
  // the water's level, degrees (+ its +x rail up, as `rol` from the world's).
  const under = water.sampleAt(board.position.x, board.position.y, board.position.z, climbSample);
  const wet = under.wet && !under.outsideDomain && under.normalY > 0;
  const wn = dS.set(wet ? under.normalX : 0, wet ? under.normalY : 1, wet ? under.normalZ : 0);
  const deck = dT.set(0, 1, 0).applyQuaternion(board.orientation);
  const lw = deck.dot(wn);
  const rw = Math.asin(Math.max(-1, Math.min(1, dT.set(1, 0, 0).applyQuaternion(board.orientation).dot(wn)))) * DEG;
  return {
    ...oceanBoard(board, water), up: r(up, 4), wy: r(w.y * DEG, 2), lw: r(lw, 4), ws: r(Math.acos(Math.max(-1, Math.min(1, wn.y))) * DEG, 2), rw: r(rw, 2),
    rl: { b: r(q.buoyancy, 2), p: r(q.pressure, 2), am: r(q.addedMass, 2), rad: r(q.radiation, 2), fr: r(q.friction, 2), fin: r(q.fins, 2), rail: r(q.rails, 2), rid: r(q.rider, 2), tot: r(q.total, 2) },
    pl: { b: r(p.buoyancy, 2), p: r(p.pressure, 2), am: r(p.addedMass, 2), rad: r(p.radiation, 2), fr: r(p.friction, 2), rid: r(p.rider, 2), tot: r(p.total, 2) },
  };
}
/** The swimmer against the board: the centre of mass, chest and arms in the board's frame, its velocity against the board's there, its spin. */
function climbSwimmer(session: RideSession): Record<string, unknown> {
  const s = session.surfer as Any; const board = session.board as Any;
  const com = s.centerOfMass(dQ) as Vector3;
  const comL = board.toLocal(com, dR).clone();
  const mom = s.linearMomentum(dS) as Vector3;
  const rel = onBoard(board, mom.clone().divideScalar(s.mass).sub(board.velocityAt(com, dT)), dT).clone();
  const part = (name: string): (number | null)[] => vec(board.toLocal(s.getPartPosition(name, dQ), dR));
  const spin = onBoard(board, s.spin(dQ), dR).clone();
  const fwd = dS.set(0, 0, 1).applyQuaternion(board.orientation);
  return {
    sc: vec(comL), ch: part('torso'), pv: part('pelvis'), hL: part('leftArm'), hR: part('rightArm'), rv: vec(rel), ssp: vec(spin, 2),
    yawE: r(wrapPi(s.heading - Math.atan2(fwd.x, fwd.z)) * DEG, 1), cg: r(s.controlGain, 3), uw: s.underwater ? 1 : 0,
    ll: r(session.leash.length, 3), ld: r(session.leash.distance, 3), le: session.leash.end, lr: session.leash.reeling ? 1 : 0, lt: r(session.leash.tension, 1),
  };
}
/** The rider on the board: where the body is against where the posture puts it, the contact, the water on the body, its moments on the board. */
function climbRider(session: RideSession): Record<string, unknown> {
  const rd = session.rider as Any; const board = session.board as Any;
  const W = rd.mass * G;
  const b = board.toLocal(rd.position, dQ).clone();
  const J = onBoard(board, rd.stepImpulse, dR).clone();
  const wf = onBoard(board, rd.waterForce, dS).clone();
  // The moment of the rider's weight and water about the board's centre of mass (the last substep's), on the board's long
  // axis (+ lifts its +x rail, as the roll ledger) and lateral axis (+ lifts the nose, as the pitch ledger).
  const arm = dT.subVectors(rd.position, board.centerOfMass);
  const f = new Vector3(rd.waterForce.x, rd.waterForce.y - W, rd.waterForce.z);
  const m = arm.clone().cross(f).add(rd.waterMoment);
  const fwd = new Vector3(0, 0, 1).applyQuaternion(board.orientation);
  const left = new Vector3(1, 0, 0).applyQuaternion(board.orientation);
  const lt = rd.limitTime;
  return {
    cl: rd.climbing ? 1 : 0, ps: rd.phaseDuration > 0 ? r(rd.phaseTime / rd.phaseDuration, 3) : null,
    b: vec(b), g: vec(rd.localCenter), pe: r(rd.postureError, 3), lim: rd.limit, ltm: [r(lt.flight, 3), r(lt.tip, 3), r(lt.slip, 3), r(lt.impact, 3)],
    fli: r(rd.flightTime, 3), ic: rd.inContact ? 1 : 0, fe: rd.feasible ? 1 : 0, bal: r(rd.balance.x, 3),
    J: [r(J.x / (STEP * W), 3), r(J.y / (STEP * W), 3), r(J.z / (STEP * W), 3)], by: r(rd.buoyancy.y / W, 3), wf: vec(wf, 1),
    mR: r(m.dot(fwd), 1), mP: r(-m.dot(left), 1), rwl: r(Math.asin(Math.max(-1, Math.min(1, left.dot(rd.waterUp)))) * DEG, 2),
    rv: vec(onBoard(board, dS.subVectors(rd.velocity, board.velocityAt(rd.position, dQ)), dR)),
  };
}
function installClimbDiag(session: RideSession, water: SurfWater, emitTo: (line: unknown) => void, tag: Record<string, unknown>, clock: () => number): void {
  if (!CLIMB_DIAG || climbDiags.has(session)) return;
  const d: ClimbDiag = { emit: emitTo, tag, clock, grabbed: false, climbs: 0 };
  climbDiags.set(session, d);
  const s = session as Any; const rd = session.rider as Any; const board = session.board as Any;
  const climbOn = s.climbOn;
  s.climbOn = function wrapped(fromWater?: boolean): void {
    const sv = session.surfer as Any;
    const parts: (number | null)[][] = [];
    for (const name of RIDER_PARTS) parts.push(vec(board.toLocal(sv.getPartPosition(name, dQ), dR)));
    // 3.9k part 7: with `climbUnder` on, the recovery's read-out (`BoardRecovery.underReport`) at the join; absent when off.
    const rec = session.recovery as Any;
    const ur = rec.options?.climbUnder ? { ur: { ...rec.underReport } } : {};
    const pre = { ...climbSwimmer(session), parts, wb: vec(onBoard(board, board.angularVelocity, dQ), 2), al: session.recovery.aligned ? 1 : 0, ...climbBoard(board, water), ...ur };
    climbOn.call(session, fromWater);
    d.climbs += 1; d.onAt = d.clock() + STEP; d.lieAt = undefined;
    const rm = session.remount;
    d.emit({
      kind: 'cj', ...d.tag, t: r(d.clock() + STEP), n: d.climbs, fromWater: fromWater ? 1 : 0, pre,
      post: { g: vec(rd.localCenter), wb: vec(onBoard(board, board.angularVelocity, dQ), 2), rv: vec(onBoard(board, dS.subVectors(rd.velocity, board.velocity), dR)), vb: vec(board.velocity), before: vec(rm.before, 2), after: vec(rm.after, 2) },
    });
  };
  const separate = rd.separate;
  rd.separate = function wrapped(cause: string): void {
    d.emit({
      kind: 'cs', ...d.tag, t: r(d.clock() + STEP), cause, ft: rd.fallTest ?? null, sinceOn: d.onAt === undefined ? null : r(d.clock() + STEP - d.onAt, 3),
      sinceLie: d.lieAt === undefined ? null : r(d.clock() + STEP - d.lieAt, 3), ...climbRider(session), ...climbBoard(board, water),
    });
    separate.call(rd, cause);
  };
}
/** After a step: the lie's time, and the `cd` row from the first grab on. */
function climbDiagRow(session: RideSession, water: SurfWater): void {
  const d = climbDiags.get(session);
  if (!d) return;
  const on = session.rider.attached && !session.ducking;
  if (!d.grabbed && (on || session.recovery.state !== 'free')) d.grabbed = true;
  if (!d.grabbed) return;
  if (on && d.lieAt === undefined && !session.rider.climbingOn && session.phase === 'prone') d.lieAt = d.clock();
  const base = { kind: 'cd', ...d.tag, t: r(d.clock()), at: on ? 1 : 0, rec: session.recovery.state };
  if (on) d.emit({ ...base, ...climbRider(session), ...climbBoard(session.board, water) });
  else if ((session.surfer as Any).active) d.emit({ ...base, al: session.recovery.aligned ? 1 : 0, ...climbSwimmer(session), ...climbBoard(session.board, water) });
}

void Vector3;
if (MODE === 'tw') testWaveMode();
else if (MODE === 'organic') organicMode();
else if (MODE === 'flat') flatMode();
else throw new Error(`unknown MODE ${MODE}`);
