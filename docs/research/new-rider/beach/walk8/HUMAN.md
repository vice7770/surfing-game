# A more human beach walk (walk round 8)

The owner, 25 Dec 2026: "improve the walk on the beach, to a more human walk. Get videos as reference."

Switch it on with `?beachWalk=run&walkGait=human`. `today`, `ref` and `smooth` are as they were. The legs and feet are
`smooth`'s; the upper body is new. It fades out toward the jog and the run.

`before-after.webm` shows the same surfer twice: today's walk (`smooth`) on the left, the new one on the right, from the
side and from the game's camera. `before-after.jpg` is a still sheet of the same.

## What changed and why

Every figure is in `WALK_HUMAN_TUNING` (`src/scene/walkGaitRef.ts`); the motion is in `src/scene/BeachHumanWalk.ts`.
Clips: **[B]** `../walk-ref/2026-12-26-surfers-walking-with-a-board.md`, **[F]**
`../walk-ref/2026-12-26-free-walk-man-and-woman.md`. "Now" is at 1.35 m/s.

| | Footage says | Before (`smooth`) | Now |
|---|---|---|---|
| Free hand | palm to the thigh and a little back, fingers loosely curled [B, F] | a handshake held out: thumb up, fingers fanned sideways | palm 25 deg back from the thigh hanging, 50 in front; each finger curled a little more than the last |
| Free arm | 16-25 deg ahead at a stroll, back to about hanging, then waits about 40 % of the stride [B] 1045; the walk lies between that and [F] | an even swing, 27 deg ahead and 32 back | 28 ahead, 10 back, then waits about 40 % of the stride |
| Elbow | closes in front, opens behind [B] 1045 | 29 deg in front, 9 behind | 38 in front, 11 behind |
| Board, nose | 13-17 deg down as the board-side heel lands, 0-3 as the other lands [B] 1045 | still, 3 deg down | 16 down and 1 down, never up |
| Board, sideways | about 8 deg peak to peak (4-14), a little after the chest, the nose short of the body's middle [B] 1100, 1002 | 10 deg; the nose crossed the middle by up to 9 cm | 8 deg; the nose stays 3 cm (woman) to 8 cm (man) short of the middle |
| Shoulders | about 8 deg either way, the board side 0-6 deg higher [F] man, [B] | 5 deg, level | 8 deg, 0-4 deg higher |
| Head | long looks of 2.8 and 4.5 s, 50-80 deg, no nod [B] | straight ahead | up to 52 deg at the sea or along the beach for 2.6-4.8 s, level; first into a turn |
| Strides | arm 16, 18, 25 deg and board 13, 15, 17 on three strides [B] 1045 | all the same | arm and board differ by fixed lists of 7 and 5 strides |

- The hand holds the rail 4 % of the board's length nearer the tail than before: right under the shoulder. With the old
  grip the women's arms could not reach the rail as the board rocks (the hand missed it by up to 4 mm and the elbow
  snapped straight).
- The looks go to the sea if it is beside the walker, else along the beach. The terrain may say where the sea is (`sea`,
  a heading); without that it is the Canyon's (toward -Z). Nothing is random: two walks with the same stick are the same.
- The head turns 52 deg at most, less than the footage's 80: the eyes do not turn with it.

## Not done

- **The legs are not calmer.** The steps are still 120-122 a minute at 1.35 m/s (the footage: about 111 at 1.55 m/s). Tried
  for the men at 113 with longer steps: the steady walk got smoother (hips' jerk 207 against 283), but stopping and
  going over to a jog got rougher (the worst jolt at a stop 1.9 to 3.9 on surfer4), so it was taken out. The women's landing shin
  snaps below about 118.
- **The toes do not bend at toe-off.** As the foot leaves, it stands on straight toes; in the footage they stay flat on
  the sand and bend. The heel lands toes up and the foot skims, as in the footage.
- **The time of the steps is even.** Varying it by 1.5 % broke the smoothness lines.
- The looks are seen in the footage of strolls; how often one looks (every 2.4 to 6 s of walking) is a guess.

## How to repeat the pictures

From the repository's root (`$D` a folder outside it):

```
OUT=$D npx vite build --config docs/research/new-rider/beach/walk8/sheet.config.mjs
node docs/research/new-rider/beach/walk8/sheet.mjs $D out.jpg "surfers=new&bodies=surfer4,surfer1&gaits=smooth,human&scene=events&views=side,front,his%20camera"
node docs/research/new-rider/beach/walk8/sheet.mjs $D out.webm "surfers=new&bodies=surfer4&gaits=smooth,human&scene=film&seconds=8"
```

Other scenes and views (`look`, `hand`, `head`, `board`, `feet`) are listed at the top of `../walk5/walk-sheet.ts`. The film is
encoded picture by picture (`webm.ts`), not recorded with `MediaRecorder`, so it runs at 30 pictures a second in real time
however slowly the machine drew it.
