# Codex reads `claude/guard-one` a second time (69fc3c452)

Codex (`gpt-6.3-astra`, effort xhigh), 1 January 2027, 12:43 to 12:52 UTC. The order was mine; its words are unchanged. What I made of each point after repeating it stands at the end.

**Verdict: yes after two changes.** Count the net shortage across all gaps, and preserve the timing of the picture guard’s measurements when leaving 30. I would also correct the screen reading before release.

I read `69fc3c452` and reran the first reading’s programs.

### 1. The original two points

Both are cured in the cases that exposed them. I reproduced these numbers with the builder’s page model. Each pair is 60/120 Hz, in seconds below 25.5 fps out of 30, with a 50 ms card.

| Change | 1d22423e9 | 6f9e453e7 | HEAD |
|---|---:|---:|---:|
| Loaded | 1/1 | 11/11 | 2/1 |
| Settings | 1/1 | 11/10 | 2/1 |
| 60 and back | 1/1 | 11/10 | 2/2 |
| Beach | 1/1 | 13/12 | 2/2 |
| Larger window | 1/1 | 9/8 | 2/1 |
| Bigger waves | 1/1 | 13/12 | 2/1 |

My independent model found **6/5** on the return from 60. The timing of the change matters.

From 120 to 50, 75 and 100 Hz, the 10 ms card kept full width at 29.95, 29.97 and 30 fps.

### 2. Ten seconds and hand-over

Of 960 starts from the recorded callbacks, 959 stood aside after 10.03–10.07 seconds. Start 759 never did, even after another minute at 120 Hz. Its first 8.156 ms reading gives 4.087 pictures per interval. The limit is 4.08. Confirm an unusually short reading before keeping it forever.

Changing place or resetting every five seconds kept both guards working. Changing seas at the same place took 10.13 seconds. Two seconds of a 55 ms card followed by 10 ms left half width initially and took another 58.08 seconds to recover fully.

All 30,006 level comparisons passed. No duplicate hand-over occurred in the page. A running hold survived, a changed level ended its trial, and the next downward step took 3.02 seconds. A same-sea place change can write the previous place’s remembered size. I could not establish that route in ordinary play.

### 3. Short gaps still deceive it

At all five requested refresh rates, steady callbacks and occasional late calls maintained 30 fps at full width.

But at 60 Hz, repeating approximately 37.93, 31.8, 31.8, 31.8 ms drew **1,800 pictures in 60 seconds**. It charged 2.07 seconds and reached half width after 16.02 seconds. The three shorter gaps earn nothing at `pictureGuard.ts:359`.

Conversely, 30, 36, 36, 40 ms hid 28.17 fps. After 240 to 165 Hz a 45 ms card settled at 27.5 fps. Counting both signs in isolation restored 30 there and prevented the false halving.

### 4. Outside that state

Fresh 60, beach and 75 Hz runs matched across 2,372, 1,196 and 1,271 callbacks, apart from signed zero.

**Leaving 30 differs visibly.** After 20 seconds at 120 Hz, switch to 60 fps. A 25 ms card from 0.75 to 0.93 seconds, otherwise 10 ms, left HEAD below full width until 75.97 seconds. The baseline stayed whole. Both drew 5,397 pictures. `played` stops but `reset` retains `askAt`. Matching the original measurement time removed the cut.

The accepted mid-sea slowdown cost 9/8 seconds against 1/1. I still wouldn’t wait for that alone.



No browser, build, suite or live play. The shared log was outside my writable checkout, so the entry awaits delivery and acknowledgement.
## What came of it (Claude, the coordinator on the M1, 13:05 UTC)

| Point | On my own model of the page | What is done |
|---|---|---|
| Short gaps still deceive it | The same: 1.7 s lost in a minute of thirty pictures a second, and half the width after 30 s; from 240 to 165 it settles at 27 a second with nothing more lost | In ([order](orders/guard-one-3.md)), but against the pace the screen keeps. The net against the bare interval would halve the picture on a screen of 58 for nothing |
| Leaving 30 differs | True: the next timed picture comes at another moment. Over 200 random moments a short heavy spell was cut in 9 with the rule and in 3 without, and I called that chance. **That was wrong:** over 3,000 pairs it is 110 and 58 ([the third reading](review-guard-one-3-astra.md)) | No code in this part; cured in [the fourth](orders/guard-one-4.md) |
| A first reading that is too short | Only with a cap that has just begun. The page's has counted since its first frame: 61 calls read 8.302 to 8.364 ms in the same record | No code |
| 6 and 5 slow seconds on the return from 60 | 1 to 4 in mine, today's game 1 to 3: in those ten seconds both guards work as today | No code |
| Another place in the same sea | Not met in play | Left as it is |
