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