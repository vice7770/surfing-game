# Codex's review of the ride recording's code, 2026-12-29 19:40 UTC

By gpt-6.3-astra at high effort, word for word, on 4ea2823ee. Advice, not a decision. What was done about each point stands in `2026-12-29-record-a-ride-keeper.md`.


**Recommendation — hold the merge.** I found reproducible faults that can lose a recording, silently freeze its picture, or start recording after the player has switched it off.

Reviewed `001c72564..4ea2823ee`, matching `claude/record-ride`. The working tree remains clean.

- **340 tests passed** across all 12 changed test files.
- `npx tsc -b --force` passed here, including the previously reported problem area.
- I ran additional isolated checks against the actual TypeScript functions using simulated browser and graphics objects. No browser, gameplay runs or tuning runs.

## Findings, worst first

### 1. High — A failed picture can stop the game or prevent the file from being saved

`src/capture/pictureReader.ts:99–120,177–188`  
`src/capture/rideFilm.ts:71–81,164–180`  
`src/capture/RideVideo.ts:132–136`  
`src/main.ts:1226–1229,1668–1669`

A player records on a browser that exposes the required APIs but rejects an NV12 frame, or encounters a graphics error during capture.

There is no exception boundary around the capture callback. An exception while drawing can escape before the game schedules its next animation frame. An exception while collecting the final pictures rejects `film.end()`, bypassing cleanup and download.

**Reproduced.** I made `VideoFrame` construction fail during the final read. The recorder stayed paused, with one program, one vertex array, three textures, two framebuffers and four buffers still outstanding. I also made the credit texture upload throw. The exception reached the caller with texture unit 1 still active.

**Smallest cure.** Restore graphics state in `finally` blocks. Catch capture failures at the recording boundary, terminate capture independently of gameplay, and guarantee release and removal of the unload warning even when finalization rejects.

### 2. High — One failed fence can freeze the rest of the film

`src/capture/pictureReader.ts:161–188`

If `fenceSync()` returns `null`, the read enters `sent` without a fence. Collection examines only the first entry and requires it to have a signalled fence.

The same happens when a fence never signals. After the four buffers fill, every subsequent picture is discarded. The player can continue surfing for ten minutes with a reassuring red recording dot and receive a film whose picture stopped near the beginning.

The 400 ms limit applies only when ending the film.

**Reproduced.** One missing fence followed by nine otherwise successful attempts left four outstanding reads, no free buffers and no further delivered pictures.

**Smallest cure.** Treat a missing fence as a capture failure immediately. Give outstanding reads a bounded lifetime during recording and report or recover from a stalled reader. Do not silently continue indefinitely.

### 3. High — A late read can substitute another picture for the one requested

`src/capture/pictureReader.ts:61,106–120,167–174`

There are four readback buffers, but only **one** texture containing the converted picture.

The code draws into that texture and schedules its read eight milliseconds later. If the callback is delayed until another picture has been drawn, both reads can receive the second picture, with different timestamps.

This matters precisely when the machine is busy, during a resize, or when the browser delays timers.

**Reproduced.** I numbered successive draws and delayed their callbacks. The results were:

| Requested timestamp | Expected picture | Delivered picture |
|---|---:|---:|
| 100 ms | 1 | 2 |
| 133 ms | 2 | 2 |

**Smallest cure.** Keep a converted target reserved until its read has been submitted. Alternatively, detect that the target has been overwritten and discard the obsolete request, preserving the newer picture's own timestamp.

### 4. High — Recording can begin after the setting is switched off

`src/ui/App.ts:625–649`

Press V while the recorder module is still downloading. Switch recording off before the download completes.

The pending callback checks `this.filmed`, but fails to recheck `recordRides`. A pause or settings page still has `ride` as its base. The callback can therefore start a recorder whose button is hidden and whose keyboard toggle is disabled.

A delayed callback can also carry a press into a different ride.

**Reproduced.** I delayed the import, switched the setting off, called `syncVideo()`, then completed the import. `video.running` became `true`.

**Smallest cure.** Invalidate pending start requests when the setting changes or the session ends. Recheck the setting, current session and intended recording state after the import resolves.

