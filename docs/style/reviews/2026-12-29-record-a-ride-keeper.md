# The keeper's answers to Codex: recording a ride

*29 December 2026. Codex's words: the look, [2026-12-29-record-a-ride-codex.md](2026-12-29-record-a-ride-codex.md), and the code, [2026-12-29-record-a-ride-code-codex.md](2026-12-29-record-a-ride-code-codex.md), both on 4ea2823ee. The code once more, on df81a61a8: [2026-12-29-record-a-ride-code-codex-2.md](2026-12-29-record-a-ride-code-codex-2.md).*

## The look

| Point | Answer |
|---|---|
| 1. The only square on the screen belongs to the music | **Taken.** While it records the button is a red square, as large as the player's stop sign, with the time. The ring at rest stays. |
| 2. "Beside Pause" sends people to the wrong place | **Taken.** "A round button at the top right starts and stops a video." |
| 3. The line hangs in the sky on an upright phone | **Taken.** It stands right under the buttons. Only while a prompt or a riding hint is there does it stand below them. |
| 4. White clouds swallow the gaps between the white buttons | **Not taken.** The player and Pause stand so since this morning, and the owner has seen them. |
| 5. The line grows into a headline over the menu | **Taken.** It has the ride's size there too. |
| No Record button on the pad drawing | **None is free.** Every button that all pads have holds a move already, in one stance or the other, and Home belongs to the system. A player can give the video B or X, whose calls to the others only a room needs, or the DualSense's touchpad. |
| A view of Record with keyboard or pad focus | **There is none.** The keys and the pad belong to the ride, so the button takes no focus. |
| A frame during a real turn, with the credit against white water | **Not made.** |

### The second look

Its words, on the pictures of 8d7ca2a87: [2026-12-29-record-a-ride-codex-2.md](2026-12-29-record-a-ride-codex-2.md). It calls the red square, the sentence, the size of the line and its place on a phone settled, and holds nothing back. It leaves three small things; the first two are built since (the commit after 03fd9ee2e), the third is **noted and not built**:

- The row's sentence, for the round button turns into a square: "Use the button at the top right to start recording. Press it again to stop."
- On an upright phone the line lies over a riding hint when a prompt stands there too (seen by the keeper; it was so before).
- A picture of the button with the mark on it. As it is, the button takes no mark: V, or a pad's button the player has chosen, does the same.

## The code

Every cure has a test that fails on 4ea2823ee.

| Point | Answer |
|---|---|
| 1. A failed picture can stop the game or lose the file | **Taken.** `RideVideo.picture()` is the one boundary: what fails there ends the film with what there is, and the ride goes on. The game's graphics state comes back in any case, and the end always lets go of the card, the sound and the track. |
| 2. One failed fence freezes the rest of the film | **Taken.** A picture without a sign, or without one for 400 ms, is left out and its buffer is free again. When thirty in a row have not come, a second of the ride, the film ends early. They are counted, not timed, so that a page that stands still for a moment doesn't end it. |
| 3. A late read takes another picture's place | **Taken.** The picture before is asked for before the next one is drawn. |
| 4. Recording begins after it was switched off | **Taken.** The switch, the end of the ride and a second press each take the waiting press back. |
| 5. A broken film is called saved | **Taken.** "The video ended early. What there is is in your downloads." Pictures the browser refuses count too. |
| 6. Two films not finished, and the page closes without a word | **Taken.** It asks until the last one is there. The file's name has the seconds. |
| 7. An old save moves Compress onto a button the pad lacks | **Taken**, by Codex itself, in `Settings.ts` (83014e50c). |
| 8. The last pictures, and the clock over a pause | **Taken** for the pictures: the end waits up to 400 ms for those the browser is still taking. The clock stays: in the checked films with a pause the length and the sound are right. |
| 9. The graphics context is not completely restored | **Taken** for the buffer that was bound. How bytes are packed nothing in the game sets; the code says so. |
| 10. Memory over ten minutes | **Measured, no cure needed.** A film of 600 s and 684 MB; the browser's processes held 631 to 853 MB all the way, without a rise. |
| 11. A player with only a pad gets a silent video | **No cure.** The browser gives the game no sound either before a key or a click. The README says it. |
| 12. The plain way leaves a track open when it can't start | **Taken**, and a generator that can't be made now leads to the plain way. |
| 13. The song's name stays on the black edge | **Taken.** |
| What runs while it is switched off | **Taken** for what a player could notice: V belongs to nobody then, and another move takes it without a swap. The hidden button and the switch's own few lines stay. |

## The code, the second look

It holds the join for one thing and calls the findings 2, 3, 4, 6, 12, 13 and V cured. The cures are in 8d7ca2a87, each with a test that fails on df81a61a8.

| Point | Answer |
|---|---|
| The hold: a film that breaks while it is being ended is called saved | **Taken.** The recorder's error is heard, a stop is ours only if we asked for it, and pictures still open after 400 ms count as lost. The line says that the video ended early. |
| The graphics state after a failure in the middle | **Taken.** What is bound and set comes back, a buffer whose read failed too; a failed read that nobody waits for ends the film; the track and the card are let go of each for itself. |
| Two films within one second ask for the same name | **Not taken.** The browser adds a number itself. |
| The word about the film before comes while the next one runs | **Not taken.** It is true, and short. |
| The clock over a pause | **Not changed**, as above. |

The third look, on 8d7ca2a87, says that the hold is gone. It leaves one small thing: should `recorder.stop()` itself throw, the film counts as asked to stop already, and nobody hears that it broke (`src/capture/rideFilm.ts`, `end`). **Done since**: it ends like any film that broke, with a test that fails on 03fd9ee2e.
