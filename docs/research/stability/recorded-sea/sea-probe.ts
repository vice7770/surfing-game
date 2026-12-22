// The recorded sea (recorded-sea/README.md): a copy of `../felt-lean/felt-probe.ts` with these changes and nothing else.
//   (1) `REC_SEA=<folder>`: each wave's water is kept, every step from its placement to 8.2 s after its riders stand
//       (`seaRecord.ts`); a wave on which nobody stands is dropped. The rides are the probe's own, unchanged.
//   (2) `RIDE_SEA=<folder>`: no sea is stepped. The riders ride the recorded waves (`RIDE_WAVES=2,5` for some of them), on the
//       game's own sampling code. A ride that reads water outside the recording is stopped and writes a `left` row.
//   (3) `&only=` takes three more values: `S`, the straight ride (`hisway`); `N` and `K`, the 1 s stick left and right in the normal stance and in Crouch (`none:`, `crouch:`).
//   (4) `&pol=<name>`, a variant's own key: that variant's riders take the balance settings of that name in the JSON file `POL`
//       (`policy.ts`).
//   (5) `SLIM=on`: no row per step. Each ride writes one `ride` row at the end: the stick, the heading, the board's roll, the
//       body's lean, the speed through the water and the reserve on every standing step (and the climb drive's phase and heading).
//   (7) `PULSE=<json>` (with `RIDE_SEA`): test pushes on copies in the middle of a turn (`pulse.ts`).
//   (6) `FORK=on` (with `RIDE_SEA`): one rider paddles in for every ride that takes the same switches, and each ride goes on from
//       a copy of it made on the step the pop-up is asked (`fork.ts`). Nothing a drive or a setting changes comes before that.
//   (8) The stance table's drives, `way:normal:<drive>` and `way:medium:<drive>`: `hisway:<drive>` with no stance or with Crouch held. `&only=` `NL`, `NT`, `NC` are the normal stance's 2 s stick,
//       1 s stick (four) and climbs; `KL`, `KT`, `KC` Crouch's. The line and surf drives (10, 11) too, by their names in `SURF`: `way:normal:line0.8-50-4L`.
//   (9) The steep wave (claude/steep-ride): `seaRecord.ts` keeps the steep part's lanes; `PLACEROW=on` (with `SLIM=on`) adds to the ride's row, for
//       every standing step, the metres ahead of the crest (`ah`, null where the wave frame is not valid), the water's steepness under the
//       board (`sl`, deg, the surface's whole slope at the board's centre of mass) and the board's place (`px`, `pz`, m). `&only=A` is the
//       angled start (3.9u): 15, 30 and 45 deg, each with the S-line's stick and with the stick centred (`:c`).
//  (10) The surf drive, `hisway:surf<t0>-<deg>-<near>[L|R]` (`&only=U`, the names in `SURF`, comma separated): a surfer who steers by the wave. Nothing is
//       written into the game but the stick. The side is the open one, or the one named. From <t0> s after the stand the stick is held full toward that side
//       until the heading, carried on by its own rate over 0.4 s, reaches <deg> from the wave's travel; then it holds that heading. When the crest is <near> m
//       behind, or will be within 0.5 s, it turns down to 15 deg; more than 7 m ahead, a second or more after that turn began, it turns up again. Holding and
//       turning down the stick is 1.2 per rad of what is left, carried on the same way, and at most 0.6 (the turn down: 1).
//       With `c<at>-<back>-<ret>` after the side it cuts back (clip 46's move): from <at> s after the stand the stick is held full the other way until the heading,
//       carried on the same way, has gone through straight in to <back> deg on the other side; then full back again to <ret> deg on the first side, and held there. `c<at>n<m>-...` waits from <at> s on until the crest is <m> m behind: it starts high on the face.
//       `s<d>` after <ret>: Snap held too for <d> s from the order to turn back (clip 48).
//       `c<at>n<m>k<deg>` instead of `-<back>-<ret>`: a Snap (clip 49). The stick full the other way only until the heading, carried on, has come down to <deg> on the first side, and held there; `s<d>` ends with that turn at the latest.
//  (11) The line drive, `hisway:line<gain>[-<most>-<per>][L|R]`, and `hisway:angle<D>:line<gain>...` (put down at D deg as `angle<D>` is): a surfer who keeps his way along the wave.
//       Nothing is written into the game but the stick, from the first standing step. He aims his path, not his board, at the course that keeps pace with the crest
//       (the cosine of it is the crest's speed over his own), <per> deg (8) more for each metre over 4 m ahead of the crest and less under it, held to 0 to <most> deg (70); the stick is
//       <gain> per rad of what is left plus a slow part (0.4 a second per rad, at most 0.5).
//       With `e<lead>a<place>` after the side he aims for where he and his speed will be <lead> seconds on, and for <place> m ahead of the crest instead of 4 (the orchestration's, claude/steep-ride 20969ef73).
//  (12) `FOOT=right`: the right foot forward (the game's setting `goofy`), to tell the rider's own left and right from the wave's.
//  (13) Snap in the middle of a turn, `snapin<t>-<d>:left|right` (`&only=J`): his way with Compress, and Snap held too from <t> s after the stick for <d> s. `&only=Q`: the stability report's Snap, held from 0.2 s.
//  (14) His pump, twice, `pump:left|right` (`&only=P`): R2 alone, R2 let go while the board goes up and pressed again as it goes down. `pumpcrouch:left|right`: the same with L2 held the whole ride, so the legs go from
//       Crouch to Compress and back (the deeper stance counts, `bothHeld=deeper`). The stick and the triggers are the movement score's (`../move-score/moves.ts` on claude/move-score), from 1.0 s after the stand, 1.05 s a pump.
//  (15) `waterPicture`, `standRise`, `kneeEnd`, `balanceKnees`, `legPace`, `comeUp`, `leanIn` and `dipEnd` in `RIDER_KEYS`, so a variant's address brings them to the rider where the game has them (the port's check against this bench).
//  (16) `LENS_FROM=<a log of the lenses>` lays the recorded sea's own foam lenses through the roller each step (`lensLog.ts`; `LENS_LOG` writes such a log from a live sea), so `?foamLayer=steady` (claude/foam-steps, which this bench needs for it)
//       can be ridden on the recorded seas. `LENSROW=on` writes the layer under the board, `POP_AT=<wave>:<s>` presses stand-up at a time, `PRONEROW` prints the lying rider.
//  (17) `TURN_TRIM=<-1..1>`: the trim held while the stick steers. `SLOW_TRIM=<speed>[:<trim>]`: the trim while the board is slow, until it is 1 m/s over that speed again.
//  (18) `AFTER_ORDER=<s>` ends a ride of the line drive that long after its order to turn back. A variant with `curved.jab` or `curved.face.fromOrder` gets the seconds since that order, and the new side, on its controller (`order`).
//  (19) Clip 48's presses, on a surf drive with a cutback: `CLIP_L2=on` L2 held the whole ride under R2; `CLIP_REST=<m>` R2 let go while the board holds its way up along the wave, until the crest is <m> m further behind than where
//       the turn back begins (`CLIP_REST_LEAN=<deg>`: and only once the lean has come back to that or less; `CLIP_LEAD=<s>`: already that long before the stick is let go, and with `CLIP_REST_LEAN` down again from then on until the lean is back, or with `CLIP_KEEP=fold` as deep as the legs are folded then; `CLIP_LATE=<s>`: that long after the stick); `CLIP_BACK=<0..1>` the weight back by that much from the order to turn back until the nose points straight in; `CLIP_UP=1` R2 let go once the board has come round again; `CLIP_PUMP=<s>` R2 let go for 0.3 s (`CLIP_GAP=<s>`) from <s> s after the stand, and `CLIP_RAMP=<s>` pressed again over that many seconds, not at once. `CLIP_MIND=<s>,<same|other|press>`: that long after the stick is let go the player changes their mind: full stick on the same side again, on the other side, or Compress pressed again. `CLIP_TOP=<s>`: the stance stays let go that long after the order to turn back (a turn at the top on long legs). `CLIP_CUT=<s>`: the order to turn back comes that long after the stick was let go, wherever the crest is. `CLIP_NEAR=<m>`, with it: and only once the board is no more than <m> m ahead of the crest.
//  (20) `BACKROW=on` (with `SLIM=on`): `bk`, six numbers a row: the weight's share on the back foot, the centre fin's angle to the water, the nose against the board's way through the water, that way on `h`'s scale, the yaw rate and the nose's height.
//  (21) `SOFT=<s>`: Compress pressed while the surfer leans `SOFT_LEAN` degrees or more (10) and the stick steers goes down from where the legs are, Crouch's share of the depth to all of it in that many seconds; pressed upright, or with the stick in the middle, at once.
//  (22) `LIP_HOLD=<0..1>`: after the first turn of the surf drive the stick goes no further than this to hold its way (0.6); 0 lets the stick go, so the nose comes round as far as it runs by itself (standing up out of the bottom turn, gap G1).
//  (23) `LEANROW=on` (with `SLIM=on`): `lg`, the game's own books of the body's lean, the step's means: the moments on the body about the feet by source (N·m, + = toward the board's left, the sign of `b`), what the feet's own movement under the body takes, the lean's acceleration and its two halves (deg/s²), and the moments on the board about its long axis by source (N·m).
//  (24) `PRESS=<file.json>` (`press.ts`): a ride of the surf drive with a cutback is copied at its order to turn back, once for every press in the file, and each copy rides on with that press. One row `press` for each copy; `PRESS_ROWS=on` keeps its `ride` row too.
//  (25) `CLIP_THEN=<s>:<what>[:<for>],...`, on a surf drive: what the player does from <s> s after the stick is let go, for <for> s (to the end). `free` the stick and both stances let go, `stick<x>` the stick at <x> toward the turn's side,
//       `ease<x>` Compress at <x>, `shake<x>` Compress let go and back to <x> ten times a second, `quiver<x>` Compress held and eased by <x> ten times a second, `crouch<x>`, `snap`, `hand`, and `pump`, one press of the front pump. `CLIP_OFF=<s>` lets go that long after the stand, wherever the turn is. (Order 7's checks.)
//  (26) `FOOT=<when>[,<when>...]` (with `?backFoot=press`): when the surfer presses the back foot, on any drive: `<from>-<to>` s after the stand, `tap<n>` n times a second, `white<s>` for <s> s from the moment the board comes into foam,
//       `air<s>` and `land<s>` from the moment it leaves the water or is back in it, `turn<d>-<to>` from <d> to <to> s after the stick has gone over to the other side, `pulse` while Compress is down. `FOOT_PUMP=<s>` presses the front pump that long after the stand.
//       One row `footwatch` for each ride then: its steps with the press on, the weight's furthest place, whether anything was not a number, the place left at the fall, and how far the middle of the body went past the feet while it was on (`past`) and in the whole ride (`over`), m (under 0: inside them). `FOOT_WATCH=on` writes it for rides without a press too. (Order 8's checks.)
//   With none of these set, nothing is recorded or read and the probe is the felt-lean round's.
// The felt-lean round (felt-lean/REGISTRATION.md): a copy of `../deep-turn/carve-probe-dt.ts` (round B's, left untouched)
//   with these changes and nothing else. Read only: no hand, nothing written into the game.
//   (1) Vicente's address of today (`address.txt` on `claude/stability-today`, 36 switches): `deepen=on` is out of `OWNER`,
//       and the rest comes in `EXTRA` (the jobs file), but for `fastRail`, which every variant carries itself (`on`, or
//       `early` in the arm E).
//   (2) `bothHeld` and `feltLean` added to `RIDER_KEYS`, so the address's and the arms' reach the rider. `entryPace` was there.
//   (3) `&only=` takes two more values beside `LR` (the 2 s stick's two drives): `TT`, the 1 s stick's four (`hisway:left`,
//       `:right`, `:rev`, `:revR`), and `CL`, the climbs (`hisway:climb`, `:climb1`). So one process carries all eight drives of
//       every arm on one sea.
//   (4) `&lq=on`, a variant's own key: that variant's rides write `LQALL`'s `lq` row (the rest write none). With `LQALL=on`
//       every ride writes it, as before.
//   (5) On a rider with `?feltLean`, the `lq` row carries `fl`: [the weight of this tick, the miss that arrived on it: the
//       deck's roll (rad), its rate, the lean, its rate (rad/s), in the balance's signs]. `xh` stays the forecast before the
//       correction; the command read `xh` + the weight x the miss. On every other rider the row is round B's, field for field.
// Round B, the deep turn (deep-turn/REGISTRATION.md §1 and its amendment A1): a copy of `../carve-falls/carve-probe.ts`
//   (the shared bench, left untouched) with two changes and nothing else. Read only: nothing under `src/` or `scripts/` changes.
//   (1) the three local imports point at `../carve-falls/` (`rail-rows`, `am-tap`, `body-measure`), which are not copied;
//   (2) one read-only key, `LQALL=on`. Unset, nothing is read or written. Set, every standing step of every ride that is
//       not a held arm (and not the twin) writes 3.9q phase 19's `lq` row after the step's other rows and before its `bd`
//       row (the held arms keep writing their own with `LQTAP=on`): the balance's reference (`rx`, `ru`), its estimate
//       brought over the delay (`xh`), the ankle's gains (`k0`), the bias (`b0`), the raw and sent commands, the clamps
//       (`lo`, `hi`) and the tick count, with the model's own rows of this tick for the board's roll rate and the body's
//       bank rate (`ph1`, `ph3` of its state matrix, `g1`, `g3` of its command matrix), and the twist's side of the same
//       tick: its gains (`k1`), bias (`b1`), raw and sent torque (`raw1`, `sent1`), clamp (`tl`) and the model's yaw-rate
//       rows (`ph4`, `g4`). The tick's wrapper already keeps
//       the design (`keepDesign`, 3.8h) on every ride, so nothing the game reads is written and every other row is
//       unchanged (R0: every row but `lq` equals 3.9z phase 2's as text).
//   (3) Amendment A4 (probe P1, the stick let go): one key, `LETGO=<rate>,<speed>` (deg/s, m/s), and the drive suffix `:lg`
//       (`hisway:climb:lg`, `hisway:left:lg`, ...; refused without the key). A `:lg` ride is its plain drive in every way
//       but the stick the bot sends: on the step 4 steps after the deck first passes 30 deg toward a full stick (0.95 or
//       more), if the body's lean over the six steps around that crossing came in at <rate> or more (the lean 3 steps
//       after the crossing less the lean 3 steps before it, x 10) and the board's speed through the water at the crossing
//       was <speed> or more, the bot sends no steer until the body's lean is back under 30 deg; then the drive's own
//       stick again. The crossing is armed again only after the deck has been under 30 deg. The reads are the state
//       after the last step (the `o` row's `roll` and `bank`, `vThrough`). Only the bot's own input changes: no hand,
//       nothing written into the game. Each let-go and each return writes an `lg` row. A plain drive is untouched, and
//       a `:lg` ride on which the rule never fires sends its plain drive's stick on every step (the zero dose).
// 3.9z phase 2 (rider-water/REGISTRATION-p2.md §5): one read-only key, `CAPROW=on`, and nothing else. Unset, nothing is
//   read or written. Set, a wrapper of `AttachedRider.captureStep` calls the original with its own arguments, then reads
//   (on the step's last call, so the last substep) the inputs the capture point read, in the board's axes (x across,
//   y up, z along): `vB` the body's world velocity, `vC` the board's centre-of-mass velocity, `wB` the board's angular
//   velocity, `rF` the feet's point less the board's centre of mass, `vR` the velocity `capture` was given, `n` the felt
//   vertical's unit vector, `fz` 1 if `capture` was frozen (light feet). And a `cp` row after each `b` row (and `wr`)
//   holds them with the split of the speed across: each part projected as `capture` projects the whole (u - (u.n) n),
//   across (x*) and along (z*): `a` the body (vB), `s` the slide (-vC), `y` the yaw swing (-(wB.y y) x rF), `r` the roll
//   swing (-(wB.z z) x rF), `p` the pitch swing (-(wB.x x) x rF); `xS` the state's own `speedAcross`, `xE` = xS less the
//   parts' sum, `xV` / `zV` = the projected `vR` less the parts' sum. Nothing in the game reads any of it (R0).
// 3.9z (rider-water/REGISTRATION.md §9): one read-only key, `WETROW=on`, and nothing else. Unset, nothing is read or
//   written. Set, a `wr` row after each `b` row (standing, attached), rebuilt at the step's end with `waterForces`' own
//   geometry (`partWorld`, `legFold`, `overHollow`'s deck plane, `applyWater`'s shares): `p` holds, for each body sphere
//   (slots 0-6, `RIDER_PARTS`), [the share `applyWater` gives (with the hollow), the surface line's share, the surface
//   over the sphere's centre (m, + above), the deck plane under the centre less the centre (m, null outside the planform),
//   the board's own deck depth at the patch nearest the sphere's board x, z (`deckDepth`, m, + under; null if none), the
//   lip's share (`applyWater`'s ceiling branch, 0 if none), the roller lens's share (0 if none), the sphere's board x and
//   z (m), its mean world force over the step (N, x y z, `reaction` / step), and that force's moment about the board's
//   centre of mass (N m) along the world up (yaw, the right-hand rule about +y) and along the
//   board's forward (roll)]; `h` the two hands' [mean world force x y z]; `cg` the board's own deck depth at the patch
//   nearest its centre line's middle (x 0, z 0); `pt` the board's pitch against the surface under its centre (deg, + nose
//   up: asin(forward.y) less atan of the surface's slope along forward); `r` the spheres' radii (m, first row of a
//   ride only). Riders never push the water, so every other row is unchanged (R0).
// 3.9y (later-cue/REGISTRATION.md): one key, `CUEGATE=on`, and nothing else. Unset, nothing is read or written and a
//   script with a gate suffix is refused. Set:
//   - a script may carry a gate suffix, `<script>:cue<X>` or `<script>:drop<P>` (`hisway:cue4.0`, `none:straight:drop8`):
//     that rider is `<script>` in every way except its pop. `:cue<X>` pops on the first frame on which today's cue (the
//     shipped cue, `today`) is lit and the board's speed through the water (`speedThroughWater`, the cue's own measure)
//     is at least X m/s, a plain AND with no latch; `:drop<P>` on the first frame on which the player's cue is lit and
//     the board's pitch (world, + nose up, `placeOf`'s `pit`) is at most -P deg. Both are read before the step, from the
//     same board state the cue reads. A rider whose gate never opens while it lies on the board never pops (no stand);
//   - every board while it lies down writes a `pr` row each step from its todayAt - 0.5 s (rows before todayAt are held
//     back until it is set): each riding board through its pop frame, the twin while the bench steps it. The row holds
//     the values read before the step: `t`, `ph`, `at`, `vW` (speedThroughWater), `pit` (deg, + nose up), `sl` (the
//     water's slope under the board, the `b` row's measure), `ff`, `aoc`, `fv` (the wave frame), `td` (today's cue lit),
//     `pc` (the player's cue lit), `acc` (vW less vW 18 steps before, over 0.3 s; null before), `g` (1 on the pop frame).
//   Riders never push the water, so every other rider's rows are unchanged (R0).
// 3.9x (stand-falls/REGISTRATION.md): one read-only key, `STANDROW=on`, and nothing else. Unset, nothing is read or
//   written. Set, after every other row of a step:
//   - every rider that has stood (not the twin), each attached standing step to tS 2.5 s: an `sx` row, the bottom's
//     immersion on the centre line 5 cm in from the tail and from the nose (3.5z's `tail` and `nose`, `take-off-stall.ts`:
//     the surface over the rocker's point less its height, m, + under), and on the tS 0 step the cue and pop times and the
//     pop-up's own report (`dur`, `lp` landingPeak, `fs` frontShare, `ref` refusal);
//   - the twin, each step from its todayAt - 0.5 s while it is stepped (attached or not): a `tx` row, its phase, speed
//     through the water and wave frame (valid, metres ahead of the crest, face fraction and height, crest speed), and the
//     bench's own arrival and passed times.
// 3.9v (carve-falls/BRIEF.md and the coordinator's amendment of 2026-12-13, 19:16 UTC): a copy of 3.9u's `turn-probe.ts`
//   (`claude/turn-speed` cf0abfe9) with these changes and nothing else. Read only except where an arm is named; nothing
//   under `src/` or `scripts/` changes.
//   (1) `deepPicture`, `deepScope`, `slipShare` and `slipEnd` added to `RIDER_KEYS`, so option B's addresses (3.6t, 3.6u,
//       3.6w) reach the rider.
//   (2) The knees' arms, a variant's own keys, acting inside the solve at the one place the cap acts (`AttachedRider.project`,
//       through 3.8a's knob `WOBBLE.kneeAt`, set for that call alone and put back): `&kneeK=K` reads the knees' strength as
//       K x `kneeStrength` at the leg's own length (KNEE_TORQUE x K at every depth); `&kneeY=E` adds the yielding leg,
//       x (1 + E x min(1, the leg's shortening rate after the solve / KNEE_Y_SPEED)). A rider with neither is not touched:
//       its `project` is called with its own arguments.
//   (3) The knees' tap, read only, on every rider: the `kv` row, a step's substeps summed (the demand along the deck's
//       normal against today's cap and against the cap applied).
//   (4) `&only=LR`, a variant's own key: that variant rides `hisway:left` and `hisway:right` only (the 2 s stick's two
//       drives), so one process carries the 1 s and the 2 s benches on one sea.
//   (5) `&railRows=G12|G12b` (`rail-rows.ts`: 3.9q phase 4's measured rail rows, only above 10.5 or 11.0 m/s), and a
//       process may carry several variants of one `railRows` arm (the 1 s and the 2 s sticks on one sea).
//   (6) 3.9v phase 2 (`docs/research/stability/fast-rail/BRIEF.md`): `fastRail` added to `RIDER_KEYS`, so a variant's
//       `&fastRail=on|early` (the game's own off-by-default switch, `src/physics/railRows.ts`) reaches the rider. It is
//       chosen per rider, so one process may carry it on and off side by side. The rows and the table's build moved
//       into `src` (`railRowsData.ts`, `railRows.ts`); `rail-rows.ts` keeps only the probe's push. Nothing else changes.
// 3.9u (turn-speed/BRIEF.md, phase 1): a copy of 3.9h's `climb-probe.ts` (`claude/climb-back`, itself 3.9q's
//   `sline-probe.ts` of `claude/held-line` 31718979 with the climb drive) with two changes and nothing else:
//   (1) the three local imports point at this folder (`./rail-rows`, `./am-tap`, `./body-measure`, copied from
//       `claude/held-line` 31718979 unchanged);
//   (2) `frontPump` and `climbUnder` added to `RIDER_KEYS`, so his address of today reaches the rider and the session
//       whole (`frontPump=legs` acts only on a press, which no script here makes; `climbUnder=on` acts only after a
//       fall). Every script, row and switch is the original's. Read only: nothing under `src/` or `scripts/` changes.
// 3.9u phase 1, the angled start (README, "The heading at the stand"): `hisway:angle<D>` (D 0, 10, 15, 20, 25, 30, 35, 40, 45
//   or 50) is `hisway:sline` (his way; the S-line's stick from tS 0.5 s) whose board is put back where it is on its first
//   standing step, after the step, as `hisway:place` places (`RideSession.place`: at its own speed through the water, the
//   rider plumb, the surface followed), with its nose D deg from the wave's travel toward the S-line's open side instead of
//   on the keep-pace heading. `hisway:angle<D>:c` is the same start with the stick centred for the whole ride (no S-line).
//   Its `pp` row carries `angle`. D 0 is the placement's own control. Probe-only: the start is not a take-off.
// 3.9h (climb-back/REGISTRATION.md §2.2 and amendment A.3): a copy of 3.9q's `../held-line/sline-probe.ts` with the
//   climb drive. `hisway:climb` and `hisway:climb1` are `hisway:sline` and `hisway:sline1` until the S-line's up turn
//   ends (1.2 s after the label below 0.2 of the face, or above 0.6 of it). From that step:
//   - the climb: stick = dir clamp(2.5 (85 deg - theta), -1, 1), theta the heading from the wave's travel (the wave
//     frame's direction, read before the step) toward the open side;
//   - the turn down on the first step that meets T1 (the frame valid, the crest closing by more than 0.5 m/s, and
//     (metres ahead - 4) / closing <= 0.9 s), T2 (above 0.6 of the face) or T3 (4.0 s after the label);
//   - the turn down and the line: stick = dir clamp(2.5 ((k + shift) - theta), -1, 1), k the keep-pace heading (as
//     `keepPace`, the crest's speed and k held through gaps; 50 deg if none was ever read), shift -10 deg under 2 m
//     ahead of the crest, +10 deg over 6 m, else 0;
//   - it climbs again on the first step below 0.2 of the face and over 6 m ahead, 1.0 s or more after a turn down began.
//   Its `c` row, each standing step of a climb ride (the values the drive read before the step). With `BODYROW=on`
//   the `bd` row (phase 17's, the body's place) is also written on S-line and climb rides. Both read only: every
//   other script and row is the original's. The three local imports point at `../held-line/`.
// 3.9q phase 22 (REGISTRATION.md amendment AE): `facePicture` added to `RIDER_KEYS`, so a variant's
//   `&facePicture=on|righting` (the game's own off-by-default switch, `src/physics/facePicture.ts`) reaches the rider.
//   Nothing else changes; unset, the probe is phase 21's.
// 3.9q phase 21 (REGISTRATION.md amendment AD): `OFFAIM=<deg>` (with `AIMHOLD=roll`) aims the ankle at the body's
//   offset from its own force line: from tS 0.5 s, a slow, rate-limited, capped integral of (target - the offset, plane A)
//   is added to the ankle's command after the roll term's removal, by the same rewrite. The offset is the leg line's
//   tilt (the centre of mass less the feet) less the tilt of the rider's mean contact force over the last 0.2 s, in
//   the plane across the heading, + toward the face. An `oa` row per standing held step carries the integral's state.
//   Unset, nothing is read or written.
// 3.9q phase 20 (REGISTRATION.md amendment AC): `AIMHOLD=roll` holds the balance's aim for the board's roll (states 0
//   and 1, the roll and its rate) at its own estimate on every tick. After the original tick, the probe's tick wrapper
//   (3.8h's) takes those states' term, -K0j (xh_j - ref_j), out of the ankle's command and writes the result into the
//   raw command (which the rider's ankle reads), the sent command and the filter's copy (the last entry of `commands`),
//   within the tick's own clamps. `AIMHOLD=roll+yaw` also the yaw rate (state 4). The `lq` row then carries the
//   original and the rewritten commands. Unset, nothing is read or written.
// 3.9q phase 19 (REGISTRATION.md amendment AB): `LQTAP=on` sets the balance's `keepDesign` (a copy of each tick's model,
//   gains and clamps; read only) on every attached rider, and writes an `lq` row per standing step of a held arm: the
//   reference (`ref.x`, `ref.u`), the estimate brought over the delay (`predicted`), the ankle's gains (`kept.k[0]`), the
//   bias, the raw and sent commands, the clamps and the tick count. Nothing the game reads is written.
// 3.9q phase 18 (REGISTRATION.md amendment AA): `<script>:lean<D>` (D 10 or 15) asks the body's lean D deg toward the
//   face through the player's own stick: the script's steer is s_f (D / 50) min(1, tS / 0.25), 50 deg the stick's full
//   lean (AttachedRider's RAIL_RANGE), s_f the side of the face (+1 when the board's left points up the face, from the
//   board's left and the face's s at the board on the first standing step, then held for the ride). `hisway:lean<D>` is
//   `hisway:slip0` with it (the yaw hand only); `hisway:bank20b:lean<D>` is `hisway:bank20b` with it. Its `bd` rows (now
//   on every held arm with `BODYROW=on`, so on `hisway:slip0` too) add `ss`, the side, on the lean arms.
// 3.9q phase 17 (REGISTRATION.md amendment Z): `hisway:bank<B>b` and `hisway:bank<B>h` put a share sigma (1 and 0.5) of
//   the bank hand's moment M (inside the solve, `HANDS` with bank) through the rider: rows 7 and 8 of the standing solve
//   (the body's lean across and forward, the ankle's and the standing body's pitch unknowns) get -sigma (M.rollAxis) / L
//   and -sigma (M.across) / L, whose reaction on the board is +sigma (M.rollAxis) rollAxis + sigma (M.across) across, as
//   the swing's and the hip's are; the board's own rows get M less that, so the board feels M either way. A substep solved
//   apart (`pushBoard`) gives the board the rest back (the body's share lost there); not standing, M on the board. The
//   `bk` row adds pr, pp (through the rider), pu (M.up, the board's alone), nP, nA, nU (substeps paired, apart, not
//   standing). `BODYROW=on`: a `bd` row per standing step of a bank arm (the body's place, Z.0).
// 3.9q phase 16 (REGISTRATION.md amendment Y): `HANDS=yaw,bank,push` (any of them) puts that probe hand inside the
//   board's own solve instead of kicking the bare board with `applyImpulse` before it: its angular impulse is added to
//   the solve's right-hand side (rhs[3..5], world) in `AttachedRider.coupleYaw`, which every attached substep calls
//   before the solve, as the rider's own push enters it. Unset, every hand kicks as it always did.
//   - push (W): tau h about f (rail) or -left (nose), as before; `PUSHRAMP` (s, default 0.25) its ramp.
//   - bank (V.2c): the same PI on beta, tau h about t.
//   - yaw (U.7's `slipHold` and phase 9's `holdYaw`): the same rate command about the world's vertical, served inside the
//     solve over each substep, J = (cmd - w_y)(h / T) / (S^-1)_yy, T = 1/60 s, S the 6 x 6 system after the rider's yaw
//     coupling (so the water's added mass and the rider's yaw share it). The `sh` row adds the hand's mean moments over
//     the step just run about the world's up (`yy`), f (`yq`) and -left (`ym`); `tau` is then `yy`.
//   The board's ledgers then hold the hand in their totals and their rider residuals (qRid, mRid): the reader takes it out.
// 3.9q phase 16 (REGISTRATION.md amendment X): `AMTAP=on` splits the roll ledger's added-mass entry by its booking site,
//   part and side of the board's centre line (`am-tap.ts`), in an `am` row after the yaw hand's `sh` row on every held
//   step. Read only: with it off nothing changes, and with it on every other row is the same.
// 3.9q phase 15 (REGISTRATION.md amendment W): a soft push instead of a lock, probe-only.
//   - `hisway:rail10`, `rail20`, `rail40`: `hisway:slip0` (U.7's yaw hold at target 0) with a constant moment of 10, 20
//     or 40 N m on the board alone about its own long axis f, rolling its uphill rail into the face (sign(f.t) at the
//     first held step, fixed for the ride); `hisway:nose20`, `nose40`: the same about the board's -left, lifting its
//     nose. Applied as the next step's substeps run (the same `BoardBody.substep` wrapper as phase 14), ramped in over
//     0.25 s from the first held step, as a couple of impulses +-tau h / (2 x 0.5 m) along the board's up at its centre
//     +-0.5 m along its left (rail) or its long axis (nose). Its `bp` row after the yaw hand's `sh` row: the push's
//     axis, size, sign and ramp, beta and the face's axes as phase 14's `bk` row, the push's mean moments over the step
//     just run about f (qH), about -left (mH) and about the world's up (yH), and the board's own qAct and mAct.
//     The ledgers leave the push out: qAct = qTot + qH and mAct = mTot + mH.
// 3.9q phase 14 (REGISTRATION.md amendment V, V.2b): the held bank into the face, probe-only.
//   - `hisway:bank0`, `bank7.5`, `bank15`, `bank20`, `bank25`, `bank30`, `bank35`: `hisway:slip0` (the keep-pace line,
//     the stick 0, U.7's yaw hold at target 0 under `SLIPHOLD=sys`) with a bank hand on the board alone, applied as the
//     next step's substeps run (a wrapper of `BoardBody.substep`; boards without a hand run it unchanged). Amendment
//     V.2c: the hand turns the board about t = n x s, the face's own level axis, because on this line the boards point
//     about 27 deg off the fall line and a moment about their long axis turns them mostly about the fall line instead.
//     Per substep, beta = atan2(bu.s, bu.n) with n = normalise(-slX, 1, -slZ) and s = normalise(y - (y.n) n) from the
//     water sampled at the board after the step's rows (held for the next step); tau = clamp(2000 e + I, +-2000) N m
//     with e = target - beta and I += 40000 e h (clamped +-2000, frozen while saturated), as two impulses
//     +-tau h / (2 x 0.5 m) along s at the board's centre +-0.5 m along n. The target ramps from beta at the first held
//     step to B over 0.25 s. Its `bk` row after the yaw hand's `sh` row: the target, beta, its rate, f.t and left.t,
//     the hand's mean moments over the step just run (qHb about t; qH about f, the roll ledger's datum; mH about the
//     board's -left, the pitch ledger's datum), the saturated share, the integral, and the board's own qAct and mAct,
//     f.I.(w_end - w_start)/dt and the same about -left. The ledgers book the substeps' own solve and so leave the hand
//     out: qAct = qTot + qH and mAct = mTot + mH. (V.2b's hand about f, skipped while |f.t| < 0.5, is replaced.)
//   - `hisway:slip0`, `slip2`, `slip4`, `slip6`, `slip8`, `slip10`: placed as `hisway:band` (the keep-pace line, unbroken
//     water only), the stick 0, and after each standing step from the placement, AFTER the step's last row, the board's
//     slide through the water held at sigma x N deg toward the low side (sigma = sign(-left_y) at the first held step,
//     +1 and flagged if |left_y| < sin 1 deg): the board's yaw rate set to clamp(w_path + 10 x (slip - sigma N), +-3)
//     rad/s, w_path the turn rate of the horizontal heading of the board's velocity through the water over the last
//     step (0 on the first held step), by `hisway:hold`'s yaw couple on the board alone (a pure couple: no net force).
//     An `sh` row after the hand: sigma, the target and the slip before it (deg), the yaw rate before and after it and
//     its command and w_path (rad/s), its moment `tau` (N m, the impulse over the step), the saturation, the flag.
//   - Every standing rider (not the twin): an `lc` row, the rider's mean contact force over the step (`contact.force`,
//     the rider's `stepImpulse` / dt, world N), read only. Every other row is unchanged.
//   - (amendment U.7) `SLIPHOLD=sys`: the hold takes the slide and the path's turn rate from the system's velocity
//     (board and rider, mass-weighted) through the water at the board, gain 4/s, clamp 1.5 rad/s; the `sh` row adds
//     `mode` 'sys' and `slipB` (the board's own slide, deg). Unset, U.2's hold as it rode.
//   - (amendment U.6) A variant's `&finToe=D` (degrees, the probe's own): on that variant's boards alone, each side fin's
//     spec is replaced by a copy with toe D (the shared spec objects are never written). Absent, nothing changes.
// 3.9q phase 11 (REGISTRATION.md amendment S): the fins' tap, read only. With `FINTAP=on`, every standing step of every
// rider (not the twin) writes an `fn` row to its own file beside the variant's (`<out>.fin.jsonl`), so the variant's own
// rows are unchanged. It repeats `BoardBody`'s fin loop on the state after the step (the fin's root and tip, the water
// sampled at the fin's mid-span, the immersed share, the fin's velocity through the water in the board's frame) and calls
// `finForce` itself, × `WOBBLE.fins` as the board does. Per fin (left, right, centre): the immersed share, the void
// fraction and the wet flag of its sample, the speed along its chord, the across speed split three ways (the board's
// centre moving through the water at the board's own sample, as the `b` row's slip; the board's rotation, ω × r; and the
// flow at the fin against the flow at the board's sample), the attack, the force along the fin's normal and the lift.
// The dose (amendment S) is the probe's `KNOBS=fins=f` (`wobbleKnobs.ts`), read by no address.
// 3.9q phase 10 (a) (REGISTRATION.md amendment R): the placement's own cost, three scripts, probe-only. Each is his way
// (`hisway`: Compress, the trim released, the stick 0, the script's input throughout), re-mounted on its first standing
// step, after the step, with the board kept on its own heading (no turn) and at its own speed through the water:
//   - `hisway:remount`: `RideSession.place` itself, as phases 8 and 9 place, with the turn at zero (`posture: 'plumb'`,
//     the surface followed);
//   - `hisway:remount:board`: its board part alone (`BoardBody.place` with the pose and velocity `place` computes);
//   - `hisway:remount:rider`: its rider part alone (the rider re-mounted plumb, `board.attach`, and the session's resets).
//   The `pp` row carries `remount` and the state the re-mount resets, before and after (`rmBefore`, `rmAfter`); the `pt`
//   row is written as for the placed rides (its `st` is the placed controller's, unused: the steer is the script's).
// 3.9q phase 9 (REGISTRATION.md amendment Q): two scripts, probe-only, placed as `hisway:place` (below) but only in
// unbroken water (the board's own water sample: breaking under 0.3 and void fraction 0.5 or less on the standing step;
// otherwise not placed, `pp` placed false, and the ride rides on as his way, stick 0).
//   - `hisway:band`, the gentle held line: the target T = k + shift, shift 0 while the wave frame's `aheadOfCrest` is
//     2-6 m, -10 deg (down, to run ahead) under 2 m, +10 deg (along, to let the crest come) over 6 m, 0 without a valid
//     frame; the aim A follows T at 20 deg/s at most (A = k at the placement); stick = clamp(2.5 x wrap(travel + dir x A -
//     heading), -0.35, 0.35).
//   - `hisway:hold`, the board's yaw held by the probe: the same A, the stick 0, and after each standing step the board's
//     yaw rate set to clamp(10 x wrap(travel + dir x A - heading), -1.5, 1.5) rad/s by a yaw couple on the board alone
//     (`BoardBody.applyImpulse`: two equal and opposite horizontal impulses 0.5 m either side of the centre of mass along
//     the board's horizontal forward line; the board's own yaw response from `inverseEffectiveMass` at the two points).
//     A rate servo, so its step is stable whatever the board's inertia. No `src` change.
//   Both write the `pt` row with `arm`, A, T, the shift, `aoc`, and the hold's yaw-rate command `wc` (rad/s), its torque
//   on the board alone `tau` (N m, the impulse over the step) and `sat` (the command at its 1.5 rad/s limit).
// 3.9q phase 8 (b) (REGISTRATION.md amendment P): one script and two read-only prints, probe-only.
//   - `hisway:place`: his way (`hisway`) to the stand. On its first standing step, after the step, the board is put back
//     where it is (`RideSession.place`) along the keep-pace heading, toward the open side (the S-line's rule, `openSide`),
//     at its own speed through the water, the rider plumb (`posture: 'plumb'`, D7) and the surface followed. The keep-pace
//     heading k, from the wave's travel d (the wave frame's direction): cos k = (c - f.d) / vW, c the wave frame's crest
//     speed, f the flow at the board, vW the speed through the water, so the board's shoreward speed over the ground is the
//     crest's. From the next step the stick holds it: stick = clamp(2.5 x wrap(travel + dir x (k + shift) - heading), -1, 1),
//     k read each step, shift +15 deg (up the face) while the face share (the wave frame's `faceFraction`) is under 0.35,
//     -15 deg over 0.65, else 0. Compress and the trim are his way's. A `pp` row at the placement (before and after) and a
//     `pt` row each standing step (the controller's reads before the step) are written; no other row changes.
//   - `PEEL=on`: a `pl` row every 0.25 s (15 steps) from the stand on every standing rider (not the twin): the crest
//     across the wave from the board (the highest surface from 5 m shoreward to 40 m seaward along d, 0.5 m steps), its
//     height over the trough within 25 m in front, then a walk along the crest each way (1 m steps, the crest re-found
//     within 4 m across) to the domain's edge (400 m at most): the first station with breaking 0.3 or more within 3 m of
//     the crest (water deeper than 0.5 m), its strength and its place along t = (dz, -dx); the first station where the
//     face's height is under half the board's; the station the walk stopped at. The peel rate is that place's change
//     since the last print, per second. And a `pf` row once per wave every 0.5 s from its first stand, 8 s: the crest
//     walked both ways from a tracked point, the breaking segments along it and the face's height every 10 m.
//   Off (another script, PEEL absent), nothing of it runs.
// 3.9q phase 5 (REGISTRATION.md amendment N): a variant's extra may carry `&railRows=F9|F11|F13`, read by this probe only
// (the game's address parser ignores it): before the sea or any rider is made, `rail-rows.ts` pushes that arm's rows into
// the game's rail table (`RAIL_SPEEDS`, `RAIL_PLANT`), which every design and the pull read at each call. The push is
// module state, so a process with `&railRows` must hold that one variant only. The push's record (the design cache's size
// at the push, the rows pushed, the correction and the pull at 11 and 12 m/s) goes to `<variant file>.rows.json`, not to
// the ride's rows. On every stand the rider's weights must have `heaveSense` off (the frozen and heave tables, which share
// `RAIL_SPEEDS`, have no 11 or 13 m/s rows). Without `&railRows` nothing changes.
// 3.9q phase 3 (REGISTRATION.md amendment K): a variant's extra may carry `&railCap=C` (degrees), read by this probe only
// (the game's address parser ignores it): each of that variant's riders gets the balance's schedule cap C, the value the
// rider option `balance.railCap` sets (`AttachedRider`'s constructor: (C x pi) / 180, SCHEDULE_RAIL_CAP's 12 without it).
// `RideSession` does not pass `balance` through, so the probe writes the rider's own field right after the session is made,
// before any step (the field is read only in the steps). Without `&railCap` nothing changes.
// 3.9q phase 2 (REGISTRATION.md amendment G): (1) `upTurn` added to `RIDER_KEYS`, so a variant's `&upTurn=rail|speed|ceiling`
// reaches the rider, and (2) a read-only `ut` object in the `o` row on a rider with the switch (`AttachedRider.upTurnProbe`).
// With the switch off every row is phase 1's.
// 3.9q, 1a (REGISTRATION.md §2): 3.9e's `exit-probe.ts` (3.9j's bench probe, copied) with one drive added and nothing
// else: the S-line from a real catch, `hisway:sline` (the controller from tS 0.5 s) and `hisway:sline1` (from tS 1.0 s,
// the bench's onset; descriptive). Every other script, row and switch is the original's. An S-line ride is his way
// (`hisway`: Compress from C_AT, the trim at +1 from the stand, released once vW >= TRIM_SPEED) with its stick set each
// step, before the step, from the face at the board (the solver's surface: W1's `fallAt`, ±0.5 m central differences
// for the fall line, ±8 m along it for the height and the share):
//   - the open side, chosen once on the first standing step (`sd` row): along the crest's tangent t = (-uz, ux) (u the
//     uphill unit), the side whose breaking front (W1b's `hold-tap.ts` scan: 0.5 m stations to 80 m, ±8 m across the
//     wave, the solver's breaking > 0 in water deeper than 0.5 m) is farther, a side with none counting as farther; on a
//     tie (both none, or equal), the side away from the upcoast peak (sign of x - upPeakX). dir +1 is +t;
//   - phase -2 (his way straight, stick 0) until tS reaches the drive's start (0.5 or 1.0 s);
//   - phase -1, C1's controller (3.9j's `stepBots`): stick = clamp(GAIN x wrap(fall heading + dir x 50 deg - heading),
//     -1, 1), GAIN 2.5;
//   - from phase -1 on, 3.9j's S-line triggers (C2/C2b, `bot-probe.ts`): the first step the share is below 0.2 starts
//     the up turn (stick dir); the first step an up turn has the share above 0.6, or 1.2 s after it began, starts the
//     down turn (stick -dir); released (stick 0) after it until the next share below 0.2. The down turn's end
//     (REGISTRATION.md §2.3; C2b's own end, psi <= 50 deg, ended it on its first step whenever the up turn stayed below
//     50 deg): psi <= its aim, or 1.2 s after it began. The aim is 50 deg when the down turn starts above 50 deg (C2b's
//     rule), else the psi the up turn started from (the turn back to where the up turn began);
//   - to the hold (HOLD, 8 s for 1a) or a fall.
// Each standing step of an S-line ride adds a read-only `s` row after the step: the phase and stick sent (`ph`, `st`),
// the share and psi the triggers read before the step (`shB`, `pB`), and after it the share `sh`, the face's height `H`,
// the fall line `fh` (deg) and the heading-, through-water- and ground-course psi (`pH`, `pW`, `pG`, deg, toward dir).
// 3.9q 1c (the coordinator's amendment 1, REGISTRATION.md): `BODY=on` adds a read-only body tap on the `hisway:sline`
// rides: every step from placement it draws the rider as the page does (`writeRiderSnapshot`, `readRiderSnapshot`,
// `RiderMotion`, `PosedBody` on surfer1's GLB skeleton) and, standing, writes the stance gauge's measures and the physics'
// own body to `OUT_DIR/body/<variant>/<group>_s<seed>_w<wave>.jsonl` (`k` rows; a `bodyMeta` row first). Off, nothing of
// it runs; the ride's own rows are the same either way (the control).
// 3.9e: 3.9d's `release-probe.ts` with (1) `exitEarly` added to `RIDER_KEYS`, so a variant's `&exitEarly=x1|x2` reaches
// the rider (its `cr` read-out is 3.9d's: x1 runs r3's exit, x2 r1's), and (2) the eased release (env EASE, s; 0 or absent
// = today's step): on a single steer (`<stance>:left|right`, `hisway:left|right`; not a reversal, not a shaped `~` script)
// the stick goes from its held value to 0 along a linear ramp of EASE s centred on the release REL = TURN_AT + turn's
// length, so the stick's integral over time (the turn's stick time) is today's. Nothing else changed.
// 3.9d: 3.9b's `stance-probe.ts` with (1) `carveRelease` added to `RIDER_KEYS`, so a variant's `&carveRelease=r1|r2|r3`
// reaches the rider, and (2) a read-only `cr` object in the `o` row, the exit's read-out (`AttachedRider.carveReleaseProbe`):
// `n` releases acted on, `ph` the phase (0 idle, 1 steering forward (r2), 2 the release, 3 the return), `sh` the pressure
// target's shift (m), `pu` the ankle's push (rad), `rl` the board's rail on the water (deg). Nothing else changes.
/**
 * **3.9b: `stance-probe.ts`** is 3.8y's `place-probe.ts` with one change and nothing else (REGISTRATION.md §4): `stanceFwd`
 * added to `RIDER_KEYS`, so a variant's `&stanceFwd=5|10|15` reaches the rider. Every row is 3.8y's, field for field; with
 * the switch on, the `p` row's `Sz` (the stance point) reads the moved stance.
 */
