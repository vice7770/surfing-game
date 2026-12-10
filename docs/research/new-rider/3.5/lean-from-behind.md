# Real lean speed in turns, from shots filmed behind the surfer

## Lean-speed read (Sonnet), 2026-12-10, second pass

Result: 0 turns give a usable lean rise. All five candidate clips were opened and judged on full frames. One turn (clip 12 S8) was measured on 8 of its 22 native frames.

## Clip 12 S8, 30.26-31.14 s
- Stream: hd1440 (1440x2560). Grid (0.01 s seek, picture hash): the frame changes at 30.22, 30.25, 30.30, 30.34, 30.38, 30.42, 30.46, 30.50, 30.55, 30.59, ... 31.13, 31.17. That is 0.0417 s steps, so 24 fps (S7's earlier 25 fps was a rounding of the same grid).
- Camera: behind the rider. The azimuth a is about 0-20 deg at 30.26-30.5, about 30-40 deg by 30.9 and over 45 deg by about 31.1, when the board shows broadside. These are eye estimates, +/-10 deg.
- Level reference: the far beach line. Its slope across the frame is 0 +/- 1 deg, so no roll correction was applied.
- Elevation e: the beach line sits at about the rider's head height, so e is about 7 +/- 5 deg and cos e is about 0.99. That correction is under 1 % and is ignored.
- Frames drawn at 1:1 source pixels (0.78 on screen), the whole rider in frame, hand-read from a coordinate grid: 30.26, 30.31, 30.43, 30.51, 30.68, 30.89, 31.01, 31.14.
- Body lean (feet to shoulders): NOT READABLE on any frame. From behind the hips and back hide both feet.
- Trunk lean (hip midpoint to shoulder midpoint), from true vertical, +/-5 deg: about 0-2 deg on every measured frame (30.26: 1; 30.31: 1; 30.43: 2; 30.51: 2; 30.68: 2; 30.89: 1; 31.01: 2; 31.14: 1-3).
- The shoulder line tilts instead, from about 4 deg (right shoulder higher) at 30.26-30.31 to about 8 deg (right shoulder lower) at 31.01-31.14. That is rotation about the trunk, not lean, and it is not a lean angle.
- Board roll: NOT READABLE. The deck and rails are hidden or foreshortened.
- Verdict: the trunk stays inside +/-5 deg of vertical through the whole bank. By the registered rule there is no sustained rise, so there is no onset, no time to peak and no 10-90 % rise. No rate is given.
- Forward fold: not seen as a change in this window; the camera is close to the heading, so its share of the picture lean would be small. The rider stays upright from behind while the board banks.
- The other 14 native frames were not measured, so a short transient inside the sampled gaps cannot be excluded. The per-frame table is in `lean-from-behind/lean-frames.json`.

## Refusals (each opened and judged on full frames)
- Clip 12 S7 (28.46-29.7): a lip turn in spray. The rider turns his back-quarter to the lens and the board is broadside by 28.75-29.07, so a passes 45 deg within about 0.25 s of the onset. The shoreline is hidden by spray after about 29.0.
- Clip 10 (30.24-35.5, hd1080, 1920x1080, 0.5 s survey): the drone is far off and high. The rider is about 40-50 px tall, no horizon or level line is in frame, and e is large and unbounded.
- Clip 6 (10.8-12.4, hd1080): the camera is beside or in front of the rider. At 11.9-12.4 his face and front show, which puts a far over 45 deg. Water fills the frame, so there is no level reference.
- Clip 5 (2.5-7 and 9-12.1, hd1080): at 2.5-3.5 s it is behind-quarter, but from 4.5 s on, and through all of S3, the board is broadside (a about 60-90 deg). The wave face fills the frame, so there is no horizon.
- Clip 2 (0.3-3.4, hd1080): a low, wide side view. The board is broadside throughout (a about 70-90 deg) and there is no horizon.

## Not done
- Pose cross-check: skipped.
- Speed in board lengths: none, because no turn was measured.

## Coordinator's review (Claude Opus 5.5), 2026-12-10, 12:56 UTC

- **The ask:** Vicente's "Yes, measure it" (12:28 UTC): real lean speed in turns, from shots filmed behind the surfer.
  It is the real-surfer side of round 3.9q, where the game's climbing turns build lean at about 56°/s when he falls and
  about 18°/s when he holds. Those are measured; that the fast lean causes the falls is still inferred.
- **The definitions:** the reader was not told the game's numbers. It used the game's registered onset rule
  (`claude/held-line` `e4ccb188`) word for word.
- **Checked by me, clip 12 S8, on gridded crops at 1440x2560:**
  - at 30.310, 30.680 and 31.010 s the rider is seen from behind;
  - the trunk stands within about 5° of the grid's vertical;
  - the far beach line is level;
  - the board turns and banks under him;
  - both feet are hidden by the body and the spray.
  - So the read's "the trunk stays upright while the board banks" holds on those three frames. The whole body's lean
    (feet to shoulders) cannot be read, so this is one turn's observation, not a rate.
- **The refusals:** they agree with the earlier reads' camera notes (clips 10, 6, 5 and 2). I did not re-open those clips.
- **What it means:**
  - None of the five clips the owner chose can give a real lean speed.
  - The one readable turn shows a steady, upright upper body over a banking board. That is consistent with 3.9q's
    reading, but one turn of trunk only is not a target.
  - Real numbers need different footage:
    - a camera fixed on the board's nose filming back at the surfer, which shows his lean against the board directly,
      and the board's tilt wherever the horizon is in view;
    - or a camera level with the water, directly behind him, with his feet in view.
