# The turn at the top: does the surfer turn as the surfers in the clips do?

**State of 29 December, 23:05 UTC: steps 0 and 1 measured, one switch built and counted, off by default (`?comeUp=across`), two film rides written. Numbers are from the bench unless a line says "running sea".**

1. **Yes, but only from one moment of the stick:** today's game turns back at the top when the stick goes over at the foot of the wave, the nose still 10 to 30 degrees below along the wave; thrown near the top, where one expects to throw it, no ride came round.
2. The turn itself starts as quickly as in the clips and ends slower: in the running sea the nose is along the wave 0.27 s after its highest point (clips, to level: 0.22 to 0.30 s), but 45 below only after 0.72 s (0.38 to 0.50), and the speed goes from 8.7 to 2.3 m/s.
3. What stops the later throws is **bringing the body from the wave's side to the beach's side**: 0.5 to 0.9 s in today's game, 0.3 to 0.4 s in the clips, while the crest passes half of the face under the surfer in 0.35 s.
4. The game's own quick come-up, carried through a thrown stick, halves that (0.35 to 0.48 s): thrown with the nose 10 to 30 below, 19 of 44 rides came from 10 up or more to 20 below the crest's line instead of 8, and 11 instead of 3 to 45 below (corrected, see "How a turn back is counted"); 9 fell within 1.5 s instead of 22; acting everywhere it makes ordinary changes of side fall sooner, so it now acts along the face, high on the wave and with the legs in Crouch: over 364 pairs 90 are down after 2 s instead of 100, 261 instead of 269 after 5 s.
5. On the steep wall at the reef's corner no ride of either game has come round, and in the running sea none has reached it.

## How a turn back is counted (corrected on 29 December, 23:05 UTC)

Until then "came round" meant: the nose from above back by 30 degrees or more within 0.5 s of its highest. The coordinator's check found that a nose which drops from 37 up to 5 up **while the surfer goes down** meets that as well. From here on (`round.py`):

- After the throw the nose rises to 10 up or more, and from its highest it comes to **20 below**, and to **45 below** the crest's line (from above), before the fall, the feet carrying 0.35 body weights or more on average from the highest nose on.
- Beside it stands how long the surfer stays up from the moment of 20 below. There is no upper limit on the time; the clips need 0.38 to 0.50 s from the highest nose to 45 below.
- The older count stays only under the name "**the nose begins to come back**".

What the correction changes:

- **The switch's gain stands:** with the nose 10 to 30 below at the throw, 8 of 44 today and 19 with the switch come to 20 below, 3 and 11 to 45 below (told before as 11 and 20).
- **Letting the stance go at the throw does not help.** The nose goes higher and drops back sooner because the surfer goes down with it: 3 and 6 of 30 come to 20 below, for 9 and 13 with the stance kept, and 0.1 s later the surfer is down.
- **The turns are low ones:** the middle of the highest nose is 16 up, 18 seen from the beach.

## How it is measured

- Places: the Canyon, today's game (address in the recorded sea's head), seas by swell and seed. Recorded seas are the same water without the surfer's own push on it.
- **Seen**: the nose as the beach sees it, degrees up from along the wave. **Above**: the nose from above against the crest line, 0 along the wave, + up the wave. A board that tips over the crest looks "level" from the beach while it still points up the wave: a turn back counts only if "above" comes back too, and **only while the board is on the water** (`cross.py`: off for 0.1 s and the ride is over from there on).
- **Trunk G** (Big 2, wave 6): R2 and full stick from the stand, let go 56 degrees before along the wave; at 6.38 s after the stand full stick again with L2 (Crouch), held until the stick goes straight over to the beach's side.
- **The pull is the board's way, not its nose.** Speed times the turning rate of the nose is right in the low turn. On the wall the nose goes from 13 to 35 degrees while the way over the ground goes from -2 to +5: the wave turns the board under a body that gets no more push from it (0.55 to 0.63 g, not the 0.6 to 1.0 of the nose).

## Step 0: the Snap button and the stick from the first low turn

