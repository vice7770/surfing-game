# `?standRise=path`: the rise after the stand as one path

*Claude Opus 5.6, 24 and 25 December 2026, for the orchestration's order 15 ([BRIEF.md](BRIEF.md)). The lines it is judged by are in [REGISTRATION.md](REGISTRATION.md), what it does on the owner's waves in **[SEAS.md](SEAS.md)**. Off by default on this branch. The owner said yes to it on 25 December, 15:31 UTC. Its check rides with the new foam held all five lines (the consult log on `claude/the-record`, 15:48 to 17:41 UTC), and it is in their game since 18:40 UTC that day (`claude/ride-look-legs` e150d832e).*

This file describes the switch as it is now: **the path without an end of its own, with one limit.** Two earlier forms had an end of their own and are gone from the code. The committed one (912c5040f) has its own README at that commit; the tables here name it "the old end". A gentler end after it was never committed.

## What it does

After the pop-up two motions lie over each other: the pose goes up from the landing crouch, and a stance held folds the legs. With L2 held at the stand the feet are first pushed hard and then left light. With the switch on, the middle of the body goes one way instead, straight to the height of the stance held.

- **It begins** on the first standing step on which the player holds Crouch (L2) while the pose isn't up, if the legs have folded less than a centimetre so far. Any L2 above the trigger's dead zone (a twentieth of its travel) counts.
- **Where the body goes:** to the height of the stance held now, whichever it is, critically damped, at 4 per second while the pose rises and at 8 once it is up. L2 only decides the beginning. R2 or Snap on top go by the path, and L2 let go under R2 leaves it on its way to Compress.
- **How hard it may:** the push under the feet is what the leg carries plus the path's own part. The path keeps that sum between 0.80 and 1.25 of the weight, in a turn of the weight over the lean's cosine. It may always take or add a twentieth of the load.
- **Who makes it:** the legs fold at their own pace and the pose makes up the difference. Where the pose can't (it never goes down, and it slows as it comes to its end), the legs wait.
- **It has no end of its own.** Once the rise's own time is over (1.2 s), the first change of the stance held by more than a centimetre ends it; a change before 1.2 s doesn't. A new phase ends it too, such as lying down or the next stand. After the end the legs' own law has the legs again, and the pose goes the rest of its way at 12 per second times what is left.
- **The limit.** After 1.2 s, once the body is over the height held by more than the leg's spring gives with the weight off it (the weight over the stiffness, 3.7 cm), a body that is still going up may be braked with up to half the weight. Elsewhere the path brakes that hard only just under the riding stance. **On the waves it works at the end of a ride, not while riding:** on sea 4 of Medium and Big the body passes the limit in 26 of 63 rides with L2 held from the stand, for up to half a second, and 24 of the 26 surfers are down within 0.6 s of it, all 26 before 5 s.

**Without L2 the stand is today's in every number:** nothing held, R2 alone, Snap alone, the pump without L2. So is L2 pressed after R2, once R2 has folded the legs a centimetre.

The law is in `src/physics/risePath.ts`. `AttachedRider.stepRisePath` works the path out before the pose is set, and `followPath` fits the legs' fold to it. The switch is one field, `AttachedRider.risesByPath`.

## Why it has no end of its own

Both earlier forms handed the legs back within the rise: as soon as the legs' own law would keep the push inside the band. That was at 0.7 to 1.5 s, just before the load of the first turn. In the quick lean-in the board and the surfer bounce on the water. A path that still carries the body gives way under that load and follows when it goes off. The legs' own law is stiff and hands the bounce on, and the surfer is thrown up.

Three rides on the Big waves were lost by it. 25 near-copies of each (L2 from about 0.2 s, the stick at about 0.5 s), down by 5 s, from [REGISTRATION.md](REGISTRATION.md), 00:34 to 03:00 UTC, 25 December:

| | Today | The old end | A gentler end | **No end, with the limit** |
| --- | --: | --: | --: | --: |
| Of 75 | 6 | 62 | 20 | **0** |

13 were allowed. On all eleven Big waves of seas 4 to 6, 275 near-copies: 85 down today, 117 with the old end, **59** now.

**A correction.** This file used to say that the path can't be left to run on, because it would hold the legs about 1.3 cm deeper all through the turn. That reason was wrong. The path does hold them deeper, and that giving way is what keeps the surfer up.

