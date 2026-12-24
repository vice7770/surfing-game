# `?standRise=path`: the rise after the stand as one path

*The builder (Claude Opus 5.6), 24 December 2026, for the orchestration's order 15 ([BRIEF.md](BRIEF.md)). The lines it is judged by are in [REGISTRATION.md](REGISTRATION.md). The first part was written before the code and put right after it; what changed is said there. Off by default. Nothing is merged and nothing is served. What stands here is the second form, in which only Crouch (L2) begins the path. The first form is 62fdacd3a, and this file at that commit has its tables.*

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
| The body's height and speed, on every step | The body itself, as `finish` left it: its place over the pose along the leg, and its speed after the last solve | `leg.extension` and `leg.rate` are from before that solve. My first form kept a height and a speed of its own from the beginning on, so that the leg's spring would bring the body back to them. It did: the board bobs under the feet as the push changes, the body fell behind the path, and the spring took the feet down to 0.59 of the weight (measured with R2 at 0.5 s, in the first form). From the body's true place on every step the push is the one asked for, and after a bump the body goes on from where it is |
| What the leg carries | `legLoad`, the load the solver has the feet carry for the board's own movement and the water's | The push is that load plus the path's own part. On flat water it swings between 0.9 and 1.3 of the weight as the board bobs |
| The lean | `bank.angle` | Balanced in a turn the leg carries the weight over the lean's cosine, and the band goes with it |
| The legs' stiffness and damping | The free body's own, from the second standing step on | On the very first one they are still those of the landing |
| The stance held | What the legs take on this step: Crouch, Compress, Snap with its let-out | The same value that `prepareLeg` folds to |
| A dip that is asked for on top | Kept apart from the fold with its own height and speed | The pose doesn't make up for it, and when the legs wait it isn't lost |

## The form as it is in the code

`src/physics/risePath.ts` holds the path, `AttachedRider.stepRisePath` and `followPath` feed it. The path begins on the first standing step on which the player holds Crouch (L2) while the pose isn't up, if the legs have folded less than a centimetre so far. From then on, on every step:

1. **Where the body should go:** to the height of the stance held now, critically damped, at 4 per second while the pose rises and at 8 once it is up.
2. **How hard it may:** the push is what the leg carries plus the path's own part. That sum stays between 0.80 and 1.25 of the weight, or of the weight over the lean's cosine in a turn.
3. **Who makes it:** the legs fold at their own pace and the pose makes up the difference. Where the pose can't (it never goes down, and it slows as it comes to its end), the legs wait.
4. **The end:** once the legs' own law, left alone, would keep the push inside the band. After 1.2 s any change of the stance held ends it too.

### When a path begins: the second form

- **L2 decides the beginning and nothing else.** Once begun, the path goes on by the stance held, whichever it is and whatever L2 does. R2 or Snap on top of L2 go by the path. L2 let go under R2 leaves the path on its way to Compress.
- **Without L2 the stand is today's to its end:** nothing held, R2 alone, the pump without L2, Snap alone.
- **L2 later than R2 begins no path** once the legs have folded a centimetre (`RISE_PATH.folded`), and none in that stand any more, also if the legs come back up. With R2 all the way at once from 0.2 s the centimetre is there after 0.05 s: L2 at 0.25 s still begins a path, L2 at 0.27 s doesn't. A slower press leaves more time.
- **It is the player's own L2** (`crouch`), not the Crouch the legs are asked for (`crouchAsked`, which is nothing while Snap is held on top) and not the one held on the way up out of a turn (`crouchKept`).
- **Any L2 above nothing counts.** The game already takes a dead zone off the triggers: `Controls.padTravel` reads less than a twentieth of the travel as let go (`TRIGGER_REST`, 0.05, in `src/game/Controls.ts`). So a light touch of a twentieth begins a path, and it is a path all the way: with a trace of L2 under R2 the ride is the path's, not today's. A key has no dead zone, it goes from nothing to all the way in 0.2 s and begins the path on its first picture. The physics has no threshold of its own.

**The first form, and why it was changed.** In the first form any stance began a path, so R2 alone went by it too. On the first 28 waves (seas 4 to 6, both sizes) R2 alone lost by it: 64 of 112 down by 5 s instead of 60. The path doesn't let go of the feet, so the body gets low later: with the stick at 0.2 s it was 3 to 4 cm higher from 0.7 to 0.9 s, in all 28 pairs. Today's rise costs R2 alone nothing there. Its light feet come at about 0.35 s, while the surfer still stands upright. These counts are the coordinator's ([REGISTRATION.md](REGISTRATION.md), 19:06 UTC). On flat water the nose also came round 3 to 4 degrees less with R2 alone. Seas 1 to 3 and 7 to 9 still have to say whether the reason holds. The second form is one commit in `src`, so it can be taken back whole.

**The switch is one plain field: `AttachedRider.risesByPath`.** The constructor sets it from `standRise: 'path'`. It is read on each step of the stand and has no effect before it. Given to a surfer one step after the pop-up who has `standRise=gentle`, it is the switch in every number (tested). Take it away only before the stand or once the pose is up again: the pose of a path is the path's until it arrives.

### What I changed in the brief's form, and why

| The brief | The code | Why |
| --- | --- | --- |
| The push is the weight times (1 + a / g) | The push is what the leg carries plus `m a`, and the band is kept for the sum | The board is light and bobs as the push changes. The leg's load then swings between 0.9 and 1.3 of the weight, and with the brief's limit on `a` alone the push fell to 0.59 (R2 at 0.5 s, first form) |
| The path has a height and speed of its own once it has begun | It starts from the body's true height and speed on every step | See the table above: the body fell behind the path, and the spring that brought it back took the feet out of the band |
| The band is 0.80 to 1.25 of the weight | The same, over the lean's cosine; and the path may always take or add a twentieth of the load | In a turn at 45 degrees the leg carries 1.4 times the weight. With the plain band the surfer couldn't come up out of the landing crouch until the turn was over. The twentieth keeps a surfer on light feet (a drop) from waiting for the stance for ever. On the seas neither is measured yet |
| The brake is inside the band | The brake may go past it, up to half the weight, where the body would otherwise go over the riding stance or through the stance held | Meant for a bump or a heavy change of load. On flat water it is never used: without it the whole table of line 2 and the bumps are the same to the last digit |
| A dip goes through the leg's spring: leave it out of `rest` | The same, and the dip's own way down is followed too (`sink`) | Because the path starts from the true height, it has to know which part of it is the dip. Else it would bring the body back up out of it |
| `tall`, the legs' reach over the riding stance after Compress, isn't mentioned | Held back while the path carries the body | The path ends at the riding stance. The legs would aim 3 cm over it |
| The path ends at the first change of the stance after 1.2 s | The same, but a change of under 1 cm is none | The triggers are analog and tremble |
| The path begins while the pose isn't up | Not when it has less than 1 cm to go, and not on the very first standing step | The first is nothing to share out. In the second the leg's spring is still the landing's |
| Any stance begins it | Only L2, and only before the legs have folded a centimetre | See the first form above |