/**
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
import { Matrix4, Quaternion, Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { TEST_WAVE_STARTS, testWaveOverrides } from '../../../../src/game/testWave';
import { AttachedRider, EDGE_AHEAD_READ } from '../../../../src/physics/AttachedRider';
import { BoardBody as BoardBodyClass } from '../../../../src/physics/BoardBody';
import { BANK_SOURCES, bankLedger } from '../../../../src/physics/bankLedger';
import { HUMAN_ANKLE_DAMPING, HUMAN_ANKLE_STIFFNESS, stanceRoom } from '../../../../src/physics/humanBalance';
import { WOBBLE, wobbleOff } from '../../../../src/physics/wobbleKnobs';
import { ANKLE_HEIGHT, BONE_LENGTH, kneeStrength } from '../../../../src/physics/standingBody';
import { createFinForce, finForce } from '../../../../src/physics/finForces';
import type { BoardBody } from '../../../../src/physics/BoardBody';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { PredictiveController } from '../../../../src/physics/predictiveBalance';
import * as PB from '../../../../src/physics/predictiveBalance';
import { RAIL_ARMS, assertNoSink, pushRailRows, type RailArm } from '../carve-falls/rail-rows';
import { amRow, installAmTap } from '../carve-falls/am-tap';
import { RideSession, type RiderPlacement } from '../../../../src/physics/RideSession';
import { createWaterSample, type SurfWater } from '../../../../src/physics/SurfWater';
import { wettedShare } from '../../../../src/physics/hullForces';
import { MEASURED_RAIL_ROWS } from '../../../../src/physics/railRowsData';
import { deckHeight } from '../../../../src/physics/riderPosture';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge, type WaveFrame } from '../../../../src/physics/waveFrame';
import { SURF_ZONE_STEP, SurfZoneRunner, type RideRequest } from '../../../../src/wave/SurfZoneRunner';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';
import { TEST_WAVE, type TestWaveMode } from '../../../../src/wave/testWave';
import { canyonShape } from '../../../../src/wave/Bathymetry';
import type { BoussinesqSolver } from '../../../../src/wave/BoussinesqSolver';
import { readFileSync } from 'node:fs';
import { RiderMotion } from '../../../../src/scene/rig/riderMotion';
import { POINT, createRiderVisualState, readRiderSnapshot, type RiderVisualState } from '../../../../src/scene/rig/riderVisualState';
import { measurePoints } from '../../../../src/scene/rig/stanceGauge';
import { RIDER_SNAPSHOT, writeRiderSnapshot } from '../../../../src/wave/SurfZoneRunner';
import { SeaRecorder, SeaReplay, recordedWaves } from './seaRecord';
import { Captive } from './captive';
import { Linear, answered, preOf, rowOf } from './linear';
import { Knocks } from './knock';
import { Explore } from './explore';
import { attachPolicy, pacePolicy, type Policy } from './policy';
import { LensLogger, LensReplay } from './lensLog';
import { readdirSync as lsLens } from 'node:fs';
import { untold } from './told';
import { Pulses, type PulsePlan } from './pulse';
import { forkOf } from './fork';
import { Seen } from './seen';
import { AT as PRESS_AT, at as pressAt, pressButton, pressOn, pressRide, pressRow, pressImpulse, useBodyCurve, pressStick, pressZero, type Press, type PressRide } from './press';
import { SURFER1_HEIGHT, behindFrame, behindLean, bodyMeasures, bodyRig, type BodyRig } from '../carve-falls/body-measure';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI;
const STEP = 1 / 60;
const G = 9.81;
// The felt-lean round (header, 1): Vicente's address of 2026-12-15 has no `deepen=on`.
const OWNER = '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep';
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
// 3.9e: the eased release's length, s (0: today's step).
const EASE = Number(process.env.EASE ?? 0);
const OUT = process.env.OUT;
if (OUT) writeFileSync(OUT, '');
// The balance's table of the water's pushes with its roll column read again (`WATERFIX=<json>`: {straight: {speed: [roll, slip, yaw, rate]}, rail: {'speed|angle': the same}}, the lab's own
// axes and units), put in place before any balance is made. Without it the table is the game's.
if (process.env.WATERFIX) {
  const fix = JSON.parse(readFileSync(process.env.WATERFIX, 'utf8')) as { straight?: Record<string, number[]>; rail?: Record<string, number[]> };
  const put = (row: { roll: number[]; slip: number[]; yaw: number[]; rate: number[] } | undefined, k: number[], name: string): void => {
    if (!row) throw new Error(`WATERFIX: no row ${name}`);
    [row.roll[2], row.slip[2], row.yaw[2], row.rate[2]] = k;
  };
  for (const [v, k] of Object.entries(fix.straight ?? {})) put(PB.PLANT_SPEEDS[v], k, v);
  for (const [at, k] of Object.entries(fix.rail ?? {})) put(PB.RAIL_PLANT[at] ?? MEASURED_RAIL_ROWS[at], k, at);
}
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
// Round B, amendment A4 (header): the let-go's rule, [the lean's rate deg/s, the speed m/s], or null (the suffix refused).
const LETGO: [number, number] | null = (() => {
  const raw = process.env.LETGO;
  if (raw === undefined || raw === '') return null;
  const [a, b] = raw.split(/[,:]/).map(Number);
  if (!(a > 0) || !(b > 0)) throw new Error(`LETGO=${raw}: <rate deg/s>,<speed m/s>`);
  return [a, b];
})();
interface LetGo { leans: number[]; rollPrev: number; since: number; side: number; vz: number; off: boolean; n: number; row: Record<string, unknown> | null }
const letGos = new WeakMap<object, LetGo>();
interface Script { pump?: 'alone' | 'crouch'; snapIn?: [number, number]; name: string; stance: Stance; steer: number; trim: 'none' | 'release'; twin: boolean; shape: 'step' | 'ramp' | 'in' | 'out'; gate?: { speed?: number; drop?: number }; letGo?: number; lg?: boolean; pattern?: 'rev' | 'long'; sline?: number; climb?: boolean; angleDeg?: number; free?: boolean; placed?: boolean; band?: 'gentle' | 'hold' | 'slip'; slipDeg?: number; bankDeg?: number; bankBody?: number; leanDeg?: number; push?: { axis: 'rail' | 'nose'; M: number }; remount?: 'full' | 'board' | 'rider'; surf?: { t0: number; th: number; near: number; side: number; /** The cutback: from `at` s after the stand full stick the other way until `back` (rad) past straight in, then back to `ret`. */ cut?: { at: number; /** Not before the crest is this near behind, m (0: at once). */ high: number; back: number; ret: number; /** Snap held too, this long from the order to turn back (0: not at all), s. */ snap: number; down?: boolean } }; line?: { gain: number; side: number; most: number; per: number; early: number; at: number } }
function parseScript(full: string): Script {
  // 3.6b amendment 0.11: `<script>~ramp|~in|~out`, the steer's shape (the keys' AxisRamp in and out, in only, out only).
  const [name, shape] = full.split('~');
  if (shape !== undefined && !['ramp', 'in', 'out'].includes(shape)) throw new Error(`unknown shape in ${full}`);
  // 3.9y: `<script>:cue<X>` and `<script>:drop<P>`, the arms' pop gates (only with `CUEGATE=on`).
  const gm = /^(.+):(cue|drop)(\d+(?:\.\d+)?)$/.exec(name);
  if (gm) {
    if (!CUEGATE) throw new Error(`${full}: a gate suffix needs CUEGATE=on`);
    const gb = parseScriptBase(gm[1]);
    if (gb.twin) throw new Error(`${full}: the twin never pops`);
    return { ...gb, name: full, shape: (shape ?? 'step') as Script['shape'], gate: gm[2] === 'cue' ? { speed: Number(gm[3]) } : { drop: Number(gm[3]) } };
  }
  // Round B, amendment A4: `<script>:lg`, the stick let go by the rule (only with `LETGO=<rate>,<speed>`).
  if (name.endsWith(':lg')) {
    if (!LETGO) throw new Error(`${full}: the :lg suffix needs LETGO=<rate>,<speed>`);
    const lb = parseScriptBase(name.slice(0, -3));
    if (lb.twin) throw new Error(`${full}: the twin has no stick`);
    return { ...lb, name: full, shape: (shape ?? 'step') as Script['shape'], lg: true };
  }
  const base = parseScriptBase(name);
  return { ...base, name: full, shape: (shape ?? 'step') as Script['shape'] };
}
function parseScriptBase(name: string): Omit<Script, 'shape'> {
  // 3.9q phase 18 (amendment AA): the lean asked toward the face through the stick, on the held heading or the pair.
  const leanMatch = /^(hisway(?::bank20b)?):lean(10|15)$/.exec(name);
  if (leanMatch) return { ...parseScriptBase(leanMatch[1] === 'hisway' ? 'hisway:slip0' : leanMatch[1]), name, leanDeg: Number(leanMatch[2]) };
  if (name === 'twin') return { name, stance: 'none', steer: 0, trim: 'none', twin: true };
  if (name === 'hisway') return { name, stance: 'compress', steer: 0, trim: 'release', twin: false };
  // The recorded sea (header, 11): the line drive, from the take-off or put down at an angle.
  const lineMatch = /^hisway(?::angle(0|10|15|20|25|30|35|40|45|50))?:line(\d+(?:\.\d+)?)(?:-(\d+)-(\d+(?:\.\d+)?))?([LR])?(?:e(\d+(?:\.\d+)?)a(\d+(?:\.\d+)?))?$/.exec(name);
  if (lineMatch) return { name, stance: 'compress', steer: 0, trim: 'release', twin: false, line: { gain: Number(lineMatch[2]), side: lineMatch[5] === 'L' ? 1 : lineMatch[5] === 'R' ? -1 : 0, most: Number(lineMatch[3] ?? 70), per: Number(lineMatch[4] ?? 8), early: Number(lineMatch[6] ?? 0), at: Number(lineMatch[7] ?? 4) }, ...(lineMatch[1] ? { placed: true, angleDeg: Number(lineMatch[1]), free: true } : {}) };
  // The recorded sea (header, 10): the surf drive.
  const surfMatch = /^hisway:surf(\d+(?:\.\d+)?)-(\d+)-(\d+(?:\.\d+)?)([LR])?(?:c(\d+(?:\.\d+)?)(?:n(\d+(?:\.\d+)?))?(?:-(\d+)-(\d+)|k(\d+))(?:s(\d+(?:\.\d+)?))?)?$/.exec(name);
  if (surfMatch) return { name, stance: 'compress', steer: 0, trim: 'release', twin: false, surf: { t0: Number(surfMatch[1]), th: (Number(surfMatch[2]) * Math.PI) / 180, near: Number(surfMatch[3]), side: surfMatch[4] === 'L' ? 1 : surfMatch[4] === 'R' ? -1 : 0, ...(surfMatch[5] ? { cut: { at: Number(surfMatch[5]), high: Number(surfMatch[6] ?? 0), back: ((surfMatch[9] ? -Number(surfMatch[9]) : Number(surfMatch[7])) * Math.PI) / 180, ret: (Number(surfMatch[9] ?? surfMatch[8]) * Math.PI) / 180, snap: Number(surfMatch[10] ?? 0), ...(surfMatch[9] ? { down: true } : {}) } } : {}) } };
  // 3.9q: the S-line from a real catch (the controller from tS 0.5 s, or 1.0 s).
  // 3.9h: the climb drive (the S-line until its up turn ends; then `climbStick`).
  // 3.9h amendment D: `hisway:sline0` and `hisway:climb0`, the same drives with the S-line's controller from tS 0 (the first standing step).
  if (name === 'hisway:sline0') return { name, stance: 'compress', steer: 0, trim: 'release', twin: false, sline: 0.0 };
  if (name === 'hisway:climb0') return { name, stance: 'compress', steer: 0, trim: 'release', twin: false, sline: 0.0, climb: true };
  if (name === 'hisway:climb' || name === 'hisway:climb1') return { name, stance: 'compress', steer: 0, trim: 'release', twin: false, sline: name.endsWith('1') ? 1.0 : 0.5, climb: true };
  if (name === 'hisway:sline' || name === 'hisway:sline1') return { name, stance: 'compress', steer: 0, trim: 'release', twin: false, sline: name.endsWith('1') ? 1.0 : 0.5 };
  // 3.9u: the angled start (header): placed D deg toward the open side at the stand, then the S-line's stick, or none (`:c`).
  const angleMatch = /^hisway:angle(0|10|15|20|25|30|35|40|45|50)(:c)?$/.exec(name);
  if (angleMatch) return { name, stance: 'compress', steer: 0, trim: 'release', twin: false, placed: true, angleDeg: Number(angleMatch[1]), ...(angleMatch[2] ? { free: true } : { sline: 0.5 }) };
  // 3.9q phase 8 (b): his way, put on the keep-pace line at the stand and held there.
  if (name === 'hisway:place') return { name, stance: 'compress', steer: 0, trim: 'release', twin: false, placed: true };
  // 3.9q phase 9: the gentle held line and the yaw held by the probe (amendment Q).
  if (name === 'hisway:band' || name === 'hisway:hold') return { name, stance: 'compress', steer: 0, trim: 'release', twin: false, placed: true, band: name.endsWith('band') ? 'gentle' : 'hold' };
  // 3.9q phase 13: the slide held at N deg toward the low side (amendment U).
  const slipMatch = /^hisway:slip(0|2|4|6|8|10)$/.exec(name);
  if (slipMatch) return { name, stance: 'compress', steer: 0, trim: 'release', twin: false, placed: true, band: 'slip', slipDeg: Number(slipMatch[1]) };
  // 3.9q phase 14: the bank held at B deg into the face, with the yaw held at slide 0 (amendment V).
  const bankMatch = /^hisway:bank(0|7\.5|15|20|25|30|35)(b|h)?$/.exec(name);
  if (bankMatch) return { name, stance: 'compress', steer: 0, trim: 'release', twin: false, placed: true, band: 'slip', slipDeg: 0, bankDeg: Number(bankMatch[1]), ...(bankMatch[2] ? { bankBody: bankMatch[2] === 'b' ? 1 : 0.5 } : {}) };
  // 3.9q phase 15: a constant push on the board's tilt, with the yaw held at slide 0 (amendment W).
  const pushMatch = /^hisway:(rail|nose)(10|20|40)$/.exec(name);
  if (pushMatch) return { name, stance: 'compress', steer: 0, trim: 'release', twin: false, placed: true, band: 'slip', slipDeg: 0, push: { axis: pushMatch[1] as 'rail' | 'nose', M: Number(pushMatch[2]) } };
  // 3.9q phase 10 (a): the placement's machinery with the turn at zero, whole and in its two parts (amendment R).
  if (name === 'hisway:remount') return { name, stance: 'compress', steer: 0, trim: 'release', twin: false, placed: true, remount: 'full' };
  if (name === 'hisway:remount:board' || name === 'hisway:remount:rider') return { name, stance: 'compress', steer: 0, trim: 'release', twin: false, placed: true, remount: name.endsWith('board') ? 'board' : 'rider' };
  if (name === 'hisway:left' || name === 'hisway:right') return { name, stance: 'compress', steer: name.endsWith('left') ? 1 : -1, trim: 'release', twin: false };
  // 3.8o: his way reversed, left first (`hisway:rev`) or right first (`hisway:revR`).
  if (name === 'hisway:rev' || name === 'hisway:revR') return { name, stance: 'compress', steer: name.endsWith('revR') ? -1 : 1, trim: 'release', twin: false, pattern: 'rev' };
  // 3.6c (M7): his way with Compress let go `x` s before the steer (`release0.4:left`), or riding straight (`release0.4`).
  const rel = /^release(0|0\.2|0\.4|0\.6)(?::(left|right))?$/.exec(name);
  if (rel) return { name, stance: 'compress', steer: rel[2] === 'left' ? 1 : rel[2] === 'right' ? -1 : 0, trim: 'release', twin: false, letGo: Number(rel[1]) };
  // The recorded sea (header, 8): the stance table's drives, `hisway`'s trim and stick in the normal stance or in Crouch.
  const wayMatch = /^way:(normal|medium):(left|right|rev|revR|climb|climb1|(?:line|surf).+)$/.exec(name);
  if (wayMatch) return { ...parseScriptBase(`hisway:${wayMatch[2]}`), name, stance: wayMatch[1] === 'normal' ? 'none' : 'crouch' };
  // The recorded sea (header, 13): his way with Snap held in the middle of the turn, from t s after the stick for d s: `snapin0.3-0.5:left`.
  const snapMatch = /^snapin(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?):(left|right)$/.exec(name);
  if (snapMatch) return { ...parseScriptBase(`hisway:${snapMatch[3]}`), name, snapIn: [Number(snapMatch[1]), Number(snapMatch[2])] };
  const pumpMatch = /^pump(crouch)?:(left|right)$/.exec(name);
  if (pumpMatch) return { name, stance: 'compress', steer: pumpMatch[2] === 'left' ? 1 : -1, trim: 'release', twin: false, pump: pumpMatch[1] ? 'crouch' : 'alone' };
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
/** One pump (header, 14), s. */
const PUMP_TIME = 1.05;
const ramps = new WeakMap<object, { v: number }>();
function stanceInput(script: Script, standing: boolean, since: number, held = standing, key?: object, turnFor = TURN_FOR): Record<string, number> {
  const out: Record<string, number> = {};
  if (script.pump) {
    if (!standing || since < C_AT) return out;
    const n = Math.floor((since - TURN_AT + 1e-6) / PUMP_TIME), u = since - TURN_AT - n * PUMP_TIME + 1e-6, on = n === 0 || n === 1;
    if (script.pump === 'crouch') out.crouch = 1;
    if (!(on && u < 0.6)) out.compress = 1;
    const x = !on ? 0 : u < 0.3 ? 1 : u < 0.6 ? 1 - (u - 0.3) / 0.3 : u < 0.8 ? -1 : -1 + (u - 0.8) / (PUMP_TIME - 0.8);
    if (Math.abs(x) > 1e-4) out.steer = script.steer * x;
    return out;
  }
  const dipped = DIP > 0 && (script.stance === 'compress' || script.stance === 'crouch') && since >= TURN_AT - DIP && since < TURN_AT + DIP_BACK;
  if (script.stance !== 'none' && held && since >= C_AT && !(script.letGo !== undefined && since >= TURN_AT - script.letGo) && !dipped) out[script.stance] = 1;
  if (script.snapIn && standing && since >= TURN_AT + script.snapIn[0] && since < TURN_AT + script.snapIn[0] + script.snapIn[1]) out.snap = 1;
  const span = script.pattern ? 2 * turnFor : turnFor;
  const sign = script.pattern === 'rev' && since >= TURN_AT + turnFor ? -1 : 1;
  let target = script.steer !== 0 && standing && since >= TURN_AT && since < TURN_AT + span ? sign * script.steer : 0;
  // 3.9e: the eased release, a linear ramp of EASE s centred on REL (single steers only).
  if (EASE > 0 && !script.pattern && script.steer !== 0 && standing && script.shape === 'step') {
    const rel = TURN_AT + turnFor;
    if (since >= rel - EASE / 2 && since < rel + EASE / 2) target = script.steer * Math.min(1, (rel + EASE / 2 - since) / EASE);
  }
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
/** The water where the board is (`curved.told.log: 'water'`): its flow along the heading, up and across it (m/s), the slope along and across (deg), the nose and the board's own roll (deg), the wetted area (m^2), the board's fall through the water (m/s), metres ahead of the crest, the air in the water and the foam lens's share. */
function waterUnder(session: Any, water: Any): Record<string, unknown> {
  // The next step's ledgers: who turns the board about the world's up (N m, + right, as the balance counts).
  BoardBodyClass.yawLedger = true; BoardBodyClass.yawLedgerClosed = true; BoardBodyClass.pitchLedger = true;
  const b = session.board, led = (o: Any, s: number): Record<string, number> => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Number((s * (v as number)).toFixed(0))]).filter(([, v]) => v !== 0));
  const ahead = (f: Any, yy: number): number => Number((f.x * Math.sin(yy) + f.z * Math.cos(yy)).toFixed(0));
  const at = session.board.centerOfMass, w = water.sampleAt(at.x, at.y, at.z, createWaterSample()), hd = session.rider.heading as Any, y = 2 * Math.atan2(hd.y, hd.w), q = session.board.orientation as Any, n = (v: number, d = 2): number => Number(v.toFixed(d));
  return { fa: n(w.flowX * Math.sin(y) + w.flowZ * Math.cos(y)), fy: n(w.flowY), fc: n(w.flowX * Math.cos(y) - w.flowZ * Math.sin(y)), al: n(Math.atan(w.slopeX * Math.sin(y) + w.slopeZ * Math.cos(y)) * DEG, 1), cs: n(-Math.atan(w.slopeX * Math.cos(y) - w.slopeZ * Math.sin(y)) * DEG, 1),
    nose: n(Math.asin(Math.max(-1, Math.min(1, 2 * (q.y * q.z - q.w * q.x)))) * DEG, 1), wet: n(session.board.wettedArea, 3), vy: n(session.board.velocity.y - w.flowY), air: n(w.voidFraction ?? 0), lens: n(w.lensShare ?? 0), top: n(w.surfaceY - at.y, 3),
    yaw: led(b.yaw, -1), pitch: led(b.pitch, 1), drag: Object.fromEntries(['pressure', 'friction', 'fins', 'addedMass', 'radiation', 'buoyancy', 'rails', 'suction', 'froth', 'bed'].map((k) => [k, ahead(b.forces[k], y)]).filter(([, v]) => v !== 0)), at: { liftAt: n(b.pitchCentres.liftAt), lift: n(b.pitchCentres.lift, 0), feetAt: n(b.pitchCentres.feetAt), feet: n(b.pitchCentres.feet, 0), aft: n(b.pitchCentres.wetAft), fore: n(b.pitchCentres.wetFore), attack: n(b.pitchCentres.attack, 1) } };
}

