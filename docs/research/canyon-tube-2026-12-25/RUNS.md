# Does the Canyon's reef throw a tube? The runs of 25 December 2026

Flat slices of water and air (Basilisk, two fluids, the same solver settings as `tools/basilisk/periodic.c`) over the Canyon's own floor line, on the way of the wave (Big, x -14). Computed, not measured in a tank. One wave per run.

**Answer:** on today's floor there is no tube worth the name at the height of the drawn wave (2.2 m): the wave is too high for the water before the step and its top crumbles too early. With the approach held at 3.1 m up to the step (at most 0.3 m deeper than today, the reef itself unchanged) the same wave arrives whole and throws a clean tube of 1.49 x 0.59 m. That is a tube to see; a folded surfer does not fit in it upright, only leaning about 10 degrees into the wave. With 1.4 m of water over the reef instead of 1.7 m a wave of the same height throws 1.87 x 0.71 m, and the folded surfer fits upright for 0.52 s. The rules were written before each set of runs and are in `DECIDES.txt`; the outlines are in `pictures/` (`tube-sheet.png` first); all numbers are in `results.json`.

## The floor and the wave

- Today's floor (`floor_today.txt`): 3.11 m of water 63 m before the reef's top, nearly flat to 2.79 m, a step up at 0.14 (1:7.1 along the wave's way) to 1.70 m, 13 m of reef top, down again at 0.125 to 2.6 m.
- The wave starts as the exact steady single wave on 3.11 m (`solitary.py`), with its water moving at every depth. The sea before it is 0.25 m low, as recorded in the game (0.2 to 0.3 m).
- Heights are crest over the low water ahead, at the moment the front stands upright.

## Today's floor: two full runs (cells 3.6 cm)

| | drawn wave (f22) | smaller wave (f17) |
|---|---|---|
| height when upright | 2.29 m | 1.66 m |
| hollow just before landing, long x short | 0.90 x 0.20 m | 0.43 x 0.20 m |
| lip | 0.18 m | 0.19 m |
| tilt | 26 degrees | 67 degrees |

The drawn wave is too high for the water before the step: 2.17 m in 2.59 m, 0.84 of the depth, where a steady wave ends at 0.83. Its top crumbles on the step; the hollow in the table belongs to a second, small lip low on the face. With 0.4 m/s of water running back off the reef (f22back) it breaks earlier still.

## The scouts (cells 7.3 cm: a trend between floors, not sizes)

| run | floor | upright | hollow | area over height squared |
|---|---|---|---|---|
| e14 | today | 1.79 m | 0.70 x 0.39 m | 0.048 |
| e16 | today | 1.93 m | 1.02 x 0.53 m | 0.076 |
| e18 | today | 2.07 m | 1.41 x 0.57 m | 0.114 |
| d36 | 3.6 m of water before the step | 2.19 m | 1.57 x 0.64 m | 0.135 |
| d44 | 4.4 m of water before the step | 2.28 m | 1.68 x 0.68 m | 0.145 |

Deeper water before the step lets the 2.2 m wave arrive whole, but its hollow stays on today's line for its height: a bigger wave, not a hollower one. By the rule written before, not worth a full run.

## The same wave on four floors

A higher top: the step goes on at its slope, the top keeps its length and moves in by 2.1 or 3.6 m.

| run | floor | cells | upright | hollow | area over height squared | lip | room for the folded surfer |
|---|---|---|---|---|---|---|---|
| f22 (a00 coarse) | A: today | 3.6 cm | 2.29 m | crumbles first; 0.90 x 0.20 m | 0.013 | 0.18 m | none |
| b31 full | B: 3.1 m of water up to the step, 1.7 m over the reef | 3.6 cm | 2.08 m | 1.49 x 0.59 m | 0.130 | 0.31 m | none upright; 0.48 s leaning 10 degrees into the wave |
| c14h full | C: as B, 1.4 m over the reef; a higher start, 2.17 m | 3.6 cm | 2.11 m | 1.87 x 0.71 m | 0.195 | 0.43 m | 0.52 s |
| b31 | B | 7.3 cm | 2.11 m | 1.52 x 0.59 m | 0.123 | 0.31 m | 0.19 s |
| c14 | C | 7.3 cm | 2.00 m | 1.69 x 0.61 m | 0.172 | 0.37 m | 0.29 s |
| d12 | D: as B, 1.2 m over the reef | 7.3 cm | 1.91 m | 1.74 x 0.65 m | 0.204 | 0.45 m | 0.26 s |

A shallower top makes the hollow bigger for the height, but the wave stands lower on it and its lip is thicker. The coarse cells gave the right hollow on B and 5 cm too much room for the surfer. B's shape scaled up holds the surfer upright for 0.3 s from a wave of about 2.3 m.

The full run of C started higher (2.17 m instead of 1.985) so that it stands as high as B's wave does. It is not B's wave on another reef: from the same start a wave stands about 0.10 m lower on C.

## Does the folded surfer fit?

Body 0.89 m high, of which 0.10 m is hair. It holds when there are 0 cm or more to spare for 0.3 s without a break.

| floor, wave | pose | held | most room |
|---|---|---|---|
| B, 2.08 m | upright, as it is | 0.06 s | 1 cm |
| B | upright, head 5 / 10 / 15 cm lower | 0.13 / 0.55 / 0.55 s | 6 / 9 / 13 cm |
| B | 5 degrees into the wave, as it is | 0.29 s | 7 cm |
| B | 10 degrees into the wave, as it is | 0.48 s | 14 cm |
| C, 2.11 m | upright, as it is | 0.61 s (0.52 s by the stricter rule 8) | 17 cm (14) |
| C | 10 degrees into the wave, as it is | 0.65 s | 26 cm |

This is the free test (rule 15 in `DECIDES.txt`: the run's own outlines, place, turn and tilt free). Rule 8, written first, allows no lean toward the wall and lies on a recorded crest line with a kink in it: by it B holds nobody. An earlier note here said "1 cm short at best" for B; that was rule 8's number and holds only without the lean. Whether the game's surfer can hold a 10 degree lean in there has not been tried.

**Of the ten recorded big waves** (2.14, 2.07, then 1.84 to 1.29 m beside the white), counted by height with the run's shape scaled: C holds the surfer from about 1.97 m, so 2 of 10; B with the lean also 2 of 10, upright 0 of 10; today's reef 0 of 10. If the waves stand 0.10 m lower on C, the two best are 2.04 and 1.97 m and still pass, the second just.

## Limits

- One flat slice and one single wave: nothing about the shape along the wave, about the wave before, or about how fast the tube shuts (a flat run traps the air).
- "The same wave" on a deeper approach means the same crest height at the start; that wave is also broader and carries more water.
- The wave recorded in the game stands at 0.96 to 1.02 of the depth on the approach, more than real water holds, and is 9 to 10 m wide at half its height where the exact wave has 5.2 to 5.5 m. Put into the run as recorded it breaks at once.

## How to run it again

Needs Basilisk (`BASILISK` = its `src` folder) and a Python 3 with numpy and Pillow (`PYTHON`). Put the files of `run/` in one folder and beside them `analysis/`: a copy of `tools/basilisk/analysis` with the `crest_track.py` of this folder in place of the repo's (it reads the floor from the run's own file). `shim/` stands in for the few functions of scipy; with a real scipy it can go.

1. `./py floors.py` writes the changed floors.
2. A scout: `FLOOR=$PWD/floor31.txt ./py setup2.py NAME 11 scout 1.985`, then `zsh escouts.sh NAME`. About 9 minutes on one core. Without `FLOOR` it is today's floor.
3. A full run: `zsh full2.sh NAME 1.985 12 13 23.5 22 40` (coarse until the time 13, then fine cells between x 22 and 40); floor B's was `FLOOR=$PWD/floor31.txt zsh full2.sh b31 1.985 12 13.5 24 23 40`, floor C's `FLOOR=$PWD/floor31t14.txt zsh full2.sh c14h 2.17 12 13 23.5 22 40`. About 75 minutes on one core.
4. `./py collect.py` gathers the numbers, `./py strip.py RUN_FOLDER OUT.png T0 T1 COUNT SCALE` draws the outlines.

`fit/` holds the two tests of the folded surfer in a run's hollow (`fitruns.py` rule 8, `rawfit.py` the free test, `bodies.txt` its rows for floor B) and `sheet3.py`, which draws the sheet. It also needs the recorded wave and the points of the surfer's body, which are not saved here.
