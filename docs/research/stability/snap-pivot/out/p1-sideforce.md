# The water's force across the board, by part (3.9s phase 1, from 3.9r's flat-water rows)

Every attached standing step of the flat-water rows given (D1 and the what-ifs): 22986 steps, the board as the game had it, the rider on. Forces across the board are divided by ½ρV² (so the cells are areas, m², and speeds can be pooled); medians over the bin's steps. Multiply by ½ρV²/weight for the share of the weight: 0.0611 per m² at 9.4 m/s, 0.0339 at 7.0, 0.0173 at 5.0.

## 1. By slip, the board near flat (the rail under 6°)

The force toward the inside of the slide. The last column is the fin law alone at the bin's middle, on a flat board (`finlaw.py`): the sketch's and the advisor's tables are that law.

| slip ° | steps | speed m/s | nose up ° | fins | hull (pressure and buoyancy) | rail faces | the rest | all the water | the fin law alone |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0–1 | 11030 | 8.5 | 5.7 | 0.0000 | 0.0000 | 0.0000 | 0.0000 | 0.0000 | 0.0005 |
| 1–2 | 1255 | 7.0 | 8.7 | 0.0006 | 0.0002 | 0.0001 | 0.0000 | 0.0005 | 0.0015 |
| 2–4 | 865 | 7.0 | 8.5 | 0.0009 | 0.0000 | 0.0001 | 0.0000 | 0.0009 | 0.0030 |
| 4–7 | 360 | 7.0 | 13.2 | 0.0015 | -0.0003 | 0.0002 | 0.0001 | 0.0010 | 0.0054 |
| 7–12 | 82 | 6.6 | 11.4 | -0.0008 | -0.0004 | 0.0001 | -0.0000 | -0.0022 | 0.0092 |
| 12–18 | 48 | 6.0 | 16.0 | -0.0003 | 0.0003 | 0.0003 | 0.0001 | 0.0012 | 0.0123 |
| 18–30 | 39 | 5.3 | 18.1 | 0.0100 | 0.0006 | 0.0010 | 0.0003 | 0.0111 | 0.0104 |
| 30–90 | 0 | too few | | | | | | | |

## 2. By rail, the slip under 3°: the hull's side force against W tan(rail)

The force toward the low rail, as a share of the load times the rider-and-board's weight times tan(rail): 1.00 is a hull that carries the whole load on its banked bottom. Medians; the load is the leg's (`ld`).

| rail ° | speed under 6.5 m/s: steps | hull | all the water | 6.5–8.5 m/s: steps | hull | all the water | over 8.5 m/s: steps | hull | all the water |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 5–10 | 797 | 0.80 | 0.84 | 1448 | 0.85 | 0.78 | 773 | 0.87 | 0.77 |
| 10–20 | 988 | 0.76 | 0.80 | 759 | 0.86 | 0.82 | 707 | 0.86 | 0.89 |
| 20–30 | 351 | 0.69 | 0.74 | 186 | 0.85 | 0.67 | 269 | 0.85 | 0.82 |
| 30–40 | 275 | 0.66 | 0.66 | 41 | 0.67 | 0.59 | 40 | 0.74 | 0.73 |
| 40–60 | 164 | 0.58 | 0.56 | 73 | 0.63 | 0.52 | 6 | 0.65 | 0.39 |

## 3. Where each part acts along the board

The pooled lever of each part: its summed yaw moment about the board's centre of mass over its summed force across the board, in metres from the tail (the board's centre of mass is 0.833 m from the tail). Steps with the rail over 10° and the slip under 3° (the carve), and steps with the rail under 6° and the slip over 2° (the flat slide). Blank where the part's summed force is under 5 % of the whole.

| steps | n | fins | hull | rail faces | all the water |
| --- | --- | --- | --- | --- | --- |
| the carve (rail over 10°, slip under 3°) | 3942 |  | 0.65 |  | 0.64 |
| the flat slide (rail under 6°, slip over 2°) | 1394 | 0.32 | 0.66 | 0.67 | 0.32 |

The fins stand at 0.28 m (side) and 0.09 m (centre): their centroid is 0.217 m.
