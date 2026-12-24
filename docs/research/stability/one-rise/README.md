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

## The form as it is in the code

`src/physics/risePath.ts` holds the path, `AttachedRider.stepRisePath` and `followPath` feed it. On the first standing step on which Crouch, Compress or Snap is held while the pose isn't up, the path begins. From then on, on every step:

1. **Where the body should go:** to the height of the stance held now, critically damped, at 4 per second while the pose rises and at 8 once it is up.
2. **How hard it may:** the push is what the leg carries plus the path's own part. That sum stays between 0.80 and 1.25 of the weight, or of the weight over the lean's cosine in a turn.
3. **Who makes it:** the legs fold at their own pace and the pose makes up the difference. Where the pose can't (it never goes down, and it slows as it comes to its end), the legs wait.
4. **The end:** once the legs' own law, left alone, would keep the push inside the band. After 1.2 s any change of the stance held ends it too.

**The switch is one plain field: `AttachedRider.risesByPath`.** The constructor sets it from `standRise: 'path'`. It is read on each step of the stand and has no effect before it. Given to a surfer one step after the pop-up who has `standRise=gentle`, it is the switch in every number (tested). Take it away only before the stand or once the pose is up again: the pose of a path is the path's until it arrives.

### What I changed in the brief's form, and why

| The brief | The code | Why |
| --- | --- | --- |
| The push is the weight times (1 + a / g) | The push is what the leg carries plus `m a`, and the band is kept for the sum | The board is light and bobs as the push changes. The leg's load then swings between 0.9 and 1.3 of the weight, and with the brief's limit on `a` alone the push fell to 0.59 (R2 at 0.5 s) |
| The path has a height and speed of its own once it has begun | It starts from the body's true height and speed on every step | See the table above: the body fell behind the path, and the spring that brought it back took the feet out of the band |
| The band is 0.80 to 1.25 of the weight | The same, over the lean's cosine; and the path may always take or add a twentieth of the load | In a turn at 45 degrees the leg carries 1.4 times the weight. With the plain band the surfer couldn't come up out of the landing crouch until the turn was over. The twentieth keeps a surfer on light feet (a drop) from waiting for the stance for ever. On the seas neither is measured yet |
| The brake is inside the band | The brake may go past it, up to half the weight, where the body would otherwise go over the riding stance or through the stance held | Meant for a bump or a heavy change of load. On flat water it is never used: without it the whole table of line 2 and the bumps are the same to the last digit |
| A dip goes through the leg's spring: leave it out of `rest` | The same, and the dip's own way down is followed too (`sink`) | Because the path starts from the true height, it has to know which part of it is the dip. Else it would bring the body back up out of it |
| `tall`, the legs' reach over the riding stance after Compress, isn't mentioned | Held back while the path carries the body | The path ends at the riding stance. The legs would aim 3 cm over it |
| The path ends at the first change of the stance after 1.2 s | The same, but a change of under 1 cm is none | The triggers are analog and tremble |
| The path begins while the pose isn't up | Not when it has less than 1 cm to go, and not on the very first standing step | The first is nothing to share out. In the second the leg's spring is still the landing's |

## Line 2: the push under the feet

Flat water, 10 m/s, the owner's switches, today's rise beside the path (`tools/bench.ts`, mode `table`). The push is in body weights, the least and the most from 0.2 s after the stand until the path ends. "Low" is when the body has come within 2 cm of the stance held and stays there for 0.4 s, in seconds after the stand. The last two columns are the push in the 0.3 s after the path has ended.