### 5. High — A broken or prematurely ended file is reported as successfully saved

`src/capture/rideFilm.ts:77–80,144–155`  
`src/capture/RideVideo.ts:72,126–135`  
`src/ui/strings.ts:352–354`

A browser stops an MP4 early, the encoder fails, or the video track rejects frames.

The unexpected stop correctly calls `broke()`, but `RideVideo.stop('failed')` converts every nonempty result into `saved`. Even a partial header qualifies. Rejected frame writes are silently discarded.

**Reproduced.** An unexpected stop with a nonempty mock blob produced `saved`. In another check all three frame writes rejected, all three frames were closed, and no recording failure was reported.

There is a second problem. `rideFilm.ts:149` releases the reader before the unexpected-stop callback asks it to drain. I observed 79 attempts to inspect an already deleted fence during the resulting timeout.

**Smallest cure.** Preserve an explicit interrupted result. Offer whatever file exists, explain that the recording ended early, and handle recorder and writer failures. Make draining a released reader an immediate no-op.

### 6. High — Stopping and restarting quickly can leave a pending film unprotected

`src/capture/RideVideo.ts:38,84,126–136`  
`src/capture/rideFilm.ts:141,174–180`  
`src/ui/App.ts:609–618,652–665`

Record, stop, record again and stop again within a second. Both films are still being finalized because a short recording waits up to three seconds.

When the first finishes, `this.film` is empty. The shared `beforeunload` listener is removed even though the second file is unfinished. Closing the page then loses that file without warning.

**Reproduced.** With two unresolved saves, the warning was present. Resolving the first removed it while the second remained outstanding.

Other consequences of the same overlap:

- A previous film can announce its successful save over a new recording.
- Several encoders, sound taps and sets of graphics resources can coexist.
- Recordings started in the same minute request identical filenames. Browsers usually disambiguate them, but the application does not.

**Smallest cure.** Count unfinished films separately from the active one. Keep the warning until both counts reach zero, and associate notices with their recording. Include seconds and a collision suffix in filenames.

### 7. High — A saved controller layout can move Compress onto a button the player lacks

`src/game/Settings.ts:269–295`  
`src/game/Bindings.ts:229–244`

The new rebinding code checks the kind of controller in hand. The new saved-layout repair searches all buttons through `MAX_BUTTON`, including Steam Controller buttons.

**Reproduced using the previous revision's actual rebinding function.** I constructed an older layout by assigning Paddle's second slot to button 10, Retry's second slot to 7, and Call Left to 16. Loading it through the new sanitizer assigned **Compress to button 19**, which a standard controller lacks.

Without that last assignment it selected button 16, Home, which is also unavailable to gameplay on many controllers.

This happens with recording switched off.

**Smallest cure.** Apply the usable-button rule to migration too. Prefer accessible standard buttons and recover an accessible secondary binding before considering controller-specific buttons. Add this older-save fixture to `Settings.test.ts`.

### 8. Medium — The final pictures and sound synchronization are not guaranteed

`src/capture/rideFilm.ts:71–92,155–180`  
`src/capture/RideVideo.ts:89–118`

The timestamps come from `performance.now()`, so they advance independently of the recording's active-time clock.

**Reproduced at the generator input.** With a simulated 60-second pause, successive submitted timestamps were:

| Picture | Timestamp |
|---|---:|
| Before pause | 168,000 µs |
| After pause | 60,202,000 µs |

They remain ordered. Dropped pictures likewise retain their elapsed spacing. Whether the resulting file removes the pause correctly depends on the browser's recorder and track handling. I have no evidence here of a sixty-second gap in a real MP4.

The more concrete problem is ending. `rest()` drains the graphics reader, but does not wait for outstanding `writer.write()` promises. Pausing also leaves previously requested reads in flight.

**Reproduced.** The recorder stopped with a write still unresolved. Stopping while paused after the first requested picture delivered a frame to a recorder which had never resumed.

**Smallest cure.** Track and drain outstanding writes with a bounded timeout. Define which pictures belong on either side of a pause. Verify the resulting media timestamps and synchronization in an actual long recording before changing the timestamp clock.

### 9. Medium — The graphics context is not completely restored

