# Codex's second and third look at the ride recording's code, 2026-12-29

By gpt-6.3-astra, word for word: first on df81a61a8, then on 8d7ca2a87. Advice, not a decision. What was done about each point stands in `2026-12-29-record-a-ride-keeper.md`.

## On df81a61a8

**No — hold `df81a61a8` until a recording that fails during finalization can no longer be reported as successfully saved.**

## 1. First review revisited

290 tests passed across seven files. Running those same tests against `4ea2823ee` produced 26 failures. Each regression test cited below failed there.

| Finding | Verdict and evidence |
|---|---|
| 1 | **Partial.** Picture exceptions and rejected endings are contained. Nested cleanup failures remain. |
| 2 | **Cured.** Missing and stalled fences recover. Sustained failure ends recording. |
| 3 | **Cured.** Three immediate draws deliver pictures 1, 2, 3 in order. |
| 4 | **Cured.** All three delayed-import cancellation tests pass. My immediate off/on check also passed. |
| 5 | **Partial.** Unexpected stops and rejected writes report interruption, except during finalization below. |
| 6 | **Cured for unload protection.** Two unfinished saves retain the warning. Notices and filenames remain imperfect. |
| 8 | **Partial.** Outstanding writes are awaited for 400 ms. Expiry is silent. The timestamp clock is unchanged. |
| 9 | **Partial.** Ordinary pack-buffer restoration passes. Exceptional paths still leak graphics state. |
| 12 | **Cured.** Unsupported fallback stops its track. Generator construction failure reaches fallback. |
| 13 | **Cured for stale credits.** The margin is cleared when the credit disappears. Very narrow credits remain unconstrained. |
| V off | **Cured.** Keyboard and pad dispatch tests pass, as does rebinding V without a swap. |

## 2. Remaining faults, worst first

**Hold — false success during shutdown.** `src/capture/rideFilm.ts:94–98,172–179,210–225`. Stop recording and immediately start another. I injected an encoder error into the first during its real shutdown delay. The second continued correctly, but the first announced `saved`. Three permanently pending writes with a nonempty mock blob also produced `saved`, despite zero successful writes. Listen for recorder errors, distinguish requested from unexpected recorder stops, and mark expired writes interrupted.

**Follow later — exceptional graphics cleanup.** `pictureReader.ts:106,128,176–185,206–210,252–256`, `rideFilm.ts:99`. A forced early read failure stranded one bound buffer. The timer version escaped and reported success. A frame failure followed by a throwing track stop stranded four buffers. Restore bindings and upload flags in `finally`, return failed buffers, catch timer errors and release the reader independently.

**Follow later — overlapping notices.** `RideVideo.ts:31–34,167`. Rapid recordings can request identical filenames and announce the previous save over the current recording. Add a collision suffix and associate notices with their take.

**No production fault found** with missing `record` bindings. Raw incomplete tables throw in `Bindings.ts:175` and `settingsModel.ts:129,211`, but `Settings.ts:445,491` repairs them before either consumer.

## 3. Recording switched off

Yes. `Controls.ts:389,458–461` adds a setting lookup and action deletion per poll. Record still participates in binding scans. The hidden UI, capability probe and optional picture callback remain. No encoder, graphics capture resources or recording audio tap are created. No browser measurements were run.

## On 8d7ca2a87

Yes, `8d7ca2a87` may go to `main`.

**The hold is gone.** Both injections against the real `startFilm()` passed. An encoder error during the wait before `recorder.stop()` and writes that never resolve each report failure exactly once. The surviving footage is retained, and `RideVideo` announces “ended early.”

**No regression found.** A normal film finishes cleanly. Concurrent ends share one promise. The ten-minute limit still reports `full`. Leaving in the first second retains the existing startup wait and saves available footage. Without a single picture, it reports failure.

**The smaller fixes are good.** Buffers and graphics bindings are restored after throws, timer errors reach the failure handler, and a throwing track stop no longer prevents reader or sound cleanup.

**One non-blocking follow-up.** If `recorder.stop()` itself throws synchronously, `asked` is already true, so the catch suppresses the failure notification (`rideFilm.ts`, lines 222–230). A partial file could still be called saved. This is a separate, unlikely exception path.

All 45 capture tests passed through the prescribed wrapper. No browser used. No files changed.
