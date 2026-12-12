# Frame gaps: why the frames sometimes come unevenly

The owner's question: his game sometimes falls into a state where the frames come unevenly. It still draws 60 fps and the sea keeps its rate, but the frame-gap p95 rises from about 17 ms to about 25 ms. Why, and can it be fixed without changing what he sees?

## Frame-gap builder, Claude Opus 5.5 (2026-12-12, signed)

Every number gives its preset, camera, sample and time (UTC). One display frame is 8.33 ms at 120 Hz. A "pair" is one 3-frame gap (25 ms) and the 1-frame gap (8.3 ms) that follows it. A 10 s sample at 60 fps has about 600 gaps. Written "1 / 2 / 3 / 4+", a histogram counts the gaps of 1, 2, 3 and 4 or more display frames.

### The answer

**The cause is the game's own 60 fps cap.** It is not the GPU, the heat, the heap, the sea worker, the guard or anything piling up in the page. Confidence: high.

- **The check:** an offline replay of the cap's code on the recorded rAF timestamps reproduces exactly which callbacks drew, in every one of 215 ten-second samples over 40 minutes (Ultra, ride camera), in all 119 samples of a 20-minute High run (ride camera), and in the 20 samples of a ten-load survey.
- **How it happens:**
  1. **The cap** keeps a rigid clock, one 16.667 ms step per drawn frame, and lets a frame through 1 ms early (`src/game/frameLimit.ts` lines 6–16 at 6f761ac1, called from `src/main.ts` lines 905–909).
  2. **Chrome's rAF timestamps on this Mac miss the display's frames.** Over 258,165 callbacks (Ultra, ride camera, 14:29–15:09):
     - 73 % land within 0.1 ms of the display's frame;
     - 17 % come 0.3–1.7 ms early, spread evenly over that range (about 1 % per 0.1 ms);
     - 8 % come 0.2–0.5 ms late.
  3. **When the clock's threshold sits less than 1.7 ms before the on-time timestamps,** every timestamp that comes earlier than the threshold misses its display frame. That frame draws one display frame late (25 ms), and the next one catches up (8.3 ms). The drawn count stays 600 per 10 s, so the rate still reads 60 fps.
  4. **The clock starts at the page's first frame,** so a fresh load starts with the threshold about 1 ms before the display frame, which is inside that zone. That happened in 8 of 10 loads of the survey.
  5. **The threshold's place drifts.** The display runs at about 120.0006 Hz against the page's clock, so the threshold moves 0.0050 ms a second (fitted over 199 samples: −0.005005 ms/s, rms 0.022 ms). It goes once round the 8.33 ms frame in 27.8 minutes.
- **So after a load:**
  - pairs come at once or within a minute or two;
  - they are severe (p95 24.1–25.3 ms, 30–149 pairs per 10 s on Ultra) for about 4–5 minutes, until the threshold has drifted past the display frame and out of the late jitter;
  - then frames are even for about 20 minutes;
  - then the state comes back, on a 28-minute cycle. Written down at 14:39:01, the prediction for the second window was "from about 14:58 to about 15:03". It came at 14:58:44–15:03:13.
- **Where it shows.** The ride camera shows it harder than the menu. There 17 % of timestamps come 0.3 ms or more early, on Ultra and on High alike, against about 10 % on the menu (survey). So the same threshold position gives more pairs in a ride. The preset makes no difference that these runs can see: High had 36–145 pairs per 10 s in its severe stretch, Ultra 30–149.
- **This fits both sightings:**
  - **The 12:12 sighting** came about a minute after the served build was swapped, which reloads the page: a fresh load.
  - **G13b's last Ultra load (13:28)** was a fresh load deep in the zone: 30–44 gaps over 25 ms in every sample. Two of its other seven loads had 1–8 gaps over 25 ms per sample, which is the mild edge of the zone. The remaining five had none. G13b's loads were 2.2 minutes apart and served by vite preview. My survey's loads, served by vite dev, started in the zone 8 times in 10. Whatever the start, every page passes through the zone once per 27.8 minutes.

