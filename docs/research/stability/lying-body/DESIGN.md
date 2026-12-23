# The lying body: what is stiff today, and the design

*Part 1 was handed in on 23 December 2026 at 16:00 UTC. The coordinator read it, checked it against the code and the rows, and
changed it the same day; the changes are worked in and marked **[changed]**. Nothing described under "The design" is in the
game until its step says so.*

The owner's words: "can we also work on the paddling needs to be more realistic and also needs more animation. I would also
like the laying down to share the physics of the surf so it becomes more smoth."

![Side view: what gives way today and what would](lying-side.svg)

## Where the order didn't hold

1. **A giving body doesn't make lying smoother.** Lying is already as smooth as standing. Springs with the standing legs' law,
   run one way over the recorded board motion of two seas, made the usual steps of chest and head 0 to 35 % larger; softer or
   better damped springs did not help. What the give adds is movement: the chest shifts 1 to 2 cm against the board. The jumps
   come from getting up and from losing the deck.
2. **The paddling trim is mostly weight, not volume.** From 28 to 40 L the paddling angle goes from 10.9° to 10.5°. Real leg
   weights with the body 10 cm forward give 4.9° on today's board.
3. **The sources disagree on the angle.** A flume study measured 12.3 ± 2.3° nose up (Nessler et al. 2019, 12 surfers), so
   today's 10.9° fits it. Side-view clips show the board near level. The aim is the clips.
4. **The board's roll is half a cycle off:** today it leans toward the pulling arm; in clip 32 toward the arm over the water.

## Measured today

