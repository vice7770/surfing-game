# The falling body: `?fallUp=on` and `?fallBody=muscles`

24 and 25 December 2026, for the Canyon. Steps 2 and 3 of the new fall (the design is on `claude/fall-design`). Both switches are off by default; off, the game is the one before. Joined with 0c745954b (the next version: the round back, the resting shape, the repairs of getting up and of the head, the steady camera, the new foam and its two cures) and 6df5949ff (no drops off a loose board that only bobs). With both switches off, ride and drawing of all 165 recorded falls are those of 0c745954b to the bit (`drawbits.ts`). The falls themselves were recorded on the sea before the new foam and its shorter push.

**`?fallUp=on` never goes into the game alone.** By itself more climbs roll over: 10 of 131, against 3 of 124 today. With `?fallBody=muscles` it is 4 of 127. The two go in together or not at all.

## Joined with the owner's version (`claude/fall-next`)

25 December, from e150d832e (the rise as one path, three small repairs of the foam). The wet cloth without a switch that was on `claude/fall-body` (2ee25f066) is left out; `?wetLook=once` stands in its place, off by default.

- **Switches off**, ride and drawing of 203 recorded falls (the 165 and the 38 rides on the sea with the new foam) are those of e150d832e to the bit, every second step drawn, once d17071617 is taken out. With it the rides are the same too, and 98 of the 203 are drawn otherwise as the surfer climbs on: those whose first picture of the climb came a step late.
- **Without a switch** only that goes into the game: a climb from the water has its way over also when the first picture of it comes a step late. The rest without a switch is for developers: the film page can film a fall, and two report programs know the new switches.
- **Switches on**, the 31 falls on the sea with the new foam give every number of the table below again, to the digit, today's and the new.
- **Tests**: with the switches off all 4063 of `src/physics`, `src/scene`, `src/dev`, `src/net`, `src/game` and of the surf zone pass (23 more are expected to fail). Forced on, 1179 pass and the same 39 fail as listed at the end.
- **The price**, measured again on the join, millionths of a second a step without the board's own part: falling 56 beside today's 42, at the board 52 beside 34, so 0.015 and 0.017 ms more; the limit was 0.05. The drawing takes 0.05 ms a picture more falling, 0.08 at the board.

## What each switch does

| Switch | In the water | In the picture |
| --- | --- | --- |
| `?fallUp=on` | The get-up button swims up too, and keeps the surfer treading upright beside the held board | The drawn head is where the physics has it. Thrown off with the hands on the deck, the hands let go with the body |
| `?fallBody=muscles` | Each part leaves the board at its own speed. The body folds, guards its head, goes loose in white water, then opens and kicks up. The water turns it | The drawing follows the parts. Upper arms and forearms are held to 80 degrees of twist, and none snaps round. The water that stops the body is thrown up as drops |

The ride up to the fall is untouched: in all 165 recorded falls below, no place of the ride differs.

## What was measured

165 recorded falls on 84 waves (medium and big swell, five seas), each gone through twice on the same water: today's body, and both switches on. Times are seconds after the fall; the middle value, then the worst tenth in brackets.

| | Today | New | Falls better / worse, by more than 0.05 |
| --- | --- | --- | --- |
| Head under water, in all | 4.77 [6.63] | 3.23 [5.03] | 146 / 17 |
| Head up for good | 4.68 [6.77] | 3.82 [5.97] | 131 / 28 |
| Never up for good within 12 s | 3 falls | none | 3 / 0 |
| Deepest | 0.73 [1.21] m | 0.37 [0.73] m | 141 / 16 |
| Lying on the board | 4.10 [5.45] | 3.98 [5.55] | 79 / 65, no clear gain |

"Deepest" is how far the head is under.

## A goal missed: rolled by the wave

The design asked for the body to turn 180 degrees or more between 0.5 and 2 s in white water. **It is not reached.** Of the 56 falls in white water for 0.3 s or more, 10 reach 180 degrees and 26 reach 90 (today: none and 8). The middle fall turns 74 degrees, today 11. The 22 that stay longest in white water turn 133 degrees, while the water around them turns 260 to 330.

A separate push that rolls the body with the water was tried and gave nothing. It is closed.

The other 109 falls have no white water to roll them. What carries those is the fold: hips bent 97 degrees in the first second, today 73.

## The drawn arms

The smoothing turns every bone by itself. That is calm, but in a fall it twists an arm's bones past what a joint does, and now and then an upper arm goes round by half a turn in one picture. The first form with limits (77ffeb9d4) stopped both and paid for it with unrest: the forearms flicked, most of all as a hand leaves the rail.

**Now each arm stays as the smoothing leaves it, and only what its joints do not do is taken off, little by little.** An upper arm and a forearm are held to 80 degrees of twist, an upper arm out of the neck, an elbow open by 30 degrees or more, a hand out of the trunk. No arm bone is drawn turning faster than about 12 radians a second, unless its body carries it along.

Counted over all 165 falls, each forearm, 60 pictures a second. A flick is how much faster it turns in one picture than in the ones beside it; the middle fall, then the worst tenth in brackets.