**The fix is cheap. It is built behind `?frameCap=lock`, off by default.**
- **What it does:** when the cap is a whole number of display frames (2 at 120 Hz), the cap counts display frames. A frame is due once 1.5 display frames have passed since the last drawn one, and each drawn frame's own timestamp becomes the clock.
- **Why that holds:** jitter under half a display frame (4.2 ms) can never move a frame, and there is nothing left to drift.
- **What he would see:** the same frames at the same 60 fps (60.0003, half the display's own rate), each on screen for exactly 2 display frames.
- **Offline,** on the same recorded timestamps, it leaves no 1-frame gap in any sample. The only 3-frame gaps left are Chrome's own skipped callbacks.
- **Live A/B** (Ultra, ride camera, ABBA, 5 minutes each in a fresh Chrome, 15:32–15:55): both today arms started in the zone and were severe for 21–22 of their 30 samples (64–65 pairs per 10 s). Both lock arms had no pairs (p95 17.1–18.0 ms). All four drew 600.2 frames per 10 s, with the sea at 0.98–1.01.
- **Seen in passing:** on Ultra, the sea guard stepped the render scale down to 0.85 as the state set in, on every today page, and held 1.0 in both lock arms. The cause is open. If it holds, the switch would also keep Ultra sharper, at about 1–2 ms more GPU per frame.
- **It is a proposal until he says so.** His address is unchanged.

### The setup

- **The machine:** his MacBook Pro, Apple M4 Pro, built-in display at 120 Hz.
  - On AC power at 100 % for every run (`pmset -g batt`).
  - `pmset -g therm` recorded no thermal, performance or CPU-power warning in any sample.
- **The browser:** Chrome 158, launched fresh by the tools on a throwaway profile, with a 1492×816 CSS-pixel viewport at DPR 2.
- **The build:** his ride build 6f761ac1, served by vite dev on port 5241 from a separate checkout that nothing edited during a run.
  - The served checkout moved to this branch (`?frameCap` off by default) only for the live A/B.
- **His address:** as the brief quotes it, with `&barEdge=soft`, plus `?diagnostics` for the tools' hooks.
- **The preset:** set the way g13b-fps.mjs sets it.
  - The tool writes `breakline.settings.v1` in the page's localStorage before the load, with `graphics.preset` `ultra` or `high` and the preset's own values (Ultra: render scale 1.25, native pixel density, 60 fps cap, glow off).
  - His own saved settings live only on his port's origin, so they never applied.
- **The camera and input:** Surf, Canyon, Medium, Paddle out. The rider idles in the line-up with no input, and every sample is of the ride camera.
- **The cap's frame limit is 60.** `resolveGraphics` turns a preset's `screen` into 60 (`src/game/Settings.ts` lines 258–259), and High and Ultra both carry `frameLimit: 60` (`src/game/Graphics.ts` lines 17 and 21). So `frameInterval` is 1000/60 ms (`Graphics.ts` line 110).
- **Each 10 s sample records:**
  - every rAF callback's timestamp, with its arrival time, the frame's main-thread work, and whether it drew;
  - GPU time per drawn frame (`EXT_disjoint_timer_query_webgl2`, Ultra run only);
  - the JS heap, listeners and live GL objects;
  - the guard's render scale and the sea's rate against real time;
  - and the machine: load, `pmset -g therm`, and Chrome's processes' CPU and memory.
- **Times** are the sample's start in UTC. Timestamps are the page's `performance.now()` clock.

### The reproduction

**Ultra, ride camera, from a fresh Chrome at 14:28:46** (ride from 14:28:59). [ultra-long.json.gz](ultra-long.json.gz) holds 215 samples, and [ultra-long.table.md](ultra-long.table.md) shows every third. The run had GPU timers on.

| Stretch (UTC) | Samples | State | Gaps per 10 s, 1 / 2 / 3 / 4+ | p95 ms | Threshold phase, ms |
| --- | --- | --- | --- | --- | --- |
| 14:29:19–14:30:31 | #0–#6 | mild | 11 / 578 / 11 / 0 | 17.4–17.7 | 1.62 → 1.32 |
| 14:30:31–14:35:19 | #7–#34 | **severe** | 88 / 424 / 88 / 0 | 24.6–25.3 | 1.25 → 0 → 8.18 (wrap at about 14:34:44) |
| 14:35:20–14:36:11 | #35–#39 | mild | 12 / 575 / 12 / 0 | 17.5–17.7 | 8.15 → 7.92 |
| 14:36:11–14:56:58 | #40–#160 | clean (3 samples with 1 pair, each at a callback Chrome skipped) | 0 / 599 / 0 / 0 | 17.3–18.1 | 7.88 → 1.68 |
| 14:56:59–14:59:04 | #161–#172 | mild, one severe sample | 15 / 570 / 15 / 0 | 17.5–24.7 | 1.65 → 1.08 |
| 14:59:04–15:03:13 | #173–#196 | **severe** | 69 / 464 / 69 / 0 | 24.1–25.2 | 1.05 → 0 → 8.15 (wrap at about 15:02:30) |
| 15:03:13–15:03:33 | #197–#198 | mild | 25 / 551 / 25 / 0 | 18.0–18.3 | 8.08 → 8.05 |
| *reload at 15:03:34* | | | | | |
| 15:04:06–15:07:17 | #199–#202 | **severe** | 84 / 424 / 83 / 0 | 24.6–25.3 | 0.65 → 0.55, then 8.05 after the 150 s pause |
| 15:07:17–15:09:21 | #203–#214 | mild, then clean | 8 / 584 / 8 / 0, then 0 / 599 / 0 / 0 | 17.9–18.1 | 7.98 → 7.45 |

- **The phase** is how far the drawing callbacks' timestamps lie past the cap's threshold, as the median over the sample, found by the replay (below). It falls by 0.005 ms a second. It wraps from 0 to 8.33 ms when the threshold passes a display frame.
- **Pairs need the phase between about −0.45 and +1.65 ms**, that is, the threshold within the timestamps' jitter of a display frame. Every clean sample had its phase between 1.68 and 7.88 ms. Severe, at p95 ≥ 24 ms, means 30 or more pairs per 10 s (5 % of gaps). Every severe sample had its phase between +1.25 ms and −0.28 ms (8.05).
- **Before and during, over the whole run:**
  - severe (57 samples): 78.9 / 442.6 / 78.6 / 0 per 10 s, p95 24.1–25.3 ms (mean 25.05);
  - mild (30 samples): 11.4 / 576.4 / 11.4 / 0, p95 17.4–18.3;
  - clean (128 samples): 0 / 599.2 / 0 / 0, p95 17.3–18.1.
  - No sample had more than one 4+ gap. The state is pure pairs.
- **The smoke run** (Ultra, ride camera, GPU timers on, fresh Chrome at 14:23:45) was severe from its first sample at 14:24:20, at phase 0.78: 76 / 447 / 76 / 0, p95 25.3.

### Which signals move with it

The averages below are over the Ultra run's samples in each state. Ranges are min–max.

| Signal | Severe (57) | Mild (30) | Clean (128) | Moves with the state? |
| --- | --- | --- | --- | --- |
| Pairs per 10 s | 78.6 | 11.4 | 0 | yes, by definition |
| Threshold phase | +1.25 down through 0 to −0.28 ms | +1.65 to +1.25, and −0.28 to −0.45 | 1.68 to 7.88 ms | **yes: it sets the state** |
| Timestamps 0.3 ms or more early | 16.9 % (12.4–21.9) | 15.8 % | 16.0 % (9.4–24.5) | no: the jitter is constant, only the phase moves |
| GPU time per frame, p50 | 10.1 ms (8.7–10.8) | 10.7 | 10.6 (9.5–11.2) | no |
| Main-thread work, p50 | 1.69 ms | 1.72 | 1.70 | no |
| Callbacks per 10 s | 1200 | 1200 | 1200 | no: one per display frame throughout (two samples cut short or stretched by the idle steps aside) |
| Drawn fps | 60.0 | 60.0 | 60.0 | no |
| Sea rate | 1.00 (0.97–1.01) | 1.00 | 1.00 | no |
| JS heap | 17–44 MB sawtooth (93 MB once, just after the debugger pause) | 16–44 MB | 16–45 MB | no |
| Listeners, textures, programs | 107, 64, 56 | same | same | no |
| Render scale (guard) | 0.85, 1, 0.72 | same | 0.85, 1 | no: severe at all three |
| Load average | 1.3–3.9 | 1.9–3.9 | 1.7–8.0 | no: the highest load (8.0) came in a clean sample |
| Chrome CPU, all processes | 120 % | 123 % | 121 % | no |
| Thermal warnings | 0 | 0 | 0 | no |
| Time since load | 2–6 and 30–34 min (first page); 0.5–3.5 min (after the reload) | | 7.5–28 min | not as such: the state follows the phase, which is set by the load and moved by the clock |

### How the cap makes the pairs

**The code** (6f761ac1):
- `src/main.ts` line 905: `frame` returns early unless `frameDue(timestamp, this.lastRender, interval)`.
- Line 909: `this.lastRender = advanceFrameClock(timestamp, this.lastRender, interval)`.
- `src/game/frameLimit.ts` line 7: a frame is due once `now - lastFrame >= interval - 1`, that is, 1 ms early.
- Lines 12–15: the clock starts at the first frame's timestamp (`lastRender` 0). After that it moves on by whole intervals: `lastFrame + periods * interval`.
- So the thresholds sit on one rigid grid, 16.667 ms apart, for the page's whole life. Nothing else writes `lastRender`. Reloading the page is the only thing that moves the grid.

**At 120 Hz:**
- Every second display frame is the drawing slot. Its callback draws if its timestamp is at or past the threshold.
- If that timestamp comes earlier than the threshold, the slot is skipped. The next display frame draws instead, 25 ms after the last.
- The threshold after it is still on the grid, so the next slot is due as usual, 8.3 ms later. That is the pair.
- Each drawing-slot timestamp that lands before its threshold makes one pair. Just past the wrap, late timestamps of the slot before cross the threshold instead, and the pair comes the other way round (8.3 ms, then 25 ms).

**The replay** ([replay.mjs](replay.mjs)) runs copies of `frameDue` and `advanceFrameClock` on the recorded timestamps.
- For each sample it finds every threshold that reproduces exactly which callbacks drew. That band is 0.03 ms wide whenever the sample has pairs.
- With `--grid`, it puts every sample of a page on one grid, the intersection of all the samples' bands moved by whole intervals. Over the 199 samples before the reload, the bands meet over 0.031 ms, and every sample is reproduced exactly on that one grid, clean ones included. The same holds for the 16 samples after it (0.032 ms).
- So one fixed grid, set at the load, explains every drawn and skipped callback of 40 minutes. Nothing else decides which frames draw.

**The jitter** ([jitter-pool.mjs](jitter-pool.mjs) over all 258,165 callbacks of the Ultra run, against each sample's fitted display grid):

| Offset from the on-time timestamp | Share |
| --- | --- |
| 1.7–1.3 ms early | 4.2 % |
| 1.2–0.8 ms early | 5.1 % |
| 0.7–0.3 ms early | 7.9 % |
| 0.2 ms early | 1.9 % |
| within 0.1 ms | 73.3 % |
| 0.2–0.5 ms late | 7.7 % |

Timestamps are quantized to 0.1 ms. The early tail is flat out to 1.7 ms and stops there. Its share is the same in the severe, mild and clean samples.

**The drift:** fitted over the grid phase of each page, it is −0.005005 ms/s over the 199 samples before the reload (rms 0.022 ms) and −0.005109 over the 16 after it. That is one turn of 8.33 ms in 27.2–27.8 minutes. The display's frame measured 8.33329 ms on this clock (p05–p95 over the samples 8.33324–8.33335), that is, 120.0006 Hz.

**The start:** the survey ([survey.json](survey.json), High, menu, ten loads in one fresh Chrome, 15:09:32–15:11:31) recorded each load's first 40 game-loop callbacks.
- The cap's grid starts at the first callback's timestamp. So the starting phase is 1 ms minus that callback's offset from the on-time timestamps, less the drift since.
- In 8 of 10 loads the first callback was within 0.4 ms of on time, giving a starting phase of 0.7–1.25 ms, inside the zone. Those loads had 4–14 pairs per 5 s on the menu, p95 17.0–17.5.
- In loads 5 and 7 the first callback came 1.1–1.5 ms early, giving 2.1–2.5 ms. Those loads had no pairs.
- On the ride camera, with more early timestamps, the same phase gives more pairs. Of the four fresh pages that went to the ride, three were severe at their first sample, 32–35 s after the load. The fourth started at 1.62 ms and was severe 1.7 minutes later.

### The interventions

All on the Ultra run's page unless said. "Fresh Chrome" is a new browser process on a new profile.

| Intervention | When | Phase before → after | Result |
| --- | --- | --- | --- |
| Lower render scale to 0.72 (the guard's level 2) | 14:58:31 | 1.18 → 1.05, by drift alone | **no help.** GPU p50 fell 10.7 → 8.7 ms, and the state deepened on schedule: 18 pairs (#170) → 31–37 (#171, #173). |
| Idle, first attempt (minimize the window and freeze the page over CDP) | 14:59:48–15:02:19 | — | **not an idle.** Under the tools' focus emulation, the page stayed visible and kept drawing 1200 callbacks per 10 s. The run went on in the state. |
| Reload | 15:03:34 | 8.05 (just past the wrap, mild) → 0.65 at the first sample | **makes it start again.** The reloaded page was severe at once (#199: 98 pairs, p95 25.3). A reload puts the grid back near the edge. |
| Idle 150 s (page held in the debugger: no callback, nothing drawn) | 15:04:37–15:07:07 | 0.55 → 8.05 | **no reset.** The grid survives the pause, because `advanceFrameClock` steps whole intervals. The phase moved 0.80 ms, which is the 160 s of drift. The page came out just past the wrap and cleared 30 s later, as drift alone would give. |
| Fresh Chrome (High run, smoke run, each A/B arm) | 15:11:45, 14:23:45 | starts at 0.5–0.8 | **no help.** It is a fresh load. |

Nothing needs to be restarted, and heat, the GPU and the page's state play no part. The only things that move the phase are the load (where it starts) and the clock (drift).

### High, ride camera

**High, ride camera, from a fresh Chrome at 15:11:45** (ride from 15:11:57, no GPU timers). [high-long.json.gz](high-long.json.gz) holds 119 samples, and [high-long.table.md](high-long.table.md) shows every third.

| Stretch (UTC) | Samples | State | Gaps per 10 s, 1 / 2 / 3 / 4+ | p95 ms | Threshold phase, ms |
| --- | --- | --- | --- | --- | --- |
| 15:12:17–15:14:29 | #0–#12 | **severe** from the first sample | 65 / 469 / 65 / 0 | 24.6–25.2 | 0.52 → 0 → 8.25 (wrap at about 15:14:00) |
| 15:14:29–15:15:20 | #13–#17 | mild | 17 / 565 / 17 / 0 | 17.5–18.0 | 8.18 → 7.98 |
| 15:15:20–15:32:25 | #18–#118 | clean | 0 / 599 / 0 / 0 | 17.0–18.2 | 7.95 → 2.95 |

- **The same law.** Today's cap reproduces all 119 samples exactly on one grid (the bands meet over 0.032 ms). The phase falls by 0.00498 ms a second, a 27.9-minute cycle. The run ended before the next window, which the drift puts at about 15:36:30 for the first pairs and 15:38 for severe.
- **The jitter is the ride camera's:** 17.1 % of 142,854 timestamps came 0.3–1.7 ms early, the same as Ultra's 17.2 %.
- **Nothing else moved:**
  - main-thread work 1.7–1.9 ms;
  - the guard's scale stayed at 1;
  - the sea was at 0.99–1.01;
  - heap 16–43 MB;
  - no thermal warning;
  - load 2.3–8.3, the highest in a clean sample.
- **Background load:** a type check under `nice` ran 15:19:49–15:19:56, in the clean stretch. It changed nothing.

### The fix: `?frameCap=lock`

**The code** (this branch):
- `src/game/frameLimit.ts`: `frameCapSwitch()` reads `?frameCap=lock`. `class LockedFrameCap` keeps the mean of the last 61 callback intervals that lie within 35 % of their median: that is the display's frame.
  - When the cap's interval is within 0.08 of a whole number n of display frames, a frame is due once (n − ½) display frames have passed since the last drawn timestamp. The drawn timestamp becomes the clock.
  - Otherwise, before 8 intervals have been seen, or with no cap, it runs today's `frameDue` and `advanceFrameClock` unchanged.
- `src/main.ts`: with the switch on, `frame` asks `lockedCap.due(timestamp, interval)`. With it off, `lockedCap` is undefined and the same two lines as before run, in an `else`. `frameDue` and `advanceFrameClock` are untouched, and nothing else reads `lastRender`.

**The tests** ([src/game/frameLimit.test.ts](../../../src/game/frameLimit.test.ts), 10 pass):
- The switch's values.
- Today's cap, replayed on a real recorded sample ([src/game/frameLimit.fixture.json](../../../src/game/frameLimit.fixture.json): Ultra, ride camera, 14:24:20, 1201 callbacks), draws exactly the callbacks that drew in the game, with more than 60 pairs.
- The locked cap on the same callbacks, from 8 different starts: no 1-frame or 4+-frame gap, at most one 3-frame gap (the recording has one skipped vsync), and at least 595 frames drawn.
- 60, 120 and 240 Hz displays under 60 and 30 caps, with jitter scaled to the frame: the lock holds.
- At 75, 90, 100, 144 and 165 Hz, and with no cap, the locked cap draws exactly what today's draws.
- A change of display rate and a stall: it relocks.

**Offline A/B on the recorded timestamps** (each sample from a cold start, its first 10 frames left out):

| | 1-frame gaps | 3-frame gaps | 4+ | Callbacks Chrome skipped |
| --- | --- | --- | --- | --- |
| Today's cap, 215 Ultra samples | 4,838 | 4,822 | 1 | 57 |
| Locked cap, same timestamps | 0 | 13 | 1 | 57 |
| Today's cap, 119 High samples | 939 | 935 | 1 | 10 |
| Locked cap, same timestamps | 0 | 0 | 1 | 10 |

The locked cap's few 3-frame gaps sit where Chrome skipped a callback. No cap can draw on a display frame that never came.

**Live A/B** ([ab-check.mjs](ab-check.mjs), [counterfactual.mjs](counterfactual.mjs)). Ultra, ride camera, his address, the served build moved to this branch. Arms ran in the order today, lock, lock, today, each 5 minutes in a fresh Chrome, 15:32–15:55. Lock arms add `&frameCap=lock`.

| Arm | Fresh Chrome | Gaps per 10 s, 1 / 2 / 3 / 4+ | p95 ms | Severe samples | Drawn per 10 s | Sea | Cap that reproduces every sample | Today's cap on the same callbacks |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 today | 15:32:35 | 65.5 / 468.2 / 65.4 / 0 | 17.9–25.3 | 22 of 30 | 600.2 | 0.986–1.005 | today's, 30/30 | 73.8 / 452.4 / 73.4 / 0 |
| 2 lock | 15:38:18 | 0 / 599.2 / 0 / 0 | 17.1–18.0 | 0 of 30 | 600.2 | 0.997–1.000 | locked, 30/30 | 44.6 / 511.0 / 44.1 / 0 |
| 3 lock | 15:44:01 | 0 / 599.2 / 0 / 0 (one 3-frame gap, at the callback Chrome skipped) | 17.4–18.0 | 0 of 30 | 600.2 | 0.993–1.000 | locked, 30/30 | 64.6 / 471.1 / 64.0 / 0 |
| 4 today | 15:49:44 | 63.8 / 471.7 / 63.7 / 0 | 17.3–25.2 | 21 of 30 | 600.2 | 0.977–1.008 | today's, 30/30 | 65.0 / 470.1 / 64.4 / 0 |

- **Both today arms** started in the zone: phase 0.85 and 0.92 ms at the first sample. Both were severe for most of their 5 minutes.
- **Both lock arms** had no pairs at all. The last column replays today's cap over the lock arms' own callbacks, started at each arm's first one as if the page had loaded there. It would have made 44–65 pairs per 10 s. So the lock arms' timestamps jittered just like the today arms' did, and the cap alone made the difference.
- **Both caps drew 600.2 frames per 10 s.** Main-thread work was 1.6–1.8 ms in every arm. The sea held 0.98–1.01.
- **Each sample is explained.** `ab-check.mjs` replays both caps: today's cap reproduces every sample of the today arms exactly, and the locked cap every sample of the lock arms.

**Seen in passing: the guard steps Ultra down during the state.** This was not a question of this round, and the evidence is timing only.
- **On every Ultra page under today's cap, the sea guard stepped the render scale from 1 to 0.85** (its 2 s sea reading under 0.97):
  - the smoke run and arm 1, by their first samples, in the zone;
  - the long run at 14:30:31, the very sample its first severe stretch began (sea read 0.958);
  - arm 4 at 15:50:57, the sample its pairs jumped from 29 to 46 and then 83 (sea read 0.946). Before that, its first 40 s at scale 1 with mild pairs held.
- **Both lock arms held scale 1 for all 5 minutes**, with the sea at 0.993 or better.
- **Why is open.** Each 10 s sea rate stayed at 0.98–1.01 in the state, so the sea did not really fall behind over 10 s. A guess: two frames' GPU work 8.3 ms apart delays the sea's GPU steps for a moment, and the guard's 2 s window reads that dip.
- **If it holds, the switch would also leave Ultra at its full render scale.** That is a visible change, a sharper picture. It costs about 1–2 ms more GPU per frame (GPU p50 11.6–11.9 ms at scale 1, against 9.5–11.2 at 0.85, long run). It would need his eye and its own check.

**The cost:**
- One array of 61 numbers per page, and a few additions per callback. That is microseconds, against 1.7 ms of main-thread work.
- No change to what is drawn, to the step's length (each step is 2 display frames, 16.667 ms), or to the sea.
- **The drawn rate** becomes half the display's own, 60.0003 fps instead of the clock's 60.000. Today's cap loses that frame at the wrap (one 3-frame gap without its partner every 27.8 minutes). The locked cap keeps it.
- **Displays that are not a whole multiple of 60 Hz** (75, 90, 100, 144, 165) keep today's cap exactly.
- **What it does not fix:** a frame whose work takes longer than its slot. None did in these runs.

### Side finding: a WebGL buffer for every new attribute, every frame

- **What:** two meshes make new `BufferAttribute`s all the time.
  - `LipSheetMesh` replaces its `position`, `normal`, `foam` and `thickness` attributes and its index whenever the lip's parcels change, which is every sea snapshot (`src/scene/LipSheetMesh.ts` lines 391–396; also 401–403 and 434–437).
  - `EdgeWhitewater`'s mirrored copies take a new index every frame (`src/scene/EdgeWhitewater.ts` line 89), and they pick up the lip's new attributes.
  - three.js makes a new WebGL buffer for each new attribute and never deletes the old one. It drops it from its WeakMap, and Chrome frees it when the garbage collector reclaims the wrapper.
- **How much:** created-minus-deleted buffers climbed by about 330 a second (12,635 at 14:29:19 → 124,427 at 14:34:59, Ultra ride camera).
  - [attribute-churn.mjs](attribute-churn.mjs) found the meshes: 4.5 new attributes per rAF callback under `edge-whitewater`, and 2.25 on a mesh with the same four attributes.
  - [buffer-stacks.mjs](buffer-stacks.mjs) shows every `createBuffer` call coming from `renderer.render` in `drawPhysical`.
- **What it costs:** nothing measurable here. Over the run:
  - the GPU process held 344–350 MB;
  - the renderer held 1.02–1.13 GB;
  - the JS heap had a 16–45 MB sawtooth;
  - 64 textures, 56 programs and 107 listeners never moved;
  - GPU time per frame did not climb.
  - It is not the frame-gap cause: the gaps come and go while this climbs steadily.
- **A fix if wanted:** keep the attributes and copy into them, with `setDrawRange` for the live count, or `dispose` the replaced ones. Not built (outside this round).

### The files

- [frame-instrument.js](frame-instrument.js): the page-side recorder, injected before the page's own scripts. It records every rAF callback, GL object counts, GPU timers and the sea's clock.
- [frame-gaps.mjs](frame-gaps.mjs): the session runner (g13b-fps.mjs's launch and preset, extended). `--preset`, `--minutes`, `--gpu`, `--control` (reload, fresh Chrome, scale, stop), `--extra` (address additions) and `--survey=N` (menu-only loads).
- [replay.mjs](replay.mjs): replays today's cap and the locked cap on a run's raw timestamps. `--grid` fits one grid per page.
- [jitter-pool.mjs](jitter-pool.mjs): the jitter histogram. [table.mjs](table.mjs): the per-sample table. [classes.mjs](classes.mjs): the per-state averages and the drift fit.
- [ab-check.mjs](ab-check.mjs): the live A/B's arms, with which cap reproduces each sample. [counterfactual.mjs](counterfactual.mjs): today's cap over an arm's callbacks.
- [idle.mjs](idle.mjs): holds the page in the debugger for N seconds. [buffer-stacks.mjs](buffer-stacks.mjs) and [attribute-churn.mjs](attribute-churn.mjs): the side finding.
- Runs: `smoke`, `ultra-long`, `survey`, `high-long` and `ab-1-today` to `ab-4-today`. Each has the summary (`.json.gz`), the raw callbacks (`.raw.jsonl.gz`, gunzip before the replay) and the replay (`.replay.json`). The machine records keep load, power state, thermal state and Chrome's own processes only.

## Coordinator's review, Claude Opus 5.5 (2026-12-12, about 17:02 UTC, signed)

I checked the hand-back against the code, the tests and the saved runs. The builder's text above stands as written.

**The cause is accepted.** It is the 60 fps cap's rigid clock against Chrome's early rAF timestamps.
- At 6f761ac1, `advanceFrameClock` steps the clock by whole intervals from the first drawn frame, and `frameDue` allows 1 ms of slack.
- An early timestamp that lands inside that slack skips one display frame. The next one catches up.
- That makes pairs of 25 and 8.3 ms at the same 60 fps, which is the measured symptom.

**The switch is accepted for his decision.**
- With `?frameCap=lock` off, `lockedCap` is undefined and today's `frameDue`/`advanceFrameClock` lines run unchanged. Only that branch reads `lastRender`.
- `tsc` is clean, and `frameLimit.test.ts` passes 10 of 10 (rerun by me on a1844985).

**The A/B is confirmed** from `ab-*.json.gz`. The four arms ran 30 samples of 10 s each.

| Arm | 1 or 3 display-frame gaps per 10 s | Frames per 10 s | Lowest sea rate | Guard |
| --- | --- | --- | --- | --- |
| Today | 65.5 / 65.4 | 600.2 | 0.986 | stepped to 0.85 |
| Fix | 0 / 0 | 600.2 | 0.997 | stayed at 1.0 |
| Fix | 0 / 0 | 600.2 | 0.993 | stayed at 1.0 |
| Today | 63.8 / 63.7 | 600.2 | 0.977 | stepped to 0.85 |

- Under today's cap, the guard's 2 s readings dipped to 0.84–0.95 while the 10 s sea rate stayed 0.98–1.01. So the guard's step-down on Ultra looks like a reading of the uneven frames, not a sea that fell behind. That cause stays open.
- With the fix, Ultra stays at full scale. That is a visible change (sharper, about 1–2 ms more GPU per frame), so it goes to his eye with the fix.

**Put to him:** a yes or no on `?frameCap=lock` in his ride build and address, with the chart (the A/B and the 40-minute cycle).

**Noted, not urgent:** `LipSheetMesh` and `EdgeWhitewater` create new buffer attributes every snapshot or frame. Memory and GPU time stayed flat, so this is a later cleanup.

**His decision, 2026-12-12 at about 17:04 UTC (coordinator):** "Yes, add it". `?frameCap=lock` is merged into his ride build (aa575459, on 5193 since 17:05) and goes into his address. The switch stays off by default. `tsc` is clean on the merge, and these tests pass: frameLimit 10, seaGuard 25, BeachWalkSwitchOff 4 and barEdge 4. Ultra now stays at full scale under the lock; that is his to judge in play.
