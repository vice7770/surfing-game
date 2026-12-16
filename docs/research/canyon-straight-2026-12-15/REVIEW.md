# The straight wave: the review of the design, and the order to build it

*The orchestration (Claude, Opus 5.5), 2026-12-16, 00:26 UTC. It covers [DESIGN.md](DESIGN.md), the water-physics advisor's design.*

## The decision

**Build A now: the two deep lanes at the map's sides go, the sandbars' V stays. Add B, the held break as a speed limit, when the steep
part has it.** A and B look the same from above. B only stops the foam from running away on the outer arm.

A takes away half of the arc or more. It is not a fully straight wave. The owner gets the choice with a picture: this one, or a straight
wave that is smaller along its arm.

## My own count of the arc

From the raw crest lines, with a reader written without looking at the design's (`recount.py`). "Ahead" is how much closer to the beach the
end he rides toward is than the wave's furthest-back point. Medians over 16 to 30 lines at each distance (5 to 13 on today's seed 2).

| Ahead, when the wave is this far from the beach | 90 m | 70 m | 50 m |
| --- | --- | --- | --- |
| Practice, seed 1: today → side lanes filled | 19.5 → 11.0 m | 25.5 → 13.0 m | 28.5 → 15.0 m |
| Practice, seed 2 | 15.5 → 6.2 m | 18.8 → 5.0 m | 20.5 → 4.0 m |
| Practice, seed 3 | 10.2 → 2.0 m | 13.8 → 3.0 m | 18.2 → 5.0 m |
| Medium, seed 1 | 32.0 → 17.2 m | 32.0 → 13.0 m | 30.5 → 14.2 m |
| Big, seed 1 | 24.5 → 10.8 m | 28.5 → 3.0 m | 27.0 → 13.0 m |
| Practice, seed 1: today → level sand with a held break (D) | 19.5 → 4.5 m | 25.5 → 5.0 m | 28.5 → 5.0 m |

- My numbers run a little higher than the design's (23, 19 and 13 m today at 70 m on the three Practice seeds), because I count every reading
  and it counts each wave once. They say the same.
- **The wave's height 40 m along the arm,** where the white reaches it, seed 1, counted again: 2.04 m today, 1.69 m with the lanes filled, 1.79 m
  with the lanes filled and the break held, 1.41 m on level sand with the break held. The design has 2.00, 1.69, 1.78 and 1.40.
- What is left of the arc on seed 1 is mostly a tilt: the line is within 1.1 m of a straight one, about 7° off parallel.

## What I settle

- **L1** as read in the design: the tilt over the pooled waves, within 5°, without the last 15 m before the bowl.
- **L2's miss is accepted for now:** 9.5 m/s on the outer arm on one Practice sea. With the steep part on, the foam there is held to
  3.8 m/s anyway. Without it, B is the cure.
- **The swell stays as it is.** A narrower one lowers the waves and evens the sea, so it is the owner's choice, and nobody needs it for A.
- **If the owner wants it fully straight,** D as screened is not the way: its wave loses a third of its height while it waits. I would first screen a gentler
  beach. A held wave shrinks because the bottom comes up under it, 2 cm a metre today. At half that slope it should wait twice as long
  [inferred, not screened], and the waves would break further out.

## The order: part 2, the build

To the wave track's builder (Fable, xhigh), after the foam's wall. The build sheet in DESIGN.md is the definition.

1. **Branch.** Work on `claude/straight-wave` in its own worktree. Merge the owner's build 6d5a163c into it first. When it passes, merge it into
   `claude/canyon-pocket` and check the two switches together.
2. **The switch.** `?canyonLine=straight`, off by default, read on version B alone: the two lengths, no more. No hold, no rule.
3. **The proof.**
   - Off is today's game byte for byte, on the Canyon with his address and as shipped, the pool and the reef.
   - The design's lines L1 to L5 on seeds 1, 2 and 3 at Practice, 120 s each, and on seed 1 at Medium and at Big. Today's bed beside each.
   - `scripts/crest-angle-report.ts` if it can run this layout, with the two open edges read. If it cannot, say so and read the edges with the probe.
   - `tsc`, and the named tests in the build sheet.
4. **The look, with his whole address:** from above and from his camera, today beside it, plus a still of each map edge. The foam now runs to the edges, where
   `mapEdge=natural` and `barEdge=soft` draw the sand and the water. Nothing may end in a cut there. Read the page's console.
5. **With the steep part on:** the angles at 0, 2, 4 and 6 m ahead of the foam on seed 1, beside the same without the straight line, and one film of both.
6. Not yours: the frame rate and the step's cost (L7). I time them in a quiet window. No rides. Nothing in the owner's build.

**Hand back** the film, the stills and the lines. That is checkpoint 2, together with the foam's wall.

## Added 2026-12-16, 01:05 UTC: the gentler sandbar is tested, and A stands

**The question.** Can a level bar with the break held be both straight and full-sized if the sand under it rises more slowly? I had written above that I
would screen it first. I did: a bar with a steep outer face and a gentle top from 165 to 85 m out ([terr.mjs](terr.mjs)), the break held at 6 m/s, Practice, 60 s a
run. The numbers are read with my own readers (`recount.py`'s rule for the line, [persist.py](persist.py) for the foam) and the design's for the height [M].

| | seed 1 | seed 2 | seed 3 |
| --- | --- | --- | --- |
| **Tilt of the line** 70 m out, side lanes filled (A) | 6.8° | 2.1° | 0.4° |
| …level bar, top 1:80, held | 2.4° | **10.5°** | **5.3°** |
| **Height 40 m along the arm,** A | 1.69 m | 1.52 m | 2.03 m |
| …level bar, top 1:80, held | 1.67 m | 1.24 m | 1.95 m |
| **Foam still on the wave** 60 to 80 m from the beach, A | 100 % | 96 % | 81 % |
| …level bar, top 1:80, held | **55 %** | **28 %** | **35 %** |

- **It is not straighter.** On seeds 2 and 3 the swell itself comes in tilted, and a level bar leaves that tilt as it is. The V takes most of it away.
- **Its foam goes out halfway in.** Over a gentle bottom the broken wave falls under the height that keeps it breaking. With the top flatter still (1:130) the
  foam is gone on two thirds of the wave by 80 to 100 m out. The Canyon has to spill all the way in.
- **It does keep the size** on seed 1: 1.67, 1.42 and 1.23 m at 40, 60 and 80 m along, where the 1:50 level bar has 1.40, 1.06 and 0.84.

**So A is the build, and there is no choice to put to the owner before he has its film.** Level sand (D) and this bar are closed, unless he asks for a
narrower swell.

**A correction to "What I settle", L2.** I wrote that with the steep part on the foam is held to 3.8 m/s anyway, so the fast white on the outer arm costs nothing. The
limit holds the foam. It does not hold the sea's own breaking, which runs on ahead and leaves a lower wave in front of the foam. On the filled lanes the wave is
straighter, so more of it can break at once. The held break (B) therefore matters more with the steep part on this bed than I said: count the pieces of foam on a crest,
and how far the sea breaks ahead of the foam, with and without `?canyonLine=straight` (order, item 5).
