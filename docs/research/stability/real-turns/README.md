# A quick hand gets a quick turn (`?quickHands=off|on|late`)

**In the owner's game since 28 December 2026 as a setting that is off at first** ("Yes, as a setting"): the page says `quickHands=off`, which shows the row "Quick moves" in Settings > Gameplay and rides as without the switch, to the last digit, until the player turns it on.

Order 32, step 2, 28 December 2026. The owner: "Make sure the basic value like speed a capability of turning are set, I will land the dificult snaps." The study of the clips and the limits that hold our surfer back are on `claude/wall-turn`, `docs/research/stability/wall-turn/README.md` ("What a player's hands get out of the surfer"). This switch takes two of those limits off for a player who asks for it with a quick hand, and as a second value a third. It is off at first, off in online rooms, and it does nothing without a planned balance (`waterPicture=plan|face`).

## What it does

1. **The stick pushed out quickly**: for 0.8 s the balance goes for up to 50 degrees of lean (else 35 to 45), the lean asked goes twice as fast, and the plan pays twice as much for being late with it. Over the next 0.3 s it comes back to today's limits. In full up to 10 m/s through the water, not at all from 11.5: faster, the feet are at the edge of the sole before the lean is there.
2. **Compress (R2) let go quickly with the stick out**: the legs come up as fast as they can (2.5 m/s; up to the same speeds through the water as the deep lean) and wait neither for the stance's spring (`projectionCatch`) nor for the feet (`legPace=feet`), until they are up or Compress is pressed again.
3. **`late` only**: a lost balance counts once the body's fall has been past the feet for 0.3 s, not at once. This one doesn't ask how quick the hands are.

**How quick is quick** goes by the pace at which the axis crosses its whole travel, as the game gets it. A smooth hand of 0.30 s or slower changes nothing with the stick settings the game starts with, and one of 0.15 s or quicker gets all of it; straight between. Other stick settings move that (the table below). The stick thrown over from one side to the other counts by its whole way, and it is a new move by its own pace. A key's ramp takes 0.2 s at an even pace and changes nothing; with the button of the back foot held (`backFoot=press`) any hand is quick. Nothing begins before the surfer has stood for 0.8 s, or while Snap is on.

The hand is read over the last three ticks and over the last four, and the slower counts: at 30 pictures a second the axis goes on every second tick only, and three ticks alone would read a 0.30 s hand as 0.23 s. On paper (300 smooth hands each, the bare axis): 0.30 s reads 6.0 whole travels a second at 60 and at 30 pictures, 0.15 s 10.7 to 11.0 at 60 and 10.0 to 11.0 at 30; the gate goes from 7.2 to 10.7. Where a surfer is put on the wave standing, the first reading is where the hand stands: a stick or a key already out is no push.

**A gamepad makes a hand quicker than it was moved.** The stick's dead zone is cut off and the rest stretched over the whole travel (`src/game/Sticks.ts`), so the same thumb has less way to go in the same time. Read with the game's own stick settings, 60 pictures a second:

| hand | stick settings | reads, travels a second | share of the quick turn |
| --- | --- | --- | --- |
| 0.30 s | gamepad as the game starts (dead zone 0.15) | 7.1 | 0 |
| 0.30 s | the same, each picture up to a quarter early or late | up to 9.0 | up to 0.5 |
| 0.30 s | gamepad, "Precise" | 7.7 | 0.13 |
| 0.30 s | gamepad, dead zone 0.30 | 8.5 | 0.39 |
| 0.30 s | Steam Controller as the game starts (dead zone 0.05) | 6.4 | 0 |
| 0.20 s | the bare axis | 8.7 | 0.43 |
| 0.20 s | gamepad as the game starts | 10.2 | 0.86 |

The gate began at 6.2 in all the rides below. In the running game the thumb of 0.30 s read 7.1 there and got a fifth of the quick turn, so it was raised to 7.2 before the go-in; a hand of 0.15 s or quicker is not touched by that. (The cause first written here, pictures and steps of the sea that do not fall together, was wrong: perfectly even pictures read 7.1 too. Uneven ones come on top.)