| Hands | Push today | Push with the path | Low, today | Low, path | The path ends | 0.3 s after, today | 0.3 s after, path |
| --- | --- | --- | --- | --- | --- | --- | --- |
| nothing held | 0.75 to 1.23 | 0.75 to 1.23 | 0.80 | 0.80 | - | 1.01 to 1.10 | 1.01 to 1.10 |
| L2 at the stand | 0.80 to 1.48 | 0.88 to 1.14 | 0.78 | 0.58 | 0.67 | 0.56 to 0.99 | 0.95 to 1.07 |
| L2 at 0.2 s | 0.79 to 1.20 | 0.82 to 1.20 | 0.40 | 0.75 | 0.87 | 0.93 to 1.10 | 0.86 to 1.00 |
| L2 at 0.2 s over 0.2 s | 0.80 to 1.21 | 0.97 to 1.17 | 0.73 | 0.53 | 0.73 | 0.76 to 1.07 | 0.80 to 1.01 |
| L2 at 0.5 s | 0.32 to 1.26 | 0.80 to 1.23 | 0.93 | 1.32 | 1.35 | 0.91 to 1.18 | 1.03 to 1.18 |
| L2 at 0.5 s over 0.2 s | 0.33 to 1.26 | 0.80 to 1.23 | 0.97 | 1.42 | 1.45 | 0.90 to 1.04 | 1.00 to 1.18 |
| R2 at 0.1 s | 0.72 to 1.30 | 0.85 to 1.22 | 0.83 | 0.28 | 0.72 | 0.93 to 1.20 | 0.93 to 1.02 |
| R2 at 0.1 s over 0.2 s | 0.68 to 1.27 | 0.86 to 1.14 | 0.83 | 0.82 | 0.88 | 0.93 to 1.02 | 1.01 to 1.05 |
| R2 at 0.2 s | 0.66 to 1.22 | 0.80 to 1.17 | 0.82 | 1.08 | 1.13 | 0.97 to 1.05 | 1.00 to 1.12 |
| R2 at 0.2 s over 0.2 s | 0.88 to 1.21 | 0.86 to 1.16 | 0.75 | 0.98 | 1.03 | 1.02 to 1.14 | 1.04 to 1.07 |
| R2 at 0.3 s | 0.66 to 1.26 | 0.80 to 1.23 | 0.87 | 1.12 | 1.15 | 0.96 to 1.19 | 1.05 to 1.13 |
| R2 at 0.3 s over 0.2 s | 0.57 to 1.29 | 0.80 to 1.23 | 0.93 | 1.17 | 1.22 | 0.97 to 1.17 | 1.02 to 1.15 |
| R2 at 0.5 s | 0.51 to 1.35 | 0.80 to 1.24 | 1.17 | 1.42 | 1.45 | 0.88 to 1.04 | 0.93 to 1.16 |
| R2 at 0.5 s over 0.2 s | 0.51 to 1.35 | 0.80 to 1.25 | 1.17 | 1.52 | 1.57 | 0.82 to 0.92 | 0.87 to 1.12 |
| L2 at the stand, R2 at 0.2 s | 0.80 to 1.48 | 0.81 to 1.12 | 0.80 | 0.77 | 0.82 | 0.72 to 0.93 | 1.03 to 1.05 |
| L2 at the stand, R2 at 0.2 s over 0.2 s | 0.71 to 1.44 | 0.88 to 1.09 | 0.42 | 0.88 | 0.93 | 0.93 to 1.11 | 1.05 to 1.06 |
| L2 at the stand, R2 at 0.3 s | 0.75 to 1.40 | 0.81 to 1.09 | 0.65 | 0.83 | 0.88 | 0.82 to 1.03 | 1.04 to 1.06 |
| L2 at the stand, R2 at 0.3 s over 0.2 s | 0.59 to 1.48 | 0.86 to 1.08 | 0.85 | 0.97 | 1.02 | 1.06 to 1.16 | 1.06 to 1.07 |
| L2 at the stand, R2 at 0.6 s | 0.39 to 1.48 | 0.82 to 1.14 | 0.97 | 1.17 | 1.20 | 0.92 to 1.24 | 1.03 to 1.13 |
| L2 at the stand, R2 at 0.6 s over 0.2 s | 0.80 to 1.48 | 0.88 to 1.14 | 1.07 | 1.07 | 0.67 | 0.36 to 0.86 | 0.70 to 1.07 |
| L2 at the stand, R2 at 0.2 s, R2 let go at 0.5 s | 0.80 to 1.65 | 0.81 to 1.27 | 0.85 | 0.82 | 0.82 | 0.58 to 0.91 | 0.95 to 1.05 |
| L2 at the stand, R2 at 0.3 s, R2 let go at 0.5 s | 0.80 to 1.53 | 0.81 to 1.26 | 0.82 | 0.78 | 0.77 | 0.62 to 0.97 | 0.96 to 1.06 |
| L2 at the stand, L2 let go at 0.4 s | 0.53 to 1.79 | 0.88 to 1.25 | 0.82 | 1.23 | 1.28 | 1.01 to 1.13 | 0.98 to 1.05 |
| L2 at the stand, the pump from 0.3 s | 0.75 to 1.40 | 0.81 to 1.09 | 0.65 | 1.83 | 0.88 | 0.82 to 1.03 | 1.04 to 1.06 |
| L2 at the stand, the pump from 0.6 s | 0.39 to 1.48 | 0.82 to 1.14 | 1.85 | 1.83 | 1.20 | 0.91 to 1.44 | 0.96 to 1.33 |
| the pump from 0.3 s | 0.66 to 1.26 | 0.80 to 1.23 | 2.08 | 2.08 | 1.15 | 1.08 to 1.45 | 1.08 to 1.46 |
| the pump from 0.6 s | 0.50 to 1.27 | 0.80 to 1.23 | - | - | 1.22 | 1.14 to 1.68 | 0.89 to 1.62 |
| the front pump at 0.3 s | 0.82 to 1.23 | 0.82 to 1.23 | 0.90 | 0.90 | - | 0.95 to 1.04 | 0.95 to 1.04 |
| the front pump at 0.7 s | 0.62 to 1.23 | 0.62 to 1.23 | 1.25 | 1.25 | - | 0.88 to 1.28 | 0.88 to 1.28 |
| L2 at the stand, the front pump at 0.3 s | 0.80 to 1.46 | 0.88 to 1.13 | 0.68 | 0.80 | 0.68 | 0.74 to 0.89 | 0.97 to 1.12 |
| L2 at the stand, the front pump at 0.7 s | 0.80 to 1.48 | 0.88 to 1.14 | 1.20 | 1.20 | 0.67 | 0.49 to 0.99 | 0.88 to 1.07 |
| the back foot from 0.6 to 1.4 s | 0.75 to 1.23 | 0.75 to 1.23 | 0.80 | 0.80 | - | 1.01 to 1.10 | 1.01 to 1.10 |
| L2 at the stand, the back foot from 0.6 to 1.4 s | 0.80 to 1.48 | 0.88 to 1.14 | 0.78 | 0.58 | 0.67 | 0.54 to 0.93 | 0.95 to 1.07 |
| Snap at 0.3 s | 0.62 to 1.28 | 0.81 to 1.23 | 0.90 | 1.12 | 1.15 | 0.89 to 1.23 | 0.98 to 1.15 |
| L2 at the stand, Snap at 0.3 s | 0.80 to 1.43 | 0.81 to 1.07 | 0.45 | 0.87 | 0.92 | 0.87 to 1.06 | 1.02 to 1.05 |

- **The band holds in every row with a stance held:** 0.80 to 1.27, the registration allows 0.78 to 1.27. Today the same rows go from 0.32 to 1.79.
- **Nothing held, the front pump alone and the back foot alone** are today's ride in every number (line 1). They go to 0.75, 0.62 and 0.75.
- **The cost is time.** With R2 the body is low about a quarter of a second later: 1.08 s instead of 0.82 (R2 at 0.2 s), 1.12 instead of 0.87 (at 0.3 s), 1.42 instead of 1.17 (at 0.5 s). With L2 at 0.5 s it is 0.4 s later (1.32 instead of 0.93). With L2 at the stand it is 0.2 s sooner (0.58 instead of 0.78).
- **After the path has ended** the game's own legs take over. R2 pressed over 0.2 s from 0.6 s on, on top of L2, comes just as the path ends (0.67 s), so that press is the game's own and goes down to 0.70 of the weight. Today it is 0.36.

**A bump.** The board gets 10 cm/s upward and loses them a tenth of a second later (mode `bump`). The push changes by at most 0.14 with the path and 0.15 today.

