# The Canyon's straight map with one slanted reef (`?canyonLine=reef`)

Off by default. The design is the water-physics advisor's (`docs/research/canyon-reef-2026-12-23/DESIGN.md` on `claude/canyon-reef`), built mirrored: the wave runs to a surfer's right, toward -x. Without the switch the game's sea is today's.

What the switch brings, all together:

- **The floor** (`CANYON_TERRACE` in `src/wave/Bathymetry.ts`): the same all along the beach, except one reef that lies slanted across it, 150 m out at x +55 and 60 m out at x -45. No sandbars, no channel, no bowl.
- **The swell:** nearly one direction (`spreading` 6000).
- **Where it breaks** (`CanyonRun` in `src/wave/CanyonHold.ts`): over one line on the map (`canyonRunLineZ`). It goes straight from the start patch (x +126 to +144, 210 m out) to the reef's corner and on along the reef's edge, 6 m over it on Practice and Medium and 10 m on Big. Seaward of the line no wave may break, shoreward of it any wave may, so a straight wave turns white from one end to the other. Past x -60 nothing breaks but the shore break: the way out.
- **The solver's step** (`sharpCrests`): the water's faces across shore to third order, so a wave that waits keeps its top.

![From above, today beside new](A-above.jpg)

The picture is worked out by the game's own water on the processor and coloured by `probe/above.py`; it is not the game's renderer. "Today" ran on 2 m columns, "new" on 1 m columns.

## Does the white meet the reef

`probe/edge.py`, 1 m columns, 50 s of sea after the spin-up, seed 1. A wave passes when its crest is 0 to 10 m over the reef's edge, as its white comes by, from x +45 to -30. A wave counts from 0.9 m of height on the reef (Medium) and 1.4 m (Big), if the recording holds it from end to end.

| Sea | Waves that count | Pass | Height on the reef | Over the edge at x 45 / 20 / 0 / -30 |
|---|---|---|---|---|
| Medium, seed 1 | 3 | 3 | 1.12 to 1.37 m | 4 to 6 / 5 / 3 to 5 / 1 to 7 m |
| Big, seed 1 | 3 | 3 | 1.85 to 2.07 m | 8 to 9 / 3 to 10 / 4 to 10 / 3 to 10 m |

The rule this replaced asked every wave for one pace (6 and 7 m/s). A smaller wave ran slower than that and was 12 to 35 m past the edge when its white came: none of the 4 waves that counted passed. It is still in the code for comparison (`canyonRun: 'clock'` in the sea's config, `RUN=clock` for `screen.ts`); no switch sets it.

The lines stay as straight as before. Bend of the whole line, middle value and nine in ten: Medium 6 and 8 m at 100 m out, 10 and 13 m at 60 m; Big 6 and 8 m, 10 and 14 m.

## What the waves of a set do

`probe/parts.py`, the same two seas, for the waves seen from the start on. Heights are measured where the surfer waits, 195 to 225 m out, before the wave turns white. The beach part is x +144 to +55, the reef x +55 to -45.

| Sea | Wave | Height | White ran | Pace along the wave | On the beach part | On the reef |
|---|---|---|---|---|---|---|
| Medium | small | 0.94 m | 105 m | 4.3 m/s | 5 m | 100 m |
| Medium | middle | 1.26 m | 100 m | 5.7 m/s | 0 m | 95 m, and 5 m past it |
| Medium | large | 1.62 m | 130 m | 6.3 m/s | 75 m | 55 m when the recording ended |
| Big | small | 1.27 m | 90 m | 6.0 m/s | 5 m | 85 m |
| Big | middle | 2.20 m | 190 m | 6.8 m/s | 75 m | 100 m, and 15 m past it |
| Big | middle | 2.47 m | 185 m | 7.3 m/s | 75 m | 100 m, and 10 m past it |

- **A small wave breaks first at the reef's corner**, not at the start patch: the line only lets a crest break, it does not make it, and on the beach part a low crest is not steep enough. It then runs along the whole reef, slower than a large one.
- **A large wave** breaks from the start patch on and runs along both parts.
- **Medium waves under 0.4 m and Big waves under 0.8 m** did not break before the shore.
- **The large Big waves (3.1 m and more)** came at the end of the recording, so how far they run is not known from it.

## The graphics card against the processor

`gpu-check.html?mode=sea&against=1`, the owner's address with `canyonLine=reef`, Medium, seed 1: after the spin-up a second sea starts on the same water on the processor, each with its own rule for the white. After 20 s of breaking sea the two are at most 1.3 mm apart, 0.009 % of the waves' height taken over the whole sea, and no cell breaks in one and not in the other. (Both this and the next run had the white by the clock, the harder case for the card: with the line the held cells never change.)

Three minutes of Big on the card alone, seed 1 (read every ten seconds): no cell went bad, the highest water was 2.9 m, the fastest flow 4.4 m/s.

Two seas only start alike if both hold the waiting waves from the first step. `CanyonRun.reset` now does that when a sea is taken over; before, the copy stepped once with nothing held and its crest 186 m out turned white along the whole beach.

## The tools in `probe/`

All read the game's own code; `rolldown <file> --platform node --format esm` makes a script of each `.ts`.

- `screen.ts` runs a sea and writes its crests and pictures (with x's sign changed, so the design's readers read it); `read.py` the bend of the lines, `rides.py` and `sum.py` the runs of the white, `edge.py` and `parts.py` the two tables above, `above.py` the pictures.
- `catch.ts` and `catch.py`: does the surfer catch the wave, stand up and ride along it.
- `same.ts`: two builds compared to the bit, the sea, the start and one surfer.
- `gpu-check.html?mode=sea&spot=canyon&size=big&canyonLine=reef` runs the sea on the graphics card; `&against=1` beside the processor.