Not covered: the game's own clock is meant. Where a machine runs the game slower than real time, a hand is quicker in the game than in the room.

## Where it is

`src/physics/quickHands.ts` (the gate and its memory); in `AttachedRider.ts` the pace of the lean, the legs' rise and the fall test; in `waterPicture.ts` the most lean and the plan's cost. The row "Quick moves" (Off / On / On, later fall) is in Settings > Gameplay when the address has the switch; it stands on what the address says until the player chooses, and again after Reset. It is taken up whenever nobody stands: turned on while the surfer lies or paddles, it counts on the wave that comes; turned on in the middle of a ride, it waits for the next one. `quickHands=off` in the address shows the row and begins with Off.

## What it brings (running sea, the owner's game of 28 December, 892260b2b)

Six seas, Medium 1 to 3 and Big 1 to 3, the first two waves of each that were caught from the game's own stand. On every wave the same hands ride from one copy at the pop-up: R2 from 0.2 s after the stand, the stick out at 0.85 or 1.6 s, R2 let go 0.4, 0.5, 0.6 or 0.8 s later, the stick kept, or thrown over 0.3 or 0.7 s after that. Hands of 0.30, 0.15 and 0.10 s. The grid isn't laid round a best hand. The pull is what goes to the side of the board's way, over the best 0.8 s of the turn; the clips' low turn pulls 1.26 g (1.23 to 1.38) at 7.1 m/s, their turn at the top 1.56 g. Tools: `tools/quickRides.ts`, `tools/table.py`. This table and the turn back's are from the build before the legs' limit by speed; what it changed on Big is below.

**Slow hands** (0.30 s): 24 of 24 rides with the switch are the rides without it, every stored number.

**The low turn, stick kept, hands of 0.10 s** (48 rides a size; the means are over the rides that last 0.8 s in both):

| | today | `on` | `late` | the clips |
| --- | --- | --- | --- | --- |
| Medium: degrees in the best 0.8 s | 63 | 73 | 75 | 69 to 92 |
| Medium: speed, m/s | 6.1 | 7.1 | 6.9 | 7.1 |
| Medium: pull, g | 0.72 | 0.99 | 0.93 | 1.23 to 1.38 |
| Big: degrees | 36 | 35 | 34 | |
| Big: speed, m/s | 10.2 | 11.2 | 11.1 | |
| Big: pull, g | 0.71 | 0.83 | 0.86 | |
| both: down within 2 s of the stick, of 96 | 30 | 67 | 62 | |

Hands of 0.15 s give the same within 0.02 g. The best wave (Medium 2, wave 7) goes from 0.80 to 1.37 g; 8 of 96 rides reach the clips' 1.23 g, today none. **So Medium's low turn gets half of the way to the clips, and Big's a fifth.** Of the 72 rides whose stick goes out at 10.5 m/s or more, where the deep lean ends by its own limit, 57 are down within 2 s (today 31), for 0.1 g.

**The turn back, stick thrown over** (192 rides, hands of 0.10 s): no better. In its best 0.8 s it brings 52 degrees at 0.75 g, today 51 at 0.71 (the clips 126 to 183 degrees a second, 1.56 g). 140 surfers are still up when the stick is thrown and 62 a second later, today 191 and 155; with `late` 157 and 83.

**1.1 s in place of 0.8** for the deep lean: 0.03 g more, and 58 of 192 held turns fall sooner (none later but one). So 0.8 stays. (Ridden with the build before, 16525b796.)

**The legs.** With R2 alone, pulsed, and the stick in the middle, free legs threw the surfer after 1.8 s, today after 5.5 (sooner on 16 of 23 waves). So they are free only with the stick out, and since then those rides are today's again to the last digit (17 of 17 waves).

