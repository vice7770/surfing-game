# Why there is no Snap yet: the check, and the same test from the lip

2026-12-17, 19:33 UTC, the orchestration. Codex's report is [report-2.md](report-2.md) and its limits [README-2.md](README-2.md), both word for word. It ran in a folder called `for-codex`, which the scripts still name. Its change to the bench is in `press.ts` and `sea-probe.ts`. Nothing under `src/` changed.

**In short:** the fins do hold the tail, but letting them go gives no Snap. The surfer's own way over the ground bends only as hard as the water pushes through the feet. Near the lip of this wave that push is about a third of what a real Snap takes at 45° of lean. So the steep face comes first, then the tail.

## Codex's numbers hold

- I rode 624 of its copies again (sea hold16_s4, all 26 arms): the same to the last digit.
- My own reader (`check_count.py`) gives the same table.
- hold16_s1 and held_s1 do hold the same waves, so its unseen set has 39 new starts and not 63. The count of the quicker lean holds no wave twice: it takes one straight sea for each number.

## The order started too fast, and that was my mistake

When the stick goes over, the boards do 7.5 m/s, 7.5 m ahead of the crest. My pass line asked for 45 to 75° of the surfer's own way in half a second. At that speed 65° in 0.4 s takes a sideways pull of 2.2 times the weight. No arm gets half of it while staying up. So the line could not be met there, whatever the fins do.

## The same test from close to the lip

`CLIP_NEAR=3.4` and `2.4` (the order waits until the crest is that near), the same 26 arms, two seas. Fins off means through the whole turn. "Nose" and "own way" are degrees round one second after the order, medians of those still up. A minus means the nose is still going round the old way.

| | from mid-face: 48 starts, 7.5 m/s | | | from 3.4 m: 33 starts, 5.7 m/s | | | from 2.3 m: 30 starts, 5.5 m/s | | |
|:--|:--|--:|--:|:--|--:|--:|:--|--:|--:|
| | up after 1 and 2 s | nose | own way | up | nose | own way | up | nose | own way |
| stick alone | 42, 38 | 23 | 22 | 21, 12 | 14 | 11 | 19, 4 | 33 | 15 |
| stick, fins off | 39, 14 | 31 | 23 | 14, 0 | −31 | 9 | 17, 0 | 61 | 12 |
| press and thrown trunk | 42, 36 | 31 | 26 | 21, 12 | 24 | 7 | 20, 7 | 32 | 10 |
| the same, fins off | 17, 2 | 98 | 35 | 12, 1 | 37 | 11 | 15, 1 | 74 | 12 |
| weight 0.15 m back | 41, 32 | 43 | 32 | 17, 2 | 45 | 24 | 19, 2 | 67 | 26 |
| weight 0.30 m back, trunk thrown | 17, 3 | 58 | 33 | 5, 0 | 3 | 9 | 8, 0 | 52 | 21 |

Still no Snap. From 2.3 m the fins off bring the nose 90° round within 1.2 s in 11 of 30 (stick) and 7 of 30 (press and trunk), and none of those rides lasts. The nose runs ahead and the surfer doesn't follow. From the lip even the ordinary turn back mostly falls (4 of 30 up after two seconds), as known since the morning of the 17th.

## Why the surfer's own way bends so slowly (`check_push.py`)

The sideways pull on the surfer's path is the push through the feet times the sine of the lean. Over 0.2 s windows from 0.4 to 1.0 s after the order the two agree with r 0.92 to 0.97 from mid-face and 0.71 to 0.89 near the lip.

| sideways pull, in body weights | mid-face | 3.4 m | 2.3 m |
|:--|--:|--:|--:|
| what 65° in 0.4 s takes at the speed of the start | 2.2 | 1.6 | 1.6 |
| best moment of a ride, stick alone: median, best tenth | 0.53, 0.65 | 0.20, 0.55 | 0.32, 0.65 |
| press and thrown trunk | 0.60, 0.80 | 0.26, 0.63 | 0.21, 0.56 |
| weight 0.30 m back, trunk thrown (nearly all fall) | 0.98, 1.37 | 0.24, 0.80 | 0.63, 1.13 |

Near the lip the push through the feet is only about 0.8 of the weight, because the water falls away under the board, and the surfer is still crossing over from one lean to the other.

**By hand:** 1.6 times the weight is a push of 2.3 times the weight at 45° of lean, or a steady turn at 58°.

## What follows

1. **The wave first.** The lessons' faces are about 45°; this one has 17 to 19° a few metres ahead of the crest. A steep face is the one thing in the clips that gives such a push. This is a guess until it is ridden: in the recording with the steep part beside the foam the boards never got to it (the slope under them was the same within 1 to 2°).
2. **Then the tail.** The fins have to let go, and the balance has to catch the slide. Codex would build the surfer's turn and the catch first. I'd put the wave before it, because no controller bends the path harder than the water pushes.
3. **The hull doesn't turn the board by itself:** while the tail slides with the weight 0.30 m back, the hull's push moves from 0.61 to 0.42 m from the tail, right under the surfer (Codex's measurement). My open question from 18:50 is answered: no.
