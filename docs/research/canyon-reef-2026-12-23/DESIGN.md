# The Canyon with straight waves and a bigger reef: part 1

The water advisor (Claude, Opus 5.6), 2026-12-23. The owner's words of the day: waves "straight parallel to the beach", no rounded part, a bigger reef area, and on it a very steep section that forms a tube. Part 1 is the map and the waves on it. The steep face and the tube are part 2.

All numbers are measured in the game's own water solver unless they say "worked out" or "guessed". Nothing here is in the game: the floors, the hold and the change to the solver live in `probe/` (`hooks.patch` holds the scratch edits to two source files; it is not applied).

## Why the waves are rounded today

Two causes, about equal.

1. **The swell itself.** It is made of 64 waves whose directions differ (the spread, `spreading` 150). With no floor at all, by linear theory over 390 m of beach and 240 s, its crests bend 19 to 23 m (median, seeds 1 and 2), and the lowest part of a crest is a third as high as the highest. No floor can take that away.
2. **The floor.** Three sandbars with a point each: a wave is slower in shallow water (speed goes with the root of the depth), so its line folds around each point. With a straight swell (6000) on today's floor, Medium seed 1 still bends 11 m at 120 m out, 15 at 100 and 21 at 60.

So both have to change. A slanted edge right across the map was tried and dropped: it bent a straight swell 20 m at 100 m out and 29 m at 60 (Medium seed 1), because any lasting difference in depth bends the line.

## What makes the wave peel then

