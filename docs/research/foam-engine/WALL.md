# Does the foam grow down the face as in clip 51?

23 December 2026. **No. Two things differ: the foam starts too late, and our face is twice as long.** 0.35 H² is not what holds it back. The change below is built since, behind `?foamStart=crest`; the tables here are of the engine as it was (`landing`).

Measured with nothing changed in the code (`wall.ts`, `wall.py`): Canyon, Big, seeds 4 and 7, the owner's address, 84 s each, on the processor. I followed 153 ends of breaking crest (71 and 82; one that stops and starts again counts twice), 3,006 moments, on waves of 1.9 to 3.2 m, middle 2.23 m. An end counts when the crest goes on unbroken past it and it runs along the crest at 0.5 to 15 m/s. The middle one runs at **5.0 m/s** (tenths 2.1 and 7.9). The solver has a place every metre, so half metres would add nothing.

## Today, by metres behind the end

The middle; the tenths in brackets. The lower edge is the share of the face from the crest down. The top is worked out from the front's shape, not seen.

| Behind | Seconds since it broke | Lip still in the air | Foam, m³ a metre | Length, m | Lower edge | Thickness, m | Top, in wave heights | At the limit | Clip: lower edge |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 m | 0.3 | 87 % | 0 (0–0) | 0 (0–1.1) | 0 (0–5 %) | 0 (0–0.09) | 1.0 | 1 % | 35–60 % |
| 2 m | 0.45 | 78 % | 0 (0–0.4) | 0 (0–2.0) | 0 (0–16 %) | 0 (0–0.18) | 1.0 | 1 % | 60–90 % |
| 3 m | 0.6 | 68 % | 0 (0–0.7) | 0 (0–2.8) | 0 (0–29 %) | 0 (0–0.24) | 1.0 | 1 % | 80–100 % |
| 4 m | 0.8 | 54 % | 0 (0–1.0) | 0 (0–3.3) | 0 (0–39 %) | 0 (0–0.29) | 1.0 | 2 % | 100 % |
| 5 m | 1.0 | 29 % | 0.3 (0–1.4) | 1.8 (0–3.9) | 11 % (0–47) | 0.15 (0–0.33) | 1.06 | 2 % | |
| 6 m | 1.2 | 19 % | 0.6 (0–1.8) | 2.6 (0–4.4) | 20 % (0–57) | 0.22 (0–0.37) | 1.08 | 3 % | |
| 8 m | 1.6 | 13 % | 1.0 (0–2.5) | 3.3 (0–5.3) | 32 % (0–70) | 0.29 (0–0.45) | 1.10 | 4 % | |

## What holds it back

Lower edge, middle, on the same waves with one rule changed at a time (worked out beside the engine, not built). "Steep" lays the same foam along a face 1.7 H long, the advisor's: a third of the height upright, a third at 62°, the rest gentler.

| Behind, in wave heights | 0 | 0.35 | 0.7 | 1.05 | 1.4 |
| --- | --- | --- | --- | --- | --- |
| The advisor's edge | 0 | 48 % | 75 % | 90 % | 100 % |
| Today, our face / steep | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| **Foam from the first moment**, our face / steep | 2 / 35 % | 9 / **60 %** | 15 / **72 %** | 20 / **78 %** | 25 / **83 %** |
| A front filled to 0.35 H², our face / steep | 77 / 100 % | 78 / 100 % | 80 / 100 % | 82 / 100 % | 82 / 100 % |
| Water in the front, H²: advisor (corrected in [START.md](START.md)) | | | | | 0.10 |
| Water in the front, H²: today / from the first moment | 0 / 0.01 | 0 / 0.02 | 0 / 0.03 | 0 / 0.05 | 0 / 0.06 |

