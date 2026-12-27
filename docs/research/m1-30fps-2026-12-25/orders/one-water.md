# Order: the sea is worked out once a step while the wave breaks, too

*Coordinator on the M1, 27 December, 15:05 UTC. One builder, effort xhigh: it is the wave's own solver. The change may be one line; the proof that the wave stays the same wave is the work.*

**The owner's question:** Medium and Low hold 30 real pictures a second on every computer. Real = pictures a second x the game's speed. *"You cannot tell me its 30 fps when 'game plays in slow motion where the waves break'."*

## What I found

In Big waves (wave 7232) the card takes 4.4 to 4.8 ms for the sea's water of one step, but 7.1 to 8.1 ms in sea seconds 230 to 232, 242 to 246, 270 and 271: 9 or 10 of 61 seconds, the same ones in six rides of six, on Low as on Medium (`waters.py --seconds`, [results/watch/waters-by-second.txt](../results/watch/waters-by-second.txt); in Medium waves none in two rides). Beside the picture it is 4 to 5 ms more a water, and a picture has two waters. In exactly these seconds the wave breaks near the surfer, and the game falls to 16 to 26 real FPS.

**Why:** the water is stepped in two parts there. `cflSubsteps(dt, solver.maxStableStep())`, and `BoussinesqSolver.maxStableStep` allows the breaking friction (eddy viscosity) at most `0.2 x cell^2 / viscosity`. The peak is 1.23 times that at 230.0 and 1.42 times at 232.5, and at 256.5 it stands just at the limit (`water-steps.ts`, nobody in the water; the bench is still running). The fast water itself is far from its limit: Courant 0.19 to 0.21 of 0.45. So a few cells of white water make the card do the whole sea twice. The 0.2 is there since the first day of the breaking (05aab5f83, 26 September); I find no reason written down for the number.

**What the cure is worth:** a measuring build of the owner's game with 0.4 in place of 0.2 rode Big waves on Medium twice: no second with doubled water, and the waiting for the water while the wave breaks fell from 17.0, 15.2 and 13.6 ms a picture (three rides) to 6.9 and 7.5, nearly the same as in calm seconds. Nine seconds in ten reach 20.9 and 24.4 real FPS instead of 18.6, 20.0 and 21.0. With the steep wall's cure (`claude/big-waves`) the model gives a sea at 1.00 and 0.997 of its speed on average, 1.00 and 0.90 in the worst second. In the game as it is, with nothing else switched on, one ride gave 23.0 real FPS instead of 20.6 (the older of the two was disturbed, so take it as a hint).

**How much the scheme bears** ([friction-limit.py](../friction-limit.py), single waves, first-order fluxes, a cell without the dispersive terms, dx = dz): friction number (viscosity x step / cell^2) up to (1 - Courant x - Courant z) / 2. At this wave's Courant numbers 0.32, at 0.2 and 0.2 0.30. Without a change of sign from the friction alone up to 0.22. The wave needs 0.284 or more. Where the dispersive terms are on, the solve for P takes the shortest waves down some fiftyfold, so there it bears far more. Check my sum before you build on it.

## What to build

Branch `claude/one-water` (from `main` fe9f12668), worktree `.claude/worktrees/one-water`. Only `src/wave/BoussinesqSolver.ts` (`maxStableStep`, `adoptDeviceStep`, `breakingTerms`' peak), if you must `src/wave/ShallowWaterSolver.ts` (`cflSubsteps`) and the card's twin under `src/wave/gpu/`, their tests, benches under `scripts/`, a switch, and your page. Not the breaking itself (onset, strength, viscosity, `MAX_EDDY`), not the steep wall, the board, the rider or the drawing. Two scripts of mine lie in `scripts/` there, not committed: `water-steps.ts` (which water asks for two parts) and `water-one-step.ts` (the sea twice, side by side: today's rule and `--limit <n>`, or `--f32 1`). Take or replace them. Their first lists are still being written while you read this (path in my message). For the card there is `gpu-check.html`: `?mode=replay&spot=canyon&size=big` steps the game's sea on the card and says how many steps took two parts, `?mode=sea&against=1` holds it against the processor's water.

1. **A rule that allows one part where one part is safe.** My sketch: a step stays in one part if today's rule says so, **or** if in every breaking cell Courant x + Courant z + 2 x the friction number stays under 0.9. So no step gets two parts that had one, and every sea that never needed two keeps its digits. The plain way is another number for 0.2 (0.3, say). A finer one looks only at the cells without the dispersive terms, if it's true that the others bear so much more. Choose by what you find: how often each still takes two parts, over all sizes and at least ten waves.
2. **Behind a switch in the address** (`?waterSteps=one`), off by itself, reaching the worker as the other sea switches do. With it off everything is as today, to the digit.

## The bars

- **The same wave.** Two seas side by side, today's rule and yours, through at least six stretches in which today's takes two parts (three waves or more, Big and one size more if it happens there): height apart, highest water, where and when the white begins, the roller and the lip, the tube if there is one. Beside it, as a measure, how far two harmless things go: the water rounded to single precision after each step, as the card's is, and today's rule with every step in two parts. If yours stays about as small as those, it's the same wave. If not, say so and stop.
- **No zigzag.** The difference between neighbouring cells in the white water (the shortest wave the grid holds) isn't larger than with today's rule.
- **Never a blow-up:** all sizes, at least ten waves each, 300 s of sea; the Canyon and the Wave Pool.
- **The rides:** `npm run report:stability`, quick after a change, full before you report. In a sea that takes other parts the digits differ, so rides on it differ too: say which rides see such a sea at all, and count a regression as always (held and now falls, a balance fall 0.25 s or more sooner, lowest reserve down by more than 0.10).
- **The card and the processor still agree** as their tests ask.

## House rules on this Mac

As in [two-waves.md](two-waves.md): 8 GB and no fan; every test, build and bench through `node ../m1-30fps/docs/research/m1-30fps-2026-12-25/quiet.mjs nice -n 10 <command>`, one at a time; no waiting loops; `git add --sparse`; no `git stash`; no folder names with a user's name in what you push; push only `claude/one-water`, no pull request, no merge. If a tool call is refused, don't go round it: tell me. Say with every number how many seas or rides it stands on.

## What to bring back

Your page `docs/research/m1-30fps-2026-12-25/ONE-WATER.md` (short, plain words), the commits, and a report to me in 250 words or less: how often two parts are left, how far the seas are apart against the two measures, blow-ups, tests, stability, what is open. I ride it in the browser myself.
