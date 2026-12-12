# The banked hull's share of the side force, against the vertical support (3.9s phase 2, from 3.9r's flat-water rows)

11210 attached standing steps with the rail over 5° and the slip under 3°, from 5 files. Medians. "old" is phase 1's share (over the leg's load along the deck); "water" is over the water's own vertical force; "legs" is over the rider's vertical load times the rider and board's weight.

**under 6.5 m/s**

| rail ° | steps | old | water | legs | pressure alone | all the water over the water's vertical × tan(rail) | the water's vertical force (W) | the rider's vertical load | `ld` (along the deck) | `ld` × cos(rail) | buoyancy's part of the vertical |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 5–10 | 1365 | 0.79 | 0.81 | 0.81 | 0.98 | 0.86 | 0.98 | 0.98 | 1.01 | 1.00 | 0.16 |
| 10–20 | 1658 | 0.76 | 0.80 | 0.80 | 0.98 | 0.84 | 0.96 | 0.96 | 1.01 | 0.98 | 0.16 |
| 20–30 | 583 | 0.71 | 0.77 | 0.78 | 0.98 | 0.80 | 0.92 | 0.92 | 0.99 | 0.90 | 0.16 |
| 30–40 | 411 | 0.66 | 0.75 | 0.75 | 0.97 | 0.75 | 0.86 | 0.85 | 0.98 | 0.80 | 0.17 |
| 40–60 | 273 | 0.59 | 0.73 | 0.74 | 0.97 | 0.71 | 0.63 | 0.63 | 0.79 | 0.56 | 0.21 |

**6.5–8.5 m/s**

| rail ° | steps | old | water | legs | pressure alone | all the water over the water's vertical × tan(rail) | the water's vertical force (W) | the rider's vertical load | `ld` (along the deck) | `ld` × cos(rail) | buoyancy's part of the vertical |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 5–10 | 2228 | 0.85 | 0.88 | 0.88 | 0.99 | 0.84 | 1.00 | 1.00 | 1.03 | 1.02 | 0.12 |
| 10–20 | 1327 | 0.84 | 0.87 | 0.87 | 0.99 | 0.84 | 1.05 | 1.06 | 1.10 | 1.07 | 0.11 |
| 20–30 | 336 | 0.83 | 0.90 | 0.90 | 1.00 | 0.83 | 0.98 | 0.99 | 1.08 | 0.99 | 0.11 |
| 30–40 | 82 | 0.72 | 0.86 | 0.85 | 0.97 | 0.73 | 0.88 | 0.87 | 1.00 | 0.81 | 0.10 |
| 40–60 | 96 | 0.62 | 0.74 | 0.74 | 0.96 | 0.67 | 0.62 | 0.63 | 0.73 | 0.51 | 0.14 |

**over 8.5 m/s**

| rail ° | steps | old | water | legs | pressure alone | all the water over the water's vertical × tan(rail) | the water's vertical force (W) | the rider's vertical load | `ld` (along the deck) | `ld` × cos(rail) | buoyancy's part of the vertical |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 5–10 | 1329 | 0.87 | 0.90 | 0.90 | 0.97 | 0.81 | 1.00 | 1.00 | 1.02 | 1.02 | 0.10 |
| 10–20 | 967 | 0.85 | 0.89 | 0.89 | 0.98 | 0.92 | 1.07 | 1.07 | 1.13 | 1.09 | 0.08 |
| 20–30 | 383 | 0.83 | 0.90 | 0.90 | 0.99 | 0.89 | 1.09 | 1.10 | 1.22 | 1.11 | 0.08 |
| 30–40 | 72 | 0.74 | 0.86 | 0.86 | 0.98 | 0.83 | 1.05 | 1.05 | 1.23 | 1.02 | 0.07 |
| 40–60 | 6 | 0.65 | 0.68 | 0.70 | 0.92 | 0.43 | 0.55 | 0.52 | 0.59 | 0.38 | 0.09 |

**By file** (the share over the water's vertical force, all speeds, rail 10–40°)

| file | steps | water | legs |
| --- | --- | --- | --- |
| d1.jsonl | 2070 | 0.83 | 0.83 |
| x.jsonl | 1246 | 0.89 | 0.89 |
| x2.jsonl | 183 | 0.91 | 0.91 |
| x3.jsonl | 117 | 0.87 | 0.87 |
| d1b.jsonl | 2203 | 0.84 | 0.84 |

**Finer bins, for the law's table** (the share over the rider's vertical load × W × tan(rail); under 6.5 m/s / 6.5 m/s and over)

| rail ° | steps | legs | water |
| --- | --- | --- | --- |
| 5–10 | 1365 / 3557 | 0.81 / 0.88 | 0.81 / 0.88 |
| 10–15 | 995 / 1459 | 0.80 / 0.87 | 0.80 / 0.87 |
| 15–20 | 663 / 835 | 0.80 / 0.89 | 0.81 / 0.89 |
| 20–25 | 343 / 524 | 0.78 / 0.91 | 0.78 / 0.91 |
| 25–30 | 240 / 195 | 0.76 / 0.87 | 0.76 / 0.87 |
| 30–35 | 199 / 100 | 0.76 / 0.86 | 0.76 / 0.86 |
| 35–40 | 212 / 54 | 0.75 / 0.85 | 0.74 / 0.86 |
| 40–45 | 123 / 42 | 0.74 / 0.76 | 0.74 / 0.76 |
| 45–60 | 150 / 60 | 0.73 / 0.73 | 0.72 / 0.72 |
