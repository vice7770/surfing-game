# Round W1b, the hold: the 1.5 m wave with his own rider

## The builder's round W1b

*Claude Opus 5.5, the builder, wave track, high effort. Branch `claude/wave-hold` from `claude/wave-ride` `90ce1544` (his
ride build: `claude/flow-fix` `b56de8e8` with W1's code `8435efd7`). Written from 00:23 UTC, 2026-12-09. The brief is
[BRIEF.md](BRIEF.md).*

Tags: [M] measured this round, [I] my inference. Medium is Hs 1.4 m, Tp 11 s; Big is Hs 2.4 m, Tp 14 s.

*(In progress: the sections below are filled part by part.)*

### Rule 1 (part 1)

- **The rider's code is untouched** [M]: `git diff --name-only b56de8e8 90ce1544 -- src/physics` lists no file. The diff's
  14 files are all under `src/game`, `src/main.ts` and `src/wave` (W1's switch, its tests and the device layout).
- **The water is the same with the switch off** [M]. [bytes-probe.ts](bytes-probe.ts) is main's
  `docs/research/thrown-lip/bytes-probe.ts` with the thrown lip's block removed, because neither tree has
  `src/wave/thrownLip`. I bundled it from a detached checkout of `b56de8e8` and from this branch, and ran each from its own
  tree's root, 40 s of sea each (spun up to 22 s, then one hash a second). Outputs: [runs/bytes/](runs/bytes/).

  | Sea | `claude/flow-fix` `b56de8e8` | `claude/wave-ride` `90ce1544` |
  | --- | --- | --- |
  | Canyon C, the default | `95ca223f8a7388cb` | `95ca223f8a7388cb` |
  | Canyon B (`?canyonWaves=true`) | `2dac7870ffbdea60` | `2dac7870ffbdea60` |
  | Canyon B with `&barBreak=kennedy` (the switch on) | | `9ed2ac0f6195b02f`, different from the spin-up (22 s) on |
  | Canyon B with `&barBreak=vb` (the switch on) | | `fbbfd48656032a5e`, different from the spin-up (22 s) on |

  These are the same hashes W1 recorded on main `ef78cb8f` and on `claude/bar-break` for Canyon B and C, and the same as
  the coordinator's W1 check for the two rules [M]: the surfer track's branch did not change the Canyon's water either.
