# A more human beach walk (walk rounds 8 and 9)

The owner, 25 Dec 2026: "improve the walk on the beach, to a more human walk. Get videos as reference."

Switch it on with `?beachWalk=run&walkGait=human`. `today`, `ref` and `smooth` are as they were. Round 8 gave it a
person's upper body; round 9 its feet: the toes bend, and both feet turn out. The steps are still `smooth`'s. It fades out
toward the jog and the run.

`before-after.webm` shows the same surfer twice: today's walk (`smooth`) on the left, the new one on the right, from the
side and from the game's camera. `before-after.jpg` is a still sheet of the same.

## What changed and why

Every figure is in `WALK_HUMAN_TUNING` (`src/scene/walkGaitRef.ts`); the motion is in `src/scene/BeachHumanWalk.ts`, the
feet's in `BeachRunRig.bendToes` and `BeachRunStepper.ankleAt`.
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
| Toes, pushing off | flat on the sand while the heel rises, bent 50-70 deg at toe-off [F] man | straight: they went down with the foot, 27 to 40 mm into the sand | flat on the sand, bent 54 deg at toe-off (48 at 0.94 m/s, 16 at 0.45) |
| Toes, in the air | a little curled behind [B] 7445, up again by the landing [F] | straight | 4 deg down behind (7 at 0.45 m/s), 5 up as the heel lands |
| Feet | out 12 +-8 deg (man), 8 +-8 (woman A) [F]; 10 or less with a board [B] | 2 to 3 deg inward (today's men 1 out) | about 7 out on the men (today's 11), 6 on the women; the prints too |
| Strides | arm 16, 18, 25 deg and board 13, 15, 17 on three strides [B] 1045 | all the same | arm and board differ by fixed lists of 7 and 5 strides |

- The hand holds the rail 4 % of the board's length nearer the tail than before: right under the shoulder. With the old
  grip the women's arms could not reach the rail as the board rocks (the hand missed it by up to 4 mm and the elbow
  snapped straight).
- The looks go to the sea if it is beside the walker, else along the beach. The terrain may say where the sea is (`sea`,
  a heading); without that it is the Canyon's (toward -Z). Nothing is random: two walks with the same stick are the same.
- A foot now rolls up about the joint of its toes, 24-30 mm over the sand, not about the sole under it. Otherwise the flat
  toes would sink by up to 12 mm and slide 2 cm forward as the heel rises. The planted joint stays within 0.01 mm of its
  place. The knee follows a quarter of the foot's turn.
- The same bend would be right for the jog and the run: their toes go into the sand as the walk's did. They are left as they
  are, because exact digests hold them.
- The head turns 52 deg at most, less than the footage's 80: the eyes do not turn with it.

## Not done

- **The legs are not calmer.** The steps are still 120-122 a minute at 1.35 m/s (the footage: about 111 at 1.55 m/s). Round
  9 tried calmer steps only while the walk is steady, handed back when the stick changes (the table below). The steady hips
  get smoother, but in every try the shin's snap at the landing reached or passed the line of 1 rad/s a frame, and the worst
  stop got rougher.
- **The time of the steps is even.** Varying it by 1.5 % broke the smoothness lines.
- The looks are seen in the footage of strolls; how often one looks (every 2.4 to 6 s of walking) is a guess.
- **Today's women** (surfers 1 and 2 without `surfers=new`) miss the line of 5 mm: their toe tips still go 10 mm lower than
  in a flat foot at 0.94 and 1.35 m/s. On all of today's bodies 2 to 11 of the 940 skin points at the toes go up to 9 mm
  into the sand at toe-off. Those points follow the foot half and half, which is in the files, not in the walk. The
  rebuilt bodies stay under 4 mm.
- **A sharp turn back** still turns a foot by up to 40 deg in one frame as it lands. `smooth` does it too; round 9 left it.

### How deep the toes go (the left foot's drawn skin at the toes' tips, mm lower than when standing flat)

| | 0.45 m/s | 0.94 m/s | 1.35 m/s |
|---|---|---|---|
| Rebuilt bodies, before | 8 | 24-29 | 27-32 |
| Rebuilt bodies, now | 0-1 | 3 | 3-4 |
| Today's bodies, before | 10-12 | 30-36 | 34-40 |
| Today's men, now | 1 | 1-2 | 2-3 |
| Today's women, now | 5 | 10 | 10 |

### How smooth it is (all five bodies, 240 frames a second; before / now)

| | Round 8 | Now |
|---|---|---|
| Walk at 1.35 m/s: worst snap of a joint, rad/s a frame | 0.88-0.96 | 0.88-0.96 |
| The same walk: the hips' jerk, 99th percentile, m/s^3 | 275-300 | 276-300 |
| Walk at 0.94 m/s: worst snap | 0.67-0.99 | 0.66-0.98 |
| Start | 1.74-2.11 | 1.76-2.12 |
| Walk 4 s and stop | 1.86-3.25 | 1.86-3.25 |
| Walk to jog and back | 10.8-14.5 | 10.5-15.0 |

### Calmer steps while the walk is steady: three tries, left out

60 stops and 60 changes to a jog: five bodies, let go at 12 places of the stride. Mean and worst snap, rad/s a frame.

| Steps a minute, women / men | Hand-back | Steady snap | Steady hips' jerk | Stops | To a jog |
|---|---|---|---|---|---|
| 122 / 120 (kept) | | 0.88-0.96 | 276-300 | 4.0, 10.9 | 15.6, 32.7 |
| 118 / 113 | 0.1 s | 0.97-1.12 | 210-263 | 3.8, 12.5 | 15.5, 32.6 |
| 119 / 116 | 0.1 s | 0.87-1.00 | 235-272 | 4.6, 13.2 | 16.3, 31.0 |
| 118 / 113 | 0.3 s | 0.97-1.12 | 210-263 | 4.3, 13.5 | 15.5, 32.6 |

The first of the calmer tries also broke the walk-to-jog ride on surfer 2 (26.4, the line is 19). The one stop that round 8
judged by (let go after 4 s, the line is 4) depends on where in the stride it falls: with the steps as they are, the worst of
the 60 stops is 10.9.

## How to repeat the pictures

From the repository's root (`$D` a folder outside it):

```
OUT=$D npx vite build --config docs/research/new-rider/beach/walk8/sheet.config.mjs
node docs/research/new-rider/beach/walk8/sheet.mjs $D out.jpg "surfers=new&bodies=surfer4,surfer1&gaits=smooth,human&scene=events&views=side,front,his%20camera"
node docs/research/new-rider/beach/walk8/sheet.mjs $D out.webm "surfers=new&bodies=surfer4&gaits=smooth,human&scene=film&seconds=8"
```

Other scenes and views (`look`, `stride`, `hand`, `head`, `board`, `feet`, `foot`, `feet his camera`, `feet above`) are listed at the top of `../walk5/walk-sheet.ts`. The film is
encoded picture by picture (`webm.ts`), not recorded with `MediaRecorder`, so it runs at 30 pictures a second in real time
however slowly the machine drew it.
