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
| 0.92 to 1.17 s, 0.95 in the middle | the hands leave the deck when they stop carrying (`HANDS_RISE`) and hang ahead of the knees |
| 1.08 s | a low crouch over the feet (the weight 0.475 m up, 5 cm ahead of the feet's middle), the trunk nearly flat (`LOW_TRUNK`) |
| 1.12 to 1.20 s | the balance on the feet begins; the trunk comes up with the rest of the body |

- It asks 0.77 to 1.14 of the weight and 1.0 m/s² along the board. The two older pieces asked 0.52 to 1.46 and 3.8, and threw the
  weight 30 cm forward and back.
- **The trunk aims at level across, in space, from the pop on** (`LEVEL`), not at the deck. Rolling with the deck, the body took
  the board's roll with it into the landing (12 to 16°, 2 rad/s), more than the feet can stop. Now the hands and feet press the
  board flat under a body that stays where it is.
- **The chest goes over the hands** (`OVER_HANDS`): from 0.15 to 0.68 s, while the hands carry the weight, the body is 16 cm further
  forward, there and back as fast as the hips shift. Today's push brings the body's middle 27 to 30 cm ahead of the feet's middle by
  0.6 s; without this the new one was at 8 to 9 cm, the nose rose and a slow board stopped.
- **The balance on the feet begins on a condition, not at a clock** (`HANDS_FREE`): from 1.12 s, heading sideways under 3 cm, along between 17 cm behind and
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

## Steps 1 and 2 together, measured

The version of commit 16d994e7a: the body, the stroke and the told height. Same four Canyon seas as below (medium and big, seeds 2 and 3), today's body beside the
new one in the same water, outside the page. The tables further down were ridden with step 1 alone and are kept for how it got here.

**Off is off.** Without the switch the ride is today's game to the bit: this version beside its own starting point (57acf43c9) on still and running water (9,703 rows) and through the
changes of phase (10,140 rows), every reading the same but one group: the parts' own speeds, which only this version can read. The merge of the owner's build (447e33803)
is not compared this way yet.

**Straight starts** (stick in the middle, nothing held), 60 starts:

| | today | new |
|---|---|---|
| wave caught, pop-up begun | 24 | 27 |
| fell getting up | 3 | 0 |
| both stand (20): down before 2 s | 1 | 0 |
| down before 5 s, of the same 20 | 6 | 5 |
| only one stands | 1 | 7, of which 4 down before 2 s |
| down getting up or within 2 s of standing, of all pop-ups | 4 of 24 | 4 of 27 |

- **The four falls of step 1 are gone.** Three of those starts now stay up for 5 s or more (medium 2 wave 5, medium 3 wave 3, big 3 wave 3): with the new stroke the surfer stands 0.3
  to 0.6 s sooner on them. The told height has no part in it. The fourth (big 3 wave 1, 12 m in) is no longer caught: the board drifts 0.5 m further toward the wave
  while waiting and the crest passes under it at 5.0 m/s. That is a stand lost, and goes to step 3.
- **The four early falls left** are on waves today's surfer never pops on (3) or falls on getting up (1). Two are on one wave that passes under the board (big 2 wave 3:
  5.6 and 6.0 m/s at the stand, 0.7 and 1.3 m ahead of the crest, the board slides back over it, nose up to 57 and 40°).
- The starts in between (4, 8, 16 and 20 m nearer, 96 rides) are still to come.

**Stick over from the stand on, for 2.5 s**, 240 starts, 80 each with nothing, L2 and R2 held. Nose toward the stick, new minus today, for the 28 pairs a stance (14 starts) where
both stand and are still up:

| held | after 1.0 s: middle (average) | after 1.5 s | after 2.0 s | down before 2 s, today and new |
|---|---|---|---|---|
| nothing | -0.6° (-1.9) | +1.2° (+1.1) | +2.6° (+1.8) | 6, 0 |
| L2 | +0.8° (-1.6) | +6.5° (+6.1) | +9.4° (+10.7) | 9, 2 |
| R2 | -0.7° (-3.5) | +0.9° (0.0) | +1.2° (-1.1) | 2, 1 |

The line was no more than 1° behind in the middle, in every stance, and no more early falls: met. Speed after 2 s 7.9 m/s, today 7.7.

- **R2's average after 1.0 s** comes from one ride. Medium 2 wave 5, 12 m in, left: today's board stands at 6.8 m/s in white water, turns 15° the wrong way, then whirls through 104° in
  half a second and is down 0.05 s later; the new one rides on at 8 m/s. That is 69° behind and 2.6 of the 3.5°. Three more pairs are over 5° behind (9, 7 and 6°), with both boards at the
  same speed or the new one faster; one of them is ahead by 1.5 s, one within 2° by 2.0 s, one (medium 2 wave 1) stays 13° behind. Without the four the average is -0.1° (23 pairs).
- **All 240 starts:** today 102 pop-ups, 12 falls getting up and 18 within 2 s of standing; new 114, none and 15. Of the 15, 12 are big 2 wave 3 again, which passes under the board.

**3 against 17 early falls is a few starts' work: read it as "no worse", not as "falls less".** The 84 pairs come from 14 different starts on 9 waves, each ridden six times (three stances, two
sides), and 7 of those starts hold all 17 of today's falls, two or three each. Counted once each, falls within 2 s of standing:

| | fewer than today | more | as many | one-sided chance of that by luck |
|---|---|---|---|---|
| by start (14) | 7 | 1 | 6 | 0.035 |
| by wave (9) | 5 | 1 | 3 | 0.11 |

The one with more is big 2 wave 4, 12 m in (2, then 3). The nose toward the stick, the middle of the 14 starts: +0.5° after 1.0 s, +1.8° after 1.5 s and +3.8° after 2.0 s; ahead on 8, 10 and 9 of them.
Medium 2 wave 5, 12 m in, is 24 to 35° behind only because today's board whirls round there in the white water; it stays in the count and is no loss of turn.

**Smoothness**, the head's step in speed, m/s a tick, 24 pop-ups today and 27 new, each landing counted once (1 in 100, and the worst; the line is 0.25):

| | today | new |
|---|---|---|
| in the push | 0.20, 0.53 | 0.11, 0.16 |
| in the landing | 0.74, 1.89 | 0.26, 0.29 |
| in the three ticks around a change of phase | 0.88, 1.17 | 0.14, 0.15 |

(An earlier version of this table said 60 and 87 pop-ups. Rides of one wave from one place are the same to the bit until the surfer stands, whatever is held after, so most of those were copies.)

The worst steps in the landing are two drops down a steep face (medium 3 wave 2, big 3 wave 1), 0.23 s before the stand: board and surfer fall freely for 0.05 s, which alone is 0.16 a tick,
while the trunk tips forward. Nothing happens at the hand-over itself.

**The landing after clip 52** (the low trunk and the hands that hang before they rise; commits ac7c52459, c7fab89d4 and afa38d037) is counted on two of the four seas so far, big 2 and medium 3, against today's body in the same water:

- **Straight starts**, 70: two seconds after standing 19 are on their feet, today 16 (28 pop-ups, no fall getting up, 9 down within 2 s; today 24, 4 and 4). Where both stand, 20 pairs, 4 against 3 are
  down within 2 s.
- **Stick over from the stand on**, 10 pairs a stance from 5 starts, down within 2 s today, with the version above and with this one: nothing held 1, 0, 0; L2 4, 2, 2; R2 0, 1, 1.
- **The head's step in the landing**: 0.235 (1 in 100) and 0.251 (the worst), with the version above 0.264 and 0.271.

**Quick stability report:** still to come. It is ridden once, on the final landing (the hands and the trunk after clip 52, which this version does not have yet).

**Cost:** a middle step takes 0.27 ms with either body lying and pushing up, 1.1 to 1.2 ms against today's 2.5 to 2.6 in the landing, and 1.3 to 1.5 ms standing, where the new one adds 0.01
(`tools/cost.ts`, today and new in turn, 20 rounds, twice, on a busy computer; the line is 0.2 ms more).

## Step 1 alone, measured

**Accepted as the base for steps 2 and 3, not as passed.** One line is open: on the 16 starts of three seas where both bodies stand, 4 falls
come before 2 s with the new body and 1 with today's. The same 16 starts are ridden again at the end of step 3. If more than one extra
fall is left then, how the standing surfer takes the weight over is looked at as a question of its own.

**The rides.** Four Canyon seas (medium and big, seeds 2 and 3), each start ridden by today's body and by the new one in the same water: 60
starts with the stick in the middle, 240 with the stick over for the first second after the stand (nothing, L2 or R2 held). The riders read
the water and don't push it. Outside the page.

| | today | new, as built |
|---|---|---|
| Stick in the middle: both stand (21), down before 2 s | 1 | 4 |
| up at the end, of the same 21 | 15 | 14 |
| only the new one stands (3) | fell getting up | 1 down before 2 s, 2 up at the end |
| Stick over: both stand (90), down before 1 s | 10 | 3 |
| down before 2 s | 20 | 17 |
| up at the end, of the same 90 | 41 | 42 |
| only the new one stands (12) | fell getting up | none down before 2 s, 8 up at the end |

Three falls of 90 fewer is no worse, not better; on medium 3 it is 3 against 1. No stand of today's is lost. Of the falls before 1 s,
today 8 and new 1 are with L2 held (30 pairs), where this switch has the law of `?standRise=low`.

**The first turn comes later: an open trade.** With the stick over from the stand the new body's nose is behind today's, middle of the pairs
where both are still up:

| held | after 1.0 s | after 1.5 s | after 2.0 s |
|---|---|---|---|
| L2 | -6.2° (21) | -2.7° (20) | -2.3° (15) |
| nothing | -4.1° (27) | -3.6° (23) | -1.9° (21) |
| R2 | -3.6° (29) | -3.1° (28) | -2.0° (26) |

The stick was let go after 1.0 s. Steadier and slower to turn is a trade the owner's rule does not allow, so the switch does not pass until this
is cured: at most 1° behind, with the stick held, in all three stances. See "The first turn" below.

**At the stand** (stick in the middle; middle case, 1 in 20 at either end):

| | today (21) | new (24) |
|---|---|---|
| body over the board's middle, m | 0.67 (0.59 to 0.69) | 0.55 (0.50 to 0.58) |
| up and down against the board, m/s | -0.08 (-0.28 to 0.15) | -0.09 (-0.21 to 0.24) |
| nose, degrees | -17 | -15 |
| the board's speed, m/s | 7.7 | 8.1 |
| s after the pop | 1.20 | 1.20 (from 1.12) |

**Smoothness**, the head's step in speed, m/s a tick, all pops of both sets (1 in 100, and the worst; the line is 0.25):

| | today | new |
|---|---|---|
| in the push | 0.19, 0.53 | 0.13, 0.15 |
| in the landing | 0.74, 1.77 | 0.27, 0.29 |
| in the three ticks around a change of phase | 0.88, 1.08 | 0.35, 0.69 |

The new body's values over the line at a change all come from one start (medium 3 wave 2, line-up), one tick after the change to standing. It is the water: the board falls down the steep
face at 1.7 m/s with the nose 20° down and hits. The water's push on the entering bottom goes from 122 to 393 N in one tick, the board gains 0.7 m/s in that tick, the body's middle 0.05. The
head whips by 0.35, or 0.69 with L2 held. In the built version the same wave's hits come before the stand, with 0.24 and less.

**L2 held at the stand is part of this switch.** Crouch held as the hands let go goes to its height by the law of `?standRise=low` (`lowRise`),
inside `?lying=body` only. Without it 13 of 24 such starts were down before 2 s (medium and big, seed 2), with it 3 of 24 on the same two seas.
On all four seas, stick over, both standing: 7 of 30 with it, 9 of 30 today.

**Cost**, middle case, ms a step, one surfer: lying 0.302 to 0.318, push 0.296 to 0.303, landing 2.81 to 1.35, lying down again 0.323 to 0.306,
standing the same. At most 0.02 more; the limit is 0.2. Measured before the chest went forward.

**The open line.** Falls, seconds after the stand; "moved": the pop at today's moment, and moved on once more.

| wave, start | today | today, pop at the new one's moment, as far the other way | new, before the chest went forward | new, moved | new, as built |
|---|---|---|---|---|---|
| medium 2, wave 5, line-up | up | up, 1.8 | 1.7 | 1.5, 1.5 | 1.9 |
| big 3, wave 1, 12 m in | up | up, 1.7 | 1.2 | 1.5, 0.9 | 1.7 |
| medium 3, wave 3, line-up | up | up, up | 0.6 | 0.7, 0.9 | 0.7 |
| big 3, wave 3, 12 m in | 1.0 | fell getting up, 0.9 | 1.5 | 1.6, 1.3 | 1.3 |

- **It is the body, not chance.** On these waves the new surfer pops 0.07 to 0.47 s later, but it falls at today's moment too, and
  today's surfer stays up at the new one's moment.
- **Two waves are nearly missed** (medium 2 wave 5, big 3 wave 1). The board is lost before the stand: on the second it is already 0.15 m
  further back at the pop, and 0.8 m ahead of the crest at 1.2 s against 1.24 m. The nose rises, the board slides back over the crest
  and the surfer falls to the side.
- **One is a nose dive** (medium 3 wave 3). From 1.4 to 1.6 s today's surfer presses 10 to 14 cm behind the feet's middle and the nose comes
  up; the new one presses 4 to 5 cm behind, the nose goes under and the surfer falls forward. This is the opposite need.

**Tried for these waves and taken out:**
- *Pressing a rising nose down* (hips forward by the nose's angle over the water, three strengths): 1.6 s on medium 2 wave 5 and 0.7 s on
  medium 3 wave 3, where it was 1.7 and 0.6. It answers too late, and the nose dive needs the opposite.
- *Staying in the landing crouch until the board goes* (up to 0.6 s, as in clip 52): on big 3 wave 1 1.0 to 1.6 s, where the chest forward
  alone gave 1.5 to 1.8. The board is already too far back, and the nose rises under a body that stays low as well.
- *The chest further forward or for longer* (22 cm; until 0.80 and 0.92 s): 1.7, 1.8 and 1.5 s on big 3 wave 1, no better than 16 cm until
  0.68 s, 1.7.

**What decided it, in order of size:**

1. **The trunk level in space from the pop on.** Without it the new body stood up more often than today's but fell sooner: 6 falls
   within 2 s on the first two seas against none.
2. **The way up as one path** without the weight's trip forward. The cheap test says what that trip is worth for catching the
   wave: today's stiff body with its push posture 25 cm further back stands as often as the new body (17 of 17 pops on two seas,
   today 14 of 17), and its board is 0.5 m/s slower at the stand where both stood.
3. **A held Crouch goes straight to its height.** Without that, 13 of 24 stands with L2 held and the stick over were down before 2 s
   (today 7 of 20). This is the trap that `?standRise=low` was built for; here its law is used only for a Crouch held within 0.05 s of
   the hands' letting go, and only with this switch.
4. **The hands stay on until the way up is finished** (1.08 s) and a little longer (1.12 s). Let go at 0.96 s, the head's step at the stand was
   0.25 m/s in the middle case and 0.53 at worst.

## The first turn

How the late turn was found and cured; the result over four seas is above. With the stick held over from the stand on (2.5 s), before the cure, medium 2 and big 3, 16 pairs a stance from 8 starts. Nose, new minus today, middle of the
pairs still up, the averages in brackets:

| | after 1.0 s | after 1.5 s | after 2.0 s | down before 2 s, today and new |
|---|---|---|---|---|
| nothing held | -4.0° (-5.9) | -2.6° (-3.7) | +0.1° (-6.0) | 5, 0 |
| L2 | -5.0° (-10.7) | -3.4° (-9.7) | +0.2° (-7.7) | 5, 0 |
| R2 | -2.8° (-8.6) | -1.2° (-4.2) | -2.8° (-9.5) | 2, 0 |

**What it is not**
- *The lean asked:* the same to 0.1° for the first half second. The water balance's share comes in earlier, not later.
- *The rise:* the new body stands 12 cm lower and comes up while it leans, so the first guess was that the rise takes the weight off the feet. Kept low
  until the lean has arrived, the surfer turns less still (nothing held -6.3°, -13.7°, -19.9°), and at half the pace too (-5.5°, -7.9°, -6.4°). Tried, taken out.

**The cause: the balance was told the wrong height.** It works out what the ankles must do from how far the legs are bent. The new body stands up out of a
low crouch, 26 cm under the riding stance, with its legs' own depth at nothing, because the pose carries the crouch. So the balance took it for a tall
surfer and moved the ankles too little. `HANDOVER.depth` tells it the height still missing during the rise, no more than Compress. Nothing else changes, and
when the rise is over the number is the legs' own again.

**[Out again, 25 December.]** On big waves that number throws the surfer ("Nothing held: the cause is the height the balance is told"). The living body is told the legs' own fold as today's surfer is, and its first turn comes 1 to 3.5 degrees later at 1 s.

