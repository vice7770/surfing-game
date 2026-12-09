# The catch on the right water from a start further in (round W2c)

The wave track ran this on 2026-12-09 from 10:07 to 11:20 UTC, after the surfer track asked. It changes no game code, no
default and no switch. It moves only where the test rider starts, through the existing `?startOut` dev switch.

## For Vicente

- **What was asked.** On the corrected water (`&flowW=kinematic`), the test rider catches 3 Big waves in 42 on V&B, against
  19 on today's water. The surfer track found that the way you lie on the board cannot fix this. This round tested the
  other lever: a steeper face under the board when you catch.
- **How.** The surfer track's catch test, unchanged, with the start moved 4, 8, 12 and 16 m further in.
- **What we found:**
  - **On the corrected water, a catch needs a face of about 19–20° under the board.** 36 of 39 catches had that. 51 of 60
    misses did not. On today's water you catch on faces from 13°.
  - **On Kennedy's wave, starting further in steepens the face, and catches rise:** 3, 5, 7 and 8 of about 40 waves at 0,
    4, 8 and 12 m in. They then stay at 8 at 16 m. The target was 12.
  - **On V&B, your wave, starting 12 m in barely steepens the face:** 13.7° against 12.6°. That gives 5 catches against 3,
    all slow (about 13 km/h).
  - **Your rule "don't start on top of the breaking" holds at 12 m in.** About 1 take-off in 15 starts on breaking water
    there. At 16 m it is 2 in 16.
- **What it means.** Moving the start alone cannot make the corrected water catch like today's. V&B's faces near the
  take-off are too gentle, and even Kennedy's steeper wave stops at 8.
- **What is left:**
  - the board's lift from the water as you catch, which has not been traced yet;
  - the board and the body (the questions on board volume and leg weight);
  - a wave whose face is steeper where you catch. That changes the wave, so it is your call.

## The runs [M]

- **Harness:** the surfer track's 3.9k K0 harness, unchanged:
  - the speed probe built from `claude/one-physics` a22cc894;
  - its job queue, copied with its folder and its process marker changed, so the two tracks' queues do not count each
    other's processes;
  - a reader (`w2face.py`) that reproduces the surfer track's own reader on K0 and probe 1 to the digit.
- **The job line**, one game process per seed:
  - bot b1 (`&deckHollow=dry`), Big, seeds 1–3, 12 peak periods each;
  - `none:straight`, today's body, `PRONE=on`;
  - base `&cueLater=on&plantFloor=6&flows=three&legTwist=braced`;
  - then `&barBreak=<rule>&flowW=kinematic&startOut=<m>`. Only `barBreak` and `startOut` differ from K0.
- **The start check:**
  - `startOut` appears in every control row's `seaSearch`.
  - The bundle reads it before placing the rider. Its organic mode sets the page address before `surfZoneConfigFor`,
    whose `switchedConfigFor` spreads `startOutSwitch()`.
  - The rider is placed at `focus.z − rideLineupOffset(config)`, which returns `startOut` as given.
  - On kennedy the face under the board steepens with the offset.
- **Definitions** (the probe's own):
  - **A take-off window** opens when the prone board moves shoreward at 0.8 or more of the crest's speed (at least
    3 m/s), at least halfway up the face (`inTakeOffWindow`).
  - **A stand** is the probe's `stand`. Its speed is the ride's first row's speed through the water.
  - **The face under the board** is the slope under the board's middle (`sM`). The table gives each window's median,
    from its opening to the pop (or 2 s without a pop), and the steepest `sM` in the window.
  - **Breaking water** is `brk` ≥ 0.3 under the board as the window opens.
