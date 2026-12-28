# Picking up the M1's work: 30 real FPS on Low and Medium

*Claude coordinator on the M1 (Opus 5.6), 28 December 2026, 08:01 UTC. For the next session here, and for the coordinator on the M4 Pro. The news for the M4 Pro stand in [README.md](README.md), newest on top.*

## The goal and the number

- The owner, 25 December: "The objective is that the game runs 30 fps on medium to low setting consistently so every person can play."
- The owner, 26 December: "when i mean fps I mean everything. You cannot tell me its 30 fps when 'game plays in slow motion where the waves break'". So **real FPS = pictures a second times the game's speed (at most 1)**, there where the waves break. `night-table.py` and `rides.py` give it first.

## Where it stands

The owner's game is cd0bf562d, `main` since 27 December, 21:00 UTC. 64 rides in the night to 28 December, five waves, a surfer put on the wave ([night-28.txt](results/watch/night-28.txt)); in brackets nine seconds in ten.

| Real FPS | the owner's game | with both cures and the fast list |
|---|---:|---:|
| This M1, Medium at 30, Medium waves | **29.1** (27.1) | 29.2 (27.5) |
| This M1, Medium at 30, Big waves | **28.2** (24.3) | **28.9** (26.2) |
| This M1, Low at 60, Medium; Big waves | **59.8**; **58.8** | not ridden; **59.7** |
| This M1, Low at 30, Big waves | **29.7** (29.5) | not ridden |
| This M1, the walk on the beach, Medium at 30; Low at 60 | **29.9**; **59.9** | not ridden |
| A laptop 1.4 times slower, Low at 30, Big waves | 28.7 (26.0) | **29.6** (29.0) |
| the same laptop, Medium at 30, Big waves | 21.7 | 21.3 |
| Half as fast as the M1, Low at 30, Big waves | 21.9 (16.2) | **25.3** (22.0) |
| Half as fast, Low at 30, Medium waves | 26.3 (22.0) | not ridden |

- **On the M1 the goal is met** for most seconds.
- The rows at half the speed were ridden with a tool that forgave some work. With the mended one the owner's game with the fast list gives 22.4 in Big waves (10 rides) and 26.5 in Medium waves (5 rides): about the same.
- **What is left is the sea's own step on weaker computers.** At half the speed the picture is no trouble on Low (29.9 pictures a second, 6 ms on the processor); a step of the sea takes 15.6 to 20.3 ms, the middle one, and has 16.7. So the game runs slowly there: 0.72 to 0.89 of its speed.

## Branches that wait

