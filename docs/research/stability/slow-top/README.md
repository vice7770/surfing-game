# Slow at the top of the wave

2026-12-30, branch `claude/slow-top`, from `fb0fecc92`. Nothing here is in the owner's game.

**The question.** In a clip a surfer turns at the top of a small wave, hardly moves for about 1.5 s on the white water, drops back down the wave and rides on. Ours falls. Is it the balance, the board on slow water, or the white water?

**The answer.**
- On the green top it is not the balance: where a body that cannot fall gets down the wave, ours nearly always does too.
- On the white it is. Our surfer drifts over toward the white because a slow board gives way under the feet.
- The cure built for that, `?slowHips=on`, **makes it worse and is not kept**. It is out of the game code again; commit `e67f50601` has it.
- Even the body that cannot fall gets off the white in only 36 of 108 starts. **Which wave it is and how fast the surfer goes with it decide most of that**; the weight along the board is a middling lever (section 5).

## 1. The clip

Speed across the picture, m/s: 5.4 at 8.0 s, 2.1 at 8.6 (the nose swung 80 to 90 degrees in 0.2 s), 1.7 at 9.4 to 9.6, 2.9 at 10.0, 4.1 at 10.6, 6.5 at 11.1. The surfer stays at 0.55 to 0.75 of the white's height, the arms wide at 8.5 to 8.7 s, then in a deep crouch leaning forward.

## 2. How it was measured

Surfers put standing on recorded waves (Medium seed 1 wave 4, Medium seed 2 wave 8, Big seed 1 wave 1), the owner's whole address, Crouch, 4 s, no hands unless said. "Pace" is the speed toward the beach over the ground as a share of the crest's own. For 0.4 s a body that cannot fall rides the board first, then the surfer comes on, square to the board.

**A fall to win** is one that comes while the body that cannot fall, from the same start, is still on top or has got down the wave.

A first set of answers was wrong and is withdrawn: the surfers had been put down badly, with the ankles at their stop on the first tick. The settling above is the repair.

| place | starts | the body that cannot fall gets down | ours |
|---|---|---|---|
| green top, pace 0.5 to 0.8 | 144 | 69 | gets down in 65 of those 69, falls in 1. In 63 of the other 75 it falls, mostly where the wave leaves everybody behind |
| on the white, pace 1.0 | 72 | 31 | down 27, falls to win 28 |
| on the white, pace 0.85 | 72 | 18 | falls to win 45 |

## 3. Why ours falls on the white

Most falls are a slow drift. For 1.5 to 3 s the surfer leans 2 to 9 degrees toward the white with the weight 1 to 3 cm off the middle. The feet press only 0.3 to 1 cm, because the board rolls 10 to 20 degrees away under them. The hips begin when the weight is already 7 to 10 cm out.

How far off the middle the feet can press for each degree the board rolls, in our water:

| through the water, m/s | 1.5 | 2.5 | 3.5 | 4.5 | 5.5 | 6.5 | 8 |
|---|---|---|---|---|---|---|---|
| green, cm | 0.07 | 0.11 | 0.17 | 0.26 | 0.34 | 0.42 | 0.5 |

On the white it is 0.06 up to 4 m/s.

The suspects apart, 108 starts on the white (36 a wave, `starts-*.json`):

| | falls to win | up after 2 s, of 100 | up after 3 s |
|---|---|---|---|
| today | 52 | 80 | 68 |
| the board kept as firm in roll as at 6 m/s (a proof, no cure) | 21 | 85 | 81 |
| ankles asking half as much | 70 | 58 | 38 |

Ankles asking 3 and 6 times more, 72 starts on the two Medium waves: 53 and 58, today 45.

**Is our board too soft?** On paper there is no sign of it. It floats 25.8 litres and surfer and board need 73.7, so it cannot carry them standing still. If its whole outline cut the surface, floating would give 0.17 cm a degree at the very most, and our slow board has 0.07 to 0.11.

A second cause, left alone: 7 of 26 falls on two waves go over the nose at 0.7 to 1.8 s, as the board slows.

