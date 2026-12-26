# Two rules for the hand on Medium

*Claude (coordinator, surfer track), 26 December 2026, 01:43 UTC. Order 22, part B, the second step. Written and committed before the first ride that counts. Bench only: no game code, nothing in the game changes.*

## Where they come from

- **The search** ([best-hand](../best-hand/README.md)): five of Medium's ten lost waves have room for a hand that lasts two seconds longer. Its longest rides turn less far than today's hands: the nose stops at 77° in place of 97°, and after three seconds the board is 2 m/s faster.
- **Today's hands** let the stick go with the nose about 49° round; on Medium the board turns on by itself, by 43°.
- **December's surfer who keeps pace with the crest** stays up 6.8 s on Medium's 16 known waves, the best of today's 18 hands 4.5 s. That surfer has better eyes and a finer thumb than a player.

## The rules, as a player would hear them

1. **One second.** *On Medium turn at once. Push the stick all the way over for one second, then let go and leave it alone.*
2. **Stay with the wave.** *On Medium turn at once, the same way. After that keep the wave close behind you: when you run out in front of it, steer further along it; when it catches you up, steer back toward the beach.*

## Who rides

Seas nobody has ridden or looked at, for anything: **Medium 29 to 40, Big 31 to 38**. The owner's start, the owner's game (e150d832e, their address of 55 switches), regular, ten seconds from the stand. All surfers of a wave are copies of one. The bench is `turn.ts` of `claude/stand-depth` bedf275c0.

| | L2 held from the stand | R2 held from 0.2 s | the pump: L2 held, R2 in pulses from 0.3 s |
| --- | --- | --- | --- |
| **today's hand:** stick over from 0.2 s until the nose is 47° round, the nose then held there | `l2-0.2` | `r2-0.2` | `p3i-0.2` |
| **rule 1:** stick over from 0.2 s for 1.0 s, then nothing | `one-l2` | `one-r2` | `one-pump` |
| **rule 2:** the same start, then a person's eyes and thumb (`pace0.2-70-6-5e0.4p1` in `drives.ts`): aims the board's course at the one that keeps pace with the crest, 6° further along for each metre more than 4 m in front of it, 6° less for each metre closer, never over 70°. Sees everything 0.2 s late, decides every 0.4 s, knows the stick at five places (all the way, half, middle) | `pace-l2` | `pace-r2` | `pace-pump` |

Told beside them, deciding nothing: straight on; rule 1 by a player who counts badly (0.8 and 1.2 s), who has the stick over already when the surfer stands up, or who starts late (0.5 s after it), with L2; rule 2 by a quicker player (decides every 0.2 s), with L2; December's surfer with perfect eyes.

## The lines

**Down** = fallen or off the wave. **Time up** = until then, ten seconds at most. By the wave: the three stances are averaged on each wave, and the chance is a two-sided sign test over the waves that differ. Each rule for itself, against today's hand in the same stance.

**On Medium**

1. **They stay up:** down within 5 s of the stand at least **20 in 100** fewer, chance under 0.025, and not more in any of the three stances.
2. **Longer:** time up at least **1.0 s** longer, chance under 0.025.
3. **Still a ride along the wave:** at most 2 m less far along it than today's hand (on the known waves today's gets 15 m, a surfer who goes straight on 1 m).
4. **Still a turn:** the nose comes 45° round in at least 80 of 100 rides that are up for two seconds.

(0.025, because two rules are tried.)

**On Big** only rule 2 is asked, with L2 held, against L2 with today's hand, which is the tip there: down by 5 s at most 5 in 100 more; and time up at least 0.5 s longer or 5 m further along, chance under 0.05.

**Told, without a line:** the search's lead. On its known waves everybody who turns is lost where the face is flatter than 14° under the board at the stand, or the white is already there. How long the longest of all hands lasts on such waves here, and how many of Medium's waves they are.

## Beside them: from when on is a pump harmless?

Order 23's first question, measured on the same waves. Four more surfers with L2 from the stand begin the owner's pump (R2 1.0 s down, 0.3 s up) later: rule 1's stick with the pump from 2.0 or 3.0 s after the stand (`one-p2`, `one-p3`), today's hand with it from 3.0 or 4.0 s (`l2-p3`, `l2-p4`). Each rides beside the same stick with L2 alone.

Read on the waves where both are up when the pump begins: who is down three seconds later. **Harmless:** at most 5 in 100 more, and no more waves with a new fall than without one at a chance under 0.05. It changes nothing in the game. It says from when on the tip for Big need not warn about the pump any more.

## What follows

