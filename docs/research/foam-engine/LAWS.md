# Foam made of single pieces: the laws

*The water-physics advisor (Claude Opus 5.6), 23 December 2026. Its test pictures and code are not in the repository.*

**Answer.** Your idea holds, with four corrections. I tried it on an 8 m strip on the processor, at five powers.

1. **The wave's power sets how much foam lies there, not how many pieces are drawn.** A breaking front carries a weight of foam down its own slope, and that costs exactly the power it loses. So the amount follows on every wave, from 0.5 kW to the tube's 49.
2. **The number of pieces is a matter of cover and distance:** about five layers over the foam's length. That is 2,600 a metre near the eye at 2.65 kW, 220 at 35 m. One line of 190 m takes 99,000 at 2.65 kW and 135,000 at 7.6, so make room for **131,072** (512 × 256) and, if it fills, raise the smallest size.
3. **One height for each spot is not enough close by. Four are,** at the same price: one flat grid whose four channels are four layers of height. The one-height pile tore into a floating sausage (in the test).
4. **Light the pile, not the piece.** Lit as little balls the same pieces read as gravel (in the test). Lit by the pile's slope and depth they read as torn white foam (in the test). Nothing else changed the picture so much.

It still isn't real foam: edges too crisp, no drops or mist, and I looked at stills only.

## The laws

ρ = 1025, g = 9.81. P rolling power (W/m), c pace, H height, h depth ahead, all from the door. *Sure:* **A** measured or sourced, **B** worked out from sourced laws, **C** my inference. "Test" = my strip. I opened XBeach, Wüthrich, Erinin and the coastal renderer; the other links come from our own notes.