| | Today | With limits, first form | New |
| --- | --- | --- | --- |
| Falling and swimming: over 15 rad/s | 5.0 % | 17.6 % | 6.9 % |
| Falling and swimming: largest flick | 6.7 [16] rad/s | 13.9 rad/s | 6.8 [13] rad/s |
| At the board: over 15 rad/s | 4.5 % | 23.2 % | 9.0 % |
| At the board: largest flick | 3.1 [5.9] rad/s | 14 rad/s | 5.6 [8.2] rad/s |
| Climbing on: over 15 rad/s | 4.7 % | 8.0 % | 5.1 % |
| Climbing on: largest flick | 2.8 [5.4] rad/s | 7.7 rad/s | 5.3 [9.9] rad/s |

**At the board the forearms are still nearly twice as restless as today**, and climbing on their largest flick is nearly twice today's too: it was 3.1 [6.0] before the hands kept hold there (below). Falling and swimming they are about as calm.

| An upper arm turning over 60 degrees on the chest in one picture | Today | New |
| --- | --- | --- |
| At 60 pictures a second | 28 times in 13 falls | never, 43 at most |
| At 30 pictures a second | 141 times | 37 times |

At 30 pictures a second it is 3 times falling and swimming (today 45), 34 at the board (today 61) and never while climbing on (today 35).

| Share of the pictures (60 a second) | Today, falling | Today, at the board | New, falling | New, swimming | New, at the board |
| --- | --- | --- | --- | --- | --- |
| Upper arm turned over 90 degrees about its length | 18.4 % | 22.0 % | 0.7 % | 1.4 % | 2.1 % |
| Upper arm swung on into the neck | 8.5 % | 10.4 % | 0 | 0 | 0 |
| Forearm turned over 90 degrees | 0.4 % | 1.5 % | 1.0 % | 1.8 % | 2.8 % |
| Elbow folded tighter than 25 degrees | 1.2 % | 0.3 % | 0.2 % | 0.3 % | 0.2 % |
| Hand over 2 cm inside the trunk | 9.1 % | 1.7 % | 0.7 % | 1.3 % | 0.7 % |
| Raised and over 45 degrees behind the chest | 1.8 % | 2.8 % | 3.8 % | 11.4 % | 4.6 % |

**The price is a moment past the limit.** The first form had no arm over 90 degrees at all. Now one can be, for 5 pictures in the middle case, while it goes back. Holding the limit hard, whatever the trunk does, was tried: the flicks at the board came back, 15.5 rad/s in the worst tenth instead of 7.9 (the arms alone, replayed).

| A hand past the chest (60 pictures a second), 999 pictures in 1000 | Today | New |
| --- | --- | --- |
| Falling | 11.8 m/s | 8.7 m/s |
| At the board | 15.0 m/s | 11.5 m/s |
| Climbing on | 18.6 m/s | 10.6 m/s |

**The hands hold the board.** The smoothing carried the arms on past the rail for up to a second after the grab. A hand that has the board is now drawn on it: over 5 cm off in 21.4 % of the pictures (today 33.5 %), the middle 0.1 cm (today 1.3). The rare large miss, up to about 1 m, is the whole drawn trunk thrown by the smoothing, not the arm, in the fall looked at; today's game has it there too.

**Climbing on, the hands keep hold too.** The hold used to end as the climb began, and the smoothing threw the hands up beside the neck, up to 28 cm over the rail, for half a second. They now stay on the rails while the body comes up between them, and go to the climb's own place on them over 0.6 s. Counted over all 165 falls, a hand (its middle) within 20 cm of its own neck or head for over 0.2 s:

| | Today | New, before | New |
| --- | --- | --- | --- |
| Climbing on, held up there (over 10 cm off the deck) | 19 falls | 21 | **0** |
| Climbing on, anywhere | 92 | 105 | 105 |
| At the board, held up there | 2 | 5 | 5 |
| At the board, anywhere | 22 | 50 | 50 |

What stays close is a hand flat on the rail with the neck coming over it.

**Round the board, not through it.** As the hands took the board an arm lay through it: the new fall was worse there than today's. The skin of the arms (4.8 cm about the upper arm's bone, 3.9 to 2.4 about the forearm's, 1.4 over and under a hand) was compared with the board as it is drawn, in every picture 60 a second (`armrec.ts`, `armplay.ts`, `inboard.ts`). The share of the pictures with a part of an arm more than 3 cm in it:

| | Today | New, before | New |
| --- | --- | --- | --- |
| 165 falls, from the first hold to lying | 27.4 % | 31.4 % | **8.3 %** |
| Upper arm, elbow, forearm, hand | 11.7, 4.9, 17.9, 5.4 | 11.8, 5.4, 21.1, 9.6 | 4.2, 1.5, 4.0, 2.4 |
| Falling, before the hold (not changed) | 2.5 % | 2.2 % | 2.2 % |
| Holding the board | 23.2 % | 21.3 % | 4.3 % |
| Climbing on | 31.9 % | 42.4 % | 12.7 % |
| A hand in the head, first hold to lying | 2.1 % | 4.0 % | 0.2 % |
| A forearm over 2 cm in the head | 10.8 % | 3.8 % | 1.0 % |
| 38 rides on the sea with the new foam, which the numbers were not chosen on: in the board | 32.9 % | 35.6 % | 8.0 % |
| A hand in the head there | 3.8 % | 6.8 % | 0.4 % |

