# The live test: the game's own sea, without the drawing

Made 2026-12-17 to find out why keyboard rides in the running game fell just after the stand while recorded rides did not.

## What it is

- `live-bench.html` with `src/dev/liveBench.ts`: the game's sea on the graphics card, stepped in the game's own order, with a row of surfers on the same
  wave. A script rides each one the player's way: paddle, stand up at the cue, R2 after 0.2 s, the stick from 1 s to 2 s, both let go together.
- `livebench.mjs <config.json> '<options>' <out.jsonl> <debug port> [page port]` opens it in a headless Chrome of its own. Serve this branch first
  (`vite --port 5321 --strictPort --host 127.0.0.1`).
- The two configs are the ones the game builds for the owner's address of 2026-12-17 and the one before it.
- It runs at about the sea's own speed. Eight surfers on one page give about 55 rides in 7 minutes.

**What the recorded-sea bench leaves out, and this has:** the board's push on the water (`addReaction` does nothing there), the falling lip's hits on the
surfer, and every wave of any seed. The recordings on the straight wave hold a few chosen waves of seeds 1, 3, 4 and 5, up to 206 s.

## What it found

1. **The falls just after the stand are waves that were not caught** (117 stands, `lbwhy.py`).

| At the stand | Stands | Down by 1.5 s | Down by 3 s |
| --- | --- | --- | --- |
| Nose 4 deg up or more | 35 | 22 | 35 |
| Nose 4 deg down or more | 66 | 7 | 15 |
| Less than 1.2 m in front of the crest | 23 | 17 | 23 |

   - This is 3.9x's result again. 3.9y already tried a later cue: it swaps these falls for no stand.
   - The script that raised the question paddled late (the wave 22 m away, no sprint). Paddling from 36 m, with the sprint for the last 2 s, 2 of 33 fell in the
     pop-up and 3 of the 31 that stood were down by 1.5 s.
2. **The push on the water and the lip's hits are not the cause.** Without the push as many fall early (6 of 18, against 6 of 13). The lip hit nobody.
3. **The two addresses on the same live waves** (`lbab.py`; seeds 4 and 2720, 109 stands each):

| | Before | Now |
| --- | --- | --- |
| Down by 1.5 s | 9 | 8 |
| Down by 3 s | 32 | 36 |
| Still up after 8 s | 4 | 20 |
| Nose turned in the first second of the stick (median) | 10 deg | 18 deg |

   Of 81 pairs on a caught wave, 15 last at least 0.5 s longer now, 9 shorter and 57 about the same.
4. **A known fall, now seen in the live game: the board rolls flat under a hard lean.** Six of those nine end alike at about 2 s, on two waves: seed 2720's
   wave 5 (about 70 s into the sea) and seed 4's wave 22 (about 264 s).
   - In 0.13 to 0.38 s the board rolls from 19 to 26 deg to within 6 deg of flat, while the body leans 28 to 34 deg. Nothing holds the body, and it falls.
   - In the same moment the nose sinks, from 5 to 10 deg down to 12 to 17 deg down.
   - With the balance before, the nose sinks there too and the board goes as flat (0 to 8 deg at the lowest), but the body leans only 12 to 26 deg. Two of the same
     six rides still fell at about 2.6 s; four lasted 7.7 s or more.
   - Without the push on the water it comes back (5 of 74 falls), and with surfers 16 m apart too (2 of 16).
   - **It is the fall of Big 2 wave 9** (`recorded-sea/SEARCH.md`, section 47): the push on the feet drops from 1.19 to 0.80 body weights, the weight reaches the
     edge of the soles (0.13 m), and the board, at 19 deg, rolls flat in 0.15 s. Nothing in the plan takes the surfer out of the lean when they get light there.
     The load was not logged in the live rides, so that the cause is the same is likely, not shown.
   - About 270 falls on four other recorded seas hold none of it.
   - A push of the legs at that moment was tried on the recording and doesn't pass (below).

## A push of the legs when the surfer gets light: closed

The idea: while the body leans and the feet press near the edge of the soles, the legs push a little when the load falls, so that the feet can go on holding
the board on its rail. `lightleg.py` is the patch (bench only). Big 2 wave 9 has eight rides of the owner's game in Compress; seven fall at about 2.2 s.

| On Big 2 wave 9 | Of the seven falls, those that now pass 3 s |
| --- | --- |
| 0.3 g, felt at once, stretch kept to 8 cm (under 1.2 body weights / under 1.05) | 2 / 4 |
| 0.45 g, felt at once, 14 cm, under 1.05 body weights | 5 |
| The same, felt 0.05 s late | 2 |
| The legs only go on pushing as they did (no reaction needed) | 0 to 1 |
| Felt 0.1 s late, as ruling 29 has it, and carried on by its rate (first version, see below) | 2 |

- **It costs more than it gives on the other waves.** On four straight, held seas (288 rides of the owner's drives), against the game now: the first setting
  for light feet only (0.3 g, 8 cm, 1.05) makes 2 rides at least 0.5 s longer and 10 shorter; the stronger one 3 and 15. Two more rides fall before 2 s.
- **Why:** a surfer on the way into a turn is light at the edge of the soles as well, and gets over it alone. The push comes then too, takes the lean deeper,
  and the end of the stretch takes the load away again. At the moment it has to begin, the two can't be told apart by what the feet feel.
- **A first version looked better than it was** (all seven saved). Its stretch had no limit: the rule that lets the legs fold no faster than the body falls took
  the stretch for the stance, and the surfer stood up out of Compress with the button held. On the other seas it made 3 rides longer and 30 shorter.
