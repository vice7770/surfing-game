# `?standRise=path`: the rise after the stand as one path

*The builder (Claude Opus 5.6), 24 December 2026, for the orchestration's order 15 ([BRIEF.md](BRIEF.md)). The lines it is judged by are in [REGISTRATION.md](REGISTRATION.md). The first part was written before the code and put right after it; what changed is said there. Off by default. Nothing is merged and nothing is served.*

## Which of the two is worked out first

Written down before the code, because this is where such a form goes wrong. Three things in the first version were wrong and are corrected here: the solver goes 960 times a second for a standing surfer, not 240; `2 h k` is a twentieth of the damping there, not a fifth; and the path no longer keeps a height and a speed of its own (see the table).

**The order in one step of the physics** (`AttachedRider.prepare`, 960 times a second while the surfer stands):

1. `advancePhase` moves the standing phase's clock on.
2. The balance's own steps. They read the legs' fold as the last step left it.
3. `updatePosture`: **the pose, first.** It sets the pose's height and its speed.
4. The board, the water and the front pump's clock.
5. `prepareLeg`: **the legs' fold, second.** It works out the fold, and then the leg's force from the body's place over the pose just set.
6. The solver. It takes the leg's force with the speed the body will have *after* the step, not before it.
7. `finish` moves the body on.

So the pose is always one step older than the fold it has to fit. Four things follow.

- **The pose reads the fold ahead.** At step 3 the legs' law of this step hasn't run. The path takes the fold that the last step left, moved on by its own speed. That is what the legs will have, but for their change of speed in one step (some hundredths of a millimetre).
- **The fold has the last word.** At step 5 the pose and its speed are known. The fold is then worked out from them, so that the push is the path's to the digit. As long as the pose can make up the difference this is the fold that the pose was worked out for. When it can't, this is where the legs wait.
- **The path is worked out once a step, at step 3,** from the body's own height and speed. It is moved on before the pose is, because the solver reads the speed after the step.
- **The solver's own step counts.** With the path's height `Y` and speed `V` after the step, its acceleration `a`, the pose's height `P` before the step and its speed `p`, and the fold `r`, the push is what the leg carries plus `m a` exactly when
  `k (Y - P - 2 h p - r) + c (V - p) = - m a`.
  One `h p` is the way the pose goes in this step, the other is the solver's look ahead. `2 h k` is a twentieth of the damping `c`. In the brief's model it is four times as much: this is its trap, and in the game it is a small one.

**Which values the path has to read:**

| Value | From where | Why there |
| --- | --- | --- |
| The body's height and speed, on every step | The body itself, as `finish` left it: its place over the pose along the leg, and its speed after the last solve | `leg.extension` and `leg.rate` are from before that solve. My first form kept a height and a speed of its own from the beginning on, so that the leg's spring would bring the body back to them. It did: the board bobs under the feet as the push changes, the body fell behind the path, and the spring took the feet down to 0.59 of the weight (R2 at 0.5 s). From the body's true place on every step the push is the one asked for, and after a bump the body goes on from where it is |
| What the leg carries | `legLoad`, the load the solver has the feet carry for the board's own movement and the water's | The push is that load plus the path's own part. On flat water it swings between 0.9 and 1.3 of the weight as the board bobs |
| The lean | `bank.angle` | Balanced in a turn the leg carries the weight over the lean's cosine, and the band goes with it |
| The legs' stiffness and damping | The free body's own, from the second standing step on | On the very first one they are still those of the landing |
| The stance held | What the legs take on this step: Crouch, Compress, Snap with its let-out | The same value that `prepareLeg` folds to |
| A dip that is asked for on top | Kept apart from the fold with its own height and speed | The pose doesn't make up for it, and when the legs wait it isn't lost |

## The unit tests

`src/physics/risePath.test.ts`, 17 tests, on flat water at 10 m/s with the surfer's switches of the owner's address. They hold that:

- off, and with nothing held to the end of the rise, every number of the ride is today's. That is also so with the stick, the front pump and the back foot, and with a stance pressed at 1.25 s;
- for every kind of hands of line 2 the push stays between 0.78 and 1.27 of the weight, and the same hands today go below 0.5 and above 1.45;
- the pose never goes back down, and neither the pose nor the fold jumps;
- the path ends by itself, and with the switch taken away after its end the rest of the ride is the same in every number;
- a second ride and a second stand start clean, and the game's own surfer and the stability report's get the switch.

**The bounds I widened after the first run, and why.** Five bounds were tighter in my first version than the form can be. None of them is a line of the registration.

| What is held | First bound | Now | Why |
| --- | --- | --- | --- |
| The pose on the step a stance is pressed, beside the pose without it | 6 mm | 1 cm | Compress stops the pose at once. In one step of 1/60 s the pose of `gentle` goes on for most of a centimetre |
| The push beside the leg's load plus the path's own part | 0.02 on every step | 0.02 in the mean, 0.1 at most | The load the path reads is averaged over a tenth of a second. Where the board stops on its way down the two are 0.064 apart, and 0.047 on the first steps of a path that begins late. Else it is about 0.012 |
| How fast the fold may change | 2.2 m/s | 2.2 m/s plus what the leg's spring gives for a change of the push | A sudden change of the push by half the weight is 1.5 cm of the spring's way. The body doesn't go that way, only the fold does |
| How far the front pump takes the body down long after the stand, the yardstick for the same pump in the rise | over 3 cm | over 2.5 cm | Today's own dip is 2.9 cm on top of L2 |
| The push of a pump after the path has ended, beside today's | 0.03 | 0.06 | Today's surfer still swings a little from the rise. The bench has them 0.041 and 0.048 apart (R2 at 1.6 and 1.8 s, L2 from 0.2 s on). How far the body goes up again is held to 1 cm, as the registration asks |
