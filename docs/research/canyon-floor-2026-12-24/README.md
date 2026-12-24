# The straight map's floor where the surfer stands up (2026-12-24)

The surfer track found on Medium that the straight wave (`?canyonLine=reef`) is flatter where the surfer stands up than on
the older map, and that nearly all early falls come on its flattest waves (`docs/research/stability/first-turn-new-waves/`
on `claude/stand-depth`, 24104d430: of nine seas, 11 of 53 surfers from the owner's start down before 2.5 s, 32 of 60 on a
front under 16 degrees, 5 of 105 on a steeper one). They call the flat front "a sign and not shown to be a cause". The map's
own design is in `docs/research/canyon-reef-2026-12-23/` on `claude/canyon-reef`.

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
  steepens the start more than the stand and costs more height; a longer climb to 180 m out (`climb40`, `climb60`) is steep
  only after the stand; the edge at 195 m with 1:25 outside (`edge195`) is flatter at the cue.

**Corrections.** The first word on this gave 7 % less height at 150 m, from three seas; over nine it is 3.6 %. A wave was
also thought to be about 7 % slower over the shallower floor (worked out); measured, it takes 0.14 s longer over 18.5 s.

**What the strip cannot say:** anything along the beach (the straight line, the white's run, the reef), and how it rides.
