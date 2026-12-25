# L2 alone in the first turn on Big, and the pump after it

*Claude (coordinator, surfer track), 25 December 2026, 19:49 UTC. Order 22, part A, of the orchestration (19:50 UTC). Written and committed before the first of these rides. Bench only, no game code.*

## The question

[pump-timing](../pump-timing/README.md) found, after the fact: on Big the pump loses over twice as many surfers in and after the first turn as L2 alone. The tip would be: *on Big hold L2 and leave R2 alone until the first turn is done, then pump.* Its first half was never registered, its second half never ridden.

1. Does the first half hold on waves nobody has looked at?
2. Does the pump after the turn keep what L2 alone gains?
3. Does it bring speed or time up over L2 alone?

## What rides

- **Water:** twelve fresh Big seas, seeds 19 to 30, 11 periods each, the owner's start, one surfer a wave. No Big sea above 18 is among the stored rides or in the other computer's list. Twelve should give about 40 waves; if a surfer stands on fewer than 30, seeds 31, 32 and so on follow until there are 30, before anything else is read.
- **Game:** the owner's, `claude/ride-look-legs` e150d832e, with their address of 55 switches as it is (the rise as one path is in it).
- **The stick** goes over toward the wave at **0.2, 1.0 or 1.3 s** after the stand and first comes back to the middle with the nose 47° round. From there the test hand steers as in every count of orders 15 to 21: toward the wave under 47°, away from it over 67°.
- **Watched** for 8 s after the stand. All hands of a wave are copies of the same surfer, made at the pop-up.

| Hand | L2 | R2 |
| --- | --- | --- |
| **L2 alone** | from the stand on | never |
| **The pump all the way** | from the stand on | from 0.3 s: 0.9 s on, then 0.3 s off and 1.0 s on, and so on (`p3i`, the owner's pump of orders 11 to 21) |
| **The pump after the turn** | from the stand on | from the end of the first turn: 1.0 s on, 0.3 s off, and so on |
| *told only: the pump from the let-go* | from the stand on | the same, but from the moment the stick goes back to the middle |
| *told only: R2 alone* | never | from 0.2 s on |

**The end of the first turn, as a player sees it:** the nose has come round, so the stick goes back to the middle, *and the surfer stands upright again* (the body within 15° of straight). On seas already counted the stick goes back 1.95 s after it went over, with the body still leaning 39°, and the body is upright 0.7 s later. With the pump the weight on the feet swings twice as far as with L2 alone while the body leans over 25°, and the extra falls come just then. So the let-go itself is too early by what is known; it rides beside it and decides nothing.

A surfer who never gets that far is the same ride with L2 alone and with the pump after the turn.

## The lines

**Down** = fallen or off the wave. **Time up** = until then, 8 s at most. Everything by the wave: a hand's three sticks are averaged on each wave, and the chance is a two-sided sign test over the waves that differ.

1. **The first half.** Down within 5 s of the stand, L2 alone against the pump all the way: at least **10 in 100** fewer, chance under **0.05**, and fewer at each of the three sticks. First turns finished (45° round, still up half a second later) at most 3 in 100 fewer; the nose one second after the stick at most 3° less far round.
2. **The pump after the turn keeps it.** Down within 5 s: at most **5 in 100** more than with L2 alone, and at least 10 in 100 fewer than with the pump all the way (chance under 0.05). Time up: at most **0.2 s** shorter than with L2 alone.
3. **It brings something.** Against L2 alone, one of two, each with a chance under 0.025: time up at least **0.3 s** longer; or at least **0.3 m/s** more over the ground in the two seconds after the end of the turn (surfers up for these two seconds with both hands).

**What follows**

- **All three hold:** the whole tip.
- **1 and 2 hold, 3 is missed:** the tip is its first half. Pumping after the turn does no harm and brings nothing that shows here, and that is said with it.
- **1 holds, 2 is missed:** the tip is its first half, with "and don't start to pump right after it either".
- **1 is missed:** no tip. What the owner has been told of the first half is taken back.

One look, with all the seas in. The reader is [after.py](after.py), committed with this file.

**The program:** `first-turn-new-waves/turn.ts` on `claude/stand-depth` 6213db813, built with the source of e150d832e. On Big sea 1, which is known, it rides 21 old hands the same as the stored rides in every number, and the new hands press R2 as ordered.

**Seen before the first counted ride (20:12 UTC):** that test sea, three waves. The pump after the turn was down 0.5 s sooner than L2 alone on all three, and 0.3 m/s slower after the turn. The lines above were written before it and stay as they are; what I expected is below as I wrote it, and after the test I no longer expect line 2 to hold.

## What I expect

- **Line 1: nine in ten.** On the older seas it was 24 against 54 in 100.
- **Line 2: two in three.** After the turn the body is upright, so a swing of the weight has less to tip over. But the board is slowing, and that is where the other half of the falls is.
- **Line 3: one in five.** In the stored rides every pumping hand is slower two seconds after the stick, on both sizes.

## What it can't show

- **A pump played by hand.** These pulses are even and hard.
- **What the steering does.** After the turn the test hand throws the stick back once the nose is past 67°, about 0.4 s after the let-go. A player who straightens more gently may have more use of the pump.
- **Medium.** There the first half makes no difference to the falls.