| Hands | The bump at | Push today, with it (without) | Push with the path, with it (without) | The body is off by, today | With the path |
| --- | --- | --- | --- | --- | --- |
| L2 at the stand | 0.3 s | 0.58 to 1.60 (0.57 to 1.48) | 0.92 to 1.14 (0.93 to 1.14) | 0.1 cm | 0.1 cm |
| L2 at the stand | 0.6 s | 0.56 to 1.26 (0.56 to 1.26) | 0.89 to 1.18 (0.95 to 1.10) | 0.1 cm | 0.1 cm |
| R2 at 0.2 s | 0.3 s | 0.66 to 1.23 (0.66 to 1.22) | 0.89 to 1.17 (0.89 to 1.17) | 0.3 cm | **1.1 cm** |
| R2 at 0.2 s | 0.6 s | 0.97 to 1.23 (0.97 to 1.22) | 0.89 to 1.23 (0.90 to 1.15) | 0.1 cm | 0.1 cm |
| R2 at 0.5 s | 0.3 s | 0.52 to 1.32 (0.51 to 1.23) | 0.80 to 1.32 (0.80 to 1.23) | 0.2 cm | 0.7 cm |
| R2 at 0.5 s | 0.6 s | 0.50 to 1.14 (0.51 to 1.14) | 0.80 to 0.97 (0.80 to 0.98) | 0.3 cm | 0.6 cm |
| L2 at the stand, R2 at 0.3 s | 0.3 s | 0.83 to 1.40 (0.82 to 1.40) | 0.87 to 1.09 (0.81 to 1.09) | 0.1 cm | 0.1 cm |
| L2 at the stand, R2 at 0.3 s | 0.6 s | 0.73 to 1.37 (0.75 to 1.30) | 0.88 to 1.14 (0.98 to 1.06) | 0.1 cm | 0.1 cm |

Because the path starts from the body's true height on every step, a bump moves the whole way that is left, by 1.1 cm at the most. The body is back within half a centimetre after a second. On a wave the bumps are larger. That isn't measured.

**After the end.** With the switch taken away once the pose is up, the rest of the ride is the same in every number (unit test, for every kind of hands). So what a pump gives after the path is the game's own.

- **The lift.** R2 held for 0.4 s at 1.6 or at 1.8 s (mode `press`). The body comes up again by 10.0 and 10.2 cm with L2 from the stand (today and path), by 10.2 and 10.0 with L2 from 0.2 s, by 10.1 and 10.0 with L2 from 0.5 s. At 1.8 s: 8.6 and 8.9, 9.0 and 9.1, 9.1 and 9.2. All six are within 1 cm.
- **It doesn't hold where today's surfer still swings.** With L2 at the stand and R2 from 0.2 to 0.5 s the lift is 9.0 and 10.2 cm at 1.6 s, and 10.5 and 8.9 at 1.8 s. Today's push touches zero there (0.02 and 0.00), with the path it stays over 0.46.
- **The push itself** is 0.04 to 0.10 apart where today's rise is calm too, and up to 0.90 apart where it isn't. The 0.02 of the first registration couldn't be met, as its addition of 11:25 UTC says.

**Dips that are asked for.** The front pump takes the body down as far as today: 2.8 cm instead of 3.0 on top of L2 at 0.3 s, 3.0 and 3.0 at 0.7 s. With R2 from 0.2 s it is 1.6 instead of 0.7 cm at 0.3 s, and 1.7 instead of 1.8 at 0.7 s.

## The ride that was watched: R2 at 0.2 s with the stick at 0.2 s

*The registration of 11:25 UTC has a least margin of 0.19 for this ride. That number is mine and it was wrong: it came from the source just before the last change to the waiting legs' speed. On 036a006cd it is 0.46 with the path and 0.47 today in the first second.*

The stick is held for as long as the ride lasts, on flat water at 10 m/s (mode `feet`). The margin is how much of the way to their edge the feet have left, 0 to 1. The centre is where the balance wants the feet's centre, as a share of the way from the middle to the edge. The lean and the lean asked for are in degrees, the push in body weights, the body's and the pose's height in cm from the riding stance.

| s | Margin, today / path | Centre | Lean, asked | Push | Body, cm | Pose, cm | Speed, m/s |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0.2 | 0.91 / 0.91 | 0.00 / 0.00 | 0, 0 / 0, 0 | 1.16 / 1.16 | -26.5 / -26.5 | -25.7 / -25.7 | 7.3 / 7.3 |
| 0.3 | 0.86 / 0.90 | -0.02 / -0.01 | 0, 8 / 0, 8 | 0.89 / 0.89 | -23.8 / -26.1 | -21.8 / -25.7 | 7.6 / 7.5 |
| 0.4 | 0.90 / 0.90 | 0.10 / 0.10 | 2, 16 / 2, 16 | 0.81 / 1.01 | -23.4 / -26.6 | -17.1 / -25.7 | 7.2 / 7.4 |
| 0.5 | 0.83 / 0.84 | 0.17 / 0.16 | 5, 24 / 5, 24 | 0.95 / 1.14 | -26.3 / -27.3 | -12.6 / -25.3 | 6.4 / 6.8 |
| 0.6 | 0.59 / 0.72 | 0.41 / 0.28 | 12, 32 / 11, 32 | 0.97 / 1.09 | -29.5 / -27.4 | -8.6 / -20.9 | 5.9 / 6.0 |
| 0.7 | 0.52 / 0.50 | 0.48 / 0.50 | 19, 37 / 18, 36 | 1.05 / 1.00 | -31.5 / -27.0 | -5.3 / -12.6 | 6.0 / 5.7 |
| 0.8 | 0.67 / 0.58 | 0.33 / 0.42 | 27, 39 / 24, 35 | 1.10 / 0.92 | -31.7 / -26.4 | -2.8 / -5.0 | 6.1 / 5.5 |
| 0.9 | 0.74 / 0.64 | 0.26 / 0.36 | 35, 40 / 31, 35 | 1.17 / 0.97 | -31.0 / -26.3 | -1.2 / -1.5 | 6.1 / 5.6 |
| 1.0 | 0.70 / 0.74 | 0.30 / 0.26 | 42, 39 / 37, 36 | 1.26 / 1.02 | -30.3 / -26.9 | -0.3 / -0.5 | 6.0 / 5.6 |
| 1.1 | 0.52 / 0.64 | 0.48 / 0.36 | 45, 38 / 41, 36 | 1.34 / 1.22 | -30.1 / -28.1 | 0.0 / -0.2 | 5.8 / 5.7 |
| 1.2 | 0.62 / 0.58 | 0.38 / 0.42 | 48, 35 / 45, 35 | 1.41 / 1.31 | -30.0 / -29.2 | 0.0 / 0.0 | 5.5 / 5.5 |
| 1.3 | 0.49 / 0.51 | 0.51 / 0.49 | 51, 31 / 49, 33 | 1.38 / 1.42 | -29.8 / -29.8 | 0.0 / 0.0 | 5.0 / 5.2 |
| 1.4 | 0.04 / 0.15 | 0.96 / 0.85 | 56, 24 / 54, 28 | 1.11 / 1.31 | -29.0 / -29.6 | 0.0 / 0.0 | 4.0 / 4.5 |
| 1.5 | 0.49 / 0.15 | -0.51 / -0.85 | 63, 16 / 60, 20 | 0.58 / 0.78 | -27.6 / -28.0 | 0.0 / 0.0 | 2.9 / 3.3 |

