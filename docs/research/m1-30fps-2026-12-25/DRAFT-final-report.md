# 30 pictures a second for everyone: what an M1 can draw

*Claude coordinator on the M1 (Opus 5.6), 26 December 2026, second version @@TIME@@ UTC. For the owner and for the coordinator on the M4 Pro.*

The owner, 25 December 23:30: "see what you can run with all new graphics and improvements. The objective is that the game runs 30 fps on medium to low setting consistently so every person can play. Play around with setting and recommend strategies to improve it."

**In short**
- **Low holds.** All new parts, 60 pictures a second, the sea at full speed, riding and walking. A computer about 1.5 times slower holds it at 30.
- **Medium at 30:** @@MEDIUM@@
- **Broken water decides, not calm water.** A ride looks fine for its first 40 seconds. Then the waves break near the camera, and both the picture and the sea's own sums get dearer.
- **A slower computer is stopped by its processor**, not by its graphics card. A smaller or simpler picture does not help it.
- **The first start is far too slow, and nobody saw it.** A new player here waits about a minute before the walk, and then the game stands still for 5 seconds when the first steep wave comes. @@FIRST@@ (see "The first start").
- **What needs the owner's yes** is in "Strategies".

## Play it

```bash
node docs/research/m1-30fps-2026-12-25/play.mjs --open
```

It opens a start page with four levels. The level is saved for that page only. A finished build must lie in `dist` (`npx vite build`).

## What is joined

`claude/m1-30fps` is the owner's newest build a553098f2 with: the splash of the board (board-splash bbbe7bab0), the steep wall (@@WALL@@) and the cure for its black shadow and green deck (steep-limbs 2a5584bf7), the new walk (`walkGait=human`), the cheaper water (`claude/steady-30`), the cheaper step of the sea (`claude/sea-step-30`), the automatic setting that knows 30 pictures (`claude/auto-thirty`, `?autoThirty=on`, off) and the cheaper foam pile (foam-pile 78ac7696d, `?foamPile=two`, off). `address-all.txt` turns the new parts on, `address-owner.txt` is the owner's own address.

Left out, because they are not finished or stand in each other's way: wall-turn, pool-tube-look and pool-tube-cheap, surf-film, lying-body, stand-depth. The groove at the wall's foot is in as a switch (`?grooveWall=broken`, off).

## The whole ride

The same ride each time: Canyon, Medium swell, wave 7232, sea seconds 139 to 224, nobody at the controls, 1440 x 810. "Sea" is sea seconds per real second: 1.00 is right, 0.50 is slow motion.

@@RIDES@@

## What the parts cost

@@SETTINGS@@

## Broken water: the sea's own sums

One step of the sea, in its worker, ms in the middle (slowest tenth):

@@STEP@@

At 30 pictures two steps are due in 33.3 ms, and the next water waits for the graphics card behind the picture.

## The first start

The game has about a hundred small programs that tell the graphics card how to draw water, sand, skin, foam. A computer has to build each of them once, one to two seconds for each of the big water programs. The game asks for a program only when something is drawn for the first time, and the picture waits. macOS keeps the finished ones, so whoever starts the same build again sees little of it. A new player sees all of it, and so does everybody after a new build.

@@FIRSTTABLE@@

## Weaker computers

The real game with a slower processor and a weaker card, played by `long.mjs --as=processor x card`. "1.4 x 1.25" is about a common Windows laptop (Core i5-1135G7 with Iris Xe, from public test tables).

@@WEAK@@

## Strategies

**Built. Each waits for the owner's yes**

1. **The cheaper water** (`claude/savings-every-level`: a clean branch with only this). For every level, and nothing one can see changes. The M4 Pro gains from it too, at High and in the tube. Its last two commits do change something: the dark dashes under the horizon and the sandy
   ones in front of the camera are gone.
2. **A little less look on Medium and Low** (`?steadyMedium=on`): edges smoothed with 2 points in place of 4, calm water with half its lines. The owner should look at it once.
3. **The cheaper step of the sea** (`claude/sea-step-clean`): the same waves and the same ride to the last bit, @@STEPGAIN@@. The next water goes to the card before the foam and the picture are worked out.
4. **The game finds "Medium at 30" by itself** (`?autoThirty=on`). Today "Auto" knows only 60: a computer that misses it falls to Low, with the old look of the water. Now it tries Medium at 30, then Low at 60, then takes Low at 30, and it asks whether a ride through broken water would
   fit too, not only the menu's calm sea. @@AUTO@@
