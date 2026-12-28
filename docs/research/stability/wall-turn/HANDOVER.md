# Hand-over of the turn on the wall (orders 24, 26 and 28)

**The state of 27 December.** The owner's word of that day: the snap must follow real physics, be explosive, and come from the player's back foot at the right moment at the top. The work goes on, on the bench only. The section on order 24 below stands as it was written on 26 December.

## Order 32: what a player's hands get out of the surfer (28 December, 15:23 UTC: step 2 built and ridden, nothing runs)

Step 1 (the table, the limits, the time limit of the deep lean) is in the README. Step 2 is the switch `?quickHands=on|late` on `claude/real-turns` (from main 892260b2b, off by default, not in the game); what it does, its rides and both reports are in `docs/research/stability/real-turns/README.md` there.

- **Settled there:** the deep lean holds 0.8 s (1.1 brings 0.03 g and sooner falls); the legs come up freely only with the stick out (with it in the middle R2 alone threw the surfer after 1.8 s).
- **Settled last (28 December, 15:23 UTC):** the free legs end with the speed like the lean, in full up to 10 m/s, not at all from 11.5 (1433ad8e8). On three Big seas 39 of 48 held turns are down for 41, and 25 of 96 surfers are up a second after the throw for 14; Medium and the stability report are the same to the digit. The 33 and 30 told before came from a bench ride that cut the legs harder than this.
- **Not reached:** the clips' pull (Medium 0.99 g, Big 0.83, the clips 1.26) and the turn back (no better than today, and more falls in it). A stick pushed in the first 0.8 s after the stand isn't counted as quick.
- Tools of step 1: `limits.ts` (rides), `limits.py` (one grid), `limits-merge.py` (the same hands over the waves), `limits-low.py` and `limits-back.py` (low turn and turn back; both need rides with ROWS=1), `limits.patch` (the bench's surfer). Those of step 2 are on `claude/real-turns`.

## Order 26: what physics the snap follows (27 December, over)

- Read against the clips the older snaps lacked the push out of the bottom: `r2` 1.31 body weights through the curve, the clips 1.59. The legs couldn't give it, because the game's rule for Compress let go (`projectionCatch`) catches them. Without that rule on the wall (`free` in a job, bench only) two turns land that keep the push, but too low on the wall.
- `rides/into.jsonl` has every ride: line 17 `land0` and 18 `land1` (11 degrees toward the wave, rule off; they miss the height with 0.65 and 0.64 of the wall, `land1` also the rise by 0.1 m/s), 10 `eown-lands` (`r2`'s slow entry, rule on; misses the push with 1.46), 21 `mon2` and 22 `mon3` (14 degrees toward the beach, rule on; round too slowly), 23 the walk's first step, which fell. No ride keeps all the lines. Jobs: `jobs/into-*.json`.
- Speed rows and -25 degrees were withdrawn, a wider twist, an earlier throw, the rail's grip, more lean and the feet's edge are closed.

## Order 28: the snap from a real ride's own entry (27 December)

A plain hand rides from the usual start, comes back to the wall after a second low turn, and the body's numbers take over just before it. The entries, the lines and what came of each are in LINE.md and README ("The snap from a real ride's own entry").

- **What an entry must bring:** the surfer upright (deck under 15 degrees) 4 to 5 m before the crest, on the piece of wall that stands at 60 degrees or more, and a crest that comes at them slowly enough: the push that is needed (`budget`, README) 0.46 s or less. A to D fail one of the three.
- **The control is exact:** the kept piece gives the ride in the running sea to 0.000000 cm until the fall, for every entry kept so far.
- **Nothing runs (28 December, 11:39 UTC).** The queue of LINE.md was stopped at the owner's word, for the snap needn't land; its finds are in `rides/found.jsonl`. `queue/queue.sh` starts it again from its beginning. The sea of entry G was kept again in today's game: control 0.000000 cm, and lines 27, 29 and 31 of `rides/real.jsonl` give their told numbers again.
- **The fall in `N-a2`'s turn is a real one** (read with the true force, README), so the game's fall test stays the only judge.
- **Where the snap stands (27 December, 22:43 UTC, nothing runs):** two turns from entry G (Big 2, wave 6, hand `f-0-56-b>6.4-l-50`), lines of `rides/real.jsonl` counted from 0. Line 31 `N-a3`: nose 56 at 0.74 of the wall, 45 below after 0.35 s, push 1.62, the clips' climb; but its feet are empty from 0.22 s on, the board flies off the wall and the game lets go at 0.48 s. Line 29 `N-a2`: 55 at 0.65, the board stays on the water, but the balance is lost from 0.15 to 0.18 s. Lower and flat on the wall: line 27 `G2-all`, 61 at 0.46, 0.32 s, stands 0.77 s. **None lands**, after 3,400 landing rides each from `G2-turn` and `N-a3`.
- **What brought the height:** everything that turns the board 0.2 to 0.3 s later than in `G2-all` while the legs' push stays (`waits` and `keep` in a job), and the clips' own climb as wishes (`clips` in a stage: rise 0.2 s before, at and 0.3 s after the highest nose, share of the climb, light legs).
- **The next step** is a turn in which the legs are light but never empty (proposal at the end of LINE.md). It waits for the coordinator.
- **The snap needs three of the bench's readings,** `swingAxis`, `bodyRead: 'board'` and one of `rollRead` and `ankleRead` (`"reads": "axis body roll"` in a job), and `N-a3` the rule for Compress let go lifted (`free`: 1; `G2-all` is the same ride with the rule on). None of it is in the game. `bodyBank` and the fourth aren't to be added "to be safe".
- **F brings no turn** (1,786 rides): the crest comes at its surfer with 6 to 7.5 m/s. E's strongest first ride and what was searched from it are no rides: the game lets go before the highest nose.
- **Not known yet:** whether a found ride holds in the running sea, with the surfer's push on the water, or without the readings. `TAKE` in `chainKeep.ts` is written for that and has never been run on a found ride. Steps 3 and 4 of the order (the film, the other starts) wait for a landing.

**How to go on.** All of it needs today's game, which this branch doesn't have: make a folder with a copy of today's game (`main`), copy this branch's `docs/research/stability/wall-turn/*.ts` over it, build there with `rolldown`, and never push that folder.

```
# 1. the ride in the running sea; the surfer and the sea are written down (about 7 min, 0.2 GB). AFTER: s after the stand, 0.5 s before the first take-over
ADDRESS=<the game's address> SWELL=big SEED=2 MYWAVE=6 HAND='f-0-55-b>6.78-l-40' AFTER=9.1 FOR=4.8 KEEP=<folder>/F node chainKeep.mjs
# 2. whose wall it is, then the control; checkF.log also tells the crest's distance tick by tick
export ADDRESS=... SEA=<folder>/F WHO=<folder>/F.who.json SWELL=big SEED=2;  FIND=1 node chainCheck.mjs;  KEEPWAVE=<its id> node chainCheck.mjs
# 3. found rides' numbers from there as they are (`just` in the job), then a search (`starts`: its beginnings; without it a grid of `ticks`, `ahead`, `slow` and donors)
KEEPWAVE=<id> INTOJOB=<job.json> OUT=<jsonl> node into.mjs        # helpers: CREW=<pipes> CREWS=2, and HELPER=1, HELPER=2 for two more
KEEPWAVE=<id> FROM=-0.7 TO=0.7 EVERY=0.05 node physics.mjs <name>=<jsonl>:<line>     # OUT must be empty or another file: it writes there
# 4. a found ride from the usual start in the running sea; PUSH=1 with the surfer's push on the water; FILM=<json> for a film
TAKE=<jsonl>:<line> MYWAVE=6 HAND=... AFTER=... KEEP=... node chainKeep.mjs
```

- More in a job for `into.mjs`: `starts` (beginnings as [tick, donor, ahead, slow]); `begin` with `only` (ride, tell and return), with `later` ([[s before the highest nose, s to wait]]) and with `held` ([s] the last numbers go on); `reads` in words. A line of a `.jsonl` is counted from 0, the job at its top not counted.
- **A told line says when the game first lets go.** Ask for that, not only for `falls`: a ride that ends over the crest has `falls` from there, whatever happened before.
- `TENTHS=1` (or `0.05`) with `physics.mjs`, `PAST=1` to read on past the fall: the balance left, the board over the water, the load and the feet's slide from the highest nose to the fall. `TO` must lie after the fall, `FROM` at 0.3 or less.
- `faster.mjs` tells beside the lines what the clips are read for: leaves the bottom, push from the lowest hips to the quickest rise, share of the climb done at the highest nose, highest after it.
- A hand's second push begins one tick or two later than in the coordinator's rides of the same name; `6.78` here is their `6.8`.
- `OUT` is read by `into.mjs` and by `physics.mjs`: I lost A's two found rides that way.
- `rides/real.jsonl`: every ride of order 28 with its body's numbers, `jobs/real-*.json` its jobs. The kept seas are not in the repository.

## Order 24, the turn on the wall (26 December)

For the next builder. **Paused on 26 December, 23:22 UTC, at the owner's word: "skip the snap for now".** Nothing runs any more. The owner says the snap on top is "correct concept and a good direction right now", but too slow: "faster and more explosive", from the back foot pressed and a fast turn at the player's right moment. So the next thing is the faster turn (next section); a rule that holds many starts, a hand that brings the surfer to the wall and a switch in the game come after it. **No switch and no game file before the coordinator says so.** Lines are in [LINE.md](LINE.md), written before the rides; findings and counts in [README.md](README.md). This page says where things stand and how to go on.

## Where it stands

| Piece | State |
| --- | --- |
| The faster turn | `fast1`: 120 degrees in the quickest quarter second, falls 0.90 s after the highest nose. `fast-stands`: 90 degrees, stands 2.08 s. Half way (100 degrees and 0.34 s, standing) not reached. Bench only. |
| The turn of `r2` | Too slow for the owner (26 December, 21:34 UTC). 45 below 0.40 s after the highest nose, in the game's own running sea. With its table it holds 74 of 74 starts up to 1 % of the speed, 1 degree and 10 cm off. |
| The landing | Holds from its own start and up to 1 cm aside (9 of those 74). |
| Riding on | `r2`, 4.75 s in the running sea, from its own start only. |
| The rule for many starts | First gate judged 26 December, 18:30 UTC: the turn in 25 of 30 starts (line 24), standing 2 s in 0 of 30 (line 15). **Missed, by the landing alone**; the landing was never in the rule. |
| Bringing the surfer there | Stage 1 rides on the other computer (below). |
| Faster walls | Eight walks wait there behind stage 1 (`top.snapwalk.*`). |

## The faster turn (steps F1 and F2 of 26 December), and how to go on

All on the bench, one kept piece of Big 1, wave 7 (`r2`'s, with its wake), the game's own body and limits; a computer moves the body. Counted from the highest nose as the beach sees it. **None of these rides has been ridden again after it was stored here.**

| Ride (in `rides/`) | Nose, height | 45 below | 30 to -30 | Quickest quarter second | Stands |
| --- | --- | --- | --- | --- | --- |
| the lines (LINE.md) | 60, 0.75 | 0.30 s | 0.13 s | 110 | 2 s |
| `r2.jsonl`, the film the owner saw, numbers alone | 59, 0.84 | 0.384 | 0.173 | 85 | 0.8 s |
| `fast1.jsonl` | 63.7, 0.91 | 0.322 | 0.102 | 120.5 | 0.90 s |
| `fast-tries.jsonl` line 0, `fast-stands` | 57.7, 0.83 | 0.347 | 0.156 | 90.4 | **2.08 s** |
| line 1, `fast-stands-nose59` | 59.5, 0.85 | 0.356 | 0.159 | 89.7 | 1.25 s |
| line 4, `quickest` | 58.7, 0.83 | 0.308 | 0.126 | 121.7 | 0.53 s |
| line 5, `quick-nose60` | 60.7, 0.86 | 0.313 | 0.113 | 112 | 0.65 s |
| line 6, `body-held-out` | 62.3, 0.91 | 0.333 | 0.113 | 114.8 | 0.97 s |

- **`fast1`** keeps the lines 1, 3, 4 and 5, misses line 2 by 0.02 s and line 6. No limit of the body is changed. New against `r2` is a seventh number, `hip` (the hips' torque nose up or down, at most 85 of the game's 200 N m): half of it gives the same turn, none 112 degrees and 0.35 s; it works before the top, not after it.
- **Why it falls** ("lost board/posture"): at the top its body leans 19 degrees less far out than the deck (`r2` 9), so the feet's last push rolls the body back at some 100 degrees a second. It is upright 0.45 s after the top and leans 55 toward the wall at 0.9 s; the board drifts up to 24 cm off the wall and drops beside it. `r2`'s body stays about 55 toward the beach until it lands.
- **None of four single things makes it quick** (one ride each, that part changed from 0.12 s before the top on). Feet light: needed (half folded or stretched legs fall within 0.2 s), not enough (`r2` with folded legs 83 to 84). The shoulders of `r2` in it: 101 and 0.38 s. Weight ahead: 112. A third of the shoulders' damping: falls at 0.16 s. The ankles do nothing here: the plan's own hold under the feet (`catch`) has them at the sole's edge, 13 cm.
- **What limits the speed:** the shoulders lead by the hips' whole range, then the hips whip the board through from +45 to -48 degrees, in about 0.3 s. About the board's own upright `fast1` turns 88 degrees in that quarter second and a ride that lands (line 2) 84; the rest of the 120 is that its deck lies flatter as the nose passes level.
- **First landing search, from the quick end** (`quicker.ts`): numbers only after the top kept the fault (0.97 s); the body held out in the price (`out`, `clear`, `wet`), 133 numbers, 3121 rides: stands 0.97 s and has levelled off.
- **Second, from `r2`'s end:** all 133 numbers in small steps level off at 92 degrees and 0.37 s, landing kept. **Between two rides** (`mix`: one number for each part and stretch of time, how far to go toward the quick ride) it goes faster: 49 numbers toward `fast1` 0.352 s; then 84 toward `fast1` and `quickest` `fast-stands`, after 3.4 minutes. It was still getting better when it was stopped.
- **The wrong moment, a first look** (`press.ts` on `fast1`, one ride each, numbers alone): 0.05 s late 133 degrees, then a fall at 0.38 s; 0.05 to 0.2 s early and 0.1 to 0.2 s late all fall before the turn is done. With the table 0.15 and 0.2 s late go off the wave.

**The next three steps:**

1. **Go on where it stopped:** `jobs/fast-next.json` begins at `fast-stands`. Then measure its table and take it into the running sea; it would be the first quicker ride that stands there.
2. **Keep the body as far out as the deck.** Give `quicker.ts` a term for the gap (deck less `out`, at most 10 degrees from 0.2 s before to 0.1 s after the top) and start from `fast1`: that is the cause, where the terms so far only price what comes of it. Take 100 degrees and 0.34 s first.
3. **If the rides that land stay near 90:** then it is the hips' 100 N m and 50 degrees. F1 found about 5 degrees more with a range of 1.6 rad or with 200 N m (README), so say to the coordinator what the body can do at most before anything of it is touched.

**Commands**, from the repository's root, `nice -n 10`, programs built as below (`rolldown`):

```
ADDRESS=docs/research/stability/wall-turn/address.txt RIDE=docs/research/stability/wall-turn/rides/r2.film.json MODE=table SWELL=big SEED=1 FOR=8 KEEP=<bench folder>/r2-pushed OUT=<json> node dist/turn-film/liveKeep.mjs    # the kept sea, joined checkout, once
export ADDRESS=docs/research/stability/wall-turn/address.txt SEA=<bench folder>/r2-pushed KEEPWAVE=7 SWELL=big SEED=1
node landing.mjs docs/research/stability/wall-turn/rides/fast1.jsonl            # first: is it the same ride? tick by tick
QUICKJOB=docs/research/stability/wall-turn/jobs/fast-next.json OUT=<jsonl> node quicker.mjs    # helpers: CREW=<pipes> CREWS=3 for all, HELPER=1..3 for three more
node budget.mjs <jsonl>[:line]; node press.mjs <jsonl>[:line]                   # what turns the board; the press too early or too late
RIDE=<jsonl> OUT=<table.json> UP=2.2 PRICE=30 node tableOf.mjs
RIDE=<jsonl> TABLE=<table.json> OUT=<film.json> node filmOf.mjs                 # then liveKeep.mjs with that file
```

`filmOf.ts` was used from outside the repository; since then only its import paths were changed, and it was neither built nor type-checked after that. `jobs/fast-g1.json`, `fast-y1.json` and `fast-y2.json` are the searches that found `quickest`, line 2 and `fast-stands`.

## What the rule is, and which file holds which part

A handful of rides, each with its way (`S`), its body's numbers (`U`) and its answers to what is off (`K`), one row a tick from the moment "now". The player gives one event "now" (R2 held before it) and one side with the stick. At "now" the rule feels how far this start is off and takes the ride that turned most often from such starts in practice (`choice`); then that ride's answers hold it. The rule knows what a surfer feels and sees, nothing of what the water will do.

- `rule.ts`: the rule. `ruled` rides it; `putDown` puts a start down; `draw` draws starts from the box (`BOX`); `cameOf` says what came of a ride; `count` and `causes` count; `steered` (one lost start steered to a turn of its own in 1 to 2 minutes, by measured steps), `gather` (that for the starts none of the rides turns, six at a time, kept only if the new ride also turns starts near it), `practice` (which ride is taken from where), `which` (every ride on every start: is a ride missing, or the wrong one taken?), `learn` (many tries, CMA-ES), `tune` (common steps for many starts), `grow` (the older way to more rides), `again` (its own ride measured anew). `show` tells a ride tick by tick, `bends` where small differences stop being in proportion.
- `answers.ts`: `sense` (the 37 things that are told), `rulesOf` (what every 0.05 s makes of what is off and of the numbers), `solveFor` (the answers), `WATCH` and `Term` (what a search is told to keep away from).
- `wholeRide.ts`: a ride on the bench, the strict measure of standing (`standsUntil`). `snap.ts`: the six lines of the snap. `exactSea.ts`, `seaKeep.ts`: a piece of the running sea kept tick by tick. `helpers.ts`: more processes for one program.
- `quicker.ts`: makes one turn quicker by measured steps or many tries (`tries.ts`), also between two rides (`mix`). `budget.ts`: what turns the board, source by source. `landing.ts`: a landing tick by tick. `press.ts`: the press too early or too late. `filmOf.ts`: the film file of a ride on a kept sea.
- `seek.ts`: looks for one ride by many tries; `tableOf.ts` measures a ride's table; `startOff.ts` counts a ride from starts that are off; `takeOver.ts`, `wayBack.ts`: the hands after the plan.
- `climbs.ts`: the game's own surfers in a whole running sea, steered by a hand; with `FLICKS` a second copy of the surfer beside the wall for every way of the hand.
- `liveKeep.ts`: a found ride with its table in the game's running sea. It needs `src/dev/foundRide.ts` of `claude/turn-film`: merge that branch into a checkout of your own, local only. The one conflict (tried 26 December, 18:35 UTC) is `answers.ts`; keep this branch's. Leave `liveKeep.ts` out of the type check here.
- `src/dev/bodyPlan.ts` sends the body its numbers. It is bench code and does nothing in the game.
- Stored rides: `rides/big1-game-33.7-snap-holds.jsonl` with its table is `c2`, the start of all learning here; `rides/big1-game-33.7-as-sent.jsonl` the same with its numbers as they were really sent, from which the rule is made. `rides/gate-rides.jsonl`: the rides of the gate's rule, one a line (`from`: what its start is off by). `jobs/gate-rule.json` measures them and practises again: the whole rule in about 19 minutes on six processes (4 for the rides, 15 for the practice; worked out from the parts). Tried with 120 practised starts instead of 1080: 6 minutes, the turn in 46 of the 60 fresh starts of seed 31, where the gate's rule has 51.

## Commands

"Bench folder" is any folder outside the repository. The kept sea is made once (first line). Everything runs with `nice -n 10`, one process unless it says more.

Types, with a `tsconfig.json` in `dist/wall-turn` (`{"extends":"../../tsconfig.json","include":["../../docs/research/stability/wall-turn/*.ts"],"exclude":["../../docs/research/stability/wall-turn/liveKeep.ts"],"compilerOptions":{"noEmit":true}}`), errors about the GPU types are old:

```
node_modules/.bin/tsc -p dist/wall-turn/tsconfig.json
node_modules/.bin/rolldown docs/research/stability/wall-turn/rule.ts -o <bench folder>/rule.mjs --format esm --platform node
```

| What | Command | Time |
| --- | --- | --- |
| The kept sea, once (joined checkout, see `liveKeep.ts` above) | `ADDRESS=docs/research/stability/wall-turn/address.txt RIDE=docs/research/stability/wall-turn/rides/big1-game-33.7-snap-holds.film.json MODE=table SWELL=big SEED=1 FOR=8 KEEP=<bench folder>/<name> OUT=<json> node dist/turn-film/liveKeep.mjs` | 3 min, 340 MB |
| Learn, count or judge | `ADDRESS=docs/research/stability/wall-turn/address.txt SEA=<kept piece, without ending> KEEPWAVE=7 SWELL=big SEED=1 RULEJOB=<json> OUT=<name> node rule.mjs`; with n helpers the same command n times more with `HELPER=1..n`, and `CREWS=n CREW=<path of the pipes>` for all; the pipes are `<path>.1.to`, `<path>.1.from` and so on (`mkfifo`) | a ride 0.6 s; with six processes: `gather` 3 to 3.5 min for a round of six lost starts, `practice` with 25 rides 6.5 min for 480 starts, judging 30 starts 5 s |
| A ride's table | `RIDE=<jsonl> OUT=<table.json> UP=2.2 PRICE=30 node tableOf.mjs` with the same sea | 2 min |
| How far a start may be off | `CAUSES=1 RIDE=<jsonl> TABLE=<table.json> OUT=<jsonl> node startOff.mjs` | 74 rides in 2 min |
| In the running sea (joined checkout) | the same without `KEEP`; `RIDE` is what `scripts/turn-film/bench.ts` wrote | 2.3 min a ride, one process. Tried with this recipe at 18:37 UTC: nose 59, 45 below after 0.40 s, stands 2.15 s, as stored |
| That file for a new ride | `ADDRESS=<as above> WAVEGZ=<small recording> RIDE=<jsonl> LINE=0 TABLE=<table.json> SWELL=big SEED=1 OUT=<json> node dist/turn-film/bench.mjs` | seconds |
| The small recording of the wave | `START=game SWELL=big SEED=1 TO=47 WAVES='[]' ADDRESS=<as above> OUT=<bench folder>/b1g node keep.mjs`, then `b1g-w7.wave.gz` | 2 min |
| A whole sea with hands | `KEYS=<list> SWELL= SEED= PERIODS=11 STARTS=@-35:0,… RIDE=22 HANDS=<json> FLICKS=<json> FOUND=<json> OUT=<jsonl> node climbs.mjs` | 1 to 3 hours |

A job for `rule.mjs` is a JSON file: `rule` (a stored rule) or `make` (from a ride), `terms`, then `steps` (a list, done in order; each entry may hold `keep`, `gather`, `practice`, `which`, `learn`, `tune`, `count`, `causes`, `save`) and `judge`. Each says in the code what it reads. The jobs of the gate stand in `jobs/` (paths from the repository's root; run them from there; `OUT` may lie outside, then write the path of its `.rule` into the two other jobs). `gate-rule.json` makes the rule, `gate-gather.json` looks for more rides, `gate-judged.json` is the judged count as it was ridden; its seed 20261226 is used up now, take another one and say so. The 30 judged rides and those with one thing off are in `rides/gate-judged.jsonl`. Learning draws its starts from other seeds (`draw` in `learn`, `tune`, `grow`).

In the scratch of 26 December, if it is still there: `top/keep/c2-pushed` (the kept sea), `top/snap/p2.rule` (the rule as it was judged, 15 MB), `top/snap/rulerun.sh <job>` with `RPROG=rule19.mjs CREWS=5` (six processes with their pipes), `top/joined` (both branches in one folder, `liveKeep.mjs` and `bench.mjs` built).

The rule itself has not been in the running sea yet: `asRide` in `rule.ts` turns one of its rides into a ride with numbers as they were sent, which `liveKeep.ts` could take with a table; the way out to a file is still to be written.

## The first gate

Judged once, as LINE.md asks, with the rule of `rides/gate-rides.jsonl` (25 rides, 1080 practised starts), code of ac71c7451. The whole table is in the README ("One rule for many starts").

- **The turn: 25 of 30, line 24, met.** Highest nose 38 to 58 degrees in the 25, the quickest quarter second 62 to 87. Four of the five lost ones started 2 to 4.5 degrees further along.
- **Standing 2 s: 0 of 30, line 15, missed.** All fall 0.07 to 0.82 s after the highest nose, half by 0.63 s; 14 by the balance, 2 by balance with posture, 14 because body and board come apart. In 21 of 30 the weight wasn't back on the feet when the fall was called.
- **What that says:** many starts can be brought through the turn. It says nothing yet about landing them: the rides were steered for the turn only, and the rule ends 0.75 s after the highest nose.
- **Not as written:** LINE.md wanted learning from 20 starts at once; that lost the turn. The rule comes from single lost starts and practice. The judged line is unchanged.
- **No second wall** was ridden, as the line says for a miss.

## The landing: what was tried on 26 December from 18:44 UTC (`air.ts`)

Bench, the kept piece of Big 1, wave 7, today's water, the gate's rule for the turn. "Stands" is 2 s by the strict measure with the turn kept. "Fresh" states had no part in making or picking what is counted. The measurements before the choice stand in LINE.md under the second gate.

- **What works: a landing as a second piece, from 0.13 s after the highest nose, with answers of its own.** One such landing, made for the gate's ride 15, stands from 40 of 63 fresh starts of that ride (5 of 16 to 15 of 20, sample by sample). With any of the 25 rides before it, 38 of 150 fresh starts out of the whole box; that is the best of all rides, not one picked.
- **Its own price at the release tells who lands:** 130 fresh states of ten rides: up to 510 it stands from 8 of 16, to 860 from 5 of 17, to 1420 from 3 of 31, above that from 0 of 66.
- **Closed: turn and landing measured as one ride** (`joined`): 4 of 20 where the two pieces stand from 15 of the same 20. Spliced into one ride with answers of their own (`spliced`): 8 of 20.
- **Closed: landings tuned to the states they are counted on** (`sturdy`, 14 to 20 states, 5 or 6 at once): up to 8 of 16 there, but ride 0's holds 3 of 20 fresh ones and ride 1's 0 of 14 (6 of 17 in the search; the same 17 give 6 again, so nothing is wrong with the storing). Nine landings together hold 26 of 108 fresh states of eight rides.
- **No gain: the landing begun at the row that fits the state** (`rowFor`) in place of a fixed one: 32 against 30 for the nine together, 19 against 13 for ride 15's. It is used from then on.
- **Closed: single starts steered to a release that costs the landing little** (`aim`): changes every 7 ticks 12 starts, 2 turns kept, every 4 ticks 19 starts, 2 kept. The price stalls at several hundred.
- **Closed: the landing's price in the turn's own answers** (`leaned`, eleven ways, ten rides, 16 fresh starts each): 14 to 20 of 160 stand, 16 without it.
- **Closed: the balance's margin and other prices in the landing's own answers** (`wider`): as it is 51 of 214 states stand, the fifteen others 21 to 46.
- **Closed: the numbers, the loudness of the answers and the hand of one landing searched over many states** (`raise`, 74 numbers, 12 states a round out of 54 to 62, 8 to 24 rounds of 14 tries, rides 1, 3, 0, 17, 8): on 21 to 24 states kept apart 0 to 1, 1 to 1, 4 to 4, 0 to 0 and 7 to 6 stand.
- **Closed: the legs before the release** (`tried`): the states that stand have the legs longer at the release, but the numbers already ask for them as long as they go. Less folding there changes nothing (4 of 100 against 8), more folding loses the turn.
- **Closed: landings made for the starts that lose them** (`make`): 16 lost starts, 6 landings that stand from their own start, none of them from more than 2 of 10 starts near it.
- **Closed: many landings for one ride, the cheapest at the release taken** (`dense`): each holds 1 to 7 of 24 to 48 states. For the gate's ride 0 more of them hold 20 of 48 states in place of 11, but the cheapest one stands in only 6. What it costs to be off can't be compared between two landings, and it doesn't tell how wide one is (`margins`).
- **A small gain: one landing searched over many starts at once, all processes in step** (`tuned`; the turn of ride 0, 48 of 161 starts a round, 68 numbers, 24 rounds, 17 minutes on seven processes): on 70 starts kept apart 9 stand at first, then 19, 20, 15, 15. It had levelled off, so it was stopped at 22:04 UTC.
- **The count at the end** (120 fresh starts of seed 57, one wave, the kept piece; the pair picked by 240 practised starts of seed 71): with the tuned landings the turn in 86, standing 2 s in 11; without them 82 and 7. Practice itself had promised 35 of 240 against 26. **No judged gate was ridden for this turn; seed 20261227 is unused.**
- **Not the main cause: when the feet come down.** Of 78 flights 15 of the 45 that come down one tick early to four late stand, none of the 6 earlier, 16 later and 11 that never do. The late ones come down with the body 0.4 to 1.6 m ahead in 15 of 16. Many fall with their whole weight on the board.

## Tried and closed

- **The start of the wave moved, waiting nearer the beach:** the coordinator's word, not to be taken up again; nor more hands by the clock (`CLOSED.md` of `claude/hand-top`).
- **The game's fall test as the cause of the falls:** no. Asked 0.3 s later 6 of 74 stand, with a quicker natural rate 2, as it is 9.
- **Fourteen ways to solve the answers for one ride** (price 10 to 300, with and without what is watched, row by the clock or by what is felt, ends at 1.0 to 2.2 s): at 10 % of the box the turn in 29 to 34 of 36, standing 2 s in none.
- **Answers made for 13 rides at once** (`solveMany`): the turn in 0 of 36. The violent landings make what being off costs grow without end.
- **No answer asked of numbers at their limit** (`tight`): at 5 % of the box the turn in 25 to 31 of 36 against 36, standing 2 s in 2 or 3 against 1.
- **Common steps from measured rules** (`tune`, 972 numbers from 18 starts): one good step, then none; standing went from 6 to 2 of 30.
- **One ride for the whole box by many tries** (`learn`): in 21 rounds the turn went from 16 to 5 of 30 while the falls came later; the search paid for staying up with the turn, because the turn's lines were not in the cost. In a small box it does something for the landing: at 10 % from 1 to 15 of 24 standing 1.2 s in 9 minutes with six processes, at 14 % 11 of 24, but all of them fall by 1.4 to 1.8 s.
- **Many tries for one lost start** (`own`, 72 numbers, 4.5 minutes): none of 6 found, for the same reason and because 20 rounds are too few.
- **New rides with borrowed answers:** 15 of them held 20 of 60 new starts, one held 14. **The ride picked by its price:** the rule turned 10 of 60 where 42 had a ride that turns them.
- **The carve after the landing from seven starts at once:** not found in 28 minutes on two processes.

## Why the landing is so narrow

- From 0.25 to 0.47 s after the highest nose the feet carry next to nothing, and body and board fly apart or together by what they had at the top. When the weight comes back the board shoots from 5.8 to 10 m/s within 0.2 s, so the body has to be in front of the feet by then. Those that stand come down 0.35 m in front of the feet's middle (counted with their drift), those that fall 0.61; the feet end at 0.38.
- Most falls are called before the weight is back: in 21 of the 30 judged rides, half of all by 0.63 s after the highest nose. A choice of the landing has to come before that.
- Small differences stop being in proportion long before that: with 0.1 % of the speed off everything is, with 0.25 % what it costs grows from 2 at 0.4 s before the top to 27 at the top and 470 at 0.2 s after it (one pair of rides). The body's numbers stand at their limits there (the legs folded all the way from 0.8 to 0.4 s before the top), so an answer can only go one way.

## On the other computer

- `top.flick1.{big1,med1,big2,med2}`, first in line since 17:04 UTC (`claude/night-rides` ee3644bb0): the second copies, stage 1. Big 1 and Medium 1 were riding at 18:31 UTC, nothing was back yet. Program `climbs.ts` of ef0600f07. Results come on `claude/night-results`.
- **To count them:** a wave has a wall if an `end` row of it has `walled` over 0, and counts from 2.5 on. A copy is there if its `best` row has `d` 2 or less and `least` 0.3 or more. Per wave: any copy, then one and the same `flick` with one `start` and `hand`. `now` in `flick`, `cross`, `best` and `flicked`: s since the copy, m/s through the water, nose, its rate, m in front of the crest, m of green, wall, share of its shape, height on it, lean, its rate, reserve, deck, m/s over the ground, the board's turning; then along the wave in m/s: the white and the surfer over the last second, the white and the surfer since the copy.
- **Stage 2:** the best three hands, the choice named before, on Big 3 to 6 and Medium 3 and 4 (LINE.md).
- The eight snapwalks (LINE.md, "The snap against more water over the crest") and `top.hands6.{big2,med1,big3}` (step A's own line, starts told apart) follow.

## What I would do next, and why

1. **The landing the way the turn was done.** In two hours the turn went from 29 of 126 starts to 25 of 30, by four things together: a lost start gets a ride of its own by steering, the ride is measured, it is kept only if it holds starts near it, and practice says which ride is taken from where. Nothing of this has been tried on the landing. So a second choice in the air: about 0.25 s after the highest nose the feet get light; from the states the gate's rule really brings there, steer single landings (`steered` with rows after the top and the landing's terms), measure them from there on, keep the sturdy ones, let practice choose.
2. **First count how wide one such landing is** (half an hour): take 6 flight states, find a landing for each, ride 8 states near each. If some hold 4 of 8, go on with 1. `c2`'s landing holds 9 of 74, but it was never picked for being sturdy, and neither was any other so far.
3. **If every landing stays a centimetre wide**, no set of rides will do. Then teach one function from what is felt in the air to the six numbers, from many single landings (each start costs a process 1 to 3 minutes; six processes make about 150 an hour), ride with it, find new landings where it falls, teach again.
4. **Ask the turn for a better touch-down.** Those that stand come down 0.35 m in front of the feet's middle, those that fall 0.61 (their drift counted). That is a smooth thing to steer for, unlike standing two seconds later: a term on `fore` and its drift at the moment the weight comes back, in the numbers before the feet get light.
5. **Sturdier turns:** steer one ride from its start and three near it at once (`weigh` adds up over starts), instead of picking out the lucky ones. The way needs it most: with the gate's rule 13 of 58 starts more than 1.7 degrees off to either side lost the turn, 1 of 32 between (the judged 30 and the 60 of the look before, seed 31, together).
6. **Aim the arrival** 1 to 2 % faster and 1 to 2 degrees further along than the found start; there the first ride alone has the most room (worked out from 126 rides, not ridden).
7. **Then only:** the rule in the running sea, other walls (LINE.md, stage by stage), and the question of a switch, which is the coordinator's.

## Traps

- A ride counts by the strict measure only (body and deck under 45 degrees for good, reserve not 0 for good), and "holds" means also a tenth of a millimetre, a millimetre and a centimetre aside.
- The recorded wave (ten pictures a second), the kept piece of the sea (every tick) and the running sea are three waters. What stands on one falls on the next. A kept piece has the wake of one ride in it; another ride's wake is another.
- Never round a start. Keep all digits of `along`, `ahead`, `heading`, `speed`.
- Numbers count in the step from tick k to k+1 with the number of tick k+1.
- **The wall's height:** a line that `quicker.ts` writes has no `at`, and `highOf` then says 1.46, which means nothing. On the bench it cancels; in the running sea a table with it is told heights that aren't there. Give the line `at: { moment, along, high }` before `tableOf.ts` (the lines stored here have it), or take `filmOf.ts`, which sets it.
- A line put into a built program for a look must not stand between an `if` and its `else`.
- A stored table has to belong to the ride's own numbers: when the numbers have been changed, measure again (`again`), or the answers pull back to a ride that isn't there.
- `ruled` rides on after the game's fall unless `hard` is set. `count`, `judge`, `causes`, `which`, `gather` and `practice` set it; what steers and learns doesn't, and rides on to see more. A turn counts only when 45 below comes before the fall, everywhere (`early` in `cameOf`); counts from before 17:43 UTC on 26 December also counted some that came after it.
- Helpers wait on their pipes: when the main program is stopped, stop them too (by their process numbers).
- In a stretch where the balance's test sleeps (`light` over 0.8) `danger` says nothing; look at `off`.
- A new version of a program for the other computer gets a new name. Its list and its order are changed only through the hand-over script and the front list, never by hand in the job file.