**The other candidate** was where the feet press: today's body falls back against the board after the stand (0.6 m/s), lands on the tail and presses 3 to 9 cm
further back from 0.4 to 0.6 s. With the stick out, the new body's weight was put 8 or 14 cm further back. That brings back part of the turn, costs falls and is
taken out.

**The worst rides** are one kind: medium 2, wave 5, where today's surfer stands at 5.7 to 6.8 m/s, stays at about 6 and swings round on the slowing
board (90° after 2 s, down at 2.5 s), while the new one catches the wave (8 m/s).

**The arms**, same seas, the first 12 pairs a stance (6 starts). Nose, new minus today, middle of the pairs still up; falls before 2 s for nothing, L2, R2
(today 5, 2, 0):

| | nothing held, 1.0 / 1.5 / 2.0 s | L2 | R2 | falls |
|---|---|---|---|---|
| height told (built) | -0.4, +3.1, +3.1° | +3.3, +7.6, +11.6° | -0.3, +1.6, +0.2° | 0, 0, 0 |
| weight 8 cm back | -1.8, -1.4, -0.4° | -2.9, -0.4, +2.2° | -2.3, -0.3, -1.4° | 1, 0, 0 |
| weight 14 cm back | -0.7, -0.8, -0.4° | -1.4, +0.9, +2.6° | -0.6, +1.4, -1.3° | 2, 2, 0 |
| height told and 8 cm back | +2.2, +5.0, +2.5° | +4.8, +8.6, +11.6° | +2.0, +1.8, +0.9° | 2, 0, 0 |

The tables under Step 1 were ridden before this.

**Today's stiff body has the same gap,** about 21 cm at the stand, closing over 0.7 to 0.8 s (`yawDepth` is the legs' rest length, and the rise is a change of
pose). It is not touched here; the surfer track looks at it on its own.

## Step 2, the roll while paddling

With `?lying=body` no rule names the board's roll any more (`PADDLE` in `src/physics/lyingBody.ts`). It comes from the arms' weight, which goes where the
stroke has the arms, from what their swinging takes from the trunk, from the hands' push on the body, and from the shoulders' turn.

**On flat water**, second half of each stretch; phase 0 = that side's hand takes hold, the clips 0.66 to 0.86:

| | today | step 1 | step 2 | aim |
|---|---|---|---|---|
| cruise: roll, rail lowest at | ±9.0°, 0.22 | ±8.8°, 0.23 | ±10.5°, 0.71 | ±5 to 10° |
| sprint: roll, rail lowest at | ±3.8°, 0.36 | ±3.5°, 0.38 | ±8.6°, 0.86 | ±8 to 14° |
| cruise / sprint, km/h | 5.8 / 7.5 | 5.8 / 7.5 | 6.0 / 7.7 | within 5 % |
| the head's step, 1 in 100, m/s | 0.061 / 0.066 | 0.060 / 0.066 | 0.047 / 0.057 | 0.11 or less |
| turning while paddling, °/s, left / right | 7.8 / 4.6 | 8.3 / 5.1 | 9.2 / 5.6 | as today |
| turning on the spot, one arm / fast | 10.2 / 24.2 | 10.3 / 24.2 | 10.3 / 24.2 | as today |

The cruise is half a degree over the aim, and the sprint sits on the late edge of it.

**One cause at a time** (no roll rule, full levelling by the hips):

| | cruise | sprint |
|---|---|---|
| the hands' push only | ±4.3° at 0.67, comes and goes | ±1.6° at 0.27 |
| plus the arms' weight | ±9.4° at 0.14 | ±3.3° at 0.33 |
| plus what the swinging takes from the trunk | ±8.6° at 0.27 | ±2.4° at 0.66 |
| the hands' push and a turn of 12° | ±18.4° at 0.75 | ±11.7° at 0.86 |

**What the measurements changed in the plan**
- **The hips built the cruise's roll up themselves.** They level the board, but at the cruise's slow beat they come late. At half the gain the board is calm
  and only does what the stroke makes it do. Today's body has the full gain.
- **The turn is 6°, not 10 to 15°.** The clips' angle is the shoulders' against the board, and the board rolls the other way. This body is one piece, so its
  turn is the mean of shoulders and hips, in space. Against the board it is 7° at both speeds.
- **Level in space only by a fifth.** At full level nothing but water holds the light board, and it rolled ±24 to 35°. A person's hips and thighs lie on
  the deck and hold it.
- **No sway of its own.** The turn takes the head to the pulling arm's side by itself, 3 cm, the lower end of the clips' 3 to 8.
- **The hand pushes less while cruising** (0.47 of today's): today's roll goes to the side that brakes, and without it the full push cruised 15 % faster.
  Sprinting, on a wave and against white water the push is unchanged.

**A weak point.** Cruising has two calm states: this one, and a smaller, earlier roll (±5° at 0.58) that weaker values end in. From rest the values
above reach the right one within five strokes.

**On a face and in white water all of it goes.** There the paddler keeps the board flat, as today, and holds it against the arms' pull too. The
first try took away only the turn and the levelling; the arms' weight and swing went on rocking the board on the slope, and it rolled to 75°. They
now fade with the slope (3 to 8° of tilt), fast on the way in (0.1 s) and slowly on the way out, because the water under a crest tips within half a
second and paddlers let go as the board tips over the top.

**On waves**, four Canyon seas, today's body beside the new one in the same water:

| | today | new |
|---|---|---|
| Paddling out, 80 starts (15 to 35 m inside): over within 12 s | 9 | 9 |
| over where the other isn't | 1 | 1 |
| largest roll where both stay up (69), against today's: middle, worst | | -0.1°, +19° |
| Before the pop, 60 starts: more than 3° over today's | | 1 (17° against 12°) |
| over before the pop | 1 | 1 |

- **Step 1's body with today's stroke** gives 10 of 80 over, one where today's isn't, middle -0.1°, worst +2°.
- **The one that goes over where today's doesn't** (medium 3, wave 3, 25 m inside, placed at rest in white water) is a close call. Started from 21 to 29 m,
  9 starts, today's board goes over within 12 s in 7 and the new one in 8.
- **The +19°** is one start (big 3, wave 3, 35 m inside). Ridden from 33 to 37 m, today's largest rolls are 34, 25, 13, 14 and 12° and the new ones 15, 26, 32, 34 and
  14°: the same rolls, dealt out to other starts. Nobody goes over. One crest tips whichever board meets it at the wrong moment, with the board under 1 m/s and the
  hips at the end of their 10 cm. The fair measure there is the two sets side by side, not start by start.


## Leaving the board and coming back

Falling, swimming and climbing back on come after this work, with the same living body. The door is open, and there is one place where the
body is still exchanged:

- **On the board and off it are two models today, with this switch too.** When the ride ends (`separate`) the seven parts go to the swimmer's own
  body in `RideSession`, which is seven masses joined by limbs; on the board they are one mass that turns, with the parts on a path. The
  two-body duck-dive uses the swimmer's body as well.
- **What crosses is every part's place and speed, both ways** (`climbFrom` takes both). Nothing is placed and nothing jumps there, so the exchange can't
  be seen in the movement, but what the muscles were doing is lost.
- **Kept open by the design:** the hold is one contact with limits that can let go and take hold again; the body on the board is free in all
  six ways; the climb, the duck-dive and being knocked off already run through it.
- **What would close it:** a stroke, a roll or a trim that only exists as the board's angle or the hips' shift on the board. Step 2 and 3 therefore put
  the arms' forces and weights on the body's own parts, which a swimmer has too.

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
| `leftFoot`, `rightFoot` | 0 to 1 | the foot is on the board: getting up the back one from 0.78 s and the front one from 0.88 s, lying down again both until just before half the time |
| `rise` | s | time since the pop while getting up; -1 otherwise |

The drawn points (`renderPoint`: hips, chest, head, two hands, two lower legs) come from the same body, so chest, hips and head
need no reading of their own; the hands' points go from the stroke to the rails in 0.25 s, stay on them while they carry, leave them in 0.14 s, hang free ahead of the
knees, and go to the stance's place from 0.16 to 0.71 s after they left.
`paddleStroke` keeps its six meanings.

The drawn getting up now in the owner's game (`GET_UP` in `src/scene/rig/getUp.ts`, on `claude/ride-look-legs`) runs on its own times. With
`?lying=body` it has to follow the body instead, or hands and feet are drawn where they carry nothing:

| s after the pop | the drawing's own | this body | reading |
|---|---|---|---|
| hands on the deck | 0.30 | 0.25 | `leftHand`, `rightHand` |
| arms straight, hips down | 0.60 | 0.50 | `chestLift` |
| hips leave | 0.32 | after 0.50 | `hips` |
| back foot on the deck | 1.02 | 0.78 | `leftFoot` or `rightFoot`, by stance |
| front foot on the deck | 1.09 | 0.88 | the same |
| in the low crouch | 1.16 | 1.08 | `hips`, `chest` |
| hands leave | 1.16 | 0.92 to 1.17, 0.95 in the middle: when they stop carrying | `leftHand`, `rightHand` going to 0 |

**The order, and what each waits for:**

1. **The back foot**, 0.78 s: the clock of the way up. It is on the board from then on, whatever the board does.
2. **The front foot**, 0.88 s: the same clock.
3. **The hands**, last, and not by the clock: at the first moment with the front foot down and less than 5 % of the weight on them. On 27 different landings that is 0.95 s in the
   middle (9 in 10 by 1.02 s, the last at 1.17), and they never carry again.

So the feet have no condition of their own; read `leftFoot` and `rightFoot` rather than the clock, since a fall ends them. In clip 52 the
last hand leaves 0.04 to 0.1 s after the front foot lands; here it is 0.07 s in the middle.

The drawing takes its hips' own way until the hands leave, because today's ride throws them ahead and down. This body's hips don't
do that, so they can be drawn where they are. The two branches clash in four files (`PhysicalMode.ts`, `AttachedRider.ts`,
`riderVisualState.ts`, `SurfZoneRunner.ts`), each where both added readings.

### The drawn getting up, with `bodyMoves=clips` on as well

**Settled as the look on 24 December, 17:16 UTC.** The owner watched the film of 02df8ae8e, today beside new, and answered "Yes, like this" to "Is this the way of getting up you want?". A later change of the drawn way up needs a new film. It is not yet a word to put it into the game.

Until 24 December the clips' way up (`GET_UP`) ran on its own clock and put hips, hands and feet in its own places: rear foot down at 1.02 s after the pop, front foot at 1.09, hands off at 1.16, against
this body's 0.78, 0.88 and about 0.95. Now the drawing takes the moments and places from this body (`AttachedRider.ownRiseAt`, status and state `ownRise`: when it began, when the hands let go, where the
feet and hands go), and the clips keep what the body hasn't got: elbows, knees, wrists, fingers, the round back, the gaze (`getUp.ts` `OWN`, `HumanoidRig.ts` `followOwnRise`).

- **Without the readings nothing changes:** `bodyMoves=clips` alone and everyone else's surfers are drawn the same to the bit (32 recorded rides, 14,968 pictures, every bone, with the switch and without).
- **The knees** have less room under this body's hips than under the clips'. The deck clamp turns them to the toes' side, the front one 50 degrees at most, the rear one 65; the front foot passes 6 cm
  lower than in the clips with its toes up sooner; and the elbows go out to the sides from 0.05 to 0.3 s and come back in by 1.1 s, so that the front knee comes through beside the arm.
- **The hips go 7 cm higher while the feet pass** (`HIPS_PASS`, from 0.42 to 1.02 s, most at 0.66 to 0.76). The trunk is then 8 degrees nose-down for a tenth of a second, level by 0.9 s, and as before when the hands
  leave. Its own middle keeps its way, so the board feels almost nothing. Counted on the accepted landing's starts, Medium 3 and Big 2, the same rides with it and without: 48 with the stick held over from 8 starts
  on 6 waves, 15 down before 2 s either way, the same number at every start and on every wave, the noses at 1.0, 1.5 and 2.0 s the same to a tenth of a degree in the middle; of 28 straight starts 19 on their feet
  after 2 s either way. No fall moved by more than 0.05 s.
- **The lift of the hips** in the rig was taken square to the trunk's line. This trunk passes level at about 1.35 s, and there that direction swung round: a jerk of 15 cm. It is the board's own up while the
  trunk is this body's.
- **The hands come off by 0.91 s at the latest** (`OWN.hands`), rising with the chest and a little ahead. That body leans on them lightly for up to 0.3 s more on 5 of 19 landings, further up than an arm reaches, and the drawn
  hands slid 10 cm back along the deck. The rest of the way up keeps that body's time.
- **The front knee stays over the front foot** (`OWN.frontKnee`). Until 02df8ae8e it went through the line from hip to ankle at about 1.25 s and lay up to 35 cm behind its foot, under the rear knee, the shin 6 degrees over the
  deck, on every landing. The lines of that time (knee over the deck, travel, jerk) didn't see it. Two causes together: this body stands upright in space, so on a board that points down its hips are up to 61 cm behind the front ankle, where a
  knee over the foot allows 46; and the side the knee bends to followed the folded pelvis, which faces the deck there. Now the hips come forward along the board only as far as that knee needs (and up by 0.65 of it, so that the back stays as
  low), and the knee's side is held over the foot until the trunk is up. A surfer thrown to a side or under the deck is let go; without that the hips were dragged 47 cm after the knee.

  | 35 landings on Medium 3, Big 1 and Big 2, 10 of them goofy, at 60, 30 and 20 pictures a second | before | now | today's body (23) |
  | --- | --- | --- | --- |
  | knee behind the front ankle, most, cm | 35 | 4.4 | 21.5 |
  | knee over the rear knee, least, cm | -21 | 8.0 | 1.8 |
  | shin over the deck, least, degrees | 6 | 69 | 12 |
  | a knee's step in one picture, most, cm | 3 at 60 | 1.8 / 3.7 / 4.5 | 9.7 / 18.8 / 26.7 |
  | back over the level, 1.1 to 1.4 s, middle, degrees | 32 | 32 | - |
  | drawn hips ahead of the ride's, middle and most, cm | 7, 11 | 20, 23 | -2, 1 |
  | drawn centre ahead of the ride's, middle and most, cm | 5, 8 | 18, 23 | 22, 26 |

  The price is the last row: the drawing leaves the ride's centre further than before, though less than today's. The ride itself is untouched. No setting tried keeps the knee over the foot, the back low and the centre in place: 12 cm is
  possible with the back at about 50 degrees and a knee's step of 26 cm. The shin was measured from the front foot's landing until the back is past 45 degrees.

**On waves:** Medium 3 and Big 2, straight starts from five places of every wave, both bodies on the same waves, the game's own skeleton, from the pop to 1.7 s after it (or the fall). The worst joint of any landing, today's body (14
landings) beside this one (19):

| | 60 pictures a second | 30 | 20 |
| --- | --- | --- | --- |
| travel in one picture, cm | 12.2 / 11.9 | 21.5 / 22.0 | 31.8 / 32.4 |
| jerk (the change of that travel), cm | 10.2 / 8.6 | 17.2 / 17.8 | 27.3 / 25.5 |
| middle of a knee to the middle of an arm, least, cm | 4.7 / 8.1 | 4.5 / 8.3 | 3.6 / 8.2 |
| share of the knees' pictures with that under 9 cm, % | 12 / 6 | 13 / 6 | 12 / 6 |
| middle of a knee over the deck, least, cm | 2.3 / 6.0 | 2.5 / 6.1 | 2.3 / 6.1 |
| drawn hips off the body's while the hands carry, cm | - / 6.9 | - / 6.9 | - / 6.9 |
| drawn hands off the body's, cm | - / 4.9 | - / 4.9 | - / 4.9 |

**On 12 even slopes** (0 to 0.15 across, 0.1 to 0.4 along) at 60 pictures a second: travel 11.8 / 11.3 cm, jerk 10.9 / 7.9, finger tips' jerk 15.7 / 10.8, knee to arm 1.5 / 5.1, pictures with that under 9 cm and the hands down 240 / 143.
Goofy: travel 14.1 / 11.1, jerk 12.1 / 8.6, knee to arm 0.0 / 2.9.

**Known weak point: one late picture** (0.1 s missing, at 14 moments of every one of those landings on waves). The front knee is at most 8 cm off what a whole run draws, the front foot 11 cm, for at most 0.2 s; the head 13 cm, an elbow 15.
A hand can stay 5 to 11 cm off for up to 0.8 s, on a slightly different way; with the picture missing at 1.0 or 1.05 s, moments not looked at then, up to 25 cm. The front knee's cure made this more common: a hand or an elbow over 5 cm
off for more than 0.35 s in 28 of 285 late pictures, 16 before. Today's body is steadier there: at most 14 cm (an elbow), for 0.2 s. Accepted as it is.
On an even slope with the gap across the stand the rear hand can be 34 cm off for 0.65 s; today's body has that too, up to 64 cm for 0.45 s. The stand's stage reading is not the cause: its weights are the same in both runs, and asking the kind
of turn at each turn (0bdc5880f) changes nothing there. What differs is the arms' own swing (`rideSwing`, the forearms) after the gap; why is not known. It didn't show on the landings on waves.

