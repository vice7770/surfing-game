# The surfer sees the wave coming: tried on the Canyon, and closed there

*The builder (Claude Opus 5.6), 2026-12-23, for the orchestration's order 14. What I expected and the lines were written down before any ride (`REGISTRATION.md`). Everything here is dev only: no file of the game is changed, and no switch was built.*

**The rule.** The balance takes "square to the water 0.3 s from now, where the board is about to be" for its upright, in what it senses and in what it is asked. On the steep test face it stood the board up past 60 degrees in 186 of 2,160 rides, where today's surfer never does (`claude/vertical-turn`, Step 2, C).

**The answer.** On the Canyon's ordinary waves it doesn't help, even with perfect eyes.
1. **A surfer who keeps steering by the wave falls more with it:** up at 5 s 43 -> 22 of 80, at 8 s 21 -> 9. None of the eight waves is for it, five are against it.
2. **A surfer who turns once and lets the stick go lasts longer on Medium, and pays for it with the turn:** the board turns down the face, 21 degrees at 4 s and 28 at 5 s.
3. **At half strength** about as many surfers are up as today (43 -> 42 at 5 s, 21 -> 19 at 8 s), and the nose still goes back 14 degrees at 5 s.

So step B, the switch, wasn't built. The rule goes on only for the very steep part of the reef ([what it would need there](#what-a-surfer-on-the-very-steep-part-would-need-from-this-rule)).

## How it was tried

- **The sea:** Big sea 1 and Medium sea 1 of the stability report, every wave that carries a surfer (five and three), with the owner's whole address (`address.txt`, 47 switches). Each sea was run once and every step of it kept (`tools/seaRecord.ts`). All arms of a wave ride the same water.
- **It is the same ride:** 16 of 16 of today's surfers on the recording rode as they did live, in every field of 5,379 rows (`tools/same.py`). No surfer left the recorded water.
- **Perfect eyes:** the rule reads the same recording 18 steps, 0.3 s, further on. It is the most the idea can give.
- **`wall`:** from 10 degrees of water on, all of it at 25. **`quick`,** which acts only on water that gets 6 to 18 degrees steeper within 0.3 s, wasn't ridden here. The surfer track had counted that it would have nothing to do ([COUNT-BEFORE.md](COUNT-BEFORE.md)).
- **The hands,** both sides, to 8 s after the stand: the report's (Compress, Crouch, Snap and no stance with one second of stick; Compress with two turns and with none), and a surfer who keeps steering by the wave with Compress held, by five rules for the stick (`tools/arms-patch.ts`), the same in both arms.

## `wall` against today

A ride counts as longer or shorter from 0.25 s on. A wave is for or against by the balance of its rides.

| | Pairs | Longer / shorter | Waves for / against | Up at 5 s | Up at 8 s |
| --- | --- | --- | --- | --- | --- |
| **Keeps steering, Medium** | 30 | 4 / 18 | 0 / 2 of 3 | 16 -> 6 | 8 -> 2 |
| **Keeps steering, Big** | 50 | 6 / 15 | 0 / 3 of 5 | 27 -> 16 | 13 -> 7 |
| The report's stick, Medium | 36 | 9 / 2 | 2 / 0 of 3 | 20 -> 20 | 2 -> 6 |
| The report's stick, Big | 60 | 2 / 4 | 1 / 2 of 5 | 30 -> 29 | 6 -> 6 |

| The nose, `wall` less today (pairs in which both still stand) | 1 to 3 s | 4 s | 5 s |
| --- | --- | --- | --- |
| Keeps steering, Medium | within 0.9° | **−2.8°** (20) | −15.4° (4) |
| Keeps steering, Big | 0.0° | **−2.1°** (29) | −19.2° (14) |
| One turn in Compress, Medium | within 0.9° | **−21.5°** (5) | **−27.6°** (4) |
| One turn in Compress, Big | 0.0° | 0.0° (6) | 0.0° (6) |
| No stick, both | within 0.6° | within 0.2° | within 1.9° |

| The lines of `REGISTRATION.md` | |
| --- | --- |
| At least twice as many Compress turns longer as shorter | **Missed:** 14 longer, 36 shorter |
| More waves for it than against it, on Big and on Medium | **Missed** with the surfer who steers |
| The nose within 1 degree at 2 and 3 s, and at 4 and 5 s | Met to 3 s, **missed** after |
| With no stick the nose within 2 degrees | Met: the board points down the face, so nothing lies across it |

- **Where it has something to do.** The water is tilted more than 10 degrees across the board for 0.92 s of a ride with the surfer who steers (54 of 80 rides have any), and for 0.30 s with the report's stick. So the surfer who steers does meet it, and there it does harm.
- **What the gain on Medium is.** Compress, one turn: 4 of 6 rides longer, none shorter. The board turns down the face, goes from 5 to 9 m/s and rides on to the beach. Today's stays along the wave, slows under 2 m/s and falls. `?faceTrim` (3.5r) turned the board down the face in the same way, and it was closed for that.
- **`quick` would have had nothing to do for the surfer who steers either.** With him the water gets more than 6 degrees steeper in 0.3 s in 2.1 % of the frames. The rule would be past a twentieth of its strength in 0.6 % of them.

## Why he falls

In 29 of the 33 shortened rides the body goes over toward the beach. The rule comes in at 3.4 s, at 6.5 m/s through the water, and moves upright by 14 degrees (the middle of each). The body doesn't stop there: it goes on to 70 degrees, the bound. Three of them, today | with `wall`, every one of them today's surfer up at 8 s:

| Medium wave 6, right, down at 4.38 s | 3.6 s | 3.8 s | 3.9 s | 4.0 s | 4.1 s | 4.3 s |
| --- | --- | --- | --- | --- | --- | --- |
| body's lean, + toward the beach | −7 \| −5 | −4 \| 5 | −2 \| 16 | 1 \| 30 | 5 \| 46 | 11 \| 67 |
| upright moved by | 3 | 9 | 13 | 13 | 14 | 9 |
| water across the board | 10 \| 10 | 12 \| 13 | 13 \| 15 | 14 \| 16 | 16 \| 17 | 16 \| 12 |

| Medium wave 10, right, down at 4.20 s | 3.5 s | 3.6 s | 3.7 s | 3.8 s | 3.9 s | 4.1 s |
| --- | --- | --- | --- | --- | --- | --- |
| body's lean | −6 \| −5 | −3 \| 1 | 0 \| 10 | 7 \| 24 | 16 \| 39 | 27 \| 64 |
| upright moved by | 3 | 7 | 11 | 12 | 14 | 9 |
| water across the board | 10 \| 9 | 11 \| 11 | 13 \| 13 | 15 \| 15 | 16 \| 16 | 16 \| 13 |

| Big wave 9, right, still at 6.5 m/s, down at 4.43 s | 3.9 s | 4.0 s | 4.1 s | 4.2 s | 4.3 s | 4.4 s |
| --- | --- | --- | --- | --- | --- | --- |
| body's lean | −7 \| −6 | −5 \| −2 | −2 \| 8 | 4 \| 25 | 13 \| 46 | 22 \| 67 |
| upright moved by | 3 | 8 | 15 | 20 | 20 | 21 |
| water across the board | 9 \| 9 | 10 \| 11 | 12 \| 13 | 14 \| 16 | 17 \| 18 | 19 \| 19 |

All three ride `line0.8-50-4`. Today's surfer also comes over toward the beach as the face arrives, but only to 11 to 29 degrees in these moments, and rides on.

## Is it the idea, or the way it is put on?

The rule also tells the balance how fast upright moves. So the same 80 steering rides were ridden twice more: with the place of upright and not its pace, and with everything at half strength.

| 80 pairs, eight waves | Longer / shorter | Waves for / against | Up at 5 s | Up at 8 s | Nose at 4 s / 5 s | Shortened rides that end toward the beach |
| --- | --- | --- | --- | --- | --- | --- |
| `wall` | 10 / 33 | 0 / 5 | 43 -> 22 | 21 -> 9 | −2.5° / −16.7° | 29 of 33 |
| the place alone | 7 / 22 | 0 / 5 | 43 -> 31 | 21 -> 13 | −0.4° / −16.2° | 20 of 22 |
| half strength | 15 / 11 | 3 / 1 | 43 -> 42 | 21 -> 19 | −1.7° / −13.7° | 11 of 11 |

- **The pace makes it worse and isn't the cause.** Without it a third fewer rides are lost, and still three times as many as are won.
- **Half of it does half the harm and no good that counts.** As many surfers are up as today, and the nose goes back all the same.
- **So on these waves it is the idea.** The more of it, the more surfers go over the front of the face.

These two were added after the result, as a question of why. They have no line of their own.

## What a surfer on the very steep part would need from this rule

Inferred, from these rides and from `claude/vertical-turn`; nothing here has ridden the steep part. There the board has to stand up with the wall, and this rule is what does it. But it needs a second half: **something that stops the body at the new upright.** On the Canyon the body goes 50 degrees past it in under half a second, and on the test face the lean also ran to the same bound of 70 degrees just after the board stood up. So the first thing to look at there is whether that is the same
fault. The rule should come in by `quick`, which leaves ordinary faces alone, and never by `wall`. It should tell the place of upright and not its pace, or be tried both ways. It should act only while the stick asks for the way up, because with the stick let go it turns the board down the face. And it should be tried by the board's speed: here it came in at 6.5 m/s in the middle, on the test face the board reached the foot at 7 to 11.

## The bench, for another surface

`know(rider, board, water, later, how)` in `tools/know.ts` puts the rule on a surfer of the game. `water` is the surface under the board and `later()` the same surface 0.3 s on. Each needs only `sampleAt`, so a strip that is worked out can stand in for the sea. `quick` is in it as `{ from: 6, full: 18, rise: true }`.

```
env MODE=organic SWELL=big SEED=1 REC=<folder> SCRIPTS=compress:left:plain:off ...              keep a sea (about 25 minutes, 12 to 22 GB)
env MODE=organic SWELL=big SEED=1 SEA=<folder> WAVES=6,9 SCRIPTS=compress:left:line0.8-50-4:off,compress:left:line0.8-50-4:wall ...      ride it (100 rides in about 6 minutes)
tools/table.py off wall <rows> ...     every pair counted          tools/trace.py     two surfers side by side
tools/why.py wall <rows> ...           how the lost rides end       tools/same.py      recorded against live
```

A sea that is only warm-started and given another's state is **not** the same sea: the held break isn't handed over, and the heights part by up to 1 m within 30 s. Record it, or spin both up.

## Limits

- Two seas, eight waves. Seas 2 and 3 of each size weren't ridden: the orchestration closed it on these.
- Rides on one wave aren't independent, and the five stick rules of the steering surfer are near relatives. Count the waves.
- The nose at 5 s rests on few pairs (4 to 18), because so many surfers are down by then.
- The report's quick set on the test wave wasn't ridden with the rule. `quick` was only worked out beside the rides, never ridden here.
- The surfer who steers is a rule for the stick, not the owner's hands.
