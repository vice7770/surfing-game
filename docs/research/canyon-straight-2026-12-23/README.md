# The Canyon's straight map with one slanted reef (`?canyonLine=reef`)

Off by default. The design is the water-physics advisor's (`docs/research/canyon-reef-2026-12-23/DESIGN.md` on `claude/canyon-reef`), built mirrored: the wave runs to a surfer's right, toward -x. Without the switch the game's sea is today's.

What the switch brings, all together:

- **The floor** (`CANYON_TERRACE` in `src/wave/Bathymetry.ts`): the same all along the beach, except one reef that lies slanted across it, 150 m out at x +55 and 60 m out at x -45. No sandbars, no channel, no bowl.
- **The swell:** nearly one direction (`spreading` 6000).
- **Where it breaks** (`CanyonRun` in `src/wave/CanyonHold.ts`): each wave starts in one patch at x +126 to +144, about 207 m out, and its white runs along it toward -x. Past x -60 nothing breaks but the shore break: the way out.
- **The solver's step** (`sharpCrests`): the water's faces across shore to third order, so a wave that waits keeps its top.

![From above, today beside new](A-above.jpg)

The picture is worked out by the game's own water on the processor and coloured by `probe/above.py`; it is not the game's renderer. "Today" ran on 2 m columns, "new" on 1 m columns.

## What the waves of a set do

`probe/parts.py`, 1 m columns, 50 s of sea after the spin-up. Heights are measured where the surfer waits, 195 to 225 m out, before the wave turns white. The beach part is x +144 to +55, the reef x +55 to -45.

| Sea | Wave | Height | White ran | Pace along the wave | On the beach part | On the reef |
|---|---|---|---|---|---|---|
| Medium, seed 2 | small | 0.88 m | 105 m | 4.1 m/s | 85 m | 20 m |
| Medium, seed 1 | small | 0.94 m | 80 m | 3.0 m/s | 80 m | 0 m |
| Medium, seed 1 | middle | 1.26 m | 130 m | 5.8 m/s | 85 m | 45 m |
| Medium, seed 1 | large | 1.62 m | 120 m | 5.9 m/s | 85 m | 35 m |
| Big, seed 1 | middle | 2.21 m | 200 m | 7.1 m/s | 85 m | 100 m, and 15 m past it |
| Big, seed 1 | middle | 2.48 m | 185 m | 7.0 m/s | 80 m | 100 m, and 5 m past it |

- **A small wave's white is slower than the pace asked for.** The rule only lets a crest break, it does not make it: a low crest is not steep enough yet when its turn comes, and turns white later. It is left as the water does it. Its white reaches the beach before it has got far onto the reef.
- **Waves under about 0.7 m** (Medium) and 1.3 m (Big) did not break at the start at all in these runs, with one exception (0.66 m, 75 m at 3.9 m/s).
- **The large Big waves (3.1 m and more)** came at the end of the recording, so how far they run is not known from it.
- The seed 1 rows ran with the white asked for 0.1 m/s slower than the code now asks (`CANYON_RUN.ahead` 0.55, now 0.45); the seed 2 row has today's value.

## The graphics card against the processor

`gpu-check.html?mode=sea&against=1`, the owner's address with `canyonLine=reef`, Medium, seed 1: after the spin-up a second sea starts on the same water on the processor, each with its own rule for the white. After 20 s of breaking sea the two are at most 1.3 mm apart, 0.009 % of the waves' height taken over the whole sea, and no cell breaks in one and not in the other.

Three minutes of Big on the card alone, seed 1 (read every ten seconds): no cell went bad, the highest water was 2.9 m, the fastest flow 4.4 m/s.

Two seas only start alike if both hold the waiting waves from the first step. `CanyonRun.reset` now does that when a sea is taken over; before, the copy stepped once with nothing held and its crest 186 m out turned white along the whole beach.

## The tools in `probe/`

All read the game's own code; `rolldown <file> --platform node --format esm` makes a script of each `.ts`.

- `screen.ts` runs a sea and writes its crests and pictures (with x's sign changed, so the design's readers read it); `read.py` the bend of the lines, `rides.py` and `sum.py` the runs of the white, `parts.py` the table above, `above.py` the pictures.
- `catch.ts` and `catch.py`: does the surfer catch the wave, stand up and ride along it.
- `same.ts`: two builds compared to the bit, the sea, the start and one surfer.
- `gpu-check.html?mode=sea&spot=canyon&size=big&canyonLine=reef` runs the sea on the graphics card; `&against=1` beside the processor.
