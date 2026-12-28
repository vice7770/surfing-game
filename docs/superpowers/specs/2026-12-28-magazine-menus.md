# Order: the real menus in look B, the surf magazine

*From the coordinator on the M1, 28 December 2026. Track: style. Branch `claude/magazine-menus`, from the finished `claude/app-shell`.*

The owner, 28 December: "i think b is a good base for what i want", and after the page of round 2: "looks great, exactly images of the game in a relaxed setting". So round 2 is the model, and it is now built into the real game: the owner opens a link, goes from the main menu to the water in this look, and then says what to change.

## Read first

- The kit on `claude/style`: `docs/style/kit/` with `kit.css`, `fonts.css` and the four font files, `move-film.js` (the frame's glide) and `kit.html`, whose part "A page" shows how a page is put together. The guide: `docs/style/README.md`.
- The page of round 2 to click through and its pictures: `docs/style/concepts/round-2/` there. It is the model for how everything moves; its code is a drawing, not to be copied into the game.
- How the start works now: `docs/app-shell/README.md` on `claude/app-shell`.

## One switch

`menuLook=magazine`, a word in the page's list (`breakline-switches`). Without it every menu looks and works as today, picture for picture. The first page has to know the look before any script file has come: one markup for both looks, if that is possible, and the kit's rules only below `.bl`.

**The paper** takes the light of the hour chosen last: white at midday, cool at dawn, warm at sunset. The owner was asked and hasn't answered yet, so one line must be able to make it always white. No evening: the game has none.

## The screens of this round

1. **The main menu.** Surf leads; Surf School, Multiplayer and Logbook follow; Wave Lab, sound, Settings and full screen are small words. The film stands in its frame at the right, with a caption and the strip.
2. **A page for each break,** in place of the long form "Pick a break". Canyon and Wave Pool, one step to the left or right apart. Every row of `surfModel` is there, "Practice" and the notes too. "Paddle out" is always in sight. The page opens on the last choice, so Home to the water is three presses at most.
3. **Your surfer** on a page of its own: every row of `SurferCard`.
4. **Settings:** the tabs and every row of `settingsModel`. The page draws whatever the list holds: the M4 Pro is adding a row, "Quick moves".
5. **The loading line** with real figures, and the failure with "Try again".

Surf School, Logbook, Multiplayer, Wave Lab, the pause and the end of a ride get their own pages in round 3. Until then they take the kit's paper, letters and buttons where that is simple. Where it isn't, the whole screen stays as it is today: never half and half.

## The film

- Behind these menus stands the kind `still` of `src/ui/behindMenu.ts`: a picture, then a film, and the game rests.
- One frame that belongs to no screen. It moves from its place on one page to its place on the next while the film runs on.
- First a still, then the film, and only when the ride is ready. The M4 Pro makes the good films (`docs/style/films/README.md`); until then take those of the concept page.
- After about 20 seconds without a touch the page slides away and the film fills the screen. Any key, click or pad button brings the page back and does nothing else.

## What must stay

- Every choice, how it is kept, the builder for an online room (`online`), and what a room's link does.
- Mouse, touch, keys, game pad and Steam Controller; the interface's size (0.9 to 1.5); less motion; what a screen reader is told.
- No page opens by itself after a ride (31 October). Muted while it is a test version (14 December). Labels over the running game stay plain (26 December). What one sees during a ride isn't changed here.
- Native CSS, no new package, the words in `src/ui/strings.ts`.
- The start stays as quick as on `claude/app-shell`: same tool, same lines, three starts each. The fonts may not hold up the first picture; only the heavy one (15 KB) is needed there.

## Proof

- Tests: with the switch off nothing changes; every choice of the old form can be reached in the new pages, with keys alone and with a pad alone; the film's frame survives a change of page; rest and waking.
- **Every shape of window.** The words take the room they need and the film gets what is left. Take over the two checks of the style, `docs/style/tools/shapes.mjs` (twelve sizes, normal and largest type) and `one-mark.mjs` (always exactly one yellow mark, also while the window has no keyboard yet), and let them walk the real menus.
- Pictures of every screen at 1280 by 720, 1920 by 1080, 944 by 1163 and on a phone held upright. Look at them yourself.
- The style keeper and Codex look at the pictures before the owner does.
- A page `docs/magazine-menus/README.md`: what changed, how to try it, the start times, what is open.
