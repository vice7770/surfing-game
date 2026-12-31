# Codex (Astra, effort xhigh) on the picture guard, the step clock and the sky's retries, 31 December 2026

Read on `58ff2bbcf` (`claude/play-notes-31`) against `ea8279bb3`; the order is [orders/picture-guard-look.md](orders/picture-guard-look.md). Its words, unchanged but for the path of its own folder. What stood up here when run again, and how much each thing weighs, stands in the [README](README.md), 31 December, the entry on the picture guard. `PG` = `src/game/pictureGuard.ts`.

---

## Wrong, in order of severity

I reviewed `58ff2bbcf` without changing the working copy. Scripts below are in a folder of its own. They use the actual guards, cap and extracted frame methods, with simulated callbacks, worker replies and fences. Numbers count requested sea steps. Hardware costs remain unmeasured. `PG` means `src/game/pictureGuard.ts`.

1. **The sea can lose nearly three minutes in ten.** `main.ts:1316–1320,1395–1401`, `PG:251–284,305–313`. Browser delivering 30 callbacks/s, limit 60 or screen. `area.ts`, using the guard’s own cost model, 30 ms at full size and 16.5 ms at half, reached half width in 1.13 s. Repeated breaths gave 26,000 steps instead of 36,000. SeaGuard reported 1.00× because it credits discarded time. Explicit 30 gave 36,000 at full width. Even a 5 ms card lost 160 steps (`cadence.ts`). **Stop repeated forgiveness when cadence cannot improve.** Budget against attainable cadence and preserve subsequent debt.

2. **Healthy screens can trigger permanent softness.** `PG:251–262,275–284,324–330`, `frameLimit.ts:79–89`. At 75 Hz capped to 60, normal gaps of 13.3, 13.3, 13.4, 26.7 ms trigger breaths. With constant 16 ms timing, half width by 4.99 s. At 144 Hz, ordinary 20.9 ms gaps exceed 20.833 ms. After 0.65 s of trouble, width stayed 68.5% through 200 s of 5 ms pictures (`more.ts`). Any late entry blocks growth. Missing fence readings also left width at 50% indefinitely. Count misses against actual cap deadlines, tolerate timestamp rounding, and allow cautious recovery without readings.

3. **Auto can save the wrong graphics level.** `ui/App.ts:768–776,2092–2099`, `game/Graphics.ts:187,241–249`. Only `autoThirty` suspends the guards. `auto.ts` fed 30 callbacks/s, 16 ms pictures and 5 ms worker replies. Two trials measured 0.723× and 0.721×, choosing Low. Suspending guards produced 1.000× and High. Suspend both during every benchmark.

4. **Suspension leaves a breath running.** `PG:177–181`, `main.ts:1313–1320,1396,1665`. Enter slow motion with ten pictures remaining. At 20 callbacks/s, `holds.ts` requested 600 steps in 30 s instead of 900. `edges.ts` accumulated 3,600 unread timings in one minute of slow motion or held Lab rendering. A minute’s pause inside a breath yielded an 8,592.9 ms picture reading. Cancel temporary sampling and breathing on suspension, discard pending measurements, gate timing on active play.

5. **The clock can poll forever.** `PG:372–398`, `main.ts:1117–1123`, `ui/App.ts:481–492`. Every timed draw inserts a fence, flushes and repeatedly posts messages. Signalled fences are deleted. An invalid head returning null produced 10,001 posts and zero deletions in 10,000 checks (`timers.ts`). Context loss stops gameplay until reload, restoration does not restart it. Stop both clocks, clear fences and close ports on loss. Bound polling. Two completions observed together measured zero instead of 18 ms. Reject ambiguous samples. Polling itself can delay pictures, by an unknown amount.

6. **Old decisions survive new settings.** `PG:164–173,201–215,279–282`. After 36 s at browser 30, resetting graphics and changing sea left 30.37 s of ignored pictures (`more.ts`), potentially 60 s. Clear idle deadlines and recent-breath history. `main.ts:477–480,2246–2248,2284–2299` also retains the old screen’s native density indefinitely. Re-resolve on density changes.

7. **Sky retries can discard a successful load.** `main.ts:2091–2113`, `PhotoSky.ts:204–220`. `sky.ts` started with dawn, failed midday, requested sunset, then fired midday’s timer. It requested sunset twice, discarded the first success and showed dawn when the second failed. Cancel superseded timers, share pending requests and guard both completion paths by request number. Permanent failure otherwise retains photo or paint and retries after 2, 6, 20, then 60 seconds repeatedly.

## Other risks and checks

- **Guards disagree.** `main.ts:2250–2253`, `PG:231,313`. `combined.ts` measured 18 ms at actual width 72.25%, recorded 18 ms full-size instead of 25.24. SeaGuard trials swung 85%→100%→85% after 16–17 s and again at 77–78 s. Record effective scale per fence and resize only when it changes.
- **Pause and hidden tabs.** `main.ts:1267–1287`, `stepClock.ts:23–29`. One second, minute, hour without callbacks, or a two-second stall, all resumed with 3 then 2 steps (`edges.ts`). Pause does likewise (`resume.ts`). Reset elapsed on resume. Hidden callbacks still advance the sea.
- **Clock.** `cadence.ts` counted 36,000 at 50, 59.94, 60, 75, 120 and 144 Hz, including uncapped holds. With 120 Hz, cap 30 and replies every fifth callback, 35,977 (`holds.ts`). Variable 13.33/20 ms cadence lost one second in 30 (`edges.ts`). ±0.1 ms jitter and duplicates held. Uncapped 1000,1016.7,1000,1033.3 gave three steps instead of two. Reject backwards timestamps before updating `previousFrame`.
- **Read only.** Rooms bypass both clocks (`main.ts:1040,1338–1345`). Lab has its own accumulator (`1411–1421`). Covered menus stop, ordinary retry keeps the sea, new seas reset steps but inherit or recall scale (`627–629,707–708,1270–1275`, `PG:201–210`). Resize forces drawing despite holds (`1659,2261`).

## Tests

All 34 passed. `pictureGuard.test.ts:33–53,83–88` substitutes its own cap, accumulator and perfect timings, always zero holds, and excludes `main.ts` from its drawing-only check. Its ten-minute, display and pause tests miss the failures above. `stepClock.test.ts:83–89` passes without resetting `last`. No integrated coverage of dual guards, suspension mid-breath, context loss, Auto, display changes or sky retries.

**Not yet. Reconsider after the timing, recovery and lifecycle repairs pass these traces and real-card checks confirm polling costs.**