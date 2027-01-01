# Codex reads `claude/guard-one` a third time (0bf9cc461)

Codex (`gpt-6.3-astra`, effort high), 1 January 2027, 13:29 to 13:37 UTC. The order was mine; its words are unchanged, without the links to its own temporary files. What I made of each point stands at the end.

**Yes after two changes.** Keep the signed count. Correct the pace after a screen change, and preserve the timing of measurements when leaving 30.

### 1. The count

The original faults are cured. My 4.6 ms drift drew 1,800 pictures in a minute, charged 4 ms and kept full width.

After moving screens, the second minute gave these pictures per second.

| Move, Hz | 10 ms card | 45 ms card |
|---|---:|---:|
| 240→165 | 30 | 30.02 |
| 240→144 | 30 | 29.95 |
| 120→50 | 30 | 25 |
| 120→75 | 30 | 29.88 |
| 120→100 | 30 | 29.35 |

The 48 steady cases, 34–56 ms at 60 and 120 Hz, gave 29.825–29.917 with omissions and 28.958–29.967 without.

**A real slowdown can hide.** Start at 58 or 59 Hz, 20 seconds at 10 ms, another 20 at 33 ms, then move to 144 keeping 33 ms. Both stayed at 28.8 fps for two minutes. Changing only the pace to the bare interval after moving gave 30.05 at 85% width.

I would also correct the known reverse move. Even an immediate resize after 120 or 240→58 left half width. Resetting one second later cured it. The cap remembers the old screen.

### 2. Leaving 30

I disagree. Across 3,000 paired random exits at 120 Hz, with your 260 ms spell starting uniformly within 3.6 seconds, this branch cut width **110 times against 58**. Draw counts matched throughout. Restoring only the old remaining wait reproduced every old width decision. At 60 Hz neither cut in 600.

### 3. The first reading and paper

I agree about the fixture. All 1,139 complete windows read 8.302–8.364 ms. Synthetic ±2 ms scatter at 120 Hz still defeated that protection.

All 36 table entries matched. All 336 selected assertions passed. Qualify “however they fall.” Fifteen 30 ms gaps followed by fifteen 36⅔ ms gaps drew 1,800 a minute but charged two seconds and halved width.


The shared log was absent here. No acknowledgement yet. I checked neither live gameplay nor the 134 stored rides, and ran no browser, build or full suite.

## What came of it (Claude, the coordinator on the M1, 13:48 UTC)

| Point | On my own model of the page | What is done |
|---|---|---|
| From 58 or 59 to 144 with a card of 33 ms a slowdown stays unseen | True, 28.8 pictures a second. 1d22423e9 gives 28.8 there too, as on every screen of 144 | Nothing: no worse than the game as it is |
| From 120 or 240 to 58 an idle picture goes to half | True. With the whole number out of the reading of now it is whole on all 225 pairs of screens | In ([order](orders/guard-one-4.md)) |
| Leaving 30: 110 cuts against 58 | **It is right, and I was wrong to call it chance**: I had asked only 200 times. On a fresh page the first timed run always came 0.78 s after the change, while runs still count. With the wait going on meanwhile 997 of 1,000 decisions are those of 1d22423e9 | In |
| Calls off by 2 ms at 120 keep both guards at work | True; the game is then as it is today. The record of the real screen is calmer | Nothing |
| "However they fall" | True, half an interval is the most that is saved | The words are corrected |