- **The rear knee stays on its side once the feet are down.** Every line above was measured on the first surfer, a woman. Drawn on all five, one of the 35 landings (Medium 3, wave 3, +6 m) threw the rear knee of two of the three
  men (surfers 4 and 5, whose hips are 49 and 50 cm up there; the other three 51 to 53) 38 and 40 cm in one picture at 1.0 to 1.2 s: the knee's lowest place was under the deck, so it was turned out toward the toes, though it already bent the other way, clear of the deck. It now stays there: 2 cm. Of 115
  recorded landings on all five surfers 113 are drawn exactly as before; the other one that changes is Big 1, wave 6, +12 m, where the board rolls round under the surfer. On even slopes of 0.3 to 0.45 across (three skeletons, both
  stances, 84 way-ups) steps over 12 cm of a knee go from 32 to 13, the largest from 88 to 45 cm; two that were there already get larger (28 to 45 and 19 to 27 cm, the board tipped 24 degrees to its side). Tried first from the
  pop on: that threw the knees 38 to 40 cm early in the push on other landings.
  The front knee's lines hold on all five surfers, the same 35 landings, first surfer to fifth: behind the front ankle at most 4.4, 4.1, 4.0, 3.5 and 3.5 cm; over the rear knee at least 8.0, 7.7, 6.6, 6.3 and 6.1 cm; shin at least 69, 67,
  66, 63 and 64 degrees; a knee's step at 60 pictures a second at most 1.8, 1.9, 2.1, 2.3 and 2.3 cm.

## The final count

24 December, both bodies from the same places on the same waves, each popping up at the game's own cue (at least 3.6 m/s through the water while the game asks for the pop). On c03b90514 only the paddling is shown to be the same to the bit: nobody
stood up on the two waves that were compared (Medium 2, waves 1 and 2, four drives). Big 3, wave 2, where everybody stands up, was ridden again with this branch joined to the owner's build b6561fc2b: 16 rides, 2 of them falls, 4,373 steps from the stand on, all the same. An even row of places, not picked by how they ride.

**Who stands up**, 84 starts on 21 waves, the owner's address of that day:

| | starts | stand up, today | new |
| --- | --- | --- | --- |
| all | 84 | 28 | 34 |
| Big 2 | 28 | 10 | 10 |
| Big 3 | 20 | 9 | 13 |
| Medium 2 | 24 | 3 | 3 |
| Medium 3 | 12 | 6 | 8 |
| under 15 degrees of water under the board as the push begins | 47 | 3 | 4 |
| 15 to 25 | 31 | 21 | 25 |
| over 25 | 6 | 4 | 5 |

By wave: more stand with the new on 3, fewer on none, as many on 18; so the wave row alone can't tell. Most that don't stand never get the cue: the wave goes by (today 50, new 49). Both get it at 33 starts, only today's at 1, only the new at 1;
the new one 0.05 s sooner in the middle. **The difference lies in the push, in how the body holds on:** today's loses the board in the push at 4 starts, each after hitting it with 4 body weights, and falls by impact at 1; the new one never in the push, once
before it (Big 2, wave 7, 18 m). It is not a softer fall test: at none of the 34 did the new body go past today's 25 cm.

**The first turn**, the stick held over from the stand for 2.5 s, 180 pairs from 30 starts (29 different) on 11 waves, the address before that day. Nose, new minus today, middle (average):

| | after 1.0 s | 1.5 s | 2.0 s | down before 2 s, today and new | before 2.9 s | before 5 s (42 pairs a stance) |
| --- | --- | --- | --- | --- | --- | --- |
| nothing held | +0.4 (-0.1) | +2.8 (+1.8) | +2.9 (+3.0) | 12, 5 | 16, 13 | 39, 38 |
| R2 | +1.3 (+0.5) | +2.2 (+1.9) | +2.9 (+1.6) | 5, 5 | 23, 29 | 38, 40 |
| L2 | +2.2 (+1.5) | +9.5 (+9.1) | +11.6 (+13.6) | 17, 6 | 39, 43 | 40, 41 |
| all | +1.3 (+0.6) | +3.6 (+4.0) | +4.7 (+5.6) | 34, 16 | 78, 85 | 117, 119 |

Before 2 s: fewer falls at 10 starts, more at 2, as many at 18; on 7, 1 and 3 waves. Straight starts (33): 4 and 2 down before 2 s, 8 and 7 before 5 s. 28 pairs are more than 5 degrees behind at one of the moments; the worst start is Medium 2, wave 5
at 12 m, 24, 29 and 36 degrees behind in the middle, where today's surfer misses the wave's speed and swings round on a slow board (3 of its 6 down before 2 s, none with the new).

**Later the lead is gone.** Just after the stick is let go (2.5 s) 85 are down, 78 today, more at 15 starts and fewer at 8; the new surfer has turned further by then, and past 70 degrees nearly everyone falls with either body. By 5 s it is
the same: 117 and 119 of 126; 5 rides that lasted now fall, 3 the other way. That row holds only the 21 starts where both bodies were ridden for 5 s: today's rides from 0 and 12 m on Big 3 and Medium 2 end 3 s after the stand. A first
version of this section took those for rides that lasted, and called the difference (156 and 167 of 180) a regression.

**The hands of the owner's rides**, the stick over from 0.2 to 1.2 s after the stand, 168 pairs each, 56 with both standing, 28 starts on 11 waves:

| | down by 2.5 s, today and new | by 5 s | least push under the feet from 0.2 to 1.2 s, middle, body weights | greatest |
| --- | --- | --- | --- | --- |
| L2 held from the stand | 42, 16 | 48, 29 | 0.40, 0.82 | 1.76, 1.51 |
| R2 from 0.2 s | 5, 8 | 14, 19 | 0.66, 0.66 | 1.46, 1.46 |

L2: fewer down by 2.5 s at 15 of the 28 starts and on 10 of the 11 waves, more nowhere. R2: more at 3 starts, fewer at 2, as many at 23; three rides in 56 can't tell.

### R2 from 0.2 s: the rule for the fresh waves, written before they were ridden

*24 December, 17:17 UTC. The rides of the table above are known; those of seas 4 and 5 are not.*

**What is ridden.** Medium and Big, seas 4 and 5, every wave of the first five periods, from 0, 6, 12 and 18 m nearer the beach, both bodies. R2 from 0.2 s after the stand, the stick over from 0.2 to 1.2 s to either side, 5 s after the stand.
The probe, the address and the order of the rides are those of the table. All of them are ridden and counted: no early end, no start left out. A pair counts when both bodies stand.

**It passes** when, on the old and the fresh waves together, the new body has no more falls by 5 s than chance allows, and every regression has a cause.

- **Chance:** an exact one-sided sign test at 5 %. A start counts as "more" when more of its two rides fall with the new body than with today's, as "fewer" the other way round; equal starts are left out. The same by wave. Both must hold.
- **A regression** is a ride that lasted 5 s and now falls, or a balance fall 0.25 s or more sooner. Its cause is read from the recording, not guessed.
- **Also shown, whatever they say:** the fresh waves alone (the old ones raised the question, so together they lean against the new body), and falls by 2.5 s.
- If the row can't tell, that is written down as "can't tell", with the difference it could have shown.

**A lead from the old waves, tested on the fresh ones alone.** In the first turn the feet press nearer the edge of the sole (13 cm) with the new body: 0.6 cm further out from 0.5 to 1 s after the stand, in 47 of 54 pairs. The lean comes 0.05 s sooner and is 2.6 degrees
further at 0.8 s (51 of 54). Six of the eight rides that lasted and now fall are three starts on Big, to both sides, where the press passes the edge 1.05 to 1.22 s after the stand; today's surfer stays 0.3 to 1.2 cm inside it there. The lead holds if on the fresh
waves the press passes the edge by 1.4 s at more starts than today's, by the same test.

### R2 from 0.2 s: the count (24 December, 20:04 UTC)

**It does not pass.** With the new body more rides are down within 5 s of the stand than chance allows, by start and by wave. Seas 4 and 5 were ridden on a second computer, whose rides are the same to the last digit (Big 3, wave 2, 16 rides).

| pairs where both bodies stand | old seas (2, 3) | fresh seas (4, 5) | together |
| --- | --- | --- | --- |
| pairs / starts / waves | 56 / 28 / 11 | 70 / 35 / 16 | 126 / 63 / 27 |
| down before 2 s, today > new | 4 > 8 | 8 > 11 | 12 > 19 |
| chance, by start / by wave | 0.313 / 0.313 | 0.313 / 0.500 | 0.145 / 0.227 |
| down by 2.5 s | 5 > 8 | 10 > 13 | 15 > 21 |
| **down by 5 s** | 14 > 19 | 26 > 34 | **40 > 53** |
| by start: more / fewer, chance | 5 / 3, 0.363 | 8 / 2, 0.055 | **13 / 5, 0.048** |
| by wave: more / fewer, chance | 5 / 2, 0.227 | 6 / 0, 0.016 | **11 / 2, 0.011** |
| nose from where it stood, 1 s, degrees | 10.5 > 12.8 | 12.2 > 14.6 | 11.5 > 13.8 |
| nose at 5 s, pairs still up (36, 37, 73) | 30.3 > 25.4 | 33.4 > 36.2 | 31.9 > 31.1 |
| speed at 3 s, m/s | 7.60 > 7.56 | 6.76 > 6.34 | 7.13 > 6.87 |
| speed at 5 s, m/s | 5.81 > 5.79 | 4.47 > 4.36 | 5.11 > 5.04 |

Every pair was ridden the whole 5 s or to its fall. Nose and speed are averages over the starts. By start, the nose is further round at 1 s in 53 of 62 and the speed at 3 s lower in 37 of 53; at 5 s neither can be told apart (nose 26 of 42, chance 0.16 to
either side; speed 20 of 42).

**Of all 360 rides set out** the two bodies can't be told apart: 88 are up 5 s after their stand today and 95 with the new body (21 starts more, 14 fewer, chance 0.31 to either side). It stands up more often, 184 against 128, and 36 of the 58 rides
where only it stands are down by 5 s.

**The regressions: 31** (18 lasted and now fall, 13 fall 0.25 s sooner or more); the other way 14 (5 and 9).

- **9 have a proven cause: the press passes the sole's edge in the first turn** (0.42 to 1.23 s after the stand, down by 0.82 to 1.33 s). All on Big, five starts on four waves, from 0 and 6 m. Today's surfer falls that way once. On the fresh waves alone it is 1 > 3 falls,
  and the press passes the edge at 4 starts more and 2 fewer (chance 0.344): the lead of the old waves is not confirmed by its own test, though it points the same way.
- **22 have no single cause.** 15 of them, all on Medium, turn 4 degrees or more further, 13 of these also slower. That is not why they fall: of the 31 pairs where the new body is 4 degrees or more further round at 2 s, as many are down by 5 s today as with it
  (11 and 11). Without the pairs that hold a fall over the sole's edge it is 39 > 43 (by start 8 more, 5 fewer, 0.291; by wave 7 and 2, 0.090): can't tell.

Looked at afterwards, so only a hint: from 0 and 6 m 13 > 27 down by 5 s, from 12 and 18 m 27 > 26.

### The distances: not the flat front

*The same 63 starts, 126 pairs, where both bodies stand.* The hint above was that the new body loses near the usual place (0 and 6 m) and not closer in. The thought was that the front is flat there at the stand. It is not:

| Start, m closer in | pairs, Big / Medium | slope under the board at the stand, Big, today > new, degrees | down by 5 s, Big, today > new | down by 5 s, Medium, today > new |
| --- | --- | --- | --- | --- |
| 0 | 16 / 18 | 24.6 > 23.7 | 2 > 10 | 5 > 6 |
| 6 | 16 / 16 | 22.8 > 22.5 | 4 > 6 | 2 > 5 |
| 12 | 18 / 18 | 22.8 > 22.5 | 3 > 2 | 12 > 10 |
| 18 | 18 / 6 | 22.2 > 21.8 | 8 > 8 | 4 > 6 |

At each distance both bodies stand on nearly the same slope (within 2 degrees) and at nearly the same speed (within 0.5 m/s). On Big at 0 m, where the new body loses most, the front is the steepest of the four and not the flattest. There it is 2 falls of 16 against 10 of 16,
at 4 starts more and none fewer (chance 0.063, so a lead and not a proof). Under a front flatter than 12 degrees both bodies fall alike (12 and 13 of 14).

### The first turn by swapping: what the balance is told

*25 December, 00:36 UTC. Medium and Big, seas 2 to 5, the owner's address of 24 December, R2 from 0.2 s and the stick from 0.2 to 1.2 s to either side: the same 63 starts on 27 waves, 126 pairs. Every start is ridden, none picked by how it ended.*

**How.** Rides that have gone apart say little about why. So both surfers of a start paddle in and stand up, and from their first step of standing on copies ride the same wave, each with one thing taken from the other surfer (`tools/swap`). A copy with nothing changed rides like the
one it was copied from: the 252 rides fall at the same hundredth of a second as in the count above (one of today's falls at 5.00 s and is counted there, so 40 there is 39 here). The line was written before any of these seas was read: a thing is the cause if today's value in the new body takes at least half of the extra falls away, and the new value in today's surfer brings at least half, each by start with a chance under 0.05.

**What differs.** After the stand only two rules differ between the two surfers. One acts with L2 only. The other is the height the balance is told: today's surfer is told the fold of the legs (nothing at the stand, 17 cm at 0.5 s), the new body how low it really stands (30 cm from the
stand on). In truth both stand 28 to 30 cm low. All else is how each stands at that moment.

| new body, with this from today's surfer | down by 2 s | down by 5 s | by start: more / fewer, chance | lean at 0.8 s, degrees | nose against today's surfer at 1, 2, 5 s, degrees |
| --- | --- | --- | --- | --- | --- |
| nothing (as it is) | 19 | **53** | | 28.6 | +1.9, +1.3, +1.5 |
| **the height told, all of it** | 15 | **39** | **3 / 15, 0.004** | -3.5 | -1.5, -1.3, 0.0 |
| the height told, only while R2 is held | 14 | 38 | 3 / 15, 0.004 | -3.5 | -1.4, -1.4, -0.3 |
| of it: which balance steers | 19 | 48 | 2 / 7, 0.090 | -0.9 | +0.5, +0.6, +1.0 |
| of it: the most lean | 19 | 52 | 0 / 1, 0.500 | 0.0 | +1.9, +1.3, +1.4 |
| **of it: the rest, the gains the balance takes** | 14 | **43** | **3 / 12, 0.018** | -2.7 | -0.6, -0.9, +0.7 |
| stick and R2 0.05 s later | 17 | 52 | 6 / 7, 0.500 | -2.7 | +0.1, +4.2, +2.3 |
| stick and R2 0.1 s later | 19 | 63 | 15 / 6, 0.039 | -7.3 | -3.2, +6.1, +4.1 |
| hips' height, legs' speed | 23 | 56 | 9 / 7, 0.402 | +0.9 | +3.9, +3.7, +1.7 |
| lean, the board's roll, their speeds | 21 | 53 | 1 / 1, 0.750 | 0.0 | +1.7, +1.3, +1.9 |
| lean along the board | 19 | 55 | 3 / 1, 0.313 | -0.2 | +1.5, +1.3, +1.5 |
| feet: place, weight, ankles | 22 | 54 | 4 / 3, 0.500 | +0.2 | +2.3, +1.4, +1.9 |
| clocks, the balance's memory | 19 | 52 | 0 / 1, 0.500 | 0.0 | +1.9, +1.4, +1.4 |

| today's surfer, with this from the new body | down by 2 s | down by 5 s | by start: more / fewer, chance | lean at 0.8 s, degrees |
| --- | --- | --- | --- | --- |
| nothing (as it is) | 12 | **39** | | 26.3 |
| **the height told, all of it** | **20** | **49** | **10 / 2, 0.019** | +3.3 |
| of it: which balance steers (118 pairs, 39 as it is) | 11 | 39 | 3 / 2, 0.500 | +0.5 |
| of it: the most lean (118 pairs) | 13 | 39 | 0 / 0 | 0.0 |
| of it: the rest, the gains (118 pairs) | 16 | 44 | 6 / 2, 0.145 | +2.4 |
| stick and R2 0.05 s sooner | 15 | 44 | 7 / 2, 0.090 | +2.2 |
| stick and R2 0.1 s sooner | 13 | 40 | 7 / 6, 0.500 | +3.3 |
| hips' height, legs' speed | 9 | 39 | 6 / 6, 0.613 | -0.9 |
| lean, the board's roll, their speeds | 15 | 41 | 3 / 1, 0.313 | 0.0 |
| lean along the board | 15 | 38 | 3 / 4, 0.500 | 0.0 |
| feet: place, weight, ankles | 18 | 41 | 5 / 4, 0.500 | -0.1 |
| clocks, the balance's memory | 14 | 41 | 2 / 0, 0.250 | 0.0 |

