# The surfer moves like the surfers in the owner's clips: design

23 December 2026. Claude (Opus 5.6), coordinator. The owner's words, 10:53 and 11:52 UTC:

> "I would also like from the videos i shared for you to start using, making the surfer have real movements. Should map videos movements that map to the game movements and give me fluidity and human movements instead of the stiff robotic stances"

> "I want you to go over videos details and see if you can replicate them in game. If so map those movements and I want the movements in game to much the surfers movement. If it is too costly I will give new videos"

**The second message is the go.** Only the drawn body changes. The ride stays the same to the bit. Everything stands behind `?bodyMoves=clips`, off until the owner has seen it.

## What is wrong today ([TODAY.md](../../research/new-rider/human-movement/TODAY.md))

1. The resting rear hand counts as reaching down 99 % of the time, so `bendToReach` pulls the trunk 36° back over the tail. The ride's own body leans 8 to 14°.
2. In a turn the trunk swings from 27° back to 30° forward in 0.15 s, before the board rolls.
3. The arms are locked by the same rule: no relaxed arm, no swing, and the raised rear arm is never drawn.
4. Going down and coming up is one movement. Holds are still pictures.

With only the reach rule taken out, the same ride looks much more human: front hand low and forward, rear hand at the hip, the trunk folding step by step. That is step 1a.

## The design

1. **Two sources.** From the ride: feet, board, the hips' height and place, the lean of the whole body. From the clips: the trunk's fold and twist, the shoulders, the head, both arms; later a small slide of the hips and the way the knees point.
2. **A movement is a table of parts.** For each part: when it starts after its cause, how long it takes, where it goes, and how it comes back. In, hold, out. The first numbers are in [TIMING.md](../../research/new-rider/human-movement/TIMING.md); the poses come from the clips, traced picture by picture (`poses/`, being made beside this).
3. **Every part has its own clock.** It starts from where it is, with the speed it has, and comes to rest at its goal. A new button in the middle never makes a jump. The length grows with the way: 0.3 s for a fold of 27°, 0.7 s for 50°, 1 s for 70°.
4. **Nothing moves without a cause the player can see:** a button, the stick, the board, the wave, the balance. No random motion (the owner took that out in October).
5. **The ride sets the size.** Half a stick is half a fold; a shallow crouch folds less. Mirrored for the other side and for goofy.
6. **Holding:** after the arrival one slow drift of over a second, hands most, hips least, no part turning back; then stillness until the ride changes.
7. **Limits:** joints and reach as today; no hand through the board, a leg or the trunk; a hand on the water only where the water is.

Rules that give way while the switch is on: `bendToReach` for a resting hand (it stays for a hand that really touches water or rail), the straight ramp of `leanIn` and `keepLeanLine`, and the hand at the knee as the only free arm (`freeArm`).

**Two other ways, not taken.** Smoothing today's stances: softer, but still one piece. Playing fixed recordings: they can't follow the wave and the buttons.

## The map: from the clip to the button

| In the game | Copied from clip | Good enough? |
| --- | --- | --- |
| R2 or L2 pressed and let go | 43 and 42 | yes, two readers |
| Stick toward the wave (bottom turn), and standing up out of it | 35 and 42 | yes, two readers |
| Stick back at the top (top turn) | 39 | yes |
| Stick away from the wave (cutback, with the look back) | 40 | yes; order sure, seconds less |
| Standing up | 35, 45 | yes |
| Pump: L2 held, R2 pulsed | 43 | yes |
| Back foot (X) and Snap | 41, 49 | yes; 41's speed is not known |
| Holding a stance | 7, 16 | arms yes; a long low crouch is missing |
| Weight forward and back | 10 | direction yes, size no |
| Hand in the water, hand on the rail | 35 | yes |
| Losing the balance and catching it | 40, 38 | weak: no clear save |

New clips would help with three things: a turn with the back to the wave, a wobble that is saved, a low crouch held for some seconds. From the side, whole body in the picture, no cuts.

## Steps, each with a film

1. **1a** the upper body and arms freed; **1b** parts with their own clocks; **1c** down and up; **1d** the start of a turn on both sides, and standing up out of it.
2. The traced poses in place of the first numbers; standing up, top turn, cutback, the back foot, the pump.
3. Holding, saving the balance, weight forward and back, the hand in the water.

**The film:** the clip's surfer as a drawn stick figure, our surfer, and today's surfer, at the same moment, at full and at quarter speed. No clip pictures in the repository.

## Passed when

- **The ride:** the 48 rides of TODAY.md with the switch on and off: every stored number equal.
- **The movement,** measured on the drawn bones with the same tools: each part starts within 0.05 s of its table, its size within 10° or 8 % of body height.
- **No faults:** no joint past its limit, no hand through a body part, no jump between two pictures; list the fastest speed of trunk, head and hands beside the clips'.
- **Time:** at most 0.1 ms a surfer more.
- **The owner's eye** on the film, then in the game.

## One measure for clip and game

Clip poses use the measures of `tools/analyse-parts.mjs` and `draw-rides.ts`, so both can be laid over each other: angles against the world's upright in the board's levelled heading frame (toward the nose, toward the toes); places on the board from the middle of the feet, divided by body height; turns against the board's nose. One file a movement: `poses/<movement>-clip<number>.json`, with a sureness for every part in every picture.