**What the limit is for.** The path doesn't take the push under 0.80 of the weight by itself. A board that slows down and sinks away can't carry that, so the body would go on up over the height held until the legs are straight. On flat water the surfer then fell at 2.6 s, where today's falls at about 3. The limit brings the body to a stop first.

## What is new for a ride

With L2 (or L2 and R2) held on unchanged, **the path carries the surfer to the end of the ride.** The legs stay softer than today's all that time, not only in the rise. In the pump the path ends with the first pulse after 1.2 s, and from there the legs are today's. Before 25 December no ride had tried this. It has now ridden nine seas of Medium and Big, 5 s after the stand, and holds the lines there, and ten seconds with L2 held on (line 7), both in SEAS.md.

## How it is worked out

One step of the physics, 960 times a second for a standing surfer: the pose first (`updatePosture`), then the board and the water, then the legs' fold and the leg's force (`prepareLeg`), then the solver, then the body moves on (`finish`). So the pose is always one step older than the fold it has to fit.

- **The path is worked out once a step, right before the pose,** from where the body really is. A height and speed of its own, kept from the beginning on, didn't work: the board bobs, the body fell behind the path, and the spring took the feet out of the band.
- **The fold has the last word.** It is worked out from the pose just set, so that the push is the path's.
- **The equation.** With the path's height `Y` and speed `V` after the step and its acceleration `a`, the pose's height `P` before the step and its speed `p`, and the fold `r`: `k (Y - P - 2 h p - r) + c (V - p) = - m a`. One `h p` is the pose's way in this step, the other the solver's look ahead.

