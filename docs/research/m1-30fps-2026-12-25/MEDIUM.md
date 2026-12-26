# What a Medium picture is made of on the M1, and what was taken out of it

M1 MacBook Air (7-core graphics, 8 GB, no fan), Canyon, Medium swell, 1440 by 810, the joined game's address without the guard
(`address-all.txt`). Branch `claude/steady-30`, from e6228f3c5.

Two kinds of number, and they are not the same thing:

- **Held picture**: the game stopped at one moment and that picture drawn again and again. Good for saying what a part costs. Each figure
  is the middle of 4 rounds of 5 or 6 pictures. Two runs of the same thing differ by up to 1 ms, two arms in one run by about 0.1.
- **Running game**: the real thing at a limit of 30 pictures a second, for 12 s, 24 s or 95 s. "Card" is the time from a picture's first command to its last,
  so the sea's own work and every other program's on the card is in it. The sea's rate is what a player feels: 1.00 is real time.

## What it was made of (held, before any change)

The ride cost 18.4 to 18.9 ms, the walk 17.4 to 17.9.

| Ride, taken out alone | ms | |
|---|---|---|
| Corners: the same picture at a twentieth of the size | 8.1 | what is left is almost only corners |
| Points: the rest | 10.5 | |
| of the points: foam in the water's program | 3.7 | paid also where there was no foam |
| the steep wall's light, and its hole | 3.5 + 1.9 | paid by the whole sea |
| the sky's mirror | 3.3 | |
| the water's slope, 16 looks at the heights a point | 2.6 | |
| the sky's light | 2.5 | |
| see-through (a leg under water) | 2.1 | nobody was under water |
| the tube's shade | 1.6 | no tube |
| glow, roller, light on the seabed | 1.5, 1.3, 1.1 | |

These overlap and must not be added up: the card pays for the length of a program, so the first part taken out saves the most. Taken out one after
the other the steep wall, foam, roller, see-through, tube, seabed light, glow, slope and sky light brought 18.6 down to 9.2; a picture with
flat colour for water costs 5.1. So 13.5 of the 18.6 ms were the shading of water, and more than 80 % is named.

On the walk: foam pieces 2.5, the deep water drawn see-through 2 to 3, the passes before the picture 1.7, the steep wall 2.5.

## The savings

### For every level: nothing one can see

| Commit | What | Held, ms saved | Changed points of 1,166,400 |
|---|---|---|---|
| 232eefb23 | the steep wall has a program of its own | ride 2.7, walk 1.5 | ride at most 26 (4 by more than 2 steps of 255), |
| 62fa9df3b | the light on the seabed is left out where all water in view is too deep | ride only | walk at most 451 (5 or fewer by more than 2), |
| 56e8847b9 | the walk's deep water drawn solid and first | walk 1.3 | looking back out to sea 647 (50 by more than 2): |
| b3bc27f62 | calm water has a program of its own, tile by tile | ride 3.1 | these four together |
| e428c7127 | the edge band only where it is in view | 0.75 | 0 |
| df12bfe2e | light on the foam only where foam lies | 0.5 | 0 |
| 168185bf1 | the wall's strip only as long as the wall | 0 to 0.15 | 0 |
| 509ac76b1 | the curls' corners out of the picture dropped early | 0 to 0.15 | 0 |
| abcf36bb6 | the address taken apart once (the processor's work) | none | 0 |
| 1d807a4ec | the steep wall's strip only where the camera sees it | 0.6 at sea second 145, 1.0 at 189, 1.15 at 201 | 0 |
| 5e75ec9fe | two more programs for the deep water's tiles (under foam, and under the water's own cover), an exact look for who is under water, no empty draws | 0.6 to 1.3 | at most 74, by 4 steps of 255 or less |
| e1e793e91 | the coarse water by the beach only where the camera sees it | 0.2 to 0.4; nothing measurable at 212 | 0 |

The first nine together: the ride from 18.4–18.9 to 10.2–11.8, the walk from 17.4–17.9 to 12.5–14.5, over different moments. 0 means 0 in all ten views looked at
(ride and walk; ahead, left, right, behind, from above), but for one view that already differs from itself by 5 points.

### Low and Medium only, behind `?steadyMedium=on`

Off without the address, and never on High and Ultra (`steady` in the levels of `src/game/Graphics.ts`). One wave, one moment:

| Commit | What | Held ride | Held walk |
|---|---|---|---|
| | before | 10.2 | 12.5 |
| b7fd2b734, 73b028b4b | the water's slope from the corners of its grid; edges with 2 samples a point, not 4 | 1.8 less together | 1.7 less together |
| e8a40b2de | calm water with half its lines where no point moves by half a pixel | 1.2 less | none in view |
| | with all three | 7.9 | 11.5 |

The parts do not add up exactly: "less" is what comes back when that part alone is undone, and undoing the first two also draws through the new
target with 4 samples.

**The surface.** The slope and the samples do not move it. A tile with half its lines moves no point by more than half a pixel; the bound is
worked out from the sea's own heights and a test checks every node of every such tile against it (`calmWater.test.ts`). At 810 lines half a pixel
is 3 mm at 5 m and 2 cm at 35 m. The steep wall and the tube keep every corner.

## Broken water: the same ride held later

The first round was judged at one moment, sea second 154 or so, in calm water. Later in the same ride the picture gets dearer, and that was not
seen at first. So the same ride was held at more moments (`moments.mjs`, Medium, switch on, a fixed sum on the processor of 10.9 to 11.6 ms beside
each, which means a quiet machine):

| Sea second | After the first round (e8a40b2de) | Now (e1e793e91) |
|---|---|---|
| 145 | 8.5–8.75 | 7.15 (without e1e793e91) |
| 184 | not measured | 7.3–7.4 |
| 189 | 12.2–12.4 | 10.65–10.85 (without e1e793e91) |
| 191 | not measured | 8.2 |
| 201 | 12.3–12.75 | 11.1 (without e1e793e91) |
| 203 | not measured | 8.6 |
| 212 | not measured | 14.8–15.2 |

With the last three commits undone in place the same pictures cost 1.9 more at 184, 2.0 at 191, 2.1 at 203 and about 1 at 212.

Which program the 128 + 71 or so tiles of deep water in view got (`CalmTiles.told`): the draws never ran out of room at any of these moments.
Before the last round 50 of 85 full tiles at second 201 took the whole program, all or most of them because the look for a leg under water was too
coarse. Now it is 10. Telling every tile calm would save only 0.2 to 0.5 more (1.0 to 1.35 at 191 and 203, 0.9 at 212).

**Second 212** is the dearest: a real broken crest stands close in front of the camera. Taken out alone there: the foam's pieces 3.2 to 3.7 (262,000
triangles; about 1.6 of it their light, 2.3 their pixels, which overlap), the water 6.4, the other passes before the picture 0.6, the sky's
mirror 1.15, the glow 1.3. These are what one sees at that moment. Taking them out is a visible loss.

Looked at there and found to bring nothing: the light on the seabed left out under a curl over deep water (0.1 to 0.2, and it changes 7,137
points by up to 4); the foam pieces without the wall's heights (0 to 0.5); plain light for a piece that lies alone (0 to 0.3, within the noise).

## Tried and not kept

- **The wall's strip with fewer corners**: 0.9 ms. On three real moments half of the corners left out moved less than 1 mm, but the worst moved
  30 cm, and at none of them was the board within 10 m of a wall, so the 2 cm could not be shown. Not built.
- **No smoothing of edges at all**: 1.8 more on the ride, 2.3 on the walk. Foam falls apart into squares and the board's edge into steps.
- **More tiles told calm by letting a little foam or air through**: frees no tile. Dropped.
- Far foam pieces halved or the smallest dropped: 0.2 or nothing. A far sea's program chosen point by point: 0.2 or nothing.

## Two faults found on the way

- Until 8a3e32d00 the tools could put two builds on two different waves: the menu draws the wave's number from chance, and three.js uses up
  chance for every object it names. The samples "before" and "after the savings for every level" were on one wave (7232) all along. Those with
  `?steadyMedium=on` were not and were thrown away and measured again. Every sample now says its wave and the sea's second.
- The thinner tiles left holes in the sea when the graphics level was changed in the middle of a ride. Found by holding pictures against each
  other before the commit, mended in it, and kept by a test that fails without the mending.

## In the running game (limit 30, no guard)