## 4. The cure that failed: `?slowHips=on`

Horak and Nashner (1986): on a support too short for the ankles people keep upright with the hips. So under 6 m/s (all of it at 5) the hips begin at 0.8 of what a slow board lets the feet reach, about 1 cm for each m/s, with twice the weight for each metre past that. It uses the wiring of `HIP_CAPTURE_GAIN`.

Same 108 starts:

| | falls to win | up after 2 s | up after 3 s | down the wave |
|---|---|---|---|---|
| today | 52 | 80 | 68 | 32 |
| **the switch** (1432 N m a metre, felt 0.1 s late) | **69** | 55 | 46 | 26 |
| bench, 1500, felt at once | 38 | 92 | 74 | 32 |
| bench, 1500, 0.1 s late | 77 | 41 | 31 | 23 |
| bench, 700, 0.1 s late | 58 | 65 | 56 | 28 |
| bench, 700, late but told forward 0.1 s | 70 | 52 | 44 | 25 |
| bench, 1500, late but told forward 0.1 s | 94 | 18 | 13 | 15 |

**The delay alone turns the gain into a loss.** The bench trial that made the idea look good had left the delay out. Every sense in the game is 0.1 s late, so 38 is not a result to count on.

It is the fourth time hips on the capture point fail: step 3.2x (falls sooner in 36 of 60 at 2,000 N m a metre), step 3.5i (716), and the notes at `HIP_CAPTURE_GAIN`. New here were the slow board alone, the reach of the soft board instead of the feet, and the newer balance. None of them saved it.

The switch is no longer in the code of this branch: to repeat these rides, take `e67f50601`. With it off all 108 rides were the same, number for number, as before the code. Not ridden, because it loses on its own starts: fresh waves, the stability report, the time map, ordinary hands, the turn back, the pool, the reef's wall.

## 5. The weight along the board: a middling lever, and no cure

**A correction.** The first version of this section said the surfer presses 17 cm behind the middle of the feet. That was a mistake: the number was measured from the middle of the **board**. The middle of the feet is 27.4 cm behind that, so the surfer presses about 10.6 cm **in front of** it, with about 67 of 100 on the front foot. All numbers below are from the middle of the feet, + toward the nose.

**The body that cannot fall**, 108 starts on the white, down the wave by where it presses (0.4 to 1.0 s after the start):

| | as ours stands | halfway forward | nose asked 2 degrees down |
|---|---|---|---|
| press, cm (share on the front foot) | +10.6 (67 %) | +18.8 (80 %) | +27.0 (93 %) |
| nose up on the water, degrees | 9 | 4 | 2 |
| **all, of 108** | **36** | **51** | **60** |
| Big 1 wave 1, of 36 | 23 | 28 | 28 |
| Medium 1 wave 4, of 36 | 12 | 21 | 23 |
| Medium 2 wave 8, of 36 | 1 | 2 | 9 |
| pace 0.85, of 54 | 12 | 17 | 19 |
| pace 1.0, of 54 | 24 | 34 | 41 |
| goes under, of 108 | 9 | 3 | 17 |

From wave to wave the count goes from 1 to 23 of 36, and from pace to pace it doubles. So **the wave and the pace decide most of it**. The way the nose points (20, 60 or 80 degrees down the wave) changes little.

