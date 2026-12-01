# 3.6z: Vicente's three-flow surfer, part 1

*Builder: Claude Opus 5.5, 2026-11-29. Branch `claude/three-flow` from `claude/turn-search` `ac4a4433` (src = 3.6x's
`e0947722`). Brief: `BRIEF.md` (`c9bc5c14`), with the coordinator's 21:20 UTC message (rules 9 and 10; the page at v17).*

**Status: interim, controls done.** Parts A, A2 and B are done, and Part C's design (`DESIGN.md`) and plumbing are built.
Part D waits (3.6y's own call is "transfers, not chosen"; the coordinator decides the next step; no library is loaded).
Parts A and B were read from saved rows (`judge.py`, `judge.out`) and flat-water unit rides; Part A2 and the controls
from new rides once the machine allowed (below).

## The switch

`?flows=three`, off by default. It is carried as the others are:
- the page: `flowsSwitch` in `PhysicalMode.ts`;
- the config: `SurfZoneConfig.flows`, then `SurfZoneRunner`, then `RideSessionOptions.flows`, then `AttachedRiderOptions.flows`;
- online: pinned off in `main.ts`'s overrides;
- the report: `'flows'` in `scripts/stability-ride.ts`'s `RIDER_KEYS`.

No convention asked for another name.

## Part A: the judge (his flow 2)

### The map

Lines are on the branch's base, `e0947722`. On `a4132c85` and later the same code sits about 50 lines lower.

**The fall test,** in `AttachedRider.endStep`, :5672–5675, takes the first of four tests that applies:
1. `flightTime > MAX_FLIGHT`, which gives `'lost board'`;
2. `free && human.fallen`, which gives `'balance'` (or `'foot slip'` when the grip binds). This is the capture point;
3. `upright && |sway| > RECOVERABLE_ERROR`, which gives `'balance'`. For the new surfer the sway stays 0;
4. `postureError > RECOVERABLE_ERROR` with a limit binding. It gives `SEPARATION[dominantLimit]`: `tip` → `'balance'`,
   `flight` → `'lost board'`, `slip` → `'foot slip'`. This is the posture backstop.

**`human.fallen`** (`humanBalance.ts` :530) is `beyond && weightPast`. It comes from `HumanBalance.capture` (:472–527),
which `captureStep` (:5687–5744) calls on every substep:
- `beyond`: the capture point is past the feet's edge by more than the room's reach (:513);
- `weightPast`: the centre of mass itself is past the edge (:515);
- `margin = min(marginX, marginZ)`, clamped to 0–1, where `marginX = 1 − |ξ| / (halfWidth + reach)` (:517–519).

So `beyond` makes the margin exactly 0, and a capture fall comes only with the margin at 0.

**The bar** is `AttachedRider.balanceReserve` (:3359). It is the least of `human.state.margin`, `1 − frictionUsed` and
`1 − kneeUsed`. `SurfZoneRunner` :1240 hands it to the HUD, and nothing else in the game reads it.

**What each part reads:** the physical state, never the controller's estimate.

| quantity | reads | line |
| --- | --- | --- |
| capture point ξ | the body's true centre and velocity against the feet, in the board's frame | :5693–5697 |
| the felt vertical | the pair's (board and body) true specific force, low-passed 0.1 s on the deck's axes. A filtered physical quantity: not the controller's sense line, which is delayed, noisy and on its own picture | :5699–5731 |
| the reach | the hip's swing left (`swing.angle`, true) and the rotor's inertia (`human.swingInertia`, with today's arms) | :5741–5742 |
| grip and knees | this substep's contact impulses (`tangential / friction`, `j.y / cap`) | :5944–5945 |
| posture backstop | the body's true distance from its posture target | :5653–5659 |

**What it feeds.** Nothing the judge computes reaches the controller's commands, its reference or its gains:
- `PredictiveController.tick` reads only its own `sense` vector, built in `predictiveBank` :4169–4180. That vector holds
  the bank, its rate, the twist, the load and the pitch rate, which `human.sense` delays through the line;
- the controller's own capture cost (`captureScale`) is a function of its own model's states.

The capture state does reach the body's reflexes, 0.1 s late. Its `past`, `pastAcross` and `hipPast` ride the delayed
sense line (`humanBalance.ts` :366) and are read in two places:
- **the knees and arms reflex** (`HumanBalance.strategies` :441–451, called at :4714). The capture point past the feet's
  edge lowers the knees: the leg's rest drops (:4721, :4770). The arms go out with them, which raises the hip rotor's
  inertia (:5741) and the upper body's yaw inertia (:5134);
- **the hip's trigger** (:4108). Its gain is `HIP_CAPTURE_GAIN = 0` (:444), so it adds nothing.

These reflexes read the physical capture point through their own delayed sense. They do not read the judge's verdict:
neither the margin, nor the reserve, nor `fallen`. They are the "small corrections under" the feedback in his choice (a),
so I count them as flow 1's body. They are not the judge feeding the movement. One coupling is the judge's own: in a
light-feet window (`CAPTURE_LOAD`, feet under 0.2 body weights) the state is frozen, so the reflexes see the frozen values
too.

### The rows (`judge.py`, output `judge.out`)

**Inputs:**
- 3.6j's off rows: Canyon Big (Hs 2.4 m, Tp 14 s), seeds 1–3, his address with `&cueLater=on&plantFloor=6`, 3.6w's
  organic drive; 252 rides that stood, with labels from `review36j/m/off/big/rides.jsonl`;
- 3.6x Part 2's ride: the 36 Big Compress turns under the shared plans;
- 3.6x's 10 best-plan replays, whose controls are 3.6j's rides.

Rows are at 1/60 s. tS is s after standing. The reserve and its limits come from the `f` row (`res`, `mg`, `gr`, `kn`,
`lim`), the capture state from the `w` row (`bey`, `wp`, `fz`, `cPA`, `cH`, `pf*`), and the bank from the `o` row
(`bank`, the body's lean from the world's vertical, deg).

**Every balance fall** (separation `'balance'` with cause `balance`):

| set | balance falls | reserve 0 at the last frame on it | reserve > 0 | of those: reaches 0 within one frame at its rate | light feet (frozen) | neither |
| --- | --- | --- | --- | --- | --- | --- |
| 3.6j off, today | 111 | 68 | 43 | 30 | 5 | 8 |
| 3.6x Part 2 | 10 | 7 | 3 | 3 | 0 | 0 |

- **The limit that ended it.** The margin was the reserve's least term on 108 of 111 (grip on 3). The capture point is
  the only term that can call a fall.
- **The reserve > 0 cases.** A frame is 1/60 s and the fall comes between frames. Most of these drop fast, for example
  0.33 → 0.16 → off, and the centre of mass is already past the edge (`wp` 1) on 35 of the 43. Where `human.fallen`
  calls the fall, the margin is 0 by construction.
- **The 5 light-feet cases** (reserve 0.22–0.32, `fz` 1) are falls the rows cannot attribute. Either the test resumed on
  the first loaded substep, already beyond, or it was the posture backstop (test 4). The read-only `fallTest` (below)
  will tell in Part D.
- **The 22 `'lost board'` separations** come at the end of a light-feet window, on every one of them. The report's cause
  rule labels 8 of them `balance` (12 `wave`, 2 `whitewater`). The bar read 0 at the last frame on all 8, because the
  frozen state holds it.
- **On flat water** (a unit ride: `threeFlow.timing.test.ts`; his address with `flows: 'three'`, 8.5 m/s, Crouch from
  0.2 s, the full stick from 1.0 s for 1.0 s), Crouch comes off at tS 2.42 through the posture backstop, labelled
  `'lost board'`, **with the reserve at 0.355**. Compress comes off through the capture point with the reserve at
  0.004–0.052 at the last frame.

**Deep leans that stand,** on frames at least 0.5 s before any fall:

| set | frames | body \|bank\| ≥ 45° / ≥ 55° | felt load ≥ 1.4 g / ≥ 1.74 g | body off the felt vertical: median / 99th pct / max |
| --- | --- | --- | --- | --- |
| 3.6j off, all scripts | 35,408 | 363 / 19 | 1,072 / 264 | 0.7° / 10.4° / 26.2° |
| 3.6j off, Compress rides that never fall | 4,820 | 0 / 0 | 30 / 0 (max 1.52 g, deepest 32.5°) | 0.4° / 9.0° / 11.1° |
| 3.6x Part 2, rides that never fall | 4,219 | 29 / 0 | 159 / 59 (max 1.95 g) | 0.9° / 12.6° / 20.9° |
| 3.6x replays, Compress plans | 3,893 | 116 / 15 (8 at the 70° bank clamp) | no felt rows | n/a |

- The deepest standing Compress lean today is 32.5°. Under a plan it is 53.1° at 1.71 g, held to the hold, on 3.6x Part 2's
  s1 w5 left at tS 2.47, with the reserve at 0 on that frame. In the replays it is 66.6° (s2 w6 left, tS 4.13, reserve
  0.12).
- The body stays within about 1° of the felt vertical at the median, so the judge admits a deep lean wherever the felt
  load carries it. The sources' bottom turn is about 55° of lean over a 42° rail. Note that "1.41 g" (45°) and "55°"
  (1.74 g) are not the same balanced lean (the sources doc §1 calls both the project's own arithmetic).
- **"At the limit he does not fall":** 6 of 44 lasting rides today pass through a reserve of 0, for up to 0.35 s (21
  frames); 8 of 14 under 3.6x Part 2; and 10 of 12 in the replays. The capture test needs the centre of mass past the
  feet as well, so an empty bar does not by itself end a ride.

### The two calls

1. **"The judge only judges": yes.** The fall test and the bar read the physical state (the table above). Nothing they
   compute enters `PredictiveController.tick`'s commands, reference or gains (`predictiveBank` :4169–4221). The
   capture point's "past the feet" does reach the knee-and-arm reflex 0.1 s late (`strategies`, :4714). That is a
   physical sense, not the verdict, and I count it as flow 1's body.
2. **"A fall comes only past the limit": yes for the capture point, not for the whole fall test.**
   - A capture fall needs the margin at 0 and the weight past the feet. 106 of today's 111 balance falls fit that (68
     at 0 on the frame, 30 within one frame at its rate, 8 falling faster). 10 of 10 do under 3.6x Part 2.
   - Two other tests can end a ride with room on the bar: the posture backstop and the flight limit. On flat water
     Crouch is separated by the backstop with the reserve at 0.355. Today's 5 light-feet balance falls (reserve
     0.22–0.32) may be the same; the rows cannot say.

**The fix rule.** The judge reads the physical state and feeds no command, so **nothing was changed in Part A**. I added
one read-only field, `AttachedRider.fallTest` (`'capture' | 'sway' | 'posture' | 'flight'`), written at the separation
and read by nothing, so Part D can name which test ended each ride. The bar not showing the posture backstop went to
Vicente, who answered "Yes, show it" (about 21:33 UTC): Part A2.

## Part A2: the bar shows every test that can end a ride (under `?flows=three`)

**What it is** (`AttachedRider.balanceReserve`, `balanceLimits`, `flowMargins`; `6cbdd200`). With the switch on, the
bar is the least of:
- today's three: the capture point's margin, the grip left and the knees left;
- **the posture backstop's margin**: the least of `1 − max(postureError, |sway|) / RECOVERABLE_ERROR` and the deck's tilt
  room, `(90° − tilt) / 20°` within 0–1, where tilt is the deck's normal off the world's vertical;
- **the flight margin**: `1 − flightTime / MAX_FLIGHT`.

Each is 0 exactly where its test fires, so at the substep a test ends a ride its margin, and the bar, is 0 by
construction. `balanceLimits` names the least (`'posture'` or `'flight'` added; the HUD's label for `flight` is "Feet").
With the switch off the bar is today's. No other test ends a standing ride: the duck-dive's releases and the session's
`separate` (water strikes) are outside standing. The 20° band is **mine**: 70° of deck tilt is reached on 2 of 13,255
frames of today's lasting Big rides (3.6j's off rows).

**Why the tilt term.** On the test wave's Snap left (catch, switch on), a substep probe (`sub-probe.ts`, a read-only
wrapper of `AttachedRider.finish`; 60 substeps of 1.04 ms before the fall) saw:
- the posture error go from 0.004 m to 0.328 m in one substep, as the board's roll crossed 90° (89.9° → 90.3°) and the
  posture target, built on the deck, jumped 0.56 m;