**What takes the margin.** Neither of the two takes it with the push.

- **The first low, at 0.7 s, is the lean coming in.** To tip the body into the turn and then catch it, the balance puts the feet's centre half the way to their edge: 0.48 today at 19 degrees of lean, 0.50 with the path at 18. The push is about one weight in both.
- **The last one, from 1.3 s on, is the end of the turn.** Nothing drives the board on flat water, and it goes from 6.0 m/s at 1.0 s to 4.0 at 1.4 s (5.6 to 4.5 with the path). The lean asked for goes down with the speed, from about 38 degrees to 24, but the body is at 54 to 56 degrees by then. The balance wants to bring it up and has the feet's centre at 0.96 of the way today, at 0.85 with the path. Both surfers fall at about 1.6 s. A wave gives the board its speed back, flat water doesn't.
- **Between them** the path's surfer leans 1 to 5 degrees less (37 instead of 42 at 1.0 s) and stands 2 to 5 cm higher from 0.6 to 1.1 s. The push goes from 0.80 to 1.31 in the first 1.2 s, today from 0.66 to 1.41.

## The turn on flat water

R2 at 0.2 s, L2 at the stand, and L2 with R2 from 0.3 s, each with the stick all the way over for 2 s (mode `nose`). Flat water doesn't keep the board going: from 10 m/s it is down to 3 m/s after a turn of a second, and nearly everybody falls 1 to 1.5 s after the stick, today and with the path. So the board is pushed along with 3 m/s2 in this table, about as a wave would. "Nose" is how far it has come round, in degrees, 1, 1.5 and 2 s after the stick. "Lean" is 0.3 and 0.6 s after it. Each number is the middle of a turn to the left and one to the right, today / path.

| Hands | Stick at | Nose | Lean | Body at the stick, cm | Push at the stick | Speed at the stick, m/s | The quick lean may act from | Least margin of the feet | Down |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R2 at 0.2 s | 0.2 s | 25 42 60 / 25 38 54 | 6 29 / 6 27 | -26.6 / -26.6 | 1.16 / 1.16 | 7.9 / 7.9 | 0.80 / 0.93 s | 0.34 / 0.42 | - / - |
| | 0.5 s | 28 44 60 / 26 40 58 | 9 34 / 7 31 | -26.9 / -28.9 | 0.97 / 1.14 | 7.6 / 7.9 | 0.80 / 0.92 s | 0.15 / 0.36 | - / - |
| | 1.0 s | 30 48 66 / 27 44 62 | 15 37 / 16 37 | -30.3 / -32.6 | 1.00 / 1.04 | 8.0 / 8.4 | 0.80 / 0.92 s | 0.25 / 0.20 | - / - |
| L2 at the stand | 0.2 s | - / 24 41 58 | 7 31 / 7 28 | -31.5 / -24.0 | 0.81 / 0.88 | 7.7 / 7.8 | 0.80 / 0.80 s | 0.00 / 0.35 | **0.87 s** / - |
| | 0.5 s | 31 44 61 / 23 42 60 | 7 24 / 8 30 | -27.0 / -23.1 | 1.59 / 1.12 | 8.3 / 7.9 | 0.80 / 0.80 s | 0.07 / 0.32 | - / - |
| | 1.0 s | 27 - - / 25 45 62 | 12 39 / 12 35 | -20.4 / -22.8 | 1.18 / 1.02 | 9.1 / 8.4 | 0.80 / 0.80 s | 0.04 / 0.20 | **2.22 s** / - |
| L2, R2 at 0.3 s | 0.2 s | 28 46 62 / 30 46 62 | 8 30 / 7 31 | -31.5 / -24.0 | 0.81 / 0.88 | 7.7 / 7.8 | 0.80 / 0.80 s | 0.21 / 0.32 | - / - |
| | 0.5 s | 27 44 61 / 26 44 63 | 8 30 / 9 33 | -34.3 / -25.1 | 1.43 / 1.06 | 8.1 / 7.8 | 0.80 / 0.80 s | 0.39 / 0.31 | - / - |
| | 1.0 s | 29 48 68 / 31 49 67 | 16 41 / 16 37 | -30.6 / -30.3 | 1.10 / 1.08 | 8.7 / 8.4 | 0.80 / 0.80 s | 0.06 / 0.21 | - / - |

- **One turn alone is no finer than about 5 degrees.** The turns to the left and to the right are mirror images, and they come out up to 5 degrees apart.
- **At 6 m/s there is no turn to compare.** The board stands at 3 to 4 m/s after the landing and doesn't plane. No lean is asked for from about half a second on, and everybody falls, also with the push of 3 m/s2.
- **Without the push along,** the nose after 1 s: R2 at 0.2 s 52 / 46, 54 / 52 and 69 / 70 degrees for the stick at 0.2, 0.5 and 1.0 s; L2 with the stick at 0.5 s 43 / 41; L2 with R2 at 0.3 s 49 / 52 and 58 / 56. Where a pair is missing, today's surfer is already down.

