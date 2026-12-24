# The first turn on the new waves: what I will call a difference

*Claude (Opus 5.6), the surfer track. Written on 24 December 2026, 00:25 UTC, before any ride of this round. Never reword it; add dated lines below.*

**The question.** Do surfers who turn along the wave right after standing fall sooner on the new waves than on the old ones, and if so, why?

## The rides

- **One build for everything:** the owner's, 447e33803. The rides behind "3 of 24 against 10 of 29" (seas 1 to 3) were not made on one version of the new map: Medium sea 1 and Big sea 1 are from before the white's end frayed out, the other four from after it, and none has the last change (short pieces of white end raggedly), which the owner's game has. So seas 1 to 3 are ridden again too, and only rides of this build count.
- **Old map:** the owner's address of 16 to 23 December (`canyonLine=straight&canyonHold=on`). **New map:** `canyonLine=reef`.
- **Seas** 1 to 6, Medium and Big, 11 periods each: 24 runs. Seas 4 to 6 first, both maps.
- **Start:** the game's own on each map (old: x -122, 134 m out on Medium, 183.5 on Big; new: x 105, 215 and 225 m out).
- **Surfer:** the wave builder's, unchanged: paddles in, up at the game's cue, R2 from 0.2 s, weight forward to 4.4 m/s, the stick over at 1.0 s until the nose is about 55 degrees round. Beside it the same surfer without the stick.

## The words

- **Stood:** got to standing. **Up for:** until the fall, or until the crest is more than 2 m past the surfer, whichever comes first.
- **Early fall:** turned along the wave, stood, up for less than 3 s.
- **The turn's own:** an early fall after more than 1 s, where the same wave ridden straight lasts at least 1 s longer.

## The line

1. **The orchestration's:** over seas 1 to 6, both sizes, the share of early falls among those who stood is higher on the new map with a chance below 0.05 (exact test, two-sided, each size kept apart), or at least twice as high.
2. **Mine, because seas 1 to 3 raised the question:** seas 4 to 6 alone must show it too, at least half as many again.
3. **How I will say it:**
   - both hold: **surfers fall sooner on the new waves**;
   - the first fails, or seas 4 to 6 alone show no more than on the old map: **not shown**;
   - in between: **undecided**; then seas 7, 8 and 9 once, and seas 4 to 9 alone decide, by the first rule. No further seas after that.
4. **A second count, reported whatever it says:** two more surfers, 6 m to each side of the owner's start. Each wave gives the share of its (up to three) surfers who fall early, and the waves are shuffled between the maps within each size (two-sided). It never replaces the first.
5. **Also reported:** the turn's own, the median time up along the wave, and how far the nose has come round one second after the stick.

## The cause

I call something the cause only if both hold:

- **(a)** it is there in the early falls and mostly absent in the surfers who stay up at the same speed, and it is there more often on the new map;
- **(b)** taking it away takes most of those falls away on the same waves.

**Read for every surfer, 20 times a second:** where the feet press against the edge of the sole (13 cm), the load, the board's roll, the lean, the slope of the water under the board along and across, the distance to the crest, the crest's speed, the white, the nose; and for the wave, how steep it is 0 to 20 m further along. Slow is under 7.6 m/s as the surfer stands, fast is the rest; new against old at the same speed.

