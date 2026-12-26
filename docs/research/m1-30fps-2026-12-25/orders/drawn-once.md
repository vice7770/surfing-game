# Order: what is only drawn, once for each picture

*Claude coordinator on the M1 (Opus 5.6), 26 December 2026. Builder: opus, effort high, because where the time goes between the processor and the card is still open.*

## The question

The owner wants 30 pictures a second on Medium and Low, with the sea at full speed, "so every person can play". At 30 pictures the sea takes two steps of 1/60 s for each picture. In broken water, Medium on this M1 runs the sea at about 0.83 of real time.

There are two ways to full speed:
1. **One longer step** (`?seaStep=long`): 0.99. But the waves drift by a few cm, and the sharp right turn comes 6 to 35 degrees less far round after 3.0 s. The sharp turn is what the owner wants most at the moment, so this may never go in.
2. **This order:** the water, the air the rider feels, the board and the surfer keep their two steps, **to the last bit**. What only the picture reads is worked out once, with the second step, for 1/30 s.

Can way 2 bring Medium at 30 to full speed without late pictures?

## What is known

Processor time of one step in broken water, ms, middle (`SEA-STEP.md`; the C sweeps of `claude/sea-kernels-2` take 0.65 off the foam, 0.6 off the air, 0.25 off the snapshot):

| Part | ms | Who reads it |
|---|---|---|
| Breaking, front, starts of breaks | 0.7 | the ride and the next water |
| Roller and its sections | 1.5 | the ride |
| Air and its sources | 2.2 | the ride |
| Boards, rider, unpacking, summary, spray, bubbles | 3.1 | mostly the ride |
| Foam, the drawn white, its wander, the lip's columns, the sections | 2.8 | only the picture, I believe. Please check each |
| Snapshot | 3.1 | only the picture |

- `?snapshotPace=picture` (off) already shares one snapshot between the two steps: the sea ran at 0.83 to 0.85 in place of 0.77, but a quarter of the pictures came late. Two steps and the snapshot took about 35 ms. The builder's guess then: it pays with about 5 ms less. The C sweeps bring about 3, the foam once brings about 2.
- `?seaStep=long` already does the foam and what follows the water once, with 1/30 s (`stepAsync(…, leave)`, `finishStep`, `stepBodies(part)`, `followWater(input, dt)` in `SurfZoneRunner.ts` and `SurfZoneSimulation.ts`). Most of what you need is there.

## To do

1. A branch `claude/drawn-once` from `claude/m1-next` (the commit is in my message), in your worktree `../sea-kernels`.
2. Go through everything a step does after the water, and say for each who reads it. Only what no water, air, board, rider, sound or report reads may wait.
3. Build it behind `?snapshotPace=picture` (it is off and nobody has it), or behind a value of its own if that is cleaner. With the switch off, every byte stays as it is. `?seaStep=long` stays as it is.
4. Nothing of the first step may be lost for the picture or the ear: strokes, landings, hits, thrown drops.
5. An odd number of steps (a late page, a pause, a room, a recorded sea) must work as today.
6. Then look at the order on the card: the picture keeps the card for 10 to 18 ms, and the second water waits behind it. Say in numbers where the 33 ms go. If a small change of order helps (when the request goes out, when the second water is sent), try it, each as its own commit.

## Evidence

- **The ride to the last bit:** today against yours, at least 300 pairs with a surfer standing, from two sea seconds, Medium and Big: water, air, board, surfer, 0 bits differ (`scripts/m1-cpu-ab.ts` is a start).
- **The foam:** how far the drawn white is from today's: the share of white cells, the mean difference where there is white, the sections' number and size. And held pictures of both at the same moment, for the owner.
- **Time in node:** a pair of steps with its snapshot, part by part, before and after, turn by turn.
- **In the game, when I give you the quiet machine:** `long.mjs`, Medium at 30, sea seconds 171 to 224: the sea's speed, pictures a second, the share of pictures more than 40 ms apart, against today's and against the long step. **The mark: the sea at 0.97 or more, and at most 3 of 100 pictures late.** If it is not reached, say how far, and what is left.
- Types and the touched tests. No suite.
- A page `docs/research/drawn-once-2026-12-26/README.md`: plain and short, tables for numbers, what was tried and dropped.

## Rules of this machine

- 8 GB, no fan, four night rides. Heavy commands through `docs/research/m1-30fps-2026-12-25/quiet.mjs` (copy it from `claude/m1-30fps`), at most two at once. Pure sums in node: `nice -n 20`, then `taskpolicy -b -p <pid>`; not for type checks, builds or tests.
- No browser before I say so.
- Nothing is downloaded, nothing is pushed: I push. Commits end with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`; pages in `docs/research` need `git add --sparse`.
- Work only in your worktree. No `git stash`. Nothing goes into the owner's versions.
