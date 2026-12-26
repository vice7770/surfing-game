# The Canyon foam engine: what is built and measured

*The builder (Claude Opus 5.6), 22 and 23 December 2026, on `claude/foam-engine` from c68227074. The plan is
[2026-12-21-canyon-foam-engine.md](../../superpowers/handoffs/2026-12-21-canyon-foam-engine.md).*

`?foamEngine=on`, off by default. It follows every metre of breaking crest at the Canyon (part 1), works out how much foam has
to lie there (part 5), and moves and draws that foam as single pieces, live on the graphics card (`src/scene/foamLive/`,
[LAWS.md](LAWS.md)). There is no body of foam and no recording. An earlier drawn roller (parts 2 and 3) was closed on
23 December 2026; its code, files and pictures are on `claude/foam-live` only.

All numbers are from held Big Canyon B, seed 4 (the plan's Q24 address), 64 wave components, water stepped on the
processor. A step is 1/60 s, counted from the end of the spin-up (solver time 28 s, sea time 57.86 s).

## Part 5: what the breaking line asks of the live foam

This part is the way from the sea to
those pieces: the door (`breakLine.ts`) and what each of its rows asks for (`foamBirths.ts`). The laws: LAWS.md beside this file.

**The door** has a row for each place on a breaking line, in numbers any wave can give. Three were missing on the Canyon and are read now:
the depth of the water ahead and how far the crest stands over it (`BreakingPower.ahead`, `tall`: the solver's surface as far beyond the foot as
the foot lies from the crest), and where the lip lands (the spilling curl's `landing`). Rolling and landing power are what a section has lost since the last state
the page read, so a page that misses states misses no energy. A landed lip gives up what it held with an e-folding time of 0.25 s.

**The front** (`foamFront`): the foam F that has to lie there follows the roller's balance, dA/dt = P/ρc² − A gβ/c. So it is P/(0.45 ρgcβ) while the power lasts, and builds up
and fades with c/gβ. It stays with the place: a section that changes its number takes over what lay there.

Waves the game doesn't have, through the same code (β = 0.3; thrown pieces seen from 6 m):

| kW a metre | H, pace | F, m³ a metre | length | mean depth | fades by e in | thrown at the landing | in pieces |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0.7 | 0.7 m, 3.8 m/s | 0.14 | 1.2 m | 11 cm | 1.3 s | 0.07 m³ a metre | 161 a metre |
| 2.7 | 1.2 m, 6 m/s | 0.33 | 1.9 m | 17 cm | 2.0 s | 0.16 | 199 |
| 10 | 2 m, 7.5 m/s | 0.98 | 3.3 m | 30 cm | 2.6 s | 0.40 | 284 |
| 20 | 2.6 m, 8.5 m/s | 1.73 | 4.3 m | 40 cm | 2.9 s | 0.61 | 332 |

The account (`foamAccount.test.ts`, a strip of single pieces on the processor that fills up what is missing): 91 to 95 % of F lies there at 0.5, 2.65, 7.6, 10 and
20 kW, and the foam born each second is 0.53, 0.91, 0.93, 0.95 and 1.04 of what the power pays for. At 0.5 kW the mass is only four cells long and its
pieces stay 2.1 s in the place of 1.2.

**With the old reading of the power** (POWER.md has the front's numbers with the new one, 3 to 7 times as much foam). On the Canyon, seed 4, 40 s, one pass (`births.ts`), all rows that hold more than 0.02 m³ a metre:

| | Medium: middle, highest tenth, most | Big: middle, highest tenth, most |
| --- | --- | --- |
| rolling power, kW a metre | 0.43, 1.4, 14.8 | 2.3, 5.9, 28.5 |
| F, m³ a metre | 0.06, 0.13, 0.57 | 0.23, 0.55, 1.7 |
| length, m | 0.8, 1.2, 2.5 | 1.6, 2.5, 4.3 |
| mean depth, cm | 7, 11, 23 | 15, 23, 39 |
| rows | 293, 388, 419 | 542, 678, 709 |
| pieces thrown a second | 17, 78, 447 | 164, 402, 1870 |
| most in one step | 15 | 66 |

- **A number that changes empties nothing:** a place lost more than a fifth of its foam in a step 7 times in 652,543 on Big (663 times if the foam were kept by number), 5 in 216,146 on Medium.
- **Where the account doesn't close:** on Big 22 % of the foam paid for is more than the crest can carry (0.35 H²) and is left out. All but 4 % of that lies where
  the water ahead is under 0.4 m deep, at the slow last bores; over 0.8 m of water it is none (counted over 15 s).
- **Of the foam thrown** 97 % is born as pieces on Big and 93 % on Medium; the rest is over dry sand or left when a section goes. A weak landing far away makes less
  than one piece a metre: what is left goes on to the next metre of crest until it makes one.
- **Cost**, with the machine busy (load 30 to 55), the middle of the steps: the door 0.05 to 0.08 ms, the births 0.15 to 0.28 ms.
- **The front's drops can be switched off** (`births.drops`): the live foam's motion throws the same share of the water itself, and it must not fly twice.

**After a landing** the mass grows (still with the old reading of the rolling power, so today it grows faster; the middle of each group's landings, Big; the strongest tenth has 9.0 kW a metre and Medium's strongest 1.3). A landing lip's own water starts it: the 0.7 that isn't thrown up is there at once (LAWS.md; until 23 December it was counted nowhere, and the middle, the strongest tenth and Medium's strongest stood at 0.04, 0.33 and 0.05 m³ after half a second). The lengths follow from F by the law:

| | at once | 0.5 s | 1 s | 2 s | thrown by then, at 0.5 s and in all |
| --- | --- | --- | --- | --- | --- |
| middle: F, length | 0.01 m³, 0.2 m | 0.07 m³, 0.9 m | 0.10, 1.0 m | 0.15, 1.3 m | 0.045, 0.051 m³ a metre |
| strongest tenth | 0.07, 0.9 m | 0.68, 2.7 m | 0.85, 3.0 m | 0.95, 3.2 m | 0.53, 0.61 |
| Medium, strongest tenth | 0, 0 | 0.06, 0.8 m | 0.10, 1.1 m | 0.14, 1.2 m | 0.030, 0.035 |

## The pile stands on the wave: "Tall" (`sinks` 0)

**The owner chose it on 24 December 2026, 10:27 UTC, with one word: "Tall"**, from the film below and a picture of two moments side by side. So `sinks` 0
stays the default, and with it the height of the pile over the crest, 58 to 64 cm; it is not lowered toward the clip's 10 to 25 cm.
The pile sunk into the wave (`sinks: 0.45`) stays as an off option that nobody works on. What was found out about it:

- **Pieces drawn for nothing.** Over a film of 5.5 s, 28 % of the pieces within 40 m lay wholly under the water by their counted
  size, and 14 % (10 to 20) as large as they are drawn; without the sinking 0.3 and 0 %. They must still move, since they carry the
  pile above them. No mark from the motion is needed: the vertex program works out `over`, the piece's height over the water. Do that
  right after `radius`, before the three looks at the pile, and leave when `over < - radius`: the corner already stands outside the
  picture there. A piece that is drawn longer than wide needs its longer half. Not built and not timed.
- **Straight undersides near the eye.** From the surfer's place, small clumps that rise through the surface in front of the wall end in
  a straight cut for some three pictures; from 8 m it can't be seen. Read in the code, not tried: each piece is a flat picture that faces
  the eye, and where it meets the water the cut is a line. In the sunk pile 47 % of the pieces are cut so, against 24 % without. In the
  wall others lie before the cut. A clump by itself lies so deep that the water cuts it near its middle, where it is widest.
  The motion's half of the cure is in (`foamSinks`): only foam half a metre deep or more sinks by the law's whole share, 10 cm of it 1 cm.
  The wall stands as before (37 and 39 cm over the crest, 35 and 37 without it), its foot is fuller, and at the same 13 looks 11 % of the pieces
  lie hidden under the water, as drawn, instead of 17. Clumps with a straight underside are still there: 45 % of the pieces are cut, against
  47 before. The drawing's half is in too: over its last 6 cm above the water a piece loses its thin rim first and its middle last, so
  nothing is left to cut at the water (`LAWS.md`, `FoamPieces.ts`).

## The light on the live pieces (24 December 2026)

The pieces take the sun and the sky the flat foam takes, and a thin edge with the sun behind it glows (`LAWS.md`, "Light"). Measured
under the big-wave light (`waterMood=bold`), Canyon seed 4, 1280 x 720, with the page's own tint over the picture hidden; brightness of
the pile out of 255, darkest 5 % / middle / brightest 5 %, one moment each:

| Place | Before | Now | Its upper edge now |
|---|---|---|---|
| 8 m, ordinary crest | 214 / 231 / 237 | 170 / 203 / 231 | 229 |
| 8 m, another ordinary crest | 210 / 230 / 237 | 161 / 200 / 231 | 230 |
| 8 m, big landing | 202 / 219 / 234 | 136 / 184 / 240 | 239 |
| 3 m, ordinary crest | 212 / 231 / 238 | 164 / 200 / 222 | 230 |
| 3 m, big landing | 200 / 214 / 230 | 131 / 156 / 226 | 208 |
| 30 m | 215 / 231 / 237 | 179 / 210 / 235 | 226 |
| Ride | 204 / 224 / 235 | 144 / 189 / 230 | 231 |

It reads no further textures; what it costs in time is not measured.

**Known fault: dark scraps in front of a big landing, seen from 2 to 4 m.** The lowest scraps, up to 25 cm over the water, are darker
and bluer than the flat foam they lie on (which is at about 190). The wall behind them takes their sun; the flat foam is not shaded by
it. A rule by the foam's depth misses most of them, because the pile's map counts 12 to 60 cm of foam there although few pieces are
drawn. A rule by the height over the water lights them, but it also lights the foot of every pile: at 8 m the darkest tenth goes from 157
to 184 and the spread from 64 to 42. So neither cures it, and the scraps stay as they are.

### Softer from piece to piece (24 December 2026, later)

From 2 to 8 m single pieces in a big landing read as torn paper, each with a tone of its own. The cause was the shade in the hollows,
which fell off within 2 cm of height, and the glow of the thin edge beside it: a glowing piece stood right before a darkened hollow. Now
the hollow's shade goes over 7 to 12 cm, the glow hangs on how the pile falls away and only to a fifth on the piece's own height, a
piece's own relief counts half as much, and the depth comes from the soft shade by how much foam lies over a place. Sums and constants
only; the time is not measured.

How often two neighbouring points inside the foam differ by more than 25 and by more than 12 of 255, the same held second in each pair:

| Place | Over 25, before / now | Over 12, before / now |
|---|---|---|
| 8 m, big landing | 4.7 / 2.6 % | 14.7 / 9.7 % |
| 3 m, big landing | 5.8 / 2.8 % | 16.1 / 10.0 % |
| 3 m, a later one | 2.8 / 1.3 % | 11.0 / 6.1 % |
| 8 m, ordinary crest | 1.3 / 0.3 % | 9.0 / 3.5 % |
| Ride | 6.5 / 3.0 % | 20.4 / 11.9 % |

The aim was 1.5 and 7 % in the big landing at 8 m. It is not reached: the versions that got there or near it lost the depth. In the clip
the inside of the pile has 0.0 and 0.2 % (one still, smoothed by the video).

The brightness of the pile, darkest 5 % / middle / brightest 5 %, moved by more than the 5 that had been set as the limit for the three
accepted pictures. They were looked at and taken with that known. The table further up is older than this change.

| Place | Before | Now |
|---|---|---|
| 8 m, ordinary crest | 172 / 205 / 233 | 181 / 201 / 228 |
| 30 m | 182 / 207 / 232 | 179 / 200 / 223 |
| Ride | 140 / 185 / 220 | 150 / 182 / 216 |
| 8 m, big landing | 144 / 189 / 231 | 151 / 187 / 227 |

**Two weak points, for the round that makes the foam cheaper:** at 30 m the front is 7 to 9 darker in its middle and its bright end, a
little greyer; at 8 m the hollows of an ordinary crest are 9 lighter, so its lobes run together a little.

**What is left of the paper look** are the cut rims of single pieces before dark water. A wider soft rim (`rim` 0.05 to 1.0 in place of
0.12 to 0.7) took the landing from 2.6 to 2.1 % over 25, but from 9.7 to 10.3 % over 12, in one picture. It reads nothing more; its cost
in time is not measured. The other way is a softer cover in the sheet itself.

### Lighter shade close to the eye (24 December 2026, evening)

Close to a landing in the game's light the shade in the pile was dark and blue, and torn scraps of it lay beside white ones. Three
answers were built and looked at, and the third is in. "Contrast" is how far the light goes up and down at 10 to 30 cm; "shape" the same
over 20 cm and more, on an ordinary crest at 8 m; "near values" are what the deepest foam keeps of the sun's and of the sky's light
(`least`, before 0.05 and 0.12) and the glow of a thin edge (`through.most`, before 4.5).

| Answer | Close to a landing | Crest at 8 m, shape | From the surfer's place, 26 m |
|---|---|---|---|
| Before | contrast 2.2 and 3.8 % in two patches, 5.9 % where it is most torn; the blue sheet 111/139/161 | 9.3 to 10.5 %, by the moment | top to foot 212 to 176 |
| 1. Near values 0.5, 0.6 and 2.5 everywhere | 1.4, 2.5 and 3.0 % there | 4.9 to 5.4 % | 209 to 181: an even grey blanket |
| 2. The same up to 6 m from the eye to the piece, the old ones from 20 m | as 1; the blue sheet 149/167/176 | 5.4 % | as before, to the byte |
| **3. Halfway, 0.28, 0.36 and 3.5, up to 4 m, the old ones from 14 m** | red to blue 0.80 where it was 0.69, grey 153 where it was 136 | 7.4 %, at that moment 9.9 before | as before, to the byte |

- **A miss by 0.1, taken on purpose.** The limits for the third were red to blue 0.76, grey 148, shape 7.5 % and the old picture from the
  surfer's place. The shape came to 7.4. The 7.5 stood for three quarters of the old light and dark, which 7.4 of 9.9 is, and the old
  value itself moves from 9.3 to 10.5 between moments; in the pair at 8 m the heaps, their edges and their light side read the same.
- Of the 54 blue tiles of the landing three stay under the limit for grey, at 143 to 147. The least red to blue is 0.77.
- **Still open:** the shaded part of a landing is one even tone with hard torn edges.
- At one distance the torn landing needs the near values and the ordinary crest the old ones. A blend by distance can't part the two.
- The clips: contrast 0.6 to 0.7 % (53) and 0.9 to 1.0 % (51), top to foot 225 to 177 (51), old foam 179/190/205 (53).
- One distance and two mixes more for each corner of a piece, nothing in the pixels. The time is not measured.

**The wave's own shade, left out:** a slow shade by how far the wave's water stands over a place toward the sun, with the near values
of answer 1, to bring back the run from top to foot. Mild, it was good close up (1.4 to 1.6 %) but fell only 31 to 32 beside the surfer,
against 28 without it. Starting earlier and stronger it fell 34 to 46, but the contrast close up was 2.4 to 3.4 %, at a rougher moment of
the wave (3.8 % before). **Not separated:** without the shade that moment was not photographed, so how much of the 2.4 to 3.4 % is the
shade's is not known. Nobody should build it again without that picture. Its price was never timed.

### Single drops, not confetti (24 December 2026, evening)

What flies over the pile was drawn as handfuls of 3 to 5 flecks a side, three in four of them there: clumps of 3 to 6 cm that hung
together. Now 8 to 14 a side, and 15 in 100 there. The same held moment, 8 m from the crest:

| Share of the area, and nine in ten are smaller than | Before | Now |
|---|---|---|
| Before the sea | 15.1 %, 2.6 cm | 5.1 %, 1.9 cm |
| Before the sea, nearer the pile | 13.8 %, 2.5 cm | 7.7 %, 1.8 cm |
| Before the sky | 5.5 %, 2.7 cm | 3.6 %, 1.6 cm |

The owner's clips have 0.2 to 8 % in the 40 cm over the pile. The heaps stand as high as before, and from the surfer's place the pile looks
the same. Only numbers changed; the time is not measured, and whether single drops twinkle in motion was not looked at.

## The film "Tall" beside "Sunk" (24 December 2026)

The owner chose with it ("Tall", 10:27 UTC) between the pile as it stands (`sinks` 0, the default) and the pile sunk into the wave (`sinks` 0.45). 23.0 s, 30
pictures a second, "Tall" above, "Sunk" below; both on the owner's own address, High graphics, Big.

| Film, s | View | Sea | Steps | Solver, s |
|---|---|---|---|---|
| 0 to 11.5 | side, 8 m off, runs in with the front at 5.8 m/s | seed 4 | 282 to 970, every second | 32.7 to 44.2 |
| 11.5 to 23 | the game's own camera behind the surfer, 6 to 17.5 s after the stand | seed 2 | 2800 to 3488, every second | 74.7 to 86.1 |

Solver time = 28 + step / 60. Film time = (step - 282) / 60 in the first part, 11.5 + (step - 2800) / 60 in the second.

**The ride** is wave 4, start 0, style "along" of the sea-line round's saved rides (their file `cB2n`: line reef, Big, seed 2): put on the water
prone at x 105, z -235, solver 61.9 s (step 2035), then `src/dev/alongPilot.ts` paddles, stands and steers. On the page he stands 6.73 s after the
start (saved: 6.92) and rides more than 19 s (saved: 16.5); 5 s after the stand he is 2.1 m from the saved ride, after 16 s about 20 m.

**To make it again**, in this order:
1. `film/address.txt` is the address, `shots/choicetall.json` and `shots/ridetall.json` the two shots. "Sunk" is the same shot with
   `"numbers": {"sinks": 0.45}` and another `name` (`choicesunk`, `ridesunk`).
2. For each of the four, one after the other: `node shoot.mjs <shot>.json <port> <server> film/address.txt <out> '&foamEngine=on'`. The address names
   `graphics=high`: without it a page tests its own speed and draws the old light. The log says level and light at the first and last picture.
3. `python3 film/same.py <log> <log>`: solver time, sea time, the water's checksum and the camera have to be the same in every pair. They were, 345 of 345 twice.
4. `swiftc -O film/pair.swift -o pair`, then `pair foam-choice.mp4 30 Tall Sunk 100 540 <choicetall> choicetall-m8 <choicesunk> choicesunk-m8 <ridetall> ridetall-ride <ridesunk> ridesunk-ride`.
5. `film/still.swift` takes stills out of the finished film, `film/grid.swift` lays pictures out.

**Do the heaps glide?** `film/glide.swift` looks for patches of the pile (80 pixels wide) again a while later, wherever within 40 pixels they fit best.
Side view, "Tall", steps 520 to 940; 1 is the same patch, two moments that have nothing to do with each other give 0.41.

| Later by, s | Best fit | On the same spot |
|---|---|---|
| 0.03 | 0.78 | 0.78 |
| 0.1 | 0.65 | 0.60 |
| 0.2 | 0.56 | 0.44 |
| 0.3 | 0.51 | 0.30 |
| 0.5 | 0.47 | 0.19 |
| 1 | 0.44 | 0.09 |

After half a second next to nothing of a heap's shape is left, so none is carried along as a stiff thing. The clip hasn't been measured the same
way, so this does not say that real heaps change as fast.

**Seen in it, not cured:**
- **A hole after the lip lands**, in both halves: seed 4, x 97 to 98. Cured since: the foam lay there, but the thrown lip still fell in front of it.
  See "The foam waits for the lip" below.
- **A small dark gap, only in "Sunk"**: seed 2, step 3160 (solver 80.67 s, film 17.5 s), x 53.0, z -126.6, 0.9 m up. Settled by the choice of "Tall",
  where a heap stands in front of it.

### The foam waits for the lip (24 December 2026)

A stretch of a breaking crest used to land after its own fall time, or in the very step it formed. The game's own lip often fell up to 3 s later, so
foam lay under a lip still in the air. Two causes, both cured where they arise.

1. **The fall was reckoned from the rise the wave had already lost.** It now goes by the whole crest over the water it runs into (`FoamSections.tall`);
   the game's curl takes over as soon as it reaches the metre, and a reading once heard is remembered.
2. **A crest that breaks weakly before it has a wave of its own was taken for the wave that broke there last.** Big, seed 2, metre 131: at 37.45 s
   the next crest came near the place where a wave of 17 s before had last been seen, and got its foam 1.7 s before its lip. The game's own drawn
   white has the same fault: a pale patch in the water, also with the engine off. `SpillingFront.lipFrom` now says from when on a crest's lip can
   fall. A wave's own crest has run at least half of a breaker's way since the wave broke there, the next crest half at most. The engine asks it, and
   with the engine on the game's drawn white too (`holdsNext`). With the engine off nothing changes, and nothing felt reads either.

Lips over water that isn't white yet and that land with their own wave, outside z -100, on the owner's address (24 s of each, solver 29 to 53 s):

| Sea | lips | within 0.15 s before | within 0.15 s now | foam asked for, before and now |
|---|---|---|---|---|
| Big, seed 2 | 198 | 140 | 197 | 301 and 279 |
| Big, seed 4 | 395 | 31 | 389 | 463 and 432 |
| Medium, seed 1 | 263 | 95 | 253 | 235 and 228 |

The middle lip and its foam are 0.01 s apart, the latest foam 0.02 s behind. Metres that land in the step they form: 573, 493 and 349 before, one now.

**The 17 that are left, all early:**
- **Medium, x 126.5 and 135.5 to 143.5, 40.7 s, by 0.6 to 1.5 s.** A second crest between two broken waves breaks weakly 0.6 s before it gets a wave of
  its own. The rule has nothing to say about a crest with a newer wave behind it, so the fall time counts.
- **Big, seed 4, x 64.5 to 67.5, 33.9 s, by 1.6 to 2.4 s, and x 63.5 to 65.5, 47.3 to 47.9 s, by 0.9 to 1.4 s.** At x 67.5 a wave that broke there 10 s
  before still claims the crest: it lies just past half of that wave's way, less the 10 m of `crestReach`. At x 65.5 it fell after its own fall time. The other
  four lie between landed neighbours at most 3 m apart and are filled from them.
- **Big, seed 2, x 61.5, 42.7 s, by 0.7 s**, after its own fall time.

**What never gets a lip.** 174, 170 and 133 metres broke and never landed (42, 32 and 34 of them outside z -100). They ask for no foam and settle as
lace when the crest stops breaking, most after half a second, the longest after 4.3 s (Big, seed 2, metre 62.5).

**Metres with nearly no foam while a lip has landed on them** (0.2 to 1.5 s ago, less than 0.05 m³ a metre asked for): 76 before and 116 now of 7,468
looks on the first sea, 235 and 259 of 10,511 on the second, 270 and 211 of 12,229 on Medium. Every new one has landed, so none is held too long. On
the first sea the wave under 47 of the 48 new ones has nearly stopped breaking when its lip lands (under 1 kW), on the second under 20 of 39: 67 of
87. Under 17 more, all on the second sea, it breaks with 1 to 4 kW and their lip has just landed, on time: foam that starts with the lip instead of
before it takes 0.2 to 0.5 s, once 1.0 s, to pass the 0.05. The last 3 are single looks and were not traced.

**Tried and left out:** forbidding the crest the game remembers for a wave to jump back out to sea (a real one goes back 1 m between two steps, now and then
2 or 3; a false one 4 to 10 m) cures the jump, not the foam before it: 175 and 181 of 198 on the first sea.

### Two faults on the water, and their one cause (24 December 2026)

Seen in the ride: a **pale mint strip with a ruler-straight left side** where the unbroken face meets the foam (steps 2968 to 3000), and **grey
see-through smears with dark upright bands** on the water in front of the foam (step 3100, lower left). The same ride and step with the engine off,
then one layer off at a time on the held picture (`peel` and `probe` in a shot, `src/dev/foamFilm.ts`; the shot is `shots/peel.json`):

| Picture | The strip, step 2986 | The smears, step 3100 |
|---|---|---|
| engine on | there | there |
| engine off, today's game | a soft, wider mint glow, no edge | none |
| engine on, the air it writes left out, its foam kept | the soft glow, no edge | gone; clean lace on dark water |
| its foam left out, its air kept | there, wider | there, all grey |
| all air held to 0.2 | edge much softer | there |
| no air at all | gone, the glow too | gone |
| drawn band, thrown lip, spray, bed off | no change | no change |

**The cause is the air `FoamUnder.write` puts into the water** (`src/scene/foamLive/foamUnder.ts`, the two lines at `const full`). The sea's air is a
share of the volume, 0.2 at most (`AERATION.peak`). The engine writes up to 1 into the same number, as "how fresh". `foamLace.ts` reads it that way
(`FOAM_LACE.airs`, 0.03 to 0.6), but the water's own plume reads it as volume (`waterPlume`, `src/scene/water/richWaterGlsl.ts`: 15 a metre, 0.73 m deep).
- *The strip:* node x 71 has air 0, node x 72 has 1 (the sea alone: 0 and 0.1). Between them the plume is half white after 6 cm and nine tenths after
  20, but the lace only closes toward x 72. So most of a metre of water full of air lies bare, and its edge is the grid's own straight line.
- *The smears:* the sea has no air and no foam there. Of the engine's there are, from one metre to the next, foam 0.64, 0.15, 0.64 and air 0.18, 0.00,
  0.17; the plume is 86 % white at 0.18 and gone at 0.00. In the open lace one sees that as grey, and the metres without it as dark bands.
- *Mint or grey* is only the light: on the face the light through the crest colours it, with that light off the strip is grey too.

The soft mint glow is the sea's own air and is in the owner's game today, half hidden under the raised front's white.

**The cure** (`FoamUnder.keepGlow`): where the engine raises the air from a to b, it lowers the plume's depth beside it by a / b, so at every node the
glow (air times depth) stays the sea's own. No program changes, and foam and air are the same numbers as before, so the lace is too.

That alone isn't enough. The card lays air and depth out straight from node to node, each by itself, and multiplies them after. Halfway from a raised
node (air 1, depth 0.15) to one without air the depth is still half of what stands there, and the sea keeps a depth where it has no air left: of 185,183 wet
nodes at step 2986, 21,891 have a depth without air, up to 0.73 m. So a white line would stay along the grid. The nodes beside take the depth that brings the
product nearest to the sea's own halfway to each raised neighbour (least squares), and hold to their own depth as far as they have bubbles themselves.
Summed over the drawn water from the sea's fields, without a page. "Paler" and "darker" are square metres of about 7,000 whose whiteness, as far as one
sees it under the foam, is off by more than 0.05 from the sea's own (laid out between four nodes):

| What is written, step 2986 of the ride | Paler, m² | Darker, m² | Worst |
|---|---|---|---|
| air raised, depth left (until 24 December) | 738 | 0 | +0.61 |
| depth lowered at the raised nodes only | 290 | 0 | +0.48 |
| and 0 beside them where there is no air | 10 | 4 | +0.24 |
| the best depth of nine nodes at all nodes beside (220f3482c) | 1.0 | 1.3 | -0.11 |
| **the cheaper one, built** | **1.4** | **1.7** | **-0.13** |

On four other moments (the ride's 2976, 3100, 3160 and seed 4, step 488) the built one is off on 6 to 8 m², at worst by 0.22; on the mesh's
triangles, on 5 to 11 m² of all five, at worst by 0.19.

**Its price.** The first one took 0.4 to 0.5 ms more a step in Node. The built one only visits the edge of the raised air. The rest of `write` was made
faster with it, by sums whose answer is known and small lists it doesn't need: foam and air stay the same numbers.
Together `write` costs 0.04 ms more a step in Node than before any cure. In the running game, on the page's main thread, with
both versions doing the same work in each step, it is **0.07 ms**: 1.08 against 1.01 in the mean of 2,008 steps, on a full machine (standard error 0.002).

In the ride, with the first cure, the same held moments drawn three ways (`peel` with `peels: ["seaDepth", "underAir"]`; `seaDepth` is the water as before the cure):

| | Before | Cure | Engine's air left out | Engine off |
|---|---|---|---|---|
| Step 2986, steepest rise of the brightness across the strip's edge, of 255 over 3 pixels, upper half | 41 | 17 | 12 | 9 |
| the same, lower half | 40 | 26 | 20 | 13 |
| Step 3100, bare water in three holes of the lace, brighter than with the engine's air left out, of 255 | 18 to 23 | 3 to 4 | 0 | |

The smears are gone. The strip is a soft glow now, though its edge is still a little steeper than without the engine's air. At that edge the glow
itself is the sea's own to 0.01 (z -151 to -150), so the rest must be something else that reads the raised air: the lace, which is fresher and whiter there, is my guess.

The young foam is as white and closed as before: its foam and its air are the same numbers (checked for every node on three moments), and the share of
closed white in the whole picture with the first cure (darkest colour from 175 of 255, no more than 40 under the brightest) is the same to a tenth of a percentage point:

| | Before | Cure |
|---|---|---|
| Ride, steps 2976, 2986, 3100, 3160 | 33.60, 33.76, 38.32, 37.99 % | 33.57, 33.74, 38.29, 37.98 % |
| Shallows, water 0.5 to 0.8 m deep, two views at 3100 and 3160 | 36.23, 21.05, 44.67, 24.03 % | 36.14, 21.01, 44.60, 24.00 % |

With the cheaper one, drawn at 2986 and 3100 only: 33.74 and 38.22 %, against 33.77 and 38.25 before in the same run; the strip and the smears look like
the first cure's. At four times the size I see no line along the grid, with the first cure in the ride and in the shallows, with the cheaper one in the ride. With the engine off the pictures at 2976 and 2986 are the same files
byte for byte as before; only the engine loads `foamUnder.ts`.

**A trap in the tool, cured:** on a held picture the engine wrote no white under the pieces when the water was written a second time. Its clock can stand
a rounding ahead of the sea's, and `lag >= 0` in `PhysicalMode.loadFoamLive` is then false. In the game each new sea step is written once, before the
pieces move, so I expect it not to show there (read in the code, not tried). Pictures made with `looks` before 24 December, 08:35 UTC, can lack that white:
in one shot with both, three of four moments show the same picture with the white kept and with it left out.
And a held picture written again isn't the first one: the fronts have moved on by a step since. Compare the peels with `again`, not with the plain picture.

### The violet in the flat foam's hollows (24 December 2026, evening)

With `?waterMood=bold` and the sun low behind the wave, the flat foam under the pile had violet-blue patches: 86/111/138 where it was
strongest. The big-wave light takes the sun out of the foam by the foam's own colour, for red, green and blue apart. The lace tints its
hollows after that (red -0.16, blue +0.2), so in a hollow the light no longer knew the foam's colour and left blue over. Now the hollow's
tint goes into the share as well (`withMoodLace`, `foamLace.ts`), and foam is foam for all three.

| Eye 9 m in front of the breaking place, sea at | Pixels past hue 210 degrees, before | Now | The 2 % that change most |
|---|---|---|---|
| 297.9 s | 0.11 % | 0 | 77/102/125 to 77/99/110 |
| 304.1 s | 0.32 % | 0 | 86/111/138 to 85/106/117 |
| 312.1 s | 0.05 % | 0 | 67/118/126 to 72/117/121 |
| 321.1 s | 0 | 0 | |

- The same held moment, drawn with the line and without it. Foam brighter than 150 changes by 0.3 of 255 at most in its mean colour.
  From the surfer's place there was no violet at the two moments looked at.
- With the engine off, or without the big-wave light, the water's program is the same to the letter.
- What is left: the hollows are a dark slate grey now, with no light and dark of their own.

### The old foam near the eye (24 December 2026, evening)

Close to the eye the old foam read as cut paper: one even grey blue, knife edges, holes as if nibbled out. All of it is the engine's
lace (its share of the water coloured red covers every old patch), and the lace only cut a shape out and filled it. Up to 13 m from the
eye, gone at 24 m, it now lies thin and thick: a grey veil broken by the grain, and on it threads and crumbs of bubbles that are closer
together in the middle than at the rim (`FOAM_LACE.near`). In fresh foam and beyond 24 m its share is exactly 0 and the old sums stand.

| Lowest quarter of the picture, 2646 x 1718 drawn | Ride's camera, before | Now | Eye at 2.4 m, foam at 5 m, before | Now |
|---|---|---|---|---|
| Mean colour of the foam (over 105 grey, glints left out) | 121/136/141 | 131/142/144 | 122/139/146 | 139/150/152 |
| Its brightest quarter | 150/160/160 | 170/176/174 | 145/159/161 | 184/189/186 |
| Grey, 10 to 90 % | 111 to 155 | 110 to 175 | 115 to 153 | 112 to 189 |
| Share of the picture | 25.4 % | 23.9 % | 21.6 % | 20.9 % |
| Rim of a single thread, 20 to 80 %, middle and widest quarter | 1.2, 1.2 cm | 1.2, 1.6 cm | 0.7, 0.7 cm | 0.9, 1.4 cm |

- Clip 53's old foam is 179/190/205. Ours is as bright in its thick parts at 5 m, and less blue. The pile stays whiter, 212 at its top.
- **Missed to the letter:** the rim was asked for over a few centimetres. Drawn that wide (`edge` with a quarter of the fraying) the
  foam was smoke with smooth lines. What took the paper away is the veil and the threads, not a wider rim.
- Eleven sets of numbers were looked at on one held moment. More in the middles (`crumbs` 0.7 and 1.0 for 0.35) closes them, and it is
  paint again. Ripples at three times the light draw black dashes.
- The chosen one was looked at in two moments. In the upper third of the picture nothing changes by more than 2 of 255 in either.
- No texture and no look-up more. The time is not measured, and nor is the foam in motion.

## On the Wave Pool's Peeling tube (25 December 2026)

`?poolSea=foam` (or `new`, with the light), off by default; only the solo Peeling tube on Rich water has it. The same births, pieces and
flat foam as on the Canyon, behind another door:

- **The rows come from the written wave** (`tubePower.ts`, `tubeLine.ts`), half a metre of crest each. A row stands where the lip lands, and
  goes back to the crest while the first half of the void fills. The veil has a row of its own at the crest.
- **The pieces lie on the wave's own cross-sections** (`foamLanes.ts`). The page's map of the water is a metre wide and misses this crest by up to 20 cm.
- **The splash goes up with 0.6 to 1 of the speed its lip came down with** (`TUBE_LINE.rises`); the Canyon keeps 0 to 1. From nothing up
  the foam held itself together at 0.8 to 0.9 m after 0.3 s.
- **What was painted is taken away** (`poolFoam.ts`): the machine's own white, the sheet's pale fade and its round clouds of drops.
- **The list of drawn pieces and the long step** (`foamStand.ts`, `?foamPace=picture`) read those cross-sections too. In a long step the wave still
  goes on by 1/60 s at a time, and the pile is counted at once, whatever `?foamPile` says.
- **The light goes without Medium's cheaper ways** (`?lightThrift`): their map reads the Canyon's water and knows no lip. With `?mediumLight=on`
  Medium has this light here as well, whole.

How high the white stands over the trough, m: the highest pieces (99.8 %) of two moments of each wave, read back from the page
(27.97 and 28.87 s on Big, 28.70 and 29.60 s on Small, 45 m to each side). The study is `TUBE.md` on the tube's own branch.

| After the landing | Big, study | Big, ours | Small, study | Small, ours |
| --- | --- | --- | --- | --- |
| 0.3 s | 1.45 | 1.06 to 1.14 | 1.28 | 1.00 to 1.04 |
| 0.5 s | 1.93 | 1.46 to 1.92 | 1.65 | 1.09 |
| 0.8 s | 2.02 | 2.08 to 2.12 | 1.69 | 1.63 to 1.70 |
| 1.2 to 2 s | 1.79 to 1.49 | 2.08 to 2.40 | 1.50 to 1.27 | 1.78 to 1.99 |

- **First miss: too low in the first half second**, most of all on Small. The study's height is the way of the fastest piece alone. On a
  bench without air or neighbours our highest of one metre of crest reach 1.33 and 1.17 m after 0.3 s; on the page both hold them back.
- **Second miss: 0.3 to 0.7 m too high from 1 s on.** By then the white lies on the crest itself, which still stands nearly at its whole height.
- Both were accepted as they are on 25 December 2026.
- No piece lay inside the open tube at any of the four moments.
- Not built: the study's second small spray, 0.6 to 0.8 s after the landing.
- With the switch on, water and surfer are the same as without it in all 492 steps of two filmed rides.
- **The white of a closing lip comes in over a metre of crest and 0.15 s** (`softenClosing`, `poolFoam.ts`). As the last of the void
  fills, the white's row runs from the landing back to the crest, and the page's map points, a metre apart, each turned white in one
  picture. Points that whitened by more than 0.3 from one picture to the next, on a bench without a page: 60 before, 2 after.

What was found while filming whole rides on Big (`foamFilm`'s `play`; step 0 is solver second 20, 60 steps a second):

- **The closing lip comes down through the standing surfer.** Nothing holds the body under the drawn sheet. In one ride its underside
  reaches her hair at step 473, her head stands outside at 479, and she falls at 522. In another, seen by the game's
  own front view, her head stands outside from step 496 and she falls at 517. With the foam's switch off nothing of this changes: water and surfer are the same.
  The lip does strike her: in two rides of this kind, 58 and 55 small blows in the last 0.8 and 0.6 s before the fall, together about 1.3 m/s
  downwards, the largest single one 0.15 m/s. But each piece of the sheet strikes once and then lets her through.
  *What a cure would need:* the weight of the water lying on her, in every step and not once a piece, and a limit that keeps head and
  chest under the sheet's underside until she crouches or falls. The sheet's thickness, speed, mass and underside are already in
  `PoolCurtain` (`forEachContactNear`, `under`), and `SurfZoneRunner` hands the sheet over with `session.strike`. The push belongs in
  `AttachedRider.resolveLipContact`, so that the legs and the balance feel it. It changes when rides end, so the rides must be counted again.
- **The film's cuts.** The second ride ends at step 478, the last picture before her head stands out. The third ends at step 558, before
  white fills the picture. A dissolve of 0.4 s leads from ride to ride.
- **The lip's front edge can look cut with a knife, open.** Seen from ahead or from the front it is a slanted curve: in the front view, the
  side view, the view from behind and the overview it stayed so through a ride and 6 s after the fall. Swung 45 degrees to the right (a
  camera put where that view stands), the front view shows it nearly upright 0.4 s after the fall and as a straight vertical line from about 1 s.
  It is the edge of the lip's own sheet, not of its white. With `poolSea` off the same view shows the same straight edge 1.05 s after the fall.
- **The camera at a fall.** `?fallView=steady` now works in the pool too; it was left out because the pool stops the camera's lead itself.
  That guard left the point the camera follows jumping from the board to the body, half a metre in one picture. At the first ride's fall
  the picture changed by 19.9 of 255 in one step (8 to 10 is usual there); now nothing stands out. Without the switch the pool's camera is as it was.

Under the water and through it, with the new light (`poolUnder.ts`):

- **The tail and the back leg in the wall** were bent out of shape and green. The page's metre-wide map misses this crest by up to 20 cm, and
  their light, worked out already, was lit a second time as water. Now they stand under the wave the pool draws, are lifted square to the
  face where the line of sight leaves it, and are lit once. At the two filmed moments (27.5 and 27.83 s, 8 to 35 cm behind the face) a point is
  shown within 0.05 degrees of the exact bent ray; before, up to more than half a degree beside it. Both cures come from the Canyon's steep wall.
- **The surface seen from below** was almost black and has the day's blue-green again (`withPoolBelow`): the pool's bounced light and its
  floor's had been left out for that side. The mean of the upper part of a held picture inside the wave at 28.33 s: about 24, 74, 86 of 255 by day; 22, 33, 38 before; 24, 74, 85 now, with the light alone.
- Known, and the same in today's look: a bubble close to the eye under water is a pale grey square (`BubblePoints` draws points without a picture).

What the look costs and what was saved on it is in `COST.md`, "On the Wave Pool's Peeling tube". The graphics card's timer adds up
work that overlaps: never use it for a total, nor for `?foamPile=two`.

# Part 1: power and the life of a section

## The section

The first wave on the outer arm toward −x, from x −155.5 to −146.5 m (ten columns).

| What | Measured |
| --- | --- |
| Who owns its breaking cells | One wave of the front, id 1000003 (group 1), until it is dropped near the shore; the cells then have no owner and the section goes on as one track |
| First white | Steps 73 to 277, the crest 110 to 88 m from the still waterline |
| Touchdown | Steps 142 (x −146.5) to 343 (x −155.5), 0.65 to 1.5 s after the first white, the crest 103 to 81 m out. At x −150.5: step 201, solver time 31.35 s, 96.5 m out |
| Foot (the last breaking cell; the white drawn today reaches further by step 606) | 4.1 to 4.6 m ahead of the crest while it rolls, 2.5 to 3 m near the shore. It travels from about 92 m out (x −150.5) to the still waterline: some 92 m in 18 s |
| Pace | 6.0 to 6.7 m/s, then 4.1 to 4.7 m/s inside 25 m |
| Power | 1.0 kW/m around touchdown, 3.4 at step 426, 5.2 at step 606 (the most read), 1 or less from step 846 but for 1.5 at the waterline |
| End | The feed stops at step 1264 to 1290, at the waterline; lace from about step 1379 to 1419 |
| Energy let in | 30 to 40 kJ a metre |

It is a good test piece because it stays one crest, lands once a column, in order along the crest but for one, and crosses 90 m of water.

## Which layer makes which white

Steps 330 and 426, each layer switched off in turn (`foamFilm`'s `layers`); the share of the picture that changes by more
than 14 of 255:

| Off | Low, 426 | Above, 330 | Above, 426 |
| --- | --- | --- | --- |
| Clumps | 0.5 % | 0.1 % | 0.8 % |
| Raised surface | 0.8 % | 0.7 % | 8.1 %, and the picture gets lighter |
| Lip | 0.0 % | 1.2 % | 1.5 % |
| All three | 1.1 % | 2.1 % | 10.3 % |

**Nearly all the white on this section is the water's own shading.** Switched off together, the three layers leave the
white where it was. The raised surface comes late: at step 330 it reaches x −139 and at step 426 x −148, 12 m and more
behind the first white, and where it is it greys the white more than it adds. The lip is a separate small shape beside the foam's end, and is missing at step 240.

## The power rule

**Replaced on 23 December 2026** ([POWER.md](POWER.md)). The yardstick below, the eddies' work, is only about half of what a breaking crest loses; the rest goes in the solver's shock scheme.
A jump's power is now **1025 × √(its largest breaking strength) × (the loss of a full bore from the water ahead up to the crest)**, 83 to 92 % of the whole loss on three seas; the root is a fit.
The rule below read about a quarter of it on Big. It stays for one thing, the energy a lip in the air takes up (`BreakingPower.lip`), until the lip has a limit of its own.

A jump is a run of breaking cells down one column, joined over gaps up to 2 m. Two jumps in a column were never closer than
4 m, and all but 55 of 92,574 pairs were 12 m or more apart. **Power per metre = 1025 × (the jump's largest breaking strength) ×
(the loss of the whole step, from still water up to its highest breaking cell).**

The yardstick is the work the solver's own breaking eddies take out of the current, `−(q·viscous)/h` summed over the cells.
It cannot drive the foam itself: it swings in sign, is only the last substep's, and the graphics card does not hand it back
(`DEVICE_READBACK`).
Solver time 29 to 43 s, x −190 to 190, z −140 to 0, mean kW over the window; `r` and the middle ratio are per 1 s × 10 m × 10 m:

| Rule | 1 m grid (the game's) | Rows of 0.5 m | Columns of 0.5 m | Ratio to the eddy work, middle | r |
| --- | --- | --- | --- | --- | --- |
| Sum of the cells (as the air is fed) | 1173 | 2614 | 964 | 0.71, 0.81, 0.66 | 0.66 to 0.69 |
| Largest single cell | 703 | 875 | 594 | 0.41, 0.28, 0.37 | 0.66 to 0.67 |
| **Largest strength × the whole step** | **1233** | **1909** | **1038** | **0.81, 0.74, 0.76** | **0.81 to 0.86** |
| The solver's eddy work | 1382 | 2422 | 1217 | 1 | 1 |

- The chosen rule follows the eddy work best on every grid, and its ratio moves least.
- Its watts still change with the grid, because the sea does: with rows of 0.5 m the solver itself loses 75 % more there.
- Taken up to the crest instead of the highest breaking cell, it counts 1.7 times the eddy work, so it is not.
- It counts the breaking behind each front in full (`feltBreaking`). The whitewater's strength, which the air is fed, is
  thinned for the picture while a section is young: those cells keep 66 % of their energy, 14 % of the total.
- Over 34 s the tracks took in 38.43 MJ and missed 0.004 MJ (jumps under 50 W/m); held + thrown + body + spent balances to
  one part in 10¹³. The solver's eddies took 45.3 MJ, the cell sum 33.0 MJ.

`FoamField.boreDissipation`'s comment said m³/s³; it is m⁴/s³ and now says so. The number was right.

## The life

Rules and constants are in `foamSections.ts`. The body's 3 s and the feed's quarter are set by judgement, not measured.
Over 34 s and 400 columns: 1171 formations, 1124 landings, 37 merges, 338 times a head was fed again, and 173 breaks on a
crest that had already landed, taken up without a second landing. 12 formations still followed a collapse on the same crest
within 8 s, all within 9 m of the waterline and none over 0.7 kJ a metre.

The raw power swings by a fifth about its own half second, as the crest crosses the solver's rows. The two stores smooth
it (the body to 0.1 %), so a drawing should read them and not the raw power.

**What the page is handed** is what `BreakLine` reads, 14 numbers a section; it was 36 while the earlier roller was drawn from them. The changes in
a track's life are written down only where a tool asks for them (`FoamSections.logs`). Old code beside new on the reef sea, 32 s of two seeds:
all 2.8 million rows of the breaking line are the same to the bit. A step's tracks cost 0.45 ms on the processor instead of 0.55, handing them over
0.18 instead of 0.24, reading the breaking cells 0.18 as before; measured side by side in one run, with other work running.

## Unchanged by it

`ride-same.ts`: a surfer put on the face at solver time 31.5 s at x −162, upright 5.2 s along the wave, turned back into the
foam and fell. 961 steps, off against on: water height, both flows, breaking, felt breaking, felt roller, air, its depth,
turbulence, board and rider are the same bits at every step. Drawn every step or every third, the 4014 events are the same.
With the graph hidden, all 24 pictures (six steps, four cameras) are the same pixels as with the switch off.
On the normal page, with the sea in its worker and the water on the graphics card, the sections arrive and are drawn (664 to
730 at once) with no error; whether a ride is the same there was not compared.
One step costs 0.22 ms on the processor, with other work running.

**When code that did nothing is taken out, the pieces are the same to the rounding, not to the bit** (24 December, three switched-off tries
gone; reef sea, seed 4). A build repeats itself to the bit. Old against new, births and pieces are equal to the bit for the first 8 steps; at
step 12 one piece of 1,886 differs, by less than 0.001 mm; at step 80, 56 of 3,762, by 0.03 mm at most. After 300 steps the rounding has grown to
4 mm in the middle, and later to other places of the same pile. The water is the same to the bit at every look. A guess, not shown: the graphics
compiler orders the sums differently. To compare two builds piece by piece: `ring` in a film's shot (`src/dev/foamFilm.ts`).

## To run it again

`trace.ts` (breaking cells and the eddy work), `rules.py` (the table above from it), `sections.ts` (events and tracks), `ride-same.ts`, `births.ts` (part 5's numbers) and `shoot.mjs` say how in
their first lines. Part 1's shot is [shots/section.json](shots/section.json): four cameras, 1280 × 720; the low, rear and above cameras run with the crest at
6.35 m/s, the side camera stands still. The large files are not kept.
