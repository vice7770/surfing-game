# What ends the rides after the first turn

*Order 21, 25 December 2026, surfer track. On paper, from stored rides: no code, no new rides. The rules were pushed before the count ([REGISTRATION.md](REGISTRATION.md)); every number is in [tables.txt](tables.txt), every ride with its class in [rides.json](rides.json).*

- **Most rides end because the board has run out of speed:** 218 of the 343 that are down within 5.1 s. On Medium it is 167 of 205; on Big the first turn itself comes first, 77 of 138.
- **Nothing helps any more** from 1.1 s before the fall on a slow board, 0.8 s in the white water, 0.05 s in the first turn. 43 % of the lost rides are over a second or more before the surfer is down.
- **On Medium the wave decides more than the hand:** on 10 of its 16 waves all 18 hands are down by 5.1 s.
- **One cure for the largest class is open and untried here:** a surfer who goes on steering by the wave. One proposal, at the end. Nothing is started.

## The classes

The new game's check rides (02d670c8e, the owner's address, the new rise with L2 and the pump): 29 waves, 18 hands with a turn, 522 rides.

| what ends it | rides | waves | Big, Medium | stick before 1 s + at 1 s: R2 / L2 / pump | one second before: over the ground; ahead of the own crest; to the white along the wave | nothing helps from … before the end (a tenth under, a tenth over) | after the stand |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **too slow** | 218 (64 %) | 14 | 51, 167 | 24+12 / 26+10 / 69+77 | 4.9 m/s; 3.8 m; 4 m | **1.09 s** (0.72, 1.79) | 2.45 s |
| **the first turn itself** | 78 (23 %) | 10 | 77, 1 | 9+4 / 6+0 / 29+30 | 10.8 m/s; 5.4 m; 15 m | **0.05 s** (0.02, 0.31) | 1.90 s |
| **the white:** side 17, behind 15 | 32 (9 %) | 9 | 0, 32 | 0+2 / 0+4 / 6+20 | 5.3 m/s; 6.2 m; 3 m past the surfer | **0.82 s** (0.30, 1.42) | 3.35 s |
| **other:** fast, after the turn | 8 (2 %) | 3 | 8, 0 | 0 / 0 / 8+0 | 7.6 m/s; 7.9 m; 11 m | **0.31 s** (0.30, 0.78) | 4.15 s |
| **the crest went by** | 7 (2 %) | 5 | 2, 5 | 1+0 / 1+1 / 4+0 | 4.1 m/s; 2.2 m; 7 m | **1.47 s** (1.16, 2.07) | 1.05 s |
| *rides ridden* | *522* | *29* | *234, 288* | *58+29 / 58+29 / 174+174* | | | |

- **Too slow is two things.** 80 rides on 5 waves never got going: under 6 m/s through the water all along, over 0.6 s after the stand. 138 on 9 waves had 7 to 13 m/s and lost it in the turn and after it, over 2.85 s after the stand.
- **Today's rides give the same order:** too slow 213 of 381, first turn 130, white 26, crest 10, other 2. The new rise only takes away falls in the first turn itself: Big 104 → 77 of 234, Medium 26 → 1 of 288.
- **Too slow is the largest in the other sets too** (2,136 rides with a later turn, 89 waves; 159 on Medium watched for 8 s) and with my limits moved nine ways. The longer one looks, the more the white takes: 39 % on Medium by 6 s.
- **The older census's rule hides it:** first turn 132, white 128, slow 66 on these rides. 103 of its 128 were too slow before the white came.

## From when on nothing helps

A ride is over from the last moment at which, on one in five other waves or more, a stored surfer in the same state was still up two seconds later, whatever the hands did (11,992 rides). On older rides 12 of 2,123 surfers whom the rule calls lost were up two seconds later. It can't show a hand that nobody has ridden.

- **The push of the wave says the same, or earlier.** When a slow ride is over, the board does 4.5 m/s on 9° of slope. That gives 1.5 m/s each second at most, and the water takes 2.4. By this alone the slow rides are over 1.4 s before the end.
- **The balance bar is too late for a player:** red 0.15 s before the fall on a slow board, 0.02 s in the first turn.
- **Another hand on the same wave rides on** in 76 of the 78 first turns and in 7 of the 218 slow rides.

## The speed

- **Staying beside the white takes more than the order says.** It runs along at 7.2 m/s on Big and 6.5 on Medium, not 5. With the crest (6.6 and 5.7) that is 9.8 and 8.5 m/s over the ground.
- **They had it for** (middle ride; the order's 8.3 and 7.5 in brackets) on Big: still up 2.1 s (3.1), first turn 0.8 (1.7), too slow 1.6 (2.0). On Medium: still up 0.0 (2.4), white 0.05 (2.2), too slow 1.1 (1.4).
- **Where it went on Medium: the wave gives less.** After the fastest moment the slope gives the slow boards 0.4 m/s each second and those still up 1.2; the water takes 3.0 and 2.6. The slow ones are 7 m ahead of the crest on 5°. The steep part, 15 to 18°, lies 2.5 to 3.5 m ahead of it and is down to 7 to 11° four seconds after the stand.
- **It goes with the crest's pace:** with a later turn (53 Medium waves) 836 of 864 are down by 5.1 s where the crest does less than 5.75 m/s, 53 of 144 from 6 m/s up. On Big there is no such step.

## Looked at, and not the cause

- **The test hands do steer after the turn:** they hold the nose at 47 to 67° with full stick. Let go for good after two seconds of stick, the same hands are down sooner (Medium by 5 s 314 of 322, held 258); after one second about the same.
- **The stick thrown back on a slowing board:** 58 of 100 are up a second later, 35 with it centred in the same state.
- **A smaller turn** (30° for 55°): Medium by 4 s 20 of 33 down for 12, by 5 s 32 for 27.
- **Light feet in the first turn on Big:** until 0.2 s before the end they carry what the feet of those who ride on do.

## What is left, and one proposal

By the owner's boundary of 3 December (under 3.5 to 4 m/s a fall is physics) 247 of the 343 are allowed. Of the other 96, 77 are the first turn on Big, 59 of them with the pump. Its timing brought no tip; leaving R2 alone until the turn is done does help there ([pump-timing](../pump-timing/README.md), 19:26 UTC).

**For the slow boards** a smaller, earlier, later or quicker turn, the weight forward and the turn thrown back have brought nothing. Not ridden on these waves is a surfer who rides on (the 24 ways of the steep-wave study are fixed timings too). On December's Big waves one who steered by the wave was up after 8 s in 97 of 176 rides, turns nobody steered after in 39 of 352; on Medium that surfer lasted 5.1 to 5.3 s. Both drives exist (`surf…`, `line…` in `sea-probe.ts`), but a script that fails says nothing about a player.

**Proposal: ask what the best hand could do on the same six seas.** From the stand on, every 0.4 s, each surfer goes on as copies: stick over, centred or back, L2 with or without R2. The best eight go on, up to 10 s; December's drives and today's two hands ride beside them.
- **It belongs to the hand** if on five or more of Medium's ten lost waves somebody lasts two seconds longer than the best of today's hands. What those rides have in common is then the tip or the help to try.
- **It belongs to the wave** if on two or fewer. Then this track closes the class. In between: told, no design.
- **Cost:** a new program, then about an hour and a half a sea, four at once on the other computer.
- **I expect** a clear gain on Big and little on Medium.

*Outside the order, only with the owner's word:* a slow ride ends as a fall at 1.5 m/s. At the end of clip 52 the surfer lies down again instead.