## Line 2: the push under the feet

Flat water, 10 m/s, the owner's switches, today's rise beside the path (`tools/bench.ts`, mode `table`). The push is in body weights, the least and the most from 0.2 s after the stand until the path ends. "Low" is when the body has come within 2 cm of the stance held and stays there for 0.4 s, in seconds after the stand. The last two columns are the push in the 0.3 s after the path has ended.

**The rows in which a path begins:**

| Hands | Push today | Push with the path | Low, today | Low, path | The path ends | 0.3 s after, today | 0.3 s after, path |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L2 at the stand | 0.80 to 1.48 | 0.88 to 1.14 | 0.78 | 0.58 | 0.67 | 0.56 to 0.99 | 0.95 to 1.07 |
| L2 at 0.2 s | 0.79 to 1.20 | 0.82 to 1.20 | 0.40 | 0.75 | 0.87 | 0.93 to 1.10 | 0.86 to 1.00 |
| L2 at 0.2 s over 0.2 s | 0.80 to 1.21 | 0.97 to 1.17 | 0.73 | 0.53 | 0.73 | 0.76 to 1.07 | 0.80 to 1.01 |
| L2 at 0.5 s | 0.32 to 1.26 | 0.80 to 1.23 | 0.93 | 1.32 | 1.35 | 0.91 to 1.18 | 1.03 to 1.18 |
| L2 at 0.5 s over 0.2 s | 0.33 to 1.26 | 0.80 to 1.23 | 0.97 | 1.42 | 1.45 | 0.90 to 1.04 | 1.00 to 1.18 |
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
| L2 at the stand, the front pump at 0.3 s | 0.80 to 1.46 | 0.88 to 1.13 | 0.68 | 0.80 | 0.68 | 0.74 to 0.89 | 0.97 to 1.12 |
| L2 at the stand, the front pump at 0.7 s | 0.80 to 1.48 | 0.88 to 1.14 | 1.20 | 1.20 | 0.67 | 0.49 to 0.99 | 0.88 to 1.07 |
| L2 at the stand, the back foot from 0.6 to 1.4 s | 0.80 to 1.48 | 0.88 to 1.14 | 0.78 | 0.58 | 0.67 | 0.54 to 0.93 | 0.95 to 1.07 |
| L2 at the stand, Snap at 0.3 s | 0.80 to 1.43 | 0.81 to 1.07 | 0.45 | 0.87 | 0.92 | 0.87 to 1.06 | 1.02 to 1.05 |
| L2 at the stand, R2 at 0.2 s, L2 let go at 0.4 s | 0.80 to 1.48 | 0.81 to 1.12 | 0.80 | 0.77 | 0.82 | 0.72 to 0.93 | 1.03 to 1.05 |
| L2 and Snap at the stand | 0.78 to 1.43 | 0.80 to 1.18 | 0.57 | 0.80 | 0.88 | 0.76 to 0.95 | 1.02 to 1.06 |

**The rows without a path,** today's ride in every number, drawn and undrawn. The push is from 0.2 to 1.2 s:

| Hands | Push | Low |
| --- | --- | --- |
| nothing held | 0.75 to 1.23 | 0.80 |
| R2 at 0.1 s | 0.72 to 1.30 | 0.83 |
| R2 at 0.1 s over 0.2 s | 0.68 to 1.27 | 0.83 |
| R2 at 0.2 s | 0.66 to 1.22 | 0.82 |
| R2 at 0.2 s over 0.2 s | 0.88 to 1.21 | 0.75 |
| R2 at 0.3 s | 0.66 to 1.26 | 0.87 |
| R2 at 0.3 s over 0.2 s | 0.57 to 1.29 | 0.93 |
| R2 at 0.5 s | 0.51 to 1.31 | 1.17 |
| R2 at 0.5 s over 0.2 s | 0.51 to 1.30 | 1.17 |
| the pump from 0.3 s | 0.66 to 1.26 | 2.08 |
| the pump from 0.6 s | 0.50 to 1.23 | - |
| the front pump at 0.3 s | 0.82 to 1.23 | 0.90 |
| the front pump at 0.7 s | 0.62 to 1.23 | 1.25 |
| the back foot from 0.6 to 1.4 s | 0.75 to 1.23 | 0.80 |
| Snap at 0.3 s | 0.62 to 1.28 | 0.90 |
| R2 at 0.2 s, L2 at 0.3 s | 0.66 to 1.22 | 0.82 |
| R2 at 0.2 s, L2 at 0.4 s | 0.66 to 1.22 | 0.82 |
| R2 at 0.2 s, L2 at 0.6 s | 0.66 to 1.22 | 0.82 |

- **The band holds in every row in which a path begins:** 0.80 to 1.27, the registration allows 0.78 to 1.27. Today the same rows go from 0.32 to 1.79.
- **The other rows are today's by the order.** They go from 0.50 to 1.31, R2 alone from 0.51 to 1.31. So the band says nothing about R2 alone any more.
- **Beside the first form:** every row with L2 at the stand, and L2 at 0.2 and 0.5 s alone, is the same in every number as on 62fdacd3a.
- **L2 let go under R2** (R2 at 0.2 s, L2 let go at 0.4 s) stays inside, 0.81 to 1.12. The path goes on to Compress. **L2 and Snap together** from the stand: 0.80 to 1.18.
- **The cost is time.** With R2 at 0.3 s on top of L2 the body is low 0.2 s later (0.83 s instead of 0.65), with R2 at 0.6 s as much (1.17 instead of 0.97), with L2 at 0.5 s 0.4 s later (1.32 instead of 0.93). With L2 at the stand it is 0.2 s sooner (0.58 instead of 0.78).
- **After the path has ended** the game's own legs take over. R2 pressed over 0.2 s from 0.6 s on, on top of L2, comes just as the path ends (0.67 s), so that press is the game's own and goes down to 0.70 of the weight. Today it is 0.36.