**How much less the nose comes round with the path, and what makes the difference.** Ten turns a row (five speeds round 10 m/s, to both sides, mode `why`), the board pushed along with 3 m/s2. In degrees, 1, 1.5 and 2 s after the stick, the mean of the pairs in which both still stand. Each cause is taken away alone, in the tool and not in the game.

| Hands, stick at | As they are | The path's surfer asks for today's lean | Neither has the quick lean | The path's surfer gets today's speed at the stick | Down within the ride, of ten, today / path |
| --- | --- | --- | --- | --- | --- |
| R2 at 0.2 s, 0.2 s | **2.8 4.2 5.7** (0.9 either way) | the same | the same | - | 0 / 0 |
| R2 at 0.2 s, 0.5 s | **2.8 3.2 3.1** (0.4 to 1.2) | 1.0 0.7 0.6 | -0.1 1.3 1.4 | -2.6 -1.5 -0.8 | 0 / 0 |
| R2 at 0.2 s, 1.0 s | **2.6 3.6 3.7** (0.4 to 0.6) | the same | 1.7 4.3 5.1 | 0.1 0.6 1.5 | 0 / 0 |
| L2, 0.2 s | 12.0 4.8 1.8 (four pairs) | the same | the same | - | **6** / 0 |
| L2, 0.5 s | 7.4 2.6 1.1 (0.4 to 0.9) | the same | 7.7 2.8 0.7 | 8.5 2.7 2.4 | 0 / 0 |
| L2, 1.0 s | 0.6 -0.3 1.3 (four pairs from 1.5 s on) | 0.9 -0.2 1.4 | 4.1 2.3 3.7 | 0.4 0.7 2.5 | **6** / 0 |
| L2, R2 at 0.3 s, 0.2 s | -0.9 -0.8 -1.2 (0.5 to 0.9) | the same | the same | - | 0 / 0 |
| L2, R2 at 0.3 s, 0.5 s | 0.0 -1.2 -1.8 (0.2 to 0.4) | the same | 0.9 -0.7 -1.2 | 2.1 -1.0 -1.4 | 0 / 0 |
| L2, R2 at 0.3 s, 1.0 s | 1.0 0.9 0.8 (0.4 to 0.5) | the same | 1.7 0.3 -0.6 | 1.8 0.4 -0.1 | 0 / 0 |

**In one sentence: with R2 at 0.2 s the nose comes round 3 to 4 degrees less, up to 5.7 with the early stick, and that has no single cause: with the stick at 0.5 s it is mostly the quick lean that may begin 0.11 s later, at 1.0 s it is the speed and the heights the rise leaves the surfer with, and at 0.2 s I don't know it.** With L2 the nose is behind only at first, and with R2 on top of L2 nothing is lost to speak of. In detail:

- **A head start of lean (a) isn't it.** The lean and the board's roll are 0.0 degrees when the stick goes over, in every row, today and with the path.
- **The gate of the quick lean (b) is it in one row:** R2 at 0.2 s with the stick at 0.5 s. There it opens at 0.91 s instead of 0.80, and without the quick lean 1.3 of the 3.2 degrees are left after 1.5 s. In the other rows it isn't.
- **R2 with the stick at 1.0 s** is the state at that moment: the path's board goes 8.4 instead of 8.0 m/s, and a faster board comes round less for the same lean. With today's speed at the stick 0.1, 0.6 and 1.5 degrees are left. With today's heights of the body, the legs and the board instead (c) it is 0.6, -0.3 and 0.3. Either one takes nearly all of it away, so I can't say how they share it.
- **R2 with the stick at 0.2 s:** none of the three. Until the stick the two rides are the same. After it today's body goes down to 32 cm and the path's stays at 26 to 27 (the watched ride above), and it leans 2 degrees less after 0.6 s. Which of that does it I haven't isolated.
- **L2 with the stick at 0.5 s:** today's surfer stands on the board with 1.57 times the weight at that moment, with the path 1.10. The nose comes round sooner for it, but the feet have only 0.09 of their way left (0.34 with the path). After 2 s the difference is 1 degree.

The registration's line 6 (3 degrees) is judged on the seas, not here. On the first 16 of the 57 waves the coordinator counted 0.5 to 0.9 degrees less in the middle, which isn't the final count.

## The two paces, and why there is no limit on how fast the push changes

Mode `paces`, all 26 rows in which a path begins, each constant changed alone.

| Changed | Push, all rows | Rows out of the band | Low, mean | Ends, mean and last | The push changes in 1/60 s by at most, and in the mean row |
| --- | --- | --- | --- | --- | --- |
| **As built: 4 rising, 8 up** | 0.80 to 1.27 | 0 | 1.13 s | 1.04, 1.57 s | 0.39, 0.18 |
| 3 rising | 0.80 to 1.27 | 0 | 1.17 s | 1.08, 1.62 s | 0.39, 0.18 |
| 5 rising | 0.80 to 1.27 | 0 | 1.05 s | 1.00, 1.53 s | 0.39, 0.18 |
| 6 up | 0.80 to 1.25 | 0 | 1.17 s | 1.13, 2.22 s | 0.39, 0.17 |
| The push may change by 4 weights a second | 0.73 to 1.27 | 1 | 1.15 s | 1.06, 1.60 s | 0.35, 0.14 |
| The same, 8 | 0.79 to 1.27 | 0 | 1.14 s | 1.05, 1.57 s | 0.36, 0.15 |
| The same, 16 | 0.80 to 1.27 | 0 | 1.14 s | 1.04, 1.57 s | 0.38, 0.16 |
| The path may always take a tenth of the load, not a twentieth | 0.76 to 1.27 | 1 | 1.13 s | 1.04, 1.57 s | 0.40, 0.18 |