| What the path reads | From where |
| --- | --- |
| The body's height and speed | The body as `finish` left it. `leg.extension` and `leg.rate` are from before the last solve |
| What the leg carries | `legLoad`. On flat water it swings between 0.9 and 1.3 of the weight as the board bobs |
| The lean | `bank.angle` |
| The leg's stiffness and damping | The free body's own. On the very first standing step they are still the landing's, so no path begins there |
| The stance held | What the legs take on this step: Crouch, Compress, Snap with its let-out |
| A dip that is asked for on top (the front pump, the change of sides, the balance's knees) | Kept apart from the fold. It goes through the leg's spring as in any ride, and the path doesn't make up for it |

Where it touches the rest, with the path on:

- **The clock of the stand** stays 1.2 s. The press of the back foot, the quick lean and the landing's report read the same times as before.
- **`tall`** (the legs reach over the riding stance after Compress) is held back while the path carries the body.
- **`legPace=feet`:** the path goes down no faster than the feet can spare, by the same rule.
- **"The feet only push"** (`slack`) runs after the path and may still lift the fold.
- **The drawing** reads how deep the stance is from the physics' hips. Only the landing's pose goes by a clock of its own.
- **Online rooms:** the switch is taken out there (`main.ts`).

## On flat water

All numbers in this section are the form as it is now, beside today's rise, from `tools/bench.ts` with the switches of [address.txt](address.txt): 10 m/s at the pop-up, the push in body weights. The windows are fixed, because the path has no end of its own to measure to: 0.2 to 1.2 s after the stand is the rise, 1.2 to 2 s is what follows. "Low" is when the body has come within 2 cm of the stance held and stays there for 0.4 s, in seconds after the stand. "Margin" is the least that the feet have left of their way to the sole's edge, 0 to 1, from 0.2 to 2 s.

**The board slows down by itself** (mode `table`). Everybody falls by about 3 s here, because the board stops and sinks:

| Hands | Push 0.2 to 1.2 s, today | new | Push 1.2 to 2 s, today | new | Low, today / new | Over the height held 1.2 to 2 s, cm, new | Least margin, today / new | Falls at, today / new |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| L2 at the stand | 0.56 to 1.48 | 0.88 to 1.14 | 0.80 to 1.14 | 0.93 to 1.08 | 0.78 / 0.58 | -0.1 to 0.4 | 0.56 / 0.79 | 2.97 / 3.15 |
| L2 at 0.2 s | 0.79 to 1.20 | 0.82 to 1.20 | 0.91 to 1.09 | 0.88 to 1.09 | 0.40 / 0.75 | -0.1 to 0.7 | 0.74 / 0.67 | 3.12 / 3.13 |
| L2 at 0.2 s, over 0.2 s | 0.76 to 1.21 | 0.84 to 1.17 | 0.91 to 1.10 | 0.89 to 1.11 | 0.73 / 0.53 | -0.1 to 0.7 | 0.77 / 0.68 | 3.12 / 3.15 |
| L2 at 0.5 s | 0.32 to 1.24 | 0.80 to 1.23 | 0.86 to 1.26 | 0.86 to 1.18 | 0.93 / 1.32 | 0.1 to 3.4 | 0.69 / 0.62 | 3.05 / 3.02 |
| L2 at 0.5 s, over 0.2 s | 0.33 to 1.23 | 0.80 to 1.23 | 0.85 to 1.26 | 0.85 to 1.22 | 0.97 / 1.42 | 0.3 to 6.1 | 0.67 / 0.60 | 3.03 / 2.97 |
| L2, R2 at 0.2 s | 0.72 to 1.48 | 0.81 to 1.12 | 0.74 to 1.14 | 0.88 to 1.06 | 0.80 / 0.77 | 0.0 to 1.0 | 0.46 / 0.74 | 2.85 / 3.02 |
| L2, R2 at 0.2 s, over 0.2 s | 0.71 to 1.44 | 0.88 to 1.09 | 0.79 to 1.12 | 0.88 to 1.08 | 0.42 / 0.88 | -0.0 to 1.0 | 0.58 / 0.75 | 3.02 / 3.02 |
| L2, R2 at 0.3 s | 0.75 to 1.40 | 0.81 to 1.09 | 0.78 to 1.16 | 0.88 to 1.07 | 0.65 / 0.83 | -0.0 to 1.0 | 0.56 / 0.75 | 3.00 / 3.03 |
| L2, R2 at 0.3 s, over 0.2 s | 0.59 to 1.48 | 0.86 to 1.08 | 0.78 to 1.16 | 0.88 to 1.10 | 0.85 / 0.97 | -0.0 to 1.0 | 0.60 / 0.76 | 3.00 / 3.02 |
| L2, R2 at 0.6 s | 0.39 to 1.48 | 0.82 to 1.14 | 0.74 to 1.24 | 0.87 to 1.13 | 0.97 / 1.17 | 0.1 to 1.4 | 0.45 / 0.75 | 2.90 / 3.03 |
| L2, R2 at 0.6 s, over 0.2 s | 0.36 to 1.48 | 0.80 to 1.14 | 0.72 to 1.25 | 0.87 to 1.13 | 1.07 / 1.18 | 0.1 to 1.4 | 0.41 / 0.75 | 2.87 / 3.03 |
| L2, R2 from 0.2 to 0.5 s | 0.58 to 1.65 | 0.81 to 1.27 | 0.69 to 1.11 | 0.93 to 1.05 | 0.85 / 0.82 | -0.0 to 0.4 | 0.42 / 0.79 | 2.70 / 3.13 |
| L2, R2 from 0.3 to 0.5 s | 0.62 to 1.53 | 0.81 to 1.26 | 0.78 to 1.15 | 0.94 to 1.06 | 0.82 / 0.78 | -0.0 to 0.3 | 0.53 / 0.79 | 2.92 / 3.13 |
| L2 to 0.4 s | 0.53 to 1.79 | 0.88 to 1.25 | 0.82 to 1.13 | 0.94 to 1.07 | 0.82 / 1.23 | -2.1 to 0.1 | 0.51 / 0.71 | 2.32 / 2.58 |
| L2 to 0.4 s, R2 at 0.2 s | 0.72 to 1.48 | 0.81 to 1.12 | 0.74 to 1.14 | 0.88 to 1.06 | 0.80 / 0.77 | 0.0 to 1.0 | 0.46 / 0.74 | 2.85 / 3.02 |
| L2, the pump from 0.3 s | 0.75 to 1.40 | 0.81 to 1.09 | 0.62 to 1.31 | 0.61 to 1.29 | 0.65 / 1.83 | -10.4 to 10.0 | 0.61 / 0.79 | 2.77 / 3.17 |
| L2, the pump from 0.6 s | 0.39 to 1.48 | 0.82 to 1.14 | 0.57 to 1.44 | 0.62 to 1.33 | 1.85 / 1.83 | -9.3 to 10.0 | 0.47 / 0.76 | 2.82 / 3.18 |
| L2, the front pump at 0.3 s | 0.74 to 1.46 | 0.87 to 1.13 | 0.85 to 1.12 | 0.95 to 1.09 | 0.68 / 0.80 | -0.0 to 0.4 | 0.63 / 0.80 | 3.08 / 3.32 |
| L2, the front pump at 0.7 s | 0.49 to 1.48 | 0.88 to 1.14 | 0.84 to 1.23 | 0.95 to 1.11 | 1.20 / 1.17 | -1.2 to 0.3 | 0.63 / 0.81 | 3.02 / 3.18 |
| L2, the back foot from 0.6 to 1.4 s | 0.54 to 1.48 | 0.88 to 1.14 | 0.75 to 1.20 | 0.93 to 1.08 | 0.78 / 0.58 | -0.1 to 0.4 | 0.50 / 0.79 | 2.93 / 3.15 |
| L2, Snap at 0.3 s | 0.80 to 1.43 | 0.81 to 1.07 | 0.00 to 1.13 | 0.39 to 1.08 | 0.45 / 0.87 | 0.1 to 5.4 | 0.00 / 0.00 | 2.38 / 2.45 |
| L2 and Snap at the stand | 0.76 to 1.43 | 0.80 to 1.18 | 0.00 to 0.93 | 0.00 to 1.00 | 0.57 / 0.80 | 0.4 to 8.7 | 0.00 / 0.00 | 1.85 / 2.28 |

- **In the rise the push stays between 0.80 and 1.27** in every row. The registration allows 0.78 to 1.27. Today the same hands go from 0.32 to 1.79.
- **After it** the push is calmer too, except where the hands ask for something (the pump, Snap) or the board sinks.
- **The cost is time.** With R2 on top of L2 the body is low up to 0.5 s later, with L2 at 0.5 s 0.4 s later. With L2 at the stand it is 0.2 s sooner.
- **The surfer falls no sooner than today by more than 0.06 s,** in most rows later, by up to 0.43 s.
- **Without L2** (nothing held, R2 alone, the pump alone, Snap alone, R2 before L2: 18 rows of the bench) both rides are the same in every number.

**The board kept at speed** by up to 3 m/s2, about as a wave does (`PULL=3`). Everybody is up at 4 s:

| Hands | Push 0.2 to 1.2 s, today | new | Push 1.2 to 2 s, today | new | Over the height held 1.2 to 2 s, cm, today | new | Least margin, today / new |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L2 at the stand | 0.31 to 1.64 | 0.88 to 1.14 | 0.78 to 1.16 | 1.01 to 1.03 | -0.6 to 0.4 | -4.3 to -3.9 | 0.75 / 0.86 |
| L2 at 0.2 s | 0.71 to 1.21 | 0.82 to 1.19 | 0.87 to 1.07 | 1.01 to 1.04 | -0.4 to 0.1 | -4.7 to -4.4 | 0.87 / 0.83 |
| L2 at 0.5 s | 0.17 to 1.66 | 0.79 to 1.31 | 0.68 to 1.20 | 0.99 to 1.21 | -0.8 to 0.8 | -1.0 to 4.6 | 0.37 / 0.88 |
| L2 at 0.5 s, over 0.2 s | 0.30 to 1.64 | 0.76 to 1.31 | 0.71 to 1.29 | 0.99 to 1.21 | -0.8 to 0.7 | -0.9 to 7.0 | 0.69 / 0.88 |
| L2, R2 at 0.2 s | 0.62 to 1.56 | 0.81 to 1.10 | 0.79 to 1.23 | 1.01 to 1.02 | -0.7 to 0.3 | -1.1 to -0.9 | 0.86 / 0.84 |
| L2, R2 at 0.3 s | 0.62 to 1.44 | 0.84 to 1.08 | 0.79 to 1.13 | 1.01 to 1.02 | -0.6 to 0.3 | -1.1 to -0.9 | 0.89 / 0.86 |
| L2, R2 at 0.6 s | 0.18 to 1.64 | 0.85 to 1.14 | 0.72 to 1.34 | 1.00 to 1.08 | -0.8 to 0.6 | -1.0 to -0.2 | 0.38 / 0.86 |
| L2 to 0.4 s | 0.31 to 1.96 | 0.88 to 1.25 | 0.94 to 1.31 | 0.99 to 1.01 | -0.7 to 0.0 | -7.2 to -4.6 | 0.72 / 0.86 |
| L2, the pump from 0.3 s | 0.62 to 1.44 | 0.84 to 1.08 | 0.46 to 1.49 | 0.39 to 1.49 | -10.9 to 9.6 | -11.5 to 10.0 | 0.86 / 0.79 |
| L2, the pump from 0.6 s | 0.18 to 1.64 | 0.85 to 1.14 | 0.42 to 1.55 | 0.39 to 1.49 | -11.0 to 10.0 | -10.8 to 10.0 | 0.38 / 0.79 |

- **Two rows leave the registered band:** L2 at 0.5 s with 0.79 to 1.31, and over 0.2 s with 0.76 to 1.31. The old end has the same there. Today they go from 0.17 to 1.66 and from 0.30 to 1.64.
- **The body stands lower than the stance held.** With L2 at the stand by 4 cm, with R2 on top by 1 cm, with L2 let go at 0.4 s by 5 to 7. The load that the path reads is 0.95 of the weight there, and it takes a push of 1.01 to carry the surfer. The path makes up the difference only by staying short of its goal: by 4 cm at its pace of 4 per second, by 1 cm at 8. With L2 alone it never gets to 8, because the pose stops 2.8 cm short of its top. The body comes to within 2 cm of the height held after about 3.5 s. The old end had the same here.
- **That is the bench's doing, not the path's:** on the waves the body isn't low. On sea 4 of Medium and Big, with L2 held from the stand, it is over the height held by 0.1 cm at 1.5 s, 0.5 at 2 s and 0.4 at 3 s in the middle of 63, 61 and 53 rides (5 to 95 %: -1.0 to 0.8, -0.6 to 3.3 and -0.1 to 2.0). The pose is all the way up by 1.5 s, and the load the path reads is 1.0 to 1.2 of the weight.

**Landings** (mode `land`). Board and surfer are lifted at 2 s and let fall from 0.1, 0.2, 0.3, 0.5 and 1 m, with L2 at the stand, at 0.2 s and at 0.5 s, and with L2 and R2 at 0.2 s:

| | Today | New |
| --- | --- | --- |
| Board kept at speed, L2 at the stand, or L2 and R2: up at 5 s | 7 of 10 | **10 of 10** |
| Board slowing down, all four hands: falls | all 20, at 2.4 to 3.7 s | all 20, from 0.12 s sooner to 0.48 s later than today |

L2 at 0.2 s and at 0.5 s weren't dropped again on a board kept at speed. The coordinator's own count with this form there is 20 of 20 up, today 10 ([REGISTRATION.md](REGISTRATION.md), 02:16 UTC, which doesn't name the hands).

**L2 only tapped** (mode `tap`; L2 to 0.2, 0.3 or 0.4 s, alone, with R2 or with the pump from 0.3 s): the push in the rise is 0.81 to 1.25, today 0.52 to 1.88. In one step of the solver the body's vertical speed changes by at most 0.24 cm/s, a quarter of what the weight alone makes; today by up to 0.89.

**A press of R2 for 0.4 s after the rise** (mode `press`, at 1.6 and 1.8 s) ends the path, and from there the legs are today's. The body comes up again as far as today within 0.3 cm with L2 from the stand, from 0.2 s or from 0.5 s. With R2 from 0.2 to 0.5 s before it the two are 1.2 and 1.6 cm apart, because today's surfer still swings from the rise. The push is 0.04 to 0.10 apart where today's rise is calm, up to 0.91 where it isn't.

**The front pump** takes the body down as far as today: 2.8 and 2.9 cm on top of L2, today 3.0 (mode `dip`).

**A bump** of 10 cm/s (mode `bump`) changes the push by at most 0.14, today 0.15. The body is off by at most 0.7 cm.

**The first turn** (mode `why`): ten turns a row, five speeds round 10 m/s, to both sides, the board kept at speed. How many degrees less the nose has come round than today, 1, 1.5 and 2 s after the stick, in the pairs in which both still stand:

| Hands, stick at | Degrees less | Down of ten, today / new |
| --- | --- | --- |
| L2, 0.2 s | 12.2, 4.8, 2.6 (four pairs) | **6** / 0 |
| L2, 0.5 s | 7.4, 2.6, 1.1 | 0 / 0 |
| L2, 1.0 s | 0.6, -0.3, 1.2 (four pairs from 1.5 s on) | **6** / 0 |
| L2, R2 at 0.3 s, 0.2 s | -0.7, -1.1, -0.8 | 0 / 0 |
| L2, R2 at 0.3 s, 0.5 s | 0.2, -1.9, -1.6 | 0 / 0 |
| L2, R2 at 0.3 s, 1.0 s | -0.1, 0.6, -0.4 | 0 / 0 |

With L2 alone the nose is behind at first and nearly level after two seconds. With R2 on top nothing is lost. The registration's lines on the turn are judged on the seas, not here.

**The two paces** (mode `paces`): with 3 or 5 per second in place of 4 while the pose rises, or 6 in place of 8 once it is up, the push in the rise stays the same (0.80 to 1.27). 5 is low 0.1 s sooner in the mean, 6 is 0.06 s later. 4 and 8 stay, because the seas ride them.

## Known weaknesses

- **A board that stops within the first second.** The limit only counts after 1.2 s. From 6 m/s (mode `sink`) the board stands at 0.3 m/s a second later and sinks. With L2 held the body is then 2 cm under the riding stance instead of 18, and the surfer falls at 1.12 s, today at 1.60. With R2 at 0.3 s on top it is 1.10 and 1.62. The earlier forms did the same. **On the waves it costs nothing:** the board is under 6 m/s within a second of the stand in 438 of 2,419 rides with L2, on 17 of 89 waves. By 1.8 s 152 of those surfers are down, today 164, and by 5 s 409, today 416; none is lost that today keeps.
- **R2 pressed late and let go early.** With R2 on top the body comes down more slowly than today, because the feet keep at least 0.8 of the weight. If R2 comes 0.6 s after the stand over 0.2 s and goes at 1.2 s, the body is still going down at 16 cm/s as the legs begin to push it up again. The light moment after that comes up to 0.1 s later and can meet the deepest lean of a turn. On one fast wave (Big sea 8, wave 13, 12 m/s) that throws 30 of 30 near-copies, today 22; on three more waves of Big 19, 24 and 19 of 31, today 0, 2 and 0. **It needs a turn begun between 1.0 and 1.3 s after the stand, on Big:** there this hand goes from 78 to 93 of 144 down by 5 s, and with the turn from 1.4 s on from 63 to 60 (SEAS.md). With R2 from 0.2 or 0.3 s the body is at rest by then, or nearly so.
- **The limit comes in at once.** On the step on which the body passes it, the path's part of the push goes to half a weight downward. In the ride with L2 and Snap from the stand the push falls from 0.86 to 0.68 within three steps of 1/60 s.

## Line 9: the drawn body

The form as it is now, the test skeleton with `bodyMoves=clips`, from the stand to 1.5 s, for nine moments of popping up from 0 to 0.67 s after the start (`tools/drawn.ts`):

| | Fastest joint, new beside today | Sharpest knee | Hips go down again by, today | New |
| --- | --- | --- | --- | --- |
| L2 at the stand | 0.95 to 1.01 times | 3 to 12 degrees less sharp | 1.0 to 3.5 cm | 0.0 to **2.1** cm |
| The pump: L2 at the stand, R2 from 0.3 s | 0.95 to 1.01 times | 6 to 14 degrees less sharp | 0.3 to 3.8 cm | **3.0 to 7.0** cm |
| R2 at 0.2 s | the same | the same | 3.9 to 7.6 cm | the same |

- **The joints and the knees hold** (allowed: 1.2 times and 5 degrees sharper).
- **The hips miss the line of 2 cm, by a millimetre, with L2 at the stand in one moment of nine:** 2.1 cm for a pop-up right at the start, today 3.5. In the other eight they hold.
- **R2 at 0.2 s misses it as today does.** It is today's ride.
- **In the pump they go down by more than today.** The line doesn't name the pump. The path brings the hips up first (from 55 to 64 cm over the board by 0.6 s), and then R2 takes them down again to 60. Today the legs have already thrown the body down when R2 comes, so the first pulse can't be seen.
- **The landing's pose goes by a clock of its own,** and the body is up sooner than that clock. Up to 0.42 of it is still drawn on a surfer who is already up (today 0.22), in the pump 0.43 (today 0.12). The trunk stays bent forward a little longer than the legs.

![The drawn surfer from the stand to 1.5 s, today and with the path: Crouch held from the stand, and the pump](strip.png)

`strip.svg` and `strip.png` are the same picture, drawn with the form as it is now. The upper half is L2 held from the stand, the lower half the pump; the dashed line is the height of today's hips in both rows.

## Which lines hold

Only what flat water can answer. Lines 3 to 8 are judged on the seas, in REGISTRATION.md.

| Line | Holds? | The numbers |
| --- | --- | --- |
| 1, off, or on with nothing held | Yes | The same in every number (unit test and bench) |
| On without L2, or L2 after R2 | Today's, by the order | The same in every number. So the band says nothing about them |
| 2, the band in the rise | Yes on a board that slows down. **Not in two of 22 rows on a board kept at speed** | 0.80 to 1.27; 0.76 to 1.31 |
| 2, a press after the rise lifts the body as far as today, within 1 cm | Yes in six of eight cases. **No in the two after R2 from 0.2 to 0.5 s** | 0.1 to 0.3 cm; 1.2 and 1.6 cm |
| 2, the push of that press within 0.02 of today's | **No** | 0.04 to 0.91. The rides before it differ. In its place a test holds that after the path's end nothing of it is left |
| 9, joints and knees | Yes | See above |
| 9, the hips | **No,** by a millimetre in one moment of nine with L2; R2 alone as today | See above |

**Line 6, passed over with its reason.** The line asked that no new falls come between 1.5 and 1.8 s after the stand. One ride breaks it: Big sea 8, wave 13, with R2 pressed 0.6 s after the stand and the stick at 1 s. There 30 of 30 near-copies go down, today 22, and 3 more were allowed. The orchestration keeps the form all the same (25 December, 09:33 UTC):
- **The cause is measured.** When R2 is let go at 1.2 s the body still goes down at 13 cm/s. So the feet carry a tenth of the weight less as the lean passes 30 degrees.
- **It needs R2 as late as 0.6 s.** Over nine seas that hand goes from 64 to 67 of 89 down, and lines 1 to 5 hold with it in them.
- **Against it stand** 45 of 356 fewer falls with L2 at the stand, and 61 of 534 in the pump with the early stick.
- **The cure would cost more.** Letting the body drop faster under R2 brings back the light moment that throws early turns today: a common fall for a rare one.

**What the pump gains depends on when R2 comes.** With the early stick the falls by 5 s go from 123 to 123 of 178 with R2 at 0.2 s, from 140 to 125 at 0.3 s and from 165 to 119 at 0.6 s. With the stick at 1.0 s nothing is gained at any of them; later sticks are in SEAS.md. The new rise makes the moment of R2 matter less; it doesn't beat the best moment of today.

## The tests

`src/physics/risePath.test.ts`, 23 tests on flat water. They hold that:

- without L2, and with L2 after R2, every number is today's, drawn and undrawn;
- the push stays in the band in the rise, and neither the pose, the fold nor the body's speed jumps;
- with the stance held on unchanged the path still carries the surfer at 4 s on a board kept at speed;
- a change of the stance held after 1.2 s ends it, one at 1.15 s and a trembling trigger don't;
- after the end only the pose's last way is left, and once that is done the ride is the game's own in every number;
- the limit: on a board that slows down the body stays within 8 cm of the height held until 2.5 s, and the surfer stays up as long as today's, or at most 0.15 s less. With the limit taken out this test fails (12.3 cm);
- a second ride and a second stand start clean, and the game's own surfer and the stability report's get the switch.

**On the waves the code here rides exactly like the version that rode the nine seas.** Three runs were ridden with both: 36 near-copies on Big sea 4, all hands on Medium sea 4, and ten seconds with L2 held on Medium sea 1, one wave each. That is 109 surfers and 19,553 lines, and every number is the same.

## What isn't known

- **A long ride with softer legs.** Line 7 asked what L2 held on for ten seconds costs or gives. Speed and a turn at 3 s come out level, but with L2 held nobody lasts ten seconds, today or new, so the later part of a long ride can't be compared.
- **How the limit feels on a wave.** All counts on the seas have it in them, but nobody has seen or felt it in the game. The one wave on which a surfer rides on after it for longer than 0.6 s is Big sea 4, wave 4, with the stick at 0.2 s: over the limit from 1.7 to 1.95 s, down at 2.52 s. Today's surfer goes down there at 0.84 s.
- **A hard turn at the bottom of the wave in the rise, and a change of sides in it.** Neither is on the bench.
- **How often a finger rests on L2.** With a trace of L2 under R2 the ride is the path's, not today's.
- **The game itself.** Nobody has played it. A film of five pairs of rides, today beside new, was drawn with the game's own picture on 25 December. That a drawn ride is the undrawn one is held by a test.