**When L2 comes** (coordinator, 21:00 UTC; mode `table` with the names given). The registration's rows on the seas press L2 as the surfer stands. The stability report presses it 0.2 s later, and nobody has recorded when the owner does. On flat water:

| L2 comes | Push today | Push with the path | Low, today | Low, path |
| --- | --- | --- | --- | --- |
| at the stand | 0.80 to 1.48 | 0.88 to 1.14 | 0.78 | 0.58 |
| at the stand, over 0.2 s (Shift on the keyboard) | 0.83 to 1.43 | 0.82 to 1.11 | 0.60 | 0.27 |
| 0.05 s after it | 0.66 to 1.43 | 0.91 to 1.18 | 0.60 | 0.73 |
| 0.1 s after it | 0.70 to 1.37 | 0.91 to 1.21 | 0.60 | 0.78 |
| 0.2 s after it | 0.79 to 1.20 | 0.82 to 1.20 | 0.40 | 0.75 |
| 0.3 s after it | 0.69 to 1.23 | 0.81 to 1.23 | 0.78 | 0.97 |
| 0.4 s after it | 0.43 to 1.23 | 0.80 to 1.23 | 0.85 | 1.17 |
| 0.5 s after it | 0.32 to 1.26 | 0.80 to 1.23 | 0.93 | 1.32 |
| 0.6 s after it | 0.30 to 1.27 | 0.80 to 1.24 | 1.00 | 1.45 |

Today's rise is even by itself only when L2 comes about 0.2 s after the stand. The legs' way down and the pose's way up then cancel out. Sooner than that the feet are pushed hard and then left light, later than that they are left very light. With the path the push is the same whenever L2 comes, and the price is time: with L2 from 0.2 s on the surfer is low 0.2 to 0.45 s later than today. An L2 held through the pop-up is the first row: the controls pass none before the surfer stands.

**L2 only tapped, and L2 in the middle of the rise** (mode `tap`). The push is from 0.2 to 1.5 s, so it goes past the path's end. The speed is the body's own up and down, and how much it changes from one step to the next: in 1/60 s, and in the solver's own step of 1/960 s (cm/s), with the time.

| Hands | Push today | Push, new | The path ends, s | Speed changes in 1/60 s, today | New | In 1/960 s, today | New |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L2 to 0.2 s | 0.56 to 1.88 | 0.84 to 1.18 | 1.03 s | 14.2 cm/s at 0.32 | 2.8 at 0.90 | 0.89 at 0.32 | 0.19 at 0.22 |
| L2 to 0.3 s | 0.52 to 1.76 | 0.85 to 1.22 | 1.15 s | 12.2 cm/s at 0.37 | 3.2 at 0.32 | 0.77 at 0.37 | 0.24 at 0.32 |
| L2 to 0.4 s | 0.53 to 1.79 | 0.88 to 1.25 | 1.28 s | 11.5 cm/s at 0.48 | 3.8 at 0.42 | 0.74 at 0.48 | 0.24 at 0.43 |
| L2 to 0.2 s, R2 held from 0.3 s | 0.53 to 1.83 | 0.81 to 1.15 | 1.12 s | 13.4 cm/s at 0.30 | 3.5 at 0.35 | 0.87 at 0.30 | 0.22 at 0.35 |
| L2 to 0.3 s, R2 held from 0.3 s | 0.75 to 1.40 | 0.81 to 1.09 | 0.88 s | 6.3 cm/s at 0.30 | 3.2 at 0.32 | 0.42 at 0.30 | 0.21 at 0.32 |
| L2 to 0.4 s, R2 held from 0.3 s | 0.75 to 1.40 | 0.81 to 1.09 | 0.88 s | 6.3 cm/s at 0.30 | 3.2 at 0.32 | 0.42 at 0.30 | 0.21 at 0.32 |
| L2 to 0.2 s, the pump from 0.3 s | 0.53 to 1.83 | 0.81 to 1.42 | 1.12 s | 13.4 cm/s at 0.30 | 5.9 at 1.32 | 0.87 at 0.30 | 0.43 at 1.38 |
| L2 to 0.3 s, the pump from 0.3 s | 0.75 to 1.40 | 0.81 to 1.38 | 0.88 s | 6.3 cm/s at 0.30 | 5.3 at 1.38 | 0.42 at 0.30 | 0.38 at 1.38 |
| L2 to 0.4 s, the pump from 0.3 s | 0.75 to 1.40 | 0.81 to 1.38 | 0.88 s | 6.3 cm/s at 0.30 | 5.3 at 1.38 | 0.42 at 0.30 | 0.38 at 1.38 |
| R2 from 0.2 s, L2 at 0.3 s | 0.66 to 1.22 | 0.66 to 1.22 | no path: today in every number | 5.9 cm/s at 0.37 | 5.9 at 0.37 | 0.38 at 0.37 | 0.38 at 0.37 |
| R2 from 0.2 s, L2 at 0.4 s | 0.66 to 1.22 | 0.66 to 1.22 | no path: today in every number | 5.9 cm/s at 0.37 | 5.9 at 0.37 | 0.38 at 0.37 | 0.38 at 0.37 |
| R2 from 0.2 s, L2 at 0.6 s | 0.66 to 1.22 | 0.66 to 1.22 | no path: today in every number | 5.9 cm/s at 0.37 | 5.9 at 0.37 | 0.38 at 0.37 | 0.38 at 0.37 |

