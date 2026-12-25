# Our surfer on the Canyon's own steep part: how the rides will be read

*Claude (Opus 5.6), the surfer track. Written on 24 December 2026, 11:13 UTC, before any ride of this round. Never reword it; add dated lines below.*

**The questions.**

- **A.** Is the steep part beside the white (`canyonFace=steep&steepPace=half`) a gain or a trap for the riding the owner does every day?
- **B.** What does our surfer bring to the foot of that wall when the stick goes toward the wave, and how much does it differ from ride to ride?
- **C.** Does the whole ride of step 3 (up the wall, round at the top, down again) exist on the Canyon's own wall? Only after A and B are read.

## What is known before the first ride

From rides that are stored already (`claude/stand-depth` 050c8d731, `first-turn-new-waves/ends.jsonl.gz`; build 447e33803, no wall; seas 1 to 6, stick along the wave 1.0 s after the stand, watched for 20 s, four starts round the game's own): 5 of 102 surfers on Big get 48 m along the wave, 0 of 129 on Medium get 30 m. The surfer starts at x 105, the reef begins at x 55, the wall stood whole from x 50 on the one wave of Big sea 1 it was measured on. So from there hardly anybody should reach it.

## The rides

- **One build:** `claude/canyon-steep` 933c5bd38, nothing under `src/` changed. The owner's address (`address.txt`, 47 switches) and `&canyonFace=steep&steepPace=half`. Every place on the wall is worked out for itself (`steepCell` 0).
- **With and without the wall on the same waves:** the wall never writes into the sea, so one running sea carries both kinds of surfers. The surfers read the water and never push it.
- **Start 1:** the game's own, x 105, 225 m out on Big, 215 m on Medium. Only to prove or refute "hardly anybody gets there".
- **Start 2:** the reef's corner, x 60, and 6 m to each side of it. How far out is found by trying on sea 1 of each size: taken is the distance from which **most waves have a surfer who is up one second after the stand, without the wall**; on a draw the one that lies as far outside the white's line as the game's own start does. How they fare on the wall doesn't count in that choice, and every distance tried is named.
- **Medium and Big, seas 1 to 3, eleven periods each.** One wave, one start: one surfer paddles in; the others are copies made one step after the pop-up is asked for.
- **The surfers' hands:** weight forward until the board makes 4.4 m/s through the water.
  - `r2`: R2 held from 0.2 s after the stand.
  - `pump`: L2 held from the stand, R2 on top of it from 0.2 s on, 1.0 s pressed and 0.3 s let go, over and over.
- **The stick:**
  - `along`: over along the wave from 0.5 s, until the nose is about 55 degrees off the beach; back a little when it runs past.
  - `up1.5`: the same, and at 1.5 s over toward the wave, held until the nose points within 30 degrees of straight up the wave, then let go.
  - `wall+0`, `+0.5`, `+1`, `+1.5`, `+2` (with the wall only, for B): copies of `along` that do the same that many seconds after the wall has come to them.

## The words

- **The wall's share** is the map's own number, 0 to 1: how much of the wall stands on that line across the shore.
- **On the wall:** a share over 0.5 at the board's place along the wave, and the board's middle between the wall's crest and its foot. For a surfer without the wall the same is asked of the same wall: would they be on it?
- **(a) Reached it:** on the wall for 0.2 s or more, all together. Beside it: **it came to them**, a share over 0.5 at their place along the wave with the crest less than 12 m behind them, on it or still in front of it.
- **(b) Up at 5 s and at 10 s** after the stand: standing, and the crest not more than 2 m past.
- **(c) Metres along the wave:** the most from the place of the stand, up to the end of the ride.
- **(d) Speed at the end of each second:** the board's, over the ground, level; those still up.
- **(e) The end, whichever comes first:** lost the wave (the crest more than 2 m past), fell on the wall (on it at some moment of the last 0.3 s), fell elsewhere, still riding (after 20 s; after 10 s for `up1.5`).
- **A pair:** the same surfer on the same wave from the same start, with the wall and without. **Lost:** up without the wall, not up with it. **Saved:** the other way round.

## Gain or trap

It is said of start 2, for `r2-along` and `pump-along` together, with (b) at 10 s and (c), Big and Medium each for itself and both together.

1. **By the wave.** A wave's number is the mean over all its pairs of "with less without" (up: 1 or 0; metres along). Its sign is turned at random over the waves (all ways if there are 20 waves or fewer): that gives the chance, two-sided. Reported beside it: the same by starts (a wave from one start) and by rides.
2. **A trap:** fewer up at 10 s, or fewer metres along, with a chance under 0.05 by the wave, and the other of the two not better by the same rule.
3. **A gain:** more metres along, or more up at 10 s, with a chance under 0.05 by the wave, and the other of the two not worse by the same rule.
4. **One better and the other worse, both under 0.05:** a trade, and I say which.
5. **Else: not shown,** with the smallest difference this many waves could have shown.
6. Waves on which the wall came to none of the surfers can't tell anything. They are counted and named, and their pairs have to be the same to the last digit.
7. (b) at 5 s, (d), (e) and `up1.5` are reported the same way and decide nothing.

**"Hardly anybody gets there" (start 1):** true if at most one in ten of those who stood reach the wall, by rides and by waves; refuted if more than one in five do; undecided between.

## B: what is read, and when

- **The foot:** after the stick has gone toward the wave, the moment the board's middle comes over the wall's foot; for a board that is on the wall already, the moment it is lowest on it before it climbs.
- **There:** the speed through the water and over the ground; the way it goes, as the wave sees it, and the nose, both from straight up the wave (0) to along it (90); metres ahead of the white; how high up the wall; the lean; the hips over the board, across and along; how fast the deck turns; the weight on the feet.
- **The spread:** the standard deviation over the rides, and over the waves (each wave's mean). Beside it the found ride of step 3 at its own foot, read by the same rules, and the spread that was put in there: 5 % of speed, 5 degrees, 30 cm.

## Two checks before anything is counted

1. The surfers without the wall ride exactly as in a run with the switch left out of the address.
2. `r2-along` without the wall from start 1 ends as the stored `r2-0.5` of `first-turn-new-waves` does (seas 1 to 3, new map).

## My guess, to be checked

- Start 1: hardly anybody. Nobody on Medium.
- Start 2: a trap on Big. In step 1 today's surfer never got the nose past 60 degrees on the test wall (0 of 4,440 rides), and one who goes along it at mid height has it stand up under the board within half a second. On Medium (65 degrees, 1.2 to 1.5 m) little either way.
- B: the spread is wider than the one put in on the test wall, in the angle most of all.

## Added on 24 December 2026, 11:18 UTC, before any ride

- **Rule 6 under "Gain or trap":** "the wall came to none of the surfers" means there a share of 0 wherever they rode. A share under a half moves the water too, so a pair may differ by it; such a wave counts like any other.
- **Six waves at least have to differ, all the same way,** for a chance under 0.05 (2 in 64). So with few waves that differ the answer can only be "not shown".

## Added on 24 December 2026, 11:23 UTC, before any ride is read

- **The distances tried for start 2,** at x 60 on sea 1 of each size: 160, 173, 186 and 199 m out on Big, 152, 165, 178 and 191 on Medium. The game's own start lies 41 m outside the white's line on Big and 30 m on Medium (worked out, `canyonRunLineZ`); the same at x 60 is 186 and 178 m out. They are ridden with the switch left out of the address, for three seconds after the stand, so nobody can know at the choice how they fare on the wall. The same two runs carry start 1's surfers without the wall over the whole sea, for the first check.
- **B reads the surfers who go along the wave too,** at the moment the wall's foot first comes under them. The found ride of step 3 comes to its foot that way. Read tick by tick today (`found.ts`): at the foot its nose is 60 degrees off the beach and its hands don't turn the board; it makes 7.5 m/s, 5.1 m ahead of the foam, and the wave runs in under it from behind. Seen from the wave it goes 65 degrees off straight up. So a surfer who only goes along the wave may bring more of what it needs than one who turns up it.

## Added on 24 December 2026, 11:34 UTC, before any counted ride

- **A wave of the sea is counted once,** also when surfers of two or three places of start 2 have it: those who were put in within 3 s of each other are on the same one.
- **One more thing is written down and decides nothing:** how far behind the surfer along the wave its nearest white is, up to 60 m. It is to say why surfers get no further.

## Added on 24 December 2026, 17:04 UTC: start 2's distance, before any ride from there on the wall

Ridden with the switch left out, sea 1 of each size, one surfer a wave (`r2-along`), `choose.mjs`. Waves with a surfer who is up one second after the stand:

| At x 60, m out | Big, of 13 to 15 waves | Medium, of 10 or 11 waves |
| --- | --- | --- |
| 160 / 152 | 2 | 4 |
| 173 / 165 | 1 | 1 |
| 186 / 178 (as far outside the white's line as the game's own start) | 2 | 3 |
| 199 / 191 | **3** | **4** |
| beside them the game's own start, 225 / 215 | 3 | 5 |

- **Taken: 199 m on Big** (most waves) **and 191 m on Medium** (a draw with 152 m; 191 lies nearer to 178).
- The differences are one to three waves, so this is a rule kept, and no finding about where to start.
- The places are x 60, 54 and 66, all three that far out.
- Few waves carry a surfer at all: 3 of 13 on Big sea 1, 4 of 10 on Medium. So three seas from three places may give 10 to 15 waves of a size, if the places don't have the same ones.

## Added on 24 December 2026, 17:39 UTC, after the count of Big sea 1

- **Two computers.** Big sea 1 was ridden on the first one, the other five runs are handed to the owner's second one (Apple M1), the same bundle. They are counted together only if the control ride there is the same to the bit, and if start 1's surfers there end as the stored rides do (check 2, sea by sea).
- **The first check** compares rides that one of the two runs watched for less time (the tries of start 2: 3 s) as long as both were watched.

## Added on 24 December 2026, 17:39 UTC, after the count of Big sea 1 and because of it

Known when this was written: Big sea 1 from the first distance (10 rides on 3 waves; the wall came to one of them; the two rides it changed for real ended sooner, 8.2 s after the stand in place of 14.3 and 9.2 in place of 11.2). The coordinator said yes to both additions.

- **A second distance:** 186 m out on Big and 178 m on Medium, as far outside the white's line as the game's own start, at the same three places (x 60, 54, 66). In the tries (sea 1 of both sizes) the white was 7 to 19 m behind the surfer there one second after the stand (5 rides), against 17 to 33 m from the first distance (7 rides), so the wall should come sooner. Ridden on seas 1 to 3 of both sizes, with the same surfers.
- **Seas 4 to 8 of both sizes,** from the one distance on which the wall met surfers on more waves of seas 1 to 3, both sizes together. "Met": it came to a surfer who goes along the wave, as defined above. Only that decides; who fell doesn't count in the choice. On a draw the second distance. The first table of `count.mjs` tells it.
- **The order on the list:** the second distance on seas 1 to 3 of both sizes, then what waits already of the first one, then seas 4 to 8. Start 1 isn't ridden again.
- **The two distances are counted apart,** each by the rule of "Gain or trap" as it stands, six waves that differ and all. The one that is ridden on seas 4 to 8 has more waves; its chance is worked out once, after sea 8, and what seas 1 to 3 alone say is told beside it.
- **What limits every place of the start:** on Big sea 1 eight of ten rides were down within 5.8 s, with the wall or without it, and the wall came about 7 s after the stand.

## Added on 24 December 2026, 18:17 UTC, before any result of the second computer was seen

- **The control says "different".** The same ride on both computers doesn't give the same lines (node 22.14.0 on the first, 22.17.0 on the second; which part of it makes the difference isn't known). So the two are never counted together.
- **What is counted is the second computer's** (Apple M1): both distances on seas 1 to 3, and seas 4 to 8. Big sea 1 from the first distance is ridden there again for that.
- **The first computer's Big sea 1 is told beside it and isn't counted.** Both runs of that sea show how much the computer alone changes.
- **Check 2** (start 1 ends as the stored rides do) can't hold to the last digit there. It is kept for the runs of the first computer (sea 1 of both sizes, 9 of 9). For the second one it is told how many end alike.

## Added on 24 December 2026, 18:22 UTC, still before any result of the second computer was seen

- **The addition of 18:17 is withdrawn: both computers give the same rides.** The "different" came from a wrong fingerprint on the list. Ridden on the first computer too, the control gives the same 316 lines as on the second one, all but the two that tell how long it took (compared line by line).
- **So the rule of 17:39 holds:** the runs of both computers are counted together. Big sea 1 from the first distance is the first computer's run, and it isn't ridden a second time.
- **The bench itself is checked too:** the rides of the tries (sea 1 of both sizes, first computer) that a run of the second one has as well must be the same, row by row (`same.mjs`), and start 1's surfers must end as the stored rides do.

## Added on 24 December 2026, 19:05 UTC, after sea 1 of the second distance was seen

- **Seen so far:** from the second distance the wall came to 3 of 18 rides on 1 of 4 waves on Big and to 18 of 18 on 3 of 3 on Medium. All of them fell between 3 and 6 s after the stand, without the wall too. So on Medium the test above may call it "a gain" for a metre or two along the wave before the same fall. The rule stays as it is; what it means is told beside it.
- **The first table of `count.mjs` tells two more things about the surfers the wall came to:** when, and whether they were still ahead of the white then. Neither decides anything.
- **`why.mjs` tells what ended each ride:** the first turn, the white water at the board, a nose more than 90 degrees off the beach, the wall. Its limits were chosen after sea 1 was seen. It describes and decides nothing.

## Added on 24 December 2026, 20:15 UTC, after four seas of the second distance were seen

- **A count wave by wave, asked for by the coordinator** (Big and Medium seas 1 and 2, second distance): when the wall comes, whether the surfer is up then, and how they arrive, beside the whole ride of step 3. How it is read stands in the README. It describes; the rules above and the choice of the distance for seas 4 to 8 stay as they are.

## Added on 24 December 2026, 20:29 UTC, before any of these rides: hands that bring the surfer to the foot

- **The question (the coordinator's):** is there a way of holding stick and R2 that a player can do, which brings our surfer to the wall's foot with 6.5 m/s or more, the nose 50 to 70 degrees off the beach, 3 to 7 m ahead of the white, and still up?
- **The 24 ways.** R2 is held from 0.2 s after the stand. The stick goes full over along the wave at 0.5, 1.0, 1.5 or 2.0 s after the stand. It is let go for good once the nose stands 25, 35 or 47 degrees off the beach. R2 is held on (`held`) or let go in the same step (`let`). After that nothing is touched. The names say it: `s1.0-n35-let`. Beside them today's hands, `r2-along`: stick at 0.5 s, let go at 47 degrees, pushed back past 67, R2 held.
- **Where:** Medium seas 1 and 2, the second distance (178 m), x 66, 60 and 54, only with the wall in the water. Left foot forward (chest to the wave), the game's default and the stance of every ride here so far. All ways are copies of one surfer a wave and start. They are watched for 10 s after the stand at most.
- **First one wave as a dry run** (Medium sea 1, wave 3, x 60): the same place is put in four times, once with all 25 ways as copies and three times with one way that paddles in by itself. Copy and original must be the same row by row, and `r2-along` the same as in the run of 17:39 on the other computer.
- **At the foot** is read as before (`footOf.mjs`): the board's middle comes over the wall's foot, or, where the wall has grown under the board, its lowest place before it climbs. A ride that only goes down the wall doesn't come to its foot.
- **A ride arrives** when it comes to the foot still up and has all three in that row: 6.5 m/s or more through the water, the nose 50 to 70 degrees off the beach, 3 to 7 m ahead of the white. A wave counts for a way when at least one of its starts arrives.
- **Down before the wall:** the ride is over before the wall has come to the surfer (share over a half at their place, crest less than 12 m behind them).
- **The order of the ways,** for the best three: by the waves with an arrival; then by the rides that arrive; then by the rides that have speed and nose right at the foot; then by the middle miss. The miss of a ride is how far it lies outside the three windows, in steps of 1 m/s, 10 degrees and 2 m, added up; a ride that doesn't come to the foot has 10.
- **After it:** the best three and today's hands in both stances (left and right foot forward), on the same two seas and on Big seas 1 and 2 (186 m). On Big also how many are down in the first turn (`why.mjs`).
- **Known beforehand:** 24 ways on the same waves, so the best one is partly luck. The other stance and Big say more than the first count. If a way arrives, it is ridden on seas nobody has looked at before anything is built on it.
- **My waiting rides of everyday riding:** two stay, Big sea 3 from the second distance (on Big five waves differ so far, the rule asks for six) and Medium sea 1 with the game's own start. The other five are taken off (Medium sea 3 from the second distance; Big seas 2 and 3 and Medium seas 2 and 3 from the first). So "gain or trap" is read on fewer seas than planned, and the README will say so.

## Added on 24 December 2026, 21:25 UTC, before any of the 24 ways was ridden: the first turn with a later stick

- **Down in the first turn,** with the stick at another moment than 0.5 s: the ride is over within 2.5 s after the stick goes over, and no white water was at the board (`why.mjs`'s order). For today's hands that is the same as within 3 s of the stand, as so far.
- **A fall before the stick goes over** is counted by itself. It has nothing to do with the turn.
- **A later stick may only put the same fall later.** So the ways are also compared at one moment, the same for all: how many are up 5 s after the stand, and how many are up when the wall comes. A way saves rides only if more of them are up then.
- **The dry run's check** is `node same.mjs copies <dry run> <Medium sea 1 of 17:39>`.

## Added on 24 December 2026, 22:20 UTC, after Medium sea 1 was seen, before Medium sea 2 and before any of these ways on Big

- **Seen so far:** on Medium sea 1 none of the 24 ways arrives (0 of 216 rides, 3 waves). The best ones all put the stick over at 0.5 s.
- **So all 24 ways are ridden on Big,** seas 1 and 2, left foot forward, beside today's hands. The best three alone could not say whether a later stick saves falls there, which is the coordinator's question. The best three are still chosen on Medium alone; on Big they and today's hands are also ridden with the right foot forward.
- **How "a later stick saves falls" is read:** the six ways that share a moment of the stick are taken together. For each wave, the share of their rides that are up 5 s after the stand is compared with the share of the six ways with the stick at 0.5 s. A later moment saves falls if the mean of these differences by the wave is above nothing with a chance of 0.05 or less (`signs` in `count.mjs`). The share that is up when the wall comes is told beside it.
- **The right foot forward has its own dry run:** a copy against a surfer of its own, and the left foot forward against the first dry run.

## Added on 24 December 2026, 23:10 UTC, before any of these rides: stands nearer to the reef

- **Why:** none of the 24 ways arrived on Medium (0 of 744 rides, 0 of 11 waves). The foot came 0.2 to 2.0 s after the speed had ended, 1.1 s in the middle. So the coordinator asks for the stand now, not for the hands.
- **The stands:** 172 and 166 m out instead of 178, each from x 54, 48 and 42. In 1 s the white runs about 7 m along the reef, so a later stand must also lie further along it. Medium seas 1 and 2, with the wall in the water, left foot forward.
- **The ways:** the best three of the 24 (`s0.5-n25-held`, `s0.5-n25-let`, `s0.5-n35-let`), `s0.5-n35-held` and today's hands (`r2-along`). The program is the one the 24 ways rode with; nothing else changes.
- **A ride arrives** exactly as written at 20:29 UTC. A wave counts for a way when at least one of the three starts of that stand arrives. The two stands are counted apart.
- **The waves of a stand** are those on which at least one of its surfers stood up. On how many waves nobody did is told beside it.
- **Told beside it, from the same rides, and deciding nothing:**
  - (a) *down before the wall,* split at 1.2 s after the stand: the drop itself on a steeper front, against later falls;
  - (b) *the time from the stand to the foot and the speed there,* for each ride, in one table over the stands of 178, 172 and 166 m: does a foot that comes 1 s sooner really give 6.5 m/s;
  - (c) *how steep the wave's front is under the board at the stand* (`slopeBeach` in the first row after it, degrees toward the beach), one number for each surfer who paddled in, since the copies share it.
- **What follows, fixed now:** if from one of the two stands a way arrives on at least a third of its waves, that stand and that way go on, with the right foot forward and then on Big. If neither does, there are no further hands and no further starts. Then the wall itself is the question: its height, and how long it stands.
- **If more than one passes,** the one with more waves goes on, then the order of 20:29 UTC. Two stands and five ways on the same waves are ten chances, so a pass is a lead until other seas confirm it.

## Added on 24 December 2026, 23:13 UTC, before any ride from the nearer stands was seen: which wave it is

- **A correction.** So far the waves were told apart by when the surfers were put in, those within 3 s together. Whoever is put in may let a crest pass and stand up on the next one. On Medium sea 2 the surfers of the tenth and the eleventh time rode the same wave. So Medium seas 1 and 2 have 10 waves from 178 m, not 11 as written above. No ride changes and nothing that was decided.
- **From now on** two surfers who stood up ride the same wave when its crest passes 160 m out within 3 s, run on at 5.6 m/s from where it was at their stand. Both readers do so. "A third of its waves" is counted in these waves.

## Added on 25 December 2026, 03:05 UTC, after the rides from the nearer stands were counted

- **The outcome by the rule of 23:10 UTC: neither stand passes.** From 172 m today's hands arrive in 1 of 33 rides, on 1 of 11 waves, the other four ways in none. From 166 m it is 0 of 27 rides on 0 of 14 waves for each way. A third was asked. So there are no further hands and no further starts, and the wall itself is the question.
- **Which wave it is, mended.** A surfer who stands up in white water may have no crest told at the stand. Until 02:20 UTC the first crest told later was taken, and that was the next wave's. Now it is taken 3.7 m behind the surfer, the middle of all stands. It concerns one surfer (Medium sea 2, x 48 from 166 m), and that stand has 14 waves instead of 13. The outcome is the same with either.
- **Asked after the count, so it describes and decides nothing:** the same waves from two stands and the speed scaled to the wall's height (in `near.mjs`), and all of `outrun.mjs` and `without.mjs`: how far the surfers run out in front of the wall, the foot further out on paper, the same surfer without the wall.
- **The count of "a later stick saves falls" (22:20 UTC) is written now,** `later.mjs`, with a second reader, `checkLater.py`, before any of these rides on Big exists. Both were tried on the 744 rides on Medium, where the rule decides nothing. The rule is unchanged. What the script tells beside it (what ended the rides, how fast those still up are) decides nothing.

## Added on 25 December 2026, 03:15 UTC, before any of the 24 ways was ridden on Big: how Big is read

- **What was decided (by the coordinator):** the wall stays as it is, its foot, its height and its time. Medium is closed. Its two runs with the right foot forward are taken off the list, because they decide nothing any more. Big seas 1 and 2 (186 m) are ridden as written at 22:20 UTC.
- **Big passes** if one way arrives on at least a third of the waves on which somebody stood up. Left and right foot forward are told apart.
- **Beside it, wave by wave** (`bywave.mjs`, read a second time by `checkByWave.py`): the pop-ups that end without a stand; how many are still up when the wall comes, and how fast they are then; how many come to its foot, and the speed there.
- **If it doesn't pass, what is missing,** the first of these that is true: *too few at the foot*, if on fewer than a third of the waves a ride comes to it; *too slow*, if on fewer than a third a ride has 6.5 m/s there; else *the nose or the place*. The left foot decides, since it has all the ways. Only *too slow* counts as "for want of speed".
- **Only then one more way (the coordinator's): the player's own later press.** The cue stays where it is and the press comes 0.3, 0.6 or 0.9 s after it, with today's hands and the best way of Big, on Big seas 1 and 2, by the same rule. A press that ends without a stand has its own row. Its line is written before its first ride, and there is no second round after it. Round 3.9y (14 December, `claude/later-cue` 411002246) moved the cue itself: no later cue passed, and boards were lost in the pop-up.
- **The later stick stays as registered.** It moves the turn, the later press moves the stand, so they don't overlap; and it needs no rides of its own.
- **Known beforehand:** with today's hands on these two seas, left foot forward, 18 of 38 pop-ups ended without a stand. Of 20 rides 3 were up when the wall came, on 2 of 9 waves, and none came to its foot. If the 24 ways are like that, Big misses because too few come to the foot, not for want of speed.

## Added on 25 December 2026, 03:20 UTC, before any of these rides: the pop-ups on Big that end without a stand

- **Why:** the coordinator asks what a Big wave at the reef does to the way up. This only describes. It decides nothing, and nothing is ridden again for it.
- **New rows.** Until now a run had nothing between the press of the button and the stand. The program of the three runs that wait (`hands2-dry`, `-big1`, `-big2`) now also writes `press` and `u`: the moment of the press, then thirty rows a second until the stand or the fall, only of the surfer who paddled in. The log only reads. The left foot forward with today's hands on Big must equal the stored runs without it, row by row; if it doesn't, the log is at fault and the runs are not used.
- **What is counted:** every put-in once, with the wall in the water, left and right foot forward apart, Big seas 1 and 2. A put-in that is never asked to get up is not counted.
- **How a pop-up ends,** the first of these that is true:
  - *stood*;
  - *lay down again*: neither a stand nor a fall, the game names no cause;
  - *nose under*: the tip of the board's nose was under the water's surface at some moment of the last 0.3 s;
  - *board lost*: the game's cause is `lost board`, the deck went away from under the body;
  - *thrown*: any other cause (`foot slip`, `balance`, `impact`), the body was pushed off a deck that still carried it.
- **Told for each of the five,** the middle and the range: how steep the wave's front is under the board at the press (degrees toward the beach); how far the crest is behind the board then, m; the speed through the water then; the nose's angle then; how long after the press it ended, and in which part of the way up; and how often white water was at the board (breaking strength over 0.5) in the last 0.6 s.
- **Which wave:** as at 23:13 UTC, but by the press instead of the stand: the crest passes 160 m out within 3 s, run on at 5.6 m/s from where it was at the press; no crest told there: 3.7 m behind.

## Added on 25 December 2026, 08:45 UTC, after the 24 ways were ridden on Big and before any ride with a later press

- **The runs are good.** Left foot forward with today's hands is the same as in the stored runs without the new log, row by row (38 pop-ups, 1666 rows, none differs). The copies in the dry run are the same as surfers of their own, with either foot forward.
- **The outcome by the rule of 03:15 UTC: Big doesn't pass.** Left foot forward 0 of 500 rides arrive, on 0 of 9 waves, 25 ways; right foot forward 0 of 80, on 0 of 9, 4 ways. What is missing: *too slow*. On 5 of 9 waves a ride comes to the wall's foot (114 rides), on none with 6.5 m/s; the fastest has 5.9, with the right foot forward 6.1.
- **A later stick doesn't save falls** by the rule of 22:20 UTC: up at 5 s are 19, 21, 26 and 36 of 120 with the stick at 0.5, 1.0, 1.5 and 2.0 s; by the wave the chances are 0.75, 0.44 and 0.25.
- **So the player's own later press is ridden,** as written at 03:15 UTC: the cue stays where it is, the button is pressed 0.3, 0.6 or 0.9 s after it. Until then the surfer paddles on. Today's press (0 s) rides along in the same run; it must be the same as the stored rides, row by row. Big seas 1 and 2, from 186 m, x 66, 60 and 54, with the wall in the water, left and right foot forward.
- **The best way of Big.** The order of 20:29 UTC can't name it: all 24 ways have no arrival, no ride with speed and nose right, and a middle miss of 10. The tie is broken with the same miss by the wave, since the rule counts waves and one start is enough: for each wave the start that misses least, then the mean over the waves. That gives `s1.5-n25-let` (7.3; the next one, `s1.0-n25-let`, 7.7). By the mean of all rides it is fourth, within 0.07 of the first, and three of those four, itself among them, have the stick at 1.5 s. So the ways are today's hands (`r2-along`) and `s1.5-n25-let`.
- **A press passes** if with it one of the two ways arrives (20:29 UTC) on at least a third of the waves that count. Left and right foot forward are told apart. **The waves that count** are those on which somebody stood up with today's press or with this one. Otherwise a press that throws everybody off a hard wave would look better for it.
- **It is twelve chances** on the same waves (three presses, two ways, either foot). So a pass is a lead until other seas confirm it.
- **If no press passes,** what is missing is named as at 03:15 UTC, for each press.
- **Told beside it, in rows of their own:** the pop-ups that end without a stand, and how (03:20 UTC); who fell or lost the wave between the cue and the press; the front's slope and the crest's distance at the press; how many are up when the wall comes and at its foot, how long after the stand, and how fast.
- **First a dry run** on Medium sea 1 (x 60, 178 m), the same place twice: once all four presses as copies, once 0.6 s by a surfer who paddles in by itself. Both must be the same, row by row.
- **No second round after it.** If no press passes, Big is closed as Medium is.

## Added on 25 December 2026, 09:35 UTC, after the rides with a later press were counted

- **The runs are good.** Today's press, ridden along in the same runs, is the same as in the stored rides, row by row (207 rides, 7566 rows, none differs).
- **The outcome by the rule of 08:45 UTC: no press passes.** 0 of 344 rides with a later press arrive, 172 with each foot forward. What is missing, for each press: 0.3 s *too slow* (at the foot on 3 of 9 waves, on none with 6.5 m/s); 0.6 s *too few at the foot* (on 2 of 12 waves, with the right foot forward 3 of 12); 0.9 s *too slow* (on 4 of 12 waves, on none with 6.5 m/s).
- **So Big is closed as Medium is.** There is no second round.
- **Asked after the count, so it describes and decides nothing:** for each press, who stands on a front under 22 degrees and from 22 up; how many stand up at all and how many still ride 3 and 5 s after the cue, by the wave against today's press. The wave is told by today's press. Whoever never stood rides 0 s. All of it is in `press.mjs` and read a second time by `checkPress.py`. The chances are many (three presses, two ways, either foot) on the same 13 waves, so a few of them under 0.05 can be luck.

## Added on 25 December 2026, 09:49 UTC: the coordinator's check of their own limit

- **Why:** the 6.5 m/s were set on a test wall 2.4 m high. The Canyon's walls are lower, and a lower wall asks for less speed, by the root of its height. So the coordinator counted the finished rides again with v / sqrt(H / 2.4), H the wall's height when the surfer is at its foot, the nose and the place as they were. It is a check after the count and changes no verdict above.
- **Counted a second time here** (`scaledFoot.py`, every ride once): scaled 6.5 and more with the nose and the place right are 3 rides on 2 waves on Medium, of 523 at the foot, and none of 176 on Big. The three are over within 0.7 s after the foot, at 0.35, 0.38 and 0.47 of the wall's height. From 5.5 on it is 12 on 5 waves and 2 on 1, all over within 1.0 s.
- **So the verdicts don't hang on the 6.5.** Nobody should close or reopen the question over that number.

## Added on 25 December 2026, 15:46 UTC: the lead about the later press does not hold in everyday riding

- **The lead** (09:35 UTC): at the reef's corner on Big 32 of 38 stand with the press 0.9 s after the cue, 20 with today's; with the best hands 17 and 8 still ride 5 s after the cue.
- **Asked again from the game's own start,** with lines committed before the rides: Medium and Big, seas 1 to 3 and 10 to 12, without the wall (`later-press/README.md` on `claude/later-press`, a4c9d7290). None of the presses 0.3, 0.6 and 0.9 s after the cue holds them. On Big 27 of 31 stand with 0.9 s and 23 with today's press, and the best hands ride on 5 s after the cue in 17 and 13 (chance 0.22). On Medium fewer are still up 5 s after the stand.
- **So it stays a lead for the corner alone,** on 13 waves.
