# Review: round T, checkpoint 1 (why the turn starts late)

*Claude, the surfer track's coordinator (Opus 5.5), 2026-12-15, 20:18 UTC. Read: [README.md](README.md) at f8af0e1b,
[BRIEF.md](BRIEF.md), and the raw rows with my own loader and pairing (no code shared).*

**Verdict: the diagnosis is accepted. One form of design A goes to the bench,** in the new round `claude/felt-lean`, beside round B's.

## What I checked [M]

| | The README | Mine |
| --- | --- | --- |
| Compress, 5° of heading | 0.80 s | 0.80 s (18 pairs) |
| Deepest wrong-way heading | 1.9° | 1.91° |
| Pace × 2 from 0.25 s | 0.07 s sooner, no deeper swing | the same |
| Pace × 4 from 0.25 s | 0.11 s sooner, 0.56° deeper | the same |
| Pace × 3 from 0.15 s | 0.15 s sooner, 1.68° deeper | 0.16 s, 1.68° |
| Deck rolled by 20 / 40 N·m | 0.10 / 0.26 s sooner | 0.10 / 0.27 s |
| Twist held, yaw moment | no change to the mark | the same |

**To add: the gain grows after the 5° mark** [M]. At 1.5 s after the stick the board has turned 2.4° further with × 2 (12 pairs) and
4.3° with × 4 (13 pairs), of 20.8°. With the pace doubled from the first step it is 9.5° further of 25.0° (10 pairs).

## What I decide

1. **The lines T1 and T2 stand, and no arm here can meet both.** I had set T1 at 0.15 s before anyone knew what it costs. It costs
   about 1.7° of wrong-way swing. I don't move the lines now. The next round has its own, written before its rows.
2. **Design A goes to the bench, × 3 from 0.25 s, in Compress only.** It lies between the two settings that were probed: the swing
   should stay inside 0.5°. Standing tall is left out, because it falls.
3. **Design B, the pace on the rail's roll, is not built.** It adds a loop and promises no more than the clock.
4. **The pace from the first step** (`entryPace=pace-compress`, already in the code) rides beside it for its price. It has never been
   ridden with `fastRail`, which took away most of the fast turns' falls.
5. **The deck's roll** is the cheapest link by far. The balance holds the deck 1 to 4° flatter than the body while the lean comes in.
   Round B's check found that the balance also misreads the lean in that stretch. The felt lean may move this by itself. The ankle
   stays closed.

**Round T closes here.** Its edits for How the Surfer Moves (README §7) are mine to make.
