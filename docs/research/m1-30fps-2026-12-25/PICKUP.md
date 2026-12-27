# Picking up the M1's work: 30 real FPS on Low and Medium

*Claude coordinator on the M1 (Opus 5.6), 27 December 2026, 00:43 UTC. The owner stopped this Mac at 01:25 UTC ("you have 2 more hours to go then i have to stop. ORganize the work for that"). For the next session here, and for the coordinator on the M4 Pro.*

## The goal and the number

- The owner, 25 December: "The objective is that the game runs 30 fps on medium to low setting consistently so every person can play."
- The owner, 26 December: "when i mean fps I mean everything. You cannot tell me its 30 fps when 'game plays in slow motion where the waves break'". So **real FPS = pictures a second times the game's speed (at most 1)**, there where the waves break. `rides.py` and `table.py` give it first.

## Where it stands on this M1

A standing surfer, where the waves break, one ride each unless it says more. "Tonight's version" is fe9f12668, the owner's game and `main` since 27 December, 00:41 UTC, played as a player gets it.

| | tonight's version: **real FPS** | nine seconds in ten reach | the game before it (c6440fe61) |
|---|---:|---:|---:|
| Low, limit 30 | **30.0** | 30.0 | 29.9 |
| Low, limit 60 | **59.8** | 59.0 | 58.9 |
| Low, limit 30, Big waves | **29.1** | 27.5 | 29.0 |
| Low, limit 60, Big waves | **56.9** | 47.0 | 55.9 |
| Medium, limit 30 | **25.6** | 22.7 | 23.4 |
| Medium, limit 30, Big waves | **20.6** | 16.0 | 17.8 |
| Medium, limit 30, with `snapshotPace=once foamPace=picture` | **28.2** | 24.3 | (our own build, five rides: 28.7 to 29.2) |
| the same, Big waves | **25.5** | 17.8 | (our own build, three rides: 25.6 to 25.9) |

- **Low is done.**
- **Medium in Medium waves is nearly solved,** if the owner says yes to the two switches. Without them it's 25.6.
- **Big waves on Medium are open.** The processor is the limit there: the sea's two steps take 32 ms of a picture's 33.

## Branches

| Branch | What it is |
|---|---|
| `claude/steady-medium` 97b38b61b | the small savings, switched on; in tonight's version |
| `claude/foam-far` 31a59d80a | the far foam of `foamPace=picture` mended; in tonight's version |
| `claude/m1-for-next-build-4` 148a5dcb0 | the third package on the joined version, with the wall in tiles; in tonight's version |
| `claude/frame-counter` 227088c7b | the FPS counter in two sizes; in the owner's game since tonight |
| `claude/guard-find` 33dc85633 | `?guardFind=quick` and `?autoThirty=on`: both off. The first wins little here (0.4) and more on a weaker computer; the M4 Pro has to try it at 60. The second is not finished; its page GUARD-FIND.md says what is left |
| `claude/sea-orders` 0b5afd9de | closed. Its page has the list of what is left to win in Big waves |
| `claude/m1-trial-4` f76f29fc7 | everything joined, only to play (`play.mjs`) |
| `claude/walk-human-next` | the second round of the human walk, with its film |

## What the owner has decided, and what is still open

- **Yes:** the small savings (`steadyMedium`) on Low and Medium (26 December, about 23:25 UTC: "for this question go with recommended"). Plain labels. The wall in every snapshot. The right ocean on Medium, if the game stays fast. Only the Wave Pool and the Canyon stay. Main follows every version of the owner's game. The FPS counter, as the owner asked for it, is in the game.
- **Open:**
  - "May these two savings also go into your next version, for games with a limit of 30?" (`snapshotPace=once`, `foamPace=picture`). Asked on 26 December at 23:28 UTC and again on the 27th at 00:23. With a yes: write it word by word into the news for the M4 Pro; it puts the two words into the next version
  - "Auto" may choose 30 pictures a second (`autoThirty`). Not asked with pictures yet.
  - The Arc app and its data on this Mac (2.7 GB): delete or keep.

## What to do first here