- **No step in the height or in its speed.** In one of the solver's own steps the weight alone makes 1.02 cm/s. With the path the speed never changes by more than a quarter of that while the path lives, which is the band itself. Today it is up to 0.9 of it.
- **All nine tapped rows stay between 0.80 and 1.25 until the path ends.** With the pump the push goes to 1.38 to 1.42 later, at 1.38 s, as R2 is let go at 1.2 s. The path has ended by then (0.88 and 1.12 s), and this is the pump's own way up: today it is 1.39 to 1.43 there.
- **L2 let go at 0.3 or 0.4 s with R2 from 0.3 s on** is the same ride as with L2 kept: at 0.3 s R2 takes over without a gap, and from then on it is the deeper stance.
- **A light touch keeps the band too.** L2 at a twentieth, a tenth or three tenths of its travel from the stand, alone or with R2 at 0.2, 0.3 or 0.5 s: 0.80 to 1.15 until the path ends, today 0.39 to 1.35 (a small script beside the bench, not kept).
- **L2 at 0.3, 0.4 or 0.6 s with R2 from 0.2 s** begins no path. Today's ride in every number.

**A bump.** The board gets 10 cm/s upward and loses them a tenth of a second later (mode `bump`). The push changes by at most 0.14 with the path and 0.15 today.

| Hands | The bump at | Push today, with it (without) | Push with the path, with it (without) | The body is off by, today | With the path |
| --- | --- | --- | --- | --- | --- |
| L2 at the stand | 0.3 s | 0.58 to 1.60 (0.57 to 1.48) | 0.92 to 1.14 (0.93 to 1.14) | 0.1 cm | 0.1 cm |
| L2 at the stand | 0.6 s | 0.56 to 1.26 (0.56 to 1.26) | 0.89 to 1.18 (0.95 to 1.10) | 0.1 cm | 0.1 cm |
| L2 at 0.2 s | 0.3 s | 0.81 to 1.13 (0.79 to 1.14) | 0.95 to 1.19 (0.94 to 1.20) | 0.1 cm | 0.1 cm |
| L2 at 0.2 s | 0.6 s | 0.76 to 1.16 (0.79 to 1.09) | 0.86 to 1.23 (0.86 to 1.16) | 0.1 cm | 0.1 cm |
| L2 at 0.5 s | 0.3 s | 0.34 to 1.32 (0.32 to 1.23) | 0.80 to 1.32 (0.80 to 1.23) | 0.1 cm | 0.5 cm |
| L2 at 0.5 s | 0.6 s | 0.30 to 1.24 (0.32 to 1.24) | 0.80 to 1.00 (0.80 to 1.02) | 0.1 cm | 0.7 cm |
| L2 at the stand, R2 at 0.3 s | 0.3 s | 0.83 to 1.40 (0.82 to 1.40) | 0.87 to 1.09 (0.81 to 1.09) | 0.1 cm | 0.1 cm |
| L2 at the stand, R2 at 0.3 s | 0.6 s | 0.73 to 1.37 (0.75 to 1.30) | 0.88 to 1.14 (0.98 to 1.06) | 0.1 cm | 0.1 cm |

Because the path starts from the body's true height on every step, a bump moves the whole way that is left: by 0.7 cm at the most, with L2 at 0.5 s and the bump at 0.6 s. The body is back within half a centimetre 0.43 s after it. On a wave the bumps are larger. That isn't measured.

**After the end.** With the switch taken away once the pose is up, the rest of the ride is the same in every number (unit test, for every kind of hands in which a path begins). So what a pump gives after the path is the game's own.

- **The lift.** R2 held for 0.4 s at 1.6 or at 1.8 s (mode `press`). The body comes up again by 10.0 and 10.2 cm with L2 from the stand (today and path), by 10.2 and 10.0 with L2 from 0.2 s, by 10.1 and 10.0 with L2 from 0.5 s. At 1.8 s: 8.6 and 8.9, 9.0 and 9.1, 9.1 and 9.2. All six are within 1 cm.
- **It doesn't hold where today's surfer still swings.** With L2 at the stand and R2 from 0.2 to 0.5 s the lift is 9.0 and 10.2 cm at 1.6 s, and 10.5 and 8.9 at 1.8 s. Today's push touches zero there (0.02 and 0.00), with the path it stays over 0.46.
- **The push itself** is 0.04 to 0.10 apart where today's rise is calm too, and up to 0.90 apart where it isn't. The 0.02 of the first registration couldn't be met, as its addition of 11:25 UTC says.

**Dips that are asked for.** The front pump takes the body down as far as today: 2.8 cm instead of 3.0 on top of L2 at 0.3 s, 3.0 and 3.0 at 0.7 s.

## The turn on flat water

L2 at the stand, and L2 with R2 from 0.3 s, each with the stick all the way over for 2 s (mode `nose`). R2 alone is today's turn. The rides are the first form's. With L2 at the stand the second form rides the same with the stick too (seven kinds of hands compared in every number). Flat water doesn't keep the board going: from 10 m/s it is down to 3 m/s after a turn of a second, and nearly everybody falls 1 to 1.5 s after the stick, today and with the path. So the board is pushed along with 3 m/s2 in this table, about as a wave would. "Nose" is how far it has come round, in degrees, 1, 1.5 and 2 s after the stick. "Lean" is 0.3 and 0.6 s after it. Each number is the middle of a turn to the left and one to the right, today / path.

| Hands | Stick at | Nose | Lean | Body at the stick, cm | Push at the stick | Speed at the stick, m/s | The quick lean may act from | Least margin of the feet | Down |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| L2 at the stand | 0.2 s | - / 24 41 58 | 7 31 / 7 28 | -31.5 / -24.0 | 0.81 / 0.88 | 7.7 / 7.8 | 0.80 / 0.80 s | 0.00 / 0.35 | **0.87 s** / - |
| | 0.5 s | 31 44 61 / 23 42 60 | 7 24 / 8 30 | -27.0 / -23.1 | 1.59 / 1.12 | 8.3 / 7.9 | 0.80 / 0.80 s | 0.07 / 0.32 | - / - |
| | 1.0 s | 27 - - / 25 45 62 | 12 39 / 12 35 | -20.4 / -22.8 | 1.18 / 1.02 | 9.1 / 8.4 | 0.80 / 0.80 s | 0.04 / 0.20 | **2.22 s** / - |
| L2, R2 at 0.3 s | 0.2 s | 28 46 62 / 30 46 62 | 8 30 / 7 31 | -31.5 / -24.0 | 0.81 / 0.88 | 7.7 / 7.8 | 0.80 / 0.80 s | 0.21 / 0.32 | - / - |
| | 0.5 s | 27 44 61 / 26 44 63 | 8 30 / 9 33 | -34.3 / -25.1 | 1.43 / 1.06 | 8.1 / 7.8 | 0.80 / 0.80 s | 0.39 / 0.31 | - / - |
| | 1.0 s | 29 48 68 / 31 49 67 | 16 41 / 16 37 | -30.6 / -30.3 | 1.10 / 1.08 | 8.7 / 8.4 | 0.80 / 0.80 s | 0.06 / 0.21 | - / - |

