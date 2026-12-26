# What is only drawn, once for a picture's two steps

*Drawn-once builder on the M1 (Claude Opus 5.6), 26 December 2026. Branch `claude/drawn-once`. Switch: `?snapshotPace=once`, off by default.*

At 30 pictures a second the sea takes two steps of 1/60 s for each picture. The water, the air, the board and the surfer need both. The foam, the bubbles and the spray are only looked at, so they are worked out once, for the time of both steps.

**For the owner:** the ride is the same to the last digit. What one could see: water thrown up in the second of the two steps (a paddle stroke, a lip that lands) shows in the spray one picture later, 1/30 s. Its sound comes at the same time as before.

## What is worked out when

| | Every step | Once for the two |
|---|---|---|
| **Felt or heard** | water, breaking, front, roller, steep face, air, board, surfer, ride measures, sounds | |
| **Only drawn** | the lip's columns, the board's sheets | foam, foam pieces, bubbles, spray, the board's groove, the snapshot |

The order in a pair:

1. The first water comes back from the card. Breaking, roller, air, board and surfer are worked out.
2. The second water goes to the card.
3. **While the card has it:** the lip's columns, then foam, foam pieces, bubbles and spray for both steps, on the first step's water.
4. The second water comes back. Breaking, roller, air, board and surfer again.
5. The next pair's first water goes to the card. The lip's columns, the board's sheets and groove, and the snapshot follow.

The foam pieces are worked out on water that is one step old by then. So each is written where its own speed has brought it.

One step alone, a room, a recorded sea and the Wave Lab go as before. If the card fails in the second step of a pair, the foam goes one step too far, once.

## The proof

Two seas from the same file step side by side in node, each with a surfer who is put on the wave again after a fall. After every picture everything that is felt is compared in full precision: 8 water fields, 3 of the air, the front, the roller, the steep face, the board, the surfer and the ride's status (`scripts/drawn-once-pair.ts`).

| Sea | Pictures | Surfer standing in | Felt numbers that differ |
|---|---|---|---|
| Medium, saved at second 178 | 800 | 794 | 0 |
| Big | 170 | 169 | 0 |
| Medium, saved at second 200 | 300 | 298 | 0 |

- **Not counted:** scratch vectors that only the drawing of the surfer uses (3,720 numbers in the 800 pictures). They are written before each use.
- **Switch off:** against `claude/m1-next` faaf6ebe8, Medium, second 178, 260 steps: 0 snapshots differ, the same end state.
- **Tests:** 87 of 87 in the five touched files. Types clean. The whole suite was not run.
- **Not covered:** in a separate count of 180 steps from second 178 none of the surfer's places was on the steep wall. How much of the runs above was ridden on the wall was not counted.

## What differs in the picture

Medium, second 178, 800 pictures, today against `once`:

| | today | once | |
|---|---|---|---|
| White cells | 13.33 % | 13.32 % | 99.65 % of them the same |
| White there | 0.3739 | 0.3737 | 0.0022 apart; from picture to picture it changes by 0.0066 |
| Foam pieces | 1349.6 | 1347.8 | 99.70 % found again within 3 m, 0.060 m away |

- **The same to the last digit:** water heights, flow, lip, lip columns, board, rider, sheets, steep face, roar and the landings heard.
- **Different:** bubbles, spray, groove, and 1.6 % of the drawn band's numbers. Bubbles and spray are drawn by chance, so single drops cannot be compared.
- **The strokes heard** differ in 13 of the 300 pictures from second 200, by the way of counting: today a stroke in the first of the two steps comes with the first of two snapshots, and the script compares only the last. With `once` the one snapshot brings those of both. A test holds that none is lost.
- **Not looked at by me:** a held picture of both. The coordinator takes it.

## The time

One pair of steps in node without the water, middle of 300 pictures, ms:

| | today | once |
|---|---|---|
| Felt and heard | 33.3 | 33.1 |
| Only drawn | 14.8 | 7.7 |
| Snapshot | 15.0 | 8.3 |
| All | 64.1 | 49.6 |
| of `once`, beside the second water | | 7.5 |

**These are times of a busy machine**, with night rides and measurements beside them. The same work with the first form of `once` took 28.5 ms in a calmer run. So the 7.5 ms are rather about 4 on a free machine. That is reckoned, not measured. What it brings in the game is for the coordinator's rides to say.

## Faults found and mended

- **The speed told after a fall** was that of 1/60 s later when he fell in the first of the two steps (seen: 2.451 in place of 2.604 m/s). Mended for `once`. `?snapshotPace=picture` has the same fault (measured: 3 falls in 600 pictures). `?seaStep=long` should have it too: not tested, from the code. Neither is proposed.
- **A tube's breath of mist** came out twice as thick in the first form of `once`: the air of both steps, each for the time of both. Found in the code. Only at spots where the old lip makes tubes.

## Tried and dropped

- **All of it after the second step** (the first form, a05871319): right, but the worker stood still while the card had the second water.
- **The lip's columns once for the two:** they saved little, and were then not the same as today's.
- **The next pair sent ahead of the last answer:** thought through, not built. The coordinator's diary of the worker in the running game shows 3 ms on average (0.4 in the middle) between an answer and the next hand-over. A pair waits for the card, 19 of its 36 ms. In his small model a pair sent ahead gains 0 to 0.01 of the sea's speed and shows every picture 40 ms later.