| Branch | What it is | What it waits for |
|---|---|---|
| `claude/fast-list` b5103116a | on cd0bf562d; 0.3 ms less a step, no digit changes | the M4 Pro joins it, the owner's click |
| `claude/wall-hole` 27d29ad22 | on cd0bf562d; no moment without a wall as a second wave is born | the same |
| `claude/one-water` 19162aadf | `waterSteps=one`, off by itself: the sea once a step while a Big wave breaks. [ONE-WATER.md](https://github.com/vice7770/surfing-game/blob/claude/one-water/docs/research/m1-30fps-2026-12-25/ONE-WATER.md) | the M4 Pro compares the reef's corner; then the owner's yes, for the sea's digits change |
| `claude/big-waves` 064ecae97 | no switch: the board's questions to the steep wall cost a tenth on two waves. [TWO-WAVES.md](https://github.com/vice7770/surfing-game/blob/claude/big-waves/docs/research/m1-30fps-2026-12-25/TWO-WAVES.md) | the same |
| `claude/water-ahead` d204149ea | `waterAhead=one`, off by itself: the water leaves for the card before the bodies are worked out. The same wave; +2.4 real FPS at half the M1's speed, under my bar of 3. [WATER-AHEAD.md](https://github.com/vice7770/surfing-game/blob/claude/water-ahead/docs/research/m1-30fps-2026-12-25/WATER-AHEAD.md) | parked, until the two cures are in the game |
| `claude/guard-find` 33dc85633 | `autoThirty` and `guardFind`, both off, unfinished | kept for later (below) |

How they join is in the news of 28 December, 00:50 UTC.

## What the owner has decided

- **Yes, and in the game:** the small savings on Low and Medium, `snapshotPace=once` and `foamPace=picture` at a limit of 30, the human walk, the FPS counter in two sizes, the right ocean on Medium, plain labels. Only the Wave Pool and the Canyon stay. `main` follows every version of the owner's game.
- **"lets keep that for later"** (27 December, 21:24 UTC): Low with the good water at 30, today's plain Low as "Lowest", and what "Auto" picks. Film and numbers in [better-low](better-low/). Don't ask again until they bring it up, or until the two cures are in the game.
- **Never without a yes in the owner's own words, on the computer that does it:** anything into `main`, `claude/next-build`, `claude/next-splash`, `claude/one-version`.

## What to do first here

1. `git fetch origin`, then the newest note of the M4 Pro in `docs/superpowers/handoffs/2026-12-26-two-computers.md` on `claude/ride-everything`.
2. Is one of the branches above in `main`? Then build `main` (with the files of `public/`), ride it with `--stand` on five waves (`WAVE=1000 node long.mjs …`), Medium and Big, and set the numbers beside the table above. One wave alone says little: 7232 is the hardest of the five.
3. The next gain for weaker computers is the wait for the card in each step of the sea: [orders/water-ahead.md](orders/water-ahead.md), branch `claude/water-ahead`. Tried on 28 December: +2.4 real FPS in Big waves at half the M1's speed (4 pairs), +2.0 in Medium waves (2 pairs), under the bar of 3, so it is parked and off. If it is taken up again, measure first what it adds on top of the two cures. Closed already, don't try again: two orders of the sea at once, one long step in place of two, the sea's kernels or the drawn sea on the card, leaving out empty foam places.

## How this Mac measures

- **One at a time.** Everything that uses the graphics card stands in one row (`lib.mjs`, lock `/tmp/breakline-quiet.lock`). `row.sh` shows who has the turn. `TURN_FIRST=1` goes to the front. Tests and builds go through `quiet.mjs`: they sleep while somebody measures.
- **A ride:** `long.mjs <arms.json> <arm> ride <out.json> --stand --seconds=60 [--waves=Big]`, then `rides.py 171 197 <out.json>` (Medium waves) or `225 285` (Big). `ride-once.sh` does it for a list.
- **A held picture:** `moments.mjs <arms.json> <out.json> --only=<arm> --stand --at=177,186 --rounds=4`, with `--script=` for a page script and `--shots=` for pictures. It takes one arm only.
- **The arms** of the last night are in `results/night-arms.json` (`o21` = cd0bf562d, `m6` = with both cures and the fast list). Their `dir` points to builds in a scratch folder that is gone after some days; build again and change it.
- **Another wave than 7232:** `WAVE=1000 node long.mjs …`; its sea seconds are others, so read it with `night-table.py <folder> list`, over the whole ride.
- **A weaker computer:** `--as=1.4x1.25` (processor, card) or `--as=2x2`.
- **A build needs the files of `public/`** (skies, surfers, pool tiles). A sparse checkout has none of them: without them the pictures are wrong and too cheap.
- **An address with one switch of its own is played without the game's own list** (`<meta name="breakline-switches">`), so put the whole list into it.
- **A valid ride** has a control sum of 11 to 14.5 ms. Above 15.9 `rides.py` says DISTURBED.
- **To play a build with and without the two waiting words:** `play.mjs --dir=<build> --new='snapshotPace=once&foamPace=picture'`, then http://127.0.0.1:4330/play; its last box takes them out again.
- **The builders' folders** `one-water` (now on the branch `claude/water-ahead`) and `big-waves` are still on this Mac; every branch is on GitHub. `node_modules` is in the folder `m1-ready`; a new folder links to it.
- **Somebody plays:** while a game from `play.mjs` is open and in front, all measurements and night rides rest.
- **Two rows for one film** of a game at 30: `shots.mjs … --rounds=0 --script=every-step.js --pace=30 --before=15 --steps=120 --shots=<folder>` for each arm, then `two-films.mjs … --count=120 --each=2`. Both rows then start with the same step of the sea.

## Mistakes made here, so nobody makes them again

- Frames were reported without the sea's pace beside them. See the number above.
- A test run without `quiet.mjs` beside a ride spoils the ride (23:23 UTC on the 26th).
- Samples of 12 s with a surfer lying down said Medium holds. Only whole rides with a standing surfer count.
- A held price from a build without `public/` was too cheap by the skies and the surfer.
- Rides on wave 7232 alone were told as the game's speed. Five waves gave another picture.
- "No regression in 191 rides" said nothing about the steep wall on the long seas: all 165 of them were the same to the last digit, for they end 5 s after the stand and the wall comes after 9. Always count how many rides differ at all.
- Times were written into the news some minutes ahead of the clock. `date` first.

## The night rides

The test rides of the M4 Pro on this Mac. All that it still wanted (`wall4.M2.*`, `wall4.M3.*`) are ridden and sent, 27 December, 22:45 UTC. The runner is stopped. For new rides, in a terminal that stays open:

```bash
node ../breakline-night/night.mjs 2 8:00
```

It takes everything on the M4 Pro's list that isn't ridden yet, also what the M4 Pro doesn't need any more; so read its newest note first. Two or three rides at once are enough beside other work.
