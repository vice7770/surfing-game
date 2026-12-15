# What clip 43's speed needs: the wave and the pump

*Claude Opus 5.5 (the orchestration), 2026-12-15. Clip 43 is the owner's goal for the rider (handoff rule 22). This page
answers two questions of his: what a wave needs to give that acceleration, and how the pump in the first seconds maps to
the controller. Worked out from the code and from rides already measured. Nothing new was ridden for it.*

## 1. The wave

**The speed is in the few metres of steep face beside the foam.** In the clip the foam stays right behind the tail the
whole way. The clip's face angle can't be read from the video.

Riding along a wave, about 45 to 60° off straight down, the slope has to beat a flat board's drag, about 6.25 km/h lost
each second (W5's rides):

| Slope of the face | Speed gained each second |
| --- | --- |
| 20° | −0.2 to +2.3 km/h |
| 30° | +2.6 to +6.2 km/h |
| 40° | +5.1 to +9.8 km/h |

- **The Canyon:** 18 to 20° at its steepest, about 3° in the top metre (W5), and 25° at most on this water (W3). So
  riding along it gains about nothing. After a turn our boards sit 6 to 14 m ahead of the crest, where it is near flat.
- **Two tries at a steeper Canyon have failed:** W3 (the steepest wave this water makes) and W5 (a real wave's top drawn
  over ours).
- **The pool's Peeling tube has the pocket, by formula** (`src/wave/pool/PoolWave.ts` at c885add4; `pool-pocket.ts` and
  its output `pool-pocket.txt`). On the 1.5 m wave, for a board keeping up with the curl, half-way up the face:

| Along the crest from the curl | Slope | Speed gained each second (worked out) |
| --- | --- | --- |
| 2 m | 52° | +13 km/h |
| 4 m | 42° | +7 km/h |
| 6 m | 33° | +3 km/h |
| 8 to 10 m | 22 to 26° | under +1 km/h |

  - The curl moves at about 24 km/h over the ground: 5.5 m/s along the wave and 4 m/s toward the shore.
  - On the 1.8 m wave the pocket is shorter: +11 at 2 m, +2 at 4 m, nothing from 6 m on.
  - **This is the water alone.** Whether our surfer can get into the pocket and stay there has not been measured.

**The wave is half of it.** A surfer who can't turn back toward the foam leaves the pocket within a second or two,
however steep it is.

## 2. The pump

**What the surfer does** (`claude/video-ref-43`, the corrected read): the board goes up and down the face about once a
second. The body is tall from about the bottom through the climb, and folds at the top and on the way down. In the first
pump the rise starts at the bottom; in the second it starts on the last of the drop, and the body is tall at the bottom.

**Why it gains speed:** at the bottom the water curves the board upward and presses hard on the feet. At the top the board
is light. Standing up into the press and folding where it is light puts leg work in, and evens out the load, so the hull
drags less (`src/physics/pumping.test.ts`). A [2024 study of pumping on a half-pipe](https://arxiv.org/abs/2312.17671)
finds the same timing is the best one.

**On the controller, with today's buttons:**

| Where | Stick | R2 (Compress) | About |
| --- | --- | --- | --- |
| Just before the bottom | toward the wave | let go: stand up | 0.0 s |
| Climbing | toward the wave, easing | off: stay tall | 0.3 s |
| Just before the top | toward the beach | press: fold | 0.6 s |
| Dropping | toward the beach, easing | held: stay low | 0.8 s |
| Just before the bottom again | toward the wave | let go | 1.0 to 1.1 s |

In one line: let go of R2 just before the bottom, press it just before the top. It needs no new button, and it is not the
front pump (L3), which the owner keeps as a separate move on a straight line.

**What stops it today:**
- **The turn:** the clip's board goes from pointing down to pointing up in about 0.4 s. Ours comes round about 11° in the
  first second standing tall, and about 5° in Compress.
- **The legs:** rising from Compress takes about 0.5 s, then 0.5 s to settle. The clips show 0.2 to 0.4 s.
- **The face:** the pump needs a steep one to move on. All of this is the old surfer's:
  - on a still 10 to 15° slope, full S-turns with the pump timed right ended 0.2 to 0.3 m/s a pump faster than the best
    steady stance, and timed half a pump wrong 0.4 to 0.5 m/s slower;
  - on the old pool wave's gentle face, pumping kept the board planing for less time than holding the steepest line
    (median 3.4 s against 4.8 s, `src/dev/Autopilot.ts`), because the S takes the board off the steep part.
