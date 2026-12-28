# Every video, measured

The owner's words, 27 December 2026: "I want you to go to every single previous video and map what i requested from you and give a statistics like you did for snap", and "add to each video also the analytics of water dynamic mapped to the move/trick made and the speed and force".

This is the page that answers them: `index.html` with its numbers in `data.js`. The same page is the private claude.ai page "Every video, measured". It has the statistics for each kind of move (the seconds between its moments, the speed, the push of the feet, the thrown water; real surfers beside our test snaps and today's game), and for each of the 55 videos its moves in order, the numbers of every measured move, and a small picture of the board's nose, the speed, the push and the water over time.

## Where the numbers come from

- The readers' files of the videos and the program that reads them are the time map's: `docs/research/timing/` and `scripts/timing-*.ts` on `claude/snap-splash` (the clips' newest state also on `claude/clip-lines`). How each moment is defined: `docs/research/timing/PROTOCOL.md` and `WATER.md` there.
- The numbers on the page are the ones in the program's own tables (`moves.md`), digit for digit.
- "Our test snaps" are five stored bench rides with entries we made up. They are not in the game. "Today's game" is one sea each of Big and Medium waves with a player's hands.
- No picture of any video is on the page or in this repository; every video is a link.

## How to make it again

In a checkout that has the time map's program with the water (`scripts/timing-water.ts`), with this folder's `make/` in the same place:

```bash
K=docs/research/timing/known
npm run report:timing -- --unchecked --rides $K/snap-land0.json,$K/snap-land1.json,$K/snap-mon2.json,$K/snap-eown.json,$K/snap-fast1.json --out dist/timing/stored
npm run report:timing -- --unchecked --out dist/timing/quick
node_modules/.bin/rolldown docs/research/every-video/make/dump.ts -o dist/timing/dump.mjs --format esm --platform node
node dist/timing/dump.mjs docs/research/timing "" dist/timing/dump.json $K/snap-land0.json $K/snap-land1.json $K/snap-mon2.json $K/snap-eown.json $K/snap-fast1.json
python3 -I docs/research/every-video/make/build.py dist/timing/dump.json dist/timing/stored/moves.md dist/timing/quick/moves.md <CLIP-REGISTRY.md from claude/the-record> docs/research/every-video/data.js
```

The second run rides the game for about twenty minutes; the others take seconds. Then look at the page at 1280 and 380 pixels, light and dark, with a few videos open.

## What to know before quoting it

- One reader read each video by eye. Times are good to about a tenth of a second, heights to about a quarter. A sample from 17 of the older videos was held against the pictures and fits. The water of the four snaps in videos 52 to 55 was read twice, blind.
- Of the 39 turns behind "0.42 s from the bottom to the highest nose", 24 are in videos whose clock only looks real.
- The feet's push on the way up comes from 13 turns in 10 videos, and speeds along the wave from 7.
- The water's heights are "at least" where it ran out of the picture.