- the body's bank at the 70° MAX_BANK clamp for the last 4 substeps, and the feet light (the capture test frozen) for at
  least 23.
So the posture error alone cannot warn of this fall; the deck's tilt does. On three other test-wave posture falls
(riding Crouch straight, Snap straight and Compress straight; switch on, the final code) the posture error rose
steadily, about 0.003 m a substep, through 0.25 m, and the bar followed it to 0 (0.0105 → 0.0049 → 0.0038 → 0 on the
last substeps). In all four the bank sat at its 70° clamp and the feet were light.

**The rows** (`a2.py`; Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3, his address with `&cueLater=on&plantFloor=6&flows=three`,
15 scripts, 3.6j's probe with `flows` (`flow-probe.ts`), the final code `6cbdd200`; 1/60 s frames, tS from the stand;
"within one frame" = the bar's last frame-to-frame step carried one frame on):

| | falls | bar 0 at the last attached frame | reaches 0 within one frame | neither | test that fired |
| --- | --- | --- | --- | --- | --- |
| balance (separation and cause) | 111 | 68 | 31 | 12 (9 capture, 3 posture) | capture 102, posture 9 |
| `'lost board'` | 22 | 19 | 1 | 2 (bar 0.015) | posture 22 (none by MAX_FLIGHT) |
| the test wave (quick report, 24 falls) | 24 | 13 | 4 | 7 (all posture; 0.013–0.243) | capture 11, posture 13 |

- **The physics is unchanged:** all 252 Big rides' `f`, `o` and `w` rows equal 3.6j's off rows field for field, the bar's
  own fields (`res`, `lim`, `ps`, `fl`, `ft`) aside.
- **At the fall the bar is 0 on every one** (by construction, and seen on all four probed). What the frames measure is the
  warning: on 99 of 111 balance falls and 20 of 22 `'lost board'` the drawn bar is at 0 or a frame from it. The 12
  balance falls left are the capture point crossing the feet's reach faster than the last frame's rate (bars 0.005–0.27;
  two at the end of a light-feet window, 0.27 and 0.32 held) and 3 posture falls at 0.020–0.059.
- **Every `'lost board'` is the posture backstop** with the flight limit dominant (`fallTest` `'posture'` on 22 of 22);
  none is MAX_FLIGHT.
- **The report's "lowest reserve"** moves by design with the switch on: lower on 7 of 252 Big rides (by more than 0.10
  on 1; the most, 0.128), and on 2 of 26 test-wave rides (Crouch right 0.021 → 0.0024, Snap right 0.192 → 0.118), with
  red and warning times longer on 4. This is the bar, not the physics (below).