One wave (7232). "Was" is the build before this branch, "now" e1e793e91 with `?steadyMedium=on`. The slowest 1 % is the mean of the slowest 1 % of
the gaps between pictures, turned into pictures a second.

**"Picture" in the tables here is not `bench.mjs`'s "card".** These runs were taken with the coordinator's `long.mjs`, whose clock starts when the page has
handed the whole picture over and stops when the card is done with it. `bench.mjs` starts at the picture's first command, so it also holds the time the
page needs to hand it over, and reads higher: with the first round's build it said 18.5 to 20.7 ms for the calm water where `long.mjs` says 13.0. The build
as it is now was not measured with `bench.mjs`.

### The long ride: 95 s from sea second 139

| | Samples | Sea, whole run | Picture 139–176 | Sea 139–176 | Picture 176–220 | Sea 176–220 | Pictures a second | Slowest 1 % |
|---|---|---|---|---|---|---|---|---|
| was | 1 | 0.50 | 23.8 ms | 0.51 | 31.0 ms (to 188 only) | 0.47 | 29.2 | 17.7 |
| after the first round (e8a40b2de) | 1 | 0.78 | 13.0 | 0.95 | 17.3 | 0.67 | 29.8 | 19.3 |
| now | 2 | 0.78, 0.78 | 11.4, 11.4 | 0.84, 0.93 | 15.8, 15.6 | 0.73, 0.68 | 29.9, 29.8 | 22.1, 19.3 |
| now, sharpness 0.85 | 1 | 0.83 | 10.9 | 0.98 | 14.8 | 0.74 | 29.9 | 22.7 |

"Was" got no farther than sea second 188 in its 95 s, so its last column but three is not over the same water as the others'.

The last round took about 1.5 ms off the picture in both halves, and **the sea did not get faster by it**. In these runs a step of the sea took 16 to
19 ms after second 176 and up to 33 at 212, against 11 to 13 in calm water. The step is now what holds the sea back, not the picture alone.
A system program of macOS (ANECompilerService) held most of one processor core during these rides, in all arms, so the step may be somewhat quicker on a machine
left alone.

Earlier long rides: 0.646 with the first round and 0.49 before it, measured while other rides were partly awake; the coordinator's own two gave 0.80
and 0.79. A run that gave 0.708 was disturbed and does not count.

### The walk: 29 s from sea second 139

| | Samples | Picture | Sea | Pictures a second | Slowest 1 % |
|---|---|---|---|---|---|
| was | 2 | 23.6, 23.4 ms | 0.60, 0.53 | 29.8, 29.9 | 17.3, 20.6 |
| now | 2 | 16.0, 16.2 | 0.89, 0.87 | 29.9, 29.9 | 24.3, 24.3 |
| now, sharpness 0.85 | 1 | 14.5 | 0.93 | 29.9 | 22.3 |

A sample at 0.75 is missing: its browser froze at the start. Two older samples of 12 s at 0.75 (e8a40b2de) gave a sea of 0.99.

### The first samples were too kind

All samples of 12 s from the first round lay between sea seconds 139 and 154, in calm water. There the ride ran at 1.00 (4 samples) and that looked like the
target met. The long rides show it was not. Also, those samples were taken before each one told whether a held test ride had woken inside it, and
that cannot be found out afterwards. So they are not in the tables; the walk's 0.71, 0.85 and 0.87 were the doubtful ones and were measured again above.

### Against the target

| | Target | Ride | Walk |
|---|---|---|---|
| Card (`bench.mjs`) | 13 ms or less | 18.5 to 20.7 after the first round (4 samples, calm water), not measured since: **not met** as far as known | 21 to 22.7 after the first round: **not met** |
| Picture (`long.mjs`), for comparison | | 11.4 in calm water, 15.7 in broken water | 16.1 |
| Sea | 0.98 or more | 0.78 over the whole ride: **not met** | 0.88: **not met** |
| Slowest 1 % | 28 or more | 19 to 22: **not met** | 24: **not met** |
| 30 pictures a second in the mean | | yes | yes |

In broken water the wish of 14 ms or less (`long.mjs`, seconds 176 to 220) was not reached either: 15.7 ms, and 14.8 at sharpness 0.85.

Sharpness, held: 0.85 saves 0.8 to 0.9 ms on the ride (1.7 at second 212) and 1.25 on the walk; 0.75 saves 1.1 to 1.5 (2.4) and 2.1. Text and
buttons keep their sharpness; the sea and the surfer get softer.

