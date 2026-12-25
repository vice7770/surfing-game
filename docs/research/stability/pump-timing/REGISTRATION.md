# The pump's timing: does the first turn hold better while R2 is let go?

*Claude (coordinator, surfer track), 25 December 2026, 14:22 UTC. Asked for by the orchestration at 14:20 UTC. Written and committed before the first of these rides. Bench only: a pass gives the player a tip about when to turn. Nothing in the game changes.*

## Where the question comes from

The pump is L2 held from the stand with R2 pulsed on top. In the count of the later sticks (`one-rise`, nine Big seas, 36 waves) one rhythm rode: R2 from 0.3 to 1.2 s after the stand, again from 1.5 s, 1 s of every 1.3. Down within 4 s of the stick, in the game of 24 December:

| The stick goes over | Down, of 72 |
| --- | --: |
| 1.1 and 1.2 s: R2 held, let go 0 to 0.1 s later | 57 |
| 1.3 and 1.4 s: R2 let go 0.1 to 0.2 s before | **33** |
| 1.5 and 1.6 s: R2 pressed again 0 to 0.1 s before | 58 |

By the wave both differences are beyond chance. With L2 alone there is no such dip. But:

- **It was found after the fact,** in a table made for another question.
- **One rhythm can't tell R2 from the clock.** "R2 let go" and "1.3 to 1.4 s after the stand" were the same rides.
- **The slow pump** (each press over 0.2 s) shows it only in part.
- **Held isn't always bad:** with the stick at 1.0 s, 0.2 s before R2 is let go, 18 of 36 are down.

## What rides

The same stick on both sides. Only R2's pulses are moved, so that the stick falls into another moment of the beat.

- **Water:** nine fresh Big seas, seeds 10 to 18, 11 periods each, the owner's start, one surfer a wave. No ride of the finding was on them. Every hand of a wave is a copy of the same surfer, made at the pop-up.
- **Game:** the owner's of 25 December, 12:50 UTC (0e655c22f, 54 switches, new foam). What rides is the join written down for order 18 ([build and address](../first-turn-close/REGISTRATION.md)); with `standRise=gentle` it is that game.
- **Hands:** L2 from the stand, R2 on top from 0.3 s. Full stick toward the wave at 1.3, 1.5 or 1.7 s after the stand, until the nose is 47 degrees round, then steered as in every count of orders 15 to 18.
- **Watched** for 5.8 s after the stand.

| Beat | R2 let go at the stick | R2 held at the stick |
| --- | --- | --- |
| **a**: 1.0 s on, 0.3 s off | let go 0.1 and 0.2 s before | pressed again 0.1 and 0.3 s before; let go 0.1, 0.3 and 0.5 s after |
| **b**: 0.5 s on, 0.5 s off | let go 0.1, 0.25 and 0.4 s before | pressed again 0.1, 0.2 and 0.3 s before |

That is 13 hands at each of three sticks, 39 in all. R2 is always pressed first at 0.3 s; the moment it is first let go sets everything after it.

**The new rise as a second arm:** beat a, let go 0.1 and 0.2 s before, pressed again 0.1 s before, let go 0.1 and 0.3 s after, at the three sticks (15 hands).

**Told only:** beat a with every press and release over 0.2 s (**c**: let go begun 0.1 and 0.2 s before; pressed 0.1 s before; let go 0.1 and 0.3 s after); R2 held from 0.3 s to the end; R2 let go 0.1 s before the stick and never pressed again.

The program is `turn.ts` on `claude/stand-depth` 02857e8b7 with the fields `gap`, `off` and `on`; the reader is [pulse.py](pulse.py). Both were written before the first ride. The program was tried on a wave ridden before (Big sea 2, wave 4): the four hands that ask for an old rhythm come out as stored in every number, and in the other ten R2 moves as named.

## The lines

**Down** means fallen or off the wave within 4 s of the stick. For each wave: the share of its hands that go down, let go against held. Inside a beat every hand counts the same, and the two beats count half each.

1. **It is there, and big enough to be worth a tip.** Over all waves at least **10 in 100** fewer are down with R2 let go than with R2 held, and by the wave it is under 0.05 (sign test over the waves on which the two shares differ, two-sided).
2. **It is R2 and not one beat or one moment.** With R2 let go the share is lower in beat a alone, in beat b alone, and at 1.3, 1.5 and 1.7 s alone.
3. **It isn't paid for with the turn.** Finished first turns (the nose 45 degrees round from where it stood at the stick, the surfer still up half a second later) are at most 3 in 100 fewer; and one second after the stick the nose is at most 3 degrees less far round (middle wave, surfers who are up then).
4. **The new rise:** with R2 let go the share is lower there too. If not, the tip is told for today's game only.

**What follows**

