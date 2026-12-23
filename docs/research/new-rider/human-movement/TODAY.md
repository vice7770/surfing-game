# Why the drawn surfer looks stiff: today's chain, earlier attempts, first causes

23 December 2026, on the owner's build `0e0ff70da` with the owner's 46 switches. Nothing in the game is changed here.
The owner asked for "real movements" from the clips, "fluidity and human movements instead of the stiff robotic stances".

**Status.** The chain and the earlier attempts are read from the code and the records (sections 1 and 2). Section 3 is measured on
the drawn bones. Sections 4 and 5 were written after it, against the movement library. There is no design here.

## 1. The chain, from the ride to the bones

1. **The ride** gives seven points (pelvis, torso, head, two hands, two feet), a heading, a twist, a weight and a phase, 60 times
   a second: `AttachedRider.renderPoint` (`src/physics/AttachedRider.ts:4416`), written by `writeRiderSnapshot`
   (`src/wave/SurfZoneRunner.ts:193`).
2. **The page** reads them and adds the head's look and the steer (both the plan's asked lean), the clock and the rise
   (`src/game/PhysicalMode.ts:3085-3105`), then the rates of turn, lean and climb (`src/scene/rig/riderMotion.ts`, 0.15 s).
3. **The body** (`src/scene/rig/posedBody.ts:56`) smooths jumps of the points, runs the motion filter (`causeFilter.ts:152`), solves
   the rig (`HumanoidRig.solve`, `src/scene/rig/HumanoidRig.ts:877`) and smooths jumps of the bones (half-life 0.05 s).
4. **The skin** takes the bones as they are (`src/scene/character/SkinnedSurfer.ts`). Only the hair moves by itself.

There are no recorded movements and no noise anywhere. The rig blends still key poses (`stagePoses.ts`) by weights
(`stageBlend.ts`), and bends the result toward the ride's points.

**The rig's switches at this address** (`PhysicalMode.ts:2621-2623, 2714, 2722-2723`): `twistHips: whole`, `turnLead: on`,
`turnTrunk: into`. Not on: `trunk=mass`, `cutbackHand=back`, `snapArms=old`.

### What the ride itself moves

- **Upright and at rest, pelvis, torso and head stand on one straight line** over the middle of the stance, 0.78, 1.05 and 1.38 m
  over the deck (`src/physics/riderPosture.ts:95-102`).
- **It moves as a whole:** a lean and a pitch about the feet, one leg length for both legs, one sideways swing of the upper body
  (35 % of it drawn, `AttachedRider.ts:990, 4531`) and one twist about the body's own line (`:4558`).
- **There is no hip bend, no second knee and no arm of its own.** The hands' places come from `armCarriage.ts` and
  `threeFlow.ts`, which are drawing only.

### Every drawn part

Everything in the "through" column is drawing only, unless the last column says otherwise. "ω" is a follower that eases to its goal
with no overshoot; its lag is about 2/ω s. Line numbers without a file are `HumanoidRig.ts`.