- **One turn alone is no finer than about 5 degrees.** The turns to the left and to the right are mirror images, and they come out up to 5 degrees apart.
- **At 6 m/s there is no turn to compare.** The board stands at 3 to 4 m/s after the landing and doesn't plane. No lean is asked for from about half a second on, and everybody falls, also with the push of 3 m/s2.
- **Without the push along,** the nose after 1 s: L2 with the stick at 0.5 s 43 / 41 degrees; L2 with R2 at 0.3 s 49 / 52 and 58 / 56. Where a pair is missing, today's surfer is already down.

**How much less the nose comes round with the path, and what makes the difference.** Ten turns a row (five speeds round 10 m/s, to both sides, mode `why`), the board pushed along with 3 m/s2. In degrees, 1, 1.5 and 2 s after the stick, the mean of the pairs in which both still stand. Each cause is taken away alone, in the tool and not in the game.

| Hands, stick at | As they are | The path's surfer asks for today's lean | Neither has the quick lean | The path's surfer gets today's speed at the stick | Down within the ride, of ten, today / path |
| --- | --- | --- | --- | --- | --- |
| L2, 0.2 s | 12.0 4.8 1.8 (four pairs) | the same | the same | - | **6** / 0 |
| L2, 0.5 s | 7.4 2.6 1.1 (0.4 to 0.9) | the same | 7.7 2.8 0.7 | 8.5 2.7 2.4 | 0 / 0 |
| L2, 1.0 s | 0.6 -0.3 1.3 (four pairs from 1.5 s on) | 0.9 -0.2 1.4 | 4.1 2.3 3.7 | 0.4 0.7 2.5 | **6** / 0 |
| L2, R2 at 0.3 s, 0.2 s | -0.9 -0.8 -1.2 (0.5 to 0.9) | the same | the same | - | 0 / 0 |
| L2, R2 at 0.3 s, 0.5 s | 0.0 -1.2 -1.8 (0.2 to 0.4) | the same | 0.9 -0.7 -1.2 | 2.1 -1.0 -1.4 | 0 / 0 |
| L2, R2 at 0.3 s, 1.0 s | 1.0 0.9 0.8 (0.4 to 0.5) | the same | 1.7 0.3 -0.6 | 1.8 0.4 -0.1 | 0 / 0 |

**In one sentence: with L2 the nose is behind only at first, up to 7 degrees after a second and 1 after two, and with R2 on top of L2 nothing is lost to speak of.** In detail:

- **A head start of lean isn't it.** The lean and the board's roll are 0.0 degrees when the stick goes over, in every row, today and with the path.
- **L2 with the stick at 0.5 s:** today's surfer stands on the board with 1.57 times the weight at that moment, with the path 1.10. The nose comes round sooner for it, but the feet have only 0.09 of their way left (0.34 with the path). After 2 s the difference is 1 degree.

The registration's line 6 (3 degrees) is judged on the seas, not here.

## The two paces, and why there is no limit on how fast the push changes

Mode `paces`, 17 rows of line 2 in which a path begins (not those with Snap, the front pump or the back foot), each constant changed alone.

| Changed | Push, all rows | Rows out of the band | Low, mean | Ends, mean and last | The push changes in 1/60 s by at most, and in the mean row |
| --- | --- | --- | --- | --- | --- |
| **As built: 4 rising, 8 up** | 0.80 to 1.27 | 0 | 1.03 s | 0.96, 1.45 s | 0.34, 0.14 |
| 3 rising | 0.80 to 1.27 | 0 | 1.08 s | 1.01, 1.62 s | 0.36, 0.14 |
| 5 rising | 0.80 to 1.27 | 0 | 0.94 s | 0.93, 1.43 s | 0.34, 0.14 |
| 6 up | 0.80 to 1.25 | 0 | 1.08 s | 1.03, 1.55 s | 0.34, 0.13 |
| The path may always take a tenth of the load, not a twentieth | 0.80 to 1.27 | 0 | 1.04 s | 0.97, 1.45 s | 0.34, 0.13 |

- **While the pose rises: 4 per second,** the brief's. Because the band holds the push whatever the pace is, 3, 4 and 5 are equally calm. 5 would bring the body low 0.09 s sooner on average. I kept 4 because it is what the seas are riding, and because nothing here speaks against either.
- **Once the pose is up: 8 per second.** With 6 the paths end 0.07 s later on average. In the first form, with R2 alone, some then didn't end in the 2.2 s that were ridden. The faster pace can't be seen in the push, because the band holds there too.
- **No limit on how fast the acceleration changes.** I tried one in the first form only, in a copy of the source, and didn't repeat it (the table is in this file at 62fdacd3a). A strict one (4 weights a second) let the push fall to 0.73, because the path can't take its part back in time when the board bobs. A mild one (8 or 16) changed the biggest step of the push by a tenth or less.

## A known weakness: a board that sinks away

On a board that stops and sinks under the surfer the path stands them up although L2 is held. With R2 alone the second form is today's ride there too.

**On flat water from 6 m/s.** The landing leaves 3.5 m/s, a second later it is 0.3. The board stops planing and goes down under the feet. Everybody falls there, today too: with nothing held at 1.08 s.

| Hands | Body at 1.0 s, cm from the riding stance, today / path | Push at 1.0 s | Down at, today / path |
| --- | --- | --- | --- |
| L2 at the stand | -18 / -2 | 0.32 / 0.47 | 1.60 / 1.12 s |
| L2 at the stand, R2 at 0.3 s | -28 / -7 | 0.26 / 0.55 | 1.62 / 1.10 s |

**Why.** The path works with the body's height over the board. When the board drops away that height grows, and the path would have to bring the body down after it. But it never takes the push under 0.80 of the weight by itself. On light feet that leaves it only a twentieth of the load to go down with. Its brake stops the body at the riding stance, not at the stance held. Today's legs simply stay folded and go down with the board.

