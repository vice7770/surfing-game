# The cured picture guard, 79518e338, read a second time by Codex (gpt-6.3-astra, xhigh), 31 December, 04:05 to 04:14 UTC

The order: [picture-guard-again.md](orders/picture-guard-again.md). Its words as they came; what I checked of them stands in the [README](README.md).

## Wrong, worst first

1. **A sustained drop can pass as healthy.** `pictureGuard.ts:138–139,241–243,354`. At 75 Hz capped to 60, a 26.7 ms gap is legitimate occasionally. The guard accepts it every time. `due.mjs` got **37.5 fps for a minute** with 24 ms pictures, both GPU and CPU seas, versus 60 at half-width cost. The previous picture finishes before the next callback, keeping waits low. Also 48 fps at 144 Hz with 20 ms pictures, 25 at 75 Hz capped to 30. Count missed deadlines across a window.

   Runs below use this revision, simulated timings and replies, under `a scratch folder of its own`. Both focused test files passed, 38 tests. Hardware prevalence unknown. PG means `pictureGuard.ts`.

2. **The screen estimate can be wrong indefinitely.** PG:215,241–243, `frameLimit.ts:53–78`. From cold, 30 ms pictures teach a 60 Hz screen to accept 30 fps (`due.mjs`). Conversely, `duration.mjs` got 36,000 steps at full width in ten minutes starting at browser 30, but after five seconds at 60, the same browser 30 and 30 ms cost gave 35,840 steps and half width from 0.5 s onward. Even resize retained 144 Hz timing on moving to 75, still 94.6% width after 180 s (`displays.mjs`). Relearn both clocks on display changes. Trial smaller sizes and reverse ineffective cuts. Recompute native density too (`main.ts:481–483,2265,2303–2318`, read only).

3. **Auto can still save High incorrectly.** `main.ts:1244–1245,1317–1323`, `App.ts:765–776`. Ordinary Auto leaves SeaGuard active. `autoQueue.mjs` used the actual worker queue at 60 Hz, High replies 12/12/33 ms, 12 ms after shrinking. At four seconds width fell to 85%, yielding 0.942× and High versus 0.877× and Medium. Saved until redetection. Reset and suspend both guards for every trial. CardClock remains autoThirty-only. Menu exit restores protection before stepping.

4. **Sharpness sticks without overload.** `main.ts:1334–1337,1363`, PG:318–337,403–407,429–431. Mapping includes worker resumption during prefetch (`GpuBoussinesq.ts:557–560`). Three callbacks cannot exclude queued steps. `waitQueue.mjs`, 5 ms pictures, 3 ms waits rising to 8 every tenth step for four seconds then every thirtieth, held 70% for 200 s without a miss. Low also shrank. Uncapped 120/144 Hz swung down three times in 180 s (`swing.mjs`). Confirm sustained pressure before repeated cuts. Permit recovery through isolated spikes.

5. **Fallback warning fails.** PG:302–307,410–411,499. Six fences yield five readings. The guard requires six. `warnings.mjs` saw no warning from five 19 ms readings on CPU or 38 ms at 30. `pictureGuard.test.ts:64` supplies an extra reading. Consume five. Clear stale calm too (`reset.mjs`, switching 60→30 timed zero pictures in 60 s).

6. **Rest hides waves.** PG:247–257,283,390. `wave.mjs` fed 67 s at browser 30 then five at 60. An eight-second heavy wave stayed at 30 fps even after short pause, versus 57.9 after settings, new sea or expiry. R retains rest. Keep monitoring during rest.

7. **Ambiguous fences still mislead.** PG:494–507. Timeout works. Polling every second picture made 5 ms read 19.2 ms and halved width within two seconds (`delayed.mjs`). Reject ambiguous groups and retry.

8. **Sky race persists.** `main.ts:2112–2116,2129`. `sky.mjs` requested noon then sunset over dawn. Noon failed late, retry duplicated sunset after two seconds, first success discarded, duplicate failed. Dawn remained until another success. Gate both callbacks by request ID.

## Lesser risks

Suspension now cancels breathing and timing (`clocks.mjs`, 900/900 slow-motion steps). Pause still resumes with 3 then 2 steps. Reset elapsed (`main.ts:1282–1290`). Resize forces drawing. New seas clear wait history.

**Not yet. Reconsider when these traces pass with real fence and worker semantics, followed by a visible-window card check.**
