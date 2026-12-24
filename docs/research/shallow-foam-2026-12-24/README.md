# The foam strips on the beach's shallow water (24 December 2026)

At the Canyon's beach, on the straight map (`canyonLine=reef`), white lay on the shallow water like a rug with straight
sides. This is the cause, the cure and the counts. Every number is measured with `probe/toe.ts` on the processor's sea,
seed 1, unless it says otherwise. The cure draws only: it never changes the water, the felt foam or the ride.

## The cause

The drawn band remembers how far below its crest each wave's white reached. Where a crest's oldest lens was gone and only
newer pieces were left, nothing corrected that memory. Those columns were drawn 5 to 13 m past the roller's own toe, as
far as the last 2 cm of water, beside columns that ended at the toe. The largest jump between two neighbours in the
shallows was 24.6 m (Big, 50 to 70 s).

Big, 79.62 s: at x 63.5 to 69.5 the roller's own toe lies at z 3.1 to 3.2, the band was drawn to 13.1 to 11.9. Now it ends
at 3.3 to 3.4. Of 8,086 jumps between neighbours on Big (40 to 100 s) 7,422 came from this memory.

## The cure (`canyonLine=reef` only)

- `src/wave/drawnBand.ts`: a crest left with nothing but newer pieces lets its remembered reach go down to what its lens
  measures now, within about 0.3 s (`DRAWN_BAND.reachRelax`, `BandPieceLook.foot`).
- `src/wave/drawnEdges.ts`, `lobeToes`: over water shallower than 0.8 m (none of it from 1.4 m) the lower edge rises
  unevenly from a piece's end or a step, by about 1.4 m a metre. The cut is a share that grows evenly with the depth and,
  after a lip came down, with its age. It only ever shortens a reach.
- `src/wave/SurfZoneSimulation.ts`, `writeRollerByCrest`: calls both on the straight map alone.

A slower reach (1.2 s) was tried and dropped: it left 773 ways back in deep water on Big instead of 274.

## The counts

Looks: 30 a second. A jump: neighbours on one crest whose toes lie over 5 m apart. In the shallows: the farther toe over
water less than 1 m deep at rest. A way back: a column's drawn reach over 2 m shorter than 0.3 s before.

The whole minute was counted with the first version of the lobed edge, whose cut set in at once with the depth:

| | Big, 40 to 100 s: today | cured | Medium, 60 to 120 s: today | cured |
|---|---|---|---|---|
| Looks with a jump in the shallows, of 1,800 | 909 | 0 | 782 | 0 |
| Jumps in the shallows | 6,684 | 0 | 4,463 | 0 |
| Jumps further out | 1,402 | 646 | 893 | 600 |
| Lone pieces at the water's edge | 134, longest 8.0 s | 64, longest 2.6 s | 36, longest 8.7 s | 2, longest 0.6 s |
| Straight sides a look | 5.9 | 0.9 | 5.0 | 0.8 |
| Ways back, water over 1 m | 2,123 | 274 | 898 | 410 |
| Ways back, shallows | 5,594 | 1,058 | 4,401 | 91 |

The version in the code was counted on a recording of the drawn table (`probe/lobes.ts`), which gives the sea's own
drawing of the first version back (0 of 278,745 entries differ on Big, 6 of 423,582 on Medium):

| | Big, 50 to 70 s: today / first / now | Medium, 60 to 90 s: today / first / now |
|---|---|---|
| Jumps in the shallows | 3,056 / 0 / 0 | 3,451 / 0 / 0 |
| Ways back, water over 1 m | 1,112 / 100 / 98 | 826 / 410 / 338 |
| Ways back, shallows | 2,763 / 547 / 547 | 1,463 / 91 / 106 |
| Ways back over 5 m: looks (places) | 2,445 (408) / 14 (5) / 8 (4) | 840 (129) / 163 (27) / 149 (23) |

What is left over 5 m on Medium:

- 83.9 s, x 98.5 (10.4 to 1.5 m): a new lip lands along the crest and its short white takes the column over from the older
  band. A real piece ends; today's drawing does the same.
- 72.27 s, x 77.5 to 80.5 (8.2 to 0.9 m): a new lip lands in the middle of an old band. The same in today's drawing.
- 65.4 s, x 153.5 (29.0 to 23.0 m): the only one today's drawing has not. A faint tongue two columns wide goes down over
  about a second; today it stays until 67 s and then drops 19.7 m at once.

**The white the cure leaves out** (cells of today's band in the shallows): 163 m² a look on Big, 40 to 100 s. The sea's own
foam is over 0.3 on 4 % of it and over 0.1 on 18 %; 10 % lies on water under 5 cm. On Medium, 60 to 90 s, 187 m² a look,
with foam over 0.3 on 0.2 %. So it lay on clear water ahead of the roller.

## What stays the same

- The sea and the ride, to the bit: Medium, seed 1, the owner's switches, 85 s, `probe/same.ts` on the build before
  (447e33803) and on this one. Once a second a digest of the water, the breaking, the foam, the air and the felt
  whitewater, and the surfer's whole state. Four surfers paddled in, stood up and rode. All 100 lines are the same.
- Every other map: the cure's two calls stand behind `canyonLine=reef`. The same proof on `canyonLine=straight`, with the
  drawn table in the digest, is running; its result is added here.

## The price

Still being measured; added here when it is in.

## Open points, seen and not cured

- Seen from straight above, the lace on the water repeats: the same star-shaped patch stands in a regular grid, about 12 m
  apart (Medium, 98.9 and 109.4 s).
- Seen from straight above, the edge of the dry sand runs in right-angled steps. From the sand (eye 3.2 m up) it does not
  show, even with the picture's contrast pushed far up (Medium 98.5 and 109 s, Big 79.6 s).
- The cured roller ends in one long, slightly ragged line, not in lobes: once the reach is right there is hardly a jump
  left to round.
- Lone pieces of white at the water's edge are left: on Big the longest stays 2.6 s (x -39.5, from 40.8 s, up to 17 m
  wide), with the same place, time and size in today's drawing. Its picture is still to be taken.

## The probes

All need `ADDRESS`, a file with the game's switches, and `OUT`. Bundle them for node, for example with
`npx rolldown <probe>.ts --platform node --format esm -o <out>.mjs`.

- `probe/toe.ts`: the count and the tables; `ARMS=before,after` draws today's and the cured table of the same sea, in turn,
  and times both; `REC` records the drawn table.
- `probe/lobes.ts`: the lobed edge tried again on such a recording, in seconds.
- `probe/same.ts`: the digests of sea and ride, to compare two builds.
- `probe/offset.ts`: the page's clock less the solver's. The times here are the solver's; for seed 1 the page
  (`status.seaTime`) is ahead by 130.809 s (Small), 274.409 (Practice), 183.815 (Medium), 257.917 (Big).