- **While the pose rises: 4 per second,** the brief's. Because the band holds the push whatever the pace is, 3, 4 and 5 are equally calm. 5 would bring the body low 0.08 s sooner on average. I kept 4 because it is what the seas are riding, and because nothing here speaks against either.
- **Once the pose is up: 8 per second.** With 6 some paths don't end in the 2.2 s that were ridden. The faster pace can't be seen in the push, because the band holds there too.
- **No limit on how fast the acceleration changes.** A strict one (4 weights a second) lets the push fall to 0.73, because the path can't take its part back in time when the board bobs. A mild one (8 or 16) changes the biggest step of the push by a tenth or less, from 0.39 to 0.36 or 0.38. The biggest steps come from the board and the landing, not from the path.

## A known weakness: a board that sinks away

On a board that stops and sinks under the surfer the path stands them up although a stance is held.

**On flat water from 6 m/s.** The landing leaves 3.5 m/s, a second later it is 0.3. The board stops planing and goes down under the feet. Everybody falls there, today too: with nothing held at 1.08 s.

| Hands | Body at 1.0 s, cm from the riding stance, today / path | Push at 1.0 s | Down at, today / path |
| --- | --- | --- | --- |
| R2 at 0.2 s | -28 / -4 | 0.35 / 0.45 | 1.62 / 1.08 s |
| L2 at the stand | -18 / -2 | 0.32 / 0.47 | 1.60 / 1.12 s |
| L2 at the stand, R2 at 0.3 s | -28 / -7 | 0.26 / 0.55 | 1.62 / 1.10 s |

**Why.** The path works with the body's height over the board. When the board drops away that height grows, and the path would have to bring the body down after it. But it never takes the push under 0.80 of the weight by itself. On light feet that leaves it only a twentieth of the load to go down with. Its brake stops the body at the riding stance, not at the stance held. Today's legs simply stay folded and go down with the board.

**On the waves** the coordinator looked for it in the first 16 waves (57 surfers, 22 ways of holding and steering). It shows on one wave only, Medium sea 4, wave 2. That board stops as well (5.3 m/s at the stand, 2.6 at 1.7 s), and every surfer is down there by about 2 s, today too: with R2 from 0.2 s at 1.83 s today and 1.73 with the path, with L2 at the stand at 1.90 and 1.98.

**The cure I would choose, not built:** let the path brake at the stance held as it brakes at the riding stance, with up to half the weight, as soon as the body goes up while it is already over the height it should go to.

## Along and across the board

From the landing crouch to the riding stance the body goes 28.2 cm up, 4.1 cm back along the board and nothing across it. Today the level part goes by the clock. I tried both ways (mode `level`).

- **Kept: with the height.** The whole pose is as far on its way as it is up.
- **How fast.** The body goes along the board at 12.5 cm/s at the most, with R2 at 0.2 s (today 6.8 there; that is the widest gap, 5.7 cm/s more). L2 at the stand 11.8 (9.6), L2 at the stand with R2 at 0.2 s 11.8 (6.8). In two rows it is slower than today: L2 at 0.2 s 11.1 (12.4), R2 at 0.5 s 10.4 (11.5). Today's fastest row has 12.4.
- **The margin on the feet** goes straight on from 0.85 to 0.84 at the least with R2 at 0.2 s, from 0.88 to 0.85 with L2 at 0.2 s, and from 0.83 to 0.87 with L2 at the stand. The mean is 0.94 to 0.95 in both.
- **Why not by the clock.** Straight on, the margin was the same. With the stick at 0.2 s it was 0.01 to 0.05 worse. And a pose that is up in height and not yet in its place along the board isn't any pose the drawing knows. That comparison is from the source just before the last change to the waiting legs' speed. I didn't repeat it on 036a006cd.

## Where it touches the rest

One line each, with the path on. Off, nothing here is reached.

- **The clock of the stand** (`advancePhase`, `phaseDuration`, `STAND_READY`): as it was, 1.2 s. The press of the back foot, the quick lean and the landing's report read the same times as before. Only the pose may outlive it.
- **The order in a step:** `stepRisePath` runs right before `updatePosture`, `followPath` right after the legs' own law in `prepareLeg`. The path is worked out once a step, before both.
- **The quick lean** (`leanIn`): it waits for legs that fold slower than 15 cm/s, from 0.8 s on. In most rows they do from then on, as today (0.80 s in both). Late with the path: R2 at 0.2 s 0.87 instead of 0.80, at 0.3 s 1.03 instead of 0.90 (pressed over 0.2 s 1.13 instead of 0.93), at 0.5 s 1.40 instead of 1.18, L2 let go at 0.4 s 1.07 instead of 0.80. Sooner: L2 at 0.5 s 0.80 instead of 0.92, L2 with R2 at 0.6 s 0.82 instead of 0.97.
- **The way up out of a turn** (`comeUpStep`): reads the fold to see what stance was let go. The stance it holds on to is part of the stance held, so the path goes to it as the legs would.
- **`legPace=feet`:** the legs' own law is unchanged. The path itself goes down no faster than the feet can spare, by the same rule. A rise is braked by the band instead.
- **`tall`:** held back while the path carries the body, as before once it has ended.
- **`projectionCatch`:** still limits how fast the legs come up out of Compress. It limits a dip's return too.
- **"The feet only push"** (`slack`): runs after the path and may still lift the fold. With a push of 0.8 of the weight it has nothing to do.
- **`kneeRelease` and the balance's own knees:** what the balance bends beyond the stance is a dip here. With `balanceKnees=off` that is only so in Snap.
- **The front pump:** its dip goes through the leg's spring. It takes the body as far down as today (see the bench).
- **The press of the back foot:** it moves the weight and the lean's pace, not the legs. The push in the rise is the same with and without it.
- **The dip as the turn changes sides** (`reverseDip`): a dip as well. I haven't measured it in the rise: nobody changes sides in the first second on the bench.
- **The balance's own picture of the height** (`yawDepth` reads the fold, `heldDepth` the stance held): not changed. It takes the body for as high as the fold alone would have it, and in the rise that is up to 27 cm too high today. With the path the mean error is smaller where L2 is held from the stand (4.0 instead of 7.4 cm; 3.4 instead of 7.3 with R2 at 0.3 s on top). It is larger with R2 at 0.2 s (13.5 instead of 8.9 cm), because the body stays low while the legs wait. With R2 at 0.3 s it is 8.7 instead of 8.1.
- **The drawing** (`stageBlend.ts`, `stagePoses.ts`, `PhysicalMode.ts`, `riderVisualState.ts`): reads the clock and `gentleRise`, as with `gentle`. See below.
- **Online rooms:** `main.ts` sets `standRise: undefined` for them, whatever its value (tested).
- **The stability report** takes the value from the address like the others (`RIDER_KEYS`, tested).