**Whole rides with quick hands** (0.10 s, up to 12 s, build 57e6d1787, 17 waves of five seas; "sooner" is 0.25 s or more):

| hands | middle fall, s: today, `on`, `late` | sooner with `on` | the same ride |
| --- | --- | --- | --- |
| L2 held, R2 pulsed (the owner's pump), stick out until along the wave | 4.6, 4.2, 4.5 | 1 | 13 |
| the same with shorter pulses (0.3 s) | 4.5, 4.6, 4.9 | 1 | 2 |
| the same without the stick | 6.4, 6.4, 6.4 | 0 | 17 |
| R2 alone, pulsed, stick out until along the wave | 2.3, 1.9, 2.2 | 7 (4 later) | 0 |
| R2 alone, pulsed, without the stick | 5.5, 5.5, 5.8 | 0 | 17 |
| turns of 0.8 s to one side and the other | 4.7, 2.6, 2.9 | 14 | 0 |

The last line is the price: who carves from side to side with quick hands falls two seconds sooner, by the deep lean and not by the legs (the parts apart on ten waves).

**The legs' own limit by speed** (the coordinator's yes, 14:46 UTC; build 1433ad8e8). On Big free legs only cost rides, so they end with the speed like the deep lean: in full up to 10 m/s through the water, not at all from 11.5, by the speed now. Three Big seas ridden again, hands of 0.10 s; old beside new:

| Big, 48 held turns and 96 thrown over | today | `on` old | `on` new | `late` old | `late` new |
| --- | --- | --- | --- | --- | --- |
| degrees in the best 0.8 s | 36 | 35 | 37 | 34 | 37 |
| speed, m/s | 10.3 | 11.2 | 10.9 | 11.1 | 10.8 |
| pull, g | 0.71 | 0.83 | 0.83 | 0.86 | 0.85 |
| down within 2 s of the stick | 20 | 41 | 39 | 40 | 38 |
| still up when the stick is thrown over | 95 | 50 | 61 | 65 | 67 |
| still up a second later | 76 | 14 | 25 | 30 | 41 |
| the turn back's best 0.8 s, g | 0.69 | 0.80 | 0.90 | 0.79 | 0.89 |

Medium 1 ridden again: 144 of 144 rides the same to the last digit, without the switch, with `on` and with `late`.

**A correction.** Before it was built this was told as 33 held turns down and 30 of 96 up a second after the throw. That bench ride (`legsv`) took the speed's share again on every tick, so a little over 10 m/s the free rise was soon over: harder than "straight between 10 and 11.5". Built as it was meant, it is 39 and 25.

**The feet's push** goes over 2.5 body weights in 9 of 1,152 rides with `on` or `late` and hands of 0.10 or 0.15 s (2.53 to 2.92), each time with the legs at the length of the riding stance: the wall under almost straight legs, which hold and don't drive. Today's game has the same (2.77, Big 1).

## The timing report (`report:timing`, quick, Medium 1 and Big 1, 11 waves)

The whole low turn stays as slow as it was: 46 degrees a second, today 47, the clips 100. Two reasons. Its hands push the stick 0.3, 0.6 or 1.0 s after the stand, and before 0.8 s nothing is counted as quick; for the ones at 1.0 s alone it is 49 to 53. And the turn takes 1.9 s from its first to its last degree, of which the deep lean holds 0.8. The turn at the top goes 80 degrees a second (today 73, clips 138), the board goes 5 degrees further from one tilt to the other, the body rises at 1.31 m/s (today 1.05, clips 2.96), and the nose turns down again before a fall in 8 of 66 tries (today 5). Nothing changes in standing up.

## The stability report (quick, the test wave)

`on`: six lines, five rides, all with the stick held out for good. Nothing changes without the stick, and nothing in Snap.