## Part B: the reactions (his flow 3), drawn only

**What it draws** (`threeFlow.ts` `stepReactions`, stepped in `AttachedRider.finish` beside the arm carriage, and drawn
in `renderPoint` and the rig):

| reaction | reads | how | source of the numbers |
| --- | --- | --- | --- |
| **The arms** | the plan's asked lean as a share of the full stick's ask. Until a plan runs this is the stick's eased lean (`leanAsked`); with one, the total lean the balance is asked (`planTick`'s `leanIn`) | 3.5g's carriage (`armCarriage.ts`), driven by that share instead of the raw stick: the lead hand down to the rail with the rear arm up and back from a share of 0.25, and the rear arm overhead from 0.7. Up on 0.08 s, held on 0.7 s | the carriage's own (V5–V11); the arm's lead of 0.04–0.3 s in 16 of 28 turns (sources §8; engine-target on `the-record` L217–225) |
| **The head looking ahead** (with the chest and hips after it) | the same share (`look`, carried on the ride status only under the switch: local, not in the snapshot nor on the wire) | `?flows=three` turns on the rig's `turnLead`, fed `look` in place of the raw stick. The head turns 35° into the turn, then the chest 24°, then the hips 14°, each followed at 20 rad/s (about 0.1 s behind). This is on top of the rig's shipped look-ahead (yaw rate and lean) | the rig's `turnBody` numbers (turn-body research, 2026-11-10); the gaze leads in 50 of 50 frames (clip 29) and 8 of 8 (clip 27), sources §8 |
| **A hand toward the wave** | the chest's height above the water's plane (`waterUp` through the board), how far across it leans, and the rail's half-width at the chest | the lead hand goes to the water 0.05 m outboard of the inside rail when the chest is within the arm's 0.73 m of it. It blends in over 0.08 s and back over 0.3 s, latched to its rail | the lead hand at the water at the base of a bottom turn (Gudauskas, sources L130); "leaning in until the inside hand nears the water" (L79); the 0.73 m is the carriage's own arm. The 0.05 m clear, the 0.05 m band and the 0.3 s return are **mine** |
| **The brace** (both arms wide) | the judge's reserve (`balanceReserve`) | the shipped alarm spread `ARM_ALARM × …` now reads the brace in place of the old rider's `1 − balanceMargin`. The brace rises from the bar's red line (0.3) to full at 0.1, over 0.08 s up and 0.3 s back | the red line is the stability system's (2026-11-25); 0.1 and the times are **mine**. In the sources the brace comes *before* the impact (engine-target L227–231); this one reacts to the judge, so it cannot anticipate foam |
| **The trunk's fold** | the larger of the turn's weight (the rig's stage reader) and twice the look | `?flows=three` turns on the rig's `turnTrunk: 'into'` (2026-12-01; it was `'lean'`, see below). The key pose's forward hinge comes down to 12°, the drawn trunk is kept within 10° of the physics' lean line on the turn's inside and no further out than that line, and folded at least 10° toward the nose. The stance's own fold by depth stays as it ships when riding straight | the rig's `turnBody` (turn-body research). The trunk stays folded 0.4–0.5 s after the board finishes (sources §8); not modelled |

**The trunk's fold, corrected (2026-12-01).** He rode `?legTwist=braced&flows=three` and said the back arcs to the
opposite side on every turn; asked what looked weird, "The trunk folding". With `'lean'` the fold rule waited for the
stage reader's turn weight, which comes about 0.4 s after the stick, and dropped out in Crouch, whose 0.45 m depth the
reader takes for the tube's crouch. Until then the key pose's fold over the toes stayed on: in a heel-side turn that is
the turn's outside (Regular Crouch, stick +: 10–22° out for the first half second, and 0–19° back toward the tail).
`'into'` (`HumanoidRig` `leanIn` and `keepLeanLine`) starts the rule from the look, keeps it in Crouch, removes the band
on the outside and adds the forward fold. `trunkInto.test.ts` checks both stances, Compress and Crouch, both ways:
from 0.2 s after the stick the trunk is 0–60° into the turn and 9–28° toward the nose. Drawing only.

**The timing, on flat water** (`threeFlow.timing.test.ts`: his address with `flows: 'three'`, `PlaneWater` at 8.5
m/s, the stance from 0.2 s, the full stick from 1.0 s for 1.0 s; s after the stick; roll is the deck's tilt from the
world's vertical):

| stance | look ≥ 0.25 | arm reach ≥ 0.5 | board roll 5° | hand at water ≥ 0.5 | overhead arm ≥ 0.5 | roll 10° | heading 5° |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Compress (both sides) | 0.117 | 0.250 | 0.350 | 0.433 | 0.417 | 0.467 | 0.60–0.63 |
| Crouch (both sides) | 0.117 | 0.250 | 0.333 | 0.333 | 0.367 | 0.450 | 0.600 |

- The arm's reach leads the board's 5° of roll by 0.08–0.10 s, inside the sources' 0.04–0.3 s.
- The head's look leads it by about 0.22 s.
- The overhead arm comes between 5° and 10° of roll.
- In Crouch (0.45 m deep with `deepen`), the hand reaches the water as the rail starts.

The test asserts only that order (the arm and the head before 5° of roll). Flat water is not the Canyon, and the "rail
bites" moment is my proxy.

**The physics identity** (`threeFlow.test.ts`, "leaves the physics identical, frame for frame"):
- On his address on flat water, with Compress and the full stick both ways, every frame of the ride is equal bit for
  bit with the switch on and off. A frame holds the board's position, orientation, velocity and spin, and the body's
  centre, velocity, bank and rate, leg rest, twist and rate, the judge's reserve and attached. So are every controller
  tick's arguments and sent commands.
- The drawn pelvis, trunk, head and feet are identical too. Only the drawn hands differ.
- The byte check and the quick report with the switch on wait for the machine (Part D's controls).

**Not verified in the browser.** Opening the page runs the game, so I have not seen the drawing. The look is his to
judge.

**To serve it** (from the worktree; port 5184 is free of 5177 and 5183):
```
npm --prefix /Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/three-flow run dev -- --port 5184 --strictPort
```
- Canyon, his address, the switch on. Hold R2 for Compress, or the crouch key for Crouch, and turn:
  `http://localhost:5184/?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three`
- The test wave, standing on its face, the switch on (a Compress turn, then a Crouch turn):
  `http://localhost:5184/?testWave=ride&canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three`
- The same without the switch, for the A/B: the first address without `&flows=three`.

## Part C: the movement (his flow 1)

**The design** is in `DESIGN.md`: the flow mapped function by function, C1 against C2, and my recommendation (C1 first,
with C2 as the follow-on).

**The plumbing,** under the switch:
- **The planner.** On the stick's first control tick past `STEER_DEADBAND` (`AttachedRider.flowChoose`, called right
  after that tick's `predictor.tick`), it reads the controller's own inputs on that tick: the `sense` vector, speed, depth,
  rail, tilt, face, and the filter's estimate (`PredictiveController.estimateNow`, read-only).
- **The choice.** `choosePlan` takes the nearest library entry on the stick's side, by Euclidean distance on the
  z-scored features; a tie goes to the earlier entry.
- **The ride.** The plan rides through 3.6x's `PlannedTurn` hook. Its parts are all 0 at τ = 0, so a plan chosen after
  the latch tick rides exactly as the hook latched on that tick.
- **Released** once its 2 s window is over and the stick is back inside the deadband, so the next press chooses again.
  It never overrides a probe's own plan.
- **The library** is JSON data (`src/physics/threeFlowLibrary.json`), checked by `checkPlanLibrary`. It is shipped
  empty. `AttachedRiderOptions.planLibrary` replaces it for tests and probes.

**Tests** (`threeFlow.test.ts`):
- with the shipped empty library the movement is today's, bit for bit (the identity test above);
- a one-entry library rides frame-identical to 3.6x's hook given the same plan, and that ride is not today's;
- no entry on the stick's side, or a plan of zeros, rides as today;
- the chooser picks the nearest, breaks ties by order, and an empty library or a missing feature chooses nothing.

**Not done:** no library is loaded and neither C1 nor C2 is chosen. Both wait for 3.6y's verdict.

## The controls

**The coordinator's two fixes (`c49bb0fb`):**
- **The default snapshot is today's.** `RIDER_SNAPSHOT` keeps its shipped 35 values; the plan's look rides the local
  ride status (`status.ride.look`), set only under the switch, not in the snapshot nor on the wire.
- **Online is fully off.** The rig's `turnLead` and `turnTrunk` are set from the config in force (beside
  `RIG_SWITCHES.trunk`), so an online room, whose overrides clear `flows`, draws as without the switch.

**The results** (final code `6cbdd200` unless named):
- `npx tsc -b` is clean.
- Unit tests: `src/physics/threeFlow` (8, including the physics identity and Part A2's bar), `threeFlow.timing`,
  `plannedTurn` (5), `stabilityGains` (the gain lock, file unchanged), `riderVisualState`, `snapshotTrack`, `ownPose`,
  `RemoteSurferViews`, `armCarr*` all pass; `SurfZoneRunner.test.ts` 45 of 45, `PhysicalMode.test.ts` 127 of 127,
  `OnlinePlay.test.ts` 8 of 8, `RideHud.test.ts` 22 of 22 (`c49bb0fb`).
- **The Canyon byte check, switch off:** snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`, at the reference (on
  `c49bb0fb` before Part A2, and again on `6cbdd200`).
- **The quick report, switch off** (`--jobs 1`, `c49bb0fb`; Part A2 changes nothing off the switch): 26 of 26 rides equal
  to `baseline-quick.json` in every field; 0 regressions.
- **The quick report, switch on** (`&flows=three`, `--jobs 1`, `6cbdd200`): 26 of 26 equal to the baseline in every field
  but the reserve's own (lowest, red, warning, recovery), and 21 of 26 in every field; the raw `f` rows equal the switch-off
  run's in 27 of 27 ride files, the bar's fields aside; 0 regressions (`quickcmp.py`).
- **Canyon Big, switch on:** 252 of 252 rides' rows equal 3.6j's off rows (Part A2).
- **Not run:** the full report (227 rides). It goes with Part D.

## The edits How the Surfer Moves needs (v17, `2e9b8b64`; for the coordinator)

1. **Step 9 (the fall test):** add that the capture point is one of four tests, and that the posture backstop and the
   flight limit can end a ride with room on the bar (flat-water Crouch: reserve 0.355; Part A). Add the 22 `'lost board'`
   separations, all at the end of a light-feet window.
2. **The balance loop section:** one line saying the judge feeds no command, reference or gain, and that the capture
   point reaches the knee-and-arm reflex 0.1 s late (`strategies`).
3. **A new "switch" note** beside option D: "`?flows=three` (3.6z, off by default): his three flows, part 1. The
   reactions are drawn only (arms, head, hand to the water, brace, trunk fold); the planner is in with an empty
   library." This is described as a switch until he accepts it.
4. **The arm carriage mention** (if the page has one): under `?flows=three` the carriage follows the plan's asked lean,
   not the raw stick.
5. **The bar (step 9 or the HUD's mention):** under `?flows=three` the bar is the least of every test's margin (the
   capture point, grip, knees, the posture backstop with the deck's tilt room, the flight), each 0 where its test fires
   (Part A2). As a switch until he accepts it; making it the default moves the stability baseline's "lowest reserve".
6. **Step 9's counts:** every `'lost board'` on Big (22 of 22) is the posture backstop, not MAX_FLIGHT; 76 of 208 Big
   separations and 13 of 24 test-wave falls are the posture backstop, which fires with the body at the 70° bank clamp
   and the feet light on all four probed.

## Where everything is

- Code: `src/physics/threeFlow.ts`, `threeFlowLibrary.json`, `threeFlow.test.ts`, `threeFlow.timing.test.ts`, and the
  edits in `AttachedRider.ts`, `predictiveBalance.ts` (`estimateNow`), `RideSession.ts`, `SurfZoneSimulation.ts`,
  `SurfZoneRunner.ts` (the ride status's `look`, under the switch only), `riderVisualState.ts`, `PhysicalMode.ts`, `main.ts` and
  `scripts/stability-ride.ts`.
- Part A: `judge.py`, which reads `<scratch>/36j`, `<scratch>/review36j` and `<scratch>/36x`, and its output `judge.out`.
- Part A2 and the controls: `a2.py` (the Big rows; `--quick` for the test wave), `quickcmp.py`, `flow-probe.ts`,
  `sub-probe.ts` with `sub-patch.ts`; the rows in `<scratch>/36z/` (`big-three/`, `quick-off/`, `quick-three2/`,
  `sub-*.sub`, `byte-final.txt`), where `<scratch>` is this session's scratchpad.
- The design: `DESIGN.md`.