## Line 9: the drawn body

The test skeleton with `bodyMoves=clips`, flat water, 10 m/s before the landing, the owner's switches (`tools/drawn.ts`). From the stand to 1.5 s, today beside the path. The surfer pops up a third of a second after the start, as in the strip below.

| | Fastest joint | The joint that gains most | Sharpest knee (180 is straight) | Hips go down again by |
| --- | --- | --- | --- | --- |
| L2 at the stand | 2.24 / 2.25 m/s | 1.03 times | 62 / 68 degrees | 1.0 / 0.7 cm |
| R2 at 0.2 s | 2.23 / 2.23 m/s | 1.01 times | 67 / 67 degrees | 4.1 / **4.2 cm** |
| Nothing held | the same | the same | the same | the same (0.3 cm) |
| L2 at the stand, R2 at 0.3 s (not asked for) | 2.24 / 2.25 m/s | 1.52 times (the left hip, 0.38 to 0.58 m/s) | 62 / 68 degrees | 0.6 / **5.1 cm** |

These figures depend on the moment of the pop-up. So I took them again for nine moments, from 0 to 0.67 s after the start:

| | Fastest joint, path beside today | Sharpest knee | Hips go down again by, today | With the path |
| --- | --- | --- | --- | --- |
| L2 at the stand | 0.95 to 1.01 times | 3 to 12 degrees less sharp | 1.0 to 3.5 cm | 0.0 to 2.0 cm |
| R2 at 0.2 s | 1.00 to 1.03 times | the same, at most 2 less sharp | 3.9 to 7.6 cm | **1.9 to 4.2 cm** |
| L2 at the stand, R2 at 0.3 s | 0.95 to 1.01 times | 6 to 14 degrees less sharp | 0.3 to 3.8 cm | **3.1 to 7.2 cm** |

- **The joints and the knees hold** in every one of them (allowed: 1.2 times and 5 degrees sharper).
- **The hips hold with L2 at the stand** and with nothing held. **They miss with R2 at 0.2 s:** in eight of the nine they go down again by more than 2 cm. Today they do in all nine.
- **Why they go down.** The body has come to 25 cm under the riding stance when the path has turned it round, and Compress is at 30. So the hips go up with the pose and then down with the body into the stance, over about half a second. Today the body goes to 23 and is pressed down to 32.
- **With R2 on top of L2 the path makes it more, not less.** It brings the body up to Crouch first, at 23 cm, and R2 then asks for 7 cm down. Today's rise has the body at 34 cm by then, by accident, and it comes up from there. It is the way the hands ask for, but it can be seen.

**What the drawing does with the difference between its hips and the physics' own.** It takes how deep the stance is from the physics' hips (`stanceBlend.ts`), not from a clock. So it follows the path by itself. The drawn hips are 1 cm over the physics' in the landing crouch and 7 to 9 cm over them in the stances, because the poses from the clips sit higher over the feet. That is so today as well: at most 8.8 cm today and 7.2 with the path for L2, 9.0 and 8.7 for R2 at 0.2 s.

Only the landing's pose goes by a clock of its own (`stageBlend.ts`: 1.2 s, by `gentleRise`), and the path's pose doesn't keep to that clock. With L2 at the stand the body is up sooner, and up to 0.42 of the landing's pose is still drawn on a surfer who is already up (today 0.22). With R2 at 0.2 s it is 0.16 (today 0). In the strip the trunk stays bent forward a little longer than the legs. I didn't change the drawing.

![The drawn surfer from the stand to 1.5 s, today and with the path](strip.png)

The strip is `strip.svg` and the same as `strip.png`. The dashed line is the height of today's hips in both rows.

*All figures in this part are from after the fix below. I had given two others before it, a dip of the hips of 2.7 cm and one of 1.0 cm with R2 at 0.2 s. Both were from rides that the drawing itself had changed, and they are wrong.*

## A fault that the drawing showed, and its fix

Until 4ab32c76d the path rode differently when the surfer was drawn. On each step it took the body's height over the pose from the vector `target`. Between two steps the drawing uses that same vector as scratch for the arms (`renderPoint`, called by `writeRiderSnapshot`). So in the game the path would have started from a wrong height on the first of the 16 solver steps of every 1/60 s.

| Hands | Body, cm from the riding stance, nothing drawn | Drawn, before the fix |
| --- | --- | --- |
| R2 at 0.2 s, at 1.4 s | -30.0 | -26.6, and the path doesn't end by itself |
| L2 at the stand, R2 at 0.3 s, at 1.4 s | -30.0 | -25.7, the same |
| R2 at 0.5 s, at 0.9 s | -10.4 | -13.6 |
| L2 at the stand, up to 1.5 s | | at most 0.5 cm off |

- **The fix:** `finish` works that height out anyway. It now keeps it in a field of its own, and the path reads the field.
- **Nothing drawn, nothing changes:** 38 rides on the bench are the same in every number as on 036a006cd. So the bench tables above stand. The rides on the seas step the ride alone and draw nothing.
- **Today's rise never had it.** It doesn't read the vector there. A unit test now holds, for the path and for today's rise, that a drawn ride is the undrawn one in every number.

## Which lines hold

Only the lines that flat water can answer (1, 2 and 9). Lines 3 to 8 are the coordinator's, on the seas.

