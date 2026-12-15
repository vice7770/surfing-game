# The movement score: what is measured, fixed before the first scored run

*Claude Opus 5.5 (builder), 2026-12-15. Branch `claude/move-score` from 4c3abb3b; `src` is the owner's build c885add4,
unchanged. Committed before any ride on seeds 1 to 5 is run.*

## 1. What I had already seen

- **The surfer track's reading on the goal page:** the board hasn't started to turn 0.4 s after the stick goes over, and
  turns 8 to 17° in the first second, depending on the stance. So I expected the turns to miss.
- **A pilot on seed 11,** which is never scored. It is where the tool was written. From its first rides I set three things:
  - the smoothing in §3, after the raw heading read the board's own 3 to 4 Hz wobble as a turn;
  - the fixed wave direction in §3, after the wave frame's direction was seen to swing on the flat;
  - the climb before the top's moves, 1.5 s instead of 1.0 (§2).
- **No range in `real.json` was set from our rides.** Every range is the clips' numbers with their error.

## 2. The moves

`moves.ts` has each timeline. Every ride is caught the usual way (the benches' `hisway`): Compress (R2) from 0.2 s after
the stand and the trim forward until 4.4 m/s. The first input is at 1.0 s, as on the other benches. "Toward the wave" is
toward the open side, chosen at the stand by the benches' own rule.

| Move | Stick | R2 and R1 | The move ends |
| --- | --- | --- | --- |
| Compress held straight | none | R2 held | 3.0 s |
| Stand up, then fold | none | R2 let go at 1.0, pressed at 2.0 | 3.0 s |
| The pump, two cycles of 1.05 s | toward the wave 0.3 s, easing to nothing at 0.6; toward the beach to 0.8, easing to nothing at 1.05; again | R2 off for the first 0.6 s of each cycle, on for the rest | 3.1 s |
| Side to side | full toward the wave at 1.0, then four changes of side at 1.5, 2.0, 2.5 and 3.0; let go at 3.5 | R2 held | 3.5 s |
| Bottom turn | full toward the wave for 1 s | R2 held | 2.0 s |
| Steady again | full toward the wave for 2 s, then let go | R2 held | let go at 3.0 s, end 4.0 s |
| Turn at the top | full toward the wave for 1.5 s, then full toward the beach for 1 s | R2 held | 3.5 s |
| Snap | the same stick | R2 held, R1 on top for the last 1 s | 3.5 s |
| The whole sequence | the two pumps, then 1 s toward the wave, then 1 s toward the beach | as the pump, then R2 held | 5.1 s |

- **Every pump starts from a board pointing straight at the beach.** The clip's surfer already rides along the wave, so his
  nose only crosses the along-the-wave line, and ours has 90° to go. "The nose up the face" is therefore harder for ours.
  "Stick to the board turning that way" doesn't depend on where the board starts, and is scored beside it.
- **The climb of 1.5 s** is longer than a real one: clip 8's bottom turn, climb and top turn take 1.0 s in all. A longer
  climb gives our board more time to come round. The whole sequence uses 1.0 s.
- **The stick goes over at a set time, not when the board gets somewhere,** so both sides of an A against B get the same
  input. Where the board was at that moment is measured and scored (the height on the face).

## 3. The measures

Each row is one step, 1/60 s. All times are from the input.

- **Where the board points:** its heading in the world, + toward the open side, from the wave's direction of travel at
  1.0 s (the wave frame's, then held fixed). 0° is straight at the beach, 90° along the wave, more than 90° up the face,
  less than 0° back toward the foam. It is a 0.32 s centred mean, because the board wobbles 3 to 4 times a second by a
  few degrees.
- **The board's first turn:** when that heading has come 2° toward the stick from its furthest point
  the other way, within 1.05 s on the pump, 1.0 s on the side to side and the rest of the ride on the others.
- **The nose up the face:** when it first passes 90°. In the clip the nose goes from down to up in the picture; on a face
  that is the same event.
- **Back to the foam:** when it first reaches 0° or less after the stick goes toward the beach.
- **The feet's height on the face:** the wave frame's face fraction, 0 at the trough ahead, 1 at the crest, read at the
  board. The climb is its largest rise above its lowest value so far, within 1.05 s of the stick. It also rises when the
  wave catches the board up, in the clip as in the game.
- **The body's height:** the rider's centre of mass over the deck. Under 0.72 m is low, over it tall (Compress is 0.55,
  standing 0.89, from the pilot).
- **The rise and the fold:** from the button to 90 % of the way to the furthest height reached within the next 1 s.
- **Steady:** the first moment from which, for 0.5 s, the lean is within 5°, the board's tilt within 8°, the turn under
  10°/s (all smoothed as above) and the balance reserve at 0.3 or more.
- **How steep the board stands:** the nose's highest angle over level within 1 s of the stick.
- **Speed:** through the water, at the move's start and end, beside the ride with no input on the same wave.
- **The balance reserve:** the HUD bar's value, its lowest from the move's start to 2 s after its end.

## 4. Falls, filters and the score

- **The rides counted:** every wave the rider stands on and is still up on at 1.0 s. The rest never got an input.
- **Falls:** any separation from 1.0 s to 2 s after the move's end. Beside it: how many of the same waves' rides with no
  input fell by the same time.
- **The cause:** "ran out of speed" if the median speed through the water from 0.6 to 0.3 s before the fall is under
  6 m/s (the benches' stall rule). Otherwise the game's own cause, and for the balance the side the body leans at the
  last step: into the turn, out of it, over the nose or the tail.
- **Ours is the median over every ride counted.** A thing that didn't happen before the fall or the end counts as never,
  so falling first can't help a number. A height is read only on the rides still up.
- **Matched:** the median is inside the range in `real.json`. The ranges are one-sided: quicker, higher or steeper than
  the surfer still matches.
- **"Never" also says how near it got** (the furthest the board pointed, how far it came back, the lean left). That is
  shown so a change that helps can be seen before it matches. It decides nothing.
- **Falls are never folded into "matched".** Both stand in the table. There is no single number.
- **An A against B** gives both columns, the falls only A has, the falls only B has, and the first turn's change on the
  rides both made.

## 5. The tool's own checks, before the score

- **K1:** the same seed run twice gives the same files, byte for byte.
- **K2:** the ride with no input, through the pad, equals the same ride sent the benches' way (`bench`), every row.
- **K3:** that ride equals today's `hisway` from the carve probe (`../carve-falls/carve-probe.ts`) on the same seed: the
  speeds, the course, the yaw rate, the reserve and the fall, every row.
- **K4:** on the ride with no input, how often the tool reads a turn within 2 s, and whether it reads steady at once.
  Reported, and no line moves for it.

K1 to K3 must hold, or the score is not run.

## 6. What the clips don't give

No clip gives a speed, a turn in degrees, a lean, or a body's height in metres. Those columns are ours alone and are not
scored. Nothing is made up for them.

## Amendment 1 (2026-12-15, 17:33 UTC): a second start, already riding along the wave

*Asked for by the coordinator at the review of this registration. Written before any of these rides was opened and before
any ride on seeds 1 to 5 was run.*

- **Why:** from a board pointing at the beach, the pump's "nose up the face" has 90° to go, so it mostly measures the
  start. The clip's surfer already rides along the wave.
- **The start:** the carve bench's `hisway:angle50` with no stick. On the first standing step, after it, the board is put
  back where it is, at its own speed through the water, its nose 50° from the wave's travel toward the open side, the
  rider upright. It is not a take-off a player can make.
- **The moves:** the pump (`pump50`) and "stand up, then fold" (`legs50`), each with the same timeline from 1.0 s. They ride
  the same waves as everything else.
- **Their control:** the same start with no input (`straight50`). Their "falls with no input" and speeds are read against it.
- **What counts as matched:** the same checks and the same ranges as the move each one copies. No range changes.
- **How it is shown:** a row beside the normal start, never in its place. The normal start is how the owner's rides begin.
- **Reported beside them, not scored:** where the board points and where it is on the face at the first input, for both
  starts, and the furthest it points up the face with no input. The wave may turn the board before 1.0 s, so this says what
  start the pump really got.
- **K5:** `straight50` equals the carve probe's `hisway:angle50:c` on the same seed, as K3 does. It must hold too. K1 covers
  the new rides.

## Amendment 2 (2026-12-15, 17:42 UTC): the pump between Crouch and Compress

*Asked for by the owner through the coordinator, after he saw the picture of the tall pump. Written before any of these
rides was run and before any ride on seeds 1 to 5 was opened.*

- **His words:** "remember that there are 3 stances [...] maybe the pump to be beetwen crouch -> compress -> crouch, the
  deeper stance gets priority so both buttons are pressed and just unpress compress and press again."
- **The moves:** `pumpcrouch` and `pumpcrouch50` (from along the wave). L2 is held from 0.2 s, with R2, to the end. The
  stick and R2 are exactly the pump's: R2 let go for the first 0.6 s of each 1.05 s cycle.
- **The address has `deepen=on` taken out.** With it, a full L2 is the 0.45 m tuck, deeper than Compress's 0.30 m, and the
  deeper one wins, so letting go of R2 would change nothing. Without it, L2 is 0.195 m. Only the rider reads the switch, so
  the sea is the full run's.
- **What this pump is ridden without:** the quicker turn back in Compress (`reverseDip`), and the four other pieces the game
  runs only with L2 up. With L2 held they never start. Nothing in `src` is changed for it.
- **How it is shown:** in its own table, beside the tall pump and the ride with no input, on the same waves and the same
  measures, with the difference ride by ride. **The two pumps are not ranked.**
- **The clip's checks** are the pump's, with the same ranges: the board's first turn, the nose up the face, the climb.
  **The body's row is not scored for this pump.** The clip's surfer rises to tall, and this one by the owner's choice
  doesn't, so missing it is not a failure.
- **How deep the legs are:** the leg's own fold (`leg.rest`), m: 0 standing, 0.195 in Crouch, 0.30 in Compress. The
  balance can fold them further by itself. "The body is low" in §3 can't tell Crouch from Compress, so it isn't used here.
- **More measures, for both pumps, each cycle:**
  - the rise: from letting go of R2 to 90 % of the way to the least fold within 0.6 s;
  - the fold: from pressing R2 to 90 % of the way to the deepest within 0.45 s;
  - how often the legs reach both stances: at the press, over the half-way depth (0.098 m for the tall pump, 0.248 m for
    the crouch one), and under 0.248 m by 0.45 s after it;
  - the board's turn up (from the stick toward the wave, over 0.6 s) and down (from the stick toward the beach, over
    0.45 s), and the time to the first turn each way;
  - the speed through the water gained over the cycle, beside the same seconds with no input;
  - falls, their causes and the lowest reserve, as in §4.
- **K6:** the tall pump and the ride with no input, with `deepen` taken out, equal the full run's on the same seeds, every
  row. That shows the switch changes nothing until L2 is pressed. If it fails, the tall pump beside the crouch one is
  still the one ridden without the switch, and the difference is reported.

## Amendment 3 (2026-12-15, 19:18 UTC): the crouch pump on the owner's address of today

*Asked for by the coordinator. Written before any crouch pump was ridden. The full run was on seed 3; none of its rides had
been opened, apart from the quick run's two waves on seed 1.*

- **What changed:** at 18:50 UTC the owner's build became b4a0dd21, which adds `?bothHeld=deeper`
  (`../both-held/README.md`). In his address `deepen=on` is out and `bothHeld=deeper` is in. With L2 and R2 both held,
  Compress's own pieces now run, the quicker turn back (`reverseDip`) among them. His build is merged here.
- **The full run stands.** Rides without L2 are the same with both changes. K6 checks that below.
- **The crouch pump rides today's address:** `deepen` out and `bothHeld=deeper` in. This replaces amendment 2's "what this
  pump is ridden without". The tool's `--b` form now takes one switch out and adds another (`-deepen&bothHeld=deeper`).
- **One more arm, the crouch pump only, on the same waves:** `deepen` out and no `bothHeld`, so the quicker turn back can't
  start. It shows what that piece does for this pump.
- **When R2 goes down:** the quicker turn back starts only if R2 is already down on the step the stick crosses (the goal
  page's `press-order.txt`). Both pumps press R2 on the same step as the stick goes toward the beach, not before or after.
  On flat water that was early enough. The table counts how often it started here, from the rider's own clock
  (`rdClock`) in the first 0.1 s after the press.
- **K6 is now:** the tall pump and the ride with no input, with `deepen` out and `bothHeld=deeper` in, equal the full run's
  on the same seeds, every row.

## Corrections after the runs (2026-12-15, 21:12 UTC)

- **"The quicker turn back started"** (amendment 3): the first print of the crouch table counted none on the second pump. My
  code left out a start while the first pump's was still running, which the definition doesn't say. It now counts every
  time the rider's clock is set to nothing in the first 0.1 s after the press. No ride was run again.
- **The crouch table shows each pump apart,** first then second, as "each cycle" in amendment 2 says. The first print
  pooled them, which hid that the two differ.
- **The address in the repository is now the owner's of 18:50 UTC.** The first full score's is at the foot of its `score.md`.
- No measure, range or filter of the score changed.