On a floor that is the same all along the beach a straight wave breaks everywhere at once. So the peel is a rule, not the sand: the wave may not break until the white has reached it (the game's held break, `CanyonHold`, with one starting place instead of three). One patch 18 m wide starts it, and the white runs along the crest at a set pace. The line of the white against the beach is then pace against crest speed: 6 m/s along and 5.3 m/s in is 41 degrees. The reef's edge lies at that same angle, so the white meets it all the way.

## Why a waiting wave shrank, and the cure

In the first screens a held Medium wave fell from 1.9 to 1.0 m before the white came. That was neither the terrace nor the hold. The solver cuts the tops off sharp crests: its one-metre cells and the limiter on its slopes (monotonized central) flatten them a little each step. In a strip 48 m wide, Medium seed 1, held everywhere, the biggest wave at 100 m out is:

| Cells across shore, and the slope rule | Height at 100 m out |
| --- | --- |
| 1 m, today's rule | 1.10 m |
| 1 m, third order with a limiter | 1.13 m |
| 1 m, third order, no limiter where the wave is smooth | 1.48 m |
| 0.5 m, today's rule | 1.73 m |

The third row is what the screens below use (`k3`). It needs the same change in the graphics-card version of the solver before it can be in the game. December's finding that a held wave loses a third of its height was mostly this.

## The layout

**Settled:** the coordinator reported at about 14:21 UTC that the owner said yes to the picture from above (straight over the whole beach, the 135 m reef, the wave running to the surfer's right). The steep face on this reef is in `STEEP.md`.

**The map is turned round, the coordinator's decision of 14:05 UTC:** every x changes sign against the screens below, because the wave in the owner's video runs to the surfer's right and the game's own stance then faces it as in their picture. The table is the turned map; the tables of results further down were run before the turn and keep their own x.

x runs along the beach from -200 to 200 m; distances out are from the waterline.

| | Practice and Medium | Big |
| --- | --- | --- |
| Terrace, the same all along the beach | 2.6 m deep at 215 m out, rising to 1.7 m at 50 m out | 3.5 m to 2.5 m |
| Outside it | 1:25 down to 5 m | the same |
| Inside it | 1.7 m to the waterline over 50 m | 2.5 m to the waterline over 50 m |
| The white starts | x 126 to 144, about 205 m out | the same |
| It runs | toward -x, the surfer's right, asked 6 m/s, measured 6.7 | asked 7, measured 7.5 |
| Beach part | x 135 to 55 | the same |
| Reef | x 55 to -45, a ridge slanted at 42 degrees, its edge from 150 m out at x 55 to 60 m out at x -45 | the same |
| Reef's top | 1.1 m deep, 14 m wide | 1.7 m deep, 14 m wide |
| Reef's faces | 1:7 seaward, 1:8 back down to the terrace | the same |
| Past the reef | x -60 on: no break until the beach, the way out | the same |

The three sandbars with their points, the channel and the bowl go. The terrace has to follow the size of the day: Big on Medium's terrace broke by itself far out and halved (3.3 m to 1.6 m at 100 m out). Real bars do move out and deepen in bigger swell, but over days, not when a player changes a setting.

## What each swell gives (Medium, seed 1, the new map, 38 s)

Bend of the whole line over the map (390 m), median, at three distances out, by the coordinator's reader:

| Spread | 140 m | 100 m | 80 m | 60 m |
| --- | --- | --- | --- | --- |
| 150 on today's floor | 24 | 20 | 21 | 24 |
| 600 | 10 | 13 | 17 | 28 |
| 1500 | 7 | 7 | 10 | 20 |
| 6000 | 3 | 5 | 7 | 11 |

Big bends the same with 1500 as with 6000 (6 m at 100 m out, 7 to 8 at 80). 6000 means the wave directions lie within about 1 degree; that is narrower than any measured sea (worked out). From the beach at eye height I see no difference between 600 and 6000 in a plain drawing; from above 6000 looks ruled. The sets, the lulls and the different heights stay: they come from the periods, not from the directions.

## The new map against today, two seeds each

Bend of the whole line over the map, metres, median, by the coordinator's reader. The new map: 50 s of sea, 1 m columns, spread 6000. Today: Medium and Big 60 s at 1 m columns; Practice seed 1 only, 30 s at 2 m columns, too few lines to read inside 120 m.

| Sea | 140 m | 100 m | 80 m | 60 m | Today at 100 / 80 / 60 m |
| --- | --- | --- | --- | --- | --- |
| Practice 1 | 4 | 16 | 17 | 17 | 39 at 120 to 140 m |
| Practice 2 | 2 | 6 | 8 | 8 | not run |
| Medium 1 | 3.5 | 6 | 8 | 10 | 20 / 21 / 24 |
| Medium 2 | 7 | 6 | 7 | 7 | 13 / 27 / 30 |
| Big 1 | 3 | 6 | 7 | 9.5 | 20 / 24 / 28 |
| Big 2 | 6 | 9 | 10 | 11 | 14 / 16 / 21 |

Practice 1's 16 to 17 m are ripples of 0.5 to 0.7 m in a lull; its set waves, read 140 m out and further, bend 3 to 4 m. The aim of under 5 m is met out to about 140 m in three seas of six; closer in the lines bend 6 to 11 m. What is left comes from the reef (it slows the part of a wave that is on it: up to 4 m, Medium 1 with and without the reef at 2 m columns) and from the white itself, which runs slower than the crest beside it.

Clean rides: waves whose white starts once and runs one way for 80 m or more with nothing breaking within 40 m ahead of it.

| Sea | New map | Today |
| --- | --- | --- |
| Medium 1 | 3 of 9 (145, 120, 135 m) | 0 of 5 (30 s; longest 45 m) |
| Medium 2 | 2 of 9 (115, 95 m; a lull, waves of 1.0 to 1.3 m) | 0 of 12 (50 s; longest 65 m) |
| Big 1, the start made to wait | 4 of 11 (190, 105, 190, 95 m) | 0 of 4 (30 s; longest 60 m) |
| Big 2 | 2 of 5 (140, 85 m) | 0 of 5 (50 s; longest 65 m) |
| Practice 1 | 2 of 3 (140, 105 m) | 0 of 3 (30 s; longest 45 m) |
| Practice 2 | 1 of 5 (110 m) | not run |

Waves under about 1 m start, run 30 to 65 m and fade. Waves still coming in when the run ended count as not clean.

Height just ahead of the white, and the breaking's own power there (Kennedy's eddy viscosity on the flow, kW a metre of crest), at 0 / 40 / 80 / 120 m along:

| Wave | Height, m | Power, kW/m |
| --- | --- | --- |
| Medium 1, 22 to 54 s | 1.76 / 1.70 / 1.58 / 1.56 | 9.6 / 6.8 / 8.3 / 7.5 |
| Medium 1, 45 to 72 s | 1.50 / 1.68 / 1.37 / 1.32 | 3.6 / 9.2 / 6.1 / 5.8 |
| Big 1, 28 to 63 s | 1.99 / 2.17 / 1.86 / 2.05 | 4.6 / 4.0 / 22.0 / 7.1 |
| Big 1, 41 to 75 s | 2.33 / 2.30 / 2.28 / 2.16 | 16.6 / 22.9 / 21.5 / 22.6 |
| Today, Medium 1, its three waves | 1.6 to 1.8 at the start | 5.1, 4.6, 2.5 |
| Today, Big 1, its four waves | 1.3 to 2.9 at the start | 17.3, 4.8, 9.6, 12.1 |

Energy lost between 170 and 30 m out, kW a metre of beach (mean over the run), and how much of it is the breaking's own work:

| Sea | New map | Today |
| --- | --- | --- |
| Medium 1 | 8.4, of which 1.3 | 4.8, of which 2.1 (30 s) |
| Big 1, the start made to wait | 16.9, of which 4.7 | 20.9, of which 6.4 (30 s) |
| Medium 2 | 1.3, of which 0.4 | 4.1, of which 1.3 (50 s) |
| Big 2 | 12.8, of which 1.0 | 20.5, of which 4.1 (50 s) |

So most of what the sea loses does not pass through the breaking term at all, today as well: it goes in the solver's shock-keeping step and its limiter (guessed from the strip above, not split up). Counting only the breaking term starves the foam.

## What is not settled

- The biggest Big waves (3 m and more) started in the free columns at the tip 240 to 320 m out, before the start patch, and the white was then ahead of the reef. Making the start wait as well until 210 m out (`TIPOUT=-210`) cured it on Big seed 1; the other seas were run without it.
- The white runs 6.7 m/s where 6 is asked and 7.5 where 7 is asked (1 m columns); that is also what brings the white to the reef's edge in time: with 5.4 asked the wave was over the reef 25 m before the white (Medium seed 1, turned map). So keep 6 and 7 while the hold goes by a clock. Better is a hold that goes by place, so that each wave sets its own pace: `STEEP.md`, "The white has to meet the reef".
- The third-order step runs on the processor only so far. It stayed whole in all runs: no cell went bad, the fastest water 2.8 to 4.2 m/s.
- The start moves out: Medium from about 134 m to about 200, Big from 184 to about 200. Nobody has been set on a wave there yet.
- Nothing was ridden. The face ahead of the white is still 17 to 28 degrees with its foot 6 to 13 m ahead of the crest: that is part 2.
- The frame cost was not measured. The cells are as many as today's; the third-order step adds a few operations across shore in each.

## The choices

1. **The new map with a straight swell (6000), held pace, and the solver keeping its crests. The advisor's pick.** Price: a swell narrower than any real one; the peel is a rule; the floor changes with the size of the day; the start moves out to 200 m; the solver's step has to be built for the graphics card as well.
2. **The same map with spread 1500.** Price: Medium's lines bend 7 m at 100 m out and 20 at 60 instead of 5 and 11 (seed 1, 2 m columns). Big is the same.
3. **Today's sandbars with only the swell made straight.** Price: still rounded (Medium 1: 15 m at 100 m out, 21 at 60), no clean ride of 80 m, no room for the reef.

## Running the probes

Apply `probe/hooks.patch` in a scratch copy, bundle `screen.ts` with rolldown (`--format esm --platform node --no-codeSplitting`) into the folder named by `OUTDIR`, and start it with `run.sh`. The new map: `MIRROR=1 TRY=ridge RX0=-55 RX1=45 RZ0=-150 RANG=42 RS=0.14 RTOP=14 NOLET=1 END=0.15 RECON=k3 ONSET=0.32 TRIG=0.2 TRIGZ=-207 TIPOUT=-210 ZO=-215 ZI=-50 TO=60 RISE=0.15 SPREAD=6000 DX=1 LONG=50`, with `HT=2.6 HB=1.7 PACE=6 RD=1.1` for Practice and Medium and `HT=3.5 HB=2.5 PACE=7 RD=1.7` for Big. Readers: `read.py` (bend), `rides.py` and `sum.py` (clean rides, height, power), `above.py` (pictures from above). `steepen.py`, `steepview.py` and `face.py` are first trials for part 2.

`LINE=6` (metres over the reef's edge) opens the columns by place in place of `PACE`; `lag.py` tells how far each wave's crest is past the edge.

Part 2 (`STEEP.md`): record with `REC=20` added to the line above (not `TIP` or `TO`: an earlier version of this line said `TIP=-106 TO=40`, which starts the white 29 m too far along) and `FROM` at the start of the recording, then `try.ts` (angles, foot, ride), `feel.ts` (contact, water, shaking, cost), `along.ts` (slope change under a rider), `table.ts`, `shift.ts` and `chord.ts` (from the formula alone), and `facepics.py` for the pictures (`STILLS`: a folder with the still, which is not kept here).