- **The rows from before this round** are the surfer track's: 3.9k's T (today's water), K0 (the right water on vb) and
  probe 1 (the right water on kennedy).

| water, rule | start | waves | windows | stands | stands per window | face under the middle, median (q25–q75) | steepest in the window | angle to the face | through the water | stand speed, median | windows on breaking water |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| today's, vb (3.9k's T) | 0 | 42 | 26 | 19 | 73 % | 16.9° (13.3–17.5) | 17.5° | 7.1° | 3.4 m/s | 21.0 km/h | 0 of 26 |
| right, vb (K0) | 0 | 42 | 12 | 3 | 25 % | 12.6° (10.8–15.9) | 17.0° | 11.0° | 3.1 m/s | 13.0 km/h | 0 of 12 |
| right, vb | −12 m | 39 | 17 | 5 | 29 % | 13.7° (11.1–17.4) | 17.3° | 9.9° | 3.0 m/s | 12.9 km/h | 1 of 17 |
| right, kennedy (probe 1) | 0 | 43 | 10 | 3 | 30 % | 11.3° (9.2–18.9) | 16.9° | 11.2° | 3.0 m/s | 13.1 km/h | 0 of 10 |
| right, kennedy | −4 m | 39 | 16 | 5 | 31 % | 13.8° (12.5–16.5) | 18.0° | 11.4° | 3.1 m/s | 14.4 km/h | 1 of 16 |
| right, kennedy | −8 m | 39 | 14 | 7 | 50 % | 16.5° (10.6–19.8) | 18.8° | 10.6° | 3.1 m/s | 14.2 km/h | 1 of 14 |
| right, kennedy | −12 m | 39 | 14 | 8 | 57 % | 19.0° (14.1–20.6) | 20.0° | 11.7° | 3.3 m/s | 15.3 km/h | 1 of 14 |
| right, kennedy | −16 m | 39 | 16 | 8 | 50 % | 17.5° (14.6–20.0) | 20.4° | 11.3° | 3.3 m/s | 15.3 km/h | 2 of 16 |

The steepest face is the median over the windows of each window's steepest. The angle to the face and the speed through
the water are medians over each window, then over the windows. The start is in metres from the take-off; minus is
shoreward.

## The face that stands [M]

These counts come from the per-window lines in `out/`, over the right water's 7 arms above (99 windows):
- **36 of 39 stands** had a steepest face under the middle of 19° or more. The three below were 16.9° (vb at 0), 14.8°
  (vb at −12 m) and 18.5° (kennedy at −16 m).
- **51 of 60 misses** stayed below 19°. The 9 misses at 19° or more are not read here.
- **On today's water,** 14 of 19 stands were below 19°, the lowest at 12.7°.

The surfer track checked the first three arms with its own reader at 10:53 UTC and got the same numbers.

## What the numbers say [I]

1. **On the right water the board must pop on a face of about 19–20°.** Today's water stands on 13°, so it gives the
   board a push the right water does not. The water-physics advisor named this in 3.9g: keeping today's water while he
   lies down would be a hidden push of about 60–150 N (`docs/research/water-physics/notes/surfer-39g-catch/answer.md` on
   `claude/ride-everything`).
2. **On kennedy, starting further in puts that face under the board in more windows.** Stands per window go from 30 %
   to 50–57 %. The share of waves that open a window rises less: from 23 % to 36–41 %, against 62 % on today's water.
   So the board is also picked up less often, and that part does not follow the face.
3. **On vb the face near the take-off stays gentle.** From 12 m in, the window face is 13.7° and its steepest is 17.3°.
   W1 found that vb's face holds about 20° at most by the curl (`docs/research/canyon-bar-break/README.md` on
   `claude/bar-break`, Big, p50 over 3 seeds). vb's 5 stands come at 9.6–13.1 km/h.
4. **No start on either rule reaches K0's line of 12 of 42.** Kennedy stays at 8 of 39 from 12 m to 16 m. On his wave the
   start gives 5 of 39.
5. **His 10-11 rule:** 1 window in 14–17 opens on breaking water at 12 m in on both rules, and 2 in 16 at 16 m.

## Not done

- Medium; other bots and scripts; a start moved along the shore. The bot paddles straight in from the start.
- The 9 misses on faces of 19° or more.
- The board's lift from the water as it catches (the surfer track's open lever).
- Any change to the wave. This round only moved the start.

## Files

- `jobs-kennedy-in.txt` and `jobs-vb-in.txt`: the job lines, in the order they ran.
- `w2face.py`: the reader. `--windows` prints one line per window.
- `out/existing.txt`: the reader on the surfer track's T, K0 and probe-1 rows.
- `out/kennedy-in.txt` and `out/vb-in.txt`: these runs, with one line per window.
- `out/queue-*.out`: the queue's logs (UTC).
- The raw rows, about 20 MB an arm, stay local.

*The coordinator (wave track), 2026-12-09, about 11:22 UTC (first written as 11:25, ahead of the clock).*
