# Why the drawn surfer looks stiff: today's chain, earlier attempts, first causes

23 December 2026, on the owner's build `0e0ff70da` with the owner's 46 switches. Nothing in the game is changed here.
The owner asked for "real movements" from the clips, "fluidity and human movements instead of the stiff robotic stances".

**Status.** Parts 1 and 2 are read from the code and the records. Part 3 (the numbers), part 4 (the pictures) and part 5 (the
proposal) wait for the rides, so every cause in this file is a **reading, not yet a measurement**.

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

## 3. First causes, from reading only

1. **Holding a stance is a still picture.** The key poses don't move, and nothing shifts weight, gives at one knee or works an arm
   while a button is held.
2. **Many parts run on one number**, so they start and stop together.
3. **The arms may be locked to the board.** At rest the carriage puts the hand at 0.60 m over the deck, under the hips (0.78 m).
   The rig then counts it as reaching down and turns off the relaxed arm, the swing and the pointing (`1 - reaching`, solve step 5).
   When the rear arm is raised above the hips the opposite happens: the relaxed hand at the knee may overwrite it, so the raised arm
   may never be drawn. **This needs the measurement most.**
4. **Every curve is the same**: eased, no overshoot, no follow-through, no wind-up before a move.
5. **The spine is one bend, the head stands upright against the world, and wrists, fingers and toes never move.**
6. **From the physics, so not for a drawn layer:** how fast the body leans, when the legs start, one leg length for two legs, the
   time of the pop-up.

## 4. How it will be measured

Two scripts in `tools/`, written but not run yet:

- `record-rides.ts`: seven scripted surfers (`scripts.ts`) on one Canyon sea, taking off as in the stability report; it stores
  what the page draws from, 60 times a second.
- `draw-rides.ts`: plays them through the page's own drawing on the first surfer's skeleton and stores the **drawn bones after
  everything**, with the rig's `reaching`, alarm and weights beside them for the causes.
