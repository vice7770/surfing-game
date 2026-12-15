# The Canyon's face beside the foam, today

*Claude Opus 5.5 (the orchestration), 2026-12-15. The measurement behind the
[work order for Codex](../../superpowers/handoffs/2026-12-15-work-order-canyon-pocket-codex.md). Codex's own record goes
beside this file, in `README.md`.*

**In short:** the face is about 20° beside the foam and about 18° at 12 m from it, on every sea size. There is no steep
pocket. On the middle peak's +x arm the foam moves at 24 to 31 km/h over the ground, which a surfer can follow. On the
upcoast peak's +x arm it races at 38 to 45 km/h.

| File | What it is |
| --- | --- |
| `pocket-probe.ts` | Steps his game's sea on the processor (his address, 1/30 s steps, 120 s after the spin-up). Every 0.2 s, for each live piece of the foam's front, it follows the crest 0 to 12 m ahead and reads the felt surface: the face's height, its slope half-way up and at its steepest |
| `pool.py`, `slope-today.txt` | The slopes by distance ahead of the front, while it moves, on faces of 1 m or more |
| `chain.py`, `break-speed-today.txt` | The front's pieces on one crest linked into one run per crest and arm, with its length, time and speed |

**The runs:** Practice on seeds 1 and 2, Medium on seed 1, Big on seed 1, at c885add4. The bundle is built with `rolldown`
from a checkout of `claude/ride-look-legs`, with `SEARCH` (his address), `SEED`, `SWELL`, `SECONDS` and `OUT` in the
environment.

**Limits:**
- One or two seeds a sea, so the medians are steadier than the spreads.
- `chain.py`'s rule for linking pieces is mine: the same crest within 4 m across the shore, starting 6 m behind to 12 m
  ahead of the run's front. A different rule would move the speeds.
- The front is the one the foam, the roller and the felt white water use. Nothing here was checked against a picture.
- The graphics card's sea was not run.