/** `PRESS=<file.json>` (header, 24): the presses every ride of the surf drive is copied for at its order to turn back; `PRESS_ROWS=on` keeps the copies' own rows too. */
const PRESSES = process.env.PRESS ? JSON.parse(readFileSync(process.env.PRESS, 'utf8')) as Press[] : undefined, PRESS_ROWS = process.env.PRESS_ROWS === 'on';
if (PRESSES) { BoardBodyClass.yawLedger = BoardBodyClass.yawLedgerClosed = BoardBodyClass.pitchLedger = true; }
const TURN_TRIM = Number(process.env.TURN_TRIM ?? 0), AFTER_ORDER = Number(process.env.AFTER_ORDER ?? 0), orders = new WeakMap<object, { at: number; side: number }>();
// Clip 48's presses on the cutback of the surf drive (header, 19).
/** Header, 21: the time Compress takes from Crouch's depth when it is pressed in a lean, s (none: at once), the lean it counts from, deg, and the share reached for each ride. */
const SOFT = Number(process.env.SOFT ?? 0), SOFT_LEAN = Number(process.env.SOFT_LEAN ?? 10), softs = new WeakMap<object, number>();
/** Header, 22: how far the stick goes at most while the surf drive holds its way up (0.6; 0 lets the stick go). */
const LIP_HOLD = Number(process.env.LIP_HOLD ?? 0.6);
const CLIP_TOP = Number(process.env.CLIP_TOP ?? 0);
const CLIP_CUT = Number(process.env.CLIP_CUT ?? 0);
const CLIP_NEAR = Number(process.env.CLIP_NEAR ?? 0);
const MIND = ((t: string[]) => ({ after: t.length > 1 ? Number(t[0]) : -1, what: t[1] }))((process.env.CLIP_MIND ?? '').split(','));
/** Header, 24. */
const THEN = (process.env.CLIP_THEN ?? '').split(',').filter(Boolean).map((e) => { const [from, what, span] = e.split(':'); const m = /^([a-z]+)(-?[\d.]+)?$/.exec(what)!; return { from: Number(from), what: m[1], x: Number(m[2] ?? 0), span: Number(span ?? 1e9) }; });
const CLIP_OFF = Number(process.env.CLIP_OFF ?? 0);
/** When the back foot is pressed on any drive, and the front pump (header, 26). */
const FOOT = (process.env.FOOT ?? '').split(',').filter(Boolean).map((e) => { const m = /^([a-z]*)([\d.]+)?(?:-([\d.]+))?$/.exec(e); if (!m) throw new Error(`FOOT: ${e}`); return { what: m[1], from: Number(m[2] ?? 0), to: Number(m[3] ?? m[2] ?? 0) }; });
const FOOT_PUMP = process.env.FOOT_PUMP ? Number(process.env.FOOT_PUMP) : undefined, FOOT_WATCH = process.env.FOOT !== undefined || process.env.FOOT_WATCH === 'on';
interface FootWatch { since: Record<string, number>; was: Record<string, boolean>; side: number; on: number; far: number; bad: number; left: number | null; past: number; over: number; jump: number; placed: number; pressed: number; down: boolean }
const footWatches = new WeakMap<object, FootWatch>();
/** Whether the player has the back foot down on this step. */
function footDown(w: FootWatch, session: RideSession, since: number, steer: number, compress: number, air: number): boolean {
  const wet = session.board.wettedArea > 0;
  const edge = (name: string, now: boolean): void => { if (now && !w.was[name]) w.since[name] = since; w.was[name] = now; };
  edge('white', air > 0.1); edge('air', !wet); edge('land', wet);
  const side = Math.abs(steer) > 0.05 ? Math.sign(steer) : 0;
  if (side !== 0) { if (w.side !== 0 && side !== w.side) w.since.turn = since; w.side = side; }
  return FOOT.some(({ what, from, to }) => {
    if (what === '') return since >= from - 1e-9 && since < to - 1e-9;
    if (what === 'tap') return Math.floor(since * from * 2 + 1e-6) % 2 === 1;
    if (what === 'pulse') return compress > 0;
    const at = w.since[what];
    // The board is in the water at the stand: only what follows a flight is a landing.
    if (at === undefined || (what === 'land' && w.since.air === undefined)) return false;
    return what === 'turn' ? since - at >= from - 1e-9 && since - at < to - 1e-9 : since - at < from - 1e-9;
  });
}
/** After the step: what the press did to the ride (header, 26). */
function footLook(w: FootWatch, session: RideSession): void {
  const rd = session.rider as Any, b = session.board, p = rd.press, o = b.orientation;
  const all = [b.position.x, b.position.y, b.position.z, b.velocity.x, b.velocity.y, b.velocity.z, o.x, o.y, o.z, o.w, rd.position.x, rd.position.y, rd.position.z, rd.velocity.x, rd.velocity.y, rd.velocity.z, rd.ankleTorque, p?.place ?? 0, p?.pace ?? 0];
  if (!all.every(Number.isFinite)) w.bad += 1;
  // The furthest the weight's place goes in one step while he stands, m.
  if (rd.attached && p) { w.jump = Math.max(w.jump, Math.abs(p.place - w.placed)); w.placed = p.place; }
  if (!rd.attached) { w.left = p ? Math.abs(p.place) + Math.abs(rd.standingBody?.goPlace ?? 0) + (p.on ? 1 : 0) : 0; return; }
  const a = new Vector3(0, 0, 1).applyQuaternion(o as Any), c = b.centerOfMass, z = (rd.position.x - c.x) * a.x + (rd.position.y - c.y) * a.y + (rd.position.z - c.z) * a.z;
  const past = Math.max(rd.feet.rear - z, z - rd.feet.front);
  w.over = Math.max(w.over, past);
  if (!p?.on) return;
  w.on += 1;
  w.far = Math.min(w.far, p.place);
  w.past = Math.max(w.past, past);
}
const CLIP = { l2: process.env.CLIP_L2 === 'on', rest: Number(process.env.CLIP_REST ?? 0), lean: Number(process.env.CLIP_REST_LEAN ?? 0), lead: Number(process.env.CLIP_LEAD ?? 0), keep: process.env.CLIP_KEEP === 'fold', late: Number(process.env.CLIP_LATE ?? 0), back: Number(process.env.CLIP_BACK ?? 0), up: Number(process.env.CLIP_UP ?? 0), pump: Number(process.env.CLIP_PUMP ?? 0), gap: Number(process.env.CLIP_GAP ?? 0.3), ramp: Number(process.env.CLIP_RAMP ?? 0) };
// `SLOW_TRIM=<speed>[:<trim>]`: from 1 s after the stand the trim goes to <trim> (+1 unless given) once the board is under <speed>, m/s through the water, until it is 1 m/s over it again.
const SLOW_TRIM = (process.env.SLOW_TRIM ?? '0').split(':').map(Number), bogged = new Set<unknown>();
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
// ---------------------------------------------------------------------------------------------------------------
// 3.9v: the knees. The arms (`&kneeK`, `&kneeY`) and the tap (the `kv` row), in one wrapper of `AttachedRider.project`,
// the one place the knees' cap acts (it runs inside the board's solve, after the coupled system is solved and before the
// contact's impulse is given to the board and the body).
// - A rider with no arm: the original is called with its own arguments, and nothing is written; the tap only reads.
// - A rider with an arm: `WOBBLE.kneeAt` (3.8a's knob: the hip-ankle length the strength is read at) is set for this call
//   to the length whose `kneeStrength` is `factor` x the strength at the leg's own length, and put back to -1 after it.
//   d' = d / factor, with d = sqrt(b^2 - (D/2)^2) the knee's offset from the line of force; the length is 2 sqrt(b^2 - d'^2).
// The tap, per rider, over a step's standing substeps with the feet in contact (j_y > 0): the count; the substeps whose
// demand passed today's cap and the cap applied; the largest demand over today's cap; the largest push given, in body
// weights; the least cap applied, in body weights; the leg's hip-ankle length at the last substep.
// ---------------------------------------------------------------------------------------------------------------
/** The leg's shortening rate at which the yielding leg's bonus is whole, m/s (the arm's own; the control row prints it). */
const KNEE_Y_SPEED = 0.3;
const kneeArms = new WeakMap<object, { k: number; y: number }>();
interface KneeTap { n: number; over: number; overArm: number; dmax: number; nmax: number; capMin: number; len: number; fmax: number }
const kneeTaps = new WeakMap<object, KneeTap>();
const kvJ = new Vector3();
const kvQ = new Quaternion();
{
  const AR = AttachedRider.prototype as Any;
  const project = AR.project;
  AR.project = function (this: Any, impulse: Vector3, h: number, board: BoardBody, out: Vector3): Vector3 {
    if (!this.freeBody || !this.upright || WOBBLE.kneeAt >= 0) return project.call(this, impulse, h, board, out);
    const D = this.parts[1] - this.base.y + this.leg.extension - ANKLE_HEIGHT;
    const today = kneeStrength(D);
    const arm = kneeArms.get(this);
    let factor = 1;
    if (arm) {
      factor = arm.k;
      if (arm.y > 0) factor *= 1 + arm.y * Math.max(0, Math.min(1, -this.legRateAfter / KNEE_Y_SPEED));
    }
    const jy = kvJ.copy(impulse).applyQuaternion(kvQ.copy(board.orientation).invert()).y;
    if (jy > 0) {
      let tap = kneeTaps.get(this);
      if (!tap) { tap = { n: 0, over: 0, overArm: 0, dmax: 0, nmax: 0, capMin: Infinity, len: 0, fmax: 1 }; kneeTaps.set(this, tap); }
      const applied = today * factor;
      tap.n += 1;
      if (jy > today * h) tap.over += 1;
      if (jy > applied * h) tap.overArm += 1;
      tap.dmax = Math.max(tap.dmax, jy / (today * h));
      tap.nmax = Math.max(tap.nmax, Math.min(jy / h, applied) / (this.mass * G));
      tap.capMin = Math.min(tap.capMin, applied / (this.mass * G));
      tap.len = D;
      tap.fmax = Math.max(tap.fmax, factor);
    }
    if (!arm || factor === 1 || !Number.isFinite(today)) return project.call(this, impulse, h, board, out);
    const half = Math.max(0, D) / 2;
    const d = Math.sqrt(Math.max(0, BONE_LENGTH * BONE_LENGTH - half * half)) / factor;
    WOBBLE.kneeAt = 2 * Math.sqrt(Math.max(0, BONE_LENGTH * BONE_LENGTH - d * d));
    try {
      return project.call(this, impulse, h, board, out);
    } finally {
      WOBBLE.kneeAt = -1;
    }
  };
}
/** The `kv` row: the step's knee tap, cleared as it is read. */
function kneeRow(session: RideSession): Record<string, unknown> | null {
  const tap = kneeTaps.get(session.rider);
  kneeTaps.delete(session.rider);
  if (!tap || !session.rider.attached || session.phase !== 'standing') return null;
  return { n: tap.n, ov: tap.over, oa: tap.overArm, dm: r(tap.dmax, 4), nm: r(tap.nmax, 4), cp: r(tap.capMin, 4), D: r(tap.len, 4), fx: r(tap.fmax, 4) };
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
  if (rd.attached && session.phase === 'standing') {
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
/** Header, 23: the body's lean out of the game's own ledger, read right after the rider's own step. */
const LEANROW = process.env.LEANROW === 'on';
if (LEANROW) bankLedger.on = true;
const LEAN_BODY = ['gravity', 'ankle', 'swing', 'carry', 'riderWater', 'limbs'] as const;
const LEAN_BOARD = ['buoyancy', 'pressure', 'suction', 'friction', 'fins', 'rails', 'froth', 'addedMass', 'gyro', 'yawCouple', 'gravity', 'riderWater', 'carry', 'swing', 'twist', 'pitch', 'weight'] as const;
function leanRow(): (number | null)[][] {
  const L = bankLedger;
  return [
    [...LEAN_BODY.map((k) => r(L.moment[k], 1)), r(L.momentTotal, 1), r(L.coupling, 1), r(L.diagonal, 1)],
    [r(L.ownTotal * DEG, 0), r(L.relativeTotal * DEG, 0), r(L.deckTotal * DEG, 0), L.apart],
    [...LEAN_BOARD.map((k) => r(L.boardMoment[k], 1)), r(L.boardMomentTotal, 1)],
  ];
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
/**
 * 3.9q phase 14 (amendment V.2b): the bank hand's state per board, and the wrapper of `BoardBody.substep` that applies
 * it. A board with no state runs the substep as it was.
 */
interface BankHand {
  body?: number;
  armed: boolean; tgt: number; b0: number; integ: number; n: number[]; s: number[]; t: number[];
  qH: number; qHb: number; mH: number; sat: number; span: number; w0: number[] | null; wE: number[] | null;
}
const bankHands = new WeakMap<object, BankHand>();
const V_KP = 2000, V_KI = 40000, V_TMAX = 2000, V_IMAX = 2000, V_RAMP = 0.25, V_LEVER = 0.5;
/** 3.9q phase 15 (amendment W): the constant push's state per board. */
interface PushHand {
  armed: boolean; axis: 'rail' | 'nose'; M: number; sig: number; scale: number;
  qH: number; mH: number; yH: number; span: number; w0: number[] | null; wE: number[] | null;
}
const pushHands = new WeakMap<object, PushHand>();
const BODYROW = process.env.BODYROW === 'on';
// 3.9x (stand-falls/REGISTRATION.md): the stand's rows (read only; header).
const STANDROW = process.env.STANDROW === 'on';
const STANDROW_UNTIL = 2.5;
const sxLocal = new Vector3();
const sxWorld = new Vector3();
// 3.9z (rider-water/REGISTRATION.md §9): the spheres' water (read only; header).
const WETROW = process.env.WETROW === 'on';
// 3.9z phase 2 (rider-water/REGISTRATION-p2.md §5): the capture point's speed term by part (read only; header).
const CAPROW = process.env.CAPROW === 'on';
/** The recorded sea (header, 4 and 5). */
if (process.env.PHYSROW === 'on' || process.env.CAPTIVE) BoardBodyClass.rollLedger = true;
if (process.env.CAPTIVE) { BoardBodyClass.yawLedger = true; BoardBodyClass.yawLedgerClosed = true; }
const POLICIES: Record<string, Policy> = process.env.POL ? (JSON.parse(readFileSync(process.env.POL, 'utf8')) as Record<string, Policy>) : {};
const SLIM = process.env.SLIM === 'on';
const PLACEROW = process.env.PLACEROW === 'on';
// `LEGROW=on` (with `SLIM=on`): the legs' push on the feet, in body weights (`lf`), how far they are folded, m (`fo`: 0 standing, 0.195 Crouch, 0.30 Compress), the quicker turn back's clock, s (`rk`, -1 idle),
// the share of the knees' travel the balance itself uses (`kn`), and whether the surfer is coming up with the stick and the stance let go, `?comeUp=quick` (`cu`, 0 or 1),
// and with `?backFoot=press` whether a press of the back foot is on and where it has the surfer's weight, cm (`foot`, − toward the tail); while it is on, the nose above the water, deg, and the share of the way it lets the weight go.
const LEGROW = process.env.LEGROW === 'on';
const FORK = process.env.FORK === 'on';
const PULSE = process.env.PULSE ? (JSON.parse(process.env.PULSE) as PulsePlan) : undefined;
const wrSeen = new WeakSet<object>();
// 3.9y (later-cue/REGISTRATION.md): the arms' pop gates and the prone `pr` rows (header).
const CUEGATE = process.env.CUEGATE === 'on';
const CUEGATE_BACK = 0.5;
const CUEGATE_ACC_STEPS = 18;
const prSample = createWaterSample();
const prSlope = createWaterSample();
const prFwd = new Vector3();
const LQTAP = process.env.LQTAP === 'on';
// Round B (header): the `lq` row on every standing step of a ride that is not a held arm (read only).
const LQALL = process.env.LQALL === 'on';
const W_RAMP = process.env.PUSHRAMP !== undefined ? Number(process.env.PUSHRAMP) : 0.25;
/** 3.9q phase 16 (amendment Y): which hands act inside the solve, and their pending angular impulses per board. */
const HANDS = new Set((process.env.HANDS ?? '').split(/[,+]/).filter(Boolean));
const Y_T = 1 / 60;
interface SolveHand {
  j: [number, number, number]; yawCmd: number | null; fresh: boolean; yy: number; yq: number; ym: number; inv: number;
  pair?: { M: number[]; s: number } | null; pr?: number; pp?: number; pu?: number; nP?: number; nA?: number; nU?: number;
  eq?: number; em?: number; ey?: number; lin?: number;
}
/** 3.9q phase 17 (amendment Z): the pair's state per rider for the substep (the body's rows, the board's share back). */
interface RiderPair { live: boolean; used: boolean; pend: boolean; g7: number; g8: number; comp: number[]; sh: SolveHand | null; bk: number[] }
const riderPairs = new WeakMap<object, RiderPair>();
const solveHands = new WeakMap<object, SolveHand>();
const solveHand = (board: object): SolveHand => {
  let sh = solveHands.get(board);
  if (!sh) { sh = { j: [0, 0, 0], yawCmd: null, fresh: false, yy: 0, yq: 0, ym: 0, inv: 0 }; solveHands.set(board, sh); }
  return sh;
};
/** (S^-1)_yy of a 6 x 6 row-major system: S x = e_4, Gaussian elimination with partial pivoting on a copy. */
const invYawOf = (system: Float64Array): number => {
  const a = Array.from(system);
  const b = [0, 0, 0, 0, 1, 0];
  for (let c = 0; c < 6; c += 1) {
    let piv = c;
    for (let r2 = c + 1; r2 < 6; r2 += 1) if (Math.abs(a[r2 * 6 + c]) > Math.abs(a[piv * 6 + c])) piv = r2;
    if (piv !== c) {
      for (let k = 0; k < 6; k += 1) { const t = a[c * 6 + k]; a[c * 6 + k] = a[piv * 6 + k]; a[piv * 6 + k] = t; }
      const t = b[c]; b[c] = b[piv]; b[piv] = t;
    }
    const d = a[c * 6 + c];
    if (Math.abs(d) < 1e-14) return 0;
    for (let r2 = c + 1; r2 < 6; r2 += 1) {
      const m = a[r2 * 6 + c] / d;
      if (m === 0) continue;
      for (let k = c; k < 6; k += 1) a[r2 * 6 + k] -= m * a[c * 6 + k];
      b[r2] -= m * b[c];
    }
  }
  const x = [0, 0, 0, 0, 0, 0];
  for (let c = 5; c >= 0; c -= 1) {
    let v = b[c];
    for (let k = c + 1; k < 6; k += 1) v -= a[c * 6 + k] * x[k];
    x[c] = v / a[c * 6 + c];
  }
  return x[4];
};
if (HANDS.size > 0) {
  const CY = AttachedRider.prototype as Any;
  const coupleYaw = CY.coupleYaw;
  CY.coupleYaw = function (this: Any, system: Float64Array, rhs: Float64Array, board: Any): unknown {
    const out = coupleYaw.call(this, system, rhs, board);
    const rp0 = riderPairs.get(this);
    if (rp0) { rp0.live = false; rp0.used = false; rp0.pend = false; }
    const sh = solveHands.get(board);
    if (!sh) return out;
    rhs[3] += sh.j[0]; rhs[4] += sh.j[1]; rhs[5] += sh.j[2];
    sh.j[0] = 0; sh.j[1] = 0; sh.j[2] = 0;
    if (sh.pair) {
      // Z.0: a share of the bank's moment through the rider's lean rows, the rest on the board's own rows.
      const M = sh.pair.M, sg = sh.pair.s;
      sh.pair = null;
      if (this.upright && this.freeBody && this.banking) {
        const ra = this.rollAxis as Vector3, ac = this.across as Vector3, up = this.up as Vector3, L = this.legLength as number;
        const tr = M[0] * ra.x + M[1] * ra.y + M[2] * ra.z;
        const tp = M[0] * ac.x + M[1] * ac.y + M[2] * ac.z;
        const comp = [sg * (tr * ra.x + tp * ac.x), sg * (tr * ra.y + tp * ac.y), sg * (tr * ra.z + tp * ac.z)];
        rhs[3] += M[0] - comp[0]; rhs[4] += M[1] - comp[1]; rhs[5] += M[2] - comp[2];
        let rp = riderPairs.get(this);
        if (!rp) { rp = { live: false, used: false, pend: false, g7: 0, g8: 0, comp: [0, 0, 0], sh: null, bk: [0, 0, 0, 0, 0, 0] }; riderPairs.set(this, rp); }
        rp.live = true; rp.used = false; rp.g7 = (-sg * tr) / L; rp.g8 = (-sg * tp) / L; rp.comp = comp; rp.sh = sh;
        sh.pr = (sh.pr ?? 0) + sg * tr; sh.pp = (sh.pp ?? 0) + sg * tp; sh.pu = (sh.pu ?? 0) + (M[0] * up.x + M[1] * up.y + M[2] * up.z);
        // What the board feels of the pair: the rows 0-5 are the board and body together, so the body's force F at its
        // centre (rows 7 and 8: g7 across, g8 forward) leaves the board -F there, -a x F about its centre. The felt hand
        // (M - comp - a x F) less M, about the board's long axis, -left and up, and |F|.
        const a = this.arm as Vector3, fw = this.forward as Vector3, R = board.rotation as number[];
        const F = [rp.g7 * ac.x + rp.g8 * fw.x, rp.g7 * ac.y + rp.g8 * fw.y, rp.g7 * ac.z + rp.g8 * fw.z];
        const e = [-(a.y * F[2] - a.z * F[1]) - comp[0], -(a.z * F[0] - a.x * F[2]) - comp[1], -(a.x * F[1] - a.y * F[0]) - comp[2]];
        // Booked as paired; a substep then solved apart takes these back (the pushBoard wrapper).
        rp.bk = [sg * tr, sg * tp, e[0] * R[2] + e[1] * R[5] + e[2] * R[8], -(e[0] * R[0] + e[1] * R[3] + e[2] * R[6]), e[0] * R[1] + e[1] * R[4] + e[2] * R[7], Math.hypot(F[0], F[1], F[2])];
        sh.eq = (sh.eq ?? 0) + rp.bk[2];
        sh.em = (sh.em ?? 0) + rp.bk[3];
        sh.ey = (sh.ey ?? 0) + rp.bk[4];
        sh.lin = (sh.lin ?? 0) + rp.bk[5];
      } else {
        rhs[3] += M[0]; rhs[4] += M[1]; rhs[5] += M[2];
        sh.nU = (sh.nU ?? 0) + 1;
      }
    }
    // A command not set after the last step (the hand not called: not standing, or the board too steep) lapses.
    if (board.substepsTaken === 1) { if (!sh.fresh) sh.yawCmd = null; sh.fresh = false; }
    if (sh.yawCmd !== null) {
      const inv = invYawOf(system);
      sh.inv = inv;
      if (inv > 0) {
        const h = this.substep as number;
        const J = ((sh.yawCmd - board.angularVelocity.y) * (h / Y_T)) / inv;
        rhs[4] += J;
        const R = board.rotation as number[];
        sh.yy += J; sh.yq += J * R[5]; sh.ym -= J * R[3];
      }
    }
    return out;
  };
  // Z.0: the body's share on the standing solve's lean rows, after the rider's own.
  const coupleStanding = CY.coupleStanding;
  CY.coupleStanding = function (this: Any, system: Float64Array, rhs: Float64Array, h: number): unknown {
    const out = coupleStanding.call(this, system, rhs, h);
    const rp = riderPairs.get(this);
    if (rp?.live) {
      rhs[7] += rp.g7;
      if (this.freeBody) rhs[8] += rp.g8;
      rp.used = true;
      if (rp.sh) rp.sh.nP = (rp.sh.nP ?? 0) + 1;
    }
    return out;
  };
  // Z.0: solved apart, the body's rows are not used: the board gets its share back, and the substep is counted apart.
  const pushBoard = CY.pushBoard;
  CY.pushBoard = function (this: Any, rhs: Float64Array): unknown {
    const rp = riderPairs.get(this);
    if (rp?.live && rp.used) {
      rhs[3] += rp.comp[0]; rhs[4] += rp.comp[1]; rhs[5] += rp.comp[2];
      if (rp.sh) {
        const sh = rp.sh;
        sh.nA = (sh.nA ?? 0) + 1; sh.nP = (sh.nP ?? 0) - 1;
        // Apart, nothing went through the rider and the board felt M: take the paired booking back.
        sh.pr = (sh.pr ?? 0) - rp.bk[0]; sh.pp = (sh.pp ?? 0) - rp.bk[1];
        sh.eq = (sh.eq ?? 0) - rp.bk[2]; sh.em = (sh.em ?? 0) - rp.bk[3]; sh.ey = (sh.ey ?? 0) - rp.bk[4]; sh.lin = (sh.lin ?? 0) - rp.bk[5];
      }
      rp.live = false;
      rp.pend = true;
    }
    return pushBoard.call(this, rhs);
  };
  // Z.0: `pushCapped`'s limited case blends from the drives alone (`pushDrives` on the substep's own rhs): that base gets
  // the board's share back too, so the board feels M on every apart path.
  const pushDrives = CY.pushDrives;
  CY.pushDrives = function (this: Any, rhs: Float64Array): unknown {
    const rp = riderPairs.get(this);
    if (rp?.pend) { rhs[3] += rp.comp[0]; rhs[4] += rp.comp[1]; rhs[5] += rp.comp[2]; rp.pend = false; }
    return pushDrives.call(this, rhs);
  };
}
{
  const BP = BoardBodyClass.prototype as Any;
  const substep = BP.substep;
  const vImp = new Vector3(), vPt = new Vector3();
  BP.substep = function (this: Any, h: number, water: unknown): unknown {
    const st = bankHands.get(this);
    if (!st) {
      const ps = pushHands.get(this);
      if (!ps) return substep.call(this, h, water);
      const w = this.angularVelocity as Vector3;
      if (this.substepsTaken === 1) { ps.w0 = [w.x, w.y, w.z]; ps.qH = 0; ps.mH = 0; ps.yH = 0; ps.span = 0; }
      ps.span += h;
      if (ps.armed && this.rider?.attached && ps.scale > 0) {
        this.updateRotation();
        const R = this.rotation as number[];
        const c = this.centerOfMass as Vector3;
        const bux = R[1], buy = R[4], buz = R[7];
        const tau = ps.scale * ps.M * (ps.axis === 'rail' ? ps.sig : 1);
        const J = (tau * h) / (2 * V_LEVER);
        // rail: +J up at +L left and -J up at -L left turn about left x up = f; nose: +J up at +L f and -J up at -L f
        // turn about f x up = -left (+ lifts the nose).
        const ax = ps.axis === 'rail' ? R[0] : R[2], ay = ps.axis === 'rail' ? R[3] : R[5], az = ps.axis === 'rail' ? R[6] : R[8];
        if (HANDS.has('push')) {
          // Y: the same moment inside the solve, about f (rail) or -left (nose).
          const sj = solveHand(this).j;
          if (ps.axis === 'rail') { sj[0] = tau * h * R[2]; sj[1] = tau * h * R[5]; sj[2] = tau * h * R[8]; }
          else { sj[0] = -tau * h * R[0]; sj[1] = -tau * h * R[3]; sj[2] = -tau * h * R[6]; }
        } else {
          this.applyImpulse(vImp.set(J * bux, J * buy, J * buz), vPt.set(c.x + V_LEVER * ax, c.y + V_LEVER * ay, c.z + V_LEVER * az));
          this.applyImpulse(vImp.set(-J * bux, -J * buy, -J * buz), vPt.set(c.x - V_LEVER * ax, c.y - V_LEVER * ay, c.z - V_LEVER * az));
        }
        if (ps.axis === 'rail') { ps.qH += tau * h; ps.yH += tau * h * R[5]; }
        else { ps.mH += tau * h; ps.yH -= tau * h * R[3]; }
      }
      const out = substep.call(this, h, water);
      ps.wE = [w.x, w.y, w.z];
      return out;
    }
    const w = this.angularVelocity as Vector3;
    if (this.substepsTaken === 1) { st.w0 = [w.x, w.y, w.z]; st.qH = 0; st.qHb = 0; st.mH = 0; st.sat = 0; st.span = 0; }
    st.span += h;
    if (st.armed && this.rider?.attached) {
      this.updateRotation();
      const R = this.rotation as number[];
      const bux = R[1], buy = R[4], buz = R[7];
      const { n, s, t } = st;
      const beta = Math.atan2(bux * s[0] + buy * s[1] + buz * s[2], bux * n[0] + buy * n[1] + buz * n[2]);
      const e = st.tgt - beta;
      const raw = V_KP * e + st.integ;
      const tau = Math.max(-V_TMAX, Math.min(V_TMAX, raw));
      if (Math.abs(raw) > V_TMAX) st.sat += h;
      else st.integ = Math.max(-V_IMAX, Math.min(V_IMAX, st.integ + V_KI * e * h));
      // The couple: +J s at +L n and -J s at -L n turn about n x s = t by 2 L J.
      const J = (tau * h) / (2 * V_LEVER);
      const c = this.centerOfMass as Vector3;
      if (HANDS.has('bank') && st.body) {
        // Z: the same moment, a share sigma of it through the rider (the coupleYaw and coupleStanding wrappers).
        solveHand(this).pair = { M: [tau * h * t[0], tau * h * t[1], tau * h * t[2]], s: st.body };
      } else if (HANDS.has('bank')) {
        // Y: the same moment inside the solve, about t.
        const sj = solveHand(this).j;
        sj[0] = tau * h * t[0]; sj[1] = tau * h * t[1]; sj[2] = tau * h * t[2];
      } else {
        this.applyImpulse(vImp.set(J * s[0], J * s[1], J * s[2]), vPt.set(c.x + V_LEVER * n[0], c.y + V_LEVER * n[1], c.z + V_LEVER * n[2]));
        this.applyImpulse(vImp.set(-J * s[0], -J * s[1], -J * s[2]), vPt.set(c.x - V_LEVER * n[0], c.y - V_LEVER * n[1], c.z - V_LEVER * n[2]));
      }
      st.qHb += tau * h;
      st.qH += tau * h * (R[2] * t[0] + R[5] * t[1] + R[8] * t[2]);
      st.mH -= tau * h * (R[0] * t[0] + R[3] * t[1] + R[6] * t[2]);
    }
    const out = substep.call(this, h, water);
    st.wE = [w.x, w.y, w.z];
    return out;
  };
}
// 3.9q phase 16 (amendment X): the added-mass entry's tap, installed after the hands' wrapper so it is the outer one.
const AMTAP = process.env.AMTAP === 'on';
if (AMTAP) installAmTap(BoardBodyClass);
const qc = new Vector3();
/** 3.6c's read-only `w` row (README §0.3): the closed yaw ledger, the roll ledger, the twist, the leg, the ankle, the capture point, the depths. */
function wobbleRow(session: RideSession, step: number): Record<string, unknown> | null {
  if (!PROBE) return null;
  const rd = session.rider as Any;
  const board = session.board as Any;
  if (!rd.attached || session.phase !== 'standing') { sums.delete(session.rider); return null; }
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
  if (!rd.attached || session.phase !== 'standing') return null;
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
    ...(rd.carveRelease ? { cr: { n: rd.carveReleaseProbe.n, ph: rd.carveReleaseProbe.ph, sh: r(rd.carveReleaseProbe.sh, 4), pu: r(rd.carveReleaseProbe.pu, 3), rl: r(rd.carveReleaseProbe.rl * 180 / Math.PI, 2) } } : {}),
    // 3.9q phase 2: the up turn's arm read-out, only on a rider with the switch (no field otherwise).
    ...(rd.upTurn ? { ut: { act: rd.upTurnProbe.act, n: rd.upTurnProbe.n, base: r(rd.upTurnProbe.base, 3), k: r(rd.upTurnProbe.k, 4), cap: r(rd.upTurnProbe.cap, 3), v: r(rd.upTurnProbe.v, 3) } } : {}),
    ...(rd.entryPace ? { ep: { n: rd.entryPaceProbe.n, sh: r(rd.entryPaceProbe.sh, 4), low: r(rd.entryPaceProbe.low, 4), tg: r(rd.entryPaceProbe.tg, 4), pc: rd.entryPaceProbe.pc } } : {}),
    ...(rd.aheadProbe?.on ? Object.fromEntries(EDGE_AHEAD_READ.flatMap((t, i) => [[`aR${Math.round(t * 100)}`, r(rd.aheadProbe.roll[i] * DEG, 3)], [`aM${Math.round(t * 100)}`, r(rd.aheadProbe.moment[i], 2)]])) : {}),
  };
}

// ---------------------------------------------------------------------------------------------------------------
// 3.8h: the balance's tick, read (a wrapper that calls the original with its own arguments, then reads).
// ---------------------------------------------------------------------------------------------------------------
/** The forward run's horizons, ticks (CONTROL_STEP = 1/60 s): 0.10, 0.15, 0.20, 0.25 s. */
const AHEAD_TICKS = [6, 9, 12, 15];
/**
 * 3.9q phase 20 (amendment AC): the states whose term the wrapper takes out of the ankle's command (the model's own
 * indices: 0 the board's roll, 1 its rate, 4 the yaw rate), and each balance's last rewrite, for the `lq` row.
 */
const AIMHOLD = process.env.AIMHOLD ?? '';
const AIM_STATES = AIMHOLD === 'roll' ? [0, 1] : AIMHOLD === 'roll+yaw' ? [0, 1, 4] : [];
if (AIMHOLD !== '' && (AIM_STATES.length === 0 || !PROBE)) throw new Error(`AIMHOLD=${AIMHOLD}: roll or roll+yaw, with PROBE on`);
/**
 * 3.9q phase 21 (amendment AD): the offset aim. Degrees throughout, + toward the face; the integral I is a share of the
 * ankle's rest, added to the command (the model's sign: -side x I). Its gain, rate, cap, start and the ankle's guards
 * are AD.1's, registered before any run.
 */
const OFFAIM = process.env.OFFAIM !== undefined ? Number(process.env.OFFAIM) : Number.NaN;
const OFF_ON = Number.isFinite(OFFAIM);
if (process.env.OFFAIM !== undefined && (!OFF_ON || AIMHOLD !== 'roll')) throw new Error(`OFFAIM=${process.env.OFFAIM}: a number of degrees, with AIMHOLD=roll`);
/** 1/s: the integral's rate per degree of error. */
const OFF_KI = 1.0;
/** deg/s: the most the integral moves in a second, either way. */
const OFF_RATE = 4;
/** deg: the most the integral holds, either way. */
const OFF_CAP = 10;
/** s after the stand: the integral moves from here (0 before). */
const OFF_FROM = 0.5;
/** N m: no growth toward a side while the ankle's torque toward that side is at or past this. */
const OFF_FREEZE = 86;
/** N m: the sole; past it toward the integral's side, the integral bleeds back at OFF_RATE. */
const OFF_SOLE = 96;
/** steps: the force line's mean (0.2 s at 60 Hz). */
const OFF_MEAN = 12;
interface OffState { side: number; wave: number; standAt: number; cf: number[][]; I: number; sat: number }
const offByPredictor = new WeakMap<object, OffState>();
interface AimRead { tk: number; raw0: number; sent0: number; term: number; raw1: number; sent1: number; fc: number; fp: number; off?: number }
const aimReads = new WeakMap<object, AimRead>();
interface TickRead { speed: number; depth: number; bank: number; twist: number; limA: number; limT: number; rail: number; raw: number[]; sent: number[]; p: number[]; ok: boolean; x: number[][] }
const tickReads = new WeakMap<object, TickRead>();
if (PROBE) {
  const PC = PredictiveController.prototype as Any;
  const tick = PC.tick;
  PC.tick = function (this: Any, ...args: unknown[]): unknown {
    // `keepDesign` only copies the tick's model, gains and clamps for `ahead` (3.8g); nothing the tick reads.
    this.keepDesign = true;
    // 3.9q phase 20: the filter's last stored command before this tick (the one the last rewrite wrote), read only.
    const fp = AIM_STATES.length > 0 && this.commands.length > 0 ? this.commands[this.commands.length - 1][0] : Number.NaN;
    const u = tick.apply(this, args) as number[];
    if (AIM_STATES.length > 0) {
      // 3.9q phase 20 (amendment AC): the held states' term out of the ankle's command, within the tick's own clamps; the
      // raw command (the rider's ankle reads it), the sent one (returned as `u`) and the filter's copy rewritten alike.
      const kept = this.kept;
      const xh = this.predicted as number[];
      const rx = this.reference.x as number[];
      let term = 0;
      for (const j of AIM_STATES) term -= kept.k[0][j] * (xh[j] - rx[j]);
      const raw0 = this.raw[0] as number;
      const sent0 = this.sent[0] as number;
      let raw1 = raw0 - term;
      // 3.9q phase 21 (amendment AD): the offset aim's integral, as its step-end update left it (model's sign).
      let off = 0;
      const ost = OFF_ON ? offByPredictor.get(this) : undefined;
      if (ost) {
        off = (-ost.side * ost.I) / DEG;
        raw1 += off;
        ost.sat = (raw1 > kept.most ? 1 : raw1 < kept.least ? -1 : 0) * -ost.side;
      }
      const sent1 = Math.max(kept.least, Math.min(kept.most, raw1));
      this.raw[0] = raw1;
      this.sent[0] = sent1;
      this.commands[this.commands.length - 1][0] = sent1;
      aimReads.set(this, { tk: this.ticks, raw0, sent0, term, raw1, sent1, fc: this.commands[this.commands.length - 1][0], fp, ...(OFF_ON ? { off } : {}) });
    }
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


// 3.9z phase 2 (rider-water/REGISTRATION-p2.md §5): the capture point's speed term by part, read only (`CAPROW=on`;
// header). The wrapper reads after the original returns; it writes nothing the game reads.
interface CapTap { vB: number[]; vC: number[]; wB: number[]; rF: number[]; vR: number[]; n: number[]; sa: number; fz: number; fresh: boolean }
const capTaps = new WeakMap<object, CapTap>();
const cpQ = new Quaternion();
const cpV = new Vector3();
if (CAPROW) {
  const AR = AttachedRider.prototype as Any;
  const captureStep = AR.captureStep;
  AR.captureStep = function (this: Any, h: number, board: Any, load: number): unknown {
    const out = captureStep.call(this, h, board, load);
    const inv = cpQ.copy(board.orientation).invert();
    const ax = (v: Vector3): number[] => { cpV.copy(v).applyQuaternion(inv); return [cpV.x, cpV.y, cpV.z]; };
    const f = this.captureFelt as Vector3;
    const g = Math.hypot(f.x, f.y, f.z);
    const vr = this.captureVelocity as Vector3;
    capTaps.set(this, {
      vB: ax(this.velocity), vC: ax(board.velocity), wB: ax(board.angularVelocity),
      rF: ax(new Vector3().subVectors(this.captureFeet, board.centerOfMass)), vR: [vr.x, vr.y, vr.z],
      n: g > 1e-6 ? [f.x / g, f.y / g, f.z / g] : [0, 1, 0], sa: this.human.state.speedAcross, fz: this.human.frozen ? 1 : 0, fresh: true,
    });
    return out;
  };
}
function capRow(rider: object): Record<string, unknown> | null {
  const c = capTaps.get(rider);
  if (!c || !c.fresh) return null;
  c.fresh = false;
  const [nx, ny, nz] = c.n;
  const cross = (w: number[], q: number[]): number[] => [w[1] * q[2] - w[2] * q[1], w[2] * q[0] - w[0] * q[2], w[0] * q[1] - w[1] * q[0]];
  const proj = (u: number[]): [number, number] => { const d = u[0] * nx + u[1] * ny + u[2] * nz; return [u[0] - d * nx, u[2] - d * nz]; };
  const neg = (u: number[]): number[] => [-u[0], -u[1], -u[2]];
  const a = proj(c.vB);
  const sl = proj(neg(c.vC));
  const yw = proj(neg(cross([0, c.wB[1], 0], c.rF)));
  const rl = proj(neg(cross([0, 0, c.wB[2]], c.rF)));
  const pt = proj(neg(cross([c.wB[0], 0, 0], c.rF)));
  const v = proj(c.vR);
  const sx = a[0] + sl[0] + yw[0] + rl[0] + pt[0];
  const sz = a[1] + sl[1] + yw[1] + rl[1] + pt[1];
  const k = (u: number[]): (number | null)[] => u.map((x) => r(x, 6));
  return {
    fz: c.fz, n: k(c.n), vB: k(c.vB), vC: k(c.vC), wB: k(c.wB), rF: k(c.rF), vR: k(c.vR),
    xa: r(a[0], 6), xs: r(sl[0], 6), xy: r(yw[0], 6), xr: r(rl[0], 6), xp: r(pt[0], 6), xS: r(c.sa, 6), xE: r(c.sa - sx, 9), xV: r(v[0] - sx, 9),
    za: r(a[1], 6), zs: r(sl[1], 6), zy: r(yw[1], 6), zr: r(rl[1], 6), zp: r(pt[1], 6), zV: r(v[1] - sz, 9),
  };
}

// 3.9z (rider-water/REGISTRATION.md §9): every body sphere's water, read only (`WETROW=on`; header).
const wrSample = createWaterSample();
const wrLip = createWaterSample();
const wrPart = new Vector3();
const wrLocal = new Vector3();
const wrDeck = new Vector3();
const wrUp = new Vector3();
const wrFwd = new Vector3();
const wrArm = new Vector3();
const wrF = new Vector3();
const wrM = new Vector3();
function nearestPatch(board: Any, x: number, z: number): number {
  let best = -1;
  let bd = Infinity;
  for (let k = 0; k < board.count; k += 1) {
    const d = (board.local[k * 3] - x) ** 2 + (board.local[k * 3 + 2] - z) ** 2;
    if (d < bd) { bd = d; best = k; }
  }
  return best;
}
function wetRow(rd: Any, board: Any, water: SurfWater): Record<string, unknown> {
  const frame = rd.upright ? rd.bodyFrame : board.orientation;
  wrUp.set(0, 1, 0).applyQuaternion(board.orientation);
  wrFwd.set(0, 0, 1).applyQuaternion(board.orientation);
  const shape = board.shape;
  const p: unknown[] = [];
  const radii: number[] = [];
  for (let i = 0; i < 7; i += 1) {
    wrPart.set(rd.parts[i * 3], rd.parts[i * 3 + 1], rd.parts[i * 3 + 2]).sub(rd.localCenter).applyQuaternion(frame);
    wrPart.add(rd.position).addScaledVector(rd.up, rd.legFold(i));
    const radius = Math.cbrt((3 * rd.partVolumes[i]) / (4 * Math.PI));
    radii.push(r(radius, 4) as number);
    const local = board.toLocal(wrPart, wrLocal);
    const lx = local.x;
    const lz = local.z;
    const half = shape.curves.width(Math.min(1, Math.max(0, lz / shape.length + 0.5))) / 2;
    const inside = Math.abs(lz) < shape.length / 2 && Math.abs(lx) <= half;
    let deckRel: number | null = null;
    let hollowY = Number.NaN;
    if (inside) {
      const deck = board.toWorld(local.setY(deckHeight(shape, lz)), wrDeck);
      hollowY = deck.y - ((wrPart.x - deck.x) * wrUp.x + (wrPart.z - deck.z) * wrUp.z) / wrUp.y;
      deckRel = hollowY - wrPart.y;
    }
    const k = nearestPatch(board, lx, lz);
    const kd = k >= 0 ? (board.deckDepth(k) as number) : Number.NaN;
    const s = water.sampleAt(wrPart.x, wrPart.y, wrPart.z, wrSample);
    let wet0 = 0;
    let wet = 0;
    let lip = 0;
    const lens = s.wet && !s.outsideDomain ? (s.lensShare ?? 0) : 0;
    const d = s.wet && !s.outsideDomain ? s.surfaceY - wrPart.y : Number.NaN;
    if (s.wet && !s.outsideDomain) {
      const bottom = Math.min(s.surfaceY, s.waterFloorY ?? -Infinity);
      wet0 = sphereWet(s.surfaceY - wrPart.y, radius) - (Number.isFinite(bottom) ? sphereWet(bottom - wrPart.y, radius) : 0);
      wet = wet0;
      if (rd.upright && board.hollowOpen && inside && wet > 0 && s.surfaceY > hollowY) {
        const share = board.hollowWetAt(lz, s.surfaceY - hollowY, s) as number;
        if (share < 1) wet = share * wet + (1 - share) * sphereWet(hollowY - wrPart.y, radius);
      }
      if (s.ceilingY !== undefined && s.ceilingTopY !== undefined && s.ceilingY - wrPart.y < radius) {
        const share = sphereWet(s.ceilingTopY - wrPart.y, radius) - sphereWet(s.ceilingY - wrPart.y, radius);
        if (share > 0) {
          const ls = water.sampleAt(wrPart.x, (s.ceilingY + s.ceilingTopY) / 2, wrPart.z, wrLip);
          if (ls.wet && !ls.outsideDomain) lip = share;
        }
      }
    }
    wrF.set(rd.reaction[i * 3], rd.reaction[i * 3 + 1], rd.reaction[i * 3 + 2]).multiplyScalar(1 / STEP);
    wrArm.copy(wrPart).sub(board.position);
    wrM.crossVectors(wrArm, wrF);
    p.push([r(wet, 4), r(wet0, 4), r(d, 4), deckRel === null ? null : r(deckRel, 4), Number.isFinite(kd) ? r(kd, 4) : null, r(lip, 4), r(lens, 3),
      r(lx, 3), r(lz, 3), r(wrF.x, 2), r(wrF.y, 2), r(wrF.z, 2), r(wrM.y, 2), r(wrM.dot(wrFwd), 2)]);
  }
  const h = [7, 8].map((i) => [r(rd.reaction[i * 3] / STEP, 2), r(rd.reaction[i * 3 + 1] / STEP, 2), r(rd.reaction[i * 3 + 2] / STEP, 2)]);
  const kc = nearestPatch(board, 0, 0);
  const cg = kc >= 0 ? (board.deckDepth(kc) as number) : Number.NaN;
  const sc = water.sampleAt(board.position.x, board.position.y, board.position.z, wrSample);
  const fl = Math.hypot(wrFwd.x, wrFwd.z);
  const slopeAlong = sc.wet && !sc.outsideDomain && fl > 1e-6 ? (sc.slopeX * wrFwd.x + sc.slopeZ * wrFwd.z) / fl : 0;
  const pt = (Math.asin(Math.max(-1, Math.min(1, wrFwd.y))) - Math.atan(slopeAlong)) * DEG;
  const out: Record<string, unknown> = { p, h, cg: Number.isFinite(cg) ? r(cg, 4) : null, pt: r(pt, 3) };
  if (!wrSeen.has(rd)) { wrSeen.add(rd); out.r = radii; }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// 3.9q phase 11 (b), amendment S: the fins' tap (read only; `FINTAP=on`; header).
// ---------------------------------------------------------------------------------------------------------------
const FINTAP = process.env.FINTAP === 'on';
const fnSample = createWaterSample();
const fnCentre = createWaterSample();
const fnOut = createFinForce();
const fnInv = new Quaternion();
const fnA = new Vector3();
const fnB = new Vector3();
function finRow(session: RideSession, water: SurfWater): Record<string, unknown> | null {
  const board = session.board as Any;
  const rd = session.rider as Any;
  if (!rd.attached || session.phase !== 'standing' || !Array.isArray(board.foils)) return null;
  const v = board.velocity, w = board.angularVelocity, c = board.centerOfMass, q = board.orientation;
  fnInv.copy(q).invert();
  const cs = water.sampleAt(board.position.x, board.position.y, board.position.z, fnCentre);
  const cfx = cs.outsideDomain ? 0 : cs.flowX, cfy = cs.outsideDomain ? 0 : cs.flowY, cfz = cs.outsideDomain ? 0 : cs.flowZ;
  // The board's centre through the water at its own sample, in the board's frame (x its left, z its nose).
  const uc = fnA.set(v.x - cfx, v.y - cfy, v.z - cfz).applyQuaternion(fnInv);
  const ucx = uc.x, ucz = uc.z;
  const fins: (number | null)[][] = [];
  for (const foil of board.foils as Any[]) {
    if (foil.kind !== 'fin' || !foil.fin) continue;
    const root = fnA.set(foil.local.x, foil.local.y, foil.local.z).applyQuaternion(q).add(c);
    const rX = root.x, rY = root.y, rZ = root.z;
    const down = fnB.set(0, -1, 0).applyQuaternion(q);
    const tX = rX + down.x * foil.height, tY = rY + down.y * foil.height, tZ = rZ + down.z * foil.height;
    const sm = water.sampleAt((rX + tX) / 2, (rY + tY) / 2, (rZ + tZ) / 2, fnSample);
    let immersed = 0;
    if (sm.wet && !sm.outsideDomain) {
      const low = Math.min(rY, tY);
      const span = Math.abs(rY - tY);
      immersed = span > 1e-9 ? Math.min(1, Math.max(0, (sm.surfaceY - low) / span)) : sm.surfaceY > low ? 1 : 0;
    }
    const lowIsTip = tY < rY;
    const share = immersed / 2;
    const px = lowIsTip ? tX + (rX - tX) * share : rX + (tX - rX) * share;
    const py = lowIsTip ? tY + (rY - tY) * share : rY + (tY - rY) * share;
    const pz = lowIsTip ? tZ + (rZ - tZ) * share : rZ + (tZ - rZ) * share;
    const rx = px - c.x, ry = py - c.y, rz = pz - c.z;
    const ffx = sm.outsideDomain ? 0 : sm.flowX, ffy = sm.outsideDomain ? 0 : sm.flowY, ffz = sm.outsideDomain ? 0 : sm.flowZ;
    const rot = fnA.set(w.y * rz - w.z * ry, w.z * rx - w.x * rz, w.x * ry - w.y * rx).applyQuaternion(fnInv);
    const rotX = rot.x, rotZ = rot.z;
    const fl = fnB.set(cfx - ffx, cfy - ffy, cfz - ffz).applyQuaternion(fnInv);
    const flX = fl.x, flZ = fl.z;
    const rel = fnA.set(v.x + w.y * rz - w.z * ry - ffx, v.y + w.z * rx - w.x * rz - ffy, v.z + w.x * ry - w.y * rx - ffz).applyQuaternion(fnInv);
    const out = finForce(foil.fin, { x: rel.x, y: rel.y, z: rel.z }, immersed, fnOut);
    const k = WOBBLE.fins;
    // The chord and the normal with the toe, as `planeForce` turns them.
    const toe = -foil.fin.side * foil.fin.toe;
    const cx = Math.sin(toe), cz = Math.cos(toe), nx = cz, nz = -cx;
    const along = rel.x * cx + rel.z * cz;
    const across = (x: number, z: number): number => x * nx + z * nz;
    fins.push([
      r(immersed, 3), r(sm.voidFraction ?? 0, 3), sm.wet && !sm.outsideDomain ? 1 : 0, r(along, 3),
      r(across(ucx, ucz), 4), r(across(rotX, rotZ), 4), r(across(flX, flZ), 4), r(out.attack * DEG, 3),
      r(k * (out.force.x * nx + out.force.z * nz), 2), r(k * out.lift, 2),
    ]);
  }
  return { bc: r(Math.atan2(ucx, Math.max(ucz, 1e-6)) * DEG, 3), U: r(ucz, 3), wb: v3(w, 4), f: fins };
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
  if (!rd.attached || session.phase !== 'standing') return null;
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
  if (!rd.attached || session.phase !== 'standing') return null;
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
  if (!rd.attached || session.phase !== 'standing') return null;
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
// MODE=organic: 3.5z's organic drive (`take-off-stall.ts` `organicMode`), its instruments dropped.
// ---------------------------------------------------------------------------------------------------------------
const RIDER_KEYS = [
  'stroke', 'swim', 'extension', 'duckBody', 'snap', 'snapQuick', 'snapPivot', 'snapRecentre', 'snapDepth', 'snapStamp',
  'agile', 'legDrive', 'hull', 'railSuction', 'compressPull', 'carveFlex', 'snapLegs', 'snapCross', 'legPower', 'rider',
  'feltFrame', 'kneeRoom', 'stanceReach', 'ankleLimit', 'ankleRange', 'bankClamp', 'bodyBank', 'askCap', 'stanceDeep',
  'deepen', 'armCarry', 'trunk', 'buoyFrame', 'waterHeel', 'mountAgree', 'riderBody', 'riderCost', 'plantFloor', 'plantSpeed',
  'deckHollow', 'snapUpturn', 'swing', 'faceTrim', 'holdLine', 'slowStand', 'leanPace', 'turnGains', 'pushAnkle', 'pushTwist', 'wobbleNotch', 'turnAim', 'turnPlan', 'notchScope', 'turnFirst', 'flows', 'legTwist', 'twistPicture', 'legTwistDamp', 'ankleLever', 'leanMetres', 'turnDip', 'rollEdge', 'boardFirst', 'reverseDip', 'entryPace', 'stanceFwd', 'carveRelease', 'exitEarly', 'upTurn', 'facePicture', 'frontPump', 'climbUnder',
  // 3.9v: option B's switches (3.6t, 3.6u, 3.6w).
  'deepPicture', 'deepScope', 'slipShare', 'slipEnd',
  // 3.9v phase 2: the fast-turn hold.
  'fastRail',
  // The felt-lean round (header, 2): both stances held, the deeper counts; the balance's last surprise carried forward.
  'bothHeld', 'feltLean',
  // The water picture's switches (`../water-picture/`, orders 1 to 8), the quicker lean into a turn (`?leanIn=quick`), and the pump's (`claude/pump-water`). A game without one of them never sees it.
  'waterPicture', 'snapFace', 'standRise', 'kneeEnd', 'balanceKnees', 'legPace', 'comeUp', 'leanIn', 'backFoot', 'dipEnd',
] as const;
/**
 * Round B, amendment A4 (header): the stick a `:lg` ride sends. `own` is its plain drive's stick for this step. The reads
 * are the state after the last step: the deck's roll and the body's lean about the heading (the `o` row's `roll` and
 * `bank`), the speed through the water (`vThrough`). Degrees.
 */
const lgSide = new Vector3();
const lgUp = new Vector3();
function letGoStick(session: RideSession, water: SurfWater, own: number, standing: boolean, since: number): number {
  const rd = session.rider as Any;
  const board = session.board as Any;
  let st = letGos.get(session);
  if (!st) { st = { leans: [], rollPrev: 0, since: -1, side: 0, vz: 0, off: false, n: 0, row: null }; letGos.set(session, st); }
  if (!standing || since < 0 || !rd.attached) { st.leans.length = 0; st.since = -1; st.off = false; return own; }
  lgSide.set(1, 0, 0).applyQuaternion(rd.heading);
  lgUp.set(0, 1, 0).applyQuaternion(board.orientation);
  const roll = Math.atan2(lgUp.dot(lgSide), lgUp.y) * DEG;
  const lean = (rd.bank.angle as number) * DEG;
  st.leans.push(lean);
  if (st.leans.length > 7) st.leans.shift();
  if (st.off) {
    // Held off until the body's lean is back under 30 deg on the side it was let go.
    if (st.side * lean < 30) { st.off = false; st.row = { on: 0, lean: r(st.side * lean, 2) }; }
  } else if (st.since >= 0) {
    st.since += 1;
    if (st.since === 3) {
      // The state after the step 3 steps past the crossing: the lean's rate over the six steps around it.
      const rate = st.leans.length === 7 ? st.side * (st.leans[6] - st.leans[0]) * 10 : Number.NaN;
      st.since = -1;
      if (rate >= LETGO![0] && st.vz >= LETGO![1]) { st.off = true; st.n += 1; st.row = { on: 1, n: st.n, rate: r(rate, 2), v: r(st.vz, 3), lean: r(st.side * lean, 2), deck: r(st.side * roll, 2) }; }
    }
  } else {
    const side = Math.abs(own) >= 0.95 ? Math.sign(own) : 0;
    if (side !== 0 && side * roll >= 30 && side * st.rollPrev < 30 && st.leans.length > 1) { st.since = 0; st.side = side; st.vz = vThrough(board, water).vW; }
  }
  st.rollPrev = roll;
  return st.off ? 0 : own;
}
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
  const OUT_DIR_BODY = `${OUT_DIR}/body`, GROUP_BODY = GROUP, SEED_BODY = SEED;
  interface Variant { name: string; search: string; config: Record<string, unknown>; opts: Record<string, unknown>; out: string; weights: boolean; turnFor: number; hold: number; paceK: number; railCap?: number; railRows?: RailArm; finToe?: number; kneeK?: number; kneeY?: number; only?: string[]; lq?: boolean; pol?: Policy }
  const variants: Variant[] = (process.env.VARIANTS ?? 'base=').split(';').filter(Boolean).map((entry) => {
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
    const vSearch = `${OWNER}${EXTRA}${cut < 0 ? '' : pair.slice(cut + 1)}`;
    // 3.9q phase 3: the probe's own `&railCap=C` (degrees).
    const capRaw = new URLSearchParams(vSearch).get('railCap');
    const railCap = capRaw === null ? undefined : Number(capRaw);
    if (railCap !== undefined && !(railCap > 0 && railCap <= 40)) throw new Error(`variant ${entry}: railCap must be in (0, 40]`);
    // 3.9q phase 5: the probe's own `&railRows=F9|F11|F13`.
    const rowsRaw = new URLSearchParams(vSearch).get('railRows');
    if (rowsRaw !== null && !(RAIL_ARMS as readonly string[]).includes(rowsRaw)) throw new Error(`variant ${entry}: railRows must be one of ${RAIL_ARMS.join(', ')}`);
    const railRows = rowsRaw === null ? undefined : (rowsRaw as RailArm);
    // 3.9q phase 13 (amendment U.6): the probe's own `&finToe=D` (degrees), the side fins' toe on that variant's boards.
    const toeRaw = new URLSearchParams(vSearch).get('finToe');
    const finToe = toeRaw === null ? undefined : Number(toeRaw);
    if (finToe !== undefined && !(Number.isFinite(finToe) && Math.abs(finToe) <= 10)) throw new Error(`variant ${entry}: finToe must be in [-10, 10] degrees`);
    // 3.9v: the probe's own `&kneeK=K`, `&kneeY=E` (the knees' arms) and `&only=LR` (the variant's drives).
    const kRaw = new URLSearchParams(vSearch).get('kneeK');
    const kneeK = kRaw === null ? undefined : Number(kRaw);
    if (kneeK !== undefined && !(kneeK >= 0.5 && kneeK <= 3)) throw new Error(`variant ${entry}: kneeK must be in [0.5, 3]`);
    const yRaw = new URLSearchParams(vSearch).get('kneeY');
    const kneeY = yRaw === null ? undefined : Number(yRaw);
    if (kneeY !== undefined && !(kneeY > 0 && kneeY <= 1)) throw new Error(`variant ${entry}: kneeY must be in (0, 1]`);
    const onlyRaw = new URLSearchParams(vSearch).get('only');
    // The felt-lean round (header, 3): `TT` and `CL`.
    const ONLY: Record<string, string[]> = { LR: ['hisway:left', 'hisway:right'], TT: ['hisway:left', 'hisway:right', 'hisway:rev', 'hisway:revR'], CL: ['hisway:climb', 'hisway:climb1'], S: ['hisway'], A: [15, 30, 45].flatMap((d) => [`hisway:angle${d}`, `hisway:angle${d}:c`]), N: ['none:left', 'none:right'], K: ['crouch:left', 'crouch:right'], Q: ['snap:left', 'snap:right'], J: ['snapin0.3-0.5:left', 'snapin0.3-0.5:right'], P: ['pump:left', 'pump:right', 'pumpcrouch:left', 'pumpcrouch:right'], U: (process.env.SURF ?? '').split(',').filter(Boolean),
      ...Object.fromEntries((['normal', 'medium'] as const).flatMap((w) => { const k = w === 'normal' ? 'N' : 'K'; return [[`${k}L`, [`way:${w}:left`, `way:${w}:right`]], [`${k}T`, ['left', 'right', 'rev', 'revR'].map((d) => `way:${w}:${d}`)], [`${k}C`, [`way:${w}:climb`, `way:${w}:climb1`]]]; })) };
    if (onlyRaw !== null && !(onlyRaw in ONLY)) throw new Error(`variant ${entry}: only=LR, TT, CL, S, A, U, P, N, K, or NL, NT, NC, KL, KT, KC`);
    const only = onlyRaw === null ? undefined : ONLY[onlyRaw];
    // The felt-lean round (header, 4): `&lq=on`, this variant's `lq` row.
    const polRaw = new URLSearchParams(vSearch).get('pol');
    if (polRaw !== null && !(polRaw in POLICIES)) throw new Error(`variant ${entry}: no policy ${polRaw} in POL`);
    const pol = polRaw === null ? undefined : POLICIES[polRaw];
    const lqRaw = new URLSearchParams(vSearch).get('lq');
    if (lqRaw !== null && lqRaw !== 'on') throw new Error(`variant ${entry}: lq=on`);
    (globalThis as { location?: { search: string } }).location = { search: vSearch };
    const vConfig = { ...surfZoneConfigFor(settings, SEED, true), compute: 'cpu' } as Record<string, unknown>;
    for (const key of new Set([...Object.keys(config), ...Object.keys(vConfig)])) {
      if ((RIDER_KEYS as readonly string[]).includes(key)) continue;
      if (JSON.stringify(config[key]) !== JSON.stringify(vConfig[key])) throw new Error(`variant ${name}: ${key} differs from the base outside RIDER_KEYS`);
    }
    const vOpts: Record<string, unknown> = {};
    for (const key of RIDER_KEYS) if (vConfig[key] !== undefined) vOpts[key] = vConfig[key];
    // The recorded sea (header, 12): the right foot forward.
    if (process.env.FOOT === 'right') vOpts.stance = 'goofy';
    const out = `${OUT_DIR}/${name}/${GROUP}_s${SEED}.jsonl`;
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, '');
    return { name, search: vSearch, config: vConfig, opts: vOpts, out, weights: false, turnFor, hold, paceK, ...(railCap !== undefined ? { railCap } : {}), ...(railRows !== undefined ? { railRows } : {}), ...(finToe !== undefined ? { finToe } : {}), ...(kneeK !== undefined ? { kneeK } : {}), ...(kneeY !== undefined ? { kneeY } : {}), ...(only ? { only } : {}), ...(lqRaw === 'on' ? { lq: true } : {}), ...(pol ? { pol } : {}) };
  });
  // 3.9q phase 5: the push, before the sea, the sessions and any design. The cache's size comes from the probe bundle's
  // read-only accessor (`tools/build.sh p5` adds it); -1 if the bundle lacks it.
  const RAIL_ARM = variants.find((v) => v.railRows !== undefined)?.railRows;
  if (RAIL_ARM !== undefined) {
    // 3.9v: several variants may share a process when every one carries the same arm (the push is module state, so it
    // is the same table for all of them): the 1 s and the 2 s sticks on one sea.
    if (variants.some((v) => v.railRows !== RAIL_ARM)) throw new Error(`railRows=${RAIL_ARM}: every variant of a process must carry the same arm (the push is module state)`);
    const cacheSize = (): number => ((PB as Any).__designCacheSize ? (PB as Any).__designCacheSize() : -1);
    const cacheAtPush = cacheSize();
    const pushed = pushRailRows(RAIL_ARM);
    const deg = (x: number) => (x * Math.PI) / 180;
    const corr = (sp: number, a: number) => PB.railCorrection(sp, deg(a));
    const dose: Record<string, unknown> = {};
    for (const sp of [9, 10, 11, 11.5, 12, 13]) for (const a of [10, 12, 15]) dose[`${sp}|${a}`] = { ...corr(sp, a), pull: PB.railPull(sp, deg(a)) };
    writeFileSync(variants[0].out.replace(/\.jsonl$/, '.rows.json'), `${JSON.stringify({ kind: 'rows', arm: RAIL_ARM, cacheAtPush, railSpeeds: pushed.speeds, keys: pushed.keys, dose })}\n`);
    process.on('exit', () => appendFileSync(variants[0].out.replace(/\.jsonl$/, '.rows.json'), `${JSON.stringify({ kind: 'rowsEnd', cacheAtEnd: cacheSize() })}\n`));
  }
  (globalThis as { location?: { search: string } }).location = { search };
  const emitTo = (v: Variant, line: unknown): void => appendFileSync(v.out, `${JSON.stringify(line)}\n`);
  const wall = Date.now();
  const REC_SEA = process.env.REC_SEA;
  const RIDE_SEA = process.env.RIDE_SEA;
  if (REC_SEA && RIDE_SEA) throw new Error('REC_SEA or RIDE_SEA, not both');
  const sim = new SurfZoneSimulation(config, RIDE_SEA ? 'warm' : 'spun-up');
  if (process.env.LENS_LOG) {
    const from = process.env.LENS_WINDOWS!;
    const windows = lsLens(from).filter((f) => f.endsWith('.json')).map((f) => { const fr = JSON.parse(readFileSync(`${from}/${f}`, 'utf8')).frames; return [fr[0].t - 4, fr[fr.length - 1].t]; });
    const log = new LensLogger(sim, process.env.LENS_LOG);
    const stop = Math.max(...windows.map((w) => w[1]));
    while (sim.solver.time < stop) { sim.step(STEP); const t = sim.solver.time; if (windows.some((w) => t >= w[0] - 1e-9 && t <= w[1] + 1e-9)) log.frame(); }
    log.close();
    process.stdout.write('lens log done\n');
    return;
  }
  const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);
  let replay: SeaReplay | undefined;
  let outside = 0;
  const water: SurfWater = {
    sampleAt: (x, y, z, o) => { if (replay && !replay.inside(x, z)) outside += 1; return physical.sampleAt(x, y, z, o); },
    surfaceAt: (x, z) => { if (replay && !replay.inside(x, z)) outside += 1; return physical.surfaceAt(x, z); },
    addReaction: () => {}, setSampleTime: (offset: number) => physical.setSampleTime(offset),
  };
  const focus = sim.breakPoint();
  const startX = focus.x + rideLineupAlong(config);
  const startZ = focus.z - rideLineupOffset(config);
  const CUE_LATER = config.cueLater === 'on';
  const cueSample = createWaterSample();
  // 3.9q: the S-line's face reads (W1's `fallAt`, W1b's breaking-front scan) on the solver, read only.
  const solver = sim.solver as unknown as BoussinesqSolver;
  const etaAt = (x: number, z: number) => solver.sampleCentered(solver.h, x, z) + solver.sampleCentered(solver.bed, x, z);
  const wrapA = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
  const fallAt = (x: number, z: number): { heading: number; share: number; H: number; ux: number; uz: number } | undefined => {
    const h = 0.5;
    const gx = (etaAt(x + h, z) - etaAt(x - h, z)) / (2 * h);
    const gz = (etaAt(x, z + h) - etaAt(x, z - h)) / (2 * h);
    const g = Math.hypot(gx, gz);
    if (!(g > 1e-3)) return undefined;
    const ux = gx / g, uz = gz / g;
    let crest = -Infinity, trough = Infinity;
    for (let d = 0; d <= 8; d += 0.25) crest = Math.max(crest, etaAt(x + d * ux, z + d * uz));
    for (let d = 0; d <= 8; d += 0.25) trough = Math.min(trough, etaAt(x - d * ux, z - d * uz));
    const here = etaAt(x, z);
    const H = crest - trough;
    return { heading: Math.atan2(-ux, -uz), share: H > 0.05 ? (here - trough) / H : 0, H, ux, uz };
  };
  const breaksAt = (x: number, z: number): boolean => {
    const i = solver.cellIndex(x, z);
    return i >= 0 && sim.breaking.strength[i] > 0 && solver.restLevel - solver.bed[i] > 0.5 && solver.h[i] > 0.05;
  };
  const frontAlong = (x: number, z: number, ux: number, uz: number, sign: number): number | null => {
    const tx = -uz, tz = ux;
    for (let d = 0; d <= 80; d += 0.5) {
      const cx = x + sign * d * tx, cz = z + sign * d * tz;
      for (let a = -8; a <= 8; a += 0.5) if (breaksAt(cx + a * ux, cz + a * uz)) return d;
    }
    return null;
  };
  const UP_PEAK_X = canyonShape('b').upPeakX;
  const S_PSI = 50, S_GAIN = 2.5, S_LOW = 0.2, S_HIGH = 0.6, S_TURN = 1.2;
  /** The S-line's open side (3.9q phase 8: factored out of `slineStick`, unchanged): +1 is +t, t = (-uz, ux). */
  const openSide = (x: number, z: number, fall: ReturnType<typeof fallAt>): { dir: number; plus: number | null; minus: number | null } => {
    let dir = 0;
    let plus: number | null = null, minus: number | null = null;
    if (fall) {
      plus = frontAlong(x, z, fall.ux, fall.uz, 1);
      minus = frontAlong(x, z, fall.ux, fall.uz, -1);
      if (plus === null && minus !== null) dir = 1;
      else if (minus === null && plus !== null) dir = -1;
      else if (plus !== null && minus !== null && plus !== minus) dir = plus > minus ? 1 : -1;
    }
    if (dir === 0) {
      // Away from the upcoast peak: the t side whose x component has the sign of x - upPeakX.
      const tx = fall ? -fall.uz : 1;
      const away = Math.sign(x - UP_PEAK_X) || 1;
      dir = Math.sign(tx) === away ? 1 : -1;
    }
    return { dir, plus, minus };
  };
  interface SState { dir: number; phase: -2 | -1 | 0 | 1 | 2; since: number; shB: number; pB: number; upFrom: number; aim: number; turn: number }
  const sstates = new WeakMap<object, SState>();
  const headingOfBoard = (b: BoardBody) => { const f = new Vector3(0, 0, 1).applyQuaternion(b.orientation); return Math.atan2(f.x, f.z); };
  /** The S-line's stick for this step (before the step), and its state; `undefined` for any other ride. */
  const slineStick = (rider: { script: Script; session: RideSession; v: { name: string } }, since: number, standing: boolean, wave: number): number | undefined => {
    const start = rider.script.sline;
    if (start === undefined || !standing || since < 0) return undefined;
    const board = rider.session.board;
    const p = board.position;
    const fall = fallAt(p.x, p.z);
    let S = sstates.get(rider.session);
    if (!S) {
      const { dir, plus, minus } = openSide(p.x, p.z, fall);
      S = { dir, phase: -2, since: 0, shB: Number.NaN, pB: Number.NaN, upFrom: Number.NaN, aim: Number.NaN, turn: 0 };
      sstates.set(rider.session, S);
      emitTo(rider.v as Variant, { kind: 'sd', script: rider.script.name, wave, tS: r(since), dir, plus, minus, x: r(p.x, 3), z: r(p.z, 3), fh: fall ? r(fall.heading * DEG, 3) : null, ux: fall ? r(fall.ux, 4) : null, uz: fall ? r(fall.uz, 4) : null });
    }
    const heading = headingOfBoard(board);
    const share = fall?.share ?? 0;
    const psi = fall ? (S.dir * wrapA(heading - fall.heading) * 180) / Math.PI : Number.NaN;
    S.shB = share; S.pB = psi;
    if (S.phase === -2 && since >= start - 1e-9) S.phase = -1;
    if (S.phase !== -2) {
      if ((S.phase === 0 || S.phase === -1) && fall && share < S_LOW) { S.phase = 1; S.since = since; S.upFrom = psi; S.turn += 1; }
      else if (S.phase === 1 && ((fall && share > S_HIGH) || since - S.since >= S_TURN - 1e-9)) {
        S.phase = 2; S.since = since; S.turn += 1;
        S.aim = Number.isFinite(psi) && psi > S_PSI ? S_PSI : Number.isFinite(S.upFrom) ? S.upFrom : S_PSI;
      } else if (S.phase === 2 && ((fall && psi <= S.aim) || since - S.since >= S_TURN - 1e-9)) S.phase = 0;
    }
    if (S.phase === -1) return Math.max(-1, Math.min(1, S_GAIN * wrapA((fall ? fall.heading + (S.dir * S_PSI * Math.PI) / 180 : heading) - heading)));
    return S.phase === 1 ? S.dir : S.phase === 2 ? -S.dir : 0;
  };
  /** The S-line's read-only row after the step. */
  const slineRow = (session: RideSession): Record<string, unknown> | null => {
    const S = sstates.get(session);
    if (!S) return null;
    const board = session.board;
    const p = board.position, v = board.velocity;
    const fall = fallAt(p.x, p.z);
    const under = water.sampleAt(p.x, p.y, p.z, sSample);
    const wx = under.outsideDomain ? 0 : under.flowX, wz = under.outsideDomain ? 0 : under.flowZ;
    const psi = (a: number) => (fall ? r((S.dir * wrapA(a - fall.heading) * 180) / Math.PI, 3) : null);
    return {
      ph: S.phase, dir: S.dir, shB: r(S.shB, 4), pB: r(S.pB, 3), aim: r(S.aim, 3), sh: fall ? r(fall.share, 4) : null, H: fall ? r(fall.H, 3) : null, fh: fall ? r(fall.heading * DEG, 3) : null,
      pH: psi(headingOfBoard(board)), pW: psi(Math.atan2(v.x - wx, v.z - wz)), pG: psi(Math.atan2(v.x, v.z)),
    };
  };
  const sSample = createWaterSample();
  // 3.9q phase 8 (b), amendment P: `hisway:place`, the placement and the controller (header).
  const P_LOW = 0.35, P_HIGH = 0.65, P_SHIFT = 15;
  interface PState {
    placed: boolean; dir: number; travel: number; c: number; k: number; shift: number; aim: number; ff: number; vW: number; fd: number; stick: number;
    band?: 'gentle' | 'hold' | 'slip'; A: number; T: number; aoc: number; tau: number; sat: number; wc: number;
  }
  // 3.9q phase 9, amendment Q: the band, the gentle controller and the yaw hold (header).
  const Q_NEAR = 2, Q_FAR = 6, Q_SHIFT = 10, Q_STICK = 0.35, Q_RATE = (20 * Math.PI) / 180, Q_BREAK = 0.3, Q_VOID = 0.5;
  const Q_KH = 10, Q_WMAX = 1.5, Q_LEVER = 0.5;
  const qImp = new Vector3(), qPt = new Vector3();
  const pstates = new WeakMap<object, PState>();
  const pSample = createWaterSample();
  /** The keep-pace heading from the wave's travel (rad; NaN without a crest speed), with the flow along d and vW. */
  const keepPace = (board: BoardBody, frame: WaveFrame, c: number): { fd: number; vW: number; cosK: number; k: number } => {
    const p = board.position;
    const under = water.sampleAt(p.x, p.y, p.z, pSample);
    const fx = under.outsideDomain ? 0 : under.flowX, fz = under.outsideDomain ? 0 : under.flowZ;
    const fd = fx * frame.directionX + fz * frame.directionZ;
    const vW = Math.hypot(board.velocity.x - fx, board.velocity.z - fz);
    const cosK = vW > 0.3 && Number.isFinite(c) ? (c - fd) / vW : Number.NaN;
    return { fd, vW, cosK, k: Number.isFinite(cosK) ? Math.acos(Math.max(-1, Math.min(1, cosK))) : Number.NaN };
  };
  // 3.9h (climb-back/REGISTRATION.md §2.2, amendment A.3): the climb drive. Nothing here writes into the game: it
  // returns a stick.
  const C_THETA = (85 * Math.PI) / 180, C_LEAD = 0.9, C_AHEAD = 4, C_CLOSE = 0.5, C_OUT = 4.0, C_AGAIN = 1.0;
  /** mode 0 the S-line, 1 the climb, 2 the turn down and the line; `label` the climb's start (s since the stand). */
  interface CState { mode: 0 | 1 | 2; label: number; downAt: number; n: number; c: number; k: number; at: number; row: Record<string, unknown> }
  const cstates = new WeakMap<object, CState>();
  const cSample = createWaterSample();
  /** The climb drive's stick for this step (before the step); `undefined` while it is the S-line, and on any other ride. */
  const climbStick = (rider: { script: Script; session: RideSession }, since: number, standing: boolean, frame: WaveFrame, sStick: number | undefined): number | undefined => {
    if (!rider.script.climb || sStick === undefined || !standing || since < 0) return undefined;
    const S = sstates.get(rider.session);
    if (!S) return undefined;
    let C = cstates.get(rider.session);
    if (!C) { C = { mode: 0, label: Number.NaN, downAt: Number.NaN, n: 0, c: Number.NaN, k: Number.NaN, at: Number.NaN, row: {} }; cstates.set(rider.session, C); }
    const board = rider.session.board;
    const p = board.position, v = board.velocity;
    const fall = fallAt(p.x, p.z);
    const share = fall?.share ?? 0;
    const travel = Math.atan2(frame.directionX, frame.directionZ);
    const theta = S.dir * wrapA(headingOfBoard(board) - travel);
    if (frame.valid && frame.crestSpeed > 2) C.c = frame.crestSpeed;
    const kp = keepPace(board, frame, C.c);
    if (Number.isFinite(kp.k)) C.k = kp.k;
    const aoc = frame.valid ? frame.aheadOfCrest : Number.NaN;
    const closing = frame.valid ? frame.crestSpeed - frame.speedShoreward : Number.NaN;
    const t1 = frame.valid && closing > C_CLOSE ? (aoc - C_AHEAD) / closing : Number.NaN;
    const T1 = Number.isFinite(t1) && t1 <= C_LEAD;
    const T2 = !!fall && share > S_HIGH;
    if (C.mode === 0 && S.phase === 1 && !Number.isFinite(C.label)) { C.label = S.since; C.n = 1; }
    const T3 = Number.isFinite(C.label) && since - C.label >= C_OUT - 1e-9;
    let fired = 0;
    let again = false;
    // The S-line's first down turn starts on this step: the climb takes the stick from here on.
    if (C.mode === 0 && S.phase === 2 && Number.isFinite(C.label)) C.mode = 1;
    else if (C.mode === 2 && !!fall && share < S_LOW && aoc > Q_FAR && since - C.downAt >= C_AGAIN - 1e-9) { C.mode = 1; C.label = since; C.n += 1; again = true; }
    if (C.mode === 1 && !again) {
      fired = T1 ? 1 : T2 ? 2 : T3 ? 3 : 0;
      if (fired) { C.mode = 2; C.downAt = since; }
    }
    const shift = C.mode !== 2 || !Number.isFinite(aoc) ? 0 : aoc < Q_NEAR ? -Q_SHIFT : aoc > Q_FAR ? Q_SHIFT : 0;
    const aim = C.mode === 1 ? C_THETA : (Number.isFinite(C.k) ? C.k : (S_PSI * Math.PI) / 180) + (shift * Math.PI) / 180;
    const stick = C.mode === 0 ? sStick : S.dir * Math.max(-1, Math.min(1, S_GAIN * (aim - theta)));
    const under = water.sampleAt(p.x, p.y, p.z, cSample);
    const wx = under.outsideDomain ? 0 : under.flowX, wz = under.outsideDomain ? 0 : under.flowZ;
    const from = (a: number) => r((S.dir * wrapA(a - travel)) * DEG, 3);
    C.at = since;
    C.row = {
      m: C.mode, n: C.n, lb: r(C.label), st: r(stick, 4), th: r(theta * DEG, 3), cW: from(Math.atan2(v.x - wx, v.z - wz)), cG: from(Math.atan2(v.x, v.z)),
      k: r(kp.k * DEG, 3), kH: r(C.k * DEG, 3), sf: shift, aim: C.mode === 0 ? null : r(aim * DEG, 3), fv: frame.valid ? 1 : 0, aoc: r(aoc, 3), ff: frame.valid ? r(frame.faceFraction, 4) : null,
      cs: frame.valid ? r(frame.crestSpeed, 3) : null, cl: r(closing, 3), t1: r(t1, 3), T1: T1 ? 1 : 0, T2: T2 ? 1 : 0, T3: T3 ? 1 : 0, T: fired, ag: again ? 1 : 0,
      sh: fall ? r(share, 4) : null, fh: fall ? r(fall.heading * DEG, 3) : null, tv: r(travel * DEG, 3), vW: r(kp.vW, 3), fd: r(kp.fd, 3),
    };
    return C.mode === 0 ? undefined : stick;
  };
  // The recorded sea (header, 10): the surf drive. Nothing here writes into the game: it returns a stick.
  const U_LEAD = 0.4, U_SOON = 0.5, U_FAR = 7, U_AGAIN = 1, U_GAIN = 1.2, U_HOLD = 0.6, U_DOWN = (15 * Math.PI) / 180;
  /** mode 0 before the first turn, 1 turning up, 2 turning down, 3 holding; 4 cutting back, 5 coming round again, 6 holding the way after it. */
  interface UState { stood?: boolean; kept?: number; freeAt?: number; leftAt?: number; topAt?: number; cutAt?: number; dir: number; mode: 0 | 1 | 2 | 3 | 4 | 5 | 6; downAt: number; n: number; h: number; rate: number }
  const ustates = new WeakMap<object, UState>();
  const surfStick = (rider: { script: Script; session: RideSession }, since: number, standing: boolean, frame: WaveFrame): number | undefined => {
    const P = rider.script.surf;
    if (!P || !standing || since < 0) return undefined;
    const board = rider.session.board, p = board.position;
    let U = ustates.get(rider.session);
    if (!U) { U = { dir: P.side || openSide(p.x, p.z, fallAt(p.x, p.z)).dir, mode: 0, downAt: Number.NaN, n: 0, h: Number.NaN, rate: 0 }; ustates.set(rider.session, U); }
    if (CLIP_OFF > 0 && since >= CLIP_OFF - 1e-9) U.leftAt ??= since;
    const h = U.dir * wrapA(headingOfBoard(board) - Math.atan2(frame.directionX, frame.directionZ));
    if (Number.isFinite(U.h)) U.rate += (wrapA(h - U.h) / STEP - U.rate) * (1 - Math.exp(-STEP / 0.1));
    U.h = h;
    const soon = h + U_LEAD * U.rate;
    const aoc = frame.valid ? frame.aheadOfCrest : Number.NaN, closing = frame.valid ? frame.crestSpeed - frame.speedShoreward : Number.NaN;
    const caught = aoc <= P.near || (closing > C_CLOSE && (aoc - P.near) / closing <= U_SOON);
    if (P.cut && (CLIP_CUT > 0 ? U.mode >= 4 || (U.leftAt !== undefined && since - U.leftAt >= CLIP_CUT - 1e-9 && (CLIP_NEAR <= 0 || aoc <= CLIP_NEAR)) : since >= P.cut.at - 1e-9 && (U.mode >= 4 || P.cut.high === 0 || aoc <= P.cut.high))) {
      if (U.mode < 4) U.mode = 4;
      if (U.mode === 4 && soon <= -P.cut.back) U.mode = P.cut.down ? 6 : 5;
      if (U.mode === 5 && soon >= P.cut.ret) U.mode = 6;
      return U.mode === 4 ? -U.dir : U.mode === 5 ? U.dir : U.dir * Math.max(-U_HOLD, Math.min(U_HOLD, U_GAIN * (P.cut.ret - soon)));
    }
    if (U.mode === 0 && since >= P.t0 - 1e-9) { U.mode = 1; U.n = 1; }
    else if (U.mode === 2 && aoc > U_FAR && since - U.downAt >= U_AGAIN - 1e-9) { U.mode = 1; U.n += 1; }
    else if (U.mode === 1 && soon >= P.th) U.mode = 3;
    else if (U.mode === 3 && caught) { U.mode = 2; U.downAt = since; }
    if (U.mode === 0) return 0;
    if (U.mode === 1) return U.dir;
    // `CLIP_MIND=<s>,<same|other|press>` (header, 19): that long after the stick is let go the player changes their mind.
    if (U.mode === 3) { U.leftAt ??= since; if (MIND.after >= 0 && since - U.leftAt >= MIND.after - 1e-9 && MIND.what !== 'press') return MIND.what === 'same' ? U.dir : -U.dir; }
    const cap = U.mode === 2 ? 1 : LIP_HOLD;
    return U.dir * Math.max(-cap, Math.min(cap, U_GAIN * ((U.mode === 2 ? U_DOWN : P.th) - soon)));
  };
  // The recorded sea (header, 11): the line drive. Nothing here writes into the game: it returns a stick.
  interface LState { dir: number; slow: number; c: number; h: number; aim: number; v?: number; acc?: number }
  const lstates = new WeakMap<object, LState>();
  const lineStick = (rider: { script: Script; session: RideSession }, since: number, standing: boolean, frame: WaveFrame): number | undefined => {
    const P = rider.script.line;
    if (!P || !standing || since < 0) return undefined;
    const board = rider.session.board, p = board.position, v = board.velocity;
    let L = lstates.get(rider.session);
    if (!L) { L = { dir: P.side || openSide(p.x, p.z, fallAt(p.x, p.z)).dir, slow: 0, c: 7, h: 0, aim: 0 }; lstates.set(rider.session, L); }
    if (frame.valid && frame.crestSpeed > 2) L.c = frame.crestSpeed;
    const speed = Math.hypot(v.x, v.z), course = L.dir * wrapA(Math.atan2(v.x, v.z) - Math.atan2(frame.directionX, frame.directionZ));
    // `e<lead>a<place>`: he aims for where he and his speed will be <lead> seconds on (the speed by its change over the last 0.15 s), and for <place> m ahead of the crest instead of 4.
    if (L.v === undefined) L.v = speed;
    L.acc = (L.acc ?? 0) + ((speed - L.v) / STEP - (L.acc ?? 0)) * (1 - Math.exp(-STEP / 0.15)); L.v = speed;
    const then = Math.max(0.1, speed + Math.max(-3, Math.min(5, L.acc)) * P.early), place = frame.valid ? frame.aheadOfCrest + (frame.speedShoreward - L.c) * P.early : P.at;
    const pace = Math.acos(Math.max(-1, Math.min(1, L.c / then))), far = frame.valid ? (P.per / DEG) * (place - P.at) : 0;
    const aim = Math.max(0, Math.min(P.most / DEG, pace + Math.max(-40 / DEG, Math.min(40 / DEG, far))));
    L.h = course; L.aim = aim;
    L.slow = Math.max(-0.5, Math.min(0.5, L.slow + 0.4 * (aim - course) * STEP));
    return L.dir * Math.max(-1, Math.min(1, P.gain * (aim - course) + L.slow));
  };
  /** On the first standing step of a placed ride, after the step: the board put on the keep-pace line (`pp` row). */
  const placeOnLine = (rider: { script: Script; session: RideSession; v: Variant }, frame: WaveFrame, wave: number): void => {
    const { session } = rider;
    const board = session.board;
    const p = board.position;
    const fall = fallAt(p.x, p.z);
    const side = openSide(p.x, p.z, fall);
    const travel = Math.atan2(frame.directionX, frame.directionZ);
    const c = frame.valid && frame.crestSpeed > 2 ? frame.crestSpeed : Number.NaN;
    const kp = keepPace(board, frame, c);
    const kOk = Number.isFinite(kp.k);
    const look = () => ({
      x: r(p.x, 3), y: r(p.y, 3), z: r(p.z, 3), nose: r((side.dir * wrapA(headingOfBoard(board) - travel) * 180) / Math.PI, 3),
      vW: r(vThrough(board, water).vW, 3), vb: v3(board.velocity, 4), w: v3(board.angularVelocity, 4), res: r((session.rider as Any).balanceReserve, 4),
    });
    const before = { ...look(), ff: frame.valid ? r(frame.faceFraction, 4) : null, aoc: frame.valid ? r(frame.aheadOfCrest, 3) : null, fh: fall ? r(fall.heading * DEG, 3) : null, sh: fall ? r(fall.share, 4) : null };
    // 3.9q phase 9: the gentle line and the hold are placed only in unbroken water (amendment Q).
    const under = water.sampleAt(p.x, p.y, p.z, pSample);
    const brk = under.outsideDomain ? 0 : under.breaking, vfr = under.outsideDomain ? 0 : under.voidFraction ?? 0;
    const unbroken = brk < Q_BREAK && vfr <= Q_VOID;
    const rm = rider.script.remount;
    // 3.9u: the angled start is placed whatever the keep-pace heading reads, on the S-line's own side when it has one.
    const ang = rider.script.angleDeg;
    const S0 = ang !== undefined ? sstates.get(session) : undefined;
    if (S0) side.dir = S0.dir;
    const ok = rm !== undefined || ang !== undefined ? true : kOk && (rider.script.band === undefined || unbroken);
    pstates.set(session, { placed: ok, dir: side.dir, travel, c, k: kp.k, shift: 0, aim: Number.NaN, ff: Number.NaN, vW: kp.vW, fd: kp.fd, stick: 0, band: rider.script.band, A: kp.k, T: kp.k, aoc: Number.NaN, tau: 0, sat: 0, wc: 0 });
    const rmBefore = rm !== undefined ? resetRead(session) : null;
    if (rm !== undefined) remountAt(session, rm, kp.vW);
    else if (ok) session.place({ x: p.x, z: p.z, heading: travel + side.dir * (ang !== undefined ? (ang * Math.PI) / 180 : kp.k), speed: kp.vW, phase: 'standing', followSurface: true, posture: 'plumb' }, water);
    emitTo(rider.v, {
      kind: 'pp', script: rider.script.name, wave, placed: ok, dir: side.dir, plus: side.plus, minus: side.minus, travel: r(travel * DEG, 3), c: r(c, 3), fd: r(kp.fd, 3),
      vW: r(kp.vW, 3), cosK: r(kp.cosK, 4), k: r(kp.k * DEG, 3), clamped: Number.isFinite(kp.cosK) && Math.abs(kp.cosK) > 1 ? 1 : 0, phase: session.phase, before, after: look(),
      ...(rider.script.band !== undefined ? { band: rider.script.band, brk: r(brk, 3), vfr: r(vfr, 3), unbroken: unbroken ? 1 : 0 } : {}),
      ...(rm !== undefined ? { remount: rm, rmBefore, rmAfter: resetRead(session) } : {}),
      ...(ang !== undefined ? { angle: ang } : {}),
    });
  };
  /**
   * 3.9q phase 10 (a), amendment R: what a re-mount resets, read before and after it (the `pp` row's rmBefore and rmAfter).
   * The board against the surface under it (its roll and pitch from the surface's normal, about its own forward and side
   * axes, deg; its centre's height over the surface, m), its velocity (m/s) and angular velocity (rad/s); the rider's
   * bank angle and rate (deg, deg/s), the ankle's held command and rest (rad), the depth held (m), the lean asked and the
   * felt lean (deg), the soles' load sense ready, the predictor's held commands (`sent`), the body's velocity against the
   * board's at the body's target (m/s), and the balance reserve.
   */
  const rrSample = createWaterSample();
  const resetRead = (session: RideSession): Record<string, unknown> => {
    const board = session.board;
    const rd = session.rider as Any;
    const p = board.position;
    const surface = water.surfaceAt(p.x, p.z);
    const smp = water.sampleAt(p.x, surface - 0.05, p.z, rrSample);
    const n = new Vector3(0, 1, 0);
    if (smp.wet && !smp.outsideDomain && smp.normalY > 0.5) n.set(smp.normalX, smp.normalY, smp.normalZ).normalize();
    const up = new Vector3(0, 1, 0).applyQuaternion(board.orientation);
    const fw = new Vector3(0, 0, 1).applyQuaternion(board.orientation);
    const lf = new Vector3(1, 0, 0).applyQuaternion(board.orientation);
    // The rotation from the surface's normal to the board's up, about the board's forward axis (roll) and its left
    // axis (pitch): (n x up) = sin(angle) x axis.
    const nxu = new Vector3().crossVectors(n, up);
    const rollS = Math.atan2(nxu.dot(fw), up.dot(n));
    const pitchS = Math.atan2(nxu.dot(lf), up.dot(n));
    const bv = rd.velocity as Vector3 | undefined;
    const tv = rd.target ? board.velocityAt(rd.target, new Vector3()) : null;
    const pr = rd.predictor;
    return {
      rollS: r(rollS * DEG, 3), pitchS: r(pitchS * DEG, 3), hS: r(board.centerOfMass.y - surface, 4), vb: v3(board.velocity, 4), w: v3(board.angularVelocity, 4),
      bank: r(rd.bank?.angle * DEG, 3), bankRate: r(rd.bank?.rate * DEG, 2), aRaw: r(rd.heldAnkleRaw, 5), aRest: r(rd.ankleRest, 5), dep: r(rd.heldDepth, 4),
      ask: r(rd.leanAsked * DEG, 3), fL: r(rd.feltLean * DEG, 3), loadReady: rd.loadReady ? 1 : 0, sent: pr?.sent ? [r(pr.sent[0], 5), r(pr.sent[1], 3)] : null,
      dvBody: bv && tv ? v3(new Vector3().copy(bv).sub(tv), 4) : null, res: r(rd.balanceReserve, 4), phase: session.phase, attached: rd.attached ? 1 : 0,
    };
  };
  /**
   * 3.9q phase 10 (a): the re-mount at the first standing step, the board kept on its own heading. 'full' is
   * `RideSession.place` itself (the placement's machinery, phases 8 and 9, with the turn at zero). 'board' is its board
   * part alone: `BoardBody.place` with the pose and velocity `RideSession.place` computes (the board flat on the surface
   * under it, re-seated at its height, the surface water's velocity plus the speed through the water along the heading,
   * level, the vertical following the surface, the angular velocity zero); the rider is not re-mounted. 'rider' is its
   * rider part alone: the rider re-mounted plumb (`board.attach`, `mountPosture: 'plumb'`) with the session's resets
   * (`ducking`, the surfer, recovery, leash, breath, the reserve); the board is not moved.
   */
  const remountAt = (session: RideSession, rm: 'full' | 'board' | 'rider', speed: number): void => {
    const board = session.board;
    const x = board.position.x, z = board.position.z;
    const heading = headingOfBoard(board);
    if (rm === 'full') {
      session.place({ x, z, heading, speed, phase: 'standing', followSurface: true, posture: 'plumb' }, water);
      return;
    }
    if (rm === 'board') {
      // RideSession.place's board part, line for line (src/physics/RideSession.ts, place()).
      const surface = water.surfaceAt(x, z);
      const smp = water.sampleAt(x, surface - 0.05, z, rrSample);
      const moving = smp.wet && !smp.outsideDomain;
      const up = new Vector3(0, 1, 0);
      if (moving && smp.normalY > 0.5) up.set(smp.normalX, smp.normalY, smp.normalZ).normalize();
      const forward = new Vector3(Math.sin(heading), -(up.x * Math.sin(heading) + up.z * Math.cos(heading)) / up.y, Math.cos(heading)).normalize();
      const left = new Vector3().crossVectors(up, forward);
      const orientation = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(left, up, forward));
      const velocity = moving ? new Vector3(smp.flowX, smp.flowY, smp.flowZ) : new Vector3();
      velocity.x += Math.sin(heading) * speed;
      velocity.z += Math.cos(heading) * speed;
      if (moving) {
        const top = water.sampleAt(x, surface, z, rrSample);
        velocity.y = top.flowY + velocity.x * top.slopeX + velocity.z * top.slopeZ;
      }
      board.place(new Vector3(x, surface + board.shape.centerOfMass.y - 0.05, z), orientation, velocity);
      return;
    }
    // RideSession.place's rider part, line for line, the board left where it is.
    const s = session as Any;
    const rd = session.rider as Any;
    rd.phase = 'standing';
    s.ducking = false;
    rd.mountPosture = 'plumb';
    board.attach(rd);
    s.surfer.active = false;
    s.recovery.release();
    s.leash.reset();
    s.breath.reset();
    s.reserve.reset();
  };
  /** A placed ride's stick for this step (before the step); `undefined` for any other ride. */
  const placedStick = (rider: { script: Script; session: RideSession }, since: number, standing: boolean, frame: WaveFrame): number | undefined => {
    if (!rider.script.placed || !standing || since < 0) return undefined;
    // 3.9q phase 10 (a): a re-mounted ride's stick is his way's (the script's).
    if (rider.script.remount !== undefined) return undefined;
    // 3.9u: an angled start's stick is the S-line's, or his way's centred stick (`:c`).
    if (rider.script.angleDeg !== undefined) return undefined;
    const P = pstates.get(rider.session);
    if (!P || !P.placed) return undefined;
    const board = rider.session.board;
    if (frame.valid && frame.crestSpeed > 2) P.c = frame.crestSpeed;
    const kp = keepPace(board, frame, P.c);
    if (Number.isFinite(kp.k)) P.k = kp.k;
    P.vW = kp.vW; P.fd = kp.fd;
    P.ff = frame.valid ? frame.faceFraction : Number.NaN;
    if (P.band !== undefined) {
      // 3.9q phase 9 (amendment Q): the band by the distance ahead of the crest, the aim's rate and the stick capped.
      P.aoc = frame.valid ? frame.aheadOfCrest : Number.NaN;
      P.shift = !Number.isFinite(P.aoc) ? 0 : P.aoc < Q_NEAR ? -Q_SHIFT : P.aoc > Q_FAR ? Q_SHIFT : 0;
      P.T = P.k + (P.shift * Math.PI) / 180;
      if (!Number.isFinite(P.A)) P.A = P.T;
      const dA = wrapA(P.T - P.A);
      P.A += Math.max(-Q_RATE * STEP, Math.min(Q_RATE * STEP, dA));
      P.aim = P.A;
      P.stick = P.band === 'gentle' ? Math.max(-Q_STICK, Math.min(Q_STICK, S_GAIN * wrapA(P.travel + P.dir * P.A - headingOfBoard(board)))) : 0;
      return P.stick;
    }
    P.shift = !Number.isFinite(P.ff) ? 0 : P.ff < P_LOW ? P_SHIFT : P.ff > P_HIGH ? -P_SHIFT : 0;
    P.aim = P.k + (P.shift * Math.PI) / 180;
    P.stick = Math.max(-1, Math.min(1, S_GAIN * wrapA(P.travel + P.dir * P.aim - headingOfBoard(board))));
    return P.stick;
  };
  /** 3.9q phase 9: the hold's yaw couple, after a standing step of a `hisway:hold` ride (amendment Q). */
  const qS = new Vector3();
  const holdYaw = (session: RideSession): void => {
    const P = pstates.get(session);
    if (!P || !P.placed || P.band !== 'hold' || !Number.isFinite(P.A)) return;
    const board = session.board;
    const err = wrapA(P.travel + P.dir * P.A - headingOfBoard(board));
    const want = Q_KH * err;
    const wCmd = Math.max(-Q_WMAX, Math.min(Q_WMAX, want));
    P.sat = Math.abs(want) > Q_WMAX ? 1 : 0;
    P.wc = wCmd;
    const f = new Vector3(0, 0, 1).applyQuaternion(board.orientation);
    const h = Math.hypot(f.x, f.z);
    if (h < 0.2) return;
    const fx = f.x / h, fz = f.z / h;
    const c = board.centerOfMass;
    qS.set(fz, 0, -fx);
    // The board's own yaw response: (r x s) . I^-1 (r x s) = L^2 I^-1_yy for r = L f and s = (fz, 0, -fx).
    const invYaw = (board.inverseEffectiveMass(qPt.set(c.x + Q_LEVER * fx, c.y, c.z + Q_LEVER * fz), qS) - board.inverseEffectiveMass(c, qS)) / (Q_LEVER * Q_LEVER);
    if (!(invYaw > 0)) return;
    // The torque about +y of +J s at +L f and -J s at -L f is 2 L J; the yaw rate changes by 2 L J I^-1_yy.
    if (HANDS.has('yaw')) {
      // Y: the command served inside the solve over the next step; `tau` is the mean moment over the step just run.
      const sh = solveHand(board);
      P.tau = sh.yy / STEP;
      sh.yy = 0; sh.yq = 0; sh.ym = 0;
      sh.yawCmd = wCmd;
      sh.fresh = true;
      return;
    }
    const J = (wCmd - board.angularVelocity.y) / (2 * Q_LEVER * invYaw);
    P.tau = (2 * Q_LEVER * J) / STEP;
    board.applyImpulse(qImp.set(J * fz, 0, -J * fx), qPt.set(c.x + Q_LEVER * fx, c.y, c.z + Q_LEVER * fz));
    board.applyImpulse(qImp.set(-J * fz, 0, J * fx), qPt.set(c.x - Q_LEVER * fx, c.y, c.z - Q_LEVER * fz));
  };
  /** 3.9q phase 13: the slide's hold, after the step's last row of a `hisway:slip<N>` ride (amendment U); its `sh` row. */
  // 3.9q phase 13 (amendment U.7): `SLIPHOLD=sys` takes the slide and the path from the system's velocity (board and
  // rider) through the water at the board, gain 4/s, clamp 1.5 rad/s; unset, U.2's hold as it rode.
  const U_SYS = process.env.SLIPHOLD === 'sys';
  const U_K = U_SYS ? 4 : 10, U_WMAX = U_SYS ? 1.5 : 3;
  const uState = new WeakMap<object, { sig: number; flag: number; psi: number }>();
  const uSample = createWaterSample();
  const uF = new Vector3(), uU = new Vector3(), uL = new Vector3();
  const slipHold = (session: RideSession, deg: number): Record<string, unknown> | null => {
    const P = pstates.get(session);
    if (!P || !P.placed || P.band !== 'slip') return null;
    const board = session.board;
    const p = board.position;
    const under = water.sampleAt(p.x, p.y, p.z, uSample);
    const wx = under.outsideDomain ? 0 : under.flowX, wy = under.outsideDomain ? 0 : under.flowY, wz = under.outsideDomain ? 0 : under.flowZ;
    uF.set(0, 0, 1).applyQuaternion(board.orientation);
    uU.set(0, 1, 0).applyQuaternion(board.orientation);
    uL.crossVectors(uU, uF);
    const bx = board.velocity.x - wx, by = board.velocity.y - wy, bz = board.velocity.z - wz;
    const slipB = Math.atan2(bx * uL.x + by * uL.y + bz * uL.z, Math.max(bx * uF.x + by * uF.y + bz * uF.z, 1e-6));
    let rx = bx, ry = by, rz = bz;
    if (U_SYS) {
      const rd = session.rider as Any;
      const mb = board.mass, mr = rd.mass as number, rv = rd.velocity;
      rx = (mb * board.velocity.x + mr * rv.x) / (mb + mr) - wx;
      ry = (mb * board.velocity.y + mr * rv.y) / (mb + mr) - wy;
      rz = (mb * board.velocity.z + mr * rv.z) / (mb + mr) - wz;
    }
    const slip = U_SYS ? Math.atan2(rx * uL.x + ry * uL.y + rz * uL.z, Math.max(rx * uF.x + ry * uF.y + rz * uF.z, 1e-6)) : slipB;
    const psi = Math.atan2(rx, rz);
    let st = uState.get(session);
    if (!st) {
      const flag = Math.abs(uL.y) < Math.sin(Math.PI / 180) ? 1 : 0;
      st = { sig: flag ? 1 : (uL.y < 0 ? 1 : -1), flag, psi };
      uState.set(session, st);
    }
    const wPath = Number.isFinite(st.psi) ? wrapA(psi - st.psi) / STEP : 0;
    st.psi = psi;
    const target = (st.sig * deg * Math.PI) / 180;
    const want = wPath + U_K * (slip - target);
    const wCmd = Math.max(-U_WMAX, Math.min(U_WMAX, want));
    const before = board.angularVelocity.y;
    let tau = 0;
    let yawRow: SolveHand | null = null;
    const f = uF;
    const h = Math.hypot(f.x, f.z);
    if (h >= 0.2) {
      const fx = f.x / h, fz = f.z / h;
      const c = board.centerOfMass;
      qS.set(fz, 0, -fx);
      const invYaw = (board.inverseEffectiveMass(qPt.set(c.x + Q_LEVER * fx, c.y, c.z + Q_LEVER * fz), qS) - board.inverseEffectiveMass(c, qS)) / (Q_LEVER * Q_LEVER);
      if (HANDS.has('yaw')) {
        yawRow = solveHand(board);
      } else if (invYaw > 0) {
        const J = (wCmd - board.angularVelocity.y) / (2 * Q_LEVER * invYaw);
        tau = (2 * Q_LEVER * J) / STEP;
        board.applyImpulse(qImp.set(J * fz, 0, -J * fx), qPt.set(c.x + Q_LEVER * fx, c.y, c.z + Q_LEVER * fz));
        board.applyImpulse(qImp.set(-J * fz, 0, J * fx), qPt.set(c.x - Q_LEVER * fx, c.y, c.z - Q_LEVER * fz));
      }
    }
    // Y: inside the solve, the row reports the hand's mean moments over the step just run, and the command is set for the next.
    let yawExtra: Record<string, unknown> = {};
    if (yawRow) {
      tau = yawRow.yy / STEP;
      yawExtra = { yy: r(yawRow.yy / STEP, 3), yq: r(yawRow.yq / STEP, 3), ym: r(yawRow.ym / STEP, 3), inv: r(yawRow.inv, 4) };
      yawRow.yy = 0; yawRow.yq = 0; yawRow.ym = 0;
      yawRow.yawCmd = wCmd;
      yawRow.fresh = true;
    }
    return {
      ...yawExtra,
      sig: st.sig, flag: st.flag, tgt: r((target * 180) / Math.PI, 3), slip: r((slip * 180) / Math.PI, 4), wB: r(before, 5), wA: r(board.angularVelocity.y, 5),
      wc: r(wCmd, 5), wp: r(wPath, 5), tau: r(tau, 3), sat: Math.abs(want) > U_WMAX ? 1 : 0, wbA: v3(board.angularVelocity, 5),
      ...(U_SYS ? { mode: 'sys', slipB: r((slipB * 180) / Math.PI, 4) } : {}),
    };
  };
  /**
   * 3.9q phase 14 (amendment V.2b): the bank hand's row for the step just run, and its setting for the next step (the
   * face's axes from the water at the board now, the ramped target). Called after `slipHold`, on `hisway:bank<B>` only.
   */
  /**
   * 3.9q phase 18 (amendment AA): the stick's steer that asks the lean toward the face. The side is read once, on the
   * ride's first standing step (after the placement), from the board's left and the face's s at the board.
   */
  const lnSample = createWaterSample();
  const leanSides = new WeakMap<object, number>();
  const lnLeft = new Vector3();
  const leanStick = (session: RideSession, since: number, standing: boolean, deg: number): number => {
    if (!standing || !(since > 0) || !session.rider.attached) return 0;
    let side = leanSides.get(session);
    if (side === undefined) {
      const board = session.board as Any;
      const p = board.position as Vector3;
      const under = water.sampleAt(p.x, p.y, p.z, lnSample);
      const sx = under.outsideDomain ? 0 : under.slopeX, sz = under.outsideDomain ? 0 : under.slopeZ;
      const nm = Math.hypot(sx, 1, sz);
      const n = [-sx / nm, 1 / nm, -sz / nm];
      const s0 = [-n[1] * n[0], 1 - n[1] * n[1], -n[1] * n[2]];
      const left = lnLeft.set(1, 0, 0).applyQuaternion(board.orientation);
      side = left.x * s0[0] + left.y * s0[1] + left.z * s0[2] >= 0 ? 1 : -1;
      leanSides.set(session, side);
    }
    return side * (deg / 50) * Math.min(1, since / V_RAMP);
  };
  /**
   * 3.9q phase 21 (amendment AD): the side of the face for the offset aim, by leanStick's own rule (the board's left on
   * the face's s at the board), read when the aim's state is made (the ride's first standing step); the lean arms' own
   * side when the stick has read it already.
   */
  const ofLeft = new Vector3();
  const offSide = (session: RideSession): number => {
    const known = leanSides.get(session);
    if (known !== undefined) return known;
    const board = session.board as Any;
    const p = board.position as Vector3;
    const under = water.sampleAt(p.x, p.y, p.z, lnSample);
    const sx = under.outsideDomain ? 0 : under.slopeX, sz = under.outsideDomain ? 0 : under.slopeZ;
    const nm = Math.hypot(sx, 1, sz);
    const n = [-sx / nm, 1 / nm, -sz / nm];
    const s0 = [-n[1] * n[0], 1 - n[1] * n[1], -n[1] * n[2]];
    const left = ofLeft.set(1, 0, 0).applyQuaternion(board.orientation);
    return left.x * s0[0] + left.y * s0[1] + left.z * s0[2] >= 0 ? 1 : -1;
  };
  const ofFwd = new Vector3();
  const bkSample = createWaterSample();
  const bankHold = (session: RideSession, tS: number, deg: number, body?: number): Record<string, unknown> => {
    const board = session.board as Any;
    const p = board.position as Vector3;
    const under = water.sampleAt(p.x, p.y, p.z, bkSample);
    let st = bankHands.get(board);
    let n: number[], s: number[], t: number[];
    const out = under.outsideDomain ? 1 : 0;
    if (out && st) ({ n, s, t } = st);
    else {
      const sx = out ? 0 : under.slopeX, sz = out ? 0 : under.slopeZ;
      const nm = Math.hypot(sx, 1, sz);
      n = [-sx / nm, 1 / nm, -sz / nm];
      const s0 = [-n[1] * n[0], 1 - n[1] * n[1], -n[1] * n[2]];
      const sm = Math.hypot(s0[0], s0[1], s0[2]);
      s = sm > 1e-9 ? [s0[0] / sm, s0[1] / sm, s0[2] / sm] : [0, 0, 0];
      t = [n[1] * s[2] - n[2] * s[1], n[2] * s[0] - n[0] * s[2], n[0] * s[1] - n[1] * s[0]];
    }
    board.updateRotation();
    const R = board.rotation as number[];
    const bu = [R[1], R[4], R[7]], f = [R[2], R[5], R[8]], nl = [-R[0], -R[3], -R[6]];
    const dot = (a: number[], b: number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const beta = Math.atan2(dot(bu, s), dot(bu, n));
    const w = board.angularVelocity as Vector3;
    const first = st ? 0 : 1;
    if (!st) {
      st = { armed: false, tgt: beta, b0: beta, integ: 0, n, s, t, qH: 0, qHb: 0, mH: 0, sat: 0, span: 0, w0: null, wE: null, ...(body ? { body } : {}) };
      bankHands.set(board, st);
    }
    // The board's own f.I.(w_end - w_start) and -left.I.(w_end - w_start) over the step just run (w_end before the yaw
    // hand, from the substeps).
    let qAct: number | null = null, mAct: number | null = null;
    if (st.w0 && st.wE) {
      const I = board.worldInertia as number[];
      const d = [st.wE[0] - st.w0[0], st.wE[1] - st.w0[1], st.wE[2] - st.w0[2]];
      const L = [I[0] * d[0] + I[1] * d[1] + I[2] * d[2], I[3] * d[0] + I[4] * d[1] + I[5] * d[2], I[6] * d[0] + I[7] * d[1] + I[8] * d[2]];
      qAct = dot(f, L) / STEP;
      mAct = dot(nl, L) / STEP;
    }
    const row: Record<string, unknown> = {
      B: deg, first, out, tgt: r((st.tgt * 180) / Math.PI, 4), beta: r((beta * 180) / Math.PI, 4), bdot: r(w.x * t[0] + w.y * t[1] + w.z * t[2], 5), ft: r(dot(f, t), 5), lt: r(-dot(nl, t), 5),
      qHb: r(st.qHb / STEP, 3), qH: r(st.qH / STEP, 3), mH: r(st.mH / STEP, 3), sat: r(st.sat / STEP, 4), span: r(st.span / STEP, 4), integ: r(st.integ, 3),
      qAct: r(qAct, 3), mAct: r(mAct, 3), w0: st.w0 ? st.w0.map((x) => r(x, 5)) : null, wE: st.wE ? st.wE.map((x) => r(x, 5)) : null,
    };
    if (body) {
      // Z.0: the step's share through the rider and its counts.
      const sh = solveHand(board);
      Object.assign(row, {
        sig: body, pr: r((sh.pr ?? 0) / STEP, 3), pp: r((sh.pp ?? 0) / STEP, 3), pu: r((sh.pu ?? 0) / STEP, 3), nP: sh.nP ?? 0, nA: sh.nA ?? 0, nU: sh.nU ?? 0,
        eq: r((sh.eq ?? 0) / STEP, 3), em: r((sh.em ?? 0) / STEP, 3), ey: r((sh.ey ?? 0) / STEP, 3), lin: r((sh.lin ?? 0) / STEP, 3),
      });
      sh.pr = 0; sh.pp = 0; sh.pu = 0; sh.nP = 0; sh.nA = 0; sh.nU = 0; sh.eq = 0; sh.em = 0; sh.ey = 0; sh.lin = 0;
    }
    // The next step's setting.
    st.n = n; st.s = s; st.t = t;
    st.tgt = st.b0 + ((deg * Math.PI) / 180 - st.b0) * Math.min(1, (tS + STEP) / V_RAMP);
    st.armed = true;
    st.w0 = null; st.wE = null;
    return row;
  };
  /**
   * 3.9q phase 15 (amendment W): the constant push's row for the step just run, and its setting for the next step (the
   * ramp). Called after `slipHold`, on `hisway:rail<M>` and `hisway:nose<M>` only.
   */
  const bpSample = createWaterSample();
  const pushHold = (session: RideSession, tS: number, axis: 'rail' | 'nose', M: number): Record<string, unknown> => {
    const board = session.board as Any;
    const p = board.position as Vector3;
    const under = water.sampleAt(p.x, p.y, p.z, bpSample);
    const out = under.outsideDomain ? 1 : 0;
    const sx = out ? 0 : under.slopeX, sz = out ? 0 : under.slopeZ;
    const nm = Math.hypot(sx, 1, sz);
    const n = [-sx / nm, 1 / nm, -sz / nm];
    const s0 = [-n[1] * n[0], 1 - n[1] * n[1], -n[1] * n[2]];
    const sm = Math.hypot(s0[0], s0[1], s0[2]);
    const s = sm > 1e-9 ? [s0[0] / sm, s0[1] / sm, s0[2] / sm] : [0, 0, 0];
    const t = [n[1] * s[2] - n[2] * s[1], n[2] * s[0] - n[0] * s[2], n[0] * s[1] - n[1] * s[0]];
    board.updateRotation();
    const R = board.rotation as number[];
    const bu = [R[1], R[4], R[7]], f = [R[2], R[5], R[8]], nl = [-R[0], -R[3], -R[6]];
    const dot = (a: number[], b: number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const beta = Math.atan2(dot(bu, s), dot(bu, n));
    const ft = dot(f, t);
    let ps = pushHands.get(board);
    const first = ps ? 0 : 1;
    if (!ps) {
      ps = { armed: false, axis, M, sig: ft >= 0 ? 1 : -1, scale: 0, qH: 0, mH: 0, yH: 0, span: 0, w0: null, wE: null };
      pushHands.set(board, ps);
    }
    let qAct: number | null = null, mAct: number | null = null;
    if (ps.w0 && ps.wE) {
      const I = board.worldInertia as number[];
      const d = [ps.wE[0] - ps.w0[0], ps.wE[1] - ps.w0[1], ps.wE[2] - ps.w0[2]];
      const L = [I[0] * d[0] + I[1] * d[1] + I[2] * d[2], I[3] * d[0] + I[4] * d[1] + I[5] * d[2], I[6] * d[0] + I[7] * d[1] + I[8] * d[2]];
      qAct = dot(f, L) / STEP;
      mAct = dot(nl, L) / STEP;
    }
    const row: Record<string, unknown> = {
      axis, M, sig: ps.sig, flag: first && Math.abs(ft) < 0.1 ? 1 : 0, first, out, scale: r(ps.scale, 4),
      beta: r((beta * 180) / Math.PI, 4), ft: r(ft, 5), lt: r(-dot(nl, t), 5),
      qH: r(ps.qH / STEP, 3), mH: r(ps.mH / STEP, 3), yH: r(ps.yH / STEP, 3), span: r(ps.span / STEP, 4),
      qAct: r(qAct, 3), mAct: r(mAct, 3), w0: ps.w0 ? ps.w0.map((x) => r(x, 5)) : null, wE: ps.wE ? ps.wE.map((x) => r(x, 5)) : null,
    };
    ps.scale = Math.min(1, (tS + STEP) / W_RAMP);
    ps.armed = true;
    ps.w0 = null; ps.wE = null;
    return row;
  };
  /** A placed ride's read-only row after the step: the controller's reads before it, and the nose after it. */
  const placedRow = (session: RideSession): Record<string, unknown> | null => {
    const P = pstates.get(session);
    if (!P) return null;
    return {
      placed: P.placed ? 1 : 0, st: r(P.stick, 4), dir: P.dir, k: r(P.k * DEG, 3), shift: P.shift, aim: r(P.aim * DEG, 3), ffB: r(P.ff, 4), c: r(P.c, 3), fd: r(P.fd, 3), vWB: r(P.vW, 3),
      nose: r((P.dir * wrapA(headingOfBoard(session.board) - P.travel) * 180) / Math.PI, 3),
      ...(P.band !== undefined ? { arm: P.band, A: r(P.A * DEG, 3), T: r(P.T * DEG, 3), aoc: r(P.aoc, 3), tau: r(P.tau, 2), sat: P.sat, wc: r(P.wc, 4) } : {}),
    };
  };
  // 3.9q phase 8 (b), amendment P: the peel prints (`PEEL=on`; header).
  const PEEL = process.env.PEEL === 'on';
  const PEEL_BREAK = 0.3, PEEL_MAX = 400;
  const grid = solver as Any;
  const GX0 = grid.xCenters[0] as number, GX1 = grid.xCenters[grid.nx - 1] as number, GZ0 = grid.zEdges[0] as number, GZ1 = grid.zEdges[grid.nz] as number;
  const inside = (x: number, z: number): boolean => x >= GX0 && x <= GX1 && z >= GZ0 && z <= GZ1;
  interface CrestPt { x: number; z: number; a: number; eta: number }
  /** The highest surface across the wave from (x, z): a seaward along -d, from lo to hi m, 0.5 m steps; null if a station is outside. */
  const crestAcross = (x: number, z: number, dx: number, dz: number, lo: number, hi: number): CrestPt | null => {
    let best: CrestPt | null = null;
    for (let a = lo; a <= hi + 1e-9; a += 0.5) {
      const cx = x - a * dx, cz = z - a * dz;
      if (!inside(cx, cz)) return null;
      const e = etaAt(cx, cz);
      if (!best || e > best.eta) best = { x: cx, z: cz, a, eta: e };
    }
    return best;
  };
  /** The face's height at a crest point: the crest less the lowest surface within 25 m in front (shoreward, 1 m steps). */
  const faceAt = (c: CrestPt, dx: number, dz: number): number => {
    let m = Number.POSITIVE_INFINITY;
    for (let a = 1; a <= 25; a += 1) {
      const x = c.x + a * dx, z = c.z + a * dz;
      if (!inside(x, z)) break;
      m = Math.min(m, etaAt(x, z));
    }
    return Number.isFinite(m) ? c.eta - m : 0;
  };
  /** The strongest breaking within 3 m across of a crest point, in water deeper than 0.5 m. */
  const breakNear = (c: CrestPt, dx: number, dz: number): number => {
    let m = 0;
    for (let a = -3; a <= 3 + 1e-9; a += 0.5) {
      const x = c.x - a * dx, z = c.z - a * dz;
      if (!inside(x, z)) continue;
      const i = solver.cellIndex(x, z);
      if (solver.restLevel - solver.bed[i] > 0.5 && solver.h[i] > 0.05) m = Math.max(m, sim.breaking.strength[i]);
    }
    return m;
  };
  /** One metre along the crest (side sigma along t = (dz, -dx)), the crest re-found within 4 m across; null at the edge. */
  const crestStep = (c: CrestPt, dx: number, dz: number, sigma: number): CrestPt | null => crestAcross(c.x + sigma * dz, c.z - sigma * dx, dx, dz, -4, 4);
  /** The rider's walk: the first breaking station, the first station under half the face H0, and where it stopped. */
  const walkSide = (c0: CrestPt, dx: number, dz: number, sigma: number, H0: number): { brk: number | null; bs: number | null; bx: number | null; end: number | null; edge: number | null } => {
    let c: CrestPt | null = c0;
    let brk: number | null = null, bs: number | null = null, bx: number | null = null, end: number | null = null, edge: number | null = null;
    for (let s = 0; s <= PEEL_MAX; s += 1) {
      if (s > 0) {
        c = crestStep(c as CrestPt, dx, dz, sigma);
        if (!c) { edge = s; break; }
      }
      const cc = c as CrestPt;
      if (brk === null) { const b = breakNear(cc, dx, dz); if (b >= PEEL_BREAK) { brk = s; bs = b; bx = cc.x * dz - cc.z * dx; } }
      if (end === null && s > 0 && faceAt(cc, dx, dz) < 0.5 * H0) end = s;
      if (brk !== null && end !== null) break;
    }
    return { brk, bs: r(bs, 3), bx: r(bx, 3), end, edge };
  };
  const peelLast = new WeakMap<object, { t: number; p: number | null; m: number | null }>();
  /** The `pl` row (every 15 steps from the stand). */
  const peelRow = (session: RideSession, frame: WaveFrame, t: number): Record<string, unknown> => {
    const board = session.board;
    const p = board.position;
    const dx = frame.directionX, dz = frame.directionZ;
    const c0 = crestAcross(p.x, p.z, dx, dz, -5, 40);
    if (!c0) return { ok: 0 };
    const H0 = faceAt(c0, dx, dz);
    const plus = walkSide(c0, dx, dz, 1, H0), minus = walkSide(c0, dx, dz, -1, H0);
    const last = peelLast.get(session);
    const rate = (now: number | null, before: number | null | undefined, sigma: number) => (last && now !== null && before !== null && before !== undefined ? r((sigma * (now - before)) / (t - last.t), 3) : null);
    const row = {
      ok: 1, a0: c0.a, H0: r(H0, 3), side: Math.sign(board.velocity.x * dz - board.velocity.z * dx) || 1, al: r(p.x * dz - p.z * dx, 3),
      p: [plus.brk, plus.bs, plus.end, plus.edge, plus.bx], m: [minus.brk, minus.bs, minus.end, minus.edge, minus.bx],
      prP: rate(plus.bx, last?.p, 1), prM: rate(minus.bx, last?.m, -1),
    };
    peelLast.set(session, { t, p: plus.bx, m: minus.bx });
    return row;
  };
  /** The once-per-wave front (`pf`, every 0.5 s from the wave's first stand, 8 s). */
  interface Front { next: number; until: number; ref?: CrestPt }
  const fronts = new WeakMap<object, Front>();
  const frontRow = (trial: { riders: { standAt?: number; session: RideSession; v: Variant }[]; index: number }, t: number): void => {
    let first: { standAt?: number; session: RideSession; v: Variant } | undefined;
    for (const rider of trial.riders) if (rider.standAt !== undefined && (!first || rider.standAt < (first.standAt as number))) first = rider;
    if (!first) return;
    let F = fronts.get(trial);
    if (!F) { F = { next: first.standAt as number, until: (first.standAt as number) + 8 + 1e-6 }; fronts.set(trial, F); }
    if (t < F.next - 1e-6 || t > F.until) return;
    F.next += 0.5;
    const dx = Math.sin(direction), dz = Math.cos(direction);
    const at = F.ref ?? first.session.board.position;
    const c0 = F.ref ? crestAcross(at.x, at.z, dx, dz, -10, 10) : crestAcross(at.x, at.z, dx, dz, -5, 40);
    const out: Record<string, unknown> = { kind: 'pf', wave: trial.index, tW: r(t - (first.standAt as number), 3) };
    if (!c0) { for (const v of new Set(trial.riders.map((x) => x.v))) emitTo(v, { ...out, ok: 0 }); return; }
    F.ref = c0;
    const segs: (number | null)[][] = [];
    const Hs: (number | null)[][] = [];
    const edges: number[] = [];
    for (const sigma of [-1, 1]) {
      let c: CrestPt | null = c0;
      let open: number | null = null, peak = 0;
      let s = 0;
      for (; s <= PEEL_MAX; s += 1) {
        if (s > 0) { c = crestStep(c as CrestPt, dx, dz, sigma); if (!c) break; }
        const cc = c as CrestPt;
        if (s % 10 === 0 && (sigma > 0 || s > 0)) Hs.push([sigma * s, r(faceAt(cc, dx, dz), 3)]);
        const b = breakNear(cc, dx, dz);
        if (b >= PEEL_BREAK) { if (open === null) { open = s; peak = 0; } peak = Math.max(peak, b); }
        else if (open !== null) { segs.push([sigma * open, sigma * (s - 1), r(peak, 3)]); open = null; }
      }
      if (open !== null) segs.push([sigma * open, sigma * (s - 1), r(peak, 3)]);
      edges.push(sigma * s);
    }
    Hs.sort((a, b) => (a[0] as number) - (b[0] as number));
    for (const v of new Set(trial.riders.map((x) => x.v))) emitTo(v, { ...out, ok: 1, x: r(c0.x, 3), z: r(c0.z, 3), al: r(c0.x * dz - c0.z * dx, 3), eta: r(c0.eta, 3), edges, segs, Hs });
  };
  // 3.9q 1c: the body tap (read only; `BODY=on`, S-line rides only).
  const BODY = process.env.BODY === 'on';
  const BODY_SCRIPT = 'hisway:sline';
  const glb = BODY ? readFileSync('public/assets/surfers/surfer1.glb') : undefined;
  const glbBytes = glb ? glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength) : undefined;
  interface BodyTap { motion: RiderMotion; state: RiderVisualState; rig: BodyRig; snapshot: Float64Array; pose: Float64Array; file?: string; point: Vector3 }
  const bodies = new WeakMap<object, BodyTap>();
  const bodyOf = (session: RideSession): BodyTap => {
    let tap = bodies.get(session);
    if (!tap) {
      tap = { motion: new RiderMotion(), state: createRiderVisualState(), rig: bodyRig(glbBytes as ArrayBuffer), snapshot: new Float64Array(RIDER_SNAPSHOT.length), pose: new Float64Array(8), point: new Vector3() };
      bodies.set(session, tap);
    }
    return tap;
  };
  /** One frame of the page's drawing (`PhysicalMode` 2745-2763), then, standing, the row. */
  const bodyStep = (rider: { script: Script; session: RideSession; v: { name: string }; standAt?: number }, t: number, wave: number, paddling: boolean): void => {
    const { session } = rider;
    const tap = bodyOf(session);
    const board = session.board;
    const rd = session.rider as Any;
    const { state, snapshot, pose } = tap;
    writeRiderSnapshot(session, session.rider.attached && session.rider.popUpCue, snapshot, tap.point);
    board.position.toArray(pose, 0);
    board.orientation.toArray(pose, 3);
    pose[7] = 1;
    readRiderSnapshot(snapshot, pose, state);
    state.separation = session.separation;
    const stance = session.rider.stance;
    state.stance = stance;
    // `?flows=three` (his address): the rig's lead reads the plan's look (`status.ride.look`, `flowLook` while attached).
    const flows = rd.flows ? true : false;
    state.look = flows ? (session.rider.attached ? rd.flowLook : 0) : 0;
    state.steer = flows ? state.look : rd.steer;
    tap.motion.update(state, t);
    state.stroking = paddling && state.phase === 'prone' ? 1 : 0;
    state.clock = t;
    const standing = rider.standAt !== undefined && session.rider.attached && session.phase === 'standing';
    // The physics' own body, read from the seven points before the drawing blends them in place.
    let phys: Record<string, unknown> | undefined;
    if (standing) {
      const pts = measurePoints(state, stance);
      const pelvis = state.points[POINT.pelvis];
      phys = {
        pTF: r(pts.trunkFlexion, 3), pTP: r(pts.trunkPitch, 3), pLegL: r(pelvis.distanceTo(state.points[POINT.leftFoot]), 4), pLegR: r(pelvis.distanceTo(state.points[POINT.rightFoot]), 4),
        legLen: r(rd.legLength, 4), legExt: r(rd.leg.extension, 4), legH: r(rd.leg.height, 4), dep: r(rd.heldDepth, 4),
        // 3.9q amendment 2 (2.2): the physics' line, its feet's midpoint to the torso point, in the plane behind the board.
        pL: r(behindLean(state.points[POINT.torso].clone().sub(state.points[POINT.leftFoot].clone().add(state.points[POINT.rightFoot]).multiplyScalar(0.5)), behindFrame(state.boardQuaternion, stance)), 3),
      };
    }
    tap.rig.body.update(state);
    if (!standing || !phys) return;
    const drawn = bodyMeasures(tap.rig, state, stance);
    const side = new Vector3(1, 0, 0).applyQuaternion(rd.heading);
    const up = new Vector3(0, 1, 0).applyQuaternion(board.orientation);
    const roll = Math.atan2(up.dot(side), up.y);
    const S = sstates.get(session);
    if (!tap.file) {
      tap.file = `${OUT_DIR_BODY}/${rider.v.name}/${GROUP_BODY}_s${SEED_BODY}_w${wave}.jsonl`;
      mkdirSync(dirname(tap.file), { recursive: true });
      writeFileSync(tap.file, `${JSON.stringify({ kind: 'bodyMeta', variant: rider.v.name, seed: SEED_BODY, wave, script: rider.script.name, skeleton: 'surfer1.glb (readGlbSkeleton)', stance, headLength: r(tap.rig.headLength, 4), height: SURFER1_HEIGHT, dir: S?.dir ?? null })}\n`);
    }
    const w = board.angularVelocity;
    appendFileSync(tap.file, `${JSON.stringify({
      kind: 'k', tS: r(t - (rider.standAt as number), 4), ph: S?.phase ?? null, turn: S?.turn ?? 0, tTurn: S && (S.phase === 1 || S.phase === 2) ? r(t - (rider.standAt as number) - S.since, 4) : null, dir: S?.dir ?? null,
      ...drawn,
      roll: r(roll * DEG, 3), yr: r(w.y * DEG, 3), yrB: r(w.dot(up) * DEG, 3), yrM: r(state.yawRate * DEG, 3), vG: r(Math.hypot(board.velocity.x, board.velocity.z), 3), vW: r(vThrough(board, water).vW, 3),
      st: r(state.steer, 4), steer: r(rd.steer, 4),
      ...phys,
    })}\n`);
  };
  for (const v of variants) {
    emitTo(v, { kind: 'control', mode: 'organic', knobs: KNOBS, paceK: v.paceK, dip: DIP, dipBack: DIP_BACK, bare: BARE, swell: SWELL, hs: config.significantHeight, tp: config.peakPeriod, seed: SEED, periods: PERIODS, scripts: SCRIPTS.map((s) => s.name), search: v.search, riderOptions: v.opts, cAt: C_AT, turnAt: TURN_AT, turnFor: v.turnFor, hold: v.hold, trimSpeed: TRIM_SPEED, spinUp: (Date.now() - wall) / 1000, variant: v.name, variants: variants.map((x) => x.name), seaSearch: search, kneeK: v.kneeK ?? null, kneeY: v.kneeY ?? null, kneeYSpeed: KNEE_Y_SPEED, only: v.only ?? null });
    emitTo(v, { kind: 'built', switches: printedSwitches(v.search, v.config) });
  }
  interface Rider {
    v: Variant; script: Script; session: RideSession; gauge: WaveFrameGauge; sprinting: boolean; seenBehind: boolean;
    cueAt?: number; todayAt?: number; popAt?: number; standAt?: number; fellAt?: number; cause?: string; passedAt?: number; arrival?: number; done: boolean;
    prBuf?: Record<string, unknown>[]; vHist?: number[];
    /** A copy made at the order to turn back, and its press (header, 24). */
    press?: PressRide;
  }
  interface Trial { placed: number; riders: Rider[]; index: number }
  const trials: Trial[] = [];
  const active: Trial[] = [];
  const direction = (config.directionDegrees * Math.PI) / 180;
  const place = (index: number): Trial => {
    const trial: Trial = { placed: sim.solver.time, index, riders: [] };
    for (const v of variants) for (const script of SCRIPTS) {
      // 3.9v: a variant with `&only=LR` rides those drives only.
      if (v.only && !v.only.includes(script.name)) continue;
      const session = new RideSession(v.opts as ConstructorParameters<typeof RideSession>[0]);
      // 3.9v: the knees' arm on this rider alone (`kneeArms`; the `project` wrapper reads it).
      if (v.kneeK !== undefined || v.kneeY !== undefined) kneeArms.set(session.rider, { k: v.kneeK ?? 1, y: v.kneeY ?? 0 });
      if (v.pol) attachPolicy(session.rider, v.pol);
      // 3.9q phase 3: `balance.railCap`, as the constructor sets it.
      if (v.railCap !== undefined) (session.rider as Any).railCap = (v.railCap * Math.PI) / 180;
      // 3.9q phase 13 (U.6): on this board alone, each side fin's spec is replaced by a copy with the variant's toe (the
      // spec objects are shared module constants, so they are copied, never written); `finForce` and the fins' tap read it.
      if (v.finToe !== undefined) {
        const foils = (session.board as Any).foils as Any[];
        let swapped = 0;
        for (const foil of foils) if (foil.kind === 'fin' && foil.fin && foil.fin.side !== 0) { foil.fin = { ...foil.fin, toe: (v.finToe * Math.PI) / 180 }; swapped++; }
        if (swapped !== 2) throw new Error(`finToe: expected 2 side fins, swapped ${swapped}`);
      }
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
  /** `SLIM=on`: one standing step of a ride, the angles as the `o` row's, deg; the speed as the `f` row's, m/s. */
  const slims = new Map<Rider, Slim>();
  interface Slim { st: (number | null)[]; h: (number | null)[]; r: (number | null)[]; b: (number | null)[]; v: (number | null)[]; q: (number | null)[]; cm?: number[]; ch?: number[]; se?: (number | null)[][]; ah?: (number | null)[]; sl?: (number | null)[]; px?: (number | null)[]; pz?: (number | null)[]; ld?: (number | null)[]; an?: (number | null)[]; tw?: (number | null)[]; as?: (number | null)[]; cp?: (number | null)[][]; aim?: (number | null)[][]; phys?: number[][]; bk?: number[][]; lf?: (number | null)[]; fo?: (number | null)[]; rk?: (number | null)[]; kn?: (number | null)[]; cu?: number[]; foot?: (number | null)[][]; kk?: (number | null)[][] }
  const placeSample = createWaterSample();
  // The foam-steps round: the layer under the board each step (`LENSROW=on`), and at a jump both steps' lenses in the two columns beside it.
  const LENSROW = process.env.LENSROW === 'on';
  const lensPoint: Any = { thickness: 0, rise: 0, g: 0, flowX: 0, flowZ: 0, xi: 0 };
  const lensBefore = new WeakMap<object, Any>();
  const R4 = (v: number) => (v === v ? Math.round(v * 1e4) / 1e4 : null);
  const lensRow = (rider: Rider, x: Any, v: number): void => {
    const ro = (sim as Any).roller, b = rider.session.board, nx = sim.solver.nx, p = b.position;
    const has = ro.lensAt(p.x, p.z, lensPoint);
    const t = has ? lensPoint.thickness : 0;
    const gx = (p.x - sim.solver.xCenters[0]) / sim.solver.dx, i0 = Math.min(nx - 2, Math.max(0, Math.floor(gx)));
    const lenses: Any[] = [], table: Any[] = [];
    for (let c = i0; c < i0 + 2; c += 1) for (let sl = 0; sl < 4; sl += 1) {
      const l = sl * nx + c, o = l * 8;
      if (ro.state[l] !== 0) lenses.push({ c: c - i0, sl, id: ro.wave[l], st: ro.state[l], g: R4(ro.scale[l]), dg: R4(ro.drawnScale[l]), L: R4(ro.length[l]), dL: R4(ro.drawnLength[l]), z: R4(ro.crest[l]), H: R4(ro.height[l]), f: ro.found[l], F2: R4(ro.froude2[l]), B: R4(ro.strength[l]), nz: R4(ro.normalZ[l]), toe: R4(ro.toe[l]), b: R4(ro.birth[l]), tr: R4(ro.travel[l]), h1: R4(ro.troughDepth[l]), c_: R4(ro.speed[l]), seat: ro.drawnScale[l] >= 0 ? ro.runSlot[ro.lensRun[l]] : null });
      if (ro.table[o + 2] > 0) table.push({ c: c - i0, s: sl, id: ro.tableWaves[l], z: R4(ro.table[o]), L: R4(ro.table[o + 1]), g: R4(ro.table[o + 2]), tc: R4(ro.table[o + 3]), vz: R4(ro.table[o + 5]), vx: R4(ro.table[o + 4]) });
    }
    const depth = ro.depthAt(p.x, p.z);
    const now = { sea: R4(sim.solver.time), x: R4(p.x), z: R4(p.z), y: R4(p.y), su: R4(water.surfaceAt(p.x, p.z)), tx: R4(gx - i0), i0, t: R4(t), g: has ? R4(lensPoint.g) : 0, xi: has ? R4(lensPoint.xi) : null, d: R4(depth), v: R4(v), lenses, table };
    (x.lt ??= []).push(R4(t)); (x.lg ??= []).push(has ? R4(lensPoint.g) : 0); (x.lx ??= []).push(has ? R4(lensPoint.xi) : null); (x.im ??= []).push(R4((now.su as number) - p.y));
    const was = lensBefore.get(rider);
    if (was && (Math.abs(t - (was.t ?? 0)) >= 0.02 || Math.abs(v - was.v) >= 0.4)) (x.jump ??= []).push({ k: x.v.length - 1, was, now });
    lensBefore.set(rider, now);
  };
  const slimStep = (rider: Rider, steer: number, frame: WaveFrame): void => {
    const rd = rider.session.rider as Any, board = rider.session.board;
    let x = slims.get(rider);
    if (!x) { x = { st: [], h: [], r: [], b: [], v: [], q: [], ...(rider.script.climb || rider.script.surf || rider.script.line ? { cm: [], ch: [] } : {}), ...(PLACEROW ? { ah: [], sl: [], px: [], pz: [] } : {}), ...(process.env.LOADROW === 'on' ? { ld: [], an: [], tw: [], as: [], cp: [], aim: [] } : {}), ...(process.env.PHYSROW === 'on' ? { phys: [] } : {}), ...(process.env.BACKROW === 'on' ? { bk: [] } : {}), ...(LEANROW ? { lg: [] } : {}), ...(LEGROW ? { lf: [], fo: [], rk: [], kn: [], cu: [] } : {}), ...(process.env.KNOCKROW === 'on' ? { kk: [] } : {}), ...(process.env.SEEROW === 'on' ? { se: [] } : {}) }; slims.set(rider, x); }
    const side = qa.set(1, 0, 0).applyQuaternion(rd.heading);
    const up = qb.set(0, 1, 0).applyQuaternion(board.orientation);
    x.r.push(r(Math.atan2(up.dot(side), up.y) * DEG, 2));
    const fwd = qa.set(0, 0, 1).applyQuaternion(board.orientation);
    x.h.push(r(Math.atan2(fwd.x, fwd.z) * DEG, 2));
    x.b.push(r(rd.bank.angle * DEG, 2));
    x.v.push(r(vThrough(board, water).vW, 3));
    x.q.push(r(rd.balanceReserve, 3));
    x.st.push(r(steer, 3));
    if (LENSROW) lensRow(rider, x as Any, x.v[x.v.length - 1] as number);
    if (LEANROW) (x as Any).lg.push(leanRow());
    if (x.se) {
      // `SEEROW=on`: the look ahead of `plan.feet.see`: the pace it took (-1 none), the place, m, and the push now, the ankles' moment by the spring now, then the places it foresaw 3, 6 and 9 ticks on and at the end, at full pace and at the pace it took.
      const s = (rd.learner as Any)?.seen as { now: number[]; full: number[]; kept: number[]; go: number } | undefined, at = (p: number[]): number[] => [2, 5, 8, p.length - 1].map((i) => p[i] ?? 0);
      x.se.push(s ? [s.go, ...s.now, ...at(s.full), ...at(s.kept)].map((z) => r(z, 4)) : []);
      if (rd.learner) (rd.learner as Any).seen = undefined;
    }
    if (x.lf && x.fo && x.rk && x.kn) { x.lf.push(r(rd.leg.force / (rd.mass * G), 2)); x.fo.push(r(-rd.leg.rest, 4)); x.rk.push(r(rd.rdClock, 3)); x.kn.push(r(rd.human.knees, 3)); x.cu?.push(rd.comingUp ? 1 : 0); if (rd.press) (x.foot ??= []).push([rd.press.on ? 1 : 0, r(rd.press.place * 100, 1), ...(rd.press.on ? [r(rd.press.nose, 1), r(rd.press.lets, 2)] : [])]); }
    // `KNOCKROW=on`: what the foam did in the step before to the roll's and the lean's rates, deg/s, and what of both the senses do not say yet.
    if (x.kk) { const l = rd.learner as Any, k = l?.knock as number[] | undefined, q = l?.hidden as number[] | undefined; x.kk.push([k ? r((k[1] ?? 0) * DEG, 1) : null, k ? r((k[3] ?? 0) * DEG, 1) : null, q ? r(q[1] * DEG, 1) : null, q ? r(q[3] * DEG, 1) : null, ...(l?.missed ? [1, 3, 4, 6].map((i) => r((l.missed as number[])[i] * DEG, 1)) : [])]); }
    if (x.ah && x.sl && x.px && x.pz) {
      const p = board.centerOfMass;
      const s = water.sampleAt(p.x, p.y, p.z, placeSample);
      x.ah.push(frame.valid ? r(frame.aheadOfCrest, 2) : null);
      x.sl.push(r(Math.atan(Math.hypot(s.slopeX, s.slopeZ)) * DEG, 1));
      x.px.push(r(p.x, 2));
      x.pz.push(r(p.z, 2));
    }
    if (x.ld && x.an && x.tw && x.as) {
      // `LOADROW=on`: the load through the feet over the step, in body weights along the body's up; the ankle's and the trunk's command as sent; the lean asked by the stick, deg.
      const f = rd.contact.force, w = (rd.mass as number) * 9.81, sent = rd.predictor?.sent as number[] | undefined;
      x.ld.push(r(Math.hypot(f.x, f.y, f.z) / w, 2));
      x.an.push(sent ? r(-sent[0] * DEG, 1) : null);
      x.tw.push(sent ? r(-sent[1], 0) : null);
      x.as.push(r((rd.leanAsked as number) * DEG, 1));
      // `cp`: where the weight presses on the deck, m off the board's middle line toward the side he leans to, and how near the feet are to their edge, their grip or a lift (1 none, 0 there).
      x.cp?.push([r(rd.contact.centreOfPressure.x * (rd.bank.angle >= 0 ? 1 : -1), 3), r(rd.rawMargin, 2)]);
      // `aim`: the lean the bench's balance aims at, the one its plan is at, and the face's tilt across the board, deg, in the sign of `b` (empty while today's balance rides).
      // With the game's own planned balance (`?waterPicture=plan|face`) the same three are read off it, while a lean is asked or a plan runs.
      const game = rd.waterBalance?.water as Any, asks = game?.held && (game.at || Math.abs(rd.leanAsked) > 1e-6);
      const shown = asks ? [game.aim.x[2], game.held.x[2], game.tilt ?? 0] : ((rd.learner as Any)?.shown as number[] | undefined);
      x.aim?.push(shown ? shown.map((z) => r(-z * DEG, 1)) : []);
      if (shown && !asks) (rd.learner as Any).shown = undefined;
    }
    if (x.bk) {
      // `BACKROW=on`: how much of the weight is on the back foot (0 the front foot, 1 the back), the centre fin's angle to the water past it, the nose against the board's way through the water, that way itself on `h`'s scale, the yaw rate, deg/s, and the nose's height, deg.
      const d = board.orientation, w = board.angularVelocity, feet = rd.feet as { front: number; rear: number }, z = rd.contact.centreOfPressure.z as number;
      const at = board.centerOfMass, sm = water.sampleAt(at.x, at.y, at.z, placeSample), vt = vThrough(board, water);
      const c = board.shape.centerOfMass, arm = qa.set(-c.x, -c.y, -board.shape.length / 2 + 0.09 - c.z).applyQuaternion(d).clone();
      const vf = qa.set(board.velocity.x + w.y * arm.z - w.z * arm.y - sm.flowX, board.velocity.y + w.z * arm.x - w.x * arm.z, board.velocity.z + w.x * arm.y - w.y * arm.x - sm.flowZ).applyQuaternion(d.clone().invert()).clone();
      const nose = qa.set(0, 0, 1).applyQuaternion(d).clone(), rt = qa.set(1, 0, 0).applyQuaternion(rd.heading).clone(), fw = qa.set(0, 0, 1).applyQuaternion(rd.heading).clone();
      x.bk.push([(feet.front - z) / (feet.front - feet.rear), Math.atan2(vf.x, Math.max(1e-6, vf.z)) * DEG, Math.atan2(vt.ux * rt.x + vt.uz * rt.z, Math.max(0.2, vt.ux * fw.x + vt.uz * fw.z)) * DEG, Math.atan2(vt.ux, vt.uz) * DEG, w.y * DEG, Math.asin(Math.max(-1, Math.min(1, nose.y))) * DEG].map((q) => r(q, 2) as number));
    }
    if (x.phys) {
      // `PHYSROW=on`: the water's roll moment on the board by source (N·m, the roll ledger's), beside what it should go with: the roll, its rate, the yaw rate, the slide, the water's slope across and along the board.
      const q = board.roll as Any, w = board.angularVelocity, d = board.orientation;
      const ax = qa.set(0, 0, 1).applyQuaternion(d).clone(), rt = qa.set(1, 0, 0).applyQuaternion(rd.heading).clone(), fw = qa.set(0, 0, 1).applyQuaternion(rd.heading).clone();
      const at = board.centerOfMass, sm = water.sampleAt(at.x, at.y, at.z, placeSample), vt = vThrough(board, water);
      const along = vt.ux * fw.x + vt.uz * fw.z, across = vt.ux * rt.x + vt.uz * rt.z;
      x.phys.push([q.buoyancy + q.pressure, q.addedMass, q.radiation, q.friction + q.fins + q.rails + q.froth + q.suction, q.rider, q.total,
        (w.x * ax.x + w.y * ax.y + w.z * ax.z) * DEG, w.y * DEG, Math.atan2(across, Math.max(0.5, along)) * DEG,
        Math.atan(sm.slopeX * rt.x + sm.slopeZ * rt.z) * DEG, Math.atan(sm.slopeX * fw.x + sm.slopeZ * fw.z) * DEG, Math.asin(Math.max(-1, Math.min(1, ax.y))) * DEG, board.wettedArea].map((z) => r(z, 2) as number));
    }
    if (x.cm && x.ch) {
      const U = rider.script.surf ? ustates.get(rider.session) : undefined;
      const L = rider.script.line ? lstates.get(rider.session) : undefined;
      const c = L ? { m: Math.round(L.aim * DEG), n: 0, th: r(L.h * DEG, 2) } : U ? { m: U.mode, n: U.n, th: r(U.h * DEG, 2) } : cstates.get(rider.session)?.row;
      x.cm.push(c ? (c.m as number) + 10 * (c.n as number) : -1);
      x.ch.push(c ? (c.th as number) : 0);
    }
  };
  // The test pushes (`pulse.ts`, `PULSE=<json>`), only on a recorded sea.
  const seen = process.env.PRESS_SEEN && RIDE_SEA ? new Seen(process.env.PRESS_SEEN.split(',').map(Number), [water, sim, sim.solver, config]) : undefined;
  const linears = process.env.LINEAR && RIDE_SEA ? new Linear(Number(process.env.LINEAR), STEP, [water, sim, sim.solver, config]) : undefined;
  // What the whitewater does to a rider each tick (`curved.knocks`), from the same water without its foam.
  const clearWater = variants.some((v) => typeof v.pol?.curved?.knocks === 'string') ? new PhysicalSurfWater(sim.solver, { ...(physical as Any).options, roller: undefined, aeration: undefined, feltFoam: false }) : undefined;
  const knocks = clearWater ? new Knocks(clearWater, [water, physical, clearWater, sim, sim.solver, config]) : undefined;
  const knocked = new Map<Rider, number[] | undefined>();
  const explores = process.env.EXPLORE && RIDE_SEA ? new Explore(Number(process.env.EXPLORE.split(',')[0]), Number(process.env.EXPLORE.split(',')[1] ?? 5), STEP, [water, sim, sim.solver, config]) : undefined;
  const captives = process.env.CAPTIVE && RIDE_SEA ? new Captive(Number(process.env.CAPTIVE), STEP, [water, sim, sim.solver, config]) : undefined;
  const pulses = PULSE && RIDE_SEA ? new Pulses(PULSE, STEP, [water, sim, sim.solver, config]) : undefined;
  // 3.8o amendment A1: each rider's own lean pace, read once before the knob first writes it.
  const basePace = new WeakMap<object, number>();
  const samplePress = (press: PressRide, session: RideSession, since: number, frame: WaveFrame): void => {
    // Read diagnostics independently of the replay boundary counter used to stop a ride.
    const p = session.board.centerOfMass, w = physical.sampleAt(p.x, p.y, p.z, placeSample);
    const fins = finRow(session, physical)!.f as number[][];
    pressRow(press, session, since, { x: w.flowX, y: w.flowY, z: w.flowZ }, Math.atan2(frame.directionX, frame.directionZ),
      (session.rider as Any).balanceReserve, frame.valid ? frame.aheadOfCrest : Number.NaN, fins);
  };
  const stepRider = (rider: Rider, t: number, trial: Trial): void => {
    const { session } = rider;
    const board = session.board;
    if (LENSROW) {
      // The first step with a lens within 3 m of the board (its hull, its rider, the surface's four-node stencil), and on the wave gauge's line: -1 before the stand.
      const ro = (sim as Any).roller, q = rider as Any, c = board.centerOfMass, n = slims.get(rider)?.v.length ?? 0;
      if (q.nearK === undefined) for (let i = -3; i <= 3 && q.nearK === undefined; i += 0.5) for (let j = -3; j <= 3; j += 0.5) if (ro.riseAt(c.x + i, c.z + j) > 0) { q.nearK = rider.standAt === undefined ? -1 : n; break; }
      if (q.lineK === undefined) for (let j = -56; j <= 56 && q.lineK === undefined; j += 0.5) for (let i = -20; i <= 20; i += 2) if (ro.riseAt(c.x + i, c.z + j) > 0) { q.lineK = rider.standAt === undefined ? -1 : n; break; }
    }
    const frame: WaveFrame = rider.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
    if (frame.valid && frame.aheadOfCrest > 3 && frame.crestSpeed > 2) rider.seenBehind = true;
    const closing = frame.crestSpeed - frame.speedShoreward;
    const toCrest = rider.seenBehind && frame.valid && frame.aheadOfCrest > 0 && closing > 0.5 ? frame.aheadOfCrest / closing : Number.POSITIVE_INFINITY;
    const prone = session.phase === 'prone';
    if (rider.arrival === undefined && rider.seenBehind && frame.valid && frame.aheadOfCrest <= 0.5 && frame.crestSpeed > 2) rider.arrival = t;
    const today = prone && (session.rider.popUpCue || inTakeOffWindow(frame));
    const cue = prone && playerCue(today, today && CUE_LATER ? speedThroughWater(board, water, cueSample) : 0, CUE_LATER);
    if (cue && rider.cueAt === undefined) rider.cueAt = t;
    if (today && rider.todayAt === undefined) rider.todayAt = t;
    // 3.9y (later-cue/REGISTRATION.md): the values the gates and the `pr` row read, before the step (`CUEGATE=on` only).
    const prWanted = CUEGATE && (rider.script.twin || rider.popAt === undefined);
    let vNow = Number.NaN, pitNow = Number.NaN;
    if (prWanted) {
      vNow = speedThroughWater(board, water, prSample);
      prFwd.set(0, 0, 1).applyQuaternion(board.orientation);
      pitNow = Math.asin(Math.max(-1, Math.min(1, prFwd.y))) * DEG;
    }
    if (process.env.PRONEROW && (prone || rider.popAt !== undefined) && t < Number(process.env.PRONEROW)) {
      const ro = (sim as Any).roller; const has = ro.lensAt(board.position.x, board.position.z, lensPoint);
      console.log('PRONE ' + JSON.stringify([rider.script.name, trial.index, r(t), session.phase, frame.valid ? r(frame.aheadOfCrest, 2) : null, r(frame.faceFraction, 2), r(board.velocity.z, 2), r(vThrough(board, water).vW, 2), has ? r(lensPoint.thickness, 3) : 0, has ? r(lensPoint.xi, 2) : null, has ? r(lensPoint.g, 2) : 0, cue ? 1 : 0, today ? 1 : 0, session.rider.attached ? 1 : 0, r(board.position.x, 2), r(board.position.z, 2), r(water.surfaceAt(board.position.x, board.position.z) - board.position.y, 3)]));
    }
    const gate = rider.script.gate;
    const gateOpen = gate === undefined ? cue : gate.speed !== undefined ? today && vNow >= gate.speed : cue && pitNow <= -(gate.drop as number);
    let pop = false;
    if (prone && rider.popAt === undefined && rider.seenBehind) {
      if (!rider.sprinting && toCrest <= SPRINT) rider.sprinting = true;
      // `POP_AT=<wave>:<s>,…`: the stand-up pressed at this time whatever the cue says.
      const asked = process.env.POP_AT?.split(',').map((e) => e.split(':').map(Number)).find((e) => e[0] === trial.index)?.[1];
      if (asked !== undefined) { if (t >= asked - 1e-3) pop = true; }
      else if (gateOpen && !rider.script.twin) pop = true;
    }
    if (pop) rider.popAt = t;
    if (prWanted) {
      const hist = rider.vHist ?? (rider.vHist = []);
      hist.push(vNow);
      if (hist.length > CUEGATE_ACC_STEPS + 1) hist.shift();
      const un = water.sampleAt(board.position.x, board.position.y, board.position.z, prSlope);
      const row = {
        kind: 'pr', script: rider.script.name, wave: trial.index, t: r(t), ph: session.phase, at: session.rider.attached ? 1 : 0, vW: r(vNow, 3), pit: r(pitNow, 3),
        sl: [r(un.slopeX, 5), r(un.slopeZ, 5)], fv: frame.valid ? 1 : 0, ff: r(frame.faceFraction, 4), aoc: r(frame.aheadOfCrest, 3), td: today ? 1 : 0, pc: cue ? 1 : 0,
        acc: hist.length > CUEGATE_ACC_STEPS ? r((vNow - hist[0]) / (CUEGATE_ACC_STEPS * STEP), 3) : null, g: pop ? 1 : 0,
      };
      if (rider.todayAt === undefined) {
        const buf = rider.prBuf ?? (rider.prBuf = []);
        buf.push(row);
        while (buf.length > 0 && (buf[0].t as number) < t - CUEGATE_BACK - STEP / 2) buf.shift();
      } else {
        if (rider.prBuf) {
          for (const b of rider.prBuf) if ((b.t as number) >= rider.todayAt - CUEGATE_BACK - STEP / 2) emitTo(rider.v, b);
          rider.prBuf = undefined;
        }
        emitTo(rider.v, row);
      }
    }
    const since = rider.standAt === undefined ? -1 : t - rider.standAt;
    const standing = session.phase === 'standing';
    const stance = stanceInput(rider.script, standing, since, standing, session, rider.v.turnFor);
    // 3.9q: the S-line's stick (only on an S-line ride; every other ride's steer is the script's).
    const sStick = slineStick(rider, since, standing, trial.index);
    // 3.9q phase 8 (b): the placed ride's stick (only on `hisway:place`).
    const pStick = sStick === undefined ? placedStick(rider, since, standing, frame) : undefined;
    // 3.9q phase 18 (amendment AA): the lean asked toward the face (only on `:lean<D>`).
    const lStick = rider.script.leanDeg !== undefined ? leanStick(session, since, standing, rider.script.leanDeg) : undefined;
    // 3.9h: the climb drive's stick (only on a climb ride, and only once the S-line's up turn has ended).
    const cStick = rider.script.climb ? climbStick(rider, since, standing, frame, sStick) : undefined;
    let uStick = rider.script.surf ? surfStick(rider, since, standing, frame) : undefined;
    // `PRESS=<file.json>` (header, 24): a copy's own stick, legs and press.
    if (rider.press && standing && session.rider.attached) {
      const U = ustates.get(session)!, legs = rider.press.press.legs;
      uStick = pressStick(rider.press, since, U.h * DEG, U.rate * DEG);
      if (legs) { delete stance.crouch; stance.compress = pressAt(legs, since - rider.press.from); if (!(stance.compress > 0)) delete stance.compress; }
      const under = session.board.centerOfMass;
      pressOn(rider.press, session, since, water.sampleAt(under.x, under.y, under.z, placeSample));
      const { crouch, snap, pump } = rider.press.press, past = since - rider.press.from;
      if (crouch) { stance.crouch = pressAt(crouch, past); if (!(stance.crouch > 0)) delete stance.crouch; }
      if (snap) { stance.snap = pressAt(snap, past); if (!(stance.snap > 0)) delete stance.snap; }
      if (pump !== undefined && past >= pump - 1e-9 && past < pump + STEP - 1e-6) (stance as Any).frontPump = true;
      if (pressButton(rider.press, since)) (stance as Any).backFoot = true;
    }
    // `s<d>` after the cutback (header, 10): Snap held too, from the order to turn back, for d s (clip 48's weight over the fins).
    if (rider.script.surf?.cut?.snap && standing) { const U = ustates.get(session); if (U && U.mode >= 4) { U.cutAt ??= since; if (since - U.cutAt < rider.script.surf.cut.snap && !(rider.script.surf.cut.down && U.mode !== 4)) stance.snap = 1; } }
    // Clip 48's other presses (header, 19).
    let clipTrim = 0;
    if (rider.script.surf?.cut && standing && since >= C_AT) {
      const U = ustates.get(session), cut = rider.script.surf.cut, near = frame.valid ? frame.aheadOfCrest : Number.NaN;
      if (CLIP.l2) stance.crouch = 1;
      if (CLIP.pump && since >= CLIP.pump && since < CLIP.pump + CLIP.gap) delete stance.compress;
      else if (CLIP.pump && CLIP.ramp && since >= CLIP.pump + CLIP.gap) stance.compress = Math.min(1, 0.4 + (0.6 * (since - CLIP.pump - CLIP.gap)) / CLIP.ramp);
      // `CLIP_LEAD=<s>`: R2 let go about that long before the stick.
      if (CLIP.lead && U?.mode === 1 && U.h + (U_LEAD + CLIP.lead) * U.rate >= rider.script.surf.th) { delete stance.compress; if (!CLIP.l2) delete stance.crouch; }
      if (CLIP.rest && U?.mode === 3 && !(near <= cut.high + CLIP.rest) && since - (U.freeAt ??= since) >= CLIP.late - 1e-9) {
        // `CLIP_REST_LEAN=<deg>`: only once the lean has come back to that or less; from then on as before.
        if (!CLIP.lean || U.stood || Math.abs((session.rider as Any).bank.angle * DEG) <= CLIP.lean) { U.stood = true; delete stance.compress; if (!CLIP.l2) delete stance.crouch; }
        // `CLIP_KEEP=fold`: until then no deeper than the legs are folded when the stick is let go.
        else if (CLIP.keep) {
          U.kept ??= -(session.rider as Any).leg.rest;
          if ((stance.compress ?? 0) > 0) stance.compress = Math.max(0, Math.min(1, U.kept / 0.3));
          else if ((stance.crouch ?? 0) > 0) stance.crouch = Math.max(0, Math.min(1, U.kept / 0.195));
        }
        if (MIND.what === 'press' && U.leftAt !== undefined && since - U.leftAt >= MIND.after - 1e-9) stance.compress = 1;
      }
      if (CLIP.up && U?.mode === 6) delete stance.compress;
      // `CLIP_TOP=<s>`: the stance stays let go that long after the order to turn back.
      if (CLIP_TOP > 0 && U && U.mode >= 4) { U.topAt ??= since; if (since - U.topAt < CLIP_TOP) { delete stance.compress; if (!CLIP.l2) delete stance.crouch; } }
      if (CLIP.back && U?.mode === 4 && U.h > 0) clipTrim = -CLIP.back;
    }
    const wStick = rider.script.line ? lineStick(rider, since, standing, frame) : undefined;
    const steerOwn = wStick !== undefined ? wStick : uStick !== undefined ? uStick : lStick !== undefined ? lStick : cStick !== undefined ? cStick : sStick !== undefined ? sStick : pStick !== undefined ? pStick : stance.steer ?? 0;
    // Round B, amendment A4: the `:lg` drive's stick (the plain drive's own, or none while the rule holds it off).
    let steer = rider.script.lg ? letGoStick(session, water, steerOwn, standing, since) : steerOwn;
    // What the player does after the let-go (header, 25).
    if (THEN.length > 0 && rider.script.surf && standing) {
      const U = ustates.get(session), past = U?.leftAt === undefined ? -1 : since - U.leftAt;
      if (U && past >= 0) for (const e of THEN) {
        if (past < e.from - 1e-9 || past >= e.from + e.span - 1e-9) continue;
        if (e.what === 'free') { steer = 0; delete stance.compress; delete stance.crouch; }
        else if (e.what === 'stick') steer = e.x * U.dir;
        else if (e.what === 'ease') stance.compress = e.x;
        else if (e.what === 'shake') stance.compress = Math.floor((past - e.from) * 20 + 1e-6) % 2 === 0 ? 0 : e.x;
        else if (e.what === 'quiver') stance.compress = Math.floor((past - e.from) * 20 + 1e-6) % 2 === 0 ? 1 : 1 - e.x;
        else if (e.what === 'crouch') stance.crouch = e.x;
        else if (e.what === 'snap') stance.snap = 1;
        else if (e.what === 'hand') (stance as Any).hand = true;
        else if (e.what === 'pump' && past < e.from + STEP - 1e-6) (stance as Any).frontPump = true;
      }
    }
    delete stance.steer;
    // Compress pressed in a lean goes down softly (header, 21): from where the legs are, Crouch's share of the depth to all of it in SOFT seconds.
    if (SOFT > 0 && standing) {
      const rd = session.rider as Any, asked = stance.compress ?? 0, from = Math.max(softs.get(session) ?? 0, 0.65 * (stance.crouch ?? 0), Math.min(1, -rd.leg.rest / 0.3));
      const now = Math.abs(rd.bank.angle) * DEG >= SOFT_LEAN && Math.abs(steer) > 0.05 ? Math.min(asked, from + (0.35 * STEP) / SOFT) : asked;
      softs.set(session, now); if (now > 0) stance.compress = now; else delete stance.compress;
    }
    // `TURN_TRIM=<-1..1>`: the trim held while the stick steers (W/S with the turn; − is weight back), once the stand's own trim is let go.
    if (SLOW_TRIM[0] > 0 && standing && since >= 1) { const v = speedThroughWater(session.board, water, vSample); if (v < SLOW_TRIM[0]) bogged.add(session); else if (v > SLOW_TRIM[0] + 1) bogged.delete(session); }
    const trim = rider.press?.press.trim && standing ? pressAt(rider.press.press.trim, since - rider.press.from) : trimOf(rider.script, standing, since, session, water) || (standing && bogged.has(session) ? SLOW_TRIM[1] ?? 1 : 0) || (standing && steer !== 0 ? TURN_TRIM : 0) || clipTrim;
    if (FOOT_PUMP !== undefined && standing && since >= FOOT_PUMP - 1e-9 && since < FOOT_PUMP + STEP - 1e-6) (stance as Any).frontPump = true;
    let foot: FootWatch | undefined;
    if (FOOT_WATCH && standing && since >= 0) {
      foot = footWatches.get(rider);
      if (!foot) footWatches.set(rider, foot = { since: {}, was: {}, side: 0, on: 0, far: 0, bad: 0, left: null, past: -1, over: -1, jump: 0, placed: 0, pressed: 0, down: false });
      const c = session.board.centerOfMass, down = footDown(foot, session, since, steer, stance.compress ?? 0, water.sampleAt(c.x, c.y, c.z, createWaterSample()).voidFraction ?? 0);
      if (down && !foot.down) foot.pressed += 1;
      foot.down = down;
      if (down) (stance as Any).backFoot = true;
    }
    const input = { paddle: prone && !pop && rider.popAt === undefined, sprint: prone && rider.sprinting && !pop, popUp: pop, steer, ...stance, ...(trim ? { trim } : {}) };
    // 3.8o amendment A1: the reversal's lean pace (only with paceK ≠ 1, only on a reversal ride).
    if (rider.v.paceK !== 1 && rider.script.pattern === 'rev') {
      const rd = session.rider as Any;
      let base = basePace.get(rd);
      if (base === undefined) { base = rd.leanPace as number; basePace.set(rd, base); }
      const reversed = standing && since >= TURN_AT + rider.v.turnFor && since < TURN_AT + 2 * rider.v.turnFor;
      rd.leanPace = reversed ? base * rider.v.paceK : base;
    }
    if ((rider.v.pol?.pace || rider.v.pol?.land || rider.v.pol?.back !== undefined || rider.v.pol?.up !== undefined || rider.v.pol?.over !== undefined) && standing && session.rider.attached) pacePolicy(session.rider, rider.v.pol, steer, (stance.compress ?? 0) > 0, STEP);
    if (PULSE && standing) pulses?.before(rider, session);
    // `PRESS_SEEN=<s,…>` (seen.ts): how well the balance's picture foretells a press's copy.
    if (seen && rider.press && standing && session.rider.attached) seen.before(rider.press, session, input, water, since - rider.press.from, () => ({ id: rider.press!.press.id, script: rider.script.name, wave: trial.index }), (row) => emitTo(rider.v, row));
    if ((captives || linears || explores) && standing && session.rider.attached) {
      const at = session.board.centerOfMass, w = water.sampleAt(at.x, at.y, at.z, createWaterSample()), hd = session.rider.heading as Any, y = 2 * Math.atan2(hd.y, hd.w), q = session.board.orientation as Any;
      const sx = w.slopeX, sz = w.slopeZ, bv = session.board.velocity;
      const about = (): Record<string, unknown> => ({
        script: rider.script.name, wave: trial.index, t: r(since + TURN_AT), v: r(Math.hypot(bv.x - w.flowX, bv.z - w.flowZ), 2), vy: r(bv.y - w.flowY, 2), al: r(Math.atan(sx * Math.sin(y) + sz * Math.cos(y)) * DEG, 1), cs: r(-Math.atan(sx * Math.cos(y) - sz * Math.sin(y)) * DEG, 1),
        sl: r(Math.atan(Math.hypot(sx, sz)) * DEG, 1), nose: r(Math.asin(Math.max(-1, Math.min(1, 2 * (q.y * q.z - q.w * q.x)))) * DEG, 1), ah: frame.valid ? r(frame.aheadOfCrest, 2) : null, wet: r(session.board.wettedArea, 3), b: r(-session.rider.bank.angle * DEG, 1), dep: r(session.rider.yawDepth, 3),
      });
      captives?.before(rider, session, input, water, { x: w.flowX, z: w.flowZ }, about(), (row) => emitTo(rider.v, row));
      linears?.before(rider, session, input, water, about, (row) => emitTo(rider.v, row));
      explores?.before(rider, session, input, water, about, (row) => emitTo(rider.v, row));
    }
    // `curved.jab`: the seconds since the line drive's order to turn back, and its side; `AFTER_ORDER=<s>` ends the ride that long after it.
    if (rider.script.surf && (rider.v.pol?.curved?.jab || rider.v.pol?.curved?.face?.fromOrder || AFTER_ORDER)) {
      const U = ustates.get(session), l = (session.rider as Any).learner as Any;
      if (U && U.mode >= 4 && standing) { const o = orders.get(session) ?? { at: since, side: Math.sign(U.dir) }; orders.set(session, o); if (l) l.order = { t: since - o.at, side: o.side }; }
    }
    // A balance told the truth (`curved.told`): the ride's own answer and what its senses leave out, put on its controller before it runs.
    const toldAs = rider.v.pol?.curved?.told, learner = (session.rider as Any).learner as Any;
    // What else a learned guess may read of the moment (`curved.net`): the board's fall through the water, the slope under it along and across its heading, its nose, the wetted area.
    if (rider.v.pol?.curved?.net && learner && standing && session.rider.attached) {
      const at = session.board.centerOfMass, w = water.sampleAt(at.x, at.y, at.z, createWaterSample()), hd = session.rider.heading as Any, y = 2 * Math.atan2(hd.y, hd.w), q = session.board.orientation as Any, sx = w.slopeX, sz = w.slopeZ;
      learner.loadNow = session.rider.legLoad;
      learner.look = { vy: session.board.velocity.y - w.flowY, al: Math.atan(sx * Math.sin(y) + sz * Math.cos(y)) * DEG, cs: -Math.atan(sx * Math.cos(y) - sz * Math.sin(y)) * DEG, sl: Math.atan(Math.hypot(sx, sz)) * DEG, nose: Math.asin(Math.max(-1, Math.min(1, 2 * (q.y * q.z - q.w * q.x)))) * DEG, wet: session.board.wettedArea };
    }
    // How far the body has risen from the landing (`curved.plan.after`), 0 to 1.
    // Where the weight pressed on the deck in the step before, m toward the rider's +x side (`plan.feet`).
    if (rider.v.pol?.curved?.plan?.feet && learner) {
      const c = (session.rider as Any).contact, fc = c.force as { x: number; y: number; z: number };
      learner.press = standing ? c.centreOfPressure.x : 0;
      learner.push = standing ? Math.hypot(fc.x, fc.y, fc.z) / ((session.rider as Any).mass * 9.81) : 1;
      // The part of that push square to the deck, and his weight, N, for a pace that looks ahead (`plan.feet.see`).
      const up = qa.set(0, 1, 0).applyQuaternion(session.board.orientation);
      learner.weight = (session.rider as Any).mass * 9.81; learner.normal = standing ? (fc.x * up.x + fc.y * up.y + fc.z * up.z) / learner.weight : 1;
    }
    if (rider.v.pol?.curved?.plan?.after && learner) { const rd = session.rider as Any; learner.settled = standing && rd.phase === 'standing' ? Math.min(1, rd.phaseTime / Math.max(1e-6, rd.phaseDuration)) : 0; }
    if (knocks && rider.v.pol?.curved?.knocks && learner && standing && session.rider.attached) {
      learner.knock = knocked.get(rider);
      knocked.set(rider, knocks.touches(session, water) ? (rider.v.pol.curved.knocks === 'true' ? knocks.of(session, input, water) : [1]) : undefined);
    }
    if (toldAs && learner && standing && session.rider.attached) {
      learner.before = preOf(session); learner.loadNow = session.rider.legLoad;
      if ((toldAs.gains || toldAs.aim) && learner.ticks % (toldAs.every ?? 1) === 0) {
        const q = answered(session, input, water, STEP, [water, sim, sim.solver, config]);
        if (q) {
          const all = Array.from({ length: 10 }, (_, o) => rowOf(q, o));
          const phi = all.map((row) => row.slice(0, 10)), gamma = all.map((row) => row.slice(10, 12));
          learner.told = { phi, gamma, off: q.base.x1.map((z, i) => z - phi[i].reduce((s, f, j) => s + f * q.base.x0[j], 0) - gamma[i][0] * q.base.u[0] - gamma[i][1] * q.base.u[1]) };
        }
      }
    }
    if (rider.press) {
      const p = rider.press;
      const elapsed = Math.round((since - p.from) / STEP - 1) * STEP;
      p.gain = p.press.fins ? pressAt(p.press.fins, elapsed) : 1;
      WOBBLE.fins = p.gain;
      try { session.step(STEP, water, input); }
      finally { WOBBLE.fins = 1; }
      if (elapsed >= pressZero(p) - 1e-9) pressImpulse(p, board, STEP);
      const rd = session.rider as Any;
      if (!rd.attached) p.fall = { test: rd.fallTest, ...rd.balanceLimits };
    } else session.step(STEP, water, input);
    if (foot) footLook(foot, session);
    // What the balance took for the ten and what they were (`curved.told.log`): now, and at the moment its senses were read; then its gains, aim and command.
    if (toldAs?.log && learner?.now && standing) { const z = (v: number[]): number[] => v.map((q) => (q === 0 ? 0 : Number(q.toPrecision(4)))); emitTo(rider.v, { kind: 'true', ...(toldAs.log === 'water' ? { w: waterUnder(session, water) } : {}), load: r(session.rider.legLoad, 0), script: rider.script.name, wave: trial.index, t: r(since + TURN_AT), v: r(Math.hypot(session.board.velocity.x, session.board.velocity.z), 2), x: z(learner.now[0]), xh: z(learner.now[1]), ...(learner.then ? { x6: z(learner.then[0]), e6: z(learner.then[1]) } : {}), k: learner.used.k.map(z), ax: z(learner.used.x), au: z(learner.used.u), u: z(learner.used.sent), at: z(learner.used.at) }); learner.now = undefined; }
    if (PULSE && standing) pulses?.after(rider, session, input, steer, rider.script.name, trial.index, (row) => emitTo(rider.v, row));
    // 3.9q phase 9: the hold's yaw couple, after the step (only on `hisway:hold`, standing, attached).
    if (rider.script.band === 'hold' && standing && since >= 0 && session.rider.attached && session.phase === 'standing') holdYaw(session);
    const emit = (line: unknown): void => emitTo(rider.v, line);
    if (session.phase === 'standing' && rider.standAt === undefined) {
      rider.standAt = t;
      emit({ kind: 'stand', script: rider.script.name, wave: trial.index, t: r(t), sea: r(trial.placed + t), refusal: (session.rider as Any).popUpReport.refusal ?? null });
      // 3.9q phase 8 (b): the placed ride goes on the keep-pace line now, before this step's rows.
      if (rider.script.placed) placeOnLine(rider, frame, trial.index);
      // 3.9q phase 5: the frozen and heave tables must not be read with the rail table pushed.
      if (rider.v.railRows !== undefined) assertNoSink((session.rider as Any).predictor?.weights, rider.v.railRows);
      if (!rider.v.weights) {
        rider.v.weights = true;
        const w = (session.rider as Any).predictor?.weights;
        emit({ kind: 'weights', plantFloor: w?.plantFloor ?? null, plantSpeed: w?.plantSpeed ?? null, weights: w ?? null });
      }
    }
    // 3.9q 1c: the body tap (read only), S-line rides only, every step from placement.
    if (BODY && rider.script.name === BODY_SCRIPT) bodyStep(rider, t, trial.index, input.paddle);
    const attached = session.rider.attached;
    // 3.9q phase 19 (amendment AB): the balance keeps a copy of each tick's design from here on (read only).
    if (LQTAP && attached && (session.rider as Any).predictor) (session.rider as Any).predictor.keepDesign = true;
    if (rider.script.twin) {
      if (attached && rider.todayAt !== undefined && t >= rider.todayAt - 0.5) emit({ kind: 'tw', wave: trial.index, t: r(t), ph: session.phase, vW: r(vThrough(board, water).vW, 3) });
    } else if (SLIM) {
      if (rider.standAt !== undefined && attached && session.phase === 'standing') {
        if (!rider.press || PRESS_ROWS) slimStep(rider, steer, frame);
        if (seen && rider.press) seen.after(rider.press, session, t - rider.standAt - rider.press.from, () => ({ id: rider.press!.press.id, script: rider.script.name, wave: trial.index }), (row) => emitTo(rider.v, row));
        if (rider.press) samplePress(rider.press, session, t - rider.standAt, frame);
      }
    } else if (rider.standAt !== undefined && (attached || rider.fellAt === undefined)) {
      emit({ kind: 'f', script: rider.script.name, wave: trial.index, t: r(t), tS: r(t - rider.standAt), ...frameRow(session, water, input as unknown as Record<string, unknown>) });
      const o = onsetRow(session);
      if (o) emit({ kind: 'o', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...o });
      const w = wobbleRow(session, Math.round(t / STEP));
      if (w) emit({ kind: 'w', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...w });
      // 3.8h: the speed's budget and the wave frame (read only); 3.8j's columns with it.
      const b = budgetRow(session, water, frame);
      if (b) emit({ kind: 'b', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...b });
      // 3.9z: every body sphere's water (read only; `WETROW=on`).
      if (b && WETROW) emit({ kind: 'wr', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...wetRow(session.rider as Any, board, water) });
      // 3.9z phase 2: the capture point's speed term by part (read only; `CAPROW=on`).
      if (b && CAPROW) { const cp = capRow(session.rider); if (cp) emit({ kind: 'cp', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...cp }); }
      // 3.9v: the knees' tap (read only).
      const kv = kneeRow(session);
      if (kv) emit({ kind: 'kv', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...kv });
      // 3.9q phase 11 (b): the fins' tap, to its own file (read only; FINTAP=on).
      const fnRow = FINTAP ? finRow(session, water) : null;
      if (fnRow) appendFileSync(rider.v.out.replace(/\.jsonl$/, '.fin.jsonl'), `${JSON.stringify({ kind: 'fn', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...fnRow })}\n`);
      // 3.8l: the pitch ledger (read only).
      const pRow = PITCH ? pitchRow(session) : null;
      if (pRow) emit({ kind: 'p', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...pRow });
      // 3.8o: the bank ledger's roll views (read only).
      const rRow = rollRow(session);
      if (rRow) emit({ kind: 'r', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...rRow });
      // 3.9q: the S-line's row (read only; S-line rides only).
      const sRow = rider.script.sline !== undefined && attached ? slineRow(session) : null;
      if (sRow) emit({ kind: 's', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), st: r(steer, 4), ...sRow });
      // 3.9h: the climb drive's row (read only; climb rides only; the values it read before this step).
      const cSt = rider.script.climb && attached ? cstates.get(session) : undefined;
      if (cSt && Math.abs(cSt.at - since) < 1e-9) emit({ kind: 'c', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...cSt.row });
      // 3.9q phase 8 (b): the placed ride's row, and the peel prints every 15 steps (read only).
      const ptRow = rider.script.placed && attached ? placedRow(session) : null;
      if (ptRow) emit({ kind: 'pt', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...ptRow });
      // 3.9q phase 13 (amendment U): the rider's mean contact force over the step (read only).
      if (PROBE && attached && session.phase === 'standing') emit({ kind: 'lc', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), cf: v3((session.rider as Any).contact.force, 3) });
      if (PEEL && attached && session.phase === 'standing' && Math.round((t - rider.standAt) / STEP) % 15 === 0) emit({ kind: 'pl', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...peelRow(session, frame, t) });
    }
    // Round B, amendment A4: the let-go's row, on the step it begins and the step it ends.
    if (rider.script.lg && rider.standAt !== undefined) {
      const lgs = letGos.get(session);
      if (lgs?.row) { emit({ kind: 'lg', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...lgs.row }); lgs.row = null; }
    }
    // Round B (header): the ankle command's terms on every standing step (read only; `LQALL=on`; not on a held arm or the twin).
    if (!SLIM && (LQALL || rider.v.lq) && PROBE && !rider.script.twin && rider.standAt !== undefined && attached && session.phase === 'standing' && rider.script.band !== 'slip') {
      const pr = (session.rider as Any).predictor;
      const kept = pr?.kept;
      if (pr && kept) {
        const n = kept.k[0].length as number;
        const rr = (a: ArrayLike<number> | undefined, d = 6) => (a ? Array.from(a, (v) => r(v, d)) : null);
        emit({
          kind: 'lq', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt),
          n, tk: pr.ticks, rx: rr(pr.reference.x.slice(0, n), 7), ru: rr(pr.reference.u, 7),
          xh: rr(pr.predicted.slice(0, n), 7), k0: rr(kept.k[0], 6), b0: r(pr.bias[0], 7),
          raw: r(pr.raw[0], 7), sent: r(pr.sent[0], 7), lo: r(kept.least, 6), hi: r(kept.most, 6),
          ph1: rr(kept.phi[1], 7), ph3: rr(kept.phi[3], 7), g1: rr(kept.gamma[1], 7), g3: rr(kept.gamma[3], 7),
          k1: rr(kept.k[1], 5), b1: r(pr.bias[1], 5), raw1: r(pr.raw[1], 4), sent1: r(pr.sent[1], 4), tl: r(kept.twist, 4), ph4: rr(kept.phi[4], 7), g4: rr(kept.gamma[4], 7),
          // The felt-lean round (header, 5).
          ...(pr.feltLean !== undefined ? { fl: rr([pr.feltWeight, ...pr.feltMiss], 7) } : {}),
        });
      }
    }
    // 3.9h (amendment A.3): the body's place on S-line and climb rides (phase 17's `bd` row; read only; `BODYROW=on`).
    if (!SLIM && BODYROW && rider.script.sline !== undefined && rider.standAt !== undefined && session.rider.attached && session.phase === 'standing') {
      const rd = session.rider as Any, bd = session.board as Any;
      bd.updateRotation();
      const R = bd.rotation as number[];
      const rpos = rd.position as Vector3, bpos = bd.position as Vector3, base = rd.baseWorld as Vector3, up = rd.up as Vector3;
      emit({
        kind: 'bd', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt),
        d: [r(rpos.x - bpos.x, 4), r(rpos.y - bpos.y, 4), r(rpos.z - bpos.z, 4)], db: [r(rpos.x - base.x, 4), r(rpos.y - base.y, 4), r(rpos.z - base.z, 4)],
        lf: [r(R[0], 5), r(R[3], 5), r(R[6], 5)], hw: r(bd.shape.maxWidth / 2, 4), up: [r(up.x, 5), r(up.y, 5), r(up.z, 5)], L: r(rd.legLength, 4),
        aT: r(rd.ankleTorque, 3), bank: r(rd.bank?.angle, 5),
      });
    }
    // 3.9q phase 13 (amendment U): the slide's hold, after every row of this step (only on `hisway:slip<N>`).
    if (rider.script.band === 'slip' && rider.standAt !== undefined && session.rider.attached && session.phase === 'standing') {
      const shRow = slipHold(session, rider.script.slipDeg ?? 0);
      if (shRow) emit({ kind: 'sh', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...shRow });
      // 3.9q phase 16 (amendment X): the added-mass entry's split for the step just run.
      if (AMTAP) {
        const am = amRow(session.board, STEP);
        if (am) emit({ kind: 'am', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...am });
      }
      // 3.9q phase 14 (amendment V): the bank hand's row and its setting for the next step (only on `hisway:bank<B>`).
      if (rider.script.bankDeg !== undefined) emit({ kind: 'bk', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...bankHold(session, t - rider.standAt, rider.script.bankDeg, rider.script.bankBody) });
      // 3.9q phase 17 (amendment Z): the body's place, every standing step of a bank arm.
      // (Phase 18: every held arm, so `hisway:slip0`, the lean arms' reference, has them too.)
      if (BODYROW) {
        const rd = session.rider as Any, bd = session.board as Any;
        bd.updateRotation();
        const R = bd.rotation as number[];
        const rpos = rd.position as Vector3, bpos = bd.position as Vector3, base = rd.baseWorld as Vector3, up = rd.up as Vector3;
        emit({
          kind: 'bd', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt),
          d: [r(rpos.x - bpos.x, 4), r(rpos.y - bpos.y, 4), r(rpos.z - bpos.z, 4)], db: [r(rpos.x - base.x, 4), r(rpos.y - base.y, 4), r(rpos.z - base.z, 4)],
          lf: [r(R[0], 5), r(R[3], 5), r(R[6], 5)], hw: r(bd.shape.maxWidth / 2, 4), up: [r(up.x, 5), r(up.y, 5), r(up.z, 5)], L: r(rd.legLength, 4),
          aT: r(rd.ankleTorque, 3), bank: r(rd.bank?.angle, 5),
          ...(rider.script.leanDeg !== undefined ? { ss: leanSides.get(session) ?? null } : {}),
        });
      }
      // 3.9q phase 21 (amendment AD): the offset aim's integral, updated at the step's end for the next tick, and its row.
      if (OFF_ON) {
        const rd = session.rider as Any, bd = session.board as Any, pr = rd.predictor;
        if (pr) {
          const tS = t - rider.standAt;
          let st = offByPredictor.get(pr);
          if (!st || st.wave !== trial.index || st.standAt !== rider.standAt) {
            st = { side: offSide(session), wave: trial.index, standAt: rider.standAt, cf: [], I: 0, sat: 0 };
            offByPredictor.set(pr, st);
          }
          const f = rd.contact.force as Vector3;
          st.cf.push([f.x, f.y, f.z]);
          if (st.cf.length > OFF_MEAN) st.cf.shift();
          const mc = [0, 1, 2].map((i) => st!.cf.reduce((a, v) => a + v[i], 0) / st!.cf.length);
          const fw = ofFwd.set(0, 0, 1).applyQuaternion(bd.orientation);
          const hn = Math.hypot(fw.x, fw.z);
          const eA = [(st.side * fw.z) / hn, 0, (-st.side * fw.x) / hn];
          const rpos = rd.position as Vector3, base = rd.baseWorld as Vector3;
          const db = [rpos.x - base.x, rpos.y - base.y, rpos.z - base.z];
          const tiltA = (v: number[]): number => Math.atan2(v[0] * eA[0] + v[2] * eA[2], v[1]) * DEG;
          const offset = tiltA(db) - tiltA(mc);
          const aTf = st.side * (rd.ankleTorque as number);
          const err = OFFAIM - offset;
          let dI = 0;
          let mode = 0;
          if (tS >= OFF_FROM - 1e-9) {
            dI = Math.max(-OFF_RATE * STEP, Math.min(OFF_RATE * STEP, OFF_KI * err * STEP));
            if ((dI > 0 && (aTf >= OFF_FREEZE || st.sat > 0)) || (dI < 0 && (aTf <= -OFF_FREEZE || st.sat < 0))) { dI = 0; mode = 1; }
            if (st.I > 0 && aTf > OFF_SOLE) { dI = -Math.min(st.I, OFF_RATE * STEP); mode = 2; }
            else if (st.I < 0 && aTf < -OFF_SOLE) { dI = Math.min(-st.I, OFF_RATE * STEP); mode = 2; }
            st.I = Math.max(-OFF_CAP, Math.min(OFF_CAP, st.I + dI));
          }
          emit({
            kind: 'oa', script: rider.script.name, wave: trial.index, tS: r(tS), side: st.side, n: st.cf.length,
            line: r(tiltA(mc), 4), leg: r(tiltA(db), 4), off: r(offset, 4), err: r(err, 4), dI: r(dI, 6), I: r(st.I, 6), mode,
            aTf: r(aTf, 3), sat: st.sat, tk: pr.ticks,
          });
        }
      }
      // 3.9q phase 19 (amendment AB): the ankle command's terms (read only).
      if (LQTAP) {
        const pr = (session.rider as Any).predictor;
        const kept = pr?.kept;
        if (pr && kept) {
          const rr = (a: ArrayLike<number> | undefined, d = 6) => (a ? Array.from(a, (v) => r(v, d)) : null);
          emit({
            kind: 'lq', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt),
            n: kept.k[0].length, tk: pr.ticks, rx: rr(pr.reference.x.slice(0, kept.k[0].length), 7), ru: rr(pr.reference.u, 7),
            xh: rr(pr.predicted.slice(0, kept.k[0].length), 7), k0: rr(kept.k[0], 6), b0: r(pr.bias[0], 7),
            raw: r(pr.raw[0], 7), sent: r(pr.sent[0], 7), lo: r(kept.least, 6), hi: r(kept.most, 6), pl: r(pr.planned?.[0] ?? 0, 7),
            hb: r(pr.holdBank ?? 0, 7),
            // 3.9q phase 20 (amendment AC): the last rewrite (only with AIMHOLD): its tick, the original raw and sent
            // commands, the term taken out, the rewritten raw and sent, the filter's copy after it and before it, and
            // the rider's held ankle command (the raw's negative).
            ...(AIM_STATES.length > 0 ? (() => {
              const a = aimReads.get(pr);
              return a ? { am: { tk: a.tk, raw0: r(a.raw0, 9), sent0: r(a.sent0, 9), term: r(a.term, 9), raw1: r(a.raw1, 9), sent1: r(a.sent1, 9),
                fc: r(a.fc, 9), fp: r(a.fp, 9), ar: r((session.rider as Any).heldAnkleRaw, 9), ...(OFF_ON ? { off: r(a.off, 9) } : {}) } } : { am: null };
            })() : {}),
          });
        }
      }
      // 3.9q phase 15 (amendment W): the constant push's row and its ramp for the next step (only on `hisway:rail<M>`, `nose<M>`).
      if (rider.script.push) emit({ kind: 'bp', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), ...pushHold(session, t - rider.standAt, rider.script.push.axis, rider.script.push.M) });
    } else if (rider.script.bankDeg !== undefined) {
      const st = bankHands.get(session.board);
      if (st) st.armed = false;
    } else if (rider.script.push) {
      const ps = pushHands.get(session.board);
      if (ps) ps.armed = false;
    }
    // 3.9x (stand-falls/REGISTRATION.md): `STANDROW=on`, two read-only rows after every other row of the step.
    if (STANDROW) {
      if (rider.script.twin) {
        if (rider.todayAt !== undefined && t >= rider.todayAt - 0.5) {
          emit({ kind: 'tx', wave: trial.index, t: r(t), ph: session.phase, at: attached ? 1 : 0, vW: r(vThrough(board, water).vW, 3),
            fv: frame.valid ? 1 : 0, aoc: r(frame.aheadOfCrest, 3), ff: r(frame.faceFraction, 4), fh: r(frame.faceHeight, 3), cs: r(frame.crestSpeed, 3),
            arr: rider.arrival === undefined ? null : r(rider.arrival), pass: rider.passedAt === undefined ? null : r(rider.passedAt) });
        }
      } else if (rider.standAt !== undefined && attached && session.phase === 'standing' && t - rider.standAt <= STANDROW_UNTIL + 1e-9) {
        const L = board.shape.length;
        const imm = (z: number): number => {
          const p = board.toWorld(sxLocal.set(0, board.shape.curves.rocker(z / L + 0.5), z), sxWorld);
          return water.surfaceAt(p.x, p.z) - p.y;
        };
        const rep = (session.rider as Any).popUpReport;
        emit({ kind: 'sx', script: rider.script.name, wave: trial.index, tS: r(t - rider.standAt), tail: r(imm(-L / 2 + 0.05)), nose: r(imm(L / 2 - 0.05)),
          ...(Math.abs(t - rider.standAt) < 1e-9 ? { cue: r(rider.cueAt), pop: r(rider.popAt), dur: r(rep.duration), lp: r(rep.landingPeak), fs: r(rep.frontShare), ref: rep.refusal ?? null } : {}) });
      }
    }
    if (!attached && rider.fellAt === undefined) { rider.fellAt = t; rider.cause = session.separation ?? '?'; rider.done = true; if (rider.press && rider.standAt !== undefined) rider.press.fell = t - rider.standAt - rider.press.from - pressZero(rider.press); }
    if (rider.passedAt === undefined && rider.arrival !== undefined && frame.valid && frame.aheadOfCrest < -1.5 && session.phase !== 'standing') rider.passedAt = t;
    if (rider.standAt !== undefined && t - rider.standAt >= rider.v.hold) rider.done = true;
    if (AFTER_ORDER && orders.has(session) && rider.standAt !== undefined && t - rider.standAt - orders.get(session)!.at >= AFTER_ORDER) rider.done = true;
    if (rider.passedAt !== undefined && t > rider.passedAt + 1) rider.done = true;
    if (rider.popAt === undefined && rider.standAt === undefined && t > TRIAL - 1) rider.done = true;
    if (rider.popAt !== undefined && rider.standAt === undefined && session.phase === 'prone' && t > rider.popAt + 3) rider.done = true;
  };
  /**
   * One step of a wave's recording: the window covers the riders still riding, 100 m to each side of the start along the
   * shore (the gauge looks 40 m along the crest for the curl) and from 62 m behind them to 76 m ahead (it looks 40 m back and
   * 52 m ahead). With nobody left on the wave the window goes on at the riders' last pace. False: the recording is closed.
   */
  function recordStep(one: Recording, t: number): boolean {
    const { trial, rec } = one;
    const since = t - trial.placed;
    const riding = trial.riders.filter((x) => !x.done && (x.standAt === undefined || x.session.rider.attached));
    if (riding.length > 0) {
      const xs = riding.map((x) => x.session.board.position.x), zs = riding.map((x) => x.session.board.position.z);
      one.x0 = Math.min(...xs); one.x1 = Math.max(...xs); one.z0 = Math.min(...zs); one.z1 = Math.max(...zs);
      const z = 0.5 * (one.z0 + one.z1);
      one.seen.push({ t, z });
      while (one.seen.length > 60) one.seen.shift();
      const first = one.seen[0];
      one.v = t > first.t ? (z - first.z) / (t - first.t) : 0;
    } else { one.z0 += one.v * STEP; one.z1 += one.v * STEP; }
    // `REC_WIDE=on`: everything from behind the start to the beach, 140 m to each side, for rides longer than the recording's own riders last.
    if (process.env.REC_WIDE === 'on') rec.frame(startX - 140, startX + 140, startZ - 62, 30);
    else rec.frame(Math.min(startX - 100, one.x0 - 60), Math.max(startX + 100, one.x1 + 60), one.z0 - 62, one.z1 + 76);
    const stands = trial.riders.map((x) => x.standAt).filter((x): x is number => x !== undefined);
    const last = stands.length > 0 ? Math.max(...stands) : undefined;
    if (last !== undefined ? since < last + Math.max(...variants.map((v) => v.hold)) + 0.2 : trial.riders.some((x) => !x.done)) return true;
    rec.close(last === undefined ? undefined : Math.min(...stands));
    return false;
  }
  /** `FORK=on`: the riders that paddle in, one for every set of switches; and each ride's own rider, a copy of its scout. */
  const scouts = new Map<Rider, Variant[]>();
  const placeScouts = (index: number): Trial => {
    const trial: Trial = { placed: sim.solver.time, index, riders: [] };
    const groups = new Map<string, Variant[]>();
    for (const v of variants) {
      if (v.railCap !== undefined || v.finToe !== undefined || v.kneeK !== undefined || v.kneeY !== undefined || v.lq || !SLIM) throw new Error(`variant ${v.name}: FORK rides slim rows, and only switches and settings`);
      const key = JSON.stringify(v.opts);
      const g = groups.get(key);
      if (g) g.push(v); else groups.set(key, [v]);
    }
    scouts.clear();
    for (const g of groups.values()) {
      const session = new RideSession(g[0].opts as ConstructorParameters<typeof RideSession>[0]);
      session.place({ x: startX, z: startZ, heading: 0, speed: 0, phase: 'prone' }, water);
      const scout: Rider = { v: g[0], script: SCRIPTS[0], session, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), sprinting: false, seenBehind: false, done: false };
      scouts.set(scout, g);
      trial.riders.push(scout);
    }
    return trial;
  };
  const forkScouts = (trial: Trial): void => {
    for (const [scout, group] of scouts) {
      if (scout.popAt === undefined || scout.done) continue;
      if (scout.standAt !== undefined || scout.session.phase === 'standing') throw new Error(`wave ${trial.index}: the scout stood on the step it popped`);
      for (const v of group) for (const script of SCRIPTS) {
        if (v.only && !v.only.includes(script.name)) continue;
        const session = forkOf(scout.session, [water, sim, sim.solver, config, scout.session.board.shape]);
        if (v.pol) attachPolicy(session.rider, v.pol);
        trial.riders.push({ ...scout, v, script, session, gauge: forkOf(scout.gauge, [water, sim, sim.solver, config, scout.session.board.shape]) });
      }
      scouts.delete(scout);
      trial.riders.splice(trial.riders.indexOf(scout), 1);
    }
  };
  /** `PRESS=<file.json>`: a ride just told to turn back goes on as one copy for every press (header, 24). */
  const forkPresses = (trial: Trial, t: number): void => {
    for (const rider of trial.riders.slice()) {
      const U = rider.done || rider.press || !rider.script.surf ? undefined : ustates.get(rider.session);
      if (!U || U.mode < 4 || rider.standAt === undefined || !rider.session.rider.attached) continue;
      for (const press of PRESSES!) {
        const session = forkOf(rider.session, [water, sim, sim.solver, config, rider.session.board.shape]);
        const copy: Rider = { ...rider, session, gauge: forkOf(rider.gauge, [water, sim, sim.solver, config, rider.session.board.shape]), press: pressRide(press, t - rider.standAt, -U.dir) };
        if (press.body) useBodyCurve(session.rider);
        // The parent has just stepped. Capture the common fork before any copy can act.
        samplePress(copy.press!, session, t - rider.standAt, (rider.gauge as Any).frame);
        // Session-keyed script state lives outside forkOf's object graph.
        if (released.has(rider.session)) released.add(session);
        ustates.set(session, { ...U });
        trial.riders.push(copy);
      }
      rider.done = true;
    }
  };
  /** Every recorded wave (or `RIDE_WAVES`), ridden by every variant; the number of waves. */
  function rideRecorded(dir: string): number {
    const asked = process.env.RIDE_WAVES?.split(',').filter(Boolean).map(Number);
    const all = recordedWaves(dir).filter((w) => !asked || asked.includes(w));
    let frameMs = 0, rideMs = 0, steps = 0, lensWrong = 0;
    const lensFrom = process.env.LENS_FROM ? new LensReplay(process.env.LENS_FROM) : undefined;
    for (const w of all) {
      replay = new SeaReplay(sim, dir, w);
      const { head } = replay;
      if (head.seed !== SEED || head.startX !== startX || head.startZ !== startZ) throw new Error(`wave ${w}: another sea (seed ${head.seed}, start ${head.startX}, ${head.startZ}; here ${SEED}, ${startX}, ${startZ})`);
      let trial: Trial | undefined;
      for (let i = 0; i < head.frames.length; i += 1) {
        const a = performance.now();
        replay.apply(i);
        if (lensFrom) {
          const k = lensFrom.at(sim.solver.time), r = (sim as Any).roller, opts = (sim as Any).spilling.options, nx = sim.solver.nx;
          const keep = process.env.LENS_CHECK === 'on' ? Float64Array.from(r.table as Float64Array) : undefined;
          if (i === 0) { r.reset(); const warm = Math.max(0, Math.round(3 / STEP)); for (let j = Math.max(0, k - warm); j < k; j += 1) if (lensFrom.frames[k][0] - lensFrom.frames[j][0] < (k - j + 0.5) * STEP) lensFrom.apply(j, r, nx, opts, STEP, sim.breakerDepth()); }
          lensFrom.apply(k, r, nx, opts, STEP, sim.breakerDepth());
          if (keep) for (let j = 0; j < keep.length; j += 1) if (keep[j] !== r.table[j]) lensWrong += 1;
        }
        const b = performance.now();
        frameMs += b - a;
        const t = sim.solver.time;
        if (!trial) {
          trial = FORK ? placeScouts(w) : place(w);
          if (trial.placed !== head.placed) throw new Error(`wave ${w}: placed at ${trial.placed}, not ${head.placed}`);
          trials.push(trial);
        }
        for (const rider of trial.riders) {
          if (rider.done) continue;
          outside = 0;
          stepRider(rider, t - trial.placed, trial);
          steps += 1;
          if (outside > 0) {
            rider.done = true;
            emitTo(rider.v, { kind: 'left', script: rider.script.name, wave: w, t: r(t - trial.placed), tS: rider.standAt === undefined ? null : r(t - trial.placed - rider.standAt), reads: outside });
          }
        }
        if (pulses) { outside = 0; pulses.frame(water); if (outside > 0) throw new Error(`wave ${w}: a push's copy left the window`); }
        if (t - trial.placed >= TRIAL) for (const rider of trial.riders) if (rider.standAt === undefined) rider.done = true;
        if (scouts.size > 0) forkScouts(trial);
        if (PRESSES) forkPresses(trial, t - trial.placed);
        rideMs += performance.now() - b;
        if (trial.riders.every((rider) => rider.done)) break;
      }
      for (const rider of (trial as unknown as Trial).riders) if (!rider.done) emitTo(rider.v, { kind: 'left', script: rider.script.name, wave: w, t: null, tS: null, reads: 0 });
      replay.close();
      replay = undefined;
      pulses?.clear();
      captives?.clear();
      linears?.clear(); explores?.clear();
      // Hundreds of riders a wave: once a slim ride's rows are kept, its rider is let go.
      if (SLIM) for (const rider of (trial as unknown as Trial).riders) (rider as Any).session = undefined;
    }
    if (lensFrom) process.stdout.write(`lens table values unlike the recording's: ${lensWrong}\n`);
    for (const v of variants) emitTo(v, { kind: 'replayed', dir: 'recorded', waves: all, frameMs: Math.round(frameMs), rideMs: Math.round(rideMs), riderSteps: steps });
    return all.length;
  }
  const probeZ = startZ - CREST_PROBE;
  const span = Math.round((0.5 * config.peakPeriod) / STEP);
  const minRise = 0.3 * config.significantHeight;
  const history: number[] = [];
  let lastTrigger = Number.NEGATIVE_INFINITY;
  const end = sim.solver.time + PERIODS * config.peakPeriod;
  let waves = 0;
  if (RIDE_SEA) waves = rideRecorded(RIDE_SEA);
  interface Recording { rec: SeaRecorder; trial: Trial; x0: number; x1: number; z0: number; z1: number; v: number; seen: { t: number; z: number }[] }
  const recordings: Recording[] = [];
  while (!RIDE_SEA && (sim.solver.time < end || active.length > 0 || recordings.length > 0)) {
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
        if (REC_SEA) recordings.push({ rec: new SeaRecorder(sim, REC_SEA, { seed: SEED, wave: waves, placed: trial.placed, startX, startZ }), trial, x0: startX, x1: startX, z0: startZ, z1: startZ, v: 0, seen: [] });
      }
    }
    for (let k = active.length - 1; k >= 0; k -= 1) {
      const trial = active[k];
      for (const rider of trial.riders) if (!rider.done) stepRider(rider, t - trial.placed, trial);
      // 3.9q phase 8 (b): the wave's breaking front (read only, `PEEL=on`).
      if (PEEL) frontRow(trial, t - trial.placed);
      // The probes drop the whole trial at TRIAL s after placing it, which cut a late stand short of its hold. Here a
      // rider that has not stood is dropped then exactly as before (so no rider stands that did not stand in the probes),
      // and a rider that stood rides on to its hold or its fall.
      if (t - trial.placed >= TRIAL) for (const rider of trial.riders) if (rider.standAt === undefined) rider.done = true;
      if (trial.riders.every((rider) => rider.done)) active.splice(k, 1);
    }
    if (BARE) stepBares();
    for (let k = recordings.length - 1; k >= 0; k -= 1) if (!recordStep(recordings[k], t)) recordings.splice(k, 1);
  }
  for (const trial of trials) for (const rider of trial.riders) {
    const slim = slims.get(rider);
    const watched = footWatches.get(rider);
    if (watched) emitTo(rider.v, { kind: 'footwatch', ...(rider.press ? { id: rider.press.press.id } : {}), script: rider.script.name, wave: trial.index, pressed: watched.pressed, on: watched.on, far: r(watched.far, 4), bad: watched.bad, left: watched.left, past: r(watched.past, 3), over: r(watched.over, 3), jump: r(watched.jump, 4), fell: rider.fellAt === undefined || rider.standAt === undefined ? null : r(rider.fellAt - rider.standAt, 3), cause: rider.cause ?? null });
    if (rider.press) emitTo(rider.v, { kind: 'press', id: rider.press.press.id, script: rider.script.name, wave: trial.index, from: r(rider.press.from, 3), side: rider.press.side, fell: r(rider.press.fell ?? undefined, 3), cause: rider.cause ?? null, rows: rider.press.rows, trace: rider.press.trace, fall: rider.press.fall });
    if (slim) emitTo(rider.v, { kind: 'ride', ...(rider.press ? { press: rider.press.press.id } : {}), script: rider.script.name, wave: trial.index, ...(LENSROW ? { nearK: (rider as Any).nearK ?? null, lineK: (rider as Any).lineK ?? null } : {}), ...slim });
    if (!rider.press) emitTo(rider.v, {
      kind: 'summary', mode: 'organic', swell: SWELL, seed: SEED, script: rider.script.name, wave: trial.index, placed: r(trial.placed), cue: r(rider.cueAt), pop: r(rider.popAt), stand: r(rider.standAt),
      standSea: rider.standAt === undefined ? null : r(trial.placed + rider.standAt), fell: r(rider.fellAt),
      fellAfterStand: rider.fellAt !== undefined && rider.standAt !== undefined ? r(rider.fellAt - rider.standAt) : null, cause: rider.cause ?? null,
    });
  }
  for (const v of variants) emitTo(v, { kind: 'done', waves, seconds: (Date.now() - wall) / 1000 });
}

void Vector3;
if (MODE === 'tw') testWaveMode();
else if (MODE === 'organic') organicMode();
else throw new Error(`unknown MODE ${MODE}`);