- **1, 2 and 3 hold:** it is a tip for the owner on Big, and Medium rides on seas 10 to 18 with the same lines. If Medium misses, the tip is told for Big only.
- **1 or 2 is missed:** no tip, and it is closed.
- **Only 3 is missed:** it is told with its price, and it is no tip.
- **One look:** the lines are read once, with all nine seas in. If the other computer stops before that, the rest ride here.
- If it holds, the next question is why the start of a turn needs the legs free. No design before that is known.

## Told beside it

The share down for every moment of the beat, for each beat and stick; beat c; R2 held all the way and R2 left off; the speed and the lowest balance bar after the stick; the weight on the feet in the second after the stick.

## What I expect

- **Line 1: two chances in three.** From the old rides I expect about 45 in 100 down with R2 let go and 70 with R2 held in beat a, and less of a difference in beat b.
- **Line 2, once line 1 holds: one in two.** Beat b's short press gives the legs little time, so its two sides may be close.
- **Line 3: three in four.** In the old rides more turns were finished with R2 let go at the stick (57 of 72 at 1.3 and 1.4 s) than with it held (29 of 72 at 1.1 and 1.2 s). How far round the nose is after one second I haven't looked at.
- **Why it might be so** [a guess]: a press takes the weight off the feet for up to 0.3 s. If that falls into the catch of the lean, 0.4 to 0.8 s after the stick, the board can't be held. Then R2 pressed again 0.1 to 0.4 s after the stick should be the worst moment, in both beats. The old rides say so for 0.3 to 0.4 s and against it for 0.1 to 0.2 s.

## What it can't show

- **The owner's own rhythm.** Nobody has recorded the pump played by hand. A trigger is neither as sudden nor as even as these pulses.
- **Turns the other way, turns back,** and waves the surfer has already ridden for longer.

## 16:00 UTC, 25 December: the new rise decides. No sea has ridden

The owner said yes to the new rise at 15:31 UTC, so the next version of the game has it (`standRise=path`). A tip about when to turn has to hold in the game they are going to play. The two arms change places before the first ride. The numbers in the lines stay.

- **The arm that decides: the new rise,** beats a and b, all 39 hands. Lines 1, 2 and 3 are read there and nowhere else.
- **Told only, with the new rise:** beat c, R2 held to the end, R2 let go and never pressed again.
- **Told only, with the rise before (`standRise=gentle`):** the 15 hands of beat a that the new rise had until now. **Line 4 falls away.** They only say whether the find belongs to the pump or to that rise.
- **The rest is as above:** the same program and address, the same nine seas, 76 hands a wave, 5.8 s, one look with all nine in. Medium rides next if lines 1 to 3 hold, with the same arms.
- **The game:** the next version is `claude/next-build` 02d670c8e. Its surfer and its sea are those of the program that rides here: between the two sources no line of `src/physics` differs, and in `src/wave` only the board's spray. The orchestration's comparison rides are the same to the byte (`standRise=gentle`). Its own check rides of Big sea 1 share hands with this program, and I compare the two in every number before the lines are read.
- **If the new rise shows no difference between R2 let go and R2 held** (line 1 or 2 missed), there is no tip and the question is closed. That holds whatever the rise before shows in its 15 hands: the owner no longer plays it. (Added at 16:11 UTC, still before the first ride.)
- **If the new rise doesn't come into the game after all,** there is no tip from these seas.
- **What I expect now:** line 1 two chances in three, as before. In the old rides with the new rise 35 of 72 are down with the stick just after R2 is let go, 51 with R2 held and 52 just after it is pressed again (the rise before: 33, 57 and 58). The gap is a little smaller, and beat b has never ridden.
- **The reader** ([pulse.py](pulse.py)) is changed to match and was tried on made-up seas. When only the rise before shows the find, it says no tip.

## 17:31 UTC, 25 December: laid side by side with the new game. No pump sea is read yet

The program of these seas and the new game's own check ride (`claude/next-build` 02d670c8e) were laid side by side on Big sea 1, as said above.

- **Same rides:** the five hands both have (straight on, R2 alone with the stick at 1.0 s, L2 with the new rise and the stick at 0.2 s, the pump with R2 pressed in one go from 0.3 s and the stick at 1.0 s, with each rise), 29 rides, 2,433 lines of numbers.
- **Every number is the same,** and neither side has a line the other lacks. What these seas show holds for the surfer and the sea of the next version.
- **The comparison can tell two waters apart:** beside the stored rides with the older push of the white water (before `rollerToe=stage`) 363 of the 1,080 lines of the first turn differ, beside the new game none.

## 19:19 UTC, 25 December: read

All nine seas in, one look with [pulse.py](pulse.py) as committed at d91760e08. Line 1 is missed (6.5 in 100 fewer, 10 asked), lines 2 and 3 hold: no tip, closed. The result and what stands beside it: [README.md](README.md).
