# The recorded sea: ride a new design on saved waves

*The coordinator (Claude Opus 5.5), 2026-12-15. The owner asked: "is it possible for you to test more or develop more?" This bench is the answer to
the slow half of it: the sea is computed once, saved, and ridden again by any number of riders.*

**[M]** measured in a ride, **[C]** computed from saved rows.

## Why

On the Canyon the sea is most of a bench's time: about 750 s for the thirteen waves of one sea, and about 10 s for each rider on it [M]. The riders never
push the water. So every design we have tested since November paid again for the same sea.

## What it does

- **`seaRecord.ts`** keeps one wave's water, every step of it, in a window that follows the riders: the depth, the discharges, the breaking, the foam
  and the lip. Nothing is rounded. It puts the values back into a sea of the same shape that is never stepped, so the game's own code reads them
  unchanged. Every read is checked: a ride that leaves the window is thrown out, never guessed.
- **`sea-probe.ts`** is the felt-lean round's probe with two more settings: `REC_SEA=<folder>` records, `RIDE_SEA=<folder>` rides what is recorded
  (`RIDE_WAVES=6,8` takes some of the waves). Only the waves somebody stands on are kept.
- **`fork.ts`** copies a whole rider in the middle of a ride. One rider paddles in, and every ride of every design goes on from a copy made on the step the
  pop-up is asked (`FORK=on`).
- **`policy.ts`** changes the balance's settings for one ride without a switch in `src/`: other weights, gains added deep in the lean or at the
  turn's start, the pace of the lean asked, and a softer end to it. `SLIM=on` writes one short row a ride.
- **`pulse.ts`** gives copies of a rider one small push beside their original, and sets every step against what the balance's picture expected. [`pause/`](pause/README.md) is what it found.
- **`curved.ts`** gives one ride's balance what its picture leaves out: a table by the board's roll, or a law of the balance's own states, in the filter, the forecast, the aim and, if asked, the gains.
  Its options `sure`, `told`, `mend` and `fore`, with `foretell.ts`, are the orchestration's (`claude/measured-answer` 4a66aa261, `measured/README.md` there). `told.ts` hands `told` what the senses leave out. A ride that is told the truth is a measure, never a candidate.
- **The arms** of SEARCH.md sections 20 and 30 to 32 are `pause/final.json`'s with one key more: `Bf0ta` and `Bf0kta` have `"feel": "balance"`; `Sta`, `Skta`, `H1s` and `H1ks` have `"sure": true` inside `curved`, `Sfta` both; `Tta` and `Tkta` `"told": {"state": true}` and `Tthen` `"told": {"then": true}` inside `curved`;
  `Q45` has `"plan": {"lean": 0.5, "cost": [0.18, 60], "out": "own"}` inside `curved`, and `Q40` that plan and `"cap": [[8.5, 33], [10.5, 40]]`.

Nothing under `src/` changes on this branch.

## Is it the same ride? [M]

| Check | Result |
| --- | --- |
| The run that records, against the live rides, sea 1, all 13 waves, 104 rides | 97,690 of 97,690 rows the same |
| Rides on the recording, against the live rides, sea 1, wave 6: today's balance and the five felt-lean arms, 48 rides | 130,280 of 130,280 rows the same, in 18 files |
| One shared paddle-in and the copies, against a paddle-in each (wave 6, 8 rides) | no fall, class or length differs; the largest difference is the rounding of the short row |
| Settings that should change nothing (`empty`, `zero`, `same`, `sameK`) | the same |
| `curved.ts` with an empty table, against today, sea 1, 40 rides | 40 of 40 the same |
| `?fastRail=early` and `?entryPace=late-compress` as settings or as switches | `early`: the same. The late pace as a setting ends 3 of 8 rides differently, so it rides as the switch |

A design is read on a recorded sea only after `zero` has equalled today's rides there.

## What it costs [M]

On wave 6, 80 rides of ten designs took 150 s on one process, about 1.9 s a ride. The sea itself took 0.3 s. In the live bench the same ten designs would have
needed the sea first, about 12 minutes. A recorded sea takes 5 to 9 GB, so they stay in the scratch folder and are never committed.

## Use

```
REC_SEA=<folder> ...            the felt-lean round's job line, once a sea (about 20 minutes)
RIDE_SEA=<folder> SLIM=on FORK=on POL=<policies.json> VARIANTS="B/T1=&fastRail=on&pol=B&only=TT@1,8;..."
tools/same.py    <live> <replayed> ...       full rows compared as text
tools/rides.py   <root> <control> <arms> <seeds>     the felt-lean round's lines, from the short rows
tools/rides.py   same <full>/<arm> <short>/<arm> <seeds>
tools/score.py   <root> <control> <arms|all> <seeds>  falls, turn and speed, always apart
tools/wobble.py  <seeds> <root>/<arm> ...   the nose's swing in the 2 s turn
tools/stance.py  <root> <control> <arms> <seeds>   the normal stance, Crouch and straight rides (groups N, K, S)
tools/quick.py   <seeds> <root>/<control> <root>/<arm> ...   how quickly the 1 s turn starts, and the wrong-way swing
tools/slope.py   seconds|ride|late ...        what pushes a rider over late in a ride, from `pulse.ts`'s whole rides
tools/unseen.py  <root> <control> <arms> <seeds>     SEARCH.md section 19's lines, met or missed, for one stance's rides
tools/space.py   screen <out.json>           the settings of SEARCH.md's screen and the registered designs
```

## What it is for

The designs and the lines they are judged by were written down before any ride: [SEARCH.md](SEARCH.md). The bench finds the designs worth building.
A design still has to be built as a switch, ride live seas nothing here has read, and pass the stability report before Vicente rides it.