`src/capture/pictureReader.ts:74–91,167–185,238–254`

The constructor, `read()` and `collect()` bind `PIXEL_PACK_BUFFER` and unconditionally restore it to `null`.

**Reproduced.** Starting with another buffer bound, both initialization and subsequent readback left the binding empty.

I found no current game code that deliberately leaves such a buffer bound, so I would not claim an existing visible corruption of the sea.

The reader also assumes default `PACK_ALIGNMENT`, `PACK_ROW_LENGTH`, `PACK_SKIP_ROWS` and `PACK_SKIP_PIXELS`. A nondefault layout can exceed its tightly allocated buffer or put the bytes in the wrong places. The constructor consumes outstanding GL errors belonging to the game.

**Smallest cure.** Save and restore the previous pack-buffer binding wherever it changes. Set a known tight pack layout around the read and restore the incoming values. Avoid consuming unrelated graphics errors without reporting them.

### 10. Medium — Ten minutes is a substantial memory commitment on the 8 GB machine

`src/capture/rideFilm.ts:19,73–80,144–150`  
`src/capture/pictureReader.ts:64–86`  
`src/ui/App.ts:609–612`

At the requested maximum settings:

| Retained data | Approximate size |
|---|---:|
| 600 seconds of video at 16 Mbit/s | 1,200 MB |
| 600 seconds of audio at 160 kbit/s | 12 MB |
| Four NV12 readback buffers | 12.4 MB |
| Converted target and CPU byte array | 6.2 MB |
| Full-size RGBA source target at 1080p | 8.3 MB |
| Eight outstanding NV12 frames | 24.9 MB |

**Calculated from the code.** The encoded payload alone is approximately **1.21 GB**, before container overhead. The browser may back some blobs with disk storage, so this is not a measured RAM figure. I did not establish that constructing the final Blob duplicates the entire payload.

All encoded parts remain referenced until completion, and the download URL remains live for another minute. Immediate restarts add further pressure.

**Smallest cure.** Add a cumulative byte limit alongside the time limit, with an honest early-save notice. Measure peak memory through finalization and a second recording on the 8 GB machine.

### 11. Medium — A controller-only start can produce a silent video

`src/ui/App.ts:601–604`  
`src/audio/GameSound.ts:41–53,85–99`  
`src/capture/rideFilm.ts:124–130`

A player navigates with a controller alone, with recording enabled in their saved settings, and starts recording using a rebound pad button before the browser has received a qualifying mouse or keyboard gesture.

`audioEngine` can still be undefined. The optional tap then supplies no audio track. Unlocking sound later cannot add that track to the already running recording.

**Read in code.** The existing pad-only sound check in `scripts/browser/menu-habits-check.mjs:48–49` already recognizes the gesture restriction.

**Smallest cure.** If the recording promises sound, require an available, running audio engine before starting. Explain the required key press or click when necessary.

The ordinary mute button is handled correctly. The tap is upstream of the mute gain.

### 12. Medium — Failed fallback initialization can leave a track open

`src/capture/rideFilm.ts:66–85,98–105,124–134`  
`src/capture/videoType.ts:5–7`

A browser provides `captureStream()` and `MediaRecorder`, but lacks `requestFrame()` on the track and stream.

The setting is offered. Starting creates a canvas stream and then throws before returning the shutter that owns it. The outer cleanup has no shutter to stop.

**Reproduced.** The simulated unsupported fallback released sound but never called `track.stop()`.

The generator construction and writer acquisition also sit outside the fallback's `try` block. A constructor failure can prevent an otherwise usable canvas fallback.

**Smallest cure.** Make each factory responsible for cleanup until ownership transfers. Include generator construction in the guarded path and stop every acquired track on failure.

### 13. Low — A song credit can remain in the black margin indefinitely

`src/capture/rideFilm.ts:105–115,188–203`

On the canvas fallback, start recording in a wide window and resize to a square or portrait window. A credit can be drawn partly or wholly over the new black margin.

When its five seconds expire, only the game rectangle is redrawn. The black margin retains the previous credit until the picture changes shape again.

**Reproduced in the drawing calls.** With a 1440 × 810 film and a square game, the game began at x = 315 while the credit began at x = 39. The next picture did not clear the margin.