- **All four hold:** the rule becomes a tip for Medium, through the orchestration. If both hold, the short one is the tip and the other is told as what more there is.
- **1 or 2 is missed:** no tip.
- **1 and 2 hold, 3 or 4 is missed:** told as it is, "longer, but a smaller ride". No tip without the owner.
- **Big:** if it holds, a second tip for Big beside L2.

One look, with all seas in. The reader is [rule.py](rule.py), committed with this file; it refuses while a sea is missing. The hands are written out in [hands.json](hands.json), the list is made by [lists.py](lists.py). Twenty surfers a wave.

## What has been tried before

- **December's balance rounds** found about a second of stick best and two seconds bad (up after 8 s: 13 and 15 of 72 against 4 and 3 of 36), on older waves with an older balance. It never became a tip.
- **23 December, straight waves:** "no simple rhythm of the stick beats one turn let go at 45°", 62 surfers on 14 waves. That is today's hand here. Rule 1 lets go sooner: after one second the nose is only about 20° round and goes on to 60° by itself.
- **Closed and not opened by this:** the automatic held line (these are a player's hands, nothing in the game steers), the later press, the turn held on and thrown back, a smaller turn asked by the game (30° aimed at, still steered).

## What I have seen, and what I expect

Known seas, so this decides nothing. Medium 4 and 5, L2, eleven waves:

| | down by 5 s | time up | along the wave | farthest nose |
| --- | --: | --: | --: | --: |
| today's hand | 8 of 11 | 5.1 s | 18.2 m | 97° |
| one second | 0 of 11 | 7.0 s | 16.0 m | 59° |
| 0.8 s | 0 of 11 | 6.4 s | 13.4 m | 48° |
| 1.2 s | 4 of 11 | 7.0 s | 19.7 m | 73° |
| 1.5 s (four waves) | 4 of 4 | 4.0 s | 12.7 m | 109° |

The same with all three stances, on the seven waves of Medium 5 (read at 01:37 UTC; it chose the form of rule 2, whose first second is exactly rule 1's):

| | down by 5 s | time up | along the wave |
| --- | --: | --: | --: |
| today's hands | 16 of 21 | 4.9 s | 16.5 m |
| rule 1 | 1 of 21 | 7.3 s | 15.3 m |
| rule 2 | 7 of 21 | 6.7 s | 22.2 m |

On Medium 4 (four waves) I have the three stances only with a push of 1.1 s: 4 of 12 down by 5 s, today's hands 9 of 12. Several rides of rule 1 end there just after five seconds, so line 1 can miss where line 2 holds.

**The start matters:** on Medium 4 (five waves) a push of 1.1 s begun 0.4 s later stays up 3.9 s, begun at once 5.4 s. On Big a push of about a second gets 10 m less far than today's hand and brings nothing; there it isn't asked.

- **Rule 1:** lines 1 and 2 four in five, line 3 three in four, line 4 nine in ten (30 of 33 on the known waves); all together one in two.
- **Rule 2:** lines 1 and 2 three in five (after the first second a person's thumb can still throw the ride away), line 3 nine in ten, line 4 nine in ten; all together one in two. On Big one in three: with this start it has never been ridden there. Without the fixed second the same eyes had 1 of 4 waves down by 5 s on Big 4, as today's hand, and 8.0 against 6.3 s.

## What it can't show

- A player's thumb and eyes. Rule 1 needs little of either; rule 2 has them only as delays and steps.
- The game itself: the bench's surfer reads the water and doesn't push it. The two are the same for about four seconds and drift apart after that. The count at five seconds is little touched; the time up is good for the count, not for a single ride.
- What comes after: a surfer who leaves the stick alone rides on, but doesn't surf. The second turn is another question.
- The start is the owner's of today. A start further along the wave is counted elsewhere.

## Added on 26 December, 11:13 UTC, before the look: one sea is ridden again

Nineteen of the twenty seas are in and nobody has read a result. **Big 35 broke off** on its tenth wave, 4.0 s after the stand, in the ride of `pace-l2` (rule 2 with L2).

- **The fault is the test hand's, not the game's.** Rule 2 asks every 0.4 s how far the crest is behind the board. On that wave the crest wasn't to be seen at the one moment the hand looks at. The hand then gave the game a stick that isn't a number, which no real stick does.
- **The correction** (`drives.ts` on `claude/stand-depth` 33e413227): a hand that doesn't see the crest at that moment leaves the thumb where it is until it decides again. Nothing else is changed: no line, no hand, no sea.
- **Big 35 is ridden again as a whole with it.** All that was ridden before the break has to come out the same to the last digit, and the tenth wave has to get past 4.0 s. If not, the cause is another one and the look waits.
- **The other nineteen stay as they are.** A stick that isn't a number would show as an empty value in eight stored rows in a row. There is none in their 172,058 rows.
