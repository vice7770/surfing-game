# Slow at the top of the wave

2026-12-30, branch `claude/slow-top`, from `fb0fecc92`. Nothing here is in the owner's game.

**The question.** In a clip a surfer turns at the top of a small wave, hardly moves for about 1.5 s on the white water, drops back down the wave and rides on. Ours falls. Is it the balance, the board on slow water, or the white water?

**The answer.**
- On the green top it is not the balance: where a body that cannot fall gets down the wave, ours nearly always does too.
- On the white it is. Our surfer drifts over toward the white because a slow board gives way under the feet.
- The cure built for that, `?slowHips=on`, **makes it worse and is not kept**.
- Even the body that cannot fall gets off the white in only 36 of 108 starts. It does so more often with its weight further forward (section 5). That is the next thing to look at.

## 1. The clip

Speed across the picture, m/s: 5.4 at 8.0 s, 2.1 at 8.6 (the nose swung 80 to 90 degrees in 0.2 s), 1.7 at 9.4 to 9.6, 2.9 at 10.0, 4.1 at 10.6, 6.5 at 11.1. The surfer stays at 0.55 to 0.75 of the white's height, the arms wide at 8.5 to 8.7 s, then in a deep crouch leaning forward.

## 2. How it was measured

Surfers put standing on recorded waves (Medium seed 1 wave 4, Medium seed 2 wave 8, Big seed 1 wave 1), the owner's whole address, Crouch, 4 s, no hands unless said. "Pace" is the speed toward the beach over the ground as a share of the crest's own. For 0.4 s a body that cannot fall rides the board first, then the surfer comes on, square to the board.

**A fall to win** is one that comes while the body that cannot fall, from the same start, is still on top or has got down the wave.

A first set of answers was wrong and is withdrawn: the surfers had been put down badly, with the ankles at their stop on the first tick. The settling above is the repair.

| place | starts | the body that cannot fall gets down | ours |
|---|---|---|---|
| green top, pace 0.5 to 0.8 | 144 | 69 | gets down in 65 of those 69, falls in 1. In the other 75 the wave leaves everybody behind |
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

The switch stays on this branch, off, so that the rides can be repeated. With it off all 108 rides are the same, number for number, as before the code. Not ridden, because it loses on its own starts: fresh waves, the stability report, the time map, ordinary hands, the turn back, the pool, the reef's wall.

## 5. The next thing to look at: the weight along the board

The body that cannot fall, same 108 starts, by where it presses along the board (from the middle of the feet, 0.4 to 1.0 s after the start):

| | presses, cm | nose up on the water, degrees | gets down | goes under |
|---|---|---|---|---|
| as ours stands | -17 | 9 | 36 | 9 |
| weight halfway forward | -9 | 4 | 51 | 3 |
| nose asked 2 degrees down | 0 | 2 | 60 | 17 |
| our surfer | -17 | 9 | 32 | |
| our surfer, forward held all the time | -14 | 8 | 32 | |

So the nose rides high and the tail deep, and the forward hand hardly changes that within a second. The clip's surfer leans forward at that moment. **Not proven:** that a surfer who can fall gains from it, and how the weight could come forward.

The stick a quarter down the wave makes it worse: 73 falls to win.

## 6. How fast the white's running layer grows

| wave | half strength | full | 5 sqrt(depth / g), Kennedy et al. (2000) |
|---|---|---|---|
| Medium 1 wave 4 (2.2 m) | 1.25 s | 2.5 s | 2.4 s |
| Medium 2 wave 8 (2.3 m) | 1.3 s | 2.5 s | 2.4 s |
| Big 1 wave 1 (3.1 m) | 1.8 s | 3.5 s | 2.8 s |

## 7. Limits

Three waves, all used to look for the cause; Crouch only on the white; surfers placed, not ridden there. The rows on the firm board and the hips come from the same starts the idea was found on.

## 8. To repeat

Bundle `tools/place.ts` with rolldown, then `SEA=<folder> WAVE=<n> ADDRESS=../address-2026-12-30-evening.txt PLANS=starts-….json ARMS='{"now":"","on":"slowHips=on"}' OUT=<base> node place.mjs`. `TRIES` gives the bench trials by arm name: `{"firm":1}`, `{"hips":1500,"late":0.1,"tell":1}`, `{"gain":0.5}`. The body that cannot fall is a plan with `hold` (`tools/held.ts`). Readers take the folder of the rides in `RUNS`: `win.py` (falls to win; needs the rides of the body that cannot fall under the tag `w`), `fate.py`, `clock.py` (one ride tick by tick), `feet.py`, `belief.py`. `tools/lens.ts` is section 6.