Falls are of 126 rides. The lean is the middle of the pairs' change; the nose is the middle of the pairs where both are still up, in the turn's direction. The chances are one-sided.

**The cause is the height the balance is told.** By 5 s it carries all 14 extra falls in the new body and 10 of 14 in today's surfer. It also carries the sooner and deeper lean, both ways. No other thing does either.

- By 2 s it is less sure: 19 > 15 in the new body (1 start more, 5 fewer, 0.109) and 12 > 20 in today's surfer (7 and 0, 0.008). Swaps that leave the lean alone also bring today's surfer up to six early falls, so only the falls by 5 s are read as proof.
- **Of its three uses** the gains carry most of it: 10 of the 14 falls and 2.7 of the 3.5 degrees. Which balance steers carries 5 falls, within chance. The most lean carries nothing. A stance's end can't matter here, since R2 is held to the end.
- **All of it costs turn:** 1.3 to 1.5 degrees at 1 and 2 s, over the line of 1 degree. At 2 s 22 of 109 pairs are more than 5 degrees behind today's surfer, the average is 2.5 behind.
- **The gains alone keep the middle within the line,** but not every pair: at 2 s 19 of 109 are more than 5 degrees behind, the average is 1.9 behind.
- **From where the owner starts** (0 m, 34 rides; looked at afterwards): today 7 down by 5 s, the new body 16, with either cure 10. By 2 s it is 2, 11, and 5 or 6. So there a cure gives back about two thirds and not all.