**Where the 10.6 cm come from** (`tools/split.py`, rebuilt from the stored rows with the pitch ankle's own law and a leg of 0.62 m; medians). No hand is held, so the aim is the middle of the feet.

| s after the start | 0 to 0.4 | 0.4 to 1 | 1 to 2 | 2 to 3 |
|---|---|---|---|---|
| press, cm | 2.7 | 10.5 | 9.0 | 5.6 |
| of it, the felt upright followed slowly (0.5 s) | 3.7 | 2.2 | 1.8 | 1.2 |
| of it, the body ahead of its aim | -0.9 | 8.5 | 7.3 | 4.7 |
| the push through the feet, degrees forward of plumb | 4.8 | 1.9 | -1.9 | -4.3 |
| the body, degrees forward of plumb | 7.6 | 13.2 | 10.5 | 0.7 |
| press with today's forward hand (aim 6.3) | 2.9 | 13.7 | 14.1 | 12.5 |

The white shoves the board forward at first, then the shove fades and turns into braking. The body runs on, and the front foot catches it. That is what a person would do; no plain fault was found. The hand's 6.3 cm are not lost, only late: 3.2 cm of them are there within the first second and all of them after two, because the whole body has to lean about 6 degrees further first.

**Three times the reach** (bench only, no game code: `TRIES={"x3":{"forward":3}}`). The forward hand is held from the start and aims at 18.9 cm, 80 of 100 on the front foot, under 6 m/s through the water and gone by 7.5. The ankle's delay and lag and the body's own pace are the game's, and the speed is felt 0.1 s late. The bar set before the rides: at least 12 more of 108 down the wave and no more falls to win.

| | press at 0.4 to 1 s, 1 to 2 s | nose up | down the wave | falls to win | up after 2 s, 3 s |
|---|---|---|---|---|---|
| **white, 108:** no hand | +10.5, +9.0 | 9 | 32 | 52 | 86, 73 |
| today's forward hand | +14, +14 | 8 | 32 | 49 | 81, 69 |
| **three times the reach** | +21, +24 | 6 | **31** | **47** | 73, 65 |
| **green top, 144:** today's forward hand | +10, +13 | 5 | 68 | 26 | 106, 84 |
| three times the reach | +17, +22 | 3 | 66 | 28 | 102, 80 |

**The bar is missed, so it stops here.** The weight arrives where it was sent and still no more surfers come down. Against today's forward hand 8 falls are saved and 5 are new. By wave: Big 1 22 and 22 down, Medium 1 9 and 8, Medium 2 1 and 1. On the green top 6 boards go under instead of 1. Those that get down are fine either way: every one that could be followed was still up 2 s later, at 9.5 m/s through the water on the white and 8.8 on the green top (medians).

**It trades one fall for another:** falls toward the white go from 33 to 26 and to the other side from 4 to 0, but falls over the nose go from 13 to 21, 18 of them on Medium 1. The expectation written before the rides (about 40 down) was too high.

**Where this leaves it: the cause of the falls on the white is known, there is no cure, and the wave decides most of it.**

Of the 26 falls to win on the green top (no hand), the body that cannot fall gets down the wave in 1; in 20 the wave leaves it behind later and in 5 it is still on top after 4 s.

The stick a quarter down the wave makes it worse on the white: 73 falls to win.

## 6. How fast the white's running layer grows

| wave | half strength | full | 5 sqrt(depth / g), Kennedy et al. (2000) |
|---|---|---|---|
| Medium 1 wave 4 (2.2 m) | 1.25 s | 2.5 s | 2.4 s |
| Medium 2 wave 8 (2.3 m) | 1.3 s | 2.5 s | 2.4 s |
| Big 1 wave 1 (3.1 m) | 1.8 s | 3.5 s | 2.8 s |

## 7. Limits

Three waves, all used to look for the cause; Crouch only on the white; surfers placed, not ridden there. The rows on the firm board and the hips come from the same starts the idea was found on.

## 8. To repeat

Bundle `tools/place.ts` with rolldown, then `SEA=<folder> WAVE=<n> ADDRESS=../address-2026-12-30-evening.txt PLANS=starts-….json ARMS='{"now":""}' OUT=<base> node place.mjs`. `TRIES` gives the bench trials by arm name: `{"firm":1}`, `{"hips":1500,"late":0.1,"tell":1}`, `{"gain":0.5}`. The body that cannot fall is a plan with `hold` (`tools/held.ts`). Readers take the folder of the rides in `RUNS`: `win.py` (falls to win; needs the rides of the body that cannot fall under the tag `w`), `fate.py`, `clock.py` (one ride tick by tick), `feet.py`, `belief.py`, `far.py` (section 5's counts), `split.py` (where the press along the board comes from). `tools/lens.ts` is section 6.