**For (b), on the same waves** (tests, not cures; the surfers don't push the water, so nobody disturbs anybody):

| Name | What changes | Asks |
| --- | --- | --- |
| `sole` | the sole reaches 15 cm in place of 13 | is it the edge of the feet? |
| `less` | the stick lets go at about 30 degrees in place of 55 | is it the size of the turn? |
| `late` | the stick goes over at 1.4 s in place of 1.0 | is it the moment? (also one of the two cures that exist) |
| `crouch`, `tall` (each with its own straight ride) | L2 held, or no button | is it the stance? |

**The other cure that exists, the slower legs with L2 held, can't do anything for this surfer:** it holds R2, and that switch acts with L2 only. It can only be tried beside `crouch`.

## My guess, to be checked

From the ten-a-second rows of seas 1 to 3, so it is no evidence for itself:

- **Fast boards:** three of the four fast early falls on the new map go into the turn at 10.5 to 12 m/s with 15 to 22 degrees of slope still under the board. That is where the feet run out of sole. So: feet at the edge, because the steep part lasts longer under the board.
- **Slow boards:** the crest is faster than the board, the stick turns the board across the wave (nose at 88 degrees after 2.4 s in the median, in place of 55), it loses its speed and the crest arrives. So: the size of the turn, on a wave that runs faster in the deeper water.

If the arms say otherwise, the guess is wrong and I say so.

## Added on 24 December, 00:30 UTC, before any ride

- The two side starts ride `along`, `straight`, `late`, `less` and `sole` only; `crouch` and `tall` with their straight rides start at the owner's place alone. Every surfer costs computing time.
- The very first run is Medium, sea 1, on the old map: its surfers `along` and `straight` must ride exactly as in the wave builder's stored run. If they don't, I stop and find out why before anything is counted.
- `count6.py` gives 3 of 24 and 10 of 29 on the stored rides of seas 1 to 3 (2.76 times as often, chance 0.10 with the sizes apart). That's the count this round checks.
- A board under way for less than 3 s when a test arm is cut off doesn't exist: the test arms ride 6 s, the two counted surfers 20 s.
- **Correction, 00:31 UTC:** three of the six stored runs on the new map are from before the white's end frayed out, not two: Medium seas 1 and 2 and Big sea 1 (their own control rows still have the start at x 115). The frayed end lies 39 m and more behind the surfer's start and the last change touches only the drawn white, so I don't expect the rides to differ much for it. One build for all 24 runs stays right, because "3 of 24 against 10 of 29" is what the owner reads.

## The guess made sharper, 00:32 UTC, before any ride

From the stored rides of seas 1 to 3 again (`class13.py`), so still no evidence for itself. The new rides have to show it on their own:

- **Slow boards (under 7.6 m/s as the surfer stands) carry most of the difference:** 6 of 10 down early on the new map, 2 of 10 on the old. The water under them falls less: 9 degrees in the median 1.2 to 1.8 s after the stand, against 14, and only 5 under the ones that go down early. So on the new map the wave doesn't hold a slow board, and the turn takes the speed it has left. Three of the six fall just as early without the turn.
- **Fast boards:** 4 of 19 down early against 1 of 14. The slope under them is much the same (7 against 5 degrees), but two of the four have 15 and 22 degrees at 11.5 to 12 m/s. That's the case for the feet at the edge.
- **So I expect two causes, not one:** too little wave under the slow boards, too much under a few fast ones.

## The told height, added on 24 December, 01:24 UTC, before any ride

**Why:** the lying body's builder found that for most of a second after the stand the balance takes the surfer for standing tall while the body is still about 21 cm lower. The orchestration asks for it as one more arm of this round. The switch is `?standDepth=told` (`claude/stand-depth`, a3b3e3b71, off by default).

- **The build:** still one for everything, 447e33803 with that switch in it. Off, 150 of 150 bench rides are the same as 447e33803. The first run against the stored one (M1o, `along` and `straight`) checks it once more on waves.
- **One surfer paddles in for all of a wave and a start,** and the others are copied from them one step after the pop-up is asked. Up to there they are the same surfer. On the bench 24 of 24 copies ride exactly as one who paddled in alone. In every run `check` is `straight` paddled in alone, and both have to be the same in every number. If they aren't, nothing of that run counts.
- **More surfers at the owner's start:** nothing held, R2 from 0.2 s and L2 held already at the stand; the stick at 0.2, 0.5 and 1.0 s and never; each today's and told. The other hands stay as above (the stick along the wave until the nose is about 55 degrees round). L2 is held at the stand because that is where today's surfer falls most (45 of 54 down after 2.5 s in the count of 23 December).
- **`r2-1+told` at the side starts too,** as one more test of a cause for the early falls beside `late`, `less` and `sole`.
- **Counted** (`told.py`): down by 1, 2.5 and 5 s after the stand, from any cause; the nose 1.0, 1.5 and 2.0 s after the stick, the middle of the pairs in which both still stand.
- **Refuted** if surfers with L2 at the stand and the stick at 0.2 s fall as often as today on the reef map: down by 2.5 s at least three quarters as many. With fewer than ten of today's down there the row says nothing.
- **It passes** if on the reef map, on seas 4 to 6 and again on seas 1 to 3, no row has more than one more down by 5 s than today and in no row the nose is more than 1 degree behind. The straight map is reported and doesn't decide. How many each row loses and saves is given beside the difference.
- **As a cause of the early falls** it is judged like the others, by (a) and (b) above: the surfer with R2 and the stick at 1.0 s, told against today.
- **Four things change with the depth, not one:** the body the balance plans for, which of its two balances steers, the most lean it may be asked for, and when a stance that was let go counts as over. Every row therefore holds the depth told, the true height, the share of the balance that knows the water, and the lean asked. If it helps I say which of them it can be, and don't claim more than the rides show.

## A fourth start, 10 m nearer to the beach, added on 24 December, 03:43 UTC, before any ride

**Why:** the wave builder's stored rides of the new map hold starts at several distances on the same waves (`far.py`, `slope0.py`). They are seas 1 to 3 again, so they are no evidence for themselves:

- Big, 215, 225 and 235 m out: 12, 13 and 11 stood, 2, 6 and 6 of them down early along the wave. The water under the board slopes 21.5, 19 and 14 degrees in the middle as they stand (0.1 s after).
- By that slope, Big from all three distances and Medium seas 1 and 2 from all their starts: under 12 degrees 23 of 25 are down early along the wave and 21 straight on as well; 12 to 16 degrees 11 of 37, straight on 2; from 16 degrees up 4 of 44, straight on 0. (Several starts share a wave.)
- From the owner's start 15 of 29 stand up on less than 16 degrees on the new map, 8 of 24 on the old one.

**The guess, sharper once more:** on the new waves more surfers stand up while the wave under them is still flat (under 16 degrees 0.1 s after the stand).

**The test for (b):** the same waves from a start 10 m nearer to the beach (`@0:10`), `along` and `straight` only, on both maps. It is a test and no cure. Two more surfers a wave.

**A flat stand is a cause** only if on the new map, on seas 4 to 6 and again on all six:

- (a) at least two thirds of the early falls along the wave come after a flat stand, fewer than half of the surfers who stay up had one, and flat stands are more frequent than on the old map;
- (b) from the nearer start the share of early falls is at most half as large, and at least three quarters as many surfers stand.

If (b) holds without (a), the place of the start matters but not by the slope, and I say so. If only Big shows it, I say that too: on Medium sea 1 a start 7 m nearer had more early falls (3 of 7 against 1 of 5).

The first count and the second one stay as they are: the owner's start, and the two starts 6 m to each side. The nearer start is in neither.

*Added on 24 December 2026, 04:49 UTC, after M4o had ended and before any count:*

**How `check` is compared.** `check` is watched for 6 s after the stand and `straight` for 20 s. A straight surfer who falls after 6.3 s therefore has a fall in one line and none in the other. `control.py` compares the two for as long as both are watched: every row, the cue, the pop-up, the stand, and a fall or a lost wave within 6 s. By it 4 of 4 pairs of M4o are the same (363 rows), and 2 of 2 of M1o so far. Nothing I count goes past 5 s.

*Added on 24 December 2026, 06:29 UTC, before any count of seas 4 to 6 together (sea 4 alone was looked at, to try the scripts):*

**`control.py` once more.** On wave 10 of B6o the crest reaches the straight surfer 7.95 s after the stand, when `check` is no longer watched. The moment the crest arrives (`crest`) is therefore compared like a fall: only within the 6 s. All rows of that pair are the same.

*Added on 24 December 2026, 06:31 UTC, after the count of seas 4 to 6 (4 of 33 on the old map, 2 of 28 on the new) and before any count of my own rides of seas 1 to 3:*

**Seas 4 to 6 alone show no more on the new map, so by line 3 the verdict is "not shown", whatever seas 1 to 3 give.** They are ridden all the same, because the orchestration asked for all six and because "10 of 29" is what the owner reads: are they there on one build?

**How the early falls are sorted** (made from seas 4 to 6, so it is no evidence for itself there; seas 1 to 3 are sorted by the same rule, and I report both):

1. **the turn's own:** as defined above (up for more than 1 s, and the same wave ridden straight lasts at least 1 s longer);
2. **white water:** not 1, and the water under the board breaks (`white` over 0.15) at some time in the last 0.5 s before the fall;
3. **the stand:** the rest. The surfer falls about as early straight on, and no white is there.

What I expect on seas 1 to 3 from the stored rides: seven of ten on the new map are the turn's own there, and none of two here. If my rides show the seven again, the seas differ among themselves, and I say that instead of one cause for all.

*Added on 24 December 2026, 06:33 UTC, still before any count of my own rides of seas 1 to 3:*

**A sign to be checked there.** On seas 4 to 6, over all three starts and both maps, every surfer who stands up slower than 5.5 m/s (0.1 s after the stand) is down within 3 s, riding straight as well as along the wave: 10 of 10. If the sign is worth anything, at least three quarters of such surfers go down within 3 s riding straight on seas 1 to 3, and fewer than one in six of those who stand up faster. It is a sign of a bad stand, not a cause: slow, flat and close to the crest come together there.

*Added on 24 December 2026, 06:35 UTC, still before any count of my own rides of seas 1 to 3:*

**A second sign to be checked there: on Big the first turn uses up the sole more often on the new waves.** Fast boards (7.6 m/s and more at the stand), all three starts, the feet 120 mm out or more for at least a tenth of a second between 1.0 and 2.0 s after the stand (the last 0.3 s before a fall left out). Seas 4 to 6: Big 19 of 33 surfers on 9 of 13 waves on the new map, 3 of 32 on 2 of 17 on the old one. Medium 0 of 31 and 1 of 36. I found it by looking, so seas 4 to 6 don't prove it. It holds if on Big's seas 1 to 3 the share of waves with it is at least twice as high on the new map as on the old.

**And whether it matters:** if it does hold, it is the cause of the turn's own early falls on Big only if most of those falls have it and `sole` (15 cm in place of 13) takes most of them away.

*Added on 24 December 2026, 06:58 UTC, still before any count of my own rides of seas 1 to 3:*

**A third sign to be checked there: the slope of the water under the board at the game's own cue.** Seas 4 to 6, all four starts, both maps, riding straight on: told to stand on less than 14 degrees, 16 of 34 surfers are down within 3 s; from 14 degrees up 11 of 205. Found by looking. It holds if on seas 1 to 3 at least a third of those under 14 degrees go down within 3 s straight on, and fewer than one in ten of the others. It would only be a sign the game can read at the moment it says "stand up", and no cure: 18 of those 34 surfers stayed up.

*Added on 24 December 2026, 08:53 UTC, after the last run (M3o), with all 24 runs counted:*

**How each line was judged** (the numbers are in [README.md](README.md)):

- **The first line fails:** 12 of 57 against 7 of 57, 1.71 times as often, chance 0.20. **The second fails:** seas 4 to 6 show 0.59 times as many. So: **not shown**, and seas 7 to 9 aren't ridden for this question.
- **The slow stand** (under 5.5 m/s): holds on seas 1 to 3, 6 of 7 against 10 of 158 of the others.
- **The feet at the edge on Big:** doesn't hold, 4 of 11 waves against 3 of 13.
- **The slope at the cue** (under 14 degrees): doesn't hold, 16 of 64 where the line was a third.
- **A flat stand under the board:** (a) holds, (b) fails, so it isn't called a cause.
- **The told height:** refuted. With L2 at the stand and the stick at 0.2 s 32 of 57 are down by 2.5 s, 30 today. With nothing held and the stick at 0.2 s two more are down by 5 s on both halves of the seas, which breaks the line for passing as well.

**A new lead, seen in the finished count and so no evidence for itself:** on Medium alone it is none of 31 against 6 of 33, and nearly all of those falls come on waves whose front is under 16 degrees steep beside the surfer at the stand. If somebody checks it: Medium, seas 7 to 9, both maps, the owner's start and the two places beside it. It holds if fronts under 16 degrees are at least twice as frequent on the new map and at least two thirds of the early falls there come on one.

*Added on 24 December 2026, 09:33 UTC, before any ride of seas 7 to 9 (the orchestration's order of 09:20 UTC):*

**The lead on Medium is checked now,** by the line above: Medium, seas 7 to 9, both maps, the owner's start and the two places beside it. It holds if fronts under 16 degrees are at least twice as frequent on the new map and at least two thirds of the early falls there come on one. Two things are counted beside it and don't decide: whether more surfers are down early on the new map from the owner's start, and the same for all nine seas together.

**Two more kinds of hands ride the same waves.**

- **`quick`:** as `along` (R2 from 0.2 s, the stick from 1.0 s), but as the nose comes to 47 degrees, where `along` lets the stick go and keeps R2, stick and R2 are let go together, as the owner does. R2 is held again 0.6 s later, and the stick from then on as in `along`. `quickfree` holds nothing any more.
  - *What I expect:* the nose runs past 90 degrees less often. *It helps* if of the surfers whose nose passes 90 degrees within three seconds with `along` at most half do with `quick`, and `quick` has no more surfers down or off the wave by five seconds. Counted over both maps and all three starts, by the surfer and by the wave. If the first part holds and the second doesn't, letting go only trades one end for another, and I say so.
- **`pump`:** the owner's: L2 held from the stand, R2 from 0.3 to 1.2 s and then 1.0 s of every 1.3 from 1.5 on, the stick as in `along`; `pumpstraight` the same without the stick. No line: these numbers are for the order after this one (the rise as one path), which rides the pump on seas 1 to 6.

**The control** is as before: one surfer (`check`) paddles in alone beside the copies, and every pair has to be the same in every row.

*Added on 24 December 2026, 17:09 UTC, with the six runs of seas 7 to 9 counted:*

- **The lead on Medium holds.** Fronts under 16 degrees: 2 of 26 on the older map, 18 of 65 on the new one (3.6 times as frequent, the line was twice). 12 of the 16 early falls there come on one (the line was two thirds). Beside it: from the owner's start 0 of 10 against 5 of 20, on all nine seas 0 of 41 against 11 of 53.
- **`quick` doesn't hold.** Of the 29 surfers whose nose passes 90 degrees within three seconds 16 still do, where at most half was asked (by the wave 7 of 14, which would hold). It has fewer down by five seconds (82 against 68 of 91), and I don't count that as a gain: all 14 fell between 4.5 and 5.0 s with the stick held, and by four seconds 46 are down in place of 23.
- **The control holds:** 30 pairs, every row the same.