The credit canvas also has no width constraint for very narrow films.

**Smallest cure.** Clear the previous credit rectangle when it changes or disappears, then redraw the game. Fit the credit to the available film width.

## What runs with recording switched off

The claim in `docs/magazine-menus/README.md:89` that nothing is made or listened to is too strong.

These are the changed runtime paths I found outside the enabled recorder.

| Location | Work that still happens |
|---|---|
| `src/main.ts:517,1669,2118–2124` | The optional callback field exists, every drawn picture checks it, and pixel-ratio calculation uses the new getter. |
| `src/start.ts:29` | The recording control handler is installed. |
| `src/game/Bindings.ts:6–9,20–24,54,85,117,171–179` | Record exists in the action tables and default bindings. Every held-action scan considers it. |
| `src/game/Controls.ts:167,185,208,314,385,436–441,464` | Keyboard and pad scans include Record. Pressing V reaches the recording handler during play. |
| `src/game/Settings.ts:176–184,229–298,351,378,482–489` | Defaults, loading, saving, conflict repair and every settings commit process the new action and setting. |
| `src/game/Bindings.ts:192–194,205,215–247` | The revised conflict, spare-binding and controller availability rules apply to other moves too. |
| `src/ui/App.ts:73–82,314–323,369,385–391,399` | Imports, fields, capability checks, a `RideVideo` instance, hidden button, wrapper row and the development hook. |
| `src/ui/App.ts:416–423,459,599–621,625–627,638–649,878,882–883,956,1447` | Visibility handling, recorder callbacks allocated at construction, repeated synchronization, hidden-button updates, settings context and changed ride DOM. |
| `src/capture/RideVideo.ts:4–8,35–56,89–91,126–128` | Module constants, state and date initialization, wait-state updates and inactive stop checks. |
| `src/capture/videoType.ts:2,5–7` | Browser and codec capability probing. |
| `src/ui/recordButton.ts:6–19` | Button construction, event handlers, hidden state, labels and updates. |
| `src/audio/AudioEngine.ts:73,337–348` | The ordinary output limiter now uses the extracted helper, with the same values. |
| `src/audio/MenuMusic.ts:69` | Current song metadata includes the licence. |
| `src/ui/settingsModel.ts:118–121,160,186,210` | The recording setting is offered where supported, its binding row filtered, and controller kind passed into rebinding. |
| `src/ui/SettingsScreen.ts:36–104` | Revised controller sampling, capture, cancellation and accessible labels. |
| `src/ui/magazine/SettingsPage.ts:16–32,45–79,112–147`, `extras.ts:5–13`, `settingsExtras.ts:2–3` | Deferred loading of credits and controls, changed drawing arrival and settings behavior. |
| `src/ui/magazine/controlsPicture.ts:30–39,51,171–255` | Record filtering, controller selection, highlighting, focus and visibility handling. |
| `src/ui/magazine/pages.css:279,312–377` | The new row and revised player, prompt, telemetry and notice layout rules. |
| `src/ui/strings.ts:309,348–354,471,490,508` | New labels, messages and the revised keyboard description. |
| `src/ui/App.ts:421–427,589,1806–1810` | Changed development-only performance logging and sound-check loading. |

**One observable regression is confirmed.** A synthetic Cmd+V during active play was cancelled and dispatched the recording callback even with the feature disabled. The application rejects the request only after `Controls` has consumed the key.

The hidden action can also receive another move's former key when the player rebinds V.

The smallest cure is to exclude inactive recording bindings before input dispatch and conflict resolution, while preserving the player's stored choice. Defer recorder-specific UI construction until enabled if the strict off-state requirement stands.

I found **no recording shader, readback buffer, encoder, audio tap or unload listener allocated by the ordinary disabled path**.

## Where I found no fault