| ride | today | `on` | why |
| --- | --- | --- | --- |
| none:left | lasts 5 s | 4.38 s | comes 28 degrees further round (course 58 for 30) and runs out of speed 0.6 s sooner; today's ride is lost the same way right after 5 s |
| crouch:left | 4.85 s | 2.42 s | the board comes round at up to 220 degrees a second (today 104), the legs' strength is used up at 2.0 s |
| compress:left | 4.68 s | 2.22 s | the same at 280 degrees a second (today 103); lowest reserve 0.118 to 0 |
| crouch:right | 3.12 s | 2.15 s | falls at the same place in the turn (course -107, today -100), a second sooner |
| compress:right | 3.12 s | 2.45 s | the same (-109, today -94) |

Better: none:right lasts 5 s (4.63 today). The course one second after the stick is 57 for 30, 64 for 37, 43 for 16 and 32 for 15 degrees.

`late`: the same six lines, by the same causes; the rides fall 0.01 to 0.3 s after the ones of `on` (4.68, 2.43, 2.33, 2.22 and 2.50 s). Two rides straight on that fall today at 3.13 s do so at 3.43: the wait counts without quick hands too.

With the legs' limit by speed (build 1433ad8e8) both reports were ridden again: every frame of the 27 runs is the same as before (4,268 with `on`, 4,429 with `late`), so the table stands. Compress is never let go in these rides, and the limit acts on nothing else.

The rides are in `rides/`: `a-*` the turns and whole rides of six seas (build 16525b796: 1.1 s is `on11`, the legs free with the stick in the middle too), `p-*` and `v-*` the switch's parts apart (`lean`, `legs`, `legsv`: the legs held to the lean's speeds, `out`: only with the stick out), `w-*` and `x-*` whole rides of the build 57e6d1787 (without the legs' limit by speed), `f-*` the turns of the final build, and the timing report (57e6d1787 too).

## Coming up out of a quick turn (28 December, 20:03 UTC; the version in the game)

Six seas, 25 waves, each wave ridden with every hand from the same catch: R2 from 0.2 s, the stick out at 0.85 s, both let go together after 0.5 or 0.8 s (or the stick 0.05 s after R2), hands 0.10 s. How many still stand 1.5 s after letting go:

| Turn, letting go | off | on | only the deep lean | only the free legs |
| --- | --- | --- | --- | --- |
| 0.5 s, together | 25 | 21 | 21 | 24 |
| 0.5 s, the stick 0.05 s later | 25 | 18 | 21 | 23 |
| 0.8 s, together | 22 | 11 | 10 | 22 |
| 0.8 s, the stick 0.05 s later | 22 | 6 | 9 | 17 |

- **The deep lean is the main cause:** the body stands up from 50 degrees, and the balance judges it out of reach (`capture`) in 43 of the 44 falls. The free legs add to it when the stick follows a moment after R2.
- **Tried and not kept:** the free legs end as the stick comes back (21, 20, 10 and 6 in the four rows: two more in one row, one fewer in another; the legs are already on their way).
- **For the player:** with the setting on, a quick turn that ends in standing up straight should be short, about half a second.

## The independent reading before the go-in (28 December)

An agent that had not worked on it read the switch and rode it. **Off is the game before it**: 61,356 of 61,356 steps the same to the last bit (lying, paddling, getting up, standing, Snap, the front pump, coming up, lying down, falling, swimming, climbing back on; both stances, the Canyon's and the Wave Pool's surfers). `on` and `late`: no number runs out, the left is the right to 4e-11, no new force, the feet's push at most 2.4 body weights there. What it found, all cured before the go-in, each with a test:

1. After Reset in the settings the row said Off and the surfer went on with On, because "nothing said" reached the ride as "no change". Now nothing said means what the address says.
2. Turned on while the surfer lay in the water, the row did nothing for the whole next wave: it was taken up only at a new start or off the board.
3. The cause given for the gate's 7.2 was wrong (above).
4. A stick or a key already out counted as a push in one tick where the surfer is put on the wave standing (Surf School).
5. The clock of `late` went on over lying down and getting up again.