Big 2, waves 4, 5, 6, 8; the same 54 hands a wave and game (full and three-quarter stick, a pad's hand and keys, stick alone and Snap); 216 rides a game.

| | today | `turnForce=on` (6612de6bb) |
|---|---|---|
| fell in the low turn | 36 | 52 |
| nose not 40 up within 3.5 s | 58 | 42 |
| fell between the let-go and the throw | 90 | 70 |
| thrown at 30 up or more | 28 | 52 |
| of these back along the wave, or 45 below | 0 | 0 |

All thrown ones fall within a second. Snap, the size of the stick and keys make no difference. The faces are 12 to 33 degrees steep in the first 6 s; 40 degrees and more stand on 10 of 26 waves, from 7 to 9 s after the stand.

**What is lost after the let-go** (stick alone, middle of the rides; pull from the nose, which is right here):

| | rides | 0.2 s before: pull, lean, lean the pull needs | at the let-go | pull 0.1 and 0.2 s after | lean 0.1 s after | falls after |
|---|---|---|---|---|---|---|
| today | 53 | 1.02 g, 38, 49 | 1.25 g, 50, 55 | 0.78, 0.49 g | 59 | 0.11 s |
| `turnForce=on` | 55 | 0.92 g, 32, 46 | 0.99 g, 37, 48 | 0.84, 0.58 g | 44 | 0.20 s |

The lean is right while the board turns. The pull goes as the stick leaves, and the feet, already 95 mm (70 with the rule) toward the wave of the 130 there are, can't bring the body back up by then.

**Who reaches a face of 40 degrees** after one ordinary first turn and a second one let go, at 5 m/s or more (Big 2, four waves): 0 of 142 today, 3 of 133 with the rule. The place for the turn is the reef's corner.

## Step 1: where the turn back is lost

**The turn back alone** (surfers put down upright on the steep wall of Big 2, wave 6, nose 45 or 60 up the wave, 5 or 7 m/s, stick over at once; 70 to 72 rides a row; put down without the water's own flow): after 0.3 s the nose is back by 1 to 5 degrees in both games, quickest 41 to 55 degrees a second. With the fall test off 78 to 121, and still none at 45 below: the fall test is not the first limit.

**The crossing, moment by moment** (trunk G, one ride a cell; s from the stick going over until the body is upright / until the fall):

| stick over at | today | come-up carried through (`up`: 12 degrees) | asked lean as fast as the stick (`cross`) |
|---|---|---|---|
| 7.95 s | 0.90 / 2.25 | 0.42 / stays up | 0.40 / stays up |
| 8.05 | never / 1.67 | 0.43 / stays up | 0.42 / stays up |
| 8.15 | never / 1.38 | 0.47 / 2.32 | 0.47 / 2.05 |
| 8.25 | never / 0.83 | 0.73 / 1.35 | 0.65 / 1.35 |
| 8.35 to 8.65 | never / 0.67 to 0.32 | never / 0.85 to 0.33 | never / 0.87 to 0.33 |

The one that turns back on the water is `up` at 8.15 s: above 25, 21, 15, 10, 8, 7 at 0 to 0.5 s after the highest nose (23 seen, 0.60 of the face).

**The arms so far** (trunk G and one that starts its second low turn 0.07 s later, which falls to the inside at every moment; 16 or 18 rides an arm; upright = rides whose body comes upright, s after the stick):

| arm | upright | nose 20 up on the water | turned back 0.3 s after the highest nose |
|---|---|---|---|
| today | 1 of 16 (0.90) | 10 | board off the water by then in all |
| `up` | 4 of 18 (0.45) | 11 | 14 deg in the one still on the water |
| `cross` | 4 of 16 (0.44) | 9 | 9, 11 at best, of 2 |
| legs give 0.25 s to 0.4 body weights (`light`) | 0 | 9 | none left |
| `cross` + `light` | 4 (0.33) | 8 | 15, 29 at best, of 3 |
| legs push 0.12 s (2 body weights), then give | 0 of 18 | 8 | 13, one ride |
| `up` + push, then give | 3 (0.38) | 8 | none left |
| hips, 100 N m at most and the feet's grip, at once / 0.2 s after | 0 / 0 | 3 / 6 | none left |
| `up` + hips 0.2 / 0.4 s after | 2 (1.04) / 3 (0.43) | 8 / 9 | none left |
| readings `swing body roll` / `roll ankle` / `body` / `swing` | 1 / 2 / 1 / 1 (0.9 to 1.0) | 7 / 12 / 8 / 12 | none left |

One wave and two trunks: small numbers, no verdict on an arm. The readings are options of the surfer, off by default and without an address (`rollRead`, `ankleRead`, `swingAxis`, `bodyRead`, from `claude/wall-turn` 7832df50f).

## The moment of the stick (the finding of the evening)

The first low turn held, the stick thrown straight over to the beach's side 1.2 to 3 s after the stand, let go or thrown back 0.8 s later; three stances, full and three-quarter stick. Big 1 and 2, Medium 1 and 2, eight waves; the same 364 hands in both games, all with 20 degrees of lean or more at the throw. "1b" is the first form of the switch, which acted everywhere. Nose from above, 0 along the wave. Counted by `moment.py`; "to 20 below" and "to 45 below" as above.

| nose at the throw | pairs | upright, s (today / 1b) | to 20 below (today / 1b) | to 45 below | s from the highest nose to 45 below | the nose begins to come back | fell within 1.5 s (today / 1b) |
|---|---|---|---|---|---|---|---|
| more than 60 below | 152 | 0.68 / 0.35 | 0 / 0 (no way up) | 0 / 0 | | 0 / 0 | 5 / 25 |
| 60 to 40 below | 96 | 0.66 / 0.37 | 0 / 0 | 0 / 0 | | 0 / 0 | 6 / 16 |
| 40 to 30 below | 38 | 0.63 / 0.37 | 4 / 0 (slowly, after 2 s) | 1 / 0 | 3.15 / | 0 / 0 | 4 / 14 |
| **30 to 20 below** | 26 | 0.92 (18 of 26) / 0.48 (26) | **4 / 13** | **1 / 8** | 1.18 / 0.77 | 7 / 14 | 8 / 2 |
| **20 to 10 below** | 18 | 0.62 (6 of 18) / 0.42 (10) | **4 / 6** | **2 / 3** | 1.09 / 0.67 | 4 / 6 | 14 / 8 |
| 10 below to along | 8 | never / never | 0 / 0 | 0 / 0 | | 0 / 0 | 8 / 8 |
| up the wave | 26 | never / 0.63 (2 of 26) | 0 / 0 | 0 / 0 | | 0 / 0 | 26 / 25 |

In the two bold rows together the surfer stays up for 0.67 s after 20 below today and 0.92 s with 1b (middle). The switch as it stands gives 1b's numbers there.

The price: with 1b the nose goes less high (17 instead of 38 degrees at 30 to 20 below), because the low turn ends sooner. The rides that came to 20 below lie on four of the eight waves: the hands repeat, so read it as four waves, not as 19 rides.

**Where the speed goes** (the same rides, thrown with the nose 10 to 30 below and still up 0.8 s later; middle values, today's game): L2 held 8.1 to 4.0 m/s in 0.8 s (12 rides), R2 held 8.2 to 4.6 (8), no stance 7.3 to 4.9 (20); with 1b 3.2 to 3.4 m/s are lost as well. So the stance alone is not the cause. In the running-sea ride of the table below 7.8 becomes 3.8 m/s within half a second, while the nose is at its highest, the board stands 27 to 35 degrees steep and the feet carry 1.6 to 1.8 body weights.

**All ordinary changes of side** (316 pairs that stood at the throw): 1b falls 0.25 s or more sooner in 121, later in 61; up at 5 s 160 instead of 183. By the nose: more than 30 below 126 sooner, 47 later; 30 below to along 5 sooner, 27 later (all 364). A gentler form, the new lean asked at the old pace once upright, is worse: Big 2, 80 pairs, up at 5 s 35, today 45, first form 44; out.

### The switch as it stands: `?comeUp=across`

A stick thrown from one side to the other within 0.3 s (from half out to half out; a stick pushed the whole way over in one second still counts), out of a lean of more than 20 degrees, takes the body over the quick way until it leans 12 degrees to the new side. It acts where any one of these holds: the board runs along the face or up it (nose no more than 30 degrees away from the wave), the board stands above 0.6 of the wave's height, the legs stand within 6 cm of Crouch's depth. Tall or in Compress in front of the wave nothing changes.

Four seas (Big 1 and 2, Medium 1 and 2), eight waves, the same 364 hands in every game, ridden to 8.2 s after the stand (`planso1.py`, `arms.py`). "Along the face" is the form of commit 4a76818ce, "+ high" adds the upper part of the wave, "+ Crouch" the legs' depth and is the switch now. Bench; "down" counts from the throw.

| | game | the switch acted | upright, middle | down after 2 s | down after 5 s | to 20 / to 45 below | falls 0.25 s sooner / later than today |
|---|---|---|---|---|---|---|---|
| **all 364** | today | | 0.68 s | 100 | 269 | 12 / 4 | |
| | along the face | 94 | 0.60 | 92 | 264 | 23 / 12 | 12 / 31 |
| | + high | 118 | 0.58 | 91 | 259 | 23 / 12 | 17 / 41 |
| | **+ Crouch** | 202 | **0.47** | **90** | **261** | **19 / 11** | 49 / 56 |
| nose more than 30 below, 286 | today | | 0.68 | 30 | 193 | 4 / 1 | |
| | + Crouch | 124 | 0.47 | 30 | 190 | 0 / 0 | 44 / 26 |
| nose 30 below or higher, 78 | today | | 0.83 (24 of 78) | 70 | 76 | 8 / 3 | |
| | + Crouch | 78 | 0.45 (38 of 78) | 60 | 71 | 19 / 11 | 5 / 30 |
| where it acts, 202 | today | | 0.67 | 87 | 162 | 12 / 4 | |
| | + Crouch | 202 | 0.38 | 77 | 154 | 19 / 11 | 49 / 56 |
| Crouch, 128 | today | | 0.68 | 31 | 91 | 8 / 1 | |
| | along the face | 36 | 0.63 | 30 | 89 | 8 / 2 | 5 / 8 |
| | + high | 44 | 0.60 | **34** | 89 | 8 / 2 | 9 / 10 |
| | + Crouch | 128 | 0.37 | **33** | 91 | 4 / 1 | 41 / 25 |
| Compress, 114 | today | | 0.48 | 34 | 83 | 4 / 3 | |
| | + Crouch | 40 | 0.46 | 29 | 78 | 4 / 4 | 4 / 14 |
| no stance, 122 | today | | 0.83 | 35 | 95 | 0 / 0 | |
| | + Crouch | 34 | 0.73 | 28 | 92 | 11 / 6 | 4 / 17 |

- **The gain in turns back is all without a stance** (0 to 11 of 122). In Crouch four slow ones, more than 2 s after the throw, are lost (8 to 4 at 20 below; 1 and 1 at 45).
- **The lines were:** no more down after 2 and 5 s than today over all pairs, and in no stance more than 2 more after 2 s. "+ Crouch" passes, in Crouch exactly at the limit (33 for 31). "+ high" alone misses by one (34).
- **The price is in Crouch:** as many are down after 5 s (91 and 91), but 41 falls come 0.25 s or more sooner and 25 later, and 5 s after the stand 53 are down instead of 48.
- **Counted a second time by the coordinator** from the same raw rides (throw = the first step with the stick beyond half to the other side): all pairs 101 to 92 down after 2 s and 271 to 261 after 5 s; Crouch 31 to 34 and 93 to 91; upright 0.67 to 0.35 s in the 101 pairs that were ridden anew. The two counts agree within one ride, and that one ride decides the Crouch line: 34 misses it, 33 meets it. Accepted by the coordinator with the price named.
- **Without a thrown stick** (15 hands, 8 waves, `plansn1.py`): 110 of 120 pairs are the same to the last digit. The other ten are all the stick pushed slowly from one side fully to the other within a second (Crouch 8 of 8 waves, Compress 1, tall 1): in Crouch two falls come 0.02 and 0.13 s later, one at the same time, five 0.10 to 0.50 s sooner.
- **Thin places:** all 24 pairs that "+ high" adds are from one wave (Big 2, wave 8). The hands repeat, so 364 pairs are eight waves, not 364 independent rides.

### The map of the throw, and what the legs do with it

Bench, today beside `?comeUp=across` (the form above). Counted by `round.py`: "20" and "45" are the rides whose nose came from 10 up or more to 20 and to 45 below on loaded feet (see "How a turn back is counted"); it is not a landing. "Highest" is the middle of the rides that came to 20 below, from above / seen from the beach.

**When the stick goes over** (`planst1.py`, four first turns, eight waves on the four seas, 29 or 30 throws a row):

| nose at the throw | stick alone, today: 20 / 45 | with the switch: 20 / 45 | up after 20 below, s | body upright, s | Snap: 20 / 45 (the same with and without the switch) |
|---|---|---|---|---|---|
| 45 below | 0 / 0 | 0 / 0 | | 0.60 / 0.42 | 0 / 0 |
| 35 below | 5 / 2 | 2 / 2 | | 0.62 / 0.43 | 0 / 0 |
| **25 below** | **9 / 4** | **9 / 7** | 0.63 / 1.45 | 0.65 / 0.42 | 5 / 4, up for 0.28 s after it |
| **15 below** | **5 / 4** | **9 / 4** | 0.32 / 0.43 | 0.85 / 0.43 | 3 / 1, up for 0.20 s |
| 5 below | 0 / 0 | 1 / 1 | | 1.15 / 0.77 | 0 / 0, never upright |
| 5 up | 0 / 0 | 0 / 0 | | 1.47 / 1.02 | 0 / 0, never upright |

In all 19 and 21 of 175 throws to 20 below, 10 and 14 to 45 below. 25 below is the best moment in both games; with the switch 15 below is as good.

**The switch does nothing while Snap is pressed:** all Snap throws are the same ride in both games.

**What else the hand does at the throw** (`planst2.py`, throws at 25, 20 and 15 below, five waves, 30 a row):

| | today: 20 / 45 | switch: 20 / 45 | up after 20 below, s (today / switch) | highest, switch | speed at the throw and 0.8 s after, switch | the nose begins to come back |
|---|---|---|---|---|---|---|
| stance kept | 9 / 5 | **13 / 10** | 0.68 / 0.83 | 19 / 20 | 8.3, 4.2 m/s | 9 / 10 |
| **stance let go at the throw** | **3 / 0** | **6 / 1** | **0.08 / 0.09** | 35 / 30 | 8.5, 3.4 | 7 / 14 |
| let go 0.35 s later | 11 / 7 | **13 / 11** | 0.70 / 0.95 | 19 / 20 | 8.2, 4.0 | 11 / 9 |
| weight half forward | 8 / 5 | 13 / 10 | 0.62 / 0.90 | 19 / 20 | 8.3, 4.3 | 9 / 10 |
| weight full forward | 8 / 5 | 12 / 6 | 0.63 / 0.72 | 20 / 21 | 8.3, 4.0 | 8 / 8 |
| weight half back | 9 / 7 | 13 / 10 | 0.72 / 0.78 | 19 / 20 | 8.3, 4.3 | 9 / 10 |
| let go and full forward | 2 / 0 | 5 / 0 | 0.06 / 0.07 | 34 / 32 | 8.6, 3.4 | 7 / 11 |

The coordinator's own count, without the condition "10 up or more" (30 throws a cell): kept 12 and 21 to 20 below, 7 and 15 to 45; let go at the throw 4 and 9, 0 and 0; let go 0.35 s later 13 and 21, 8 and 18. Both counts say the same.

**The legs let long before the throw**, as in the owner's coaching clip (`planst3.py`: the stance let go with the nose at 50, 40, 30 or 20 below, the stick thrown 0.15, 0.30 or 0.45 s later; five waves, 40 a row):

| stick after the let-go | today: 20 / 45 | switch: 20 / 45 |
|---|---|---|
| 0.15 s | 6 / 1 | 10 / 3 |
| 0.30 s | 4 / 3 | 9 / 6 |
| 0.45 s | 6 / 0 | 7 / 2 |
| all 120 | 16 / 4 | 26 / 11 |

By stance: Crouch 10 / 3 and 17 / 6, Compress 6 / 1 and 9 / 5.

- **Long legs carry the nose higher, and the board does not come round with them.** That is the second mistake of the owner's guide: the legs must bend again as the board turns at the top.
- **The switch gains with the stance kept or let go late** (9 to 13 and 11 to 13 of 30; to 45 below 5 to 10 and 7 to 11).
- The weight forward or back changes nothing.
- No hand keeps the speed: of 8 to 9 m/s 3.3 to 6 are left 0.8 s after the throw in every row.

**Upright before the top** (Big 2 and 3, six waves with a second low turn, let go before the top and thrown 0.25 to 0.75 s later): of 576 hands 186 were thrown (most fell before), 4 came to 20 below and 3 to 45 below, the nose 10 to 17 up and about a second after the highest; of 144 finer hands 136 were thrown, 7 came to 20 and 4 to 45 below. In both the surfer is down 0.2 s later.

## In the running sea

The same hand rides differently there, because the surfer pushes the water: the stand comes a step later (12.37 for 12.35 s after the paddle begins) and 5 cm higher, and four hands of trunk G fall in the first turn at 1.57 s, where the recorded sea lets them ride to the wall. **A hand for a film must be found in the running sea.**

**What 150 branches on Big 2, wave 6, showed** (today's game): 16 of 36 first turns fall at 1.3 to 1.8 s, all with R2 (full stick, or three quarters put out at the wrong moment); L2 stood in all 12. All 48 second low turns begun 5.3 to 6.8 s after the stand fall by 7.8 s: the board has only 2 to 6 m/s left. The wall stands 9 to 10 s after the stand, so none reached it. Of 30 throws with the nose along the wave or higher 29 fall within 0.75 s, still leaning 33 to 70 degrees to the wave. Three came round, on the lower half of a 3.3 m wave:

| | nose at the throw | upright | highest nose: after, above, seen, on the face | then along the wave | 20 up to 20 below | 45 below | speed, throw to end | fell after the throw |
|---|---|---|---|---|---|---|---|---|
| R2, 3/4 stick, stick alone | -11 | 0.50 s | 0.52 s, 25, 31, 0.20 | 0.27 s | 0.28 s | 0.72 s | 8.7 to 2.3 m/s | 1.5 s |
| L2, full stick, Snap | -12 | 0.53 | 0.52, 29, 27, 0.10 | 0.33 | 0.38 | not reached | 8.2 to 1.5 | 1.2 |
| second low turn with R2 at 3.8 s, let go 0.25 s before | 3 | 0.42 | 0.40, 32, 43, 0.25 | 0.35 | 0.37 | 0.67 | 6.8 to 1.2 | 1.5 |

Seen from the beach the nose stays 20 to 37 degrees up while the board swings round: the board stands steep in the water and stalls. The clips' boards come down with the nose. The same two first hands with stick and Snap swapped did not come round.

`live.ts` does that without paddling anew each time: at the step where the hands part, the sea is written out whole (`exportState`) and read into a new surf zone, and the surfer is copied object by object (`forkOf`, the sea shared). Checked with one ride of 1.4 s: cut at 0.5 s and uncut, both end at the same place to six digits. A new surf zone costs 50 s and the sea and the surfer together 10 ms, so `REUSE=1` keeps one for every depth of branches; a new and a reused one end at the same place to six digits (one ride of 1.4 s).

## Tools (`tools/`), hands (`plans/`)

- `ride.ts` rides a list of plans (`hand.ts`) on a recorded sea in several games at once, `live.ts` in the running sea, `settings.ts` lifts one limit on one surfer, `rows.ts` says what is written down. Built with `rolldown <file> -o <file>.mjs --format esm --platform node`; the env variables stand at the top of each.
- `cross.py TAG [each]`: the crossing arm by arm. `back.py`, `top.py`, `low.py`, `arrive.py`, `beside.py`, `each.py`, `tick.py`: the other tables, `TT` = the folder that holds `runs/`.
- **`round.py TAG WORDS|all [each]`: the count of a turn back**; `moment.py`: the same by the nose at the throw. `joint.py TAG [WORDS] [each]`: two games side by side on the same hands.
- `loaded.py TAG`, `throws.py TAG WORDS`: the older count (the nose begins to come back), against the clips' moments. `over.py TAG`: ordinary changes of side, pair by pair. `wall.py`, `lives.py`, `rowsof.py`: the wall's pairs, the running sea's rides, one ride's rows.
- `sides.py TAG`: the lines of the switch, pair by pair. `arms.py`: the table above; `arms-up-low.patch`: the two arms as they were ridden, on 4a76818ce.
- `clips.json`: the clips' moments. `plans/plans*.py <folder>` write the hands (`s0d` is `plans0d.py` and so on), `live1.json` the first turns for the running sea.

## Where to go on

1. The film rides (the first two rows of the running-sea table) are written: `filmsteps.py` gives the step of every moment. Both fall at the same moment and with the same nose as the rides they come from.
2. **The map of the throw** (`planst1.py`: four first turns, six moments, stick and Snap), the hands that keep the speed (`planst2.py`) and the push before the throw (`planst3.py`), today beside `?comeUp=across`.
3. The quick stability report with the switch on. Its rides steer to one side only, so it can hardly show a change; the table above is the real test.
4. Where the speed goes in the turn, and why the nose stays up: legs that give after the push, the hips at their own moment, each from the throw at 10 to 30 below; then `steepPace=face` beside `half`.

**Not checked yet:** the stability and timing reports, and that rides on real seas are the same to the last digit with the switch and the readings off. By the nose from above the first and third of them come to 45 below, the second to 20; by the beach's view none of the three running-sea rides comes below 20 up while its feet are loaded.