5. **The guard goes to 30 pictures before it makes the picture small**, and leaves the size alone when the processor is the brake (same switch). In one ride today's guard spent 56 % of the time at half size and the sea was still slow. @@GUARD@@
6. **A browser without WebGPU is told so** (same switch). There the sea runs on the processor, at a small part of its speed, and the game says nothing today.

7. **Everything ready before the loading picture goes** (`claude/ready-programs`). All programs are built side by side behind the loading picture, and each is used once there. No standstill in play any more, and a shorter first start. Nothing in the picture changes. @@READY@@

**For slow processors: the owner's decision, for it touches the waves**

8. **One step of the sea for each picture at 30** (`claude/long-step`, `?seaStep=long`, @@LONG@@): 1/30 s in place of twice 1/60. It halves the sea's sums, and it is the one thing that brings Medium at 30 to full speed in broken water on this M1. The waves stay the same to 1 or 2 cm of about 50. Two sharp turns first ended differently; the cause was found (the board read the water of a moment later) and mended, and they fall as today again. The solver's own rule asks for two waters on the card in two of three such steps, because of the mixing in breaking waves; one is being tried.
9. A smaller or coarser sea. It changes the waves much more. Only if 8 is not enough.

**Ideas, not tried**

10. **Fewer water programs.** The water alone has about twenty, because the shore, the depth, the wall and the look each make a new one. Each costs a new player one to three seconds, on Windows perhaps more. Some of them could be one program with a number in it.
11. What is only drawn (foam, its sections, the spray) worked out once a picture and not with every step: about 4 ms less a step. The physics stays the same, the drawn foam not to the bit.
12. Fewer single pieces of foam on Medium: up to 3.7 ms at a breaking crest, and one sees it.
13. More of the sea's sums in C (`claude/sea-kernels-2`, in work: the foam and the air already take 1.1 to 1.3 ms a step less): the same bits, for every computer.
14. The sea on the processor made faster with more cores. It would help browsers without WebGPU, and the night's test rides.
15. **Measure on other people's computers.** A small page that plays 20 s and shows three numbers would tell more than any guess of ours (`gpu-check.html` is a start).

## Tried, and no gain

- Both steps of the sea handed to the card at once.
- One snapshot for the two steps of a picture (`?snapshotPace=picture`, in, off): the sea runs faster (0.83 to 0.85 for 0.77), but a quarter of the pictures come late.
- Pictures that wait up to 8 ms for the sea: uneven motion.
- Leaving pictures out as a way to a steady 30.
- `farWater=band`: saves nothing here.
- No smoothing of edges at all: the foam falls apart.
- Fewer corners on the steep wall: it stands up to 30 cm off.
- "Fast" water (the sea on the processor): 0.19 of real time on this M1. Never choose it for a slow computer.
@@TRIED@@

## Corrections

- The first report of this night said Medium holds 1.00 at 30 pictures. That came from samples of 12 s, all at one calm moment of one wave. The whole ride was 0.79 with the same build.
- Two rides with the guard (0.62 and 0.65) do not count: the test rides beside them had been woken by a forgotten timer of our own tool. It is repaired. Every sample now carries a fixed sum on the processor that shows whether the machine was quiet.
- A test browser froze and held everybody's turn for 20 minutes. The tools now give up on a browser that is gone.
- One of my builders ran `npx esbuild`, which downloaded that program (10 MB) although the order said to download nothing. I looked at it and deleted it; nothing of it is in the work.
- "The solver's rule just allows 1/30 s, 33.9 ms is the longest it takes" was read from the first 16 s, before the waves broke. In breaking water the rule asks for as little as 24.4 ms.
- All samples of this night began after the programs had been built once on this Mac, so none of them showed the slow first start.
- "Too warm" and "the Mac lowers its clock at 30 pictures" were guesses, and wrong.
- One picture is drawn in about 10 ms more when it moves than when it is held. Most of that is the sea's own two steps on the same card (2 x 4.6 ms).

## To repeat it

`bench.mjs` (samples), `long.mjs` (the whole ride), `moments.mjs` (one ride held at several seconds, part by part), `price.mjs` (one picture's parts), `menu.mjs` (what the automatic test sees and says), `firsts.mjs` (which programs are built while one plays; `--fresh`: as on a first visit), `quiet.mjs` (one heavy command when nobody measures). The raw numbers are in `results/`.
