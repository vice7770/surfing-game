# The Canyon's face beside the foam, today

*Claude Opus 5.5 (the orchestration), 2026-12-15. The measurement behind the
[work order for Codex](https://github.com/vice7770/surfing-game/blob/a5afb57504258c7d8dc412b261ca3388048b26d5/docs/superpowers/handoffs/2026-12-15-work-order-canyon-pocket-codex.md). Codex's own record goes
beside this file, in `README.md`.*

**In short:** the face is about 20° beside the foam and about 18° at 12 m from it, on every sea size. There is no steep
pocket. On the start peak's right arm (−x), where the game starts the surfer, the foam moves at 23 to 28 km/h over the
ground, which a surfer can follow. On the same peak's left arm it races at 38 to 45 km/h.

| File | What it is |
| --- | --- |
| `pocket-probe.ts` | Steps the owner's game's sea on the processor (the owner's address, 1/30 s steps, 120 s after the spin-up). Every 0.2 s, for each live piece of the foam's front, it follows the crest 0 to 12 m ahead and reads the felt surface: the face's height, its slope at 25, 33, 50, 75 and 80 % of the height and at its steepest, and how tightly it bends into the flat water |
| `pool.py`, `slope-today.txt` | The slope half-way up by distance ahead of the front, while it moves, on faces of 1 m or more |
| `face.py`, `face-today.txt` | The same for the whole face: the order's objectives 1 to 5. `group=1` keeps one arm, the start peak's right |
| `chain.py`, `break-speed-today.txt` | The front's pieces on one crest linked into one run per crest and arm, with its length, time and speed |

**How to run it,** from a checkout of `claude/ride-look-legs` or a branch from it:

```
node_modules/.bin/rolldown docs/research/canyon-pocket/pocket-probe.ts --platform node --format esm -o <out>/pocket-probe.mjs
SEARCH='<the full address, from the ?>' SEED=1 SWELL=practice SECONDS=120 OUT=<out>/practice-s1.jsonl nice -n 15 node <out>/pocket-probe.mjs
python3 -I docs/research/canyon-pocket/face.py practice=<out>/practice-s1.jsonl
python3 -I docs/research/canyon-pocket/chain.py <out>/practice-s1.jsonl
```

**The runs:** Practice on seeds 1 and 2, Medium on seed 1, Big on seed 1, at c885add4. A second pass over the
same four seas added the slopes at 25, 33 and 80 % of the height and the bottom's radius. Everything both passes read came
out identical. The steepest single readings are 33° on Practice and Medium and 41° on Big. Over 30°: 0.1 % of readings on
Practice and Medium, and 7 % on Big, in the same share at every distance from 0 to 12 m. So those are whole waves standing
up, not a pocket.

**The arms.** `SpillingFront`'s groups follow `canyonBars`: the start peak (x −112), the far peak (x 121), then the middle
peak (x 41), each with its −x arm before its +x arm. Group 0 is the bowl. For a surfer facing the beach, −x is right and
+x is left. The first version of `chain.py` had the far and the middle peak's names swapped.

**Limits:**
- One or two seeds a sea, so the medians are steadier than the spreads.
- `chain.py`'s rule for linking pieces is mine: the same crest within 4 m across the shore, starting 6 m behind to 12 m
  ahead of the run's front. A different rule would move the speeds.
- The front is the one the foam, the roller and the felt white water use. Nothing here was checked against a picture.
- The graphics card's sea was not run.