1. `git fetch origin`, then read the newest note of the M4 Pro in `docs/superpowers/handoffs/2026-12-26-two-computers.md` on `claude/ride-everything`.
2. **Build on `main`** (the M4 Pro's word; its list has 69 switches now). **Ride the owner's newest game** on Low 30, Low 60 and Medium 30, in Medium and in Big waves (build it from `main`, with the files of `public/`). The numbers to hold are in the table above.
3. **Big waves on Medium.** In this order, all with the same bits in the sea:
   - the steep wall where two waves lie over each other (`claude/big-waves`, [orders/two-waves.md](orders/two-waves.md)): 5 to 14 ms a step in the worst seconds;
   - the card while the wave breaks: a guard that finds the right width at once, or a cheaper picture (water and wall 12 ms, foam pieces 7);
   - small, with the same bits: the roller's profile as a compiled kernel (0.2 to 0.4), crumbs in board and surfer (0.2);
   - then the large piece: the picture made in two halves beside the sea's two bodies. 3 to 4 ms a picture on average, about 10 while the wave breaks (an estimate from the waits; the 7 that stood here can't be traced back).
4. The owner's answers from the list above.

## How this Mac measures

- **One at a time.** Everything that uses the graphics card stands in one row (`lib.mjs`, lock `/tmp/breakline-quiet.lock`). `row.sh` shows who has the turn. `TURN_FIRST=1` goes to the front. Tests and builds go through `quiet.mjs`: they sleep while somebody measures.
- **A ride:** `long.mjs <arms.json> <arm> ride <out.json> --stand --seconds=60 [--waves=Big]`, then `rides.py 171 197 <out.json>` (Medium waves) or `225 285` (Big). `ride-once.sh` does it for a list.
- **A held picture:** `moments.mjs <arms.json> <out.json> --only=<arm> --stand --at=177,186 --rounds=4`, with `--script=` for a page script and `--shots=` for pictures. It takes one arm only.
- **The arms** of the last evening are in `results/next-arms.json`. Their `dir` points to builds in a scratch folder that is gone after some days; build again and change it.
- **A build needs the files of `public/`** (skies, surfers, pool tiles). A sparse checkout has none of them: without them the pictures are wrong and too cheap.
- **An address with one switch of its own is played without the game's own list** (`<meta name="breakline-switches">`), so put the whole list into it.
- **A valid ride** has a control sum of 11 to 14.5 ms. Above 15.9 `rides.py` says DISTURBED.
- **To play a build with and without the two waiting words:** `play.mjs --dir=<build> --new='snapshotPace=once&foamPace=picture'`, then http://127.0.0.1:4330/play; its last box takes them out again.
- **The builders' folders** on this Mac are removed (13 of them, 27 December, 00:48 UTC); every branch is on GitHub. `node_modules` is in the folder `m1-ready`; a new folder links to it.
- **Somebody plays:** while a game from `play.mjs` is open and in front, all measurements and night rides rest.
- **Two rows for one film** of a game at 30: `shots.mjs … --rounds=0 --script=every-step.js --pace=30 --before=15 --steps=120 --shots=<folder>` for each arm, then `two-films.mjs … --count=120 --each=2`. Both rows then start with the same step of the sea.

## Mistakes made here, so nobody makes them again

- Frames were reported without the sea's pace beside them. See the number above.
- A test run without `quiet.mjs` beside a ride spoils the ride (23:23 UTC on the 26th).
- Samples of 12 s with a surfer lying down said Medium holds. Only whole rides with a standing surfer count.
- A held price from a build without `public/` was too cheap by the skies and the surfer.

## The night rides

They ride the test rides of the M4 Pro on this Mac (terminal tab "night rides", `../breakline-night`). At 00:27 UTC 336 of 431 were ridden, and all of them are on `claude/night-results`.

- **Failed, 3:** `top.snapwalk.w19.today` and `.face` (the M4 Pro: an answer, not a fault of the runner), and `wall3.M2`, which was ended by a stop signal.
- **Open, 95:** 60 `toe.stab`, 16 `lying.last`, 7 `fall`, 6 `wall4`, 3 `toe.big`, 3 `top.snapwalk`. The M4 Pro doesn't need `top.*` for now.
- **They go on by themselves until 27 December, 08:00 UTC,** if this Mac stays on and awake. After that, or after a restart, in a terminal that stays open:

```bash
node ../breakline-night/night.mjs 4 8:00
```

It goes on where it stopped; a ride that was cut off begins again.
