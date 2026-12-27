# Order: the steep wall answers cheaply where two waves lie over each other

*Coordinator on the M1, 27 December, 14:20 UTC. One builder, effort xhigh: the ride's own water, where a small slip changes how the board feels, and half of the work has to give the same digits.*

**The owner's question:** Medium and Low hold 30 real pictures a second on every computer. Real = pictures a second x the game's speed, so slow motion counts against us. *"You cannot tell me its 30 fps when 'game plays in slow motion where the waves break'."*

## What I found

I watched the sea's worker function by function during two rides (`long.mjs --worker`, `worker.py`; [results/watch/big.txt](../results/watch/big.txt)). The step's own work is about 10 ms. In some seconds it's 14 to 24, and all of the rest is one thing: what the board and the surfer ask the steep wall (`PhysicalSurfWater.steepSample`), ms a step of the sea:

| | usual second | where two waves lie over each other | at the wall's shoulder |
|---|---|---|---|
| Big waves, sea second | 0.2 to 1.5 | **14.5, 7.6, 9.8** (267, 268, 269) | 5.2, 3.6, 4.4, 3.1 (228, 258, 260, 261) |
| Medium waves, sea second | 0.2 to 1.5 | **6.2, 10.8, 6.1** (220, 221, 222) | 3.5, 3.4 (204, 213) |
| real FPS in those seconds | 28 to 30 | 15.1, 21.0, 17.3; 24.8, 19.2, 25.4 | 21.5, 25.4 |

**Why, read in the code:** a step works out about 125 places and carries the rest on from them (`carriedTouch`, `carryTouch`). Two lines there send a place back to be worked out for itself:

1. `if (touch.stacked) return patch.touch(...)`: where a second wave moves the water too, *every* place. A standing surfer's board asks at some 80 places in each of 16 part-steps, so more than a thousand a step.
2. `if ((touch.turns || touch.shoulder) && touch.deep > -2 * size) return patch.touch(...)`: at the round shoulder and where the nearest surface goes over to the top.

And such a place is dear by itself: `hold` asks the wave behind three times over, `below` is asked again for each height in a search, and `top` looks the same lane up again for each z though x, the offset and the wave in front stay the same. In 267 to 269 `below` alone is 6.2 of the 14.5 ms, `top` 2.9, `above` 2.5.

## What to build

Branch `claude/big-waves` (from `main` fe9f12668), worktree `.claude/worktrees/big-waves`. Only `src/physics/SteepPatch.ts`, `src/physics/PhysicalSurfWater.ts`, `src/wave/steepMap.ts` if you must, their tests, benches under `scripts/`, and your page. Nothing in the follower, the solver, the drawing, the rider or the board.

1. **First a bench** that shows the fault in Node, in about a minute: the same sea and surfers, ms a step inside the wall's answers, and how many places are carried, worked out, stacked, at the shoulder. Two situations: on two waves, and at the shoulder. Starts from `scripts/m1-cpu-bench.ts` (`--size big --address <file> --drive stand`), `scripts/drawn-once-pair.ts` and `docs/research/canyon-steep-2026-12-23/probe/insea.ts` and `cost.ts`. The game's address is the field `address` in the ride's JSON (path in my message). If the surfer in Node doesn't come onto two waves by itself, look for the seconds in which `meets` is on and lanes overlap, and put a surfer there.
2. **The same digits, for less** (its own commit). Whatever `touch` with two waves asks twice is asked once. Proof: the bench's hashes and the tests' digits before and after, with cells and with `steepCell = 0`, on seas with one wave and with two.
3. **Carry both waves on** (its own commit). My sketch; find a better one if there is: carry the front touch as today; its new source place and depth say where the wave behind is asked, so carry the rear touch from the cell by *that* way (the same dx and dt, the change of `sourceZ`, and the change of `sourceY - (surfaceY - y)`), and let `apply` do the rest as it does. Where either of the two turns or is at its shoulder, or a third wave lies there, the place is worked out for itself as today. `steepCell = 0` stays "every place worked out": that is the switch every comparison uses, so no new switch in the address.
4. **The shoulder: measure first.** How many places a step, and what each costs. If step 2 already takes a good part of it, fine. If a cheap and honest way shows itself (a smaller cell, or carrying a place on only through time), try it against the same bars. If not, write down what you saw and stop.

## The bars for step 3 (and 4)

The page [canyon-steep README](../../canyon-steep-2026-12-23/README.md), "The cells against every place worked out", has the way to measure and what one wave's cells do today. For two waves, in the same table: depth, tilt and water off, half / 9 of 10 / 99 of 100 / most. Then rides beside the same ride with every place worked out, after 0.3 s: at least 25 starts on two waves, on two seas. **The bar is what one wave's cells do today:** board off by 1.6 mm (half) and 2.4 (9 of 10) on Big 1, 2.0 and 5.1 on Big 2, turned by 0.13 and 0.17, 0.08 and 0.37 degrees. If it's clearly worse, say so and don't switch it on.

`npm run report:stability`: the quick run after each change, the full run before you report. A regression is a ride that held and now falls, a balance fall 0.25 s or more sooner, or a lowest reserve down by more than 0.10. Say too whether that report rides with cells or with every place worked out; if with every place, it can't see step 3, and the rides above are the evidence.

## House rules on this Mac

- 8 GB, no fan, and I measure here too. **Every test, build and bench goes through** `node /Users/vicentealmeida/Documents/ChatGPT/surfing-game/.claude/worktrees/m1-30fps/docs/research/m1-30fps-2026-12-25/quiet.mjs nice -n 10 <command>`, one at a time, each about a minute if it can be; long ones in the background, no waiting loops.
- `docs/research` is a sparse checkout: `git add --sparse`. No `git stash`. Commits end with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
- Commit each step and push only `claude/big-waves` (`git push origin claude/big-waves`), no pull request, no merge, no other branch.
- If a tool call is refused, don't go round it: tell me.
- Say with every number how many seas, rides or places it stands on.

## What to bring back

Your page `docs/research/m1-30fps-2026-12-25/TWO-WAVES.md` (short, plain words: what it was, what changed, the tables, what you didn't try), the changed lines in the canyon-steep README ("Cells"), the commits, and a report to me in 250 words or less: ms a step before and after in both situations, the errors against the bars, tests and stability, and what is open. I do the rides in the browser myself.