**On the waves** the coordinator looked for it in the first 16 waves (57 surfers, 22 ways of holding and steering). It shows on one wave only, Medium sea 4, wave 2. That board stops as well (5.3 m/s at the stand, 2.6 at 1.7 s), and every surfer is down there by about 2 s, today too: with L2 at the stand at 1.90 s today and 1.98 with the path.

**The cure I would choose, not built:** let the path brake at the stance held as it brakes at the riding stance, with up to half the weight, as soon as the body goes up while it is already over the height it should go to.

## Along and across the board

From the landing crouch to the riding stance the body goes 28.2 cm up, 4.1 cm back along the board and nothing across it. Today the level part goes by the clock. I tried both ways (mode `level`).

- **Kept: with the height.** The whole pose is as far on its way as it is up.
- **How fast.** The body goes along the board at 11.8 cm/s at the most, with L2 at the stand (today 9.6) and with R2 at 0.2 s on top of it (today 6.8; that is the widest gap, 5.0 cm/s more). With R2 at 0.3 s on top 11.8 (8.7). L2 at 0.2 s 11.1 (12.4), at 0.5 s 10.9 (10.6). Today's fastest row has 12.4.
- **The margin on the feet** goes straight on from 0.88 to 0.85 at the least with L2 at 0.2 s, and from 0.83 to 0.87 with L2 at the stand. The mean is 0.94 to 0.95 in both.
- **Why not by the clock.** Straight on, the margin was the same. With the stick at 0.2 s it was 0.01 to 0.05 worse. And a pose that is up in height and not yet in its place along the board isn't any pose the drawing knows. That comparison is from the source just before the last change to the waiting legs' speed. I didn't repeat it on 036a006cd. It was made with R2 at 0.2 s too, which has no path any more.

## Where it touches the rest

One line each, with the path on. Off, nothing here is reached.

- **The clock of the stand** (`advancePhase`, `phaseDuration`, `STAND_READY`): as it was, 1.2 s. The press of the back foot, the quick lean and the landing's report read the same times as before. Only the pose may outlive it.
- **The order in a step:** `stepRisePath` runs right before `updatePosture`, `followPath` right after the legs' own law in `prepareLeg`. The path is worked out once a step, before both.
- **The quick lean** (`leanIn`): it waits for legs that fold slower than 15 cm/s, from 0.8 s on. In most rows they do from then on, as today (0.80 s in both). Late with the path: L2 let go at 0.4 s 1.07 instead of 0.80. Sooner: L2 at 0.5 s 0.80 instead of 0.92, L2 with R2 at 0.6 s 0.82 instead of 0.97.
- **The way up out of a turn** (`comeUpStep`): reads the fold to see what stance was let go. The stance it holds on to is part of the stance held, so a path under way goes to it as the legs would. It begins none by itself.
- **`legPace=feet`:** the legs' own law is unchanged. The path itself goes down no faster than the feet can spare, by the same rule. A rise is braked by the band instead.
- **`tall`:** held back while the path carries the body, as before once it has ended.
- **`projectionCatch`:** still limits how fast the legs come up out of Compress. It limits a dip's return too.
- **"The feet only push"** (`slack`): runs after the path and may still lift the fold. With a push of 0.8 of the weight it has nothing to do.
- **`kneeRelease` and the balance's own knees:** what the balance bends beyond the stance is a dip here. With `balanceKnees=off` that is only so in Snap.
- **The front pump:** its dip goes through the leg's spring. It takes the body as far down as today (see the bench).
- **The press of the back foot:** it moves the weight and the lean's pace, not the legs. The push in the rise is the same with and without it.
- **The dip as the turn changes sides** (`reverseDip`): a dip as well. I haven't measured it in the rise: nobody changes sides in the first second on the bench.
- **The balance's own picture of the height** (`yawDepth` reads the fold, `heldDepth` the stance held): not changed. It takes the body for as high as the fold alone would have it, and in the rise that is up to 27 cm too high today. With the path the mean error is smaller where L2 is held from the stand (4.0 instead of 7.4 cm; 3.4 instead of 7.3 with R2 at 0.3 s on top). With L2 at 0.2 s it is larger (9.2 instead of 7.3).
- **The drawing** (`stageBlend.ts`, `stagePoses.ts`, `PhysicalMode.ts`, `riderVisualState.ts`): reads the clock and `gentleRise`, as with `gentle`. See below.
- **Online rooms:** `main.ts` sets `standRise: undefined` for them, whatever its value (tested).
- **The stability report** takes the value from the address like the others (`RIDER_KEYS`, tested).

## Line 9: the drawn body

The test skeleton with `bodyMoves=clips`, flat water, 10 m/s before the landing, the owner's switches (`tools/drawn.ts`). From the stand to 1.5 s, today beside the path. The surfer pops up a third of a second after the start, as in the strip below.

| | Fastest joint | The joint that gains most | Sharpest knee (180 is straight) | Hips go down again by |
| --- | --- | --- | --- | --- |
| L2 at the stand | 2.24 / 2.25 m/s | 1.03 times | 62 / 68 degrees | 1.0 / 0.7 cm |
| The pump: L2 at the stand, R2 from 0.3 to 1.2 s | 2.24 / 2.25 m/s | 1.37 times (the left hip, 0.43 to 0.58 m/s) | 62 / 68 degrees | 0.6 / **4.7 cm** |
| R2 at 0.2 s, and nothing held | today's | today's | today's | today's: 4.1 and 0.3 cm |

These figures depend on the moment of the pop-up. So I took them for nine moments, from 0 to 0.67 s after the start:

| | Fastest joint, path beside today | Sharpest knee | Hips go down again by, today | With the path |
| --- | --- | --- | --- | --- |
| L2 at the stand | 0.95 to 1.01 times | 3 to 12 degrees less sharp | 1.0 to 3.5 cm | 0.0 to 2.0 cm |
| The pump | 0.95 to 1.01 times | 6 to 14 degrees less sharp | 0.3 to 3.8 cm | **3.1 to 7.1 cm** |
| R2 at 0.2 s | the same | the same | 3.9 to 7.6 cm | the same |

- **The joints and the knees hold** in every one of them (allowed: 1.2 times and 5 degrees sharper).
- **The hips hold with L2 at the stand** and with nothing held.
- **R2 at 0.2 s misses the line as today does,** by 3.9 to 7.6 cm. The first form had brought it to 1.9 to 4.2. The second gives that gain up.