| Law | Formula and number | Source | Sure |
| --- | --- | --- | --- |
| **How much** | | | |
| Water carried by the front | `A = P ÷ (ρ g c β)`, at most `0.35 H²`; β = 0.15 since 23 December 2026: the owner chose the thicker foam between two films (0.3 before, and still on the address as `?foamSlope=0.3`) | Roller model ([XBeach](https://xbeach.readthedocs.io/en/latest/xbeach_manual.html), eq. 36 and 43); slope 16–22° and 0.33–0.36 H² from [Martins 2018](https://purehost.bath.ac.uk/ws/files/170060912/Martins_et_al_JGR2018.pdf) (field) | A; β **B**: older models use 0.1, three times the foam |
| Foam in the mass | `F = A ÷ 0.45`: 0.06 m² at 0.5 kW, 0.33 at 2.65, 0.93 at 7.6, 2.5 in the big tube (full) | 0.45 is the engine's density; measured rollers 0.6–0.87, their loose top far less | C |
| Born each second | `V = P ÷ (0.45 ρ c²)`: 0.16 m³/s a metre at 2.65 kW. It is the price of bringing still water up to the wave's pace | same model | B; test 0.17, and 0.37 for 0.46 at 7.6 kW |
| Time in the mass | `c ÷ (gβ)` = 2.0 s by volume (tube 1.7), about 1 s for the middle piece | same | B; test 1.2 to 3.5 and 0.8 to 1.9 |
| Birth rule | each cell of the grid fills what is missing against the lens below, within 0.4 s. It corrects itself; no rate has to be tuned | test | C; held within 4 to 21 % |
| Landing | foam thrown `= 0.3 q ÷ 0.15`: 0.1 m³/s at 1.6 kW, 0.7 at 10, 2 at 31 | 0.3 is nobody's measurement | C |
| Lip's own water | what isn't thrown up starts the mass: `0.7 q ÷ 0.45` m³/s a metre, under the same limit `0.35 H²` | a plunging jet lands on the toe and becomes the first roller; it already runs at the wave's pace. Added by the births' builder at the coordinator's word, see below | C |
| Lip's energy | **the lip keeps the old reading until it has its own limit:** `1025 × strength × bore(still, still + rise)`, while the front goes by the new one (POWER.md) | on purpose, not a mistake: with the new reading the strongest lips would carry over 1 m³ of water a metre, as much as the whole roller. What the wave loses under a lip still in the air beyond that is counted (`FoamSections.aloft`). The coordinator's word, 23 December | C |
| When the foam starts | `?foamStart=`: `landing`, no foam before the lip has landed; `crest`, what the wave loses beyond the lip's share feeds the front from the first moment (`FoamSections.early`); `steep` (the default), so only on the reef's very steep strip, where the lip also lands after 0.36 √H, not 0.6 √H. There is no strip yet, so `steep` equals `landing` today. The lip lands with the game's own curl; until that reaches the metre, after 0.6 √H, with H the whole crest over the water it runs into (`FoamSections.fallsFrom`). A crest that has no wave of its own yet waits for it (`SpillingFront.lipFrom`: a wave's own crest has run at least half of a breaker's way); if none comes it settles as lace. Where a second crest between two broken waves breaks weakly before its own wave starts, the rule has no say and the fall time counts (ten metres on Medium, 0.6 to 1.5 s early). Foam that begins with the lip and not before it leaves a metre nearly bare for a moment: of 87 new such looks on two seas, the wave under 67 had nearly stopped breaking, 17 had just landed on time and pass 0.05 m³ a metre 0.2 to 0.5 s later (x 62.5: 1.0 s), 3 single ones were not traced. That is the owner's word of 11 October, no white before the spilling | the advisor's ruling ([START.md](START.md)); on ordinary waves the owner decides, with a film | B; 0.36 B |
| The game's own white before the lip | without the engine it is still there: a pale patch in the water up to 3 s before the lip (Big, seed 2, x 131, 37.5 s). `SpillingFront.holdsNext` alone would cure it; it is set only with the engine on. It changes the drawn white and nothing felt. Its price: about 770 questions a step, 0.1 ms on the processor (0.14 at most, measured on a full machine) | this round, [README](README.md); for the wave's builder | B |
| Shares | rolls: nearly all. Flies as clumps: 15 to 35 loose a metre at any time, 1 % of the pieces (test 26 to 31 at 2.65 and 7.6 kW). Drops: 10⁻⁴ of the water. Mist: landings only. Left on the water: all that rolled, `V ÷ c` thick (0.5, 3, 8 cm; stop at 12) | loose bits from four photographs (part 2c); drops [Erinin 2023](https://arxiv.org/pdf/2210.01923); fresh foam 1–12 cm (our notes) | A, A, C, B |
| Sizes | 3.5 to 35 cm (largest = 1.3 × mean depth), `N(d) ∝ d⁻³`: every doubling covers the same area | photographs: equal contrast from 1 to 64 cm (part 2c) | B |
| **Where born** | | | |
| Rolling | 0.18 of the length behind the crest to the toe. At the crest on top; lower down *inside* the pile, so nothing pops up | test | C |
| … speed over the ground | forward 1.05 to 1.3 c, up 0.12 to 0.4 c for seven in ten, 0.02 to 0.1 c for the rest | ejected drops peak at 1.5 c, at 30° and 45° ([Wüthrich 2021](https://www.cambridge.org/core/product/84559CFD248197C7B88FBF5F6B1FBFD3/core-reader), bores) | B |
| Landing | on the landing line; up `v_down` × (0 to 1), as much foam at every height, in smaller pieces the higher (see "What a landing throws"); forward 0.8 to 1.33 c, the fastest at the foot | [Erinin](https://arxiv.org/pdf/2210.01925): foot 1.2–1.33 c; the owner's picture | A |
| Thin crest | from the throw: up 1.06 √(gH), 2.5 × 10⁻⁴ of its water, as drops | the advisor's notes on the tube | B |
| **How they move** | | | |
| Speed through the pile | top 1.5 c, bottom 0.6 c as the aim; what comes out is **1.1 to 1.2 c and 0.4 to 0.65 c**; pull towards it in 0.16 s | direction known from hydraulic jumps, size **not** | C |
| Let go | in the lowest third, one in 0.3 s is caught by the water, drops to 0.05 c and comes out behind the crest | test | C |
| Unsupported | no foam under it: it falls freely. This alone makes the front tumble | gravity | A |
| Too full | runs off at `½ g ×` the pile's slope | test | C |
| Eddies | size 0.3 H, speed `(P × size ÷ (ρ ½ L H))^⅓` = 0.7 to 1.3 m/s (0.12 to 0.25 c), life 0.4 s, carried at 0.6 c; up and down they fade to nothing at the pile's top (see "Heads") | turbulence law; sizes 0.5 to 3 h ([Wang 2017](https://staff.civil.uq.edu.au/h.chanson/reprints/Wang_Leng_Chanson_eacm_2017.pdf)) | B |
| Gusts | along the crest every 1.2 h (±45 %) and 5 h (±35 %), at 1 and 0.35 a second; the toe strays by 0.14 of the depth of the water ahead (±20 % of the length until 24 December 2026, two to three times too far). Fingers live 0.35 to 0.5 s | Wang; the toe's line 0.145 of the depth in the laboratory, 0.13 in a river bore ([Leng 2015](https://staff.civil.uq.edu.au/h.chanson/reprints/Leng_Chanson_mrc_2015.pdf)); fingers 0.10–0.15 s in the laboratory (Wüthrich), scaled up by me | B; the toe A |
| **How they pile** | | | |
| Length | `L = 3.3 √F`: 0.8 m, 1.9 m, 3.2 m; 2.9 H when full | same shape at every size (Duncan, [Carini 2015](https://faculty.washington.edu/jmt3rd/Publications/Carini2015.pdf)) | A |
| Lens | mean depth `F ÷ L` = 8, 17, 29 cm; with `u = 1 − s/L`: `F ÷ L × (2.14 √u − 0.86 u)` since 24 December 2026, `1.75 F ÷ L × u^0.75` before. None is born ahead of the toe | the balance of the foam's push, its weight and the water's drag at β = 0.15; the same shape as a laser's over real surf ([Martins 2018](https://purehost.bath.ac.uk/ws/files/170060912/Martins_et_al_JGR2018.pdf)) and in hydraulic jumps ([Wang 2017](https://staff.civil.uq.edu.au/h.chanson/reprints/Wang_Leng_Chanson_eacm_2017.pdf)) | B at the toe, C at the crest |
| Top | 1.04 to 1.17 H (tube 1.28 to 1.35, a little high) | test | C |
| How dense | a box is full, and pushes, when it holds its own volume of loose foam: the pile stands as tall as its foam is deep, at 0.45 water (see "How tall the pile stands") | the density of the row "Foam in the mass" | A |
| Hold up | a piece rests on the foam counted below it in its cell | test | C |
| **How they die** | | | |
| Behind the crest (from 0.45 L) | volume falls by e in 0.45 s, width in 1.3 s; what it loses goes to the flat foam; gone 7 m back, after 1.1 s | test | C |
| Wave stops breaking | births stop; the foam goes as `e^(−t gβ/c)`: the head halves in 2.4 to 2.8 s. This morning I gave the tube 1.2 s in place of 1.7, which halves it in 1.7 s. Both are inferred: try this one, and shorten it if it lingers | roller model | B, not run |

### How blunt the front ends

Measured on 24 December 2026 from each place's own toe, the foremost 2 cm of foam, every 0.25 m along 15 m of crest, 13 pictures from the landing to 4 s after it, on two seas of the reef (Big; seed 4 with 2.2 m³ of foam a metre, seed 7 with 1.6). Shares: water and foam together over the water ahead, over the front's height, middle values. Depths: means. The ruler reads a made-up front of known shape to within 0.02.

| | At 0.1, 0.2, 0.3, 0.5 of the length | Foam 10, 25, 50, 100 cm behind the toe, cm | Toe strays, m | Top over the crest after the landing / full front, cm | Pieces |
| --- | --- | --- | --- | --- | --- |
| Seed 4, `u^0.75`, toe by its length | 0.18, 0.23, 0.31, 0.49 | 9, 12, 13, 20 | 0.63 | 61 / 82 | 99,200 |
| Seed 4, the new lens | 0.20, 0.27, 0.35, 0.55 | 11, 14, 16, 21 | 0.57 | 49 / 73 | 99,200 |
| Seed 4, and the toe by the water's depth | 0.21, 0.28, 0.38, 0.57 | 11, 15, 20, 27 | 0.35 | 51 / 73 | 99,200 |
| Seed 7, before | 0.23, 0.29, 0.38, 0.54 | 9, 11, 15, 25 | 0.42 | 19 / 68 | 98,600 |
| Seed 7, both | 0.27, 0.35, 0.44, 0.59 | 10, 14, 18, 28 | 0.28 | 18 / 63 | 97,700 |
| A laser over real surf | 0.33, 0.47, 0.59, 0.73 | | 0.14 of the water's depth: 0.37, 0.35 here | | |

What is missing to the laser lies in the water under the foam: our wave's own face rises evenly to 0.4 of the height at three quarters of the way (seed 4), it has no step of its own at the toe. **The heap doesn't stand too high for its foam:** twice the height below which half of it lies is 0.86 to 0.97 of its depth. A third of what lies over 25 cm goes up, a third comes down: it turns over. Only heads of 25 cm and more over their neighbours, 3 % of the crest, are stirred up: 95 % of their foam climbed there after its birth. They are gone since (see "Heads").

### Heads

Added on 24 December 2026. Heads of foam stood 25 cm and more over the crest beside them, on 3 % of its length. A free surface blocks the eddies' motion across it: what leaves the top has only its own speed, and rises `v² ÷ 2g`, 5 to 11 cm at 1 to 1.5 m/s. A head of 25 cm needs 2.2 m/s. Ours started at 0.9 to 1.05 m/s and were pushed on above the top, by the eddies (+1.8 to +2.9 m/s) and by the foam under them (+1.9 to +2.05).

- **The pile's mean top** is the law's own depth at the place, with the slow gusts along the crest, without humps and lumps.
- **Under it** the eddies' speed up and down fades to nothing at the top, and is whole again half an eddy below it.
- **Above it** nothing pushes a piece up. It falls back like a thrown one.
- Only where a front carries foam. What trails behind the crest or runs ahead of the toe is as it was.

Measured as in "How blunt the front ends", the first half second after the landing left out (no head in the about 55 columns there, before and after). Bands: how high the skyline is by the size across of what stands in it, 10 to 90 %, from pieces of 2.27 m. Turning: how much the foam's speed up and down spreads, in the top 10 cm / 30 to 45 cm under the top.

| | Heads | Over 1 m / 0.3 to 1 m / 0.1 to 0.3 m, cm | Shares at 0.1, 0.2, 0.3, 0.5 | Foam 10, 25, 50, 100 cm behind the toe, cm | Top, full front, cm | Turning, m/s | Mean push of the eddies at the top, m/s² | Pieces |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Seed 4, before | 21 of 624 | 19 / 12 / 6.0 | 0.21, 0.28, 0.38, 0.57 | 11, 15, 20, 27 | 73 | 0.76 / 0.52 | 0.3 | 99,200 |
| Seed 4, only the way up fades | 0 | 11 / 7 / 4.9 | 0.22, 0.30, 0.39, 0.58 | 10, 15, 19, 27 | 58 | 0.55 / 0.40 | **−0.9** | 99,200 |
| **Seed 4, both ways fade, now** | 0 | 11 / 7 / 4.6 | 0.21, 0.28, 0.39, 0.57 | 11, 15, 19, 27 | 56 | 0.49 / 0.39 | 0.05 | 99,300 |
| Seed 7, before | 23 of 780 | 11 / 10 / 4.6 | 0.27, 0.35, 0.44, 0.59 | 10, 14, 18, 28 | 63 | 0.66 / 0.46 | 0.8 | 97,700 |
| **Seed 7, now** | 0 | 7 / 6 / 3.3 | 0.28, 0.37, 0.44, 0.60 | 10, 14, 19, 27 | 51 | 0.43 / 0.31 | 0.07 | 97,200 |
| Clip 53, two pieces of 2.27 and about 1 m | | 12 and 2 / 3.4 and 1.6 / 2.3 and 0.8 | | | | | | |

- **Why both ways:** with the way up alone taken off, what is left presses the pile down out of nothing.
- **The price:** the pile turns over a quarter to a third slower.
- **What is left:** the skyline is still 1.4 to 2 times as high in the two smaller bands as the clip's longer piece. The clip's two pieces are short, so that is a weak measure.

### How tall the pile stands

Added on 23 December 2026. In the owner's clip 53 the top of the white wall stands 0.1 to 0.25 m over the wave's crest beside it; the row "Top" says the same, 1.04 to 1.17 H. Ours stood 0.7 m over it, in heaps with hollows between them. Measured every 0.25 m along the crest and across the front (`src/dev/foamCrown.ts`), Canyon Big, seed 4, the wave 1.47 m high, the middle of 6 or 7 pictures; "lip" is just after the landing, "8 m" the full front:

| | Top over the crest, lip / 8 m, cm | Change in a metre, highest tenth, cm | Foam stands so many times its depth | Foam, m³ a metre |
| --- | --- | --- | --- | --- |
| Before | 70 / 74 | 34 / 28 | 1.57 / 1.47 | 1.19 / 1.29 |
| **At the law's density, now** | 58 / 64 | 27 / 26 | 1.26 / 1.25 | 1.21 / 1.29 |
| The same, the pile sunk in by its own water (`sinks: 0.45`, not on) | 35 / 37 | 22 / 20 | 0.80 / 0.77 | 1.19 / 1.31 |
| The same, but only deep foam sinks (`foamSinks`, now what `sinks` does) | 37 / 39 | 20 / 18 | 0.86 / 0.80 | 1.19 / 1.30 |

- **The fault:** a box counted as full at 0.6 of its loose foam, at 0.81 where the mass is thick. The pieces' own count (`FOAM_PACKED`) has that looseness in it already, so it was taken off twice.
- **What is left:** the foam still stands a quarter taller than it is deep. A third of what lies more than 0.25 m over the crest is on its way up; why has not been looked for.
- **Sunk:** the sea's height has the foam's water in it already, so a pile laid on top of it counts that water twice. It makes the wall lower and closed, but also less thick to look at, and the owner chose the thicker foam: their word is needed.
- **Tried and out again,** each alone, against the first row: foam that stands high runs off along the crest (70 / 75 cm, nothing changes: the births fill it up again); less foam at the crest and more below it (66 / 72); weaker lumps and humps (59 / 66, a tenth of the foam goes); no pull into lumps (68 / 70); a lower hop at birth (70 / 76); level water taken as less level by the front's map (68 at 8 m, 5 % of the foam goes).

### What a landing throws

Added on 23 December 2026. Until then a thrown piece had its size and its speed by chance, each for itself, so clumps of 9 to 17 cm flew alone, 0.1 to 0.7 s old, and read as scraps against the sky (read back from four pictures of the lip, Canyon seed 4, 9 m away). Now:

| | Law | Sure |
| --- | --- | --- |
| Size and height | a piece that leaves at the share `u` of the lip's fall speed is no larger than `least ÷ u²`: the thin of a splash is fast and tears, the thick of it hardly leaves the pile. Every height gets the same foam, so there are more pieces high up | C |
| Bundles | what leaves within 0.25 H of crest (by whole doublings of H) and 0.1 s shares 0.6 of its speed, its place and its way sideways | C |
| Torn in the air | a thrown piece, or a large one that leaves the mass, with more than 0.1 m of air under it becomes drops, one in 0.1 s. Drops weigh nothing in the pile and are gone when they fall back; the front's own foam is counted without them | C |

The foam thrown is the same to the last digit. Pieces, for a made-up line that lands all at once in half a second, before and after:

| | thrown in all | most in one step (512 at most) |
| --- | --- | --- |
| 2.7 kW, 6 m | 2,401, 6,069 | 124, 281 |
| 2.7 kW, 40 m | 7,945, 9,691 | 330, 503 |
| 10 kW, 6 m | 3,826, 9,591 | 219, 512 |
| 10 kW, 40 m | 11,343, 10,537 | 500, 512 |
| 20 kW, 40 m | 13,269, 11,149 | 512, 512 |

A long strong line fills the step, and its pieces get larger instead (`larger`). The ring's 16,384 thrown places hold the most of a second in every case.

### The lip's own water, before and after

Added on 23 December 2026. Until then 0.7 of a landing lip's water was counted nowhere, and the mass grew from nothing. Foam on the front, m³ a metre, middle of each group of landings, Canyon seed 4, 40 s:

| | 0.5 s after the landing | 1 s | 2 s |
| --- | --- | --- | --- |
| Big, middle landings (1.6 kW a metre): before, after | 0.036, 0.068 | 0.070, 0.099 | 0.13, 0.15 |
| Big, strongest tenth (9.0 kW) | 0.33, 0.68 | 0.53, 0.85 | 0.73, 0.95 |
| Medium, strongest tenth (1.3 kW) | 0.047, 0.061 | 0.092, 0.10 | 0.13, 0.14 |

### Added by the builder of the motion (Claude Opus 5.6), 23 December 2026

The table above is the advisor's and stays as it was. Where the engine now differs:

- **Humps, from the owner's clip 51.** Its white wall has humps 1 to 2 m apart, about 0.3 m up or down, on a foam top at 0.85
  to 1.0 of the wave's height, and no gap. In the engine each hump is a single thing with a life of 1.6 s: its own place (unevenly
  spaced), width and strength, many weak and few strong. It is born at the crest and runs down the front as fast as the upper
  half of its own foam: when the pattern ran faster than the foam, the foam stayed behind and died standing up. Its top runs up to 0.4 c
  ahead of the rest, so it tips over. No hump and no lump is taller than about 1.2 times its width, else it is a chimney.
  What is longer than about 2 wave heights takes or gives 20 % at most: with ±35 % one weak gust took half the foam from 12 m of
  the Canyon's front for a second or more.
- **Sizes of eddies, lumps and humps go in fixed steps of the root of 2,** one going over into the next. They follow the wave's height; when
  they followed it freely, 1 % more height pushed the whole pattern along the crest, for the crest is 158 m from the point the pattern
  is counted from. That made an even carpet and humps that sank in 0.2 s.
- **The front lies along the wave's face** (START.md, 4): length and thickness go by the way down the face, thin where it is steep. On the
  Canyon's faces of today (up to about 25 degrees) the picture stays the same; on a made-up face of 65 degrees the share of the foam beyond its
  length falls from 16 % to 3 %.
- **How much and how long, from the advisor's ruling (START.md):** the front holds about 0.1 H² of water (0.08 to 0.13) at 1.4 wave heights behind the
  breaking point; the 0.2 named before was foam, at a density of 0.45. There is one limit, 0.35 H², and no smaller one near the end.
  `3.3 √F` is the length along the face.
- **What is left behind goes everywhere as soon as near the eye.** Far pieces are larger, and a large piece lives longer. So the foam behind a front
  stayed three times as long there, and between 40 and 80 m lay 1.7 times what the law asks. Now a far mass ages by the same clock.
- **Beyond 100 to 120 m** nothing is counted. There each metre of front has eight pieces without a past, put straight on the crest
  and the face. They are a picture only.
- **Sideways** full foam pushes half as hard as water would: loose foam holds together, a heap stays a heap.
- **Two rows over each other: the larger one counts, not the sum.** Each fills only up to its own lens, so they fill the same
  place once. Tried with a second, equal row half a metre behind the first: 28 % more foam at 2.65 kW and 22 % more at 7.6, about
  the half metre of ground that only the second one covers.
- **Speed through the pile.** Spread evenly over the depth, that change of speed pulls a lump of 30 cm apart in 0.2 s; in the
  clip one can follow it for several pictures. So it happens in the lower 40 % of the foam, and what lies above rides on it as
  one. The pull towards the neighbours is 0.04 s instead of 0.16. The speeds that come out are still the law's: 1.15 to 1.18 c on
  top, 0.55 c at the bottom, all for a slope of 0.3; at 0.15 they stray from the pace half as far, as the longer time in the mass asks.
  The eddies then reach about half the speed of the law (0.73 of 1.36 m/s at 20 kW).
- **Sizes.** What lies open is 3.5 to 8 cm near the eye, and only what is buried is larger: a piece is drawn 2.4 times its counted
  size, so larger ones read as balls. The amount of foam is the same.
- **Drops** come out of the front's own account, see "Spray in the air".
- **When the places run out.** Of 131,072 places the mass has 106,496. Seen from 8 m at a slope of 0.15 Medium fills 86 % of these at the
  fullest moment found, Big 95 %, which is as full as it gets. Then, in this order: single pieces outside the fronts go first, the grain gets coarser (up to
  3.2 times far off, 1.8 times at the eye), and at last foam is missing at 80 to 120 m, about a third there. Up to 80 m the foam stays.
- **Foam that starts at the crest falls down the face,** at most `0.2 H + g t² / 2` below the crest t seconds after the crest breaks. The
  rows count from the landing, so the time to the landing goes on top: 0.6 √H s, 0.36 √H s where the face is very steep.
- **In the running game** the sea comes from its own worker, a state at a time, and the pieces take one step for each. When the sea is
  slow the foam is as slow as the sea and loses nothing; only a jump of half a second or more clears it (none in 60 s with the machine full).
- **A cut to another camera** (replay): the foam near the new eye needs about 0.4 s of sea to fill. Riding, the eye never jumps.

- **Chance is shared.** The gusts, humps and lumps read one picture of 256 × 256 numbers in place of eight hashes a look, and the eddies' waves are
  worked out once a step for sixteen sizes. The picture repeats after 128 lumps or humps along the crest. Over four draws of the dice each, the foam
  on the big wave is 2.02 to 2.34 m² with the picture and 2.09 to 2.16 with the hashes: the means are the same (2.13 and 2.12).
- **The height over the water is handed on.** The moving pass writes it for the next count (`FoamState.over`: under -900 an empty place, -500 one
  just thrown, which the count measures itself).
- **More than one can throw.** `FoamState.bear` takes who throws (`FoamThrower`): its own part of the 32 thrown rows, with its own next place, so that two
  never write over each other. The lip has all of them today. Kind 5 is free: it lives and flies as a drop and has no weight in the pile.
- **Only rows in use cost.** Births go into as many rows of the ring as the fronts within 120 m need (their foam in pieces of the smallest size, and
  6,000 places more). At the ride that is a quarter of the ring, seen from 8 m all of it. A row that closes lets its pieces age so that they are gone
  within 4 s. With no foam near, only the thrown pieces move; with none at all nothing runs.

## Spray in the air

What a rolling front throws up as drops. `src/scene/foamLive/foamSpray.ts` holds the numbers and one function, `foamSprayRate`, in
TypeScript and in GLSL. Whoever draws spray without the pieces reads it from the same front rows (`foamFront`).

| Name | What it says | Number | Sure? |
| --- | --- | --- | --- |
| **How much leaves** (`foamSprayRate`) | m³ of water a second and metre of front: `1e-4 × 0.45 F × g β / c`, one part in ten thousand of the water that rolls through | 12, 25 and 46 mL/s at 2.65, 7.6 and 20 kW | A for the share, B for the rest |
| **After a landing** | a young front holds little of what already rolls through it, so the same share gives more: `1 / (1 - e^(-t g β / c))` times as much, at most 4 | twice to three times as many drops in the air after 0.6 s as after 4 s | worked out; the limit of 4 is a guess |
| **How much hangs there** | how much leaves × about 0.5 s | 6 to 23 mL a metre | B |
| **Where** | over the foam from the crest to 0.7 of its length, most over the lumps that stand up | half under 0.34 m over the foam, nine in ten under 0.74 m, on a wave of 1.6 m | measured on the sheet |
| **How fast it goes** | forward 1.05 to 1.3 c over the ground, up 0.2 to 0.7 c, few of them fast; then the air slows it, and it falls back behind the crest, or goes with the wind | from [Wüthrich 2021](https://www.cambridge.org/core/product/84559CFD248197C7B88FBF5F6B1FBFD3/core-reader) | B |
| **Mist** | a fifth of that water, as fine drops that the air stops at once; they stay behind as the wave runs on: the plume | life 1 to 3 s | C |

- **One account.** The share comes from the water that rolls, not on top of it, and it costs about a ten-thousandth of the wave's power. A front
  without foam has none, so the wave isn't white before it breaks.
- **Counted once.** The births (`FoamBirths`) can throw the same drops as rows of their own. While the motion makes spray (`filling.spray` over 0) that
  is off (`births.drops`); the lip's landing and a thin crest's spray still come from the births.
- **A piece of spray is no foam.** A drop piece (kind 3, 3 to 6 cm) stands for a handful of drops, 0.33 mL at 4.5 cm; a mist piece (kind 4, 11 to 19 cm)
  for a puff that opens to about 30 cm, 0.7 mL at 15 cm. Both have no weight in the pile. Further off they are larger and fewer, and hide as much.
- **Not in it:** the lip's own spray, before and at its landing. That comes from the throw (`FOAM_LAWS.crest`, `splashed`, `mist`).

## Is a flat grid enough?

- **Four layers in one grid:** yes, down to about 5 m. Cells of 25 cm, each layer 0.6 of the mean depth. A front can hang over, because a full third layer may stand ahead of an empty first.
- **One height** (your first idea): past 30 m yes. Closer it shows as a ramp that slides, or as lumps that lift off. (I gave each piece a fixed rank; a cleverer rule may do better.)
- **What the four layers don't do:** pieces don't push each other singly, so some overlap and some gaps stay. Cover hides it. No curl of the foam itself, and no meeting with board or body.
- Pressure in three dimensions isn't worth its price here.

## How it reads as one white mass

- **Light:** 80 % of a piece's light from the pile (its slope, how deep the point lies, how much lies toward the sun), 20 % from its own form. Two centimetres of foam are already white, so depth darkens over 10 to 15 cm of *loose* pile. Shade lies between lumps and never as an outline round a piece. Up to 4 m from the eye the deepest foam keeps 0.28 of the sun's light and 0.36 of the sky's, from 14 m on 0.05 and 0.12, by one distance for the whole piece.
- **One light for all the foam (24 December 2026):** the pieces take the sun by its height and with its colour, and the sky the water takes, as the flat foam does. Before that they had a sun of fixed strength and the surfer's sky, three times as bright under the big-wave light: the pile stood at 231 of 255 with 23 between its shade and its light, and was bluer than the flat foam beside it.
- **The edge (24 December 2026):** with the sun behind it, a thin edge lets the light through and is the brightest of the foam. Where the eye's way goes on over the pile behind a piece, that piece is at the edge. With the sun beside or behind the eye there is none of this.
- **Soft from piece to piece (24 December 2026):** the shade in a hollow goes over about a decimetre, not over 2 cm, and the glow follows how the pile falls away more than how high the single piece stands. Else two pieces that touch have two tones, and in a landing near the eye they read as torn paper. Depth comes from the soft shade by the foam over a place.
- **The foot (24 December 2026):** the water would cut a piece along a straight line. So over the last 6 cm above it (less for a small piece: 0.8 of its radius) the thin rim goes first and the middle last, and at the water nothing is left. At 10 cm holes opened in the pile's foot.
- **The piece in Blender:** a torn patch of 20 to 30 flecks with holes, not a ball. Eight to sixteen of them. Drawn 1.75 × its counted size, stretched up to 2.5 : 1 along its path. Grain of 1 to 5 cm in it: the pieces carry only what is larger.
- **Under the pieces:** pale, bubbly water. Dark clear water in the gaps gives paper scraps.
- **Soft edge:** first the solid cores with depth, then only the pieces at the rim (about a quarter) a second time, blended without depth. All are the same white, so no sorting.
- **Distance:** smallest piece 3.5 cm to 12 m, then growing with distance (7 cm at 18 m, 14 at 36), never under 4 to 5 pixels. Count and size change together, one piece at a time, at its birth. (Worked out, not tried.)
- **Others:** [Chentanez & Müller 2010](https://matthias-research.github.io/pages/publications/hfFluid.pdf): 220,000 pieces beside a height field, 2.8 ms for birth and motion on a 2010 card, no contact between pieces. A [coastal renderer of today](https://80.lv/articles/real-time-shoreline-simulation-in-custom-c-coastal-renderer): 300,000 pieces counted into a density map, much like this. Films: 3 to 15 million pieces, offline ([Ihmsen 2012](https://cg.informatik.uni-freiburg.de/publications/2012_CGI_sprayFoamBubbles.pdf)); Surf's Up put recorded clusters along the breaking line. I found **no** surf game with a front made of pieces, and couldn't open Horizon Forbidden West's talk.

**Cost for 131,072 places, M4 Pro, 1280 × 720. An estimate:** our own timings on an M1, divided by three.

| Move | Count into the grid | Draw, corners | Draw, pixels (5–9 full screens) | Rim | Sum |
| --- | --- | --- | --- | --- | --- |
| 0.25 ms | 0.75 | 0.75 | 0.4 | 0.3 | **about 2.5** |

If it's over: count half the pieces each frame, twice as heavy (−0.35). All of it in WebGL 2: two or three RGBA32F textures for the pieces, RGBA16F for the grid (it must blend). Nothing goes through WebGPU, whose data would have to come back through the processor.

## The door: what every wave hands the engine

One row for each place on the breaking line, every 0.5 to 1 m of crest, each sea step. Nothing behind the door knows which wave it is.

| # | Number | Unit | Canyon: from | Tube: from |
| --- | --- | --- | --- | --- |
| 1 | Section's number; a new break is a new number | – | track id | wave and lane |
| 2 | Crest's place | x, z, m | track | written crest |
| 3 | Way it runs, flat | unit vector | track normal | neighbours |
| 4 | Pace along that way | m/s | track `speed` | written |
| 5 | Height of the crest over the water ahead | m | track `height` | `height` |
| 6 | Depth of the water ahead, as it stands | m | solver `h`, 1 foot-length ahead | still depth less the drained trough |
| 7 | **Rolling power**: what the broken front loses | W/m | `power`, after the landing | `pulse` |
| 8 | **Landing power**: what a falling lip gives up | W/m | what formation held, given up over the throw's time | `lip` |
| 9 | Landing's place ahead of the crest | m | curl's landing line | `foot` of the lip |
| 10 | Landing's speed, down and forward over the ground | m/s, m/s | √(2g × fall); pace | `impacts` |
| 11 | Lip's water coming down | m³/s a metre | 2.5 × (8) ÷ (ρ × speed²) | `q` |
| 12 | Seconds since this section's first landing (negative: still to come) | s | `since` | `landedAt` |
| 13 | Water leaving the crest in a throw, now | m³/s a metre | 0 for now | `q`, one flight earlier |

And three fields over the whole water, not a row a place: **the drawn water's height** (m), **its surface current** (m/s, two numbers), **the wind** (m/s, two numbers).

Not through the door, because the engine works them out: the white's foot, the pile's height and length, how many pieces, how closed a splash is.

Compared with today's `FoamColumns`: new are 6, 9, 10, 11, 13 and the current. `cover`, `splash()`, `back` and `foot` go. `under()` becomes the height field.

## Risks

1. **Confetti or gravel.** The owner's likeliest "no". Light by the pile, five layers and torn patches are the cure; judge that before anything else is built.
2. **β.** With 0.1 in place of 0.3 there is three times the foam. The picture had to decide, once, on the Canyon: the owner took 0.15. It stays for every wave.
3. **It boils.** Each piece lives about a second, and 1,100 to 1,400 a metre are born each second near the eye. I looked at stills only.
4. **The surfer.** The pieces are a picture; what he feels is the game's roller. Their heights must agree, or he rides through foam that isn't there. If they can't, that is the owner's decision ("the rider hits exactly what is drawn").
5. **The Canyon's power is weak** (middle 2.65 kW): 17 cm of foam over 1.9 m, a white upper face and not a wall. That is right for a spilling wave of 1.2 m. If more is wanted, look at the power, not at the number of pieces.
6. **Crests that merge or change number:** births must follow the grid and not the track, or a front empties and fills again.
