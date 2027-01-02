# The white pile behind the lip, and the reef: the water-physics advisor's second answer

*2 January 2027, 03:09 UTC. The advisor's words, asked by the coordinator on the M1 after the new tube was built and ridden.
[M] measured in a source or a stored run that was opened, [S] sourced through the project's own pages, [J] reckoned or judged.
All for H 1.8 m and 5.8 m/s. Nothing was ridden or drawn for it.*

**Corrections to the first answer.** It said the steady crest alone would cure the ride. Wrong: the face did. The water drawn off
ahead of the foot is real, but it stops the catch, so it is left out.

**Check first: the floor may be switching the foam off.**

- `tubePower.ts` ends the breaking once the pour is over and the height is under 0.4 of the still depth. Over 5 m that is 2.0 m, so
  a 1.8 m wave stops being fed 1.2 s after the landing. Over 3.5 m it stops at 1.4 m.
- `most: 5` also cuts everything at 5 s. Make it 8.
- The foam law (`A = P/(ρgcβ)`, limit 0.35 H²) is full at about 10 kW/m, and it forgets over c/(gβ) = 3.9 s [J]. A gap of 0.6 s
  should thin the pile by only about 15 %. So the missing feed may not be the whole cause of the dark tears.

## 1. Feed

Pay the foam from the landing on as a standing bore does, but ease the bore in over 1.2 s. Under a pouring lip there is no standing
bore yet, and full power from zero counts the same loss twice. Take its height from the falling water of section 2.

| s after the landing | 0.3 | 0.5 | 0.8 | 1.2 | 2 | 3 | 5 | 8 |
|---|---|---|---|---|---|---|---|---|
| Lip, as measured, kW/m | 45 | 45 | 41 | ~22 | 0 | 0 | 0 | 0 |
| Bore, 1.15 to 1.35 m of water ahead [J] | 4 | 9 | 16 | 19 | 16 | 14 | 10 | 7, then off |

Sum to 8 s: the lip about 52 kJ/m, the bore about 90. Together that is the section's loss from 1.80 to about 1.0 m, its energy taken
as ρg × 6.5 m × H² [J].

## 2. Height and life

| s after the landing | 0.3 | 0.5 | 0.8 | 1.2 | 2 | 3 | 5 | 8 |
|---|---|---|---|---|---|---|---|---|
| Water, H [J, from the account] | 0.97 | 0.94 | 0.90 | 0.85 | 0.79 | 0.75 | 0.67 | 0.57 |
| Top one sees, with foam and splash, H [J] | 1.0 | 1.0 | 1.05 | 1.05 | 0.95 | 0.88 | 0.75 | 0.60 |

- Let the water fall and the foam fill. That ends the conflict between look and feed: the top stays at the wave's height without
  holding the water there.
- Checks: Dally over 2.5 m of water gives 1.34 m at 3 s and 1.07 at 8 s [J]. Over 1.35 m it gives 0.85 and 0.56, so the floor behind
  matters. The project's stored breakers swing between 0.65 and 1.17 H in the first 1.3 s [M].
- Length along the crest [J]: the top over 0.85 H for 3 s is 8 m (open wall) to 14 m (barrel section); over 0.6 H for 8 s, 21 to 36 m.

## 3. White

- **Where closed [J]:** at the landing line from 0.2 s. From the toe to the crest by 1.0 to 1.2 s, when the void is half filled. From
  then to 1.5 m behind the crest. No dark hole over 10 cm until 3 s.
- **3 to 8 s [J]:** closed on the upper half of the front. Holes of 0.1 to 0.5 m open from the toe up and from the back.
- **Thickness at the 0.35 H² limit:** about 13 cm at 10 cm behind the toe, 20 at 25 cm, 28 at 50 cm, 36 at 1 m, 60 at the crest [S].
  About 2 cm is already opaque [S].
- **Left behind:** a dense mat 1 to 12 cm thick [S], closed for about 2 s [J]: 8 to 12 m of white behind the crest. Lace to 10 to 15 s,
  threads to about 30 s [J]. The next wave comes at 10 s, so thin that lace in front of its clean wall.
- **Brightness:** reflectance averages 41 % over the first second and 16 % over ten [S, Koepke]. Keep the 0.50 to 0.55 cap. The pile
  must win by being closed and having relief, not by being whiter.

## 4. Surface

Drop both sine waves. Shared noise in three sizes, rolling from crest to toe.

| Lumps | Across | Height, peak to valley | Life |
|---|---|---|---|
| Heaps | 1.5 to 3 m, growing with age | 0.3 to 0.5 m | 1 to 3 s |
| Lumps | 0.5 to 1.2 m | 0.15 to 0.3 m | 0.5 to 1 s |
| Crumbs | 0.1 to 0.35 m | 0.05 to 0.12 m | 0.25 to 0.6 s |

- Basis: laboratory bores have a height spread of 0.13 to 0.4 and features of 0.5 to 3 times the depth ahead, pulsing at 0.1 to 1 Hz at
  this scale [S, Wang, Leng & Chanson 2017]. The split into three sizes and the crumbs' height are [J]. Halve the heights by 4 s [J].
- The toe strays about 0.17 m (0.14 of the depth ahead), at 1.2 to 1.6 m and 6 to 13 m along the crest, fingers living 0.25 to 0.65 s
  [S, Leng 2015].
- It surges: a lab plunger shows three splash cycles in about 0.55 of a wave period ([Erinin 2023](https://arxiv.org/pdf/2210.01925),
  text to figures 9 and 10) [M], about 0.7 s each at this size [J]. Give the heaps that beat, each lane on its own release clock, fading
  after two or three.

## 5. Reef

Move the bar. The new break runs at 56° to the beach on the wall and 42° in the barrel section, so a straight 34° bar cannot follow it [J].
Lay it along the release itself, `z(x) = focus.z + skew·x + speed·release(x)`. Distances are shoreward of that line, along the crest's
travel [J].

| Place | Still depth | Water there between waves |
|---|---|---|
| Ahead, to −30 m | 3.0 to 3.5 m | 2.5 to 3 m |
| Climb, −25 to 0 m, about 1:14 | 3.3 to 1.6 m | |
| Under the crest at release, the landing (8 to 15 m) and the young pile, 0 to +18 m | **1.6 m** (1.4 to 1.8) | about 1.15 m |
| Down again, +18 to +35 m | 1.6 to 2.5 m | |
| Behind | **2.5 m**, not 4.5 to 5 | about 2 m |

- Why 1.6 m: it makes the bore strong (its height over the depth ahead about 1.5) and leaves room for bubbles about 0.5 m down [S]. Surf
  Ranch's bar is at 0.95 m for 2.25 m waves ([Feddersen 2023](https://falk.ucsd.edu/pdf/Feddersen2023JFM_WindEffectsWaveShape.pdf)) [M].
  Ours can't go that low, because the written trough would leave about half a metre.
- Why 2.5 m behind: the breaking then ends at 1.0 m of height, about 8 s, as in the table.
- Look: the owner wants the face darkest. A pale bar brightens face and trough, so give it a darker, blue-grey floor and keep light sand
  out from under it. Remove the old bar wholly, or it shows as a pale stripe crossing under the wave.
- Risk: `sampleCurrent` reads the depth, so the new floor can change the rides. Ride again before any look is judged.

**Not known:** no source gives a pile's height over time at this size, and none is known that measures how long a field pile stays
closed. Those rows are the ones to settle by eye against the owner's clip.