**The hips in the owner's pump.** This is what will be seen most. L2 from the stand, R2 from 0.3 s, the strip's ride, the drawn hips' height over the board in cm:

| s | 0.2 | 0.3 | 0.4 | 0.5 | 0.6 | 0.7 | 0.8 | 0.9 | 1.0 | 1.1 | 1.2 | 1.3 | 1.4 | 1.5 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Today | 53.2 | 53.3 | 53.2 | 54.9 | 57.1 | 57.8 | 57.7 | 58.6 | 58.9 | 58.7 | 58.5 | 59.0 | 61.9 | 66.0 |
| New | 55.0 | 59.9 | 63.3 | 64.2 | 64.3 | 63.9 | 63.3 | 62.4 | 61.2 | 60.5 | 59.9 | 59.8 | 61.7 | 65.4 |

- **Today R2 can't be seen in the rise.** The legs have thrown the body down to 34 cm under the riding stance by 0.3 s, deeper than Compress (30). R2 finds it there, and the hips only come up from it, slowly.
- **With the path they go up first and then down with R2:** 4.4 cm up from 0.3 to 0.6 s, then 4.7 cm down over 0.7 s, then up again as R2 is let go. The body is at Crouch, 23 cm under the riding stance, when R2 asks for 30. So the dip is what the hands ask for: the first pulse of the pump shows as a pulse. It is over the 2 cm of line 9, which was written for hands that ask for one height.
- **From 1.3 s on the two are alike.**

**What the drawing does with the difference between its hips and the physics' own.** It takes how deep the stance is from the physics' hips (`stanceBlend.ts`), not from a clock. So it follows the path by itself. The drawn hips are 1 cm over the physics' in the landing crouch and 7 to 9 cm over them in the stances, because the poses from the clips sit higher over the feet. That is so today as well: at most 8.8 cm today and 7.2 with the path for L2, 8.9 and 8.7 for the pump.

Only the landing's pose goes by a clock of its own (`stageBlend.ts`: 1.2 s, by `gentleRise`), and the path's pose doesn't keep to that clock. With L2 at the stand the body is up sooner, and up to 0.42 of the landing's pose is still drawn on a surfer who is already up (today 0.22). With the pump it is 0.43 (today 0.12). In the strip the trunk stays bent forward a little longer than the legs. I didn't change the drawing.