The Canyon, Medium and Big, three seas each, the owner's address; today's body only. The change of the head's speed in one
sixtieth of a second, m/s (`tools/read/six.mjs` has board, pelvis and chest, the acceleration's change and the turn rates):

| | worst 1 in 100 | largest |
|---|---|---|
| lying still | 0.06 | 0.18 |
| cruising / sprinting | 0.11 / 0.11 | 0.27 / 0.24 |
| turning while paddling | 0.10 | 0.15 |
| last strokes | 0.16 | 0.35 |
| white water, paddling | 0.18 | **14.0** |
| push | **1.74** | 9.4 |
| landing | **0.99** | 6.5 |
| first second standing | 0.25 | 0.57 |
| standing, 1 to 5 s | 0.11 | 2.46 |

Where the largest steps come from (`src/physics/AttachedRider.ts`, lines at `090ea458f`):

- **The stiff body tears off the deck.** `projectHold` (8197) caps the load at 4 body weights. The hold let go in 19 of 24
  pushes (at least five 4 ms steps each; 24 of 32 in the coordinator's count). The body then drifts, up to 14 cm in the push
  and 20 cm in white water.
- **Then it is put back in one step.** Line 7857 gives it the board's lean at once (the 14 m/s); line 4142 places the parts
  from the board, not from where the body is. At push to landing the head's jump follows that place error (r = 0.99, 50 pop-ups).
- **Line 4085 drops the hips' sliding speed.** The light board takes it: a kick of 0.2 to 0.37 m/s. Keeping the speed cuts it
  to 0.04.
- **Landing to standing:** the ankles meet the whole lean at once, 435 N·m on flat water.
- Taking out only the last two kicks did not help on waves: 12 stands against 13, 4 up at 5 s against 8 (40 rides each).

Flat water today: rest 6.4°, nose 3 cm out; cruise 5.8 km/h, 10.9°, nose 16 cm, roll 18° rail to rail, surge 0.29 m/s;
sprint 7.5 km/h, 11.3°, nose 20 cm, roll 10°, surge 0.37 m/s.

## The design

**One body, one state.** The seven parts keep their own places and speeds from lying to standing. They are solved together with
the board, as the standing body is: 6 unknowns for the board and 6 for the body.

| Freedom | How it is held |
|---|---|
| Hips up and down | flesh, about 8 Hz, can only push |
| Hips along and across | grip and muscle with a force limit; the board feels the push back |
| Waist, lift | back muscles by the legs' law (2.6 Hz, damping 0.35); chest 15 to 26°, lower in the sprint |
| Waist, turn | the shoulders turn 10 to 15° on the board |
| Legs at the hip | trail and answer the water |

The head rides on the chest and the neck keeps it level. The hands act on the shoulders through arms with a force limit. The
8 Hz comes from studies of people lying down (7.3 to 10.4 Hz, read in summaries only); the waist's stiffness is a modelling value.

**Every lying state uses this body [changed]:** lying, paddling, the push and the landing; lying down again from standing
(`recover`), which counts as much as getting up; the climb onto the board; the duck-dive; turning round with one arm; being
knocked off. **Nothing is ever placed:** a body that slips stays where it is and is pulled back by force.

**Getting up [changed, as built].** One path from lying to a low crouch, through the moments of the clips (`RISE`):

| After the pop | What |
|---|---|
| 0.25 s | both hands on the rails by the lower ribs, 0.46 m apart |
| 0.5 s | arms straight, the hips still down |
| 0.78, 0.88 s | the back foot, then the front foot under the hips |
| 1.08 s | a low crouch over the feet (the weight 0.475 m up, 5 cm ahead of the feet's middle), the hands still on the deck |
| until 1.20 s | the hands let go and the balance on the feet begins |

- It asks 0.77 to 1.14 of the weight and 1.0 m/s² along the board. The two older pieces asked 0.52 to 1.46 and 3.8, and threw the
  weight 30 cm forward and back.
- **The trunk aims at level across, in space, from the pop on** (`LEVEL`), not at the deck. Rolling with the deck, the body took
  the board's roll with it into the landing (12 to 16°, 2 rad/s), more than the feet can stop. Now the hands and feet press the
  board flat under a body that stays where it is.
- **The hands let go on a condition, not at a clock** (`HANDS_FREE`): heading sideways under 3 cm, along between 17 cm behind and
  21 cm ahead of the feet's middle, up and down under 0.05 m/s; at 1.20 s at the latest. Heading is the place plus the speed over
  sqrt(g / height), against the push the body feels.
- The standing body starts then, from the place, speed and lean the body really has. The ankles are at full strength from the
  first moment and start with the torque already carried.
- **Crouch already held as the feet take over** goes straight to Crouch's height (`LOW_RISE`), by the law of `?standRise=low`.

**Lying down again [as built]** (`DOWN`), in the clip's order: one hand on the rail, the other 0.1 s later, the squat, the legs back,
the chest last. 0.6 s from a low riding crouch, as in the clip (0.25 to 1.7 of the weight on the deck), 0.83 s from standing tall:
in 0.6 s from there the body would have to drop at 1.4 g, faster than it can fall.

**The stroke.** 1.35 s a cycle cruising, about 0.7 s in the last strokes, 60 % in the water. The path bends: about 0.4 m deep,
elbow 100 to 105°, out at the hip, no creeping forward under water. The last recovery is with both arms. In white water the
stroke stops and the hands go to the rails. `paddleStroke` keeps its six meanings. The hand's area is fitted so that today's
5.8 and 7.5 km/h stay within 5 % **[changed]**; if hand and forearm come out larger than a real arm's, the work stops there and
that is reported.

**The board's roll. [changed]** `STROKE_ROLL` goes, and no rule names the board's roll. What counts as the surfer's will is what the
clips show, in the stroke's own time: the shoulders' turn on the board (10 to 15°, the shoulder over the water up) and the sway
of head and chest (3 to 8 cm once a cycle). The trunk aims at level in space, not at an angle on the deck; the light board rocks
under it. The hips' levelling stays (without it the board is close to capsizing) and may look ahead, since the arm's weight is
known ahead. Tried on flat water with today's stiff body (phase 0 = the hand takes hold; clip 0.66 to 0.86):

| No roll rule | cruise | sprint |
|---|---|---|
| hands' force only | 0.76, ±3.6° | 0.18, ±3° (wrong side) |
| plus the arms' weight | about 0.03, ±7 to 8° | 0.27, ±2 to 4° |
| hands plus a 12° shoulder turn | 0.51, ±4.4° | 0.89, ±6° |

No try passes yet. Added as arrows the three causes give 4.6° at 0.86 in the sprint but 5.5° at 0.17 cruising; the shoulders
about 0.2 of a cycle later would bring the cruise round.

**Who leads:** the physics leads chest lift, shoulder turn, hips and hands. The drawing reads them and adds elbow, wrist,
fingers and gaze.

**Trim, behind its own value [changed].** Real leg weights (20 % each, today 10 %) in the lying body only, the centre's place
and speed carried over exactly at the feet's landing, and weight that moves with what the surfer does. Computed on flat water with
a stiff body: rest 3 cm back 4.8° and the nose 1 cm out; cruise 10 cm forward 4.9° and 4 cm; sprint 10 cm forward 5.7° and 7.5 cm.

**What stays scripted:** the hands' path and rhythm, the shoulder turn's and the sway's target, the timing of getting up (the
surfer's will); keeping the line; the hips' levelling. The standing body's law and masses are not touched.

**The board's volume stays at 25.75 L [settled].** At rest with real leg weights, 5 cm forward: 32 L 2.7° with the nose 1.3 cm
under, 36 L 4.0° and 2.6 cm out, 40 L 4.9° and 5.4 cm out. None lies level with the nose out.

**Closed attempts it touches.** 3.9i tried 12 cm forward on flat water only. 3.9m (a bigger board) is not used.

## What it should do to the ride

Today's stiff body 12 cm forward on the same 20 waves from three starts (60 rides each): 29 stands against 21, none lost,
0.43 m/s faster at the stand where both stood (median; from 0.75 slower to 1.52 faster), no falls in the push or landing against 3.
But 13 were up at 5 s against 15, and in 8 of 21 pairs the ride ended 0.3 to 0.8 s sooner. These riders hold nothing after standing.

## The switches [changed]

- `?lying=body`: steps 1 to 3. Off by default, pinned off online, off the same to the bit.
- The weight and trim of step 4 get their own value. Before it is built, four of the eight shorter rides are traced beside their
  pairs to find out why.

## The steps, each with a stop

Every step ends with the stability report's quick run and pairs on the same waves. Cost: at most 0.2 ms a step more than today
for the one surfer.

1. **Getting up, lying down again and holding on.** Passes when
   - no part ever moves further in a tick than its own speed explains (1 cm at most);
   - the head's step in push and landing is at most 0.25 m/s (worst 1 in 100), and at most 0.25 in the three ticks around a
     change of phase;
   - on the 60 starts no stand is lost, and falls in the first two seconds after the stand don't rise;
   - the quick report shows no regression that isn't explained.
   Handed in with those numbers, a strip of three pop-ups from the side (every second picture, today beside new), and the
   readings the drawing gets from the new body, with units and signs.
2. **Lying freedoms and roll.** Passes at phase 0.66 to 0.86, ±5 to 10° cruising and ±8 to 14° sprinting, with no rule for the
   board's roll. If it fails, it stops there.
3. **Stroke and speed.**
4. **Weight and trim** (its own value), then catching, then the full report.

## What the drawing reads

`AttachedRider.lyingPose` (only with `?lying=body`; undefined standing, off the board and without the switch), once a frame, in
every phase from the pop's push to the landing, lying, climbing on and lying down again. Metres and radians. On the board: x toward
its left rail, y up from the deck, z toward the nose.

| Reading | Unit | Sign and meaning |
|---|---|---|
| `chest`, `chestLift` | m | the chest's middle over the deck; how far that is above lying flat (0 lying; about 0.17 with the arms straight; 0.44 in the crouch) |
| `hips` | m | the hips' middle [x, y, z]; lying [0, 0.10, -0.52] |
| `roll` | rad | the trunk against the deck, + with its left side up |
| `pitch` | rad | the trunk against the deck, + with the head end up |
| `bank` | rad | the trunk against level water, + with its left side up |
| `turn` | rad | the shoulders' turn on the board, + the left one toward the tail. 0 until step 2 |
| `leftHand`, `rightHand` | 0 to 1 | the hand is on the board |
| `leftCarries`, `rightCarries` | body weights | what that hand carries |
| `rise` | s | time since the pop while getting up; -1 otherwise |

The drawn points (`renderPoint`: hips, chest, head, two hands, two lower legs) come from the same body, so chest, hips and head
need no reading of their own; the hands' points go from the stroke to the rails in 0.25 s, stay on them until the surfer stands, and are drawn off them over the 0.3 s after.
`paddleStroke` keeps its six meanings. The moments of the way up (`rise`): hands on the rails 0.25, arms straight 0.5 with the hips
down, back foot under 0.78, front foot under 0.88, the crouch reached at 1.08, hands off and standing between then and 1.20.

## Not checked

The two-way solve, its stability and its cost; anything in the page; any turn on a wave. White water is thin: 14 rides met it in
the last four seas and 4 of them fell. Two of the six seas (seed 1) were stopped early. The roll tries used a guessed trunk weight.