| Line | Holds? | The numbers |
| --- | --- | --- |
| 1, off | Yes, on flat water | 35 bench rides are the same in every number as on the owner's build 447e33803. One sea and the quick report are the coordinator's |
| 1, on with nothing held | Yes | The same in every number to the end of the rise, also with the stick, the front pump and the back foot (unit test and bench) |
| 2, the band while the path lives | Yes, for every row with a stance held | 0.80 to 1.27 (allowed 0.78 to 1.27). Today 0.32 to 1.79 |
| 2, nothing held inside the band | No, and it can't be | It is today's ride by line 1: 0.75 to 1.23. The front pump alone 0.62, the back foot alone 0.75. The registration's addition of 11:25 UTC takes these rows out |
| 2, a press after the end: the lift within 1 cm of today | Yes in the six cases where today's surfer stands calm (0.1 to 0.3 cm apart). **No in the two with L2 at the stand and R2 from 0.2 to 0.5 s:** 1.2 cm more and 1.6 cm less | Today's surfer still swings from the rise there |
| 2, a press after the end: the push within 0.02 of today | **No:** 0.04 to 0.10 apart where today is calm, up to 0.90 where it isn't | The rides before it differ. Checked in its place: with the switch taken away after the end, the rest is the same in every number. That holds |
| 9, no joint faster than 1.2 times today's fastest | Yes | 0.95 to 1.03 times |
| 9, no knee sharper by more than 5 degrees | Yes | None is sharper than today's |
| 9, the hips rise without a dip over 2 cm: L2 at the stand, nothing held | Yes | L2 0.0 to 2.0 cm (today 1.0 to 3.5), nothing held is today's |
| 9, the same with R2 at 0.2 s | **No** | 4.2 cm in the strip's ride, 1.9 to 4.2 over nine moments of popping up. Today 4.1, and 3.9 to 7.6 |

Not in any line, but worse than today: the hips go down again by 3.1 to 7.2 cm with R2 at 0.3 s on top of L2 (today 0.3 to 3.8), and the body is low about a quarter of a second later with R2.

## The unit tests

`src/physics/risePath.test.ts`, 18 tests, on flat water at 10 m/s with the surfer's switches of the owner's address. They hold that:

- off, and with nothing held to the end of the rise, every number of the ride is today's. That is also so with the stick, the front pump and the back foot, and with a stance pressed at 1.25 s;
- for every kind of hands of line 2 the push stays between 0.78 and 1.27 of the weight, and the same hands today go below 0.5 and above 1.45;
- the pose never goes back down, and neither the pose nor the fold jumps;
- the path ends by itself, and with the switch taken away after its end the rest of the ride is the same in every number;
- a surfer who is drawn after every step rides the same in every number as one who isn't, with the path and with today's rise;
- a second ride and a second stand start clean, and the game's own surfer and the stability report's get the switch.

**The bounds I widened after the first run, and why.** Five bounds were tighter in my first version than the form can be. None of them is a line of the registration.

| What is held | First bound | Now | Why |
| --- | --- | --- | --- |
| The pose on the step a stance is pressed, beside the pose without it | 6 mm | 1 cm | Compress stops the pose at once. In one step of 1/60 s the pose of `gentle` goes on for most of a centimetre |
| The push beside the leg's load plus the path's own part | 0.02 on every step | 0.02 in the mean, 0.1 at most | The load the path reads is averaged over a tenth of a second. Where the board stops on its way down the two are 0.064 apart, and 0.047 on the first steps of a path that begins late. Else it is about 0.012 |
| How fast the fold may change | 2.2 m/s | 2.2 m/s plus what the leg's spring gives for a change of the push | A sudden change of the push by half the weight is 1.5 cm of the spring's way. The body doesn't go that way, only the fold does |
| How far the front pump takes the body down long after the stand, the yardstick for the same pump in the rise | over 3 cm | over 2.5 cm | Today's own dip is 2.9 cm on top of L2 |
| The push of a pump after the path has ended, beside today's | 0.03 | 0.06 | Today's surfer still swings a little from the rise. The bench has them 0.041 and 0.048 apart (R2 at 1.6 and 1.8 s, L2 from 0.2 s on). How far the body goes up again is held to 1 cm, as the registration asks |

**What was run last:** `tsc` clean and 26 test files (642 tests) green on the joined tree, then `tsc` again and seven files (188 tests) after the fix. After the second join (72f186873, nothing changed in `src/physics`) `tsc` is clean and seven files are green (84 tests): the path, both of the test wave, the three of the runner and the report's own. The bench table and the watched ride on the joined and fixed tree are the same to the last digit as on 036a006cd.

## The stability report with today's address

`address.txt` in this folder is the owner's address with 48 switches. `bodyMoves` and `waterMood` are now in the report's list of switches that only the page reads. No ride reads them: `bodyMoves` changes the drawn body, and it has the runner report white water to a surfer who lies on the board; `waterMood` is carried in the sea's config and read by the picture.

One ride was tried (`tw-ride:none:straight`, the switch on). `standRise` was built as `path`, but the report refused the ride: `barBreak` and `canyonMiddle` were asked for and built as nothing. That is the game's own doing. With `canyonLine=reef` it takes out five switches that belong to the sandbars of the old map (`canyonReefConfig` in `src/game/PhysicalMode.ts`). The report now expects that, on the straight map only (`OFF_ON_REEF` in `scripts/stability-address.ts`). The same ride, read again with `--reuse`, isn't refused any more.

**That one ride says nothing about the switch.** It started on flat water, because the test wave's start was still the old map's. The owner's build 72f186873, joined since, has it right.

## What isn't checked

- **The seas.** I rode none. Everything here is flat water, where nothing drives the board and it bobs less than on a wave.
- **A drop, with light feet for longer.** There the path only has the twentieth of the load that it may always use. The one case I know is the weakness above.
- **A hard turn at the bottom of the wave in the rise.** The band goes with the lean's cosine, but the leg can carry more than that there. I only expect that the path waits.
- **Changing sides in the rise.** The dip of the change (`reverseDip`) is a dip like the front pump's by the code. I didn't ride it.
- **The game itself.** No browser and no server. That a drawn ride is the undrawn one is held by a test, not by the game.
- **The path's brake** past the band: nothing on flat water uses it.
- **Online rooms.** The switch is off there by the code and a test, nobody played one.
- **The level part's comparison** (with the height or by the clock) wasn't repeated on the last source.