What does it (`holdFromUnder`, `elbowClear`, `layByBoard`, `outOfHead` in `HumanoidRig.ts`, `outOfBoard` in `boardDeck.ts`): a hand whose shoulder is under the rail holds the rail from outside, and goes over it as the shoulder comes up; the elbow is looked for all the way round the line from the shoulder to the hand, where neither the board nor its own joints are in the way; a hand by the board is tipped out of it; and no hand is posed in the head.

What it costs, over the 165 falls: a hand is over 5 cm off its place on the rail in 24.2 % of the pictures (21.3 before); a forearm is turned over 120 degrees in 1.5 % of the pictures at the board and 1.7 % climbing (before 1.1 and 0.8, today 0.9 and 1.6). The forearms are calmer than before, over 15 rad/s in 7.5 % of the pictures at the board (before 9.0, today 4.6) and 3.2 % climbing (4.5, today 4.0). No upper arm turns over 60 degrees in one picture at 60 a second; at 30 a second 38 do in the 165 falls (39 before, today 80). 0.013 ms a picture more, replayed.

What stays, and why. In about half of the pictures that are left the shoulder itself is in or at the board: the physics carries the body through it (see below), and no arm can start outside. In about one in seven the board and the shoulder pass each other faster than 2 m/s. The rest are arms on their way: they turn no faster than 10 rad/s. Nothing is over 8 cm deep. In the film's hard turn 17 % of the grab and climb are over 3 cm, before 49 %. From 1.7 s after the fall on both arms lie round the board there. At 1.5 and 1.6 s it looks as before: the board comes down at the surfer at 3 m/s, the right elbow is up to 7 cm in the rail and the forearm goes past the face.

What is left:

- **The hand on the rail** still turns the wrist over 90 degrees for part of the hold, as in today's game (26 and 37 % of the pictures in three falls, counted on the first form). That is the grip the climb gives it.
- **The crawl** lifts the arm behind the chest as it comes over the water, in the share above. It is the crawl drawn today.
- **Lying on the board again** what the joints took off goes out over half a second, into the arms of today's lying pose. Until then an upper arm is over 90 degrees in 1.3 % of the pictures (today 37 %), a forearm in 2.3 % (today 3.5 %), a hand in the trunk in 0.3 % (today 1.8 %).

## The round back while fallen

With `?backShape=human` the muscles alone say how far a fallen trunk is curled. The back's own law adds nothing until the surfer stands again; it only keeps the bend within what a back can. Most in any picture of the four filmed falls, degrees, falling:

| | A back can | Today, round back | New, straight back | New, round back |
| --- | --- | --- | --- | --- |
| Chest forward on the hips | 90 | 85 | 56 | 54 |
| Bent back | 30 | 34 | 46 | 33 |
| Bent to a side | 30 | 29 | 57 | 31 |
| Turned | 40 | 75 | 20 | 22 |
| Head on the chest | 88 | 76 | 104 | 79 |

The parts themselves are bent 57 at most.

## Swimming with the swim key

The first form of the muscles had no swimming posture: the body lay on its back or side, its head under, and went half as fast as today. Now a stroke stretches the body out and turns its face to the water. Still water and a wind chop, with the owner's options:

| | Today | New, first form | New |
| --- | --- | --- | --- |
| Pace on still water, face under | 1.00 m/s, 3 % | 0.46 m/s, 100 % | 1.01 m/s, 0 % |
| Pace in chop, face under | 0.88 m/s, 44 % | 0.48 m/s, 80 % | 0.91 m/s, 3 % |

Seconds from the fall to lying on the board, twelve falls on still water (3 to 6 m/s, after 0.5, 1 and 1.5 s standing):

| Board's speed, m/s | 3 | 3 | 3 | 4 | 4 | 4 | 5 | 5 | 5 | 6 | 6 | 6 | Middle |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Button alone, today | 2.7 | 2.2 | 3.4 | 3.2 | 2.3 | 2.4 | 4.7 | 3.0 | 2.2 | 6.2 | 2.7 | 2.9 | 2.8 |
| Button alone, new | 3.3 | 2.3 | 2.5 | 4.5 | 4.6 | 2.4 | 3.9 | 3.9 | 2.6 | 5.1 | 3.9 | 3.0 | 3.6 |
| Swimming and the button, today | 3.2 | 2.5 | 2.5 | 3.9 | 2.3 | 2.4 | 4.7 | 3.0 | 2.5 | 6.5 | 2.8 | 2.8 | 2.8 |
| Swimming and the button, new | 3.2 | 3.0 | 2.4 | 4.0 | 5.0 | 2.2 | 3.8 | 3.6 | 3.3 | 4.8 | 4.2 | 3.1 | 3.5 |