- **The start.** A front gets nothing until its lip lands, about 0.8 s after it breaks. At 5 m/s that is 4 m of bare crest. A steep reef alone does not cure it: the advisor's lip still falls for 0.55 s, 2.7 m.
- **The growth** is next, and right in kind: without it (all the foam at once) a steep face would be covered at the end itself, which the clip doesn't show.
- **The length** `3.3 √F` is not in the way on a steep face: 0.12 H² covers all of it. On ours, 3.6 H long, even 0.35 H² covers only 82 %.
- **The limit.** 1 to 4 % of the fronts are at 0.35 H² in the first 8 m. It stays right for a grown roller. The advisor's first, smaller limit near the end (0.05 to 0.2 H², dropped since) would bind in about 5 to 7 % of the moments and moves no middle value, because the growth already keeps the foam below it.

## The one change I would make

**While the lip falls, feed the front with what the wave loses beyond the lip's share.** That energy is measured already and now makes no foam (`FoamSections.aloft`, 6 to 7 % of all). The lip keeps its own reading. No new number. At 1, 2, 3 and 4 m a steep face would be covered to 66, 75, 82 and 87 %, against the clip's 35–60, 60–90, 80–100 and 100 (± 15 points): a little too much in the first metre, a little too little at 4 m.

On today's face that gives 10, 18, 24 and 29 %. **The rest is the slope:** our face stands at 20° in the middle half (tenths 16 and 24) and is 3.6 H long, against 1.7. No foam law should make up for that.

## Built: `?foamStart=`

`landing` is the engine as it was. `crest` feeds the front from the first moment on every wave. `steep`, the default, does so only on the reef's very steep strip and lands the lip after 0.36 √H there; the strip isn't built yet (`onSteepStrip` in `foamStart.ts` answers 0), so today it equals `landing`. The ruling is in [START.md](START.md). Measured in the engine on the same two seas:

| `crest`, behind the end | 1 m | 2 m | 3 m | 4 m |
| --- | --- | --- | --- | --- |
| Lower edge, our face (tenths) | 11 % (2–33) | 18 % (5–45) | 24 % (8–55) | 30 % (11–63) |
| The same foam along a 1.7 H face | 66 % (38–83) | 75 % (53–95) | 82 % (63–100) | 87 % (69–100) |
| Thickness, m | 0.14 | 0.19 | 0.23 | 0.26 |

| Share of all the wave loses | Seed 4, `landing` | `crest` | Seed 7, `landing` | `crest` |
| --- | --- | --- | --- | --- |
| Taken by the sections | 94.67 % | 94.67 % | 93.22 % | 93.22 % |
| Lost beside a falling lip (`aloft`) | 5.33 % | 5.33 % | 6.78 % | 6.78 % |
| … of it into the front (`early`) | 0 | 5.36 % | 0 | 6.98 % |
| Handed to the live foam | 94.67 % | 100.03 % | 93.21 % | 100.18 % |

- `taken + missed + aloft` is all of the loss, to 13 digits, in every run. The 0.03 and 0.18 % too much comes from moments when the lip's own reading is higher than the whole loss: the lip keeps that, as before, and nothing is taken back from the front.
- **`landing` and today's `steep` are the same to the bit** as commit 87bf9ef69: sections, door, fronts and thrown pieces at each of the 5,761 and 5,760 steps, and the water too.
- **White ahead of the breaking point:** no foam lies on a crest that hasn't broken, in 0 of 535,000 and 626,000 rows. Within 8 m past the 4,223 and 5,670 ends looked at there is some old foam (658 and 1,566 rows; 658 and 1,552 with `landing`): crest that broke before and has stopped. Two of those rows, on seed 7, are new in kind: a lip that never landed now leaves a little white.

## Not settled

- With the change the front holds 0.06 H² of water at 1.4 heights, about 60 % of the advisor's corrected estimate from the picture (0.08 to 0.13).
- The steep numbers use the power and the speed of today's waves. The steep reef will have its own, so this must be measured again there.
- The motion lays the front level, `3.3 √F` ahead of the crest. On a steep face it has to lie along the face, or it reaches past the trough.
- The clip gives no speed for the end. If its wave peels faster than 5 m/s, its foam grows faster than ours.