![The drawn surfer from the stand to 1.5 s, today and with the path: Crouch held from the stand, and the owner's pump](strip.png)

The strip is `strip.svg` and the same as `strip.png`. The upper half is L2 held from the stand, the lower half the pump. The dashed line is the height of today's hips in both rows.

## A fault that the drawing showed, and its fix

Found and fixed in the first form, whose rides are in the table. Until 4ab32c76d the path rode differently when the surfer was drawn. On each step it took the body's height over the pose from the vector `target`. Between two steps the drawing uses that same vector as scratch for the arms (`renderPoint`, called by `writeRiderSnapshot`). So in the game the path would have started from a wrong height on the first of the 16 solver steps of every 1/60 s.

| Hands | Body, cm from the riding stance, nothing drawn | Drawn, before the fix |
| --- | --- | --- |
| R2 at 0.2 s, at 1.4 s | -30.0 | -26.6, and the path doesn't end by itself |
| L2 at the stand, R2 at 0.3 s, at 1.4 s | -30.0 | -25.7, the same |
| R2 at 0.5 s, at 0.9 s | -10.4 | -13.6 |
| L2 at the stand, up to 1.5 s | | at most 0.5 cm off |

- **The fix:** `finish` works that height out anyway. It now keeps it in a field of its own, and the path reads the field.
- **Nothing drawn, nothing changes:** 38 rides on the bench are the same in every number as on 036a006cd. The rides on the seas step the ride alone and draw nothing.
- **Today's rise never had it.** It doesn't read the vector there. A unit test now holds, for the path and for today's rise, that a drawn ride is the undrawn one in every number.

## Which lines hold

Only the lines that flat water can answer (1, 2 and 9). Lines 3 to 8 are the coordinator's, on the seas.

| Line | Holds? | The numbers |
| --- | --- | --- |
| 1, off | Yes, on flat water | 35 bench rides are the same in every number as on the owner's build 447e33803 (ridden on the first form; the second changes nothing that is reached with the switch off). One sea and the quick report are the coordinator's |
| 1, on with nothing held | Yes | The same in every number to the end of the rise, also with the stick, the front pump and the back foot (unit test and bench) |
| On with R2 alone, Snap alone, the pump without L2, or L2 later than R2 (the second form) | Yes, today's | The same in every number, drawn and undrawn (unit test and bench) |
| 2, the band while the path lives | Yes, for every row in which a path begins | 0.80 to 1.27 (allowed 0.78 to 1.27). Today 0.32 to 1.79 |
| 2, the band with R2 or Snap alone | **No, by the order** | Today's ride: 0.50 to 1.31 with the rows of the front pump and the back foot |
| 2, nothing held inside the band | No, and it can't be | It is today's ride by line 1: 0.75 to 1.23. The front pump alone 0.62, the back foot alone 0.75. The registration's addition of 11:25 UTC takes these rows out |
| 2, a press after the end: the lift within 1 cm of today | Yes in the six cases where today's surfer stands calm (0.1 to 0.3 cm apart). **No in the two with L2 at the stand and R2 from 0.2 to 0.5 s:** 1.2 cm more and 1.6 cm less | Today's surfer still swings from the rise there |
| 2, a press after the end: the push within 0.02 of today | **No:** 0.04 to 0.10 apart where today is calm, up to 0.90 where it isn't | The rides before it differ. Checked in its place: with the switch taken away after the end, the rest is the same in every number. That holds |
| 9, no joint faster than 1.2 times today's fastest | Yes | 0.95 to 1.01 times |
| 9, no knee sharper by more than 5 degrees | Yes | None is sharper than today's |
| 9, the hips rise without a dip over 2 cm: L2 at the stand, nothing held | Yes | L2 0.0 to 2.0 cm (today 1.0 to 3.5), nothing held is today's |
| 9, the same with R2 at 0.2 s | **No,** it is today's ride | 4.1 cm in the strip's ride, 3.9 to 7.6 over nine moments of popping up |

Not in any line, but to know: in the pump the hips go down again by 3.1 to 7.1 cm (today 0.3 to 3.8), and with R2 at 0.3 s on top of L2 the body is low 0.2 s later. A drive with R2 alone, which the owner often starts with, gets nothing from the switch.

## The unit tests

`src/physics/risePath.test.ts`, 21 tests, on flat water at 10 m/s with the surfer's switches of the owner's address. They hold that:

- off, and without L2, every number of the ride is today's: with nothing held, the stick, the front pump and the back foot, with R2 alone, Snap alone and the pump without L2, with L2 once R2 or the front pump has folded the legs, and with a stance pressed at 1.25 s;
- L2 begins a path all the way, at 0.05 of its travel, and with Snap or R2 on top; pressed after R2 it does so only until the legs have folded a centimetre;
- for every kind of hands in which a path begins the push stays between 0.78 and 1.27 of the weight, and the same hands today go below 0.5 and above 1.45;
- L2 let go changes nothing but the stance held: under R2 the path goes on to Compress;
- the pose never goes back down, neither the pose nor the fold jumps, and with L2 only tapped the body's vertical speed doesn't either;
- the path ends by itself, and with the switch taken away after its end the rest of the ride is the same in every number;
- a surfer who is drawn after every step rides the same in every number as one who isn't, with the path and with today's rise;
- a second ride and a second stand start clean, also after a stand that stayed today's, and the game's own surfer and the stability report's get the switch.

**Tests whose meaning changed with the second form:**

| Test | It said | It says now |
| --- | --- | --- |
| `gentle` in every number | With nothing held | Without L2: also R2 alone (eight ways), Snap alone, the pump without L2, L2 after R2 |
| `gentle` until ... | Until any stance is held: L2, R2 or Snap | Until L2 is held: all the way, lightly, with Snap, with R2 |
| The push for every kind of hands | R2 alone and the pump without L2 were among them | Only hands with L2 before the legs fold; L2 let go or tapped is new |
| The push with Snap | Snap alone, and on top of L2 | With L2 at the stand, and on top of L2 |
| The push beside the load, the height it comes to, no jump, its end, the first change after 1.2 s | R2 alone was one of the cases, at 0.2 or 0.5 s | The same presses with L2 held as well. Compress is the deeper of the two, so the path has as far to go as before |
| Drawn or not, clean on a second ride | As now | The same, with the rows without a path added |

**The bounds I widened after the first run, and why.** Five bounds were tighter in my first version than the form can be. None of them is a line of the registration.

| What is held | First bound | Now | Why |
| --- | --- | --- | --- |
| The pose on the step a stance is pressed, beside the pose without it | 6 mm | 1 cm | Compress stops the pose at once. In one step of 1/60 s the pose of `gentle` goes on for most of a centimetre |
| The push beside the leg's load plus the path's own part | 0.02 on every step | 0.02 in the mean, 0.1 at most | The load the path reads is averaged over a tenth of a second. Where the board stops on its way down the two are 0.064 apart, and 0.047 on the first steps of a path that begins late. Else it is about 0.012 |
| How fast the fold may change | 2.2 m/s | 2.2 m/s plus what the leg's spring gives for a change of the push | A sudden change of the push by half the weight is 1.5 cm of the spring's way. The body doesn't go that way, only the fold does |
| How far the front pump takes the body down long after the stand, the yardstick for the same pump in the rise | over 3 cm | over 2.5 cm | Today's own dip is 2.9 cm on top of L2 |
| The push of a pump after the path has ended, beside today's | 0.03 | 0.06 | Today's surfer still swings a little from the rise. The bench has them 0.041 and 0.048 apart (R2 at 1.6 and 1.8 s, L2 from 0.2 s on). How far the body goes up again is held to 1 cm, as the registration asks |

**What was run last,** on the second form: `tsc` clean, and eight files green with 201 tests: the path, the balance, the back foot, slow boards, the front pump, the wetter rail, both stances held, and the drawing's stages. On the bench 40 kinds of hands, each ridden today, with the first form and with the second: the 22 in which a path begins are the first form's in every number, the other 18 are today's, and all 40 are the same drawn and undrawn. The first form had 26 files and 642 tests green on the joined tree.

## The stability report with today's address

`address.txt` in this folder is the owner's address with 48 switches. `bodyMoves` and `waterMood` are now in the report's list of switches that only the page reads. No ride reads them: `bodyMoves` changes the drawn body, and it has the runner report white water to a surfer who lies on the board; `waterMood` is carried in the sea's config and read by the picture.

One ride was tried (`tw-ride:none:straight`, the switch on). `standRise` was built as `path`, but the report refused the ride: `barBreak` and `canyonMiddle` were asked for and built as nothing. That is the game's own doing. With `canyonLine=reef` it takes out five switches that belong to the sandbars of the old map (`canyonReefConfig` in `src/game/PhysicalMode.ts`). The report now expects that, on the straight map only (`OFF_ON_REEF` in `scripts/stability-address.ts`). The same ride, read again with `--reuse`, isn't refused any more.

**That one ride says nothing about the switch.** It started on flat water, because the test wave's start was still the old map's. The owner's build 72f186873, joined since, has it right.

## What isn't checked

- **The seas.** I rode none, neither with the first form nor with the second. Everything here is flat water, where nothing drives the board and it bobs less than on a wave.
- **A drop, with light feet for longer.** There the path only has the twentieth of the load that it may always use. The one case I know is the weakness above.
- **A hard turn at the bottom of the wave in the rise.** The band goes with the lean's cosine, but the leg can carry more than that there. I only expect that the path waits.
- **Changing sides in the rise.** The dip of the change (`reverseDip`) is a dip like the front pump's by the code. I didn't ride it.
- **The game itself.** No browser and no server. That a drawn ride is the undrawn one is held by a test, not by the game.
- **The path's brake** past the band: nothing on flat water uses it.
- **A trace of L2 under R2 by accident.** A finger that rests on L2 with more than a twentieth of its travel turns a ride with R2 into the path's. How often the owner's hands do that I don't know.
- **Online rooms.** The switch is off there by the code and a test, nobody played one.
- **The level part's comparison** (with the height or by the clock) wasn't repeated on the last source.