**On still water the new body is 0.7 to 0.8 s later in the middle fall.** In the recorded waves above it is not (3.98 s, today 4.10).

A stick held on after the hands have the board turns surfer and board in circles, and the climb waits until they are in line. The longest such climb takes 7.6 s, with 448 degrees of turning; with the stick let go, the same fall takes 5.0 s. Today does it too, up to 259 degrees. It is how the hands turn the board, not the body, and is left as it is.

## Why climbs roll over: a lead, not a proof

The surfer now treads upright beside the board and comes onto it still moving and turning; the pair keeps that. As the climb begins, the trunk stands 51 degrees from the vertical with `?fallUp=on` (today 93) and the body turns 0.98 rad/s (today 0.58).

The sharpest split is a body faster than 1.2 m/s against the board with its centre already above the deck. With `?fallUp=on` alone all 6 such climbs rolled, and 4 of the other 125. With the muscles 3 of 12 did, today 1 of 6. This split was found afterwards in the same climbs, so it needs new ones to confirm it. Nothing has been built for it.

## The water the body throws up

In the nose dive a white spray stands about 3 m over the water from 0.33 to 1.4 s, where today's game has almost none. The body going in throws it (`bodySplash.ts`), not the board's rail and not the drops round the board. The body strikes at 9.0 m/s, 8.6 through the water, on both sides: today's game draws nothing for it. The board goes 7.7 m/s then (today 7.6), and up to 9.8 at 1 s (today 6.9). In all 194 kg of water are thrown.

Two things made its hard lower edge:

- **All of the water left as fast as the part that struck it.** Once a part was through, its drops rose off the water together, as a cloud with a round underside. Now the slowest leaves with 0.15 of that speed, evenly on to all of it. The middle drop is 38 cm over the water at 0.9 s, where it was 86, and 14 % have fallen through it by then, where it was 1 %.
- **The water itself.** The wave rises 43 to 58 cm under the drops from 0.9 s on, while they fly, and they go into it unseen. That edge is where they land, and it stays: nothing is drawn on the water there, no ring and no foam.
- **The rule for slow water** (6df5949ff: a loose board's water makes no drops up to 1.25 m/s, all from 2) also reads the body's, since a surfer who fell counts as loose. 95 % of the body's water still flies, 96 % in the first 1.5 s (45 falls); what goes is a slow limb's.

The water's own speed also held the part's braking within the step. Without it the fastest sheet leaves upward at 9.0 m/s, not 10.5.

## The board through the body while climbing on

Counted over all 165 falls with the parts the page draws from: how long the board is more than 8 cm deep in the trunk (an oval of 15 by 11 cm, so 11 cm is its middle). The middle fall, then the worst tenth in brackets.

| Climbing on | Today | New |
| --- | --- | --- |
| In the drawn trunk | 154 falls, 0.25 [0.58] s | 141 falls, 0.27 [0.73] s |
| Longer than 0.2 s | 109 falls | 104 falls |
| In the physics' own trunk | 154 falls, 0.20 [0.28] s | 140 falls, 0.25 [0.33] s |
| Drawn hips off their part, at most | 0.6 [0.6] cm | 12.6 [19.0] cm |
| Drawn chest off its part, at most | 32 [47] cm | 24 [41] cm |

**It is not the drawing that lags. The physics carries the body through the board**, today and new. The climb is a set path of 1.2 s without contact: across and along the board in the first 0.66 s, up from 0.18 s on. A body hanging lower than the deck goes under the board first and then up through it. Today the water mostly hides it; now the surfer is up, and it can be seen from the side. A cure is a climb that rises over the rail before it goes across. That is a change of the physics' path, and nothing has been built.

## The drawn body beside the physics' before the climb: causes found

At the board, before the climb, the board passes through the drawn trunk for moments: over 8 cm deep in 35 of 165 falls (today 26), longer than 0.2 s in 20 (today 3). The physics' trunk is clear of it but in 3 of them. As the hands take the board the drawn hips are 64 [71] cm off their part at most (today 0.6); in the filmed white water over 25 cm for 0.6 s, with the head within 13 cm of its part, and 11 cm again well before the climb. What puts them there in that half second has not been looked into. Four falls in detail:

| Fall | Today | New |
| --- | --- | --- |
| Nose dive, 0.02 to 0.15 s | 11 cm | 11 cm |
| Nose dive, 3.38 to 3.58 s, at the board | none | 10 cm, at the neck |
| Hard turn, 1.32 to 1.62 s, at the board | 7 cm | none |
| Longest stay in white water, 3.65 to 4.05 s, at the board | none | 11 cm, high in the trunk |
| White water | none | none |

**The start of the nose dive.** The drawn hips are up to 83 cm behind the physics' pelvis, 81 of them along the body's way. Three things add up:

- 23 cm were there before the fall. Riding, the rig draws the hips that far behind the physics' pelvis; from the fall on it draws them on it.
- 11 cm are two different points. In the step in which the feet leave, the physics' pelvis goes 25 cm at a speed worth 14. It is a jump of 4 to 11 cm in all three falls looked at.
- About 50 cm are a wrong speed. The smoothing does know speeds, and changes them from the board's to the world's as the feet leave. It is told the board goes 3.2 m/s backwards along the body's way, while it goes 7.3 forwards. The board stands nearly on its nose then, turning up to 41 rad/s, and `RiderMotion` gave the way the board *points* whenever it moves against that. The drawn body ran backwards at 2.6 m/s for two pictures and needed 0.3 s to catch up. The next version has cured this one (a64bbc3a7); the numbers here are from before.

White water and the hard turn have no such wrong speed; there the lag is 16 cm at most.

**At the board.** The 10 to 11 cm are the rig's own climbing pose, not the smoothing: without the smoothing the hips are off as far, to the centimetre, and the chest to within 4. New, in the nose dive and the long fall, the rig lifts the hips 5 to 11 cm and has the chest 9 to 12 cm off its part; today it keeps the hips on their part and has the chest 20 to 28 cm and the head 36 to 53 cm off theirs.

**The head turns 131 to 145 degrees in one picture** after the surfer lies on the board again: today in the white-water fall 4.13 s after the fall and in one unfilmed fall at 5.72 s; new in the nose dive at 3.90 s. Cured in the next version (d91e96e69); the numbers are from before.

## On the sea with the new foam

The falls above were recorded before the new foam (`foamEngine=on`), which changes the push of the white water and with it the rides. So 38 rides on two seas of the Canyon's big swell were recorded with it, starts at 39 to 107 s; seven fell before their steering differed and are the same fall twice, which leaves 31 falls. Each was gone through with today's fall and with the new one. The middle, in brackets the worst tenth.

| | Today | New | Better, worse, of 31 |
| --- | --- | --- | --- |
| Head under water, in all | 5.63 s [8.20] | 4.02 s [6.03] | 24, 4 |
| Of it in the first 3 s | 2.82 s [2.97] | 2.33 s [2.88] | 23, 4 |
| Up for good | 4.98 s [7.00] | 4.57 s [6.45] | 22, 8 |
| Lying on the board, ready | 5.10 s [7.00] | 5.00 s [6.45] | 19, 12 |
| Least breath, of 1 | 0.95 [0.92] | 0.93 [0.88] | 9, 20 |
| Climbs that rolled the board over | 4 of 35 | 8 of 41 | |

In the 13 falls where white water hits within half a second the gain is largest: the head is under 3.93 s in all, 5.82 today, less in 12 and more in none. In the other 18 it is 4.64 beside 4.87 s. The rolled climbs are the weak side: of the new ones 6 of 8 are in those 18, today 1 of 4.

The thick foam also hides the surfer from both cameras for part of such a fall, today's and the new one alike.

### In again: the climb onto a board that is still deep

After 8 of the 41 new climbs the surfer goes in a second time, after 4 of today's 35 (`second.ts`). The board does not go down by the tail: in all twelve it rolls about its length, past 56 degrees to one side.

- **Not the body's place.** Every climb ends with the body's middle 0.38 m behind the board's own balance point, in those that roll and in those that hold.
- **Not the button.** The get-up button was held in none.
- **How deep the board is.** With the board's middle over 0.5 m under as the climb begins, 5 of 6 new climbs roll; less deep, 3 of 35. A board wholly under water has no edge at the surface that keeps it level. Today's surfer begins 8 climbs that deep and none rolls, with the body below the board; the new one is above it.
- **White water.** 2 of the other 3 new ones had strong foam at the board while climbing (0.36 and 0.75 of the water air), as 3 of today's 4 (0.5 to 0.7).

**Tried and taken out: the climb waits, hands on the board, until its middle is less than 0.5 m under.** The lines were fixed first, on the same 31 falls:

| | Line | Before | With the wait |
| --- | --- | --- | --- |
| Falls with a second dip | at most 4 | 8 | 3 |
| Head under in all, the middle | no more than 0.2 s longer | 4.02 s | 3.95 s, no fall over 0.33 s longer |
| Falls without a wait | the same to the bit | | 32 of 32 rides |
| Every wait ends | yes, 3 s at most | | **4 of 6 never do in the 12 s counted; the other two after 5.2 and 5.3 s** |

The wait does not end because the surfer does not hang beside the board but stands on it: feet about 0.15 m over the deck, the head just out, the board 0.8 to 1.5 m down. The hands keep it level under the feet and the weight keeps it there, so its own lift never brings it up. A cure would have to hold the board beside the body and not under it.

## The legs

A foot that goes more than 25 cm about the hips in one picture (30 a second) is thrown, not moved: the physics' foot goes 3 to 9 cm there. Such pictures, over all falls:

| | Today | New, before | New, now |
| --- | --- | --- | --- |
| 165 falls: in the water | 586 | 827 | 476 |
| At the board | 503 | 652 | 252 |
| Climbing on | 476 | 271 | 56 |
| 38 rides on the sea with the new foam: in the water | 119 | 283 | 138 |
| At the board | 112 | 151 | 53 |
| Climbing on | 138 | 63 | 8 |
| The same 38, drawn 30 times a second as the film page draws: in the water | 137 | | 191 |
| At the board | 115 | | 104 |
| Climbing on | 163 | | 40 |

Four causes, all in the drawing. The first three are cured with `fallBody=muscles` only; the first two are in today's game as well, which keeps them, and the third came with the new body.

- Climbing on, a leg was laid out along the line from its hip to its foot at a whole leg's length from the start. As the foot passes under the hip that line goes round, and the leg went round with it, out of the water beside the head. It is laid now in the last three tenths of the way over, once the foot is behind the hip (`CLIMB_LEG`). Laying it by how long it is already, instead of by the time, was worse: 58 pictures for 40, and 32 for 8 with every step drawn.
- The knees took their way from the line between the feet, which turns over as the feet cross. They bend on the belly's side now (`climbingKnee`).
- In the water a foot was placed from the drawn hip toward the physics' leg. The drawn head is kept on the physics' head, so the drawn hips move against the physics' by up to 60 cm, and the foot went twice that. The leg goes with the drawn hips now.
- A climb had its way over only if a picture fell on the very step it began. A picture that came a step late laid the legs at once, up to 1.5 m off. That is cured without a switch, for today's surfer too: its feet are within 4 cm of where a picture of every step has them. It does not lower today's count above (156 before, 163 now), because today's legs go round about the hip either way.

What is left in the water comes as treading water turns into swimming, over 0.2 s.

## What it costs

Millionths of a second for a step of the sea, on a busy machine, the fastest of six runs, four falls; the mean.

| | Today, falling | New, falling | Today, at the board | New, at the board |
| --- | --- | --- | --- | --- |
| The surfer | 36.2 | 60.3 | 27.5 | 47.0 |
| Leash, contact, holding on, the drops, the rest | 9.1 | 13.1 | 9.5 | 13.6 |
| **More a step, without the board** | | **28** | | **24** |
| The drawing, a picture | 184.8 | 241.0 | 152.0 | 231.9 |

So 0.028 ms a step more while falling and 0.024 at the board, on a quieter machine 0.013 and 0.011; the limit was 0.05. The drawing takes 0.06 to 0.08 ms a picture more. That was measured with the first form of the arms' limits; the form after it takes 0.014 ms a picture where that one took 0.082 (the arms alone, replayed), going round the board adds 0.013, and the whole was not measured again.

The board's own step comes out dearer as well (2259 beside 2020 falling, 958 beside 925 at the board). That is only where it lies: a copy of it stepped by today's code in the same water costs the same, 2260 and 960.

## The tests with the switches forced on

The tests of the drawing, the fall and the way back were also run with `backShape=human`, `fallUp=on` and `fallBody=muscles` forced on everywhere. They were written for the game without them: 1172 pass and 39 fail. With the switches off all 1211 pass (two more are expected to fail, as before). Neither the join nor the legs added a name to the list; the 39th is the test of the hands while climbing on (`climbOn`), which compares "on" with "off". The ride itself is untouched by the two fall switches: what fails in a ride fails with the round back alone.

| What fails | Value, limit | Why |
| --- | --- | --- |
| The drawn reflexes: ball, shield, crossed arms, feet first, reeling by hand (`fallReflexes`), a limb through its point (`HumanoidRig`) | | With muscles the parts do this and the drawn reflexes rest. The switch's purpose |
| Tests that compare "on" with "off" (`fallUp`, `fallenHead`, `getUp.rig`, `armTwist`, `climbOn`) | | "Off" is forced on too |
| The swimmer's roll, rate and face (`HumanoidRig`) | 142 degrees, under 63 | The tests place the body's points by hand, without the parts the muscles need. In a real swim (`crawl.ts`) the left arm goes round 0.37 times a second and the chest rolls 67 and 59 degrees each way; a real swimmer 0.38, 57 and 66 |
| Strokes faster as the breath runs low | 2.04, over 2.24 | The crawl now comes in over 0.2 s, half the time the test looks at |
| Back on the board within 6 s of every fall | 8.5 s | Only without `climbUnder=on`, which is in the owner's game; with it 3.2 s |
| Faster in a chop than the swimming before by 0.05 (`swimBack`) | 0.906 m/s, over 0.956 | The swimming before takes the new stroke too once it is forced on, so both go 0.906 |
| Climbing on with the swimming of before (`bodyFilm`), a grab pose built on it (`ridingPoses`), the old way back (`RideSession`) | never on the board | `swim=old`, which is not in the owner's game, does not get the new body onto the board |
| The riderless board floats (`RideSession`) | 6.3 cm under, at most 5 | Told to swim straight on, the surfer now passes the board and tows it by the leash (4 to 11 N, up to 8 cm under in the first 5 s). Today the surfer pushes it along ahead, and the leash stays slack |
| Climbing on from the water without a step (`bodyFilm`) | 3.8 m/s, under 2 | A joint's jump at 5.45 s. The left forearm, 16.3 rad/s as the hand left the rail, is within the limit of 6 now. The round back alone fails this test too, by the head (4.0 m/s) |
| The hands of a pearl and off the back (`bodyFilm`) | 6.6 and 6.7 m/s, under 6.5 | The arms follow the parts. Barely over, and left |
| The head's jump (`fallenHead`) | 8.8 m/s, under 1.5 | The pose before the smoothing, as the surfer lies down; drawn with the smoothing, as in the game, it is not there |
| The knee in a top turn (`stanceMotion`), pop-up crouched (`bodyFilm`), the clips' row turned (`bodyMoves.rig`) | 170 degrees, under 166 | The round back alone |

## The start of a fall: `?fallStart=slow`

27 December, from fe9f12668 (the owner's game). The question: as the feet leave the board, the drawn surfer drops into a heap on it within 0.15 s, far faster than a body can fall. **The body in the water falls rightly; only the drawing pulls it down.** The switch is off by default and changes the drawn body alone.

**Measured** on 64 falls, step by step: 42 on Medium (two seas) and 22 on Big (two seas), 52 tipped off, 12 in white water. No nose dive came up, so nothing here speaks for that kind. Every part of the body is set beside free fall from the speed it had as the feet left. Centimetres lower than free fall, the middle one [the worst tenth] after 0.1, 0.2 and 0.3 s; "over" is lower by more than 5 cm at any of the three.

| | 0.1 s | 0.2 s | 0.3 s | Over |
| --- | --- | --- | --- | --- |
| The physics' body, its centre | 0 [4] | -8 [1] | -33 [-8] | |
| The physics' head | 0 [6] | -7 [10] | -36 [13] | 20 of 64 |
| **Drawn head, today**, tipped off | 15 [28] | 29 [46] | 19 [48] | 50 of 52 |
| in white water | 13 [42] | 27 [58] | 34 [51] | 8 of 12 |
| all | 14 [30] | 27 [53] | 19 [51] | **58 of 64** |
| **Drawn head, new**, tipped off | 0 [2] | -4 [8] | -16 [5] | 12 of 52 |
| in white water | -1 [2] | -2 [11] | -12 [9] | 3 of 12 |
| all | 0 [2] | -4 [9] | -16 [6] | **15 of 64** |

The physics' head may beat free fall: a body that goes over head first swings it down. The drawn chest is over in 45 falls today and 7 new, the hips in 33 and 5.

**The cause, in two parts.**

1. Riding, the drawn body stands off the physics' one, because its shape is the clips' and its weight is over the feet: the head 0.33 m higher in the middle, 0.6 m in the worst tenth. Fallen, it is drawn on the physics' body. `BodyInertia` takes that step out with a half-life of 0.05 s, so it pulls the surfer down 0.3 m in 0.15 to 0.2 s.
2. As the feet leave, the smoothing goes over from the board's frame to the world's, and it left the board's own turn out. A board that turns away at 5 to 10 rad/s under a surfer who hardly moves threw the drawn surfer round the other way at that speed.

| The same falls, one thing changed | Falls over |
| --- | --- |
| Today | 58 of 64 |
| With the switch | 15 |
| With the switch, but today's pace put back | 57 |
| The slower pace alone (0.3 s), the board's turn left out | 14, but one head 71 cm too low after 0.1 s; with both, 6 cm at most |
| The board's turn alone, at today's pace | 56 |
| Taken from the physics (51 of the falls, 47 over): the muscles; each part's own speed; the second half of the step of the fall; the deck; the water | 40, 50, 46, 47, 46: none is the cause |

**The cure** (`FALL_START` in `bodyInertia.ts`, `boardSpin.ts`): what is left of the riding shape goes at a half-life of 0.45 s, the board's turn is counted in, and the three points of the trunk are no longer blended a second time before the bones are (`PointInertia`; blended in 0.05 s they made the pose run after them at 10 rad/s).

**The lines set beforehand.**

| Line | Result |
| --- | --- |
| No drawn head more than 5 cm lower than free fall in the first 0.3 s | **Not met in 15 of 64**, by up to 37 cm (today 58, up to 89 cm). In 10 of them the physics' own head comes down as fast, within 5 cm. The other five: 11, 13, 17, 32 and 37 cm |
| The ride the same to the last digit, and everything with the switch off | Met: all 64 rides and falls and every drawn picture up to the fall with the switch on, and every picture of the falls too with it off |
| Head under water, second dunks, lying on the board, climbs that roll over | The same to the last digit, as the physics is untouched (50 falls: head under 2.05 s, lying after 3.85 s, 3 of 53 climbs roll over) |
| No bone faster than today's worst in the first half second | Met: 17 rad/s in the middle, 49 the worst; today 18 and 49 |
| Jumps: a joint's step beyond its own motion between two pictures, seen from the hips | Fewer: the hands jump over 10 cm in 1 fall (today 4), the feet in 12 (17), the head in 3 (5); the head's largest step in a fall 1.5 cm in the middle (6.0) |
| Through the board in the first 0.6 s | As today: a shin in most falls (47 of 64, 0.15 s), never the trunk |

**What it costs the picture.** The drawn body stays off the physics' one for longer: its head is 0.57 m away after 0.2 s and 0.44 m after 0.5 s, where it was 0.12 and 0.10 m. The splash and the push of the water come from the physics' body, so they can be that far from the drawn one. A longer half-life (0.6 s, tried on the form before the last) left 12 falls over and once drew the trunk through the board.

**Price:** drawing a picture while falling takes 120 millionths of a second with the switch and 118 without. A step of the physics is the same.

**Tests** (the drawing, the fall, the way back, the films' bodies, the game's page: 66 files). With the switch off all 1019 pass, two more are expected to fail, as before. With it forced on everywhere 58 fail:

| What fails | Why |
| --- | --- |
| 50 in `bodyMoves.rig`, `trunkInto`, `trunkMass`, `turnBody` | They check after each test that no switch is left on. With the cure forced on inside the two smoothers instead, all 50 pass |
| 3 of the switch's own | They compare on with off, and off is forced on |
| 4 of `fallReflexes` (arms or knees in place after 0.53 and 0.60 s, limit 0.5; two shapes 28 and 37 cm from their place, limits 25 and 30) | The drawn reflexes come in slower too. With `fallBody=muscles`, which is in the owner's game, they rest and the parts do it |
| 1 of `getUp.rig`: a hand jumps 14 cm between two pictures, limit 10, 0.37 s after being thrown off while getting up | **Left.** Why is not traced. The first pictures after the feet leave are calmer than today's. In the 64 falls the largest is 17 cm, in one fall; today 13 cm, and four falls over 10 |

**Seen:** the surf film's own fall in the running game on High, filmed twice through the film's camera. The two rides fall in the same step. Today the surfer is a heap on the deck after 0.1 s and gone through the board after 0.2 s; with the switch they sink with the board, tip forward and slide off its tail, and are under after 0.5 s in both. The feet still go through the board as they do so. In the table that fall is replayed on the bench and is 0.55 m off the filmed one. Whether it looks right in play is for the owner to say.

## The tools

In `tools/`. A sea is recorded once (`seaRecord.ts`), and any fall on it is gone through again with any switch in about 2 s.

| Tool | Gives |
| --- | --- |
| `rows.ts` | The table above, a line a fall |
| `foam.ts`, `foam-sheet.mjs`, `waterTurn.ts` | The body in white water beside how the water turns, and its sheet |
| `climbs.ts` | A line a climb: how the body moved as it began, and whether the board rolled |
| `arms.ts` | How far each arm is turned in the drawing, the largest jumps, the cost |
| `back.ts` | How far the drawn back, neck and hips are bent, beside the parts and what a back can |
| `snaps.ts`, `snaps.mjs` | How far an upper arm turns from picture to picture, at 60 and 30 a second, the arms' limits, a hand in the trunk or off the rail |
| `jerk.ts` | How restless the forearms and hands are: how fast they turn, and how much of it is one picture's |
| `stages.ts` | The same after the solve, after the smoothing and as drawn: which step makes an unrest |
| `inboard.ts` | How deep an arm's skin is in the board as it is drawn and in the head; `armplay.ts` counts with it |
| `armrec.ts`, `armplay.ts` (`armchain.ts`) | What the arms' limits are given in all falls, recorded once, and the limits alone played over it: a try in a second |
| `switch.ts` | How much further any bone turns in one picture than before and after, thrown off and on the board again |
| `swim.ts` | The pace with the swim key, and twelve falls back to the board |
| `crawl.ts` | The drawn crawl: strokes a second, the chest's roll, where the hand goes |
| `second.ts` | Every climb step by step, to 3 s on: the body's place on the board, how deep nose, middle and tail are, how board and water move, the foam, the button |
| `legs.ts` | How far a foot goes about the hips from picture to picture, drawn and in the physics, in the water, at the board and climbing on; a leg as solved, smoothed and drawn |
| `through.ts`, `lag.ts` | The board in the drawn and in the physics' trunk; where the drawn body is beside the physics', and why |
| `climbon.ts` (`trunk.ts`) | At the board and climbing on: a hand by its own head, the board in the trunk, the drawn trunk off the physics'. `renderPoint` gives the parts: once the board takes the surfer, the swimmer's own stay behind |
| `splash.ts` | The water the body throws up, how fast body and board go, and where the drops are against the water |
| `drawbits.ts` | Ride and drawing of every recorded fall as two numbers, and the two as they stand before the fall, to compare two versions to the bit |
| `startRecord.ts`, `startSea.ts` | Small recordings, one surfer a file, with the steep wall and without a version of their own: what `falls.ts` reads since 27 December beside the older ones |
| `startTrace.ts`, `startSteps.ts` | The start of a fall step by step, the physics' body beside the drawn one, with one thing taken away on request |
| `startLines.ts` | The table of the start of a fall: every part beside free fall from its own speed, by kind of fall |
| `cost.ts` | What a step costs, part by part, and a picture's drawing |
| `bits.ts` | The quick stability rides on beside off, to the last character |

`scripts/holddown-report.ts` takes `--switches 'fallUp=on&fallBody=muscles'`.
