# The straight map's floor where the surfer stands up (2026-12-24)

The surfer track found on Medium that the straight wave (`?canyonLine=reef`) is flatter where the surfer stands up than on
the older map, and that nearly all early falls come on its flattest waves (`docs/research/stability/first-turn-new-waves/`
on `claude/stand-depth`, 24104d430: of nine seas, from the owner's start 11 of 53 surfers down, or behind
the wave, within 3 s of the stand; from three starts 32 of 60 on a front under 16 degrees and 5 of 105 on a steeper one). They call the flat front "a sign and not shown to be a cause". The map's
own design is in `docs/research/canyon-reef-2026-12-23/` on `claude/canyon-reef`.

**What it costs, first.** On the reef Medium's waves are 7 % lower on the new floor (18 waves, from 18 to 1 % lower) and 2 degrees
flatter, and the white of the largest ones has 5.0 to 6.2 kW a metre there in place of 5.9 to 8.3; Practice's are 8 % lower, Small's
2 %. This works against the very steep part and the reef's tube (`claude/canyon-steep`), which is designed on today's floor.

**What it brings: it doesn't pass.** On the three seas ridden so far the surfers stand up on a steeper front, are slower from two
seconds on and fall sooner. The switch stays off ([the rides](#the-rides-medium-seas-1-to-3)).

## The strip (measured before anything was built)

A strip of the map's sea 48 m wide, without the reef (`strip/strip.ts`, 12 columns of 4 m, 1 m rows at the stand), the
Canyon's swell as in the game (`strip/address.txt`), 100 s a sea. The floor is the same all along the strip and so is the
swell, near enough, so a wave is one line of numbers: its height, its front (the steepest metre) and its white, at 14
distances from the beach. "Held back" means no cell may break, as the map does it seaward of the white's line; "the start
patch open" means cells may break from 210 m in, as where the map starts its waves. `python3 strip/tables.py` prints both
tables from the saved waves.

**Which part of the bed.** The nearly level floor just inside the terrace's outer edge. The bed climbs 1:25 to 2.6 m at 215 m
out, then about 1:180. A front steepens while the bed climbs and stops where the climb ends, so the surfer, who stands up at
about 195 m, gets a wave that is no longer building.

**The floor that gives the slope back** (`edge195b` in the strip): 1:40 up to 2.1 m deep at 195 m out; 1.7 m at 50 m out as today.

Medium, held back, seas 1 to 9, the 35 waves of 1.2 m or more that are on both floors, today → new:

| m out | 215 (start) | 206 (cue) | 195 (stand) | 185 | 171 (3 s later) | 150 (reef begins) | 110 |
|---|---|---|---|---|---|---|---|
| Still water, m | 2.66 → 2.61 | 2.55 → 2.39 | 2.49 → 2.14 | 2.44 → 2.07 | 2.36 → 2.04 | 2.25 → 1.98 | 2.03 → 1.87 |
| Front, middle, degrees | 17.4 → 17.1 | 17.9 → 19.0 | 18.5 → 21.1 | 17.7 → 20.3 | 17.3 → 20.0 | 17.9 → 18.7 | 17.0 → 18.3 |
| The same wave, degrees (s.e.) | −0.1 (0.2) | +0.5 (0.3) | +2.6 (0.2) | +2.9 (0.3) | +2.2 (0.3) | +0.6 (0.4) | +0.4 (0.5) |
| Waves under 16 degrees | 15 → 11 | 10 → 5 | 11 → 3 | 12 → 1 | 12 → 6 | 13 → 13 | 12 → 10 |
| Height (s.e.) | +0.8 % (1.0) | +0.8 % (1.5) | −0.3 % (0.8) | +0.4 % (1.2) | −1.2 % (0.9) | −3.6 % (1.2) | −7.1 % (2.0) |

Medium, the start patch open, seas 1 to 4, 15 waves, today → new:

| m out | 206 | 195 | 185 | 171 | 150 | 110 |
|---|---|---|---|---|---|---|
| The white's strength, 0 to 1, middle | 0.72 → 0.83 | 0.64 → 0.84 | 0.63 → 0.85 | 0.64 → 0.72 | 0.52 → 0.46 | 0.53 → 0.54 |
| Height (s.e.) | −0.6 % (1.0) | −1.6 % (0.8) | −3.8 % (1.2) | −5.9 % (1.6) | −4.9 % (1.3) | −9.4 % (1.3) |

The white starts in the same place (middle 212 m out today, 211 on the new floor). One weak wave that broke only at 132 m
today breaks at 204 m on the new floor.

- **Practice** (seas 1 to 3, 15 waves): the front at the stand 19.3 → 21.7 degrees, height at 150 m −5.5 % (s.e. 1.5).
- **Small** (seas 1 to 3, 13 waves): 11.3 → 13.5 degrees, 8 of 13 still under 16; height at 150 m −0.9 % (1.6).
- **Keeping the depth of 2.0 m at 50 m out** (`level`) gives the same front and does not keep the height (150 m: −3.0 %,
  s.e. about 1). Dropped.
- **The other floors tried** (seas 1 to 3; in `strip/strip.ts`): only shallower at the same edge (`shallow23`, `shallow20`)
  is steepest at the start and gives most of it back by the stand, and the shallower of the two costs 16 % of the height at
  150 m; a longer climb to 180 m out (`climb40`, `climb60`) is steep
  only after the stand; the edge at 195 m with 1:25 outside (`edge195`) is flatter at the cue.

**Corrections.** The first word on this gave 7 % less height at 150 m, from three seas; over nine it is 3.6 %. A wave was
also thought to be about 7 % slower over the shallower floor (worked out); measured, it takes 0.14 s longer over 18.5 s.

**What the strip cannot say:** anything along the beach (the straight line, the white's run, the reef), and how it rides.

## The switch

`?canyonFloor=climb`, off by default, read only beside `?canyonLine=reef` (`SurfZoneConfig.canyonFloor`, `CANYON_TERRACE.climb`,
`canyonFloorSwitch`). The terrace's outer edge, its depth there and the slope outside it are pairs now, [Practice to Medium,
Big]. Big's of the climbing floor are today's, so Big's bed is the same to the bit with the switch, and every bed is the same
to the bit without it. The reef, the white's line, the start patch, the starts and the onset are untouched. Online rooms
always run the default.

**Before this floor is joined with the very steep part** (`claude/canyon-steep`): that part is designed and measured on today's
floor (its `CANYON_TERRACE` still has 2.6 m at 215 m out at 31071d6ff). On the climbing one the wave that reaches the reef is
lower, so its builder has to know and measure it again first.

## The whole map (measured, before any ride)

`map/screen.ts` runs the game's own sea without the page and writes every crest on 79 columns along the beach twice a second,
to 100 s; `FLOOR=climb` is the switch. Medium seas 1 to 3, Practice sea 1, Small sea 1, both floors. The straight map's own
measures (`map/read.py`, `edge.py`, `rides.py`) are taken over from `claude/canyon-straight`; `compare.py`, `white.py` and
`reef.py` set the two floors side by side. Middle values, today → new:

| | Medium 1 | Medium 2 | Medium 3 | Practice 1 | Small 1 |
|---|---|---|---|---|---|
| Bend of a whole wave 200 m out, m (nine in ten under) | 2 → 2 (3 → 4) | 3 → 4 (6 → 7) | 3 → 4 (6 → 8) | 1 → 2 (3 → 10) | 1 → 1 (4 → 4) |
| Bend 100 m out | 6 → 6 (8 → 10) | 6 → 6 (11 → 13) | 7 → 7 (12 → 13) | 5 → 6 (17 → 17) | 7 → 8 (11 → 11) |
| Bend 60 m out | 8 → 7 (13 → 12) | 8 → 8 (14 → 18) | 9 → 9 (15 → 14) | 8 → 8 (18 → 18) | 8 → 8 (11 → 11) |
| Where the white starts, m out: x 110 to 160 (start patch) | 200 → 200 | 206 → 206 | 200 → 202 | 202 → 200 | 192 → 198 |
| x 30 to 59 (before the reef) | 134 → 136 | 136 → 139 | 134 → 134 | 134 → 131 | 134 → 134 |
| Front 200 to 190 m out, degrees: x 110 to 160 | 12.8 → 14.7 | 11.9 → 14.9 | 12.6 → 14.3 | 12.9 → 14.2 | 11.7 → 11.9 |
| x 60 to 94 | 15.2 → 17.3 | 20.2 → 22.5 | 18.2 → 20.0 | 19.9 → 21.5 | 12.1 → 15.8 |
| Waves that count and meet the reef | 4 of 4 → 4 of 4 | 1 of 1 → 1 of 1 | 3 of 3 → 3 of 3 | 2 of 2 → 2 of 2 | 1 of 1 → 3 of 3 |
| Energy 150 m out, kW a metre | 10.4 → 8.5 | 6.2 → 5.3 | 6.8 → 6.0 | 8.4 → 6.3 | 4.2 → 3.7 |

- **The line** is as straight as today, within the metre or two the measure itself has. Practice's 10 m at 200 m out is one
  small wave (0.4 m) that bends 17 to 18 m on both floors and happens to be counted at two more moments on the new one.
- **The white** starts at the same places and runs one way, down the same line. White that shows ahead of a wave's own white
  comes on neither floor for waves of 1.2 m and more. On weaker ones a patch shows at x 60, where the reef begins, on both floors:
  four waves for up to 3 s today and none longer than 1.5 s on the new floor in Small, one for 0.5 s today in Medium, one
  for 1 s on the new floor in Practice.
- **The reef gets a lower wave.** Over the reef (x 55 to −45), 18 Medium waves of 0.9 m and more there: 7 % lower (from 18 to
  1), the front 20 → 18 degrees, the steepest 24 → 23. Practice (4 waves): 8 % lower, 24 → 22 degrees. Small (4): 2 % lower,
  the front the same. The white of Medium's largest waves (1.5 m and more) works with 5.0 to 6.2 kW a metre on the reef in place of 5.9 to
  8.3. The taller the wave, the more it loses: the shallower floor takes its share before the reef.
- **The white behind the run** (x 100 to 150, tall waves, Medium seas 1 to 3) is stronger 180 to 160 m out (power 5.7, 5.3, 1.2 →
  5.8, 5.8, 2.2 kW a metre) and weaker 80 to 60 m out (2.0, 4.0, 0.9 → 1.4, 2.5, 0.5). In the page the thick white is drawn in blocks
  and has gaps where the white is weak, on both floors. On the third wave from outside, 60 to 95 m out, the thick white is missing over a longer
  stretch on the new floor in all three pictures from above (page seconds 238.3, 263.1, 273.7; read by eye: about 50, 60 and 0 m today,
  80, 80 and 10 m new).
- **Why the thick white ends square** (worked out from the recordings, not read from the rollers): each 1 m column has its own
  roller, born at a bore number of 1.45 and let go after 0.2 s under 1.3 (`ROLLER_DEFAULTS` in `src/wave/SpillingRoller.ts`). In 5 of 7
  gaps the bore number behind the run is lowest just there (1.27 to 1.42); the white's strength and power are not. On the new floor it
  is lower near the beach, which makes those gaps longer. Two gaps (one of them today's, x 84 to 100 at 263.1 s) are not explained by it.
- **A dark streak on the wave's front** in one picture along the wave (new floor, page second 271.9) is the shadow of the player's own
  waiting surfer, whom the wave is just lifting; half a second later they are over the top and it is gone. Under today's floor they are
  in none of the four pictures from 271.4 to 273.0 s; not checked why.

## What the rides have to show (written before any ride)

`rides/turn.ts` is the surfer track's bench, taken over unchanged: Medium, seas 1 to 9, both floors in the same program, the
same surfers in the same order (`along`, `straight`, `check`, `quick`, `quickfree`, `pump`, `pumpstraight`), from the owner's
start and 6 m to each side of it. `along` from the owner's start is the surfer of the 11 of 53.

- **Is the flat front the cause?** Counted with `along` from the three starts; early is down, or the crest more than 2 m
  past, less than 3 s after the stand (before 2.5 s is counted beside it). If flat fronts were all there is to it, their own
  shares (32 of 60, 5 of 105) and the strip's fronts (3 of 36 waves under 16 degrees) give about 9 % early in place of 22 %.
  - *Yes*, if fronts under 16 degrees at the stand at least halve and the early falls come down to 60 % of today's or less.
  - *Only a sign*, if fronts under 16 degrees at least halve and more than 80 % of the early falls are still there. Then the
    floor stays off and this ends.
  - Between the two, or if the fronts don't halve: said as it is, no claim.
- **By wave as well as by ride:** the surfers of one wave share its fate, so every count is also given in waves, and wave by wave
  the two floors stand side by side: how much steeper the front is at the stand, and whether the ride lasts longer. If the early
  falls don't drop on the waves whose front got steeper, this ends there; no second floor is tried.
- **What it must not cost,** all hands together, three starts: no more surfers down or behind the wave by 5 s; no more falls
  in white water (white under the board in the last half second) than three above today's; no fewer turns (the nose 45 degrees round
  within 3 s of the stick, and still up half a second later); the speed 2 s after the stand no more than 0.3 m/s lower.
- **Practice and Small** ride seas 1 to 3 on both floors with the same hands. If either has more surfers down by 5 s, only
  Medium gets the floor.

## The rides, Medium, seas 1 to 3

Six of the thirty rides, judged by the lines above (`rides/count.py`, unchanged since before the first ride; `rides/same.py` was
written afterwards). Seas 4 to 9, Practice and Small were still to be ridden when this was written. Today's rides are the surfer
track's own to the last digit (179 of 179 surfers).

| All hands, three starts | Today → new | The line |
|---|---|---|
| Down or behind the wave by 5 s | 165 of 282 (59 %) → 173 of 252 (69 %) | no more than today: **missed** |
| Of these in white water | 49 → 117 | at most 3 more: **missed** |
| Turned 45 degrees and still up | 165 of 282 → 168 of 252 | held |
| Speed 2 s after the stand | 7.44 → 7.58 m/s | held (on the same waves it is lower, below) |
| Fronts under 16 degrees at the stand (`along`) | 26 of 47 → 6 of 42 | at least halved |
| Early falls, within 3 s (`along`; before 2.5 s) | 11 of 47 → 1 of 42 (7 → 0) | under 60 % of today's |

**The early falls don't show that the flat front is the cause,** though both lines for "yes" are met. Eight of the eleven are on
waves nobody stands up on with the new floor: one very weak wave, and surfers who missed their own wave and stood up on the next.

**The twelve waves ridden on both floors,** the same surfers:

| | Today → new |
|---|---|
| `along`, 35 surfers: early | 3 → 1 |
| down by 5 s | 23 → 32 |
| the four hands that turn, 140 surfers: early | 18 → 11 |
| down by 5 s; of these in white water | 92 → 131; 42 → 85 |
| straight on, 70 surfers: down by 5 s; in white water | 9 → 15; 0 → 12 |

- **Steeper front, shorter ride.** On the five waves whose front got at least 2 degrees steeper (15.4 → 18.6), nobody with `along`
  fell early on either floor, and the ride got shorter, 5.0 → 4.4 s (longer on 1 wave, shorter on 4). Over all twelve waves the
  steeper the front became, the shorter the ride (rank −0.47).
- **Slower after two seconds.** `along`, the same waves: +0.45 m/s half a second after the stand, −0.30 after 2 s (lower on 11 of 12
  waves), −0.84 after 3 s, with the nose 13 degrees further round. Going straight on it is −0.68 after 3 s, so it is not the turn.
  The wave itself is 0.1 to 0.2 m/s slower there and, on the map, lower. That the lower, slower wave behind the climb takes the speed is likely and
  not shown.
- **By wave:** down before 3 s among the four hands on 3 waves today and 3 on the new floor.

**Why three seas are enough to stop.** White water would have to take about 65 fewer surfers than today over the six seas left, and it
took 49 today in these three. Whether the flat front is the cause stays open; more rides on this floor would not settle it either, as
the waves it makes steeper are not the ones the surfers fall on early.

**A lead for the surfer track,** from its own nine seas on Medium (`along`, three starts; `ends.jsonl.gz`, `ends-7-9.jsonl.gz`): a surfer
who stands up more than 15 s after being placed is on the wave after their own. On the straight map 29 of 165 were, and 20 of those
fell early; on their own wave 17 of 136 did. On the older map it was 0 of 11 and 3 of 101. So over half of the straight map's early
falls (20 of 37) are surfers who missed their wave and stood up on the next one.
