# Work order: the Canyon's steep pocket, second pass

*The orchestration (Claude, Opus 5.5), 2026-12-15, about 19:20 UTC. Builder: Claude Fable, **xhigh**, by the owner's rule 18
(wave formation) and the owner's word today. Branch `claude/canyon-pocket`, from the owner's build `claude/ride-look-legs`
b4a0dd21. Not merged anywhere until the owner says so.*

## The owner's words, 2026-12-15, about 19:07 UTC

> "codex/canyon-pocket came back fir you to run test and overview. I want you to run Fable on this, the wave revised is still
> looks inconsistent close to breaking. I think the angle needs to be twitched across the wave. If you have space to start the
> work start it"

**How I read it:** "twitched" is "tweaked", and "the angle" is the face's steepness, the number the owner reads on the HUD. So:
**going along the wave from the shoulder to the foam, the face should get steeper smoothly, be steepest right beside the foam,
and hold still.** I told the owner this reading. If a correction comes, I pass it on.

**The goal is unchanged:** a surfer on a small Canyon wave stays beside the foam, pumps for speed, turns at the bottom and at
the top, and cuts back to the foam. The 23 objectives are in the
[first order](https://github.com/vice7770/surfing-game/blob/claude/ride-everything/docs/superpowers/handoffs/2026-12-15-work-order-canyon-pocket-codex.md).
Codex's first pass is `codex/canyon-pocket` 160b5df9, and its report is here as [FIRST-PASS-codex.md](../FIRST-PASS-codex.md).

## What I measured on Codex's revised wave

The wave of its film (`film/Canyon-break.mp4` there, lower half), Practice, seed 1, the processor's sea, every 0.05 s, with
[along-probe.ts](along-probe.ts) and [along.py](along.py). The angle half-way up the face, in degrees, as the HUD reads it:

| Metres ahead of the foam | −4 | −2 | 0 | 2 | 4 | 6 | 8 | 10 | 12 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Codex's revised, average over 26.2 to 30 s | 17 | 23 | 31 | 33 | 32 | 26 | 20 | 16 | 15 |
| The lowest and the highest in that time | 16, 18 | 20, 25 | 26, 36 | 27, 37 | 26, 36 | 23, 29 | 19, 22 | 15, 17 | 14, 16 |
| No pocket, average over 25.0 to 26.2 s | 16 | 16 | 17 | 17 | 17 | 18 | 18 | 18 | 18 |

Each row counts from its own foam, which runs much further along without the pocket. So compare their shapes.

**1. The steep part flickers about six times a second.** This is the main fault.
- At 2 m ahead the angle runs 30, 33, 37, 32, 32, 36, 32, 31, 36° in successive 0.05 s samples. Over 2 s it goes between 26
  and 37°, at 0, 2 and 4 m alike. With no pocket it is steady to 0.2° a sample.
- It repeats every time the crest crosses one metre. The crest moves toward the beach at 6.6 m/s, so that is every 0.15 s.
- **The cause, in the code:** `CanyonPocket.section` works out a smooth, steep profile, then keeps only its heights on
  one-metre nodes (`offset`, `current`). The board and the picture both draw a Catmull-Rom curve through those nodes, and the
  water's mesh has a vertex a metre too. A 1.5 m face at 36 to 43° is about 2 m long, so two or three nodes carry it. What
  comes out depends on where the crest sits between them. The code's own comment smooths the *reading* against this and not
  the surface.
- Along the wave it shows as bumps: going away from the foam the angle climbs back by 7° in the median and 9° in one sample of
  ten (0 to 8 m, the film's wave, 26.2 to 30 s). With no pocket, 0.8 and 1.5°. In the film it is the dark patch that splits in two.

**2. The steep part is an island, about 8 m long.** On average it holds 31 to 33° from the foam's front to 4 m ahead. Further
out it falls to the sea's own within 6 m. Behind the front it is gone within 4 m: 23° at 2 m and 17° at 4 m. But the foam starts
as a thin line at the crest and takes 1.5 s to cover the face (`rampSeconds`), about 6 m at this speed. So the eye sees a dark
patch, then a pale, gentler strip, then the foam.

**3. The sea breaks far ahead of the drawn foam.** Codex capped the foam at 3.8 m/s along the wave, so a surfer can keep up.
The cap holds the *foam* back (`SpillingFront.speedCap`) and not the sea's own breaking. On the film's wave the sea's break
(`tipX`) is 27 to 35 m ahead of the foam, against 7 to 12 m without the cap. The wave loses height there with no white water
on it: 1.74 m at the foam at 25.0 s, 1.49 m at 28.1 s.

**4. Over the whole run the angle is close, and its spread is the fault.** *(Corrected 2026-12-15 by the orchestration, once
the 120 s runs had finished. The first version of this point quoted the first 20 s of sea only: 22, 19 and 18°.)* Over
24.1 to 144 s of that sea (1218 samples on 17 pieces of foam, the start peak's right arm), the half-way angle's median at 0, 2,
4, 6 and 8 m is 31, 32, 31, 26 and 20°. Without the pocket it is 13, 15, 14, 14 and 13° (435 samples). So the first pass is
about 8° short of the target at 2 m, 4° at 4 m and 2° at 6 m. At 2 m the lowest tenth is 14° and the highest tenth 39°. The
flicker over the whole run, per 0.1 s: median 2.1° and 7.0° in one sample of twenty at 2 m, against 0.2° and 0.8° without the
pocket.

**5. On some waves the steep part is behind the foam's front.** *(Added 2026-12-15 by the orchestration, from the same run.)*
- At 36.3 s the start peak's crest has two pieces of foam on the right arm: 1000011 with its front at x −123.5, and 1000012
  with its front at x −131.1, further along.
- The pocket's run takes the first one. That front stops at −123.5, where it meets the second. The run then follows the
  second at 3.8 m/s at most, the speed that foam itself moves at, so it never makes up the gap.
- From 37.5 to 45 s the steepest part sits 4 to 8 m behind 1000012's front, inside the foam, at 31°. At 2 m ahead the face is
  16°, as if there were no pocket.
- So one of that run's eight waves with 10 s or more of moving foam has no steep part where the surfer rides.
- Pieces of foam at x −168 and beyond are the arm's far end, and are not counted as waves the pocket missed.

Codex's four test suites pass (183 tests) and the types are clean. None of them can see faults 1 to 4.

## What to do

**Part 0. Bring the pocket onto the owner's build.** `?canyonPocket=on`, off by default, never online. Take the pocket's own
files and its hooks, not main's history: a plain merge conflicts in six files. This build has things on the crest that main
hasn't: the foam band (`drawnBand.ts`, `foamBody=band`, `bandReach=lens`), the far water and the midday face light. They have
to move with the crest too. Find out which sea the owner's game runs on an M4 (`compute: auto` can pick the graphics card) and
make sure the pocket is drawn and felt on that one.

**Part 1. Make the shape hold still.** The shape must not depend on where the crest sits between two nodes. Two ways I see:
- **Move the water sideways instead of storing heights.** For each metre along the wave keep the section's few numbers (crest,
  trough, height, lean). The picture moves each vertex toward the beach by the lean at its level, so the vertices gather on the
  steep face. The board finds the level above it by solving the same map. One formula for both.
- **A finer strip** (0.25 m) over the pocket, for both, joined to the one-metre water at its edges.

Yours to choose, or a better one. Say why, with numbers, on the same waves.

**Part 2. Shape the angle across the wave.** Each section of a peeling wave is the same wave at a different age: along the
crest, distance is time before breaking ([along-the-crest.md](../../water-physics/along-the-crest.md)). So give the pocket
**one smooth curve of angle against distance from the foam**, and work out each section's lean from the angle that is missing
there. Start from this and tune it:

| Metres ahead of the foam | under the first white | 0 to 2 | 4 | 6 | 9 | 12 to 15 |
| --- | --- | --- | --- | --- | --- | --- |
| Half-way up the face | hold the peak until the white covers the face, then ease | 40° | 35° | 28° | 21° | the sea's own |

- Steepest at the foam. No dip there, and no second bump further out.
- Smooth along the wave and in time, at the start, when pieces of foam join, and at the end.
- The take-off stays as it is: nothing in the first 10 m or so of the arm, as in the first order.
- Keep Codex's pivot at half height. The owner called its side view good (`film/side-1-4.jpg` there) and called the earlier
  shape, which pushed the whole wall out, the outward bulge.
- If 40° can't be had cleanly, 35° that is smooth and steady is better. Say so.

**Stop here and hand back** (checkpoint 1). I review it and show it to the owner.

**Part 3, after that review. Let the break and the foam agree.** Compare on the same waves: (a) the cap as it is; (b) on the
pocket's two arms, the sea's own breaking held back until the foam's front arrives, so the wave keeps its height and steepness
ahead of it; (c) the sandbar's arm at a wider angle, so the sea itself peels at a speed a surfer can follow. In (b) and (c) the
water changes, so they need the volume, the take-off and the other arms checked. In checkpoint 1, give me only what each would cost.

## Pass lines for checkpoint 1

On Practice, seeds 1 and 2, 120 s each, the start peak's right arm, with `along-probe.ts` at `EVERY=3`. Register them in the
README before you read any result, with any line you add. Don't move one after seeing a result.

| # | Line | Today (the film's wave) |
| --- | --- | --- |
| S1 | Steady: at 0, 2 and 4 m ahead, the half-way angle changes by 1.0° or less between samples in 95 % of them | 4.7 to 5.1° median, up to 9.7° |
| S2 | Smooth: going away from the foam, 0 to 12 m, the angle never climbs back by more than 2° in 90 % of samples | 7° median, 9° |
| S3 | Steepest at the foam: the steepest section is 0 to 3 m ahead in 80 % of samples or more. Behind the front the angle holds while the face still shows: within 4° of the peak at 2 m behind, within 10° at 4 m | on average 33° at 2 m ahead; 9° lost at 2 m behind and 16° at 4 m |
| S4 | The order's 1 to 5: 40, 35 and 28° at 2, 4 and 6 m; 30° or more from 25 to 80 % of the height at 2 and 4 m; a bottom radius of 2 m or more; within 2° of the sea's own by 15 m; never over 55° and never folding | about 20° over all the foam |
| S5 | The order's 15 to 17: no kick (2 % of strength and 4 cm a step, seen from the crest), volume within 0.5 %, crest and trough within 2 cm, drawn and felt within 1 mm, the surface's upward speed within 0.1 m/s | not shown on live waves |
| S6 | Off is byte-identical, in the state and in the drawing, on the Canyon, the pool and the reef | to be shown on this build |
| S7 | The pocket leads: on every wave of the right arm with 5 s or more of moving foam, the steepest section is never more than 1 m behind the leading front for longer than 1 s *(added 2026-12-15 by the orchestration)* | one wave of eight has it 4 to 8 m behind for 7.5 s |

Give S4 for the moving foam after its first 3 s as well as for all of it, since the pocket has to grow.

## How to check, and what not to run

- **Wave measurements, unit tests and pictures only. No rides, no replay, no stability report.** Codex reports that the owner set
  this limit for the pocket. Rides come after the owner has seen the wave.
- **Film it the way the owner saw it:** Codex's camera and ticks (`src/dev/canyonPocketRecorder.ts` on its branch; ticks 1470 to
  1720, seed 1), Codex's revised wave above and yours below. Then the surfer's camera and the beach's. Watch the crest crossing
  metres, frame by frame: that is where the fault lives. Look at the frames yourself before you report.
- **At most two game processes at once,** `nice -n 10`. Other rounds share the machine. Don't touch port 5193 or any process you
  didn't start. Don't open the app's browser pane. Never use `?sound`. If you need a browser, run your own headless one, muted,
  on ports 5271 to 5279.
- **Frame rate is mine to time,** later, on a quiet machine. Say what your version adds to each step and to the shader.
- **Write only in your worktree.** Commit small, push `claude/canyon-pocket`, verify with `git ls-remote`. Never `git add -A`.
  No local paths, names or footage of real people in committed text. Trailer:
  `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
- Don't change the rider's code, the pool, the reef or the beach. No hidden push on the board: speed comes from the slope.

## What to hand back

1. The branch and commit, and what is drawn and felt where.
2. The pass lines, each with its numbers, met or not. Misses as plainly as the hits.
3. The film, and six stills at the same ticks as Codex's film.
4. What part 3 would cost, (a), (b) and (c), and which you would build.
5. What you did not check.

`README.md` in this folder is your report. **Use the time you need, but send the first still as soon as the shape holds still.**