**Proposal, not built:** while R2 is held, the balance takes its gains by the legs' own fold, as today's surfer does; which balance steers and the most lean keep the true height. With no button and with L2 nothing changes. Not known yet: this row with the gains swapped only while R2 is
held (all of it swapped that way rode the same but for one fall), R2 and the stick right at the stand (where the legs' fold alone once cost 2.8 degrees at 1 s), and any sea that did not choose it.

### The gains by the legs while R2 is held: which numbers change, and the lines

*25 December, 00:54 UTC, written before the first ride with the switch was ridden. The switch is `?lyingGains=legs`, off by default, only with `?lying=body`; online rooms pin it off.*

**Which numbers of the balance change with the depth it is told: all that it answers a lean with** (the picture of how board, water and body move; the gains on the lean and on its rate, for the ankles and for the trunk's twist; and the ankle that belongs to the steady turn), and
told the true 30 cm instead of the legs' fold it presses only a quarter to a half as hard against a lean from 0.3 to 0.5 s after the stand.

One tick, the same senses told twice, on an even slope of 0.25 and of 0.32 (5.2, 5.7, 4.6 and 7.3, 7.1, 6.0 m/s at the three moments), R2 and the stick from 0.2 s. First the true height, then the legs' fold; the two slopes are divided by a stroke:

| after the stand | 0.1 s | 0.3 s | 0.5 s |
| --- | --- | --- | --- |
| depth told, cm | 30 > 0 | 30 > 2 | 30 > 16 / 13 |
| the water's balance: ankle on the lean, degrees per degree | doesn't steer yet | 0.50 > 1.23 / 0.40 > 0.84 | 0.36 > 1.43 / 0.38 > 1.45 |
| ankle on the lean's rate, s | | 0.27 > 0.49 / 0.17 > 0.29 | 0.37 > 0.44 / 0.37 > 0.47 |
| twist on the lean, N·m per rad | | -118 > -19 / -124 > -132 | -142 > +34 / -145 > +27 |
| its quick gains, for the way into a turn: ankle on the lean | | 1.49 > 2.47 / 1.40 > 1.88 | 1.15 > 2.85 / 1.20 > 2.87 |
| today's balance: ankle on the lean | 0.93 > 0.71 / 1.07 > 1.02 | 1.48 > 1.47 / 1.38 > 1.53 | 1.77 > 1.71 / 1.64 > 1.75 |
| today's balance: twist on the lean, N·m per rad | -353 > -470 / -345 > -434 | -375 > -471 / -357 > -421 | -445 > -515 / -377 > -420 |
| the picture: how hard a lean comes back by itself, 1/s² | | 21.7 > 8.4 / 15.1 > 1.9 | 25.8 > 15.0 / 25.0 > 12.7 |
| the picture: what a degree of ankle does to it, 1/s² | | 14.9 > 8.7 / 14.2 > 8.4 | 15.0 > 11.3 / 14.9 > 10.6 |
| the ankle that belongs to the turn aimed at, degrees | 0 | 0.0 > 1.1 / 0.2 > 0.9 | 4.4 > 5.6 / 4.6 > 5.5 |

- **Why it leans further:** told the full 30 cm, the balance pictures a surfer deep in Compress, whose lean comes back by itself. So it holds little against it. The surfer's legs have hardly folded yet, and the lean goes on.
- **It is not the quick lean** (`leanIn=quick`). That one goes by the legs' own fold and never reads the height told, so it is the same in every arm of the swap and is not touched here. No lean before 0.8 s is made quicker.
- **What the switch does:** while R2 (Compress) is held, both balances take the numbers above by the legs' fold. Which of the two steers, and the most lean, keep the true height. With no button, with L2, and once the body is up, nothing changes.
- The gains change in one step as R2 comes, and the ankles don't kick: on even slopes of 0.20, 0.28 and 0.35 the feet's press moves at most 2 to 7 mm from one step to the next in the first 0.1 s (2 to 10 without the switch). On a wave it is not checked. *(Added 00:56 UTC, no ride of the
  count read.)*

**What is ridden.** Medium 6, 7, 8 and Big 6, 7, 8, seas that had no part in the choice: every wave of the first five periods, from 0, 6, 12 and 18 m nearer the beach, to both sides, the owner's address of 24 December. Three surfers on each start, each ridden whole: today's, the living
body, the living body with the switch. A pair counts when all three stand up; where only one of the two bodies stands up is told beside it. The rows:

- **(a)** R2 from 0.2 s after the stand, the stick over from 0.2 to 1.2 s;
- **(b)** R2 and the stick right at the stand;
- **(c)** row (a) from 0 m, where the owner starts, counted by itself: the six seas above and Medium 9, 10, 11 and Big 9, 10, 11 for 0 m alone, so that there are at least 40 pairs.

**The lines** (the count is `tools/gains.mjs`; numbers given for 126 or 40 pairs go by the pairs there are, rounded down):

1. Down by 5 s: at most 3 of 126 more than today's surfer, and at least half of the living body's extra falls gone. If the living body has none here, the second half can't be judged, and that is said.
2. Down by 2 s: at most 3 of 126 more than today's.
3. From 0 m alone: at most 2 of 40 more than today's by 5 s.
4. The nose at 1, 2 and 5 s: the middle of the pairs at most 1 degree behind today's. At 2 s the pairs more than 5 degrees behind may be at most 10 of 126 more than those more than 5 degrees ahead.
5. Row (b) by the lines 1, 2 and 4.
6. The same to the last bit, on rides that stand up and turn: with no button and with L2 (the living body with and without the switch), and with R2 without the living body (today's surfer with and without it).

If a line fails, the starts and the falls are named and nothing else is changed. If all are kept, this becomes the living body's own way and the switch goes.

### The gains by the legs while R2 is held: the count (25 December, 03:49 UTC)

**It does not pass, so the switch is taken out again.** It lived from 7b88a7ead to add139d31 on this branch, with its count program `tools/gains.mjs`. Two lines fail: in row (a) none of the living body's extra falls go away (it has only 2 on these seas), and in row (b) the nose is 1.6 and 1.5 degrees behind today's surfer at 1 and 2 s, where 1 is allowed.

Of 280 tries in each of the rows (a) and (b) 106 pairs count. In 56 only the living body stood up, in 118 nobody. For 0 m it is 138 tries: 46 pairs, in 32 one body alone (30 the living, 2 today's), in 60 nobody.

| today / living / living with the switch | (a) R2 from 0.2 s | (b) R2 and stick at the stand | (c) 0 m, row (a), twelve seas |
| --- | --- | --- | --- |
| pairs / starts / waves | 106 / 53 / 20 | 106 / 53 / 20 | 46 / 23 / 23 |
| down by 2 s | 15 / 16 / 13 | 16 / 19 / 16 | 6 / 8 / 6 |
| down by 5 s | 43 / 45 / 45 | 35 / 39 / 37 | 18 / 20 / 19 |
| 5 s, switch against today, by start: more / fewer, chance | 6 / 4, 0.377 | 7 / 4, 0.274 | 2 / 1, 0.500 |
| the same by wave | 5 / 3, 0.363 | 5 / 3, 0.363 | 2 / 1, 0.500 |
| 5 s, switch against living, by start | 2 / 2, 0.688 | 1 / 3, 0.313 | 1 / 1, 0.750 |
| nose, living against today at 1, 2, 5 s, degrees | +2.3, +2.8, +2.6 | +0.8, +0.6, +0.8 | +2.3, +3.4, +1.6 |
| nose, with the switch | -0.3, -0.2, -0.3 | **-1.6, -1.5**, -0.3 | -0.4, -1.1, -2.2 |
| over 5 degrees behind / ahead at 2 s, living | 3 / 27 of 89 | 4 / 9 of 87 | 0 / 13 of 38 |
| the same with the switch | 10 / 4 of 89 | 10 / 2 of 88 | 7 / 2 of 40 |

| line | (a) | (b) |
| --- | --- | --- |
| 1. down by 5 s, at most 2 of 106 more than today | +2, kept | +2, kept |
| 1. at least half of the living body's extra falls gone | **0 of 2, fails** | 2 of 4, kept |
| 2. down by 2 s, at most 2 more | -2, kept | 0, kept |
| 3. from 0 m, at most 2 of 46 more by 5 s | +1, kept | |
| 4. nose, at most 1 degree behind | -0.3, -0.2, -0.3, kept | **-1.6, -1.5, -0.3, fails** |
| 4. spread at 2 s, at most 8 more behind than ahead | 6, kept | 8, kept |
| 6. the same to the last bit elsewhere | 60 of 60 rides, 26 of them stood up | |

- **The extra falls of the first count are not seen again.** On seas 2 to 5 the living body had 53 falls by 5 s and today's surfer 39, of 126. On these seas it is 45 and 43 of 106 (by start 6 more, 4 fewer, 0.377). At the first rate 12 more were to be expected, not 2. The first seas raised the question, so they
  lean against the new body. All fourteen seas together: 98 and 82 of 232.
- **The switch does what it was built for, and it isn't needed for much here.** It takes the lean back, and with it 2 to 3 degrees of nose at 1 and 2 s. It saves 3 falls by 2 s in each row and 0 and 2 by 5 s.
- **By the same lines the living body as it is** keeps row (a) (+2 by 5 s, +1 by 2 s, the nose ahead) and fails row (b) (+4 by 5 s and +3 by 2 s, 2 allowed). These lines were not written for it.
- **Beside the pairs:** the 56 starts on which only the living body stands are poor ones: 37 are down by 5 s in (a) and 26 in (b). Of all 280 tries still up at 5 s: 63 today, 80 living, 81 with the switch in (a); 71, 97 and 98 in (b).
- The bundle rides as before the change: 16 of 16 rides of Big 3 wave 2 are the same. The counts by wave were added to `tools/gains.mjs` after the rides were read; the lines' numbers are those of the program as committed before.

### Every try to stand up, by swell, and the line for six fresh Medium seas

*25 December, 03:54 UTC. The line below is written before the first of the six seas was ridden.*

Counted by every try that sets out, whether the surfer stands up or not (`tools/tries.mjs`), today's surfer > the living body, up 5 s after the stand:

| | Medium | Big | both |
| --- | --- | --- | --- |
| (a) seas 2 to 5 | 35 > 33 of 160 | 53 > 62 of 200 | 88 > 95 of 360 |
| (a) seas 6 to 8 | 23 > 20 of 120 | 40 > 60 of 160 | 63 > 80 of 280 |
| (a) all | **58 > 53 of 280** | **93 > 122 of 360** | 151 > 175 of 640 |
| (a) all, by wave: more / fewer, chance | 2 / 8, 0.055 | 19 / 6, 0.007 | 21 / 14, 0.155 |
| (a) all, up at 2 s | 88 > 98 | 119 > 167 | 207 > 265 |
| (a) all, stood up | 108 > 126 | 126 > 220 | 234 > 346 |
| (b) seas 6 to 8 | 30 > 30 of 120 | 41 > 67 of 160 | 71 > 97 of 280 |

The gain is on Big. On Medium more surfers stand up and fewer still ride after 5 s, near chance. Row (b) on seas 2 to 5 is being ridden.

**The line.** Medium 9 to 14, rows (a) and (b), from 0, 6, 12 and 18 m to both sides, both bodies, every wave of the first five periods, all tries counted:

- on these six seas alone, row (a), at most 5 fewer of 240 tries with the living body up 5 s after the stand than today's surfer (for another number of tries in proportion, rounded down);
- on all Medium seas together, row (a), by wave: the one-sided chance on the losing side is not under 0.10.

Row (b) and "up at 2 s" are told beside it, without a line.

### The way up went into the board: the path's heights are over the deck now

*25 December, 03:59 UTC. The lines at the end are written before the first ride of the count is back.*

**The fault.** The path of the way up (`RISE`) gives each part's height over the deck. The deck itself lies 7 cm up in the board's frame, and that came in only with what the lying pose and the landing differ from the path by: the one fades out over 0.5 s, the other comes in slowly until 1.08 s. Between them up to 4 cm of
deck were missing, for every part. So the body, and the drawing with it, went into the board and pushed itself out again. The give under the push is only 0.5 to 1.3 cm; an earlier note put all of it down to that. Now each part goes by the deck under it (`riseAt`), and the times of the hands, the feet and the stand are the same.

On an even slope of 0.28, where the ride has the parts, cm over the deck, before > now:

| s after the pop | 0.1 | 0.2 | 0.3 | 0.4 | 0.5 | 0.6 | 0.8 | 1.0 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hips | 9.2 > 9.7 | 6.3 > 8.4 | **3.8 > 8.0** | 6.1 > 11.3 | 17.7 > 22.1 | 35.9 > 38.6 | 53.0 > 53.7 | 52.5 > 51.8 |
| chest | 18.1 > 18.5 | 19.0 > 21.0 | 21.3 > 25.2 | 25.3 > 30.2 | 29.8 > 33.9 | 34.1 > 36.6 | 49.7 > 50.5 | 60.8 > 60.9 |
| arm (its middle) | 2.7 > 5.5 | **0.0 > 5.9** | 5.0 > 10.4 | 10.9 > 16.2 | 14.7 > 19.3 | 18.2 > 21.4 | 28.3 > 28.9 | 37.8 > 38.7 |
| leg (its middle, by the knee) | 4.5 > 4.9 | 1.3 > 3.3 | **-1.6 > 2.3** | -0.4 > 4.5 | 3.7 > 8.1 | 9.9 > 13.1 | 19.2 > 19.9 | 24.2 > 24.8 |

**The push on the board**, in body weights, from the pop to the stand:

| even slope | largest | lightest moment before it | lightest of all |
| --- | --- | --- | --- |
| 0.20 | 1.01 > 1.03 | 0.53 > 0.63 | 0.53 > 0.63 |
| 0.28 | 1.08 > 1.01 | 0.63 > 0.71 | 0.58 > 0.67 |
| 0.35 | 1.31 > 1.21 | 0.21 > 0.48 | 0.21 > 0.48 |

Lying down again (`DOWN`) goes by the same kind of path and has the same fault. It is not changed here.

**The count again.** Every ride of the living body changes, so the tables above belong to the old path. Both bodies in one process, the owner's address of 24 December, from 0, 6, 12 and 18 m to both sides, every wave of the first five periods: rows (a) and (b) on Medium and Big 2 to 8 and on Medium 9 to 14, and from 0 m alone on
Big 9 to 11 as well. The six Medium seas and their line of 03:54 UTC were never ridden; these lines take their place. The count is `tools/tries.mjs`.

Per try, up 5 s after the stand, row (a), whether they stand up or not:

1. Big: not fewer than today's surfer.
2. Medium, all its seas together: fewer by at most 2 % of the tries, and by wave the one-sided chance on the losing side is not under 0.10.

Per pair (both bodies stand up):

3. Down by 5 s, rows (a) and (b) each: more than today's by at most 4 % of the pairs.
4. Down by 2 s, rows (a) and (b) each: at most 3 %.
5. From 0 m, row (a), on Medium and Big 6 to 11, down by 5 s: at most 5 %.
6. The nose at 1 and 2 s, rows (a) and (b) each: the middle of the pairs at most 1 degree behind today's.

Beside it, without a line: up at 2 s, and on their feet at all.

**A first look, 04:21 UTC:** Medium 4 and Big 4, row (a), 80 tries, the same as ridden on the old path. Up 5 s after the stand: 21 on the old path, 21 on the new, 19 for today's surfer (Medium 4 > 5, Big 17 > 16). The path does not cost tries here.

### The count on the new path (25 December, 07:41 UTC)

*All 27 seas, none cut short. The lines are those of 03:59 UTC. The counts are `tools/tries.mjs` and `tools/pairs.mjs`.*

**Three of the lines fail, each by less than one ride.** Today's surfer > the living body:

| line | | allowed | |
| --- | --- | --- | --- |
| 1. Big, tries up at 5 s, row (a) | 93 > 124 of 360 | not fewer | holds |
| 2. Medium, tries up at 5 s, row (a) | 115 > 112 of 520; by wave more on 10, fewer on 12, chance 0.42 | 10.4 fewer, 0.10 | holds |
| 3. pairs down by 5 s, row (a) | 156 > 171 of 360 | 14.4 more | **fails, 15** |
| 3. the same, row (b) | 131 > 132 of 360 | 14.4 more | holds |
| 4. pairs down by 2 s, row (a) | 42 > 53 of 360 | 10.8 more | **fails, 11** |
| 4. the same, row (b) | 48 > 55 of 360 | 10.8 more | holds |
| 5. pairs from 0 m, down by 5 s, row (a) | 18 > 21 of 46 | 2.3 more | **fails, 3** |
| 6. the nose at 1 and 2 s, row (a); row (b) | +2.4, +3.0; +0.7, +0.4 degrees | 1 behind | holds |

**Every try, by swell:**

| | tries | on their feet | up at 2 s | up at 5 s |
| --- | --- | --- | --- | --- |
| Medium, row (a) | 520 | 242 > 276 | 205 > 223 | 115 > 112 |
| of these seas 2 to 5, 6 to 8, 9 to 14 | 160, 120, 240 | | | 35 > 33, 23 > 20, 57 > 59 |
| Medium, row (b) | 520 | 242 > 276 | 202 > 220 | 139 > 150 |
| Big, row (a) | 360 | 126 > 220 | 119 > 167 | 93 > 124 |
| Big, row (b) | 360 | 126 > 220 | 116 > 184 | 95 > 146 |

So whoever tries for a wave is as well off on Medium and better off on Big, because the living body stands up more often. Of two surfers who both stand, the living one falls a little sooner with R2 from 0.2 s.

**The extra falls of the pairs are on Big, 0.9 to 1.5 s after the stand:**

| pairs | | down at 0 to 0.9 s | 0.9 to 1.5 | 1.5 to 2 | 2 to 5 | up after 5 s | lean 0.5 s after the stand, middle |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Medium, row (a) | 236 | 7 > 2 | 16 > 19 | 12 > 16 | 88 > 93 | 113 > 106 | 6.4 > 9.0 degrees |
| Medium, row (b) | 236 | 1 > 0 | 21 > 18 | 16 > 22 | 62 > 57 | 136 > 139 | 15.8 > 18.5 |
| Big, row (a) | 124 | 2 > 1 | **4 > 13** | 1 > 2 | 26 > 25 | 91 > 83 | 7.3 > 9.5 |
| Big, row (b) | 124 | 2 > 1 | **5 > 12** | 3 > 2 | 21 > 20 | 93 > 89 | 15.5 > 17.8 |

The living body leans 2 to 3 degrees further 0.5 s after the stand. That the sooner lean causes the falls is likely and not shown. It is no clock in the body: the point under the feet first leaves the sole anywhere from 0.9 to 1.4 s after the stand. Nor is it the new path: on the 360 tries on Big
that were ridden on both paths, with today's rides the same to the bit, 122 were up at 5 s on the old one and 124 on the new, and of 124 pairs 15 and 16 were down by 2 s (today 7). By wave, down by 2 s on Big is worse on 6 and better on 2, chance 0.14.

**The held turn and L2 from the stand**, Big 2 and Medium 3, 32 pairs each, no line:

| | down by 2 s | by 5 s |
| --- | --- | --- |
| the stick over for 2.5 s, nothing held | **6 > 15** | 25 > 29 |
| the same, R2 | 2 > 4 | 25 > 26 |
| the same, L2 | 20 > 8 | 30 > 30 |
| L2 from the stand, the stick from 0.2 to 1.2 s | 22 > 9 | 26 > 15 |

**One of them turned round:** nothing held, 12 > 5 of 180 in the older count and 6 > 15 of 32 now. All of it is on Big 2 (4 > 13 of 20 pairs, the nine new falls on three waves; Medium 3 has 2 > 2 of 12), and eight of the nine new falls come 1.15 to 1.3 s after the stand. The older count was ridden before the straight waves came into the owner's
game, and no ride with nothing held on Big 2's straight waves exists on the old path, so the sea and the path can't be told apart by this. A hint, no more: on Big 6, straight waves and the old path, 5 of 10 standing living
surfers with nothing held and the stick over from 0.2 to 1.2 s fell at 1.25 to 1.4 s as well; today's surfer was not ridden there.

**How it stands** (the coordinator's word, 25 December): three pair lines fail by less than one ride each; the film goes with these numbers and the owner decides. The reason: per try far more surfers get to their feet and stay up on Big (up at 5 s 31 and 51 more of 360), and Medium holds (3 fewer
and 11 more of 520). Against it stand the early falls on Big, 0.9 to 1.5 s after the stand (4 > 13 and 5 > 12 of 124 pairs). That is a real trade, and the question to the owner tells it in its first lines. No line is loosened, and the tries that were closed stay closed. The rows with nothing held are counted
before the owner is asked (below).

**The pairs only the living body loses on Big between 0.9 and 1.5 s**, read from the rides above, all regular; rows (a) and (b) on seas 2 to 8, nothing held (the stick over for 2.5 s) on sea 2 only. Today's surfer > the living body; lean of the body and roll of the board into the turn at 0.3, 0.5 and 0.8 s
after the stand, degrees; the bar's lowest before 0.9 s.

| sea, wave | from | hands, stick | down after, s | speed at the stand, m/s | lean | roll of the board | lowest bar |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2, 4 | 6 m | nothing held, left | 3.97 > 1.17 | 9.5 > 9.8 | 5, 13, 23 > 8, 21, 31 | 2, 7, 15 > 4, 15, 25 | 0.33 > 0.20 |
| 2, 4 | 6 m | nothing held, right | up > 1.15 | 9.5 > 9.8 | 7, 15, 24 > 8, 21, 31 | 4, 8, 16 > 4, 15, 25 | 0.34 > 0.20 |
| 2, 5 | 0 m | (a), left | up > 1.20 | 7.0 > 7.3 | 0, 3, 14 > 1, 7, 23 | -1, 1, 8 > -1, 6, 13 | 0.38 > 0.41 |
| 2, 5 | 0 m | (a), right | up > 1.20 | 7.0 > 7.3 | 1, 5, 16 > 1, 8, 23 | 1, 3, 9 > 0, 6, 13 | 0.38 > 0.41 |
| 2, 5 | 0 m | (b), left | up > 1.08 | 7.0 > 7.3 | 4, 9, 17 > 7, 15, 24 | 1, 6, 5 > 5, 9, 14 | 0.38 > 0.40 |
| 2, 5 | 0 m | nothing held, left | 4.37 > 1.18 | 7.0 > 7.3 | 4, 10, 16 > 4, 11, 16 | 2, 7, 11 > 3, 10, 12 | 0.38 > 0.41 |
| 2, 5 | 0 m | nothing held, right | up > 1.18 | 7.0 > 7.3 | 5, 11, 18 > 5, 12, 17 | 3, 9, 12 > 3, 11, 13 | 0.38 > 0.40 |
| 2, 5 | 18 m | (b), left | up > 0.93 | 9.8 > 9.7 | 6, 17, 36 > 8, 19, 36 | 3, 10, 26 > 3, 11, 25 | 0.18 > 0.14 |
| 2, 5 | 18 m | nothing held, left | 3.05 > 1.25 | 9.8 > 9.7 | 7, 18, 30 > 8, 21, 36 | 4, 12, 23 > 4, 15, 28 | 0.33 > 0.23 |
| 2, 5 | 18 m | nothing held, right | up > 1.28 | 9.8 > 9.7 | 7, 18, 29 > 9, 22, 37 | 4, 12, 22 > 5, 16, 30 | 0.36 > 0.23 |
| 2, 6 | 0 m | (a), left | up > 1.28 | 9.4 > 8.8 | 1, 7, 31 > 1, 9, 35 | -1, 4, 22 > -1, 4, 26 | 0.08 > 0.04 |
| 2, 6 | 0 m | (a), right | up > 1.28 | 9.4 > 8.8 | 2, 9, 31 > 1, 11, 35 | 1, 4, 23 > 1, 5, 26 | 0.11 > 0.06 |
| 2, 6 | 0 m | nothing held, left | 3.67 > 1.30 | 9.4 > 8.8 | 6, 14, 27 > 8, 21, 34 | 2, 9, 19 > 3, 14, 28 | 0.29 > 0.00 |
| 2, 6 | 0 m | nothing held, right | up > 1.30 | 9.4 > 8.8 | 9, 20, 27 > 8, 23, 33 | 7, 14, 19 > 4, 18, 28 | 0.37 > 0.00 |
| 3, 2 | 0 m | (a), left | up > 1.22 | 9.4 > 9.1 | 1, 7, 25 > 3, 7, 22 | -2, 3, 15 > -4, 1, 14 | 0.35 > 0.37 |
| 3, 2 | 0 m | (a), right | up > 1.30 | 9.4 > 9.1 | 2, 8, 26 > 5, 11, 26 | 1, 3, 16 > 4, 5, 17 | 0.36 > 0.38 |
| 3, 2 | 0 m | (b), left | up > 1.07 | 9.4 > 9.1 | 4, 13, 26 > 6, 13, 22 | 1, 4, 13 > 0, 2, 9 | 0.38 > 0.41 |
| 3, 2 | 0 m | (b), right | up > 1.10 | 9.4 > 9.1 | 6, 14, 28 > 9, 18, 26 | 4, 6, 15 > 5, 7, 13 | 0.38 > 0.41 |
| 3, 2 | 18 m | (b), left | up > 0.93 | 9.4 > 9.7 | 8, 21, 33 > 9, 21, 31 | 4, 15, 21 > 4, 12, 17 | 0.18 > 0.19 |
| 5, 6 | 0 m | (a), right | up > 1.35 | 10.7 > 9.5 | 1, 8, 30 > 4, 4, 31 | -1, 4, 21 > 0, -1, 23 | 0.00 > 0.00 |
| 5, 6 | 6 m | (a), right | up > 1.12 | 11.6 > 11.3 | 0, 11, 28 > 3, 17, 32 | -1, 6, 19 > -4, 11, 23 | 0.09 > 0.05 |
| 5, 7 | 18 m | (b), left | up > 1.20 | 10.0 > 7.5 | 4, 19, 20 > 7, 17, 36 | -1, 18, 10 > 10, 21, 43 | 0.10 > 0.35 |
| 5, 7 | 18 m | (b), right | 4.72 > 1.20 | 10.0 > 7.5 | 10, 26, 17 > 7, 17, 36 | 9, 23, 7 > -10, -21, -43 | 0.05 > 0.35 |
| 6, 4 | 12 m | (b), left | 4.87 > 0.98 | 9.4 > 10.0 | 8, 22, 37 > 11, 22, 37 | 5, 15, 26 > 7, 14, 28 | 0.00 > 0.00 |
| 7, 2 | 6 m | (a), right | 2.30 > 1.00 | 7.2 > 6.3 | 0, 2, 5 > 6, 11, 24 | 1, 1, 7 > -6, -14, -30 | 0.47 > 0.31 |
| 7, 3 | 18 m | (a), left | 1.82 > 1.20 | 7.4 > 7.1 | 2, 2, 13 > 1, 7, 23 | -6, -2, 21 > 0, 9, 27 | 0.47 > 0.46 |
| 7, 3 | 18 m | (a), right | 2.03 > 1.32 | 7.4 > 7.1 | 3, 7, 15 > 1, 6, 21 | 6, 7, 22 > -2, 7, 24 | 0.47 > 0.46 |
| 7, 3 | 18 m | (b), left | 1.70 > 1.23 | 7.4 > 7.1 | 3, 7, 18 > 8, 20, 25 | -3, 8, 25 > 9, 27, 38 | 0.41 > 0.39 |
| 7, 3 | 18 m | (b), right | 1.83 > 1.42 | 7.4 > 7.1 | 5, 12, 21 > 6, 16, 20 | 7, 14, 24 > 5, 20, 31 | 0.42 > 0.39 |

Measured: they are 29 pairs of 268, from 12 of 62 starts on 9 of 28 waves; four waves (2/5, 3/2, 2/6, 7/3) give 21 of them, and 2/5 loses in all three rows, 3/2 and 7/3 in (a) and (b), 2/6 in (a) and with nothing held. There is no speed band: 6.3 to 11.3 m/s at the stand, today 7.0 to 11.6, and the other pairs have 9.1 to 9.6 in the middle, by row, as these have 8.8 to 9.7. The other way round, only
today's surfer down in that time, it is 6 pairs on 3 waves. Where the living body leans over 3 degrees further at 0.8 s, 18 of 93 pairs are lost, elsewhere 11 of 168 (7 pairs were down before that). With R2 the feet's point runs off the sole 0.8 to 1.1 s after the stick goes over, in row (a) as in row (b), so the falls
keep the turn's time and not a time of the new body.

A guess: the further lean is part of it. No one cause stands out: 11 of the 29 fall without it, and Big 2 wave 5 from 0 m with nothing held leans the same 16 degrees at 0.8 s in both bodies and only the living one falls. So no change is proposed here; caps on the lean and a quicker lean before 0.8 s are closed tries.

### Nothing held: the lines, written before the rides

*25 December, 07:56 UTC. The rides of Big 2 and Medium 3 in the table above are known; those of the seas below are not.*

The owner turns standing tall on the keyboard, and Big 2 lost there. **What is ridden:** Big 3, 4, 5, 6 and Medium 4, 5, 6, every wave of the first five periods, from 0, 6, 12 and 18 m, nothing held, the stick to either side, regular and goofy, today's surfer and the living body on its new path. Two rows: the stick over for
2.5 s from the stand, and over from 0.2 to 1.2 s. One process for each sea and side. **To tell the path from the sea**, without a line: Big 2 in both rows on the new path, and the living body on the old path (`48b9dfdc3`, before the path was mended).
All of them are counted, by `tools/tall.mjs`.

The lines, for each swell and each of the two rows by itself:

1. Pairs down by 2 s: at most 4 % of the pairs more than today's.
2. Pairs down by 5 s: at most 4 % more.
3. Every try, up at 5 s: not fewer than today's.
4. The nose at 5 s, the middle of the pairs where both are still up: at most 1 degree behind today's.

It fails clearly, and is reported at once, if on Big 3, 4 and 5 together either row has over 8 % of the pairs more down by 2 s. The four surfers of a start (two sides, two feet) are near-copies, so the number of waves with more and with fewer falls is told beside each line.

### Nothing held: it fails clearly on Big (25 December, 16:02 UTC)

*Big 3, 4 and 5, 24 starts on 12 waves where both bodies stand.*

| today > the living body | down by 2 s | down by 5 s | every try, up at 5 s |
| --- | --- | --- | --- |
| the stick over from 0.2 to 1.2 s | **24 > 56 of 96** | 52 > 70 of 96 | 48 > 50 of 288 |
| the stick over for 2.5 s from the stand | **24 > 80 of 96** | 78 > 90 of 96 | 20 > 10 of 288 |

At most 3.8 pairs more are allowed. By wave, down by 2 s: 8 more and none fewer (0.004); 9 more and 1 fewer (0.011). By 5 s only 3 more and none fewer (0.125), 4 more and 1 fewer (0.19).

**The two feet are one ride.** With nothing held a goofy surfer rides as a regular one does: of the 300 rides that stand, 263 end at the same hundredth of a second and the other 37 fall 0.02 to 0.25 s apart; none falls on one foot only. So the 96 pairs are 48 different ones. From here on only the regular surfer is ridden.

**On Medium 4, 5 and 6 every line holds, two of them only just** (104 pairs, 52 different ones, 240 tries, 4.2 pairs more allowed):

| today > the living body | down by 2 s | down by 5 s | every try, up at 5 s | the nose at 5 s |
| --- | --- | --- | --- | --- |
| the stick over from 0.2 to 1.2 s | 16 > 20 | 84 > 76 | 20 > 28 | 3.2 degrees ahead, 16 pairs |
| the stick over for 2.5 s from the stand | 24 > 28 | 104 > 104 | 0 > 0 | nobody is up |

### Nothing held: the cause by swapping, the line written before the rides

*25 December, 16:12 UTC. Known are the rides just above, both bodies as they are. No swapped ride with nothing held has been ridden.*

**What is ridden** (`tools/swap/sea.ts` with `ROWS=none`): the same 24 starts of Big 3, 4 and 5, regular, the stick to either side, both rows, 48 pairs a row. Copies ride from the first step of standing on, each with one thing changed:

- the living body: as it is; told the legs' fold in all three uses (today's rule); with only the gains by the legs' fold; with the stick 0.1 s later;
- today's surfer: as it is; told the true height.

**The line.** A thing is the cause if today's value in the living body takes at least half of the extra falls away, by 2 s and by 5 s, and the new value in today's surfer brings at least half of them, by wave with a chance under 0.05. The chance is asked of the falls by 2 s, in each row by itself. By 5 s it
is told and not asked: the extra falls themselves are there on 3 and 4 waves of 12, so not even a full cure could come under 0.05.

A check first: the copies with nothing changed must fall at the same hundredth of a second as the rides above.

### Nothing held: the cause is the height the balance is told (25 December, 17:16 UTC)

*Big 3, 4 and 5, 48 pairs a row, 24 starts on 12 waves. All 192 copies with nothing changed fall when the rides they were copied from do.*

| down by 2 s, by 5 s | the stick from 0.2 to 1.2 s | by wave at 2 s | the stick for 2.5 s | by wave at 2 s |
| --- | --- | --- | --- | --- |
| today's surfer | 12, 26 | | 12, 39 | |
| **told the true height** | **21, 32** | 6 more, none fewer, 0.016 | **39, 46** | 9 and none, 0.002 |
| the living body | 28, 35 | | 40, 45 | |
| **told the legs' fold** | **14, 28** | 6 fewer, none more, 0.016 | **15, 39** | 10 and none, 0.001 |
| only the gains by the fold | 15, 29 | 6 and none, 0.016 | 18, 42 | 10 and none, 0.001 |
| the stick 0.1 s later | 18, 32 | 4 and none, 0.063 | 35, 44 | 5 fewer, 1 more, 0.109 |

**The line holds both ways in both rows.** Of the extra falls by 2 s today's rule takes 14 of 16 and 25 of 28 away, and the true height brings today's surfer 9 of 16 and 27 of 28. By 5 s it is 7 of 9 and 6 of 6, and 6 of 9 and 7 of 6.

**How it throws the surfer.** Told of a low body the balance presses harder. With the stick held from the stand the lean is 21 degrees after 0.5 s where today's surfer has 17, and the feet's press passes the edge of the sole (13 cm) within 1.4 s in 32 of 48 rides against 13, with the legs' fold in 16. With the short stick
it is 27, 11 and 15. Then the balance is lost, 1.2 to 1.3 s after the stand in the middle.

**What it costs in turn.** Told the legs' fold the living body's nose is 1.0 degree behind today's surfer at 1 s in both rows, 1.3 and 1.9 at 2 s, 1.4 and 2.4 at 5 s (the middle of the pairs).

### Nothing held: one candidate, and its lines, written before the rides

*25 December, 16:12 UTC. It is ridden only if the height told is the cause.*

**The candidate:** from the first step of standing on the living body is told what today's surfer is told, the legs' own fold: `HANDOVER.depth` 0. Nothing else changes, and if it holds the rule goes out of the code. It is the older idea of `lyingGains` made simpler, and it gets one count and no more.

**What is ridden:** Big 2, 6 and 7, Medium 4, 5 and 6, every wave of the first five periods, from 0, 6, 12 and 18 m, the stick to either side, regular. Three rows: nothing held with the stick over from 0.2 to 1.2 s; nothing held with the stick over for 2.5 s from the stand; R2 from 0.2 s with the stick
from 0.2 to 1.2 s. Big 3, 4 and 5 chose the candidate and are not counted.

**The lines, for each swell and each row by itself:**

1. Pairs down by 2 s: at most 4 % of the pairs more than today's.
2. Pairs down by 5 s: at most 4 % more.
3. Every try, up at 5 s: not fewer than today's.
4. The nose at 2 s and at 5 s, the middle of the pairs where both are still up: at most 3 degrees behind today's.

Told without a line: the nose at 1 s, the number of waves with more and with fewer falls, and the living body as it is beside both. If a line fails there is no second candidate.

### Nothing held: the candidate misses a line on Big, with R2 (25 December, 17:50 UTC)

*Told the legs' own fold from the first step of standing on. The seas did not choose it. Today's surfer > the living body as it is > the candidate.*

| pairs | down by 2 s | at most | down by 5 s | every try, up at 5 s | nose at 1, 2, 5 s, degrees |
| --- | --- | --- | --- | --- | --- |
| **Big 2, 6, 7, R2 from 0.2 s**, 54 | 2 > 8 > **6** | 4, **missed** | 14 > 19 > 16 | 40 > 51 > 54 of 168 | -1.0, -0.7, -0.4 |
| Big 7, nothing held, the stick from 0.2 to 1.2 s, 22 | 6 > 5 > 4 | 6 | 9 > 10 > 9 | 13 > 21 > 33 of 72 | -0.8, -2.2, **-5.6** (11 pairs) |
| Big 7, nothing held, the stick for 2.5 s, 22 | 8 > 10 > 4 | 8 | 21 > 19 > 18 | 1 > 3 > 12 of 72 | -2.3, -2.5, one pair |
| Big 2, the same row, 20 | 4 > 13 > 5 | 4 | 13 > 17 > 13 | 7 and 7 of 56 | |
| Medium 4, 5, 6, R2 from 0.2 s, 52 | 7 > 9 > 4 | 9 | 26 > 31 > 22 | 26 > 21 > 30 of 120 | -2.6, -1.4, +1.5 |
| Medium 4, 5, 6, nothing held, 0.2 to 1.2 s, 52 | 8 > 10 > 9 | 10 | 42 > 38 > 40 | 10 > 14 > 12 of 120 | -2.3, -1.9, +2.1 |
| Medium 4, 5, 6, nothing held, 2.5 s, 52 | 12 > 14 > 13 | 14 | 52 > 52 > 52 | 0 > 0 > 0 of 120 | -3.5, -3.0, nobody up |

A line is for a swell, so the single Big seas with nothing held are only told. Today's rides there on Big 6 and in one row of Big 2 are still coming from the other computer. Whatever they say, the count is lost on the first row, and there is no second candidate.

**The four pairs that only the candidate loses by 2 s, on three waves:**

| R2 from 0.2 s, the stick from 0.2 to 1.2 s | stands at, s | down after, s: today > as it is > the candidate |
| --- | --- | --- |
| Big 2 wave 6 from 0 m, left | 12.00 > 12.35 | over 5 > 1.28 > 1.32 |
| Big 2 wave 6 from 0 m, right | 12.00 > 12.35 | over 5 > 1.28 > 1.35 |
| Big 7 wave 2 from 6 m, right | 19.65 > 19.78 | 2.30 > 1.00 > 0.92 |
| Big 7 wave 3 from 18 m, right | 11.35 > 11.52 | 2.03 > 1.32 > 1.80 |

In all four the living body falls with either height told, and it stands up 0.13 to 0.35 s later and 0.3 to 0.9 m/s slower than today's surfer. So here the pop-up is another one, and the height told after it does not help. In the middle of all 54 pairs it stands neither later nor slower. That is a lead from four pairs, read afterwards.

### The height told is out of the code

The coordinator took the candidate into `?lying=body` on 25 December: it is better than the body as it was in every row but one (Medium, nothing held, the short stick, down by 5 s: 38 and 40 of 52). `HANDOVER` and `toldDepth` are gone, and with them `missing`. On Medium 4 the 96 rides of the candidate and 16 of today's
surfer are the same to the bit without the rule. The arms of `tools/swap` that tell a height need a commit up to `a8c331910`.

Two things show in the tests. The first turn still starts right after the stand: the nose is no more than 4 degrees behind the stiff body's. And on one of the 24 slopes of the drawing's test a hand swings back faster half a second after the stand (11 cm a picture in a picture, 3 to 5 elsewhere); that is the stand's own arm: today's surfer
does it on nearly every slope there, 4 to 11 cm. The test's line for hands and elbows now ends 0.45 s after the stand; knees and feet as before.

**The last rows on Big, 18:14 UTC (no line, only for the record).** Nothing held on Big 2, 6 and 7 (54 pairs, today > the body as it was > this one), down by 2 s: the long stick 14 > 35 > 11, the short one 11 > 20 > 10; by 5 s 45 > 48 > 42 and 21 > 30 > 23; tries of 168 still up at 5 s 9 > 6 > 24 and 33 > 35 > 56. The nose at 2 and 5 s is never
more than 1.5 degrees behind today's. All the lines hold there; what misses is Big with R2.

### The board's tilt at the stand: the question and the line, written before the runs

*25 December, 18:08 UTC. Known: the stored rides with R2 on ten Big and thirteen Medium seas. No ride with a swapped tilt has been ridden, no way up has been read step by step.*

**What was seen.** A surfer who stands up on a board rolled by 3 degrees or more falls early far more often: with the living body as it is 19 of 30 rides on Big are down by 2 s against 43 of 216 on a flatter board. By starts, since a start's two rides differ only after the stand: 15 of the 123 Big starts where the living body
stands are tilted, 1 of the 69 of today's surfer; on Medium 9 of 138 and 11 of 121. In 11 of the 15 today's surfer does not stand up from that start at all. At the press the board is rolled by 3 degrees or more in about seven of ten starts with either body, from the stroke, so most ways up take a tilt out.

**What is ridden** (`tools/swap/tilt.ts`): the waves with those starts, seven Big seas and ten Medium ones, and Big 2 wave 6, both bodies, every distance. First the way up, a line each 0.1 s from a second before the press: the board's roll and its rate, where the body's middle is beside the board's and how it moves, where hands and feet
press, and who turns the board (`BoardBody.roll`: the water, the fins, the rails, the surfer). Then again, and from the first step of standing on copies ride R2 from 0.2 s with the stick from 0.2 to 1.2 s to either side, the balance told the legs' fold.

**The swap.** A tilted start (3 degrees or more) and a level one (under 1.5) trade the board's roll and its rate at the stand, and nothing else. The level partner is the other body on the same start, and the nearest start of the same wave with the same body.

**The line.** Only pairs count where the tilted one is down by 2 s and the level one is not. The tilt is the cause if in at least two thirds of them the tilted one stays up with the level roll, and in at least two thirds the level one falls with the tilted roll. Told beside it: the number of starts and waves behind them, Big and
Medium apart, and the same with the body's own lean swapped too. Under six such starts it can't be told.

**What I expect:** on Big the falls follow the tilt; on Medium they do not, because its tilted starts are nearly all from 18 m, slow and in white water, where the tilt is a sign of the place.

### The tilt is only a sign: read on Big, 19:26 UTC

*Eight Big seas, 48 starts of the living body and 17 of today's surfer, R2 from 0.2 s, the stick from 0.2 to 1.2 s to either side. `tools/tilt.mjs`.*

**By the line above the tilt is not the cause.** Of the pairs where only the tilted one is down by 2 s:

| the level partner | pairs | starts, waves | the tilted one stays up with the level roll | the level one falls with the tilted roll |
| --- | --- | --- | --- | --- |
| the nearest start of the same wave, same body | 12 | 8, 6 | 2 | 9 |
| the other body on the same start | 4 | 3, 3 | 1 | 2 |
| the same two with the body's lean swapped too | 12 and 4 | | 4 and 1 | 7 and 2 |

A roll put under a surfer who stood level throws him in 11 of 16. But the ones who fell on a tilted board fall on a level one as well, 13 of 16. I had expected the falls to follow the tilt on Big; they do not. No cure for the tilt is built.

**Where it begins.** In two places, neither of them the push-up:

1. *Already lying.* The water slopes across the board: 5 to 7 degrees in the middle of the tilted ways up from 0.3 s before the press to 0.4 s after it, 1 to 2 in the level ones. The board runs aslant down the face. The push takes the stroke's own roll out within half a second; from 0.6 to 0.9 s the board lies on the water to 0.4 degrees, so
   it is still tilted by the water's 3 to 4.
2. *As the hands let go*, 0.90 to 1.15 s. There it leaves the water: roll rates of 45 to 50 degrees a second in the middle and up to 350, to either side, whatever way the water slopes. Step by step on Big 5 the reason shows: **the body is off the board there.** On its steep starts (nose 25 to 35 degrees down, over 10 m/s) the load on the
   deck is under 0.4 of the weight for 3 to 11 steps (0.05 to 0.18 s) in the last 0.3 s, often zero, then up to 2.2, and again.

**Which force.** In the first place the water's own, on a board that is not square to the wave. In the second none that would hold the board: with no weight on it the feet can't press it flat, and what the body's levelling still gives acts at the edge of the feet (the press stands at its limit, 23 cm out) on a board that turns freely.

**Why more often than today's surfer.** In 11 of the 15 tilted starts today's surfer doesn't stand at all, so the living body stands from harder places. And where both stand, today's is on the deck again by then: 2 of 17 starts with less than 0.7 of the weight in the last row before the stand, against 24 of 48.

**What the tilt is a sign of (found by looking, not a proof).** Thirteen numbers of the last tenth of a second were compared; the load on the deck goes with the falls best (in the last 0.1 s row, up to 0.08 s before the stand; the roll is the one at the stand itself). Down by 2 s, rides:

| | 0.7 of the weight and more on the deck | under 0.7 |
| --- | --- | --- |
| level or nearly, roll under 3 degrees | 4 of 40 | 5 of 24 |
| tilted, 3 degrees and more | 2 of 8 | 17 of 24 |

So 22 of the 28 falls come from the half that is light, and 17 from the quarter that is light and tilted: a board that has turned under a body that was off it. If the falls were dealt out to the starts by chance, that many come together on the light ones in 4 of 1000 deals; it is the best of thirteen, so take it as 5 of 100.
The water's slope across adds nothing to it (tilted: 6 of 10 on flat water, 13 of 22 on a slope). Which part of that moment throws the surfer is open: it is not the roll, nor the roll with the body's lean.

**[Corrected 25 December, 19:59 UTC.]** The first version of this part took the roll of the last 0.1 s row for the roll at the stand and said the tilt adds nothing among the light ones. With the roll at the stand itself it does; the swap above always used that one and is unchanged.

**Written before Medium is read (19:38 UTC):** if this is more than a find, the same split shows there: starts with less than 0.7 of the weight at the stand (that last row) are down by 2 s at least twice as often as the others. Medium is ridden on four of the ten seas named above (7, 8, 11, 14; eight waves): Big has decided the question.

**Read on Medium, 19:59 UTC** (four seas, 30 starts of the living body, 26 of today's surfer; Big 5 was read step by step before, Big 3 since).

- *The tilt is not the cause there either.* Only the tilted one is down in 10 pairs with each body (5 starts, 5 waves each): with the level roll 0 of 10 stay up, with either body; with the tilted roll 3 of 10 level ones fall with the living body and none with today's. That is what I had expected.
- *The light board is not confirmed.* Only one start of the living body is light at the stand there, and it stays up; of today's surfer four are, and all eight rides stay up. The loaded ones are down in 12 of 58 and 12 of 44. So "light at the stand" is a lead without a proof, and nothing more.
- The falls by 2 s are the tilted starts here too, with both bodies alike: 10 of 12 each, against 2 of 48 and 2 of 40. The living body's six all start 18 m out and stand up slow (6 to 8 m/s) with white water at the board. There the board swings from one side to the other all the way up, by up to 26 degrees each way, and nothing in the way up holds it: the body stays level, the board under it doesn't.

**So this ends here.** The tilt marks a stand in a bad place: aslant on a steep fast face on Big, in white water on Medium. What throws those surfers is in the place and in how the body comes onto the board there, not in the roll they stand up with.

### Joined with the rise as one path (the owner's game of 25 December, 18:40 UTC)

*25 December, 21:29 UTC. `e150d832e` (`standRise=path`, the new rise, on; the small repairs of the foam) is merged into this branch.*

**How the two ways of rising go together.** The living body's own way up runs until the stand. If L2 is held then, the path of `standRise=path` begins on the second standing step, from the height and the vertical speed the body has at that moment, and brings it into Crouch. Without L2 at the stand the ride stays the gentle rise.

**One repair.** While the path rises, `carryParts` now gets the parts' real speeds (`pathRate`: the path's speed as a part of its whole way), also after the rise's own time is over and the path still climbs. Without it the balance would have been told that the parts rest, or move at the older rise's pace. The constant `RISE_PATH` of `lyingBody.ts` is called `RISE_TIME`, since the path's file has one of that name.

**Across the stand, from 0.2 s before it to 0.4 s after** (`tools/swap/hips.ts`; 16 starts that stand, on Big 3 and Medium 3, 4 and 7; L2 pressed at the stand, or held since the pop-up's press: 32 rides, the path at work in every one). The line: from one step of 1/60 s to the next the hips' height leaps by no more than 1 cm beyond what their speed carries them, and their vertical speed changes by no more than 0.3 m/s.

| the worst of all | the hips' height, cm | their vertical speed, m/s | any part, cm |
| --- | --- | --- | --- |
| the living body, L2 from the stand (16) | 0.16 | 0.23 | 0.81 |
| L2 held since the press (16) | 0.18 | 0.19 | 0.56 |
| nothing held, no path (7) | 0.16 | 0.24 | 0.59 |
| today's surfer, L2 from the stand (4) | 0.72 | 0.16 | 9.0 |

**With the switch off nothing changed:** the rides at the owner's address on Medium 4 and Big 3, 4 and 5 are the same to the bit as in `e150d832e` (48 surfers who stand up, 41 of them with the stick over at 0.2 s), and so are 40,432 drawn pictures (with and without `bodyMoves=clips`, round back and older one).

**Tests.** The type check is clean; physics 299, game and water 649, the drawn body 892 pass. With the round back forced on in every test of the drawn body 52 fail, the same 52 by name as in the owner's game, none of them of getting up.

**Online** `lying` stays pinned off. `foamSlide`, `backShape` and `fallView` stand in `PAGE_ONLY` of the ride bench now.

### The last count: rows, lines and seas, before the first ride

*25 December, 21:29 UTC. Known: everything above. No sea named here has been ridden with this body, and no ride of this code with the owner's address of 25 December but the sixteen starts of the section before.*

**The two bodies.** Today's surfer of the owner's game (`e150d832e`, its 55 switches, `standRise=path` among them) and the same with `?lying=body`. Both paddle in from 0, 6, 12 and 18 m on every wave the drive finds and get up on the game's own cue; regular only. From the first step of standing on, copies ride on 5 s with every row of hands
(`tools/swap/count.ts`; a copy rides as a surfer who does all of it alone, 30 of 30 falls at the same step as in stored rides).

**The rows**, each with the first turn at 0.2 s and at 1.0 s after the stand, to either side:

| | the hands from the stand on | the stick |
| --- | --- | --- |
| R2 alone | R2 from 0.2 s | 1 s |
| L2 held, R2 pulsed | L2 from the stand; R2 from 0.3 to 1.2 s, then for 1.0 of every 1.3 s from 1.5 s on (the pump of `one-rise`) | 1 s |
| L2 held alone | L2 from the stand | 1 s |
| nothing held, long stick | | 2.5 s |
| nothing held, short stick | | 1 s |

**The seas:** Big and Medium, seeds 21 to 28 each, five periods. At about 18 pairs a sea, a row and a turn that is over 100 pairs a row, a size and a turn. If a row has fewer than 100 pairs when all are in, seeds 29 and 30 of that size are added for every row, whatever the count says.

**The lines**, for each row and size, both turns together:

1. Down by 2 s and by 5 s: at most 8 more of 100 pairs than today's surfer. (Set by the coordinator with this order. The rounds before it had 4; the table says both.)
2. Of all tries, no fewer on their feet at 5 s than today's.
3. The nose at 2 and at 5 s no more than 3 degrees behind today's, the middle of the pairs.

Told beside them: the same for each turn alone, on how many waves there are more and on how many fewer, and how many starts each body stands up from. This is the last round on these falls: whatever it says, the owner gets the film with both numbers.

**What I expect:** nothing held, L2 alone and the pump hold on both sizes; Medium holds all of it. R2 alone on Big is the open one: it had 7 more of 100 down by 2 s on the three seas of the candidate (2 > 6 of 54), and nothing in this join helps it.

**Not ridden by its end.** *26 December, 16:13 UTC.* The order set the end at 15:30 UTC. The other computer had started none of the 16 seas by then: they stand behind the turn at the top. So there is no number of this count, for or against, and the rows, seas and lines above stand as they were written.
What is known of this build is only what was ridden to choose the film: 48 starts on Big 3 and Medium 3 and 4, seas used before. Both bodies stand up from 20 of them, only the living one from 6, only today's from none. In 40 pairs of rides from there, only the living one is down by 5 s in 7, only today's in 1, both in 16, neither in 16.
All 7 fall 3.6 to 5.0 s after the stand. That is no count: the seas are known and too few.

**The film's rides** were chosen for what they show, so they prove nothing: lying and paddling on Big 3, getting up on Medium 3, a ride with the stick over and nothing held on Big 3, and one start on Big 3 from which only the living body stands up, which its label says.

### The drawn skin rests on the deck

The five surfers' skin before the hips' joint is 11.4 to 13.4 cm thick, and the hips come down to 8 cm over the deck, so the drawn belly and thighs would still be 3 to 6 cm in the board. On a body of its own the drawn trunk now stays 12 cm over the deck by the hips' joint (`OWN.rests`), eased, from
0.1 s after the pop until the hips are higher by themselves at about 0.45 s. This is drawing only: no ride changes, and without `?lying=body` nothing is drawn differently.

**Counted against the drawn board** (hull and pad, at each point's own place across it), not against `deckAt`, which is the deck's height along the middle line only: the deck is domed, 1.3 cm lower 10 cm from the middle, 3 cm lower at 15 cm and 4 to 5 cm lower where the hands lie. The deepest skin under it by way-up, cm,
middle / worst, below zero over the deck; chest and hands from 0.25 s, to the stand. Now: 34 way-ups on six waves, five surfers. The old path: 19 way-ups on eight waves, three surfers.

| | belly | thighs | knees | chest | hands | feet |
| --- | --- | --- | --- | --- | --- | --- |
| the old path, round back | 8.2 / 9.0 | 6.8 / 8.9 | 0.3 / 1.0 | 2.0 / 5.8 | -1.8 / 0.3 | 0.6 / 0.6 |
| the old path, older back | 8.8 / 10.0 | 8.0 / 9.1 | 0.4 / 1.1 | 4.4 / 8.3 | -1.8 / 0.3 | 0.6 / 0.7 |
| now, round back, from 0.1 s | 0.3 / 1.4 | 1.2 / 3.8 | -0.6 / -0.1 | -5.4 / -2.3 | -1.3 / 0.3 | 0.6 / 0.6 |
| now, older back, from 0.1 s | 0.9 / 1.3 | 1.8 / 4.0 | -0.5 / -0.1 | -2.9 / -0.4 | -1.4 / 0.3 | 0.6 / 3.2 |
| now, round back, from the pop itself | 1.8 / 4.0 | 1.9 / 4.9 | | | | |

**A named exception: the first 0.1 s after the pop.** The surfer still lies as before it there (the last row): belly up to 4.0 cm in the deck, thighs up to 4.9. That pose is the owner's own, and the limits of the way up (2 cm middle, 4 cm worst) are not meant to change it.

**The planted palms floated until the join below:** their lowest skin was 2.9 cm over the drawn deck in the middle of 6120 pictures (1.9 to 4.3), on the old path too, because they were put by the middle line's height. Counted by that line they had
seemed 2 cm deep, and for two hours they were lifted by 0.6 cm more here; that is out again.

**A named simplification: the weights go by the middle line.** The path puts every part's middle over `deckHeight`, the height of the deck's middle line. Hips, chest and head are on that line. The arms' middles are 20 to 28 cm beside it, where the drawn deck is 5 cm lower or the board has ended, and the legs' 8 cm, 0.8 cm lower.
These are weights (an arm is 7 % of the body, a leg 10 %), and nothing touches the deck there: the hands' push and the feet's places have their own rule.

The largest step and jerk of a joint are the same with and without the lift (11.9 and 9.0 cm at 60 pictures a second; the 9.0 is a toe at 1.23 s in a ride that is being thrown). The hand once found 33 cm under the deck before 0.25 s is the last stroke, still under the board's edge in the water when the pop comes.

**The end of the way up meets the shape the surfer rests in.** The body's own trunk comes up straight over the board until it is upright, and the surfer rests folded to the toes (since 25 December, `?restPose=tall` for the older shape). Drawn one after the other, the trunk came up to 57 degrees over the level at 1.8 s and folded back to 46. Now
it goes round to the toes about as far over as the surfer rests (`OWN.trunk.folds`, `meets`): 52 degrees at 1.8 s, then 46. How far each way-up folds back, middle / worst of 32, in the owner's build of 25 December: 12 / 19 degrees before, 7 / 10 now; the owner's own getting up comes back 10 (from 56 to 46, the
middle of 86). The hips' and the neck's ways are the same.

### The way up joined with the repairs of getting up

*25 December. The repairs of today's getting up (`a19dee306`: `layHand`, `liftKnee`, `liftToes`) and the owner's game with the new foam (`0e655c22f`) are in this branch.*

**The palms lie on the drawn deck now.** `layHand` puts them there, then `ownHandLifts` takes them off: the other way round the first would pull a lifting hand down again by up to 4 cm.

**One of two moves a knee.** `kneeOverDeck` does, and `liftKnee` stands off for a body of its own. Both were drawn on the same 34 recorded ways up with five surfers (22,380 pictures). With `kneeOverDeck` the trunk, hips, feet and knees stay where they were before the join (0.0 cm, turned by at most 0.3 degrees). With
`liftKnee` the knees move by up to 17 cm, once 82, the feet by 11, and in all 170 ways up the knees are 4.1 cm in the deck in the middle, 6.0 at worst.

The deepest skin under the drawn deck, cm, middle / worst of the ways up; the palms while they carry, over it. Medium 3 and Big 2, round back:

| | ways up | palms over it, middle / most | toes | knees | belly | thighs |
| --- | --- | --- | --- | --- | --- | --- |
| today's getting up | 70 | 0.30 / 0.54 | 0.5 / 0.6 | 0.0 / 1.1 | 2.6 / 3.0 | 2.3 / 5.1 |
| the living way up before the join | 170 | 2.9 / 5.2 | 0.5 / 0.6 | -0.6 / -0.1 | 0.3 / 1.3 | 1.2 / 3.8 |
| after it | 170 | 0.45 / 0.53 | 0.5 / 0.6 | -0.6 / -0.1 | 0.3 / 1.3 | 1.2 / 3.8 |

The palms' line was 0.5 cm: 45 % of the pictures lie between 0.50 and 0.53. In the last picture before the hands lift, 0.90 s, one palm is 1 to 3 cm up in 14 of the 170 (Big 2, surfers 1 and 2). Both were accepted by the coordinator.

**Against the film of 24 December** (02df8ae8e; Medium 3, 20 ways up) the join moves the hands alone, up to 4.5 cm, down onto the deck. What else differs came before it: the path over the deck (hips and trunk up to 8.8 cm higher from 0.05 to 0.7 s, feet up to 6), the round back (pelvis turned by up to 27 degrees, chest by 23, all the way),
and the resting shape (from 1.6 s: hips 8 cm lower, neck 16, chest turned 22 degrees).

**A leap of the hips at the stand, cured.** On some waves the hands stay on the deck until the surfer stands (1 of the 17 recorded starts: Big 2 wave 6 from 12 m). When they let go in the very step the picture shows, the clock's rounding put that picture a hair before the letting go, and the stand was taken for one long
begun: the hips dropped 10 cm in the next picture and the rear foot came up to 5.2 cm off the deck for three to five pictures. The ride itself was calm there. Now such a picture is drawn as the end of the way up (`handsOff`): the hips move by at most 1.8 cm a picture there and the foot stays within 0.3 cm of the deck.
`ownRise.rig.test.ts` holds it.

**With the switch off nothing changed:** 32 rides on Medium 3 and Big 2 are the same to the bit as in `0e655c22f`, at its own address, and so are 11,104 drawn pictures, with and without `bodyMoves=clips`, round back and older one. With the round back forced on in every rig test 52 fail, the same 52 by name as in `0e655c22f`.

### Falls on Big fronts over 25 degrees: the largest jump of a part in one picture

*24 December, Big sea 3 waves 3 and 4 and Big sea 1 waves 5 and 6, from 0, 6, 12 and 18 m, straight and with R2 and the stick, regular and goofy, both bodies: 192 surfers.* Jump: how much a bone's step changes from one picture to the next.
The metre that goofy surfers jumped on even test slopes over 34 degrees was not seen in a goofy fall here: at most 80 cm, a hand, 0.87 s after the pop in a surfer who fell in the push (today's body: a hand by 52 to 83 cm at 1.15 s, and a leg by 73). Falls
after the stand stay under 45 cm, but for one start. There, Big 1 wave 6 from 12 m, regular, **the board rolls once all the way round under the surfer** between 1.03 and 1.18 s after the pop, and the ride counts them as standing at 1.20: a hand jumps
102 cm with it. That is the ride, not the drawing. In 471 pop-ups on four other seas a board of this body was upside down once, at the pop, and of today's five times in 315 (copies of one start). In the same surfer the front lower leg then spins, 90 to
118 cm a picture from 1.35 s until after the fall. It needs the front knee's cure and both easing layers (`PointInertia` and `BodyInertia`) together: 68 cm without the cure, 39 without the points' layer. Not cured here: the easing is being changed elsewhere, and this is a case for it.

## Joined with the owner's game of 27 December

The branch was built on the owner's game of 25 December (`e150d832e`). This is the same body on the game of 27 December (`fe9f12668` with `fallStart=slow`, `931d03d41`): the steep wall, the new foam, the new fall, the five new surfers.

### What was joined, and where both sides had changed the same thing

The three-way difference `e150d832e..6ebf35b92` of `src`, `scripts` and this folder, as one commit. Eight files conflicted. Three things did not conflict and would still have gone wrong:

- **The speeds a fall begins with.** Both sides hand the falling body the speed of each part, by different ways: this body its own, the new fall (`fallBody=muscles`) the way each part went in the last step, at most 4 m/s of it. With the switch off the fall would have taken this body's way. Now the hand-over says whose they are (`ownRates`):
  lying, getting up and lying down go on as they moved, with the softer push out of the board. **A surfer who falls off their feet falls exactly as today's.**
- **A dive after a fall,** with the switch off, would have begun with the speeds of that older fall, still kept in the hand-over. The same word stops it.
- **The front knee of the fourth of the new surfers, goofy.** On one even slope of twelve it went round by 1.6 m in one picture, 0.72 s after the pop: turned to the top and a hair past it, its angle jumps from half a turn to minus half a turn, and the rule that keeps knees off the deck took it for a knee under the leg (`kneeOverDeck`).
  Counted on past the top it moves by at most 3.1 cm there. It could happen to any of the five.

The switch is off by default and off in online rooms. The tests of this body ride with today's switches now (`standRise=path`, `climbWater=board`, `fallUp=on`, `fallBody=muscles`), and `ownRise.rig.test.ts` also draws the five new surfers, both stances, with the round back and the older one.

**With the switch off nothing changed.** 48 rides on Big 3 (four periods, 19:26 to 19:50 UTC, bench, today's 70 switches) are the same to the bit as in `931d03d41`: the board, the seven parts of the body and the swimmer at every step, from paddling in to 5 s after the stand or to 14 s after a fall. 20 of them fall, climb on again and dive.

### The count on today's game: rows, lines and seas, before the first ride

*27 December, 19:22 UTC. No sea named here has been ridden with this body, and nothing of the joined code has been ridden with the switch on.*

**The two bodies.** Today's surfer at the 70 switches of the game's own page (`index.html`), and the same with `lying=body`. The program is the last count's (`tools/swap/count.ts`): both paddle in from 0, 6, 12 and 18 m on every wave the drive finds and get up on the game's own cue, regular only; from the first step
of standing on, copies ride on 5 s with every row of hands.

**The rows** are the last count's five (R2 alone; L2 held, R2 pulsed; L2 held alone; nothing held with the stick for 2.5 s and for 1 s), each with the first turn at 0.2 and at 1.0 s, to either side.

**The seas:** Big and Medium, seeds 31 to 34 each, five periods.

**The lines**, for each row and size, both turns together, set by the coordinator with this order:

1. Down by 2 s and by 5 s: at most 8 more of 100 pairs than today's surfer.
2. On their feet at 5 s, of all tries: at most 1 of 100 fewer than today's. (The last count's line was "no fewer"; it missed that once by 4 of 704.)
3. The nose at 2 and at 5 s no more than 3 degrees behind today's, the middle of the pairs.

**How the water is read here.** The count asks the water exactly at every place, for both bodies alike. The game reads a steep wall in cells of 7 cm while riding and 10 cm after a fall (`steepCell`).

**What came out** (*eight seas, 188 starts, 29 waves on which both stand; ridden 19:31 to 21:23 UTC. The first four seas with 98d00cd86, the last four with f1fc98a4d, whose change can't reach a count: a ride ends there at its fall*). **All 50 lines hold.** Today's surfer, then the living body:

| | Big | Medium |
| --- | --- | --- |
| Surfers who stand up, of all starts | 39 > **51** of 100 | 36 > **43** of 88 |
| On their feet at 5 s, of all tries: L2 | 137 > 163 of 400 | 84 > 91 of 352 |
| L2 held, R2 pulsed | 117 > 137 | 85 > 94 |
| R2 alone | 125 > 143 | 85 > 91 |
| nothing held, the stick for 1 s | 117 > 149 | 79 > 85 |
| nothing held, the stick for 2.5 s | 55 > 74 | 4 > 3 |
| Down by 2 s, of the pairs in which both stand: L2 | 12 > 10 of 152 | 16 > 9 of 140 |
| L2 held, R2 pulsed | 23 > 17 | 15 > 9 |
| R2 alone | 20 > 18 | 14 > 9 |
| nothing held, 1 s; 2.5 s | 29 > 18; 34 > 20 | 21 > 11; 22 > 11 |
| Down by 5 s, of the same pairs: L2 | 19 > 14 | 56 > 60 (+2.9 of 100) |
| L2 held, R2 pulsed | 39 > 36 | 55 > 57 (+1.4) |
| R2 alone | 31 > 27 | 55 > 56 (+0.7) |
| nothing held, 1 s; 2.5 s | 39 > 29; 100 > 88 | 61 > 59; 136 > 137 |
| The nose at 2 and 5 s against today's, worst row, degrees | -0.5; +0.1 | -0.8; -1.5 |

After three of Medium's four seas the rows with L2 stood at 7 more falls of 100 by 5 s; the fourth sea took it back to 3 and 1. **What is behind the falls that only the living surfer has on Medium** (L2, the pump and R2 alone: 26 pairs, against 19 in which only today's surfer falls):

- **One start is 8 of them** (sea 31, wave 5, from 0 m): the living surfer got the cue later there and stood up 0.37 s later, at another moment of the wave. Six of the eight fall 1.2 to 1.3 s after the stand.
- **17 of the other 18 fall in the last 0.6 s of the 5 s that are counted**, 4.4 to 5.0 s after the stand, most of them where today's surfer has slowed to 1 to 5 m/s by 5 s. The wave leaves both at about the same time and the end of the count falls between them. Where both fall, they fall at the same moment (the middle difference is 0.0 s with the pump, 0.1 s sooner with L2 and 0.1 s later with R2).
- **Not the balance handed over at the stand:** in the first 2 s after it the living surfers fall less often in every row.
- They stand up 0.07 s sooner, 0.3 m/s faster and 0.2 m further ahead of the crest (the middle of 35 pairs), and are 0.2 to 0.3 m/s slower at 5 s. That may be the rest of it: a little further ahead of a slow wave, a little sooner without its push. It has not been tested.

### The pictures: today's surfer beside the living body

*27 December, bench rides recorded 60 pictures a second on Big 3 and Medium 4 (waves 3 and 4), today's 70 switches with and without `lying=body`; drawn with each of the five new surfers (`tools/skin.ts`; middle / worst of rides and surfers; cm).*

| | Today's surfer, Medium | Living body, Medium | Today's surfer, Big | Living body, Big |
| --- | --- | --- | --- | --- |
| Way up: belly in the deck | 3.7 / 4.2 | over it by 2.6 / 2.0 | 3.6 / 4.1 | over it by 2.4 / 1.3 |
| Way up: thighs in the deck | 3.4 / 3.6 | 1.9 / 2.3 | 3.4 / 3.9 | 1.9 / 2.2 |
| Way up: shorts and shirt in the deck | 9.1 / 9.5 | 3.2 / 3.8 | 9.1 / 9.4 | 3.1 / 4.1 |
| Leap of a part from one picture to the next, way up | 5.6 / 5.7 | 9.3 / 9.9 | 11.3 / 13.1 | 9.0 / 9.6 |
| The same: lying still | 5.3 / 14.0 | 3.4 / 13.9 | 1.7 / 7.4 | 1.3 / 6.4 |
| paddling | 6.5 / 14.1 | 7.8 / 14.2 | 7.0 / 11.0 | 10.6 / 14.1 |
| diving | 15.3 / 19.2 | 20.6 / 21.6 | 17.1 / 32.4 | 19.5 / 36.1 |
| climbing on | 18.2 / 34.1 | 16.2 / 48.0 | 20.3 / 33.1 | 15.6 / 25.8 |
| falling | 21.9 / 47.6 | 22.0 / 77.3 | 22.1 / 311 | 18.7 / 47.3 |

*Leap:* how much a joint's way changes from one picture to the next. The palms are 0.5 to 0.7 cm over the deck while they carry. The way up's 9.9 cm are the toes of the front foot as it starts forward, the same as on the older bodies (9.86); on the older bodies the branch had read 9.0.
Where the living body is above today's surfer it is by at most 4.2 cm, but for one climb (48 cm: the feet, a metre under the board, before the surfer has pulled themselves up) and one fall.

**The trunk is carried 15 cm over the deck now** (`OWN.rests`, 12 before): the new surfers are 1 to 2 cm thicker in front of the hips than the older ones, and their thighs went up to 4 cm into the deck.

**A duck dive that trembled, cured.** The board pushed the parts of this body out of itself at half a metre a second for as long as the body was loose, and not only for the parts that began inside it. So a surfer who dived lay on a deck that gave way, and body and board shook: 33 to 62 pictures of a dive with a leap over 10 cm,
where today's surfer has 5 to 14. A part is met softly only until it is out of the board for the first time (`inBoard`, `DetachedSurfer.ts`). Now 5 to 17; the board's pitch shakes by 0.4 to 0.6 rad/s from picture to picture (2.8 to 3.1 before, today's 0.3 to 0.6).

**Named, and not cured here: the thighs in the board before a fall while lying.** When a wave has turned the board over and the surfer hangs on by the hands, the thighs go into the board in the last 0.1 to 0.3 s before the surfer lets go: over 10 cm in 3 of 11 different falls (10.2, 11.2 and 22.6; before the cure of the dive 4 of 11), today's
surfer at most 9.7. It happens under water. The cause: the body touches the deck at one point only (`BodyHold`), and while the hands just pull, nothing keeps the legs out. Letting go sooner is no cure: on flat water surfers recover from 8 to 11 cm. The cure is a second touching point, a round of its own.

### How deep a lying surfer goes under after a crest

*The coordinator's question; the same recordings, regular only, `tools/under.mjs`. The deepest within 3 s after the crest; "under" is over 2 cm for the middle of the head and over 30 cm for the board's.*

| | Today's, Medium | Living, Medium | Today's, Big | Living, Big |
| --- | --- | --- | --- | --- |
| Crests | 18 | 18 | 16 | 19 |
| Head, deepest, middle / worst, cm | 7 over / 18 | 7 over / 17 | 37 / 107 | 31 / 103 |
| Head under: how often; middle / longest, s | 2; 1.25 / 1.25 | 2; 1.25 / 1.25 | 12; 0.85 / 1.40 | 13; 0.90 / 1.95 |
| Board, deepest, middle / worst, cm | 32 / 58 | 32 / 57 | 54 / 111 | 55 / 111 |
| Board over 30 cm: how often; middle / longest, s | 11; 0.75 / 1.75 | 11; 0.75 / 1.80 | 13; 1.15 / 1.80 | 17; 1.20 / 2.10 |
| The crest at that moment | 1.75 s past, 8.8 m on | 1.60 s, 8.4 m | 2.75 s, 7.0 m | 2.45 s, 7.0 m |

The two bodies are the same but for the longest stays on Big: there the living surfer still lies on the board at two crests where today's had been thrown off. Crest by crest on Big (16 pairs) one pair is worse by more than 5 cm and 0.2 s: `lie-steer`, wave 4, at 11 s, the head 1 cm under where today's is 6 over, the board 45 cm deep for 37 and
over 30 cm for 1.10 s for 0.45.

### Three faults an independent reader found, and the count once more

*27 December, 21:42 UTC. The count above could not see them: its rides start straight to the beach, get up once and never pump before lying down. All numbers in this part up to the plan are from an even slope of 0.25 at 60 steps a second, today's switches.*

**Cured (`fb7934ebd`, build A),** each with a test that failed before:

- **Getting up depended on the compass.** How far the trunk goes along with the deck's pitch and with its roll (`follow`, `ownFrame`) was given about the world's axes, as if the board always pointed along the waves' way. Across the wave the two were swapped: a ride turned with its slope by 90 degrees rolled up to 71 degrees otherwise.
  Now the shares are given about the board's own lines, and the turned ride is the same at 30, 60 and 90 degrees (under 0.01 degrees and 1 mm).
- **The second stand jumped after L2 was held at the first.** The path of the first rise (`standRise=path`) was never put away. A part was put 78 cm off its way in one step, with 2.0 body weights. Now 0.1 cm and 1.28 to 1.30 body weights in nine second stands (headings of 0, 45 and 80 degrees; L2, the front pump, nothing held), the least balance reserve 0.91 in all nine.
- **The front pump went on while lying.** Lying down 0.33 to 0.40 s after its button, the push stayed as it was until the next stand. It ends with the lying down.
- Small: the vertical is felt anew at each stand; a surfer put down standing is not still getting up; the drawing is told of the way up for 1.25 s after the hands let go, not 1, so that the front knee is back at the stand's own place by then.

**Two points of the physics on top (`0ef8cbefd`, build B),** no other constant moved:

- **In the air the board spun up.** The trunk is held level in space against the water under the board; with none there, only the light board was left to turn. The level fades to the deck's own turn as the weight felt goes, from 0.5 to 0.1 g (`WEIGHTLESS`). The water dropped away in 0.15 s under a surfer getting up, 96 tries each, still riding at 4 s:

  | The drop | Today's surfer | Build A | Build B |
  | --- | --- | --- | --- |
  | 0.3 m | 52 | 56 | **62** |
  | 0.6 m | 33 | 31 | **37** |
  | 1 m | 10 | 11 | **17** |
  | 1.5 m | 2 | 2 | 2 |
  | The board's fastest turn at 0.6 m, rad/s | 32 | 113 | 19 |

  Dropped by 2 or 3 m from one step to the next, the numbers ran out in 10 of 672 tries of build A and in 2 of build B (nose 149 degrees away from the beach); the game then starts the ride again.
- **The turn to upright through the landing** takes 0.36 s, but its pace was told as if it took 0.48.

**The plan of the recount, written before its first ride.** Today's rides of the eight seas are stored and stay (the change is behind the switch). Only the living body rides again, with build A and with build B: the same seas, starts, hands and lines as above (`BODIES=N`, `tools/join.mjs`, `count.mjs` with `FEWER=1`).
**B goes on** if it holds every line and is on its feet at 5 s in at least as many tries as A, all hands together, Big and Medium apart, within 1 of 100 tries. Else A, if A holds every line. If neither does, nothing is changed.

**A second stand in the running sea** (`AGAIN=1`, `tools/again.mjs`), new, both bodies: Big 31 and Medium 31, every start that gave a stand. 1.5 s after the first stand the button to lie down, 0.8 s later the button to get up (as soon as the surfer lies); L2 held, L2 held with R2 pulsed, nothing held, the same at both stands; the first stand straight, or with the first turn to either side.
Told: how far a part is put off its way, the load in the first step, up 2 s after the second stand. **The line,** for each size with all hands together: falls between the button to lie down and 2 s after the second stand, at most 2 more of 24 pairs than today's surfer. Each hand is told too.

**What came out of the recount** (*eight seas, bench, ridden 27 December, 22:24 to 23:18 UTC; today's rides are the stored ones*). **Both builds hold all 50 lines. B goes on:** on their feet at 5 s, all hands together, today's surfer 551 of 2,000 tries on Big and 337 of 1,760 on Medium; A 667 and 364; B 668 and 364. Build B in full:

| | Big | Medium |
| --- | --- | --- |
| Surfers who stand up, of all starts | 39 > **51** of 100 | 36 > **43** of 88 |
| On their feet at 5 s, of all tries: L2 | 137 > 167 of 400 | 84 > 91 of 352 |
| L2 held, R2 pulsed | 117 > 139 | 85 > 93 |
| R2 alone | 125 > 144 | 85 > 90 |
| nothing held, the stick for 1 s | 117 > 146 | 79 > 85 |
| nothing held, the stick for 2.5 s | 55 > 72 | 4 > 5 |
| Down by 2 s, of the pairs in which both stand: L2 | 12 > 10 of 152 | 16 > 9 of 140 |
| L2 held, R2 pulsed | 23 > 17 | 15 > 9 |
| R2 alone | 20 > 19 | 14 > 9 |
| nothing held, 1 s; 2.5 s | 29 > 19; 34 > 21 | 21 > 11; 22 > 11 |
| Down by 5 s, of the same pairs: L2 | 19 > 13 | 56 > 61 (+3.6 of 100) |
| L2 held, R2 pulsed | 39 > 35 | 55 > 59 (+2.9) |
| R2 alone | 31 > 27 | 55 > 57 (+1.4) |
| nothing held, 1 s; 2.5 s | 39 > 30; 100 > 90 | 61 > 59; 136 > 135 |
| The nose at 2 and 5 s against today's, worst row, degrees | -0.6; 0.0 | -0.7; -1.4 |

The three rows of Medium with more falls by 5 s are the ones of the first count, and what is said there about them holds.

**What came out of the second stands** (*Big 31 and Medium 31, bench, build B; pairs: both bodies stood up from that start and were up as the button to lie down was pressed*). The line holds on both sizes and for every hand. Today's surfer, then the living body:

| | Big, 81 pairs | Medium, 84 pairs |
| --- | --- | --- |
| Falls from the button to lie down to 2 s after the second stand | 77 > **20** | 79 > **34** |
| of them lying down or lying | 50 > 3 | 67 > 4 |
| getting up | 26 > 12 | 6 > 4 |
| in the 2 s after the second stand | 1 > 5 | 6 > 26 |
| Stood a second time | 5 > **66** | 11 > **76** |
| Up 2 s after it | 4 > **61** | 5 > **50** |
| A part put off its way at the second stand, cm, middle / most | 0.5 / 0.5 > 0.2 / 0.5 | 0.5 / 10.2 > 0.2 / 0.4 |
| Load in the first step, body weights, middle / most | 0.96 / 1.11 > 1.22 / 1.36 | 0.97 / 1.10 > 1.21 / 1.30 |

**Today's surfer can hardly lie down on a wave:** of 120 that fell lying down or lying, 81 lost the board within 0.2 s of the button. One of them, ridden without a copy, fell at the same step. So the second stands compare the living body with a surfer who seldom gets that far; the falls after its own second stand on Medium (26 of 76) have no partner to be judged by.

### The stability report, the time map and the suites, build B

*28 December. Bench; the page's 70 switches, with and without `lying=body`.*

**The stability report (quick, 26 rides).** The 13 rides that are put down standing are the same as today's to the last digit. The 13 that catch the recorded test wave all fall within 5 s with both bodies (10 of the living body's within 3 s, 13 of today's). **Six count as regressions, one as an improvement:** nothing held 1.97 s for 2.57; L2 with a turn 2.35 for 2.72 and 2.12 for 2.43;
the snap 1.17 for 1.95, 1.18 for 2.02 and 1.18 for 2.00; better, L2 straight 3.25 for 2.97.

All 13 are one take-off. The living body gets the cue there 0.12 s sooner, stands 0.20 s sooner and is 0.65 m/s slower through the water. So both bodies rode that wave again with the same nine moments of the button, 3.45 to 3.85 s, three hands each (27 rides a body):

| Falls after the stand, s, the mean | Today's surfer | Living body |
| --- | --- | --- |
| The button at 3.55 and 3.60 s: nothing held; L2 and a turn; the snap | 2.53; 2.67; 1.53 | **1.78; 2.38; 1.10** |
| The other seven moments | 2.55; 2.70; 1.59 | 2.45; 2.65; 1.67 |

**The living body has a weak place there, a tenth of a second wide, and its own cue on this wave falls into it.** At the other moments the two are within 0.1 s of each other. The same moment ridden again in one process scatters (the sea put back is not the same to the last digit): 1.45 to 1.97 s for the living body, 2.53 to 2.63 for today's, so the weak place is no accident of one ride.
Why it is there has not been found. The count doesn't show it: on 29 waves the living surfers fall less often in the first 2 s in every row.

**The time map (quick, one sea a size, 10 waves).** Standing up from the last stroke: hands down 0.30 s for both, arms straight 0.30, the feet leave the deck after 0.12, the second foot is down 0.35 s later (today's 0.38), and from the deepest crouch to standing tall 0.82 s (0.88; the one clip 0.58). Two seconds after the stand, with no turn, all are up: 22 of 22 (18 of 18).
The low turn is as fast as today's (47 degrees a second), the turn at the top 73 for 65, on 21 and 17 turns; wave by wave the two differ by 2 degrees at most in the middle.

**The whole suite** on `ca0539d28`, whose `src` is build B's: 601 files, 6,299 tests pass, none fails. **The long sea test:** all 78 pass (without Padang Padang).

## Not checked

**On the game of 27 December, build B:** nothing in the page or on the M1, neither the picture nor the price; the pictures above are of the build before the cures, and only the front knee at the end of the way up was looked at again (by numbers). Goofy in the running sea (the counts ride regular only). The second stand on other seas than Big 31 and Medium 31, and after the front pump in the running sea.
Named and not cured: the water 2 or 3 m lower from one step to the next still ends in numbers that run out in 2 of 672 tries; one front knee clears the other by 4.96 cm where 5 was asked; the thighs in the board before a fall while lying; the weak place on the test wave.

**Older:**

The two-way solve, its stability and its cost; anything in the page; any turn on a wave. White water is thin: 14 rides met it in
the last four seas and 4 of them fell. Two of the six seas (seed 1) were stopped early. The roll tries used a guessed trunk weight.
The stick over with nothing held is counted at an address of 24 December, before the new foam's push on the board (`rollerToe`).
