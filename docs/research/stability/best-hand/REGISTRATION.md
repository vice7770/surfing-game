# What the best hand could do on the six seas

*Claude (coordinator, surfer track), 25 December 2026, 20:58 UTC. Order 22, part B, of the orchestration (19:50 UTC). Written and committed before the first ride that counts. Bench only: no game code, nothing in the game changes.*

## The question

On ten of Medium's sixteen waves all 18 of today's hands go down within five seconds ([ride-ends](../ride-ends/README.md)). Does that belong to the hand or to the wave? The search asks how long a hand that knows what is coming could have stayed up.

## What rides

- **Water:** Big seas 1 to 3 and Medium seas 1 to 3, the six of order 21, the owner's start. 29 waves with a surfer standing.
- **Game:** the owner's, e150d832e, their address of 55 switches as it is. Regular stance. Ten seconds from the stand.
- **On every wave, all copies of the same surfer:**
  - today's 18 hands of order 21: R2 alone, L2 alone, the pump in six rhythms, each with the stick at two or more times;
  - December's two surfers who steer by the wave, three settings each, once with R2 and once with L2. `line` keeps pace with the crest, about four metres ahead of it; `surf` turns to a set angle and goes down when the crest comes near;
  - one who goes straight;
  - the search.

## The search

Every 0.4 s from the stand on, each surfer who goes on becomes one copy for each choice: the stick over, centred or back, with L2, with L2 and R2, or with R2 alone. After 0.4 s the best go on and are copied again, up to ten seconds.

**Who can go on.** Going straight lasts longest (Medium: 40 of 53 up after five seconds, with a turn 10) and would fill every place. So a surfer has to turn and go along the wave:

- At least as far round as a first turn with the stick at 1.3 s is by then: 8° at 2.0 s, 20° at 2.4 s, 33° at 2.8 s, once 45° by 3.2 s. Before that not more than 20° toward the closed side.
- From 3.2 s on, 2.5 m along the wave for every second after the second one, until 13 m. That is as far as today's farthest hand gets on the lost waves. After that anything goes, straightening out too.

**By what the best are chosen.** Two measures:

- **the state:** the share of stored surfers in about the same state, on other waves of that size, who were still up two seconds later (order 21's measure);
- **the way:** metres made along the wave, with the second to come if the board goes where it points.

The first place goes by the state alone, the last by the way alone, those between by an even mix from one to the other. The state by itself is a weak guide on Medium. Of two surfers on one wave it picks the one who lasts longer in 50 to 60 of 100 pairs before 2.8 s and in 64 to 72 after (Big: 65 to 85). That is why the places have different tastes.

**Kept apart.** Nobody goes on in the state of one already chosen. One step apart is 15° of nose, 0.8 m/s through the water, 1.2 m to the crest, 12° of lean or 0.1 m of stance depth, all together. Places left over go to those farthest from everybody chosen.

**Changed since the plan the orchestration accepted:**

1. R2 alone is among the choices, as asked.
2. After the first 0.4 s, L2 under R2 changes nothing: on the trial sea the two were the same surfer in every number. So six choices are ridden from then on, not nine.
3. Twelve go on instead of eight, and 24 on the ten lost waves. A wave called lost should be lost to a good search.
4. Today's hands and December's surfers are in the pool too: a copy may start from any of them at any moment.

## The lines

**A better hand** is found on a wave if one ride, of the search or of December's surfers, does all three:

- it lasts **two seconds longer** than the longest of today's 18 hands on that wave, counted from the stand;
- it lasts two seconds longer than the longest of them counted from the moment the nose is 45° round, so that waiting doesn't count;
- it gets **at least as far along the wave** as the farthest of them, so that going straight doesn't count.

**Medium's ten lost waves,** by sea and wave: 1/1, 1/5, 1/6, 2/7, 2/9, 2/10, 2/12, 2/13, 3/4, 3/5.

- **It belongs to the hand** if a better hand is found on **five or more** of them.
- **It belongs to the wave** if on **two or fewer**. Then this track closes the class.
- **In between:** told, no design.

The reader is [hand.py](hand.py), committed with this file. It refuses while one of the 29 waves is missing.

**The program:** `first-turn-new-waves/turn.ts` with `drives.ts` and `wayout.ts` on `claude/stand-depth` 9380607ec, built with the source of e150d832e. The stored moments it ranks by are order 21's 11,992 rides, in the small form `base-small.mjs` writes: 81,933 moments on 36 Big waves, 133,064 on 53 Medium ones. A wave's own moments never count for itself.

## The checks

- Today's 18 hands have to be the stored rides of `next11`, in every number.
- Two surfers are replaced by a copy of themselves every 0.4 s and have to ride as if they weren't.
- On every wave, the longest rides found are ridden again from the stand as plain hands, with no copying, and have to be the same. A wave whose found rides fail that is not counted as found.

## What follows

- **The hand:** the search knows what is coming and a player doesn't. So nothing becomes a tip or a help from this alone. What the lasting rides have in common is first written as a rule a player can follow, with lines of its own, and ridden on seas the search hasn't seen.
- **The wave:** the pace of the crest under which no ride that turned was up after eight seconds, whoever rode it, and the share of Medium's waves it takes. That is a question for the owner (whether the prompt leaves those waves out), not a change.

Told beside it, without a line: the same count on all of Medium and on Big; how the found rides end, still going along or straightened out; how December's surfers do.

## What I have seen, and what I expect

The search was tried and corrected on Medium sea 4 and Big sea 4, which don't count. Its first form chose by the state alone and never turned. Its second kept today's hands out and found less than they did. The third is this one. It rode the five waves of Medium sea 4 with twelve places:

| wave | straight on | today's longest | December's longest | the search's longest | a better hand |
| --- | ---: | ---: | ---: | ---: | --- |
| 2 | 2.7 s | 2.3 s | 2.1 s | 2.2 s | no |
| 4 | 5.8 s | 6.0 s | 10.0 s | 10.0 s | yes |
| 5 | 5.4 s | 4.7 s | 4.7 s | 6.8 s (with 24 places 7.1 s) | yes |
| 11 | 5.8 s | 5.1 s | 10.0 s | 10.0 s | yes |
| 12 | 5.0 s | 3.8 s | 5.9 s | 5.5 s | no |

On both Big waves of sea 4 that were ridden, one of today's hands was up for nine seconds or more: no room.

When I proposed the search I expected little on Medium. After this trial **I expect a better hand on five or six of the ten.** On two of them (2/9 and 2/10) even the surfer who goes straight is down within two seconds, and I expect nothing there. December's `line`, who keeps the crest about four metres behind, may do much of it alone.

## What it can't show

It isn't the best of all hands: a choice every 0.4 s, the stick only all the way or not at all, 12 or 24 places. It is one surfer, regular, from the owner's start. And a hand that knows what is coming is not a player.
