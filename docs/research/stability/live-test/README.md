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
4. **A fall that needs work: the board rolls flat under a hard lean.** Six of those nine end alike at about 2 s, on two waves: seed 2720's wave 5 (about 70 s
   into the sea) and seed 4's wave 22 (about 264 s).
   - In 0.13 to 0.38 s the board rolls from 19 to 26 deg to within 6 deg of flat, while the body leans 28 to 34 deg. Nothing holds the body, and it falls.
   - In the same moment the nose sinks, from 5 to 10 deg down to 12 to 17 deg down.
   - With the balance before, the nose sinks there too and the board goes as flat (0 to 8 deg at the lowest), but the body leans only 12 to 26 deg. Two of the same
     six rides still fell at about 2.6 s; four lasted 7.7 s or more.
   - Without the push on the water it comes back (5 of 74 falls), and with surfers 16 m apart too (2 of 16).
   - None of about 270 falls on the recordings ends this way; they hold neither wave.
   - **The cause is not proven.** On seed 2720's wave 5 the face steepens under two of the three surfers (from 10 to 12 deg up to 19 deg in 0.3 s) but stays at 13 to
     15 deg under the third. The load under the feet was not logged. A loss of load, as when R2 is pressed again in a hard turn, is a guess.
   - Next: record seed 2720's wave 5, log the load and the hull's forces, and look for the cure there.