- **Normal GL restoration.** `pictureReader.ts:238–254` restores separate draw and read framebuffers, program, vertex array, viewport, colour mask, scissor enable, other changed flags, both touched texture bindings and the original active texture. The scissor rectangle is untouched. Read and draw buffer selections are not explicitly changed.
- **Ordinary resize.** `pictureReader.ts:147–157` releases the old source target and replaces it. `rideFilm.ts:12–28` preserves the chosen film dimensions and fits the resized picture.
- **Context loss.** `App.ts:460–471,1149–1156` ends the session and returns to the menu. `gameWay.ts:98–105` makes recovery a reload. I found no path that intentionally resumes the old recording using a restored context.
- **Ten ordinary recordings.** My ten-cycle mock check ended with zero outstanding counted programs, shaders, vertex arrays, textures, framebuffers, buffers and fences. All ten video tracks and ten sound taps received their release calls.
- **VideoFrame ownership.** Successful generator writes transfer responsibility for closing the frame to the generator. Rejected writes explicitly close it. I found no demonstrated double close. Actual browser ownership and outstanding writes at shutdown remain unverified.
- **Colour conversion.** `pictureReader.ts:38–47` uses the correct limited-range BT.709 luma and chroma coefficients and NV12 ordering. `rideFilm.ts:74–76` declares matching matrix and range. The game outputs sRGB, so exact transfer-function fidelity through encoding and playback still needs measurement.
- **Ordinary state changes.** Offline pause, hidden document, leaving the session, disabling the switch, lesson overlays, repeated lesson attempts and the beach walk follow the intended state logic. Multiplayer continues recording while its sea continues behind the pause menu. Losing focus without hiding the document continues recording.
- **Existing V assignments.** An older save in which another move owns V keeps that move. The default keyboard picture shows Record in both positions when enabled and hides it when disabled. A standard pad begins without a recording binding, and the tested reassignment from Party works while the back-foot switch is off.
- **Object URLs.** Each successful download schedules revocation after 60 seconds. I found no permanent URL retention in the application path.

## What the checks do not establish

| Check | Remaining gap |
|---|---|
| `rideFilm.test.ts:33–58,109–177` | The graphics mock counts objects but has no actual texture contents or meaningful binding state. It cannot catch substituted pictures, incorrect packing or state corruption. |
| `rideFilm.test.ts:35–36` | The mock writer always resolves and `VideoFrame.close()` does nothing. It cannot prove exactly-once closure or shutdown under backpressure. |
| `rideFilm.test.ts:216–231` | Unexpected stop and unsupported fallback are checked separately. Neither verifies a playable interrupted MP4 or release of the failed fallback's video track. |
| `RideVideo.test.ts:80–93` | The first save finishes while the next film is running. Two simultaneously unfinished saves are absent. |
| `RideVideo.test.ts:155–163` | The test explicitly accepts a nonempty interrupted file being described as successfully saved. |
| `App.test.ts:1235–1334` | Uses a substitute film and save function. It does not exercise real encoder lifetime, delayed-import cancellation, hidden-document transitions, room recording or lesson restarts. |
| `record-check.mjs:20–30` | Counts recorder, audio destination and track creation plus live pack buffers. It does not count live textures, fences, frames, disconnected audio nodes or revoked URLs. Its own `films` array deliberately retains files. |
| `record-check.mjs:43–57,140–149` | Colour matching chooses the closest picture within ±250 ms. The corner check detects a changed patch, without verifying the actual credit text. Two synchronization marks cover approximately nine seconds. |
| `record-check.mjs:73,95–99` | Explicitly allows downloads and matches files by byte count. Browser refusal of repeated downloads and playback of the actual downloaded file remain unchecked. |
| `record-check.mjs:152–174` | Exercises ordinary repeat recordings, resize and context loss. The ten-minute case reduces `longest` to **two seconds**. There is no ten-minute memory or synchronization result. |
| `record-check.mjs:176–181` | Removing the generator exercises Chrome's fallback. It does not establish Safari or Firefox behavior. |

The performance measurements in `docs/magazine-menus/README.md:97–99` are useful evidence for the cost of capture over 60 seconds. They do not settle file integrity or memory at ten minutes.

## Merge decision

**Do not merge `4ea2823ee` into `main` as it stands.** Fix the capture failure and stalled-read paths, picture ownership, delayed starts, overlapping saves, interrupted-file reporting and controller migration first, then verify a real ten-minute 1080p file for playback, synchronization and peak memory on the 8 GB machine.