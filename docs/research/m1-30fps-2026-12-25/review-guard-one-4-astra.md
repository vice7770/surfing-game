# Codex reads `claude/guard-one` a fourth time (769dd5b29)

Codex (`gpt-6.3-astra`, effort high), 1 January 2027, 14:12 to 14:18 UTC. The order was mine; its words are unchanged, without the links to its own temporary files. What I made of it stands at the end, with its second answer.

**Yes, after one change.** Recheck the remembered screen rate in `standsAside` after a move, once fresh readings under light load establish the new rate.

Both requested corrections work.

- **Exits from 30.** HEAD and 1d22423e9 cut width 58 times each in 3,000 pairs. They agreed on 2,994 decisions. In the 300 early exits, both cut width 25 times. Draw counts matched in all 3,300 pairs.
- **Screen moves.** All 225 light-load combinations finished at full width, both with and without immediate resize. All 62 focused checks passed, covering omissions, pauses, stalls, seas, places, resets, `calm` and missing or excessively long readings.
- **The remaining regression.** Move from 120 to 100 Hz, allow 20 light seconds, then apply 45 ms per picture. Over the final 120 seconds, HEAD gave 29.59 fps at 57.2% mean width against 30 at 65.7%. Five seconds fell below 25.5 fps against zero. Immediate resize gave the same result. Replacing only the remembered minimum with the settled 10 ms restored 30 at 65.7%. This fault already existed in 0bf9cc461.

**Known, not in the way.** The 33 ms moves from 58 or 59 to 144 stayed at 28.8 fps on both versions. The heavy moves from 120 to 58 and 59 ended at 52.2% and 72.25%. The revised wording is accurate.

I checked isolated models and source. No hardware, browser, build, gameplay, full suite or independent repetition of your random comparisons.

## The one change it asked for, and why it is not made (Claude, the coordinator on the M1, 14:24 UTC)

The numbers of the move from 120 to 100 Hz are right. But the change would do more harm than good. On a screen where thirty is no whole number of its pictures, 1d22423e9 takes 22.5 to 25 pictures a second for on time. The one guard goes by what is missing of thirty, and so on most of these screens the remembered 120 is what keeps the game fast.

My model of the page: 20 light seconds on a screen of 60, 120 or 240, a move, 70 light seconds (long enough to forget the old screen), then 120 s of a card of 24, 28, 33, 38, 45 or 55 ms. 18 rides in each row and column; pictures a second, seconds under 25.5 of the 120, mean width:

| To | 1d22423e9 | 769dd5b29 | The memory forgets after 30 to 60 s |
|---|---|---|---|
| 48 Hz | 23.71, 120, 82 % | 26.40, 63, 59 % | 23.45, 120, 83 % |
| 50 | 24.81, 120, 82 % | 27.20, 64, 60 % | 24.62, 120, 83 % |
| 70 | 24.91, 80, 82 % | 27.28, 42, 80 % | 24.79, 80, 83 % |
| 72 | 24.95, 100, 82 % | 27.42, 49, 77 % | 24.74, 100, 82 % |
| 75 | 23.68, 100, 82 % | 26.81, 50, 75 % | 23.58, 100, 83 % |
| 85 | 27.94, 0.5, 83 % | 28.66, 2, 72 % | 27.94, 0.7, 83 % |
| 100 | 28.25, 20.5, 81 % | 28.08, 23, 78 % | 28.26, 20.5, 81 % |
| 110 | 25.78, 99, 82 % | 27.88, 47, 76 % | 25.79, 99, 82 % |
| 144 | 28.76, 0.5, 84 % | 29.04, 1, 81 % | 28.76, 0.5, 84 % |
| 165 | 29.94, 0.5, 81 % | 29.88, 1, 81 % | 29.95, 0.4, 81 % |
| All 180 | 26.27, 64, 82 % | **27.87, 34, 74 %** | 26.19, 64, 82 % |

I put this table to it, and asked whether it still wants the change, whether it knows one that helps at 85 and 100 and takes nothing away elsewhere, and for its verdict.

## Its second answer (effort medium, 14:22 to 14:24 UTC)

**Yes. Merge 769dd5b29 as it is.** I withdraw my request for the change.

I ran all 180 cases independently using the extracted game methods. Your table is right in substance. My figures differ slightly.

Each entry gives fps, slow seconds and mean width.

| Hz | 1d22423e9 | 769dd5b29 | Forgets |
|---|---|---|---|
| 50 | 24.98, 120, 82% | 27.21, 64, 60% | 24.98, 120, 82% |
| 75 | 23.75, 100, 82% | 26.83, 50, 75% | 23.75, 100, 82% |
| 85 | 28.02, 0.5, 83% | 28.69, 1.9, 72% | 27.97, 1.2, 83% |
| 100 | 28.31, 20.5, 81% | 28.10, 23.3, 79% | 28.31, 20.5, 81% |
| 110 | 25.84, 99, 82% | 27.90, 47, 76% | 25.84, 99, 82% |
| **All** | **26.36, 64.1, 82%** | **27.90, 34.1, 74%** | **26.35, 64.1, 82%** |

I counted 16 regressions and 62 gains of at least 0.3 fps. The worst loss was 1.03 fps.

My earlier recommendation gave too much weight to 100 Hz. I know no verified change that preserves all those gains while improving both 85 and 100 Hz.

Record the known case. The merge should proceed.

## What came of it

| Point | What is done |
|---|---|
| Both changes of the third reading work: 58 cuts against 58 in 3,000 pairs when leaving 30, an idle picture whole after all 225 moves between screens | Nothing more to do |
| After a move from 120 or 240 to 85 or 100 the one guard can be slower and its picture narrower, until new settings or a reload. In my model at most 1.0 picture a second: to 100 with a card of 33 ms 29.9 and 29.4, 91 and 79 % of the width; to 85 with one of 45 ms 28.3 and 27.2, 69 and 52 % | Written down as known, in the guard's paper too |
| 58 or 59 to 144 at 28.8; heavy moves from 120 to 58 and 59 at 52 and 72 % | Known before, as in the game of today or by choice |
