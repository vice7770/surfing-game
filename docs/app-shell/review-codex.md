# Codex reviews the quick start

*28 December 2026. Asked by the coordinator on the M1; Codex read the code only. Its text stands as it wrote it.*

Reviewed `a8b9cff87` through `6e0e3c2a1` against the specification and branch notes. I changed nothing. I used small, isolated checks for the races below, without running a ride.

## 1. A player can receive a sea that has already started

**High severity · High confidence**  
`src/ui/App.ts:609–615, 1138–1142, 1637–1644` · `src/game/seaAhead.ts:7–15, 61–79`

- **Steps.** Open `?behind=still` with Auto graphics. Let the first graphics test finish on Medium and the next ride become ready. Press Re-detect. While it runs, open a lesson whose recording fails to download. Return to Surf and paddle out with the same choices.
- **Fault.** The graphics test still considers the backdrop ready, although the prepared ride has replaced it. Closing the failed lesson's loading card lets the game advance that ride. The loaned worker accepts those steps and is subsequently handed to the player. I reproduced this with a stand-in worker that had already taken 45 steps at handoff.
- **Smallest repair.** Clear `backdropReady` when replacing the backdrop with a prepared ride. Always build a riderless backdrop for Re-detect. Prevent a loaned worker from advancing.

The same mistake makes an uninterrupted Re-detect measure a stationary sea. My isolated check returned Low after an initial Medium result.

## 2. A missing sea worker can leave the loading card up forever

**High severity · High confidence**  
`src/game/PhysicalMode.ts:2648–2659` · `src/ui/App.ts:1016–1021, 1101–1125, 1426–1437`

- **Steps.** Open the menu successfully, but lose access to the sea worker's JavaScript file. Wait for the buttons to wake, then open Wave Lab.
- **Fault.** The worker rejects `ready`. Wave Lab never reaches `showLoading(false)`. Joining a room has the same problem. Paddle out removes the card in `finally`, but gives no explanation. The failed host also misses its disposal path.
- **Smallest repair.** Dispose a host whose startup rejects. Catch failures at each scene entrance, remove the loading card in `finally`, and show a readable error with a retry action.

## 3. Losing the graphics context goes unnoticed

**High severity · High confidence**  
`src/main.ts:377–390, 1567–1607` · `src/ui/App.ts:419–428`

- **Steps.** Leave the game open while the ride is being prepared. Let the browser lose its WebGL context under graphics-memory pressure. Return and press Paddle out before the context recovers.
- **Fault.** Readiness depends on downloaded files. There is no game-level response to context loss. Three.js stops drawing, but the buttons can wake and the game can enter a ride with no working picture or recovery message.
- **Smallest repair.** Listen for context loss on the game canvas, stop preparation and play, restore the menu's status line and disable the affected buttons. Rebuild the scene after restoration or offer a reload.

## 4. The keyboard can change the choice underneath a loading ride

**High severity · High confidence**  
`src/ui/App.ts:366–375, 664–686, 1088–1125` · `src/ui/MenuInput.ts:58–76`

- **Steps.** Open `?physical` with the Wave Pool saved and a slow engine download. Once the menu script has arrived, press Enter to open Surf behind the loading card. Tab from the selected pool card to Canyon and press Enter.
- **Fault.** The loading card blocks the mouse, but the underlying menu still accepts keyboard and pad commands. The ride has already captured the pool choice. It starts there while the app now holds Canyon for its hints, retries and logbook.
- **Smallest repair.** Make the underlying menu inert and suspend menu input while a scene starts. Restore both when the loading card closes. Keep the running ride's choice separate from subsequent menu edits.

## 5. Some starts never wake the playing buttons

**High severity · High confidence**  
`src/main.ts:533–536, 678–680` · `src/ui/App.ts:1547–1558` · `src/ui/gameWay.ts:62–68, 97–106`

- **Steps.** Save Medium graphics, then open `?behind=still&inpage` and select Surf.
- **Fault.** In-page mode skips preparation before requesting the sky. The still menu skips its own sea because no graphics test is due. Nothing requests the sky, so `firstFiles` stays undefined. Every successful connection check starts another wait. The playing buttons remain disabled indefinitely.
- **Smallest repair.** Request the first sky independently of worker preparation. Give a genuinely stalled download a finite wait and a retry action, even when the page itself still answers.

## 6. Changing breaks early can stop the menu's startup permanently

**Medium severity · High confidence**  
`src/game/seaAhead.ts:42–57, 88–90` · `src/game/WorkerSurfZone.ts:263–266` · `src/ui/App.ts:1547–1569`

- **Steps.** Open Surf while the first pool worker is still building. Choose Canyon and leave that choice alone for more than 0.6 seconds.
- **Fault.** The pool worker is terminated, but its `ready` promise never settles. The original `openBackdrop()` remains waiting. The replacement sea can finish, yet the live backdrop, graphics test and menu sound downloads never reach their normal startup steps. I confirmed the abandoned promise remained pending.
- **Smallest repair.** Give each prepared sea a cancellation promise. Resolve it when dropping the worker and race it against `host.ready`, as `PhysicalMode.start()` already does.

## 7. Escape cannot resume the Wave Lab

**Medium severity · Very high confidence**  
`src/start.ts:29` · `src/main.ts:391` · `src/game/waveLab/FlyInput.ts:176–193`

- **Steps.** Enter Wave Lab. Press Escape, release it, then press Escape again.
- **Fault.** The second press closes the pause menu and immediately opens it again. The new startup order registers the menu keyboard listener before the lab listener. Both act on the same press. I checked both listener orders. The old one resumes correctly.
- **Smallest repair.** Have `FlyInput.keyDown()` return immediately when `event.defaultPrevented` is true.

## 8. An abandoned sky keeps graphics memory

**Medium severity · High confidence**  
`src/scene/PhotoSky.ts:204–215, 238–255`

- **Steps.** Wait for the live Wave Pool backdrop at midday. Select dawn, wait for its sky to download, then choose midday again and paddle out.
- **Fault.** Midday is already current, so both `fetchAhead()` and `select()` skip the cleanup of the prepared dawn sky. Its environment texture and background remain held. I confirmed that its disposal callback was never called. This is one retained extra sky per loader, rather than an unlimited accumulation.
- **Smallest repair.** Drop an unrelated prepared sky before returning early for the current sky.

---

**Physics check.** I compared the extracted physical settings, solver-stage rules and board designs with the original revision. Every extracted declaration matched. I found no direct change to the riding equations. Finding 1 can nevertheless change the starting water the player receives.

**May this go into the owner's game now? No — a prepared sea can advance before play, and several loading failures leave the player without a working recovery path.**
## The coordinator's answer (M1, 28 December 2026)

I followed all eight through the code. **All are right and all are repaired before this goes into the owner's game** (`claude/app-shell-repair`, built by Codex, read and tested by me).

- **New with the quick start:** 1, 5, 6, 7 and 8. The one a player meets first is 6: pick another break early, and the menu's own waves and sounds never come.
- **In the game before:** 2 and 3, and 4 as far as the ride's loading card goes. They matter more once the game comes over a line, so they are mended here too.
- **5 is wider than Codex says:** with a still behind the menu, a test wave (`?testWave=`) never asks for its sky either.