| Part | Driven by | Through | Limits | Drawn only? |
| --- | --- | --- | --- | --- |
| Feet | the stance's two fixed points | none: the soles lie flat (solve, step 4) | the heel lifts past the ankle's reach, 45° at most | the stance is the ride's; the heel is drawn |
| Toes | the foot's direction (`:3619`) | none | never bend | drawn |
| Ankles | what is left between shin and flat sole | the knee and pelvis | dorsiflexion 35°, then the heel | drawn; the ride's ankle torque isn't shown |
| Knees, front and rear | the pelvis' height and the flat feet | two-bone solve; the pole from the key pose (`:3633`, `:3648`) | leg reach | the height is the ride's **one** leg length: both knees bend and stretch together |
| Pelvis height | the ride's leg length: 0.3 m down, in Crouch 65 % of it (`AttachedRider.ts:1176-1177`) | a spring of 12 rad/s with limits on speed and acceleration (`:1193-1217`) | 1.5 m/s down, 2.5 m/s up | **feeds the ride** |
| Pelvis, place | the ride's pelvis point; moved back as the trunk hinges, so the mass stays | motion filter, 0.125 s; `weighBack` (`:3665`) | at most 0.1 m back along the stance, less in a turn | the point is the ride's; the shift is drawn |
| Pelvis, tilt | the trunk's hinge | with the hinge | | drawn |
| Pelvis, turn | the ride's twist, whole; rate of turn (0.12 s lead); the asked lean | ω 2.8; the asked lean by three ω 20 | 45° twist; 14° from the asked lean | the twist feeds the ride |
| Hip bend (the trunk's fold) | **depth**: 16° tall to 50° deep in trim; the asked lean (up to 42° more deep) (`:1388`, `:2159`) | ω 5, then ω 12, 4 rad/s at most | 80° | drawn |
| Spine | the pelvis' and chest's directions (`:2047`) | none: three bones share the bend evenly | one smooth bend, no S and no bend of its own | drawn |
| Chest, turn | rate of turn (0.3 s lead); the asked lean, 0.1 s before the hips | ω 4; three ω 20 | 24° from the asked lean | drawn |
| Lead shoulder | the key pose's drop, 8° (`:1614`) | ω 6 | 22° | drawn |
| Collar bones | the arm's direction (`:2389`) | none | 1/3 of the arm's rise over 30°, 15° forward | drawn |
| Neck | the chest's direction | none | | drawn |
| Head | where the board goes in 0.7 s and the asked lean (`:2559`) | ω 8 | 90° across, 30° up or down; **upright against the world, so it never tips with the body** | drawn |
| Hands and arms, held low | the ride's hand points: the carriage's rest, reach and high places (`src/physics/armCarriage.ts`), the brace and the touch (`threeFlow.ts:100-125`) | rise 0.08 s; hold and return 0.7 s; brace and touch return 0.3 s | trunk bends up to 60° to reach the water | drawn |
| Arms, free | the hand hung at its own knee (`:2426`, `:2497`) | the knee's follower | elbow 115-150° | drawn |
| Arm swing | the shoulder's acceleration (`armSwing.ts`) | a critically damped pendulum, 35 % of it | 15°; **none while the hand counts as reaching down** | drawn |
| Wrists | along the forearm | none | never bend | drawn |
| Fingers | a fixed 12° curl standing | none | never move | drawn |
| Breath | effort (`breathing.ts`) | 16-36 a minute | a fraction of a degree at rest | drawn |

### Three things the table shows

- **One number, depth, sets both knees, both hips, both ankles, the trunk's fold and the relaxed hands** (they hang at the knees).
- **A second number, the asked lean, sets the arms' places, the head, chest and hips, and the fold into the turn.** The parts start in
  order, but within about 0.1-0.2 s, and they all follow the same kind of curve.
- **With both numbers still, nothing asks for any movement** except the breath and what is left of the board's own motion.

## 2. What earlier rounds did

| When | What changed in the drawn body | The owner's words, or the result |
| --- | --- | --- |
| 26-27 September, part B | first posing: knees follow the crouch, head looks ahead, trunk turns into the turn, leading arm points | built |
| 28-30 September, the riding body steps 1-5 | jumps smoothed; map of 20 stances; hinge at the hips; soft elbows and collar bones; arm swing; breath; arms spread when balance goes | built |
| 20-22 October, animation plan, phases 1-4 (`anim-p1` to `anim-p4`) | the motion filter; relaxed hands at the knees; still key poses for every stage; pop-up, paddling, falls. **It cut movement on purpose**: arm swing to 35 % and 15°, board wobble out of the trunk; rule "no unmotivated motion" | before it: "All movements need to be more realistic, right now a bit too random. All stages need proper animation; transitions are not so bad, but the stances are incorrect." |
| October, phase 5 (`anim-p5-plan`) | what only the physics could give (weight along the board, lean before the bite, stretch on the climb) | a plan; only parts were built later |
| 8-9 November, Snap's arms | the arms swing in a held Snap | "the surfer doesn't move the arms" |
| 10 November, the turning body | study of a cutback: the board moved first, the head after it, chest and hips late or never. Switches `turnTrunk`, `turnLead`, `cutbackHand` | "the movement of the surfer is very off"; the trailing hand (`cutbackHand`) is still off |
| 16-17 November, the two-body balance | nothing in the drawing | the owner reported a fluid, human-looking rider with an earlier address (the consult log's words) |
| 17-18 November, arms and trunk in the physics | arms' own carriage (3.5g); a trunk with mass, `trunk=mass` (3.5h) | the carriage is used today; the trunk did nothing in 42 of 60 rides and is off |
| 29 November - 1 December, the three flows (`flows=three`) | arms from the asked lean, a hand at the water, the brace, the look, the trunk's fold | "a bit weird" ("The trunk folding"); then "its arcs the other way aroud stoping all momentum", fixed; "the back stays straight", fixed (42° of fold); "its improving now the posture looks good" |
| 2 December | nothing built after it for the drawn trunk | "the surfer still keeps his back straight instead of leaning inside to cut the wave" |
| 10 December, joints from clips by software | 17 of 33 frames right, 80 % asked | failed: no automatic joint numbers from the clips |

**What must not come back:** random or unexplained motion (October); a trunk that folds away from the turn (1 December); arm
swing at full size, which was cut in October; joint angles read by software from the clips. The three physics studies of late
September (angulation, body lean, change of rail) found nothing for the drawing to fix.

**The two wishes pull apart.** In October movement was taken out because it looked random. Now the surfer looks stiff. What fits
both is movement with a reason the player can see: the board, the wave, the button, the balance.

## 3. The numbers, off the drawn bones

**How.** One Canyon sea (big, seed 1), waves 6, 9 and 11, 16 scripted surfers on each, the owner's 46 switches: 48 rides, stored 60
times a second and played through the page's own drawing on the first surfer's skeleton (`tools/record-rides.ts`, `draw-rides.ts`,
`analyse.mjs`). Every number is the median of the waves.

- **A button's effect** is a surfer against a twin on the same wave who does the same up to that button. So what the wave and the board
  do anyway is taken out. Times are in ms after the button, good to about 20 ms. Start is 10 % of the way, end is within 10 % for good.
- **The replay is the game.** A film of the game at an address with the same rig switches shows the same pose in a held Compress,
  from the same angle.
- **All these surfers fell after 4 to 7 s.** Going straight they run out of the wave (10 m/s at 1.5 s, 4.5 m/s at 5 s). So letting go
  of L2 and R2 at 5 s is measured on two waves, on a slow board.

### 3.1 The trunk leans back over the tail, then swings to the front

This is the largest thing on the pictures, and it was not in the first reading.

- **Going straight, the trunk leans about 36° toward the tail** (middle of each ride from 1.5 to 5 s: Normal 36-37°, Crouch 26-41°,
  Compress 36-48°), the rear arm straight and down. The ride's own body leans 8-14° back over the same time.
- **The cause is the rear hand.** At rest the ride asks for it at 60-70 cm over the deck and 80 cm behind the middle. The arm can't
  reach that, so the rig bends the trunk to it (`bendToReach`, `HumanoidRig.ts:2239`). With only that rule taken out, the trunk
  leans 5-7° forward in the same Normal rides.
- **With the stick out, a second rule folds the trunk toward the nose** (`keepLeanLine`, `:2159`). Its share follows the stick on a
  straight ramp (`leanIn`, `:1424`), all of it in 0.15 s. So the trunk goes from 27° back to 30° forward in **0.15 s** (wave 11), at up
  to 845° a second at the middle of the three waves, before the board has rolled.
- **Each rule does its half.** Without the bend to the hand, the trunk goes only from 9° to 38° forward in that time. Without the turn's
  fold, it stays back until the hand is let go, 0.15 s later. The fold at the end, about 40°, is not the fault: the way there is.

### 3.2 Are the arms locked to the board?

**Not to the board, but they are locked.** The picture `arms.png` shows one ride.

| Straight ahead, median of the rides | Front hand | Rear hand |
| --- | --- | --- |
| Time it counts as reaching down, so the relaxed arm, the swing and the pointing are off | 49 % | **99 %** |
| Time it is wholly free | 9 % | 0 % |
| How far it strays from its mean place on the board / against the chest | 9 / 6 cm | 8 / 5 cm |
| How far it is drawn from where the ride asks for it | 42 cm | 16 cm |
| Elbow over 2 s of holding | 18° | **0.1°** |

- **In a held left turn the ride asks for the rear hand at 130 cm** over the deck. It is drawn at **64-67 cm**. The raised rear arm is
  never seen: above the hips the hand counts as free, and the relaxed hand at the knee takes its place (`freeArm`, `:2426`).

### 3.3 When each part starts, is fastest and stops

Start / fastest / end in ms after the button.

| Part | R2 down | R2 let go | L2 down | L2 let go | Stick right | Stick left |
| --- | --- | --- | --- | --- | --- | --- |
| Pelvis height | 267 / 483 / 683 | 233 / 400 / 733 | 233 / 400 / 567 | 183 / 300 / 483 | small | small |
| Front knee | 250 / 383 / 650 | 250 / 467 / 733 | 233 / 317 / 517 | 200 / 333 / 617 | 150 / 233 / 633 | 133 / 267 / 533 |
| Rear knee | 217 / 467 / 600 | 250 / 450 / 817 | 217 / 367 / 583 | 200 / 283 / 617 | 133 / 300 / 667 | 117 / 167 / 867 |
| Front hip | 283 / 450 / 817 | 267 / 517 / 817 | 267 / 383 / 833 | 217 / 367 / 667 | 200 / 83 / 833 | 167 / 183 / 817 |
| Rear hip | 283 / 517 / 750 | 283 / 450 / 817 | 233 / 467 / 633 | 217 / 400 / 700 | 50 / 167 / 667 | 83 / 183 / 600 |
| Trunk toward the toes | 383 / 600 / 933 | 333 / 583 / 850 | 333 / 533 / 817 | 300 / 450 / 817 | not clean | 83 / 167 / 667 |
| Trunk toward the nose | small | 400 / 617 / 767 | not clean | 433 / 550 / 1017 | **50 / 83 / 200** | **50 / 83 / 283** |
| Chest turn | 283 / 433 / 1050 | 250 / 400 / 1017 | 467 / 717 / 1217 | 233 / 933 / 1017 | 50 / 83 / 717 | not clean |
| Head turn | under 2° | 4° | 1° | 3° | 150 / 317 / 533 | not clean |
| Front hand, on the board | 267 / 450 / 800 | 333 / 533 / 783 | 283 / 783 / 1067 | 283 / 517 / 567 | 317 / 83 / 683 | 133 / 83 / 600 |
| Rear hand, on the board | 200 / 533 / 717 | 200 / 383 / 750 | 183 / 783 / 883 | 150 / 217 / 583 | 83 / 83 / 800 | 83 / 83 / 633 |
| The board's roll | - | - | - | - | 217 / 333 / 783 | 217 / 333 / 783 |

"Not clean": the part wobbles or goes there and back, so it has no single start. An end of 1017 or more means it was still moving when
the reading stopped. Fastest before start means a jerk first, and the real way after it.

| Other moves | What happens |
| --- | --- |
| Standing up, from the pop-up press | front hand 433 / 1017 / 1833, rear hand 883 / 1433 / 2117, pelvis height 283 / 967 / 1967, front ankle 800 / 867 / 1667 |
| Snap, right | trunk 67 / 200 / 683, head 183 / 450 / 733, knees 233-250 / 383-467 / 650-683, front hand 283 / 550 / 683, board's roll 283 / 750 / 817 |
| Stick and R2 let go, right | head 150 / 200 / 667, knees 683 / 783-983 / 1067-1217, front hand 583 / 883 / 1017 |
| Stick back with R2 held | board's roll 467-500 / 650 / 867-967; head 233 / 567 / 783 (right), 500 / 817 / 1217 (left); most other parts start 0.45-1.0 s after and are still moving at 1.2 s, where the reading ends |

**What it shows**

- **Going down and up is one movement.** Both knees, both hips, both ankles and the pelvis start within 0.1 s of each
  other.
- **Going down, the head doesn't take part**: 1° or less.
- **In a turn the trunk goes first and the head after it**, by about 0.1 s. The trunk and hands move before the board rolls.
- **Going down, nothing passes its end by much**: pelvis 0-1 %, knees 1-4 %, hips 1-9 %, ankles 8-14 %. There is no give at the bottom.

### 3.4 How much moves in a held stance

From 3 to 5 s after the stand. "Range" is the whole way over two seconds, mostly a slow drift as the nose rises. "Small" is what is
left without the drift: the living part.

| Part | Normal: range / small | Crouch | Compress |
| --- | --- | --- | --- |
| Pelvis height, cm | 0.7 / 0.1 | 1.1 / 0.2 | 0.6 / 0.1 |
| Front knee, ° | 10.3 / 1.1 | 4.8 / 0.7 | 3.3 / 0.4 |
| Rear knee, ° | 11.0 / 1.5 | 7.8 / 1.4 | 4.9 / 0.6 |
| Chest turn, ° | 2.7 / 0.2 | 4.8 / 0.4 | 6.8 / 0.5 |
| Head turn, ° | 3.1 / 0.3 | 0.3 / 0.1 | 0.7 / 0.1 |
| Trunk toward the nose, ° | 2.2 / 0.5 | 11.8 / 1.1 | 8.7 / 0.6 |
| Front hand against the chest, cm | 5.5 / 0.7 | 7.9 / 0.8 | 7.4 / 0.6 |
| Rear hand against the chest, cm | 4.9 / 0.3 | 3.9 / 0.6 | 2.6 / 0.3 |
| Rear elbow, ° | 0.1 / 0.0 | 0.1 / 0.0 | 0.1 / 0.0 |

So a held stance is close to a still picture: a hand moves 3 to 8 mm about its place, the pelvis 1 to 2 mm.

### 3.5 What looks wrong on the pictures

1. Straight ahead the surfer hangs back over the tail with straight arms, like a scarecrow. The face looks level at the nose, but the
   chin sits behind the raised front shoulder.
2. In the first 0.15 s of a turn the whole trunk flips from back to front.
3. In the right turn both hands hang together between the knees. In the left turn the rear hand is held in front of the chest. No arm
   goes up or back.
4. Down and up is one picture folded: the arms and head keep their shape while the legs bend and the trunk tips over the toes.
5. The holds are frozen.

### 3.6 What the first reading got right and wrong

- **Right:** holds are still; one number moves the whole lower body; no overshoot; the raised rear arm is never drawn.
- **Too weak:** the resting hand under the hips does more than turn off the swing. It pulls the trunk over the tail.
- **Wrong:** "the parts start in order" in a turn. The trunk leads and the head follows.

## 4. Against the movement library's 13 rules

The rules are those of `MOVES.md` on `claude/human-movement-library` (fb891aad4). File lines: R = `src/scene/rig/HumanoidRig.ts`,
A = `src/physics/AttachedRider.ts`, C = `src/physics/armCarriage.ts`.

| Rule | What our surfer does | How far off | Where it is decided |
| --- | --- | --- | --- |
| 1. The two arms never do the same thing in a turn | both low: 46-62 cm (front), 62-67 cm (rear) over the deck in a held turn | **far**: the ride asks the rear hand up to 129 cm (left), the drawing keeps it at 67 | R:2426 `freeArm` |
| 2. The arms have their own clock | R2 down: front hand 267 / 450 / 800 ms, pelvis 267 / 483 / 683 | **far**: tied to the crouch | A:4431 (hands from the ride's points), R:2426 |
| 3. Eyes first, the head level | level (nod under 1° in a hold); in a right turn the head starts at 150 ms, the trunk at 50 | level: **good**. Order: **the wrong way round**, by 0.1 s | R:2559 `lookWhereGoing`; its follow is `gazeFollow`, R:271 |
| 4. Parts start one after another, 0.05-0.3 s apart | going down, legs and pelvis all start within 0.1 s; in a turn, trunk and both hands peak on the same picture (83 ms) | **far** in a turn; the library gives no gap for the legs going down | A:1213-1216 (one leg length); R:1424 (one ramp from the stick) |
| 5. Trunk and legs are two things | R2 down: legs start at 217-283 ms, trunk toward the toes at 383, both one way | **half**: later, but one fixed fold for each depth | R:1384-1432 (hinge by depth) |
| 6. The two legs are never bent alike | knees in a held turn: front 59-68°, rear 64-69° | **far**: 1-5° apart; the library has no safe number of degrees | A:1213-1216 (one leg length), R:3633 `kneePole` |
| 7. Feet stay, hips and shoulders slide opposite ways | feet stay; the pelvis moves 2 cm or less along the board going down or into a turn | feet **good**; hips **missing** | the ride's pelvis, A:4431 |
| 8. Low first, then open through the exit | low is there if R2 is held; after letting go, the pelvis rises only at 667-750 ms, after the board starts back | **half**: depends on the player; opens late | A:1213-1216, `comeUp` A:1225 |
| 9. Quick, hold, quick: 0.2-0.4 s | pelvis, start to end: down 0.33-0.42 s, up 0.30-0.50 s; the turn's trunk 0.15-0.23 s | **near** for the legs, though up is not quicker with R2; trunk **too quick** | A:1213-1216, R:1424 |
| 10. Tall is a moment, not a rest | Normal is a tall still stance for as long as nothing is pressed | **far**, but it is the player's choice | the held stances |
| 11. Body and board don't finish together | stick out: the board's roll ends at 783 ms, trunk toward the nose 200-283, hands 600-800 | **near** in order; the arms are not widest on arrival | R:1424, R:2426 |
| 12. Between movements the hands live low and forward | front hand 91-96 cm high, 3-17 cm ahead of the middle; rear hand 75 cm, 69-76 cm **behind** it | **far** for the rear hand | C `ARM_REST`, A:4471 |
| 13. Stillness is real, no constant wobble | Normal from 3 to 5 s: hands 3-7 mm, pelvis 1 mm about their place | **not a fault by itself**. The fault is that nothing else ever comes | - |

**Movement 3 (down and up).** In clip 9, down takes 0.33 s and up 0.27 s. Ours takes 0.42 and 0.50 s with R2, 0.33 and 0.30 s with L2, plus
0.18-0.27 s before the pelvis starts. Real arms come down with the hips and open wide on arrival. Ours do neither on their own.

**Movement 4 (the bottom turn).** Real order: head, front hand, rear arm, weight, then the board's edge, over about 0.16 s. Ours: trunk
and hands at 50-133 ms together (the front hand in a right turn at 317), head at 150 in a right turn, board at 217. A real trunk folds 45-55° or more; ours tilts 43-61°. So the depth is right,
and the order, the speed and the rear arm are wrong. On the way out the real trunk opens first and the rear leg last. Ours: both
knees at 683-733 ms, together.

**Compared with care.** The library's seconds come mostly from clips whose speed is assumed normal, and its angles are read from pictures. Our
times start at the button. Its times start at the first movement.

## 5. The drawn layer alone, or the ride too?

**From the code.** Nothing in `src/physics` or `src/wave` imports the drawing. The rig reads the ride's points and gives nothing back.
So a change in `HumanoidRig.ts` can't change the ride. **`armCarriage.ts` is nearly as safe.** Its places are added only to the hand that is
drawn (A:4463), and the arm that has weight doesn't move. But the test of whether the body fits in the tube reads those drawn hands
(`src/wave/SurfZoneRunner.ts:1037`). In that file the answer goes only into what the page is told, not back into the ride. So
moving the resting hand there should keep the ride, but it can change what the game says about a tube. The same move made in the rig can't.

| Drawn layer alone (in the rig): the ride stays the same to the bit | Needs the ride |
| --- | --- |
| the trunk's bend to the rear hand, and the swing into a turn (how fast, in what order) | how soon and how fast the body sinks and rises |
| where both hands rest, the raised rear arm, the arms' own clock | the two legs carrying weight differently: there is one leg length |
| the head before the trunk; chest and spine apart from the legs | the weight sliding along the board as the hips go back |
| wrists, fingers, small give at the end of a movement | when the body starts to lean, and how fast |
| the knees' direction and the heel, with the feet kept where they are | where the feet stand, and a step |
| the hips a little off the ride's place, as far as both legs still reach | how long standing up takes |

- **The limit.** The drawn body can move away from the ride's body only so far before the surfer looks out of balance. This is not measured.
- **The proof to ask for:** the same rides with the change on and off, every stored number equal. It was not run here, because nothing was
  changed.
