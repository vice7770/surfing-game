# The keys, the pads and the page that shows them: a look at the code

Codex (Astra, effort high), 29 December 2026, on `main` after the keyboard and pad page came in (ef27c5bb2). It read the code and ran five test files; it had no browser.

## Findings, worst first

1. **High — One key can still trigger two actions.** `src/game/Bindings.ts:223–232`, `Settings.ts:237–265`. Bind Retry to Space. Paddle moves to R, but Compress keeps Space. Trying to compress now restarts the ride. The conflict survives reload. The standing drawing reports both actions. **Read, pre-existing.** Check every conflicting holder before committing a swap, and reject swaps that cannot free the input safely.

2. **High — A player can lose their only usable Pop up button.** `Bindings.ts:96,223–232`, `controlsPicture.ts:90–94`. On an Xbox pad, bind Camera’s empty second slot to A. Pop up retains only R4, which that pad lacks. On DualSense the remaining binding appears empty. **Read, pre-existing binding fault.** Count buttons available on the current controller before allowing a binding to be taken.

3. **Medium — Changing pads can swallow the chosen button.** `controlsPicture.ts:186–200`, `SettingsPage.ts:40,90–91`, `SettingsScreen.ts:73–86`. Start choosing a button with the mouse, then press one on a different kind of pad. If the picture’s frame runs first, `turned` redraws and cancels capture before the binding poll reads it. **Read, timing-dependent.** Defer the pad redraw until capture finishes.

4. **Medium — The picture can show the wrong controller.** `controlsPicture.ts:190–205`, `SettingsPage.ts:39–47`. Move the second pad’s stick. Its labels can light while the drawn stick follows the first pad. Disconnect the active pad and its legends persist until another is used. **Read.** Use `drivingPad` from `Sticks.ts:78` and one pad snapshot for legends and movement, including connection changes.

5. **Medium — Focus disappears on a picture redraw.** `controlsPicture.ts:230–236`, `SettingsPage.ts:103–116`, `parts.ts:30–35`. Focus Standing or Change keys, then use another controller. The picture removes the focused element before `redraw` records it. Focus can return to Gameplay. **Read.** Save the focus key before drawing the picture. List buttons already retain theirs.

6. **Medium — Screen readers cannot distinguish the two Shifts or hear capture begin reliably.** `SettingsPage.ts:51–56`, `SettingsScreen.ts:48`, `settingsModel.ts:127`. Both buttons have the accessible name “Crouch, Keyboard: Shift”. The old accessible name also overrides “Press a key…”. **Read.** Use the sided mark’s text and update the accessible name during capture. The drawing itself is announced once, but its promised equivalent list omits Pause.

7. **Low — Idle and hidden pictures keep polling.** `controlsPicture.ts:186–205`, `controls.css:35–39`. Shrink the window until the picture disappears. It still reads pads twice per frame. Small stick drift still writes transforms. **Read.** Reuse one snapshot, apply dead zones and suspend hidden drawing work.

## Other checks

- **Tested:** Reset, frame cancellation, off-drawing keys, older saves and unbound actions. Five individual test files passed, 65 tests.
- **Read:** Escape/B cancel capture. Leaving Settings disposes listeners and polling. The ride stays paused until Resume. Browser Back has no in-game history handler.
- Arrows and pad share spatial navigation. Full reachability and 1.5-scale layout remain visually unverified. Narrow windows retain the list. System light/dark settings leave the paper colours unchanged. Reduced motion suppresses transitions.
- **New players:** Surf School’s *Pop up* and *Paddle and catch* cards and lesson prompts name current bindings. Controls explains holding Paddle and lists Pop up. The loading card teaches neither. Ordinary prone riding retains “Pop up now” alone, confirmed by tests.
## What came of it

All seven are repaired on `claude/keys-repair`, by the same reviewer, read by the coordinator. For each one a test failed before the repair. The two old faults (1 and 2) were there before the new page: the picture only made them visible. A save that already holds such a double is repaired when it is loaded: the move that works lying down and standing keeps the key.