### Low, at a limit of 60 (ride, 29 s, one sample each)

| | Picture | Sea | Pictures a second | Slowest 1 % |
|---|---|---|---|---|
| was | 9.0 ms | 1.00 | 59.9 | 48.5 |
| now | 8.3 | 1.00 | 60.0 | 58.8 |

Low did not get dearer. Two older pairs of 12 s with `bench.mjs` (ride and walk, e8a40b2de) say the same.

### With the guard on, as the game is played (ride, 29 s from sea second 139, one sample)

Sea 0.99, 29.9 pictures a second, picture 10.9 ms, slowest 1 % 25.4. The guard did step in: full size for 15 % of the time, 85 % size for half of it, 72 % for
a third. An older sample of 12 s on the first round's build kept full size throughout. With the guard the long stretch after second 168 was not measured.

## What a player can see

The pairs in `pictures/` are cut at 1:1 from the same moment with the switch off ("today") and on ("steady"), from build e8a40b2de. "Today" therefore
already has the savings for every level of the first round. The three later commits change at most 74 points, by 4 steps of 255 at most, so the pairs were not taken again.

- **Ride, crest close by**: I see no difference in the water, the glitter or the foam.
- **Walk**: edges of the hut and the hedge are a little harder. Of 1,166,400 points 18,000 differ by more than 2 steps, 13,100 by more than 8.
- **Horizon**: short dark dashes just under the horizon. They are in the build from before this work as well, but with the switch on some are darker and
  easier to see (look at `crest-steady.jpg`, top left). This is the one thing I would point the owner to.
- Standing still nothing else; in movement 2 samples can make thin edges (leash, board rim) shimmer more. That was not judged in movement.

## Not checked

The M4 Pro; other spots than Canyon; other browsers than Chrome; movement by eye; the walk after sea second 166; High and Ultra in the running
game (their programs are the same by test, and the savings for every level were compared on held pictures at Medium).

## To repeat it

From the root of the worktree, `D=docs/research/m1-30fps-2026-12-25`. The arms file is a list of `{ name, dir, address, preset, graphics }`. The
address is `address-all.txt` without `&seaGuard=on`, and with `&steadyMedium=on` for "now"; `graphics` is `{ "frameLimit": 30 }`.

```
node $D/bench.mjs arms.json out.json --only=was,now --places=ride --seconds=95
node $D/price.mjs arms.json out.json --only=now --place=ride --rounds=4
node $D/moments.mjs arms.json out.json --only=now --at=184,212 --rounds=3 --pictures=5
node $D/quiet.mjs node_modules/.bin/vitest run --testTimeout=600000 src/scene/water src/scene/SteepStripMesh.test.ts
```

The long rides above were taken with the coordinator's `long.mjs`, which is not in this folder; `bench.mjs` tells a long run in stretches of 10 s too.

## Next

1. The sea's own step in broken water (another branch, `claude/sea-step-30`): the last 1.5 ms off the picture did not make the sea faster.
2. Sharpness 0.85 at Medium for machines like this one: 1 ms, for the owner to look at.
3. The foam's pieces close to the camera: up to 3.7 ms at a broken crest, most of it overlapping pixels and their light. It needs a picture that differs.
4. The dashes under the horizon.

## The other branch's wall in place of ours (26 December)

232eefb23, 168185bf1, 1d807a4ec and a0ed3cc47 are out; the wall is `claude/canyon-steep-next`'s, see-through and solid part, by way of `claude/savings-every-level`. `steadyMedium` works on both parts.
Held picture, Medium with all switches and `steadyMedium=on`, against 642a5f5d5; middle of 8 reads (4 rounds of 2 by 6 pictures), one run each, the one after the other:

| Sea second | 642a5f5d5 | with their wall |
|---|---|---|
| 145 | 7.0 ms | 7.1 |
| 189 | 10.7 | 10.5 |
| 201 | 11.3 | 11.5 |
| 212 | 16.1 | 14.9 |

The processor was busy in six of the eight (all but 189 on the left and 145 on the right), and at 212 the two stood 0.1 s apart, with the foam at another place: that 1.2 ms is not a saving to count on.
The walk's price with their wall was not measured.
