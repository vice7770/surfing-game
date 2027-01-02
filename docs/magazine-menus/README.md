# The menus as a surf magazine

*28 December 2026, branch `claude/new-menus`, on its way to `main` by the owner's word. The order: [2026-12-28-magazine-menus.md](../superpowers/specs/2026-12-28-magazine-menus.md). The look: look B, round 2, in [the style's guide](../style/README.md).*

## How to try it

- The look is switched on: open the page as it is. `?menuLook=today` shows the menus as they were, `?menuLook=magazine` brings the look back.
- The switch is a word in the page's own list, `breakline-switches` in `index.html`. Take `menuLook=magazine` out there and every menu is the old one.
- The paper takes the light of the hour chosen last. To keep it white at every hour, write `data-paper="white"` on `#app` in `index.html`.

## What is new behind the switch

| Page | What it does |
|---|---|
| Main menu | The words can be pressed before any script has come. The strip fills with the six pictures of a ride as the first files come. |
| Canyon, Wave Pool | One step to the left or right of each other, in place of "Pick a break". Every row is there, and the sizes are a table: height, name, seconds between waves. Home to the water is two presses if nothing is changed. The note about the big-wave light shows only at dawn and sunset, on the Canyon's page and with the pool's Peeling tube, and its place stays free at midday and with Training: nothing moves when it comes or goes. |
| Your surfer | A page of its own, with the live figure where the film is. She is first seen from the front. The sun stands behind her there, so a soft light goes round with the camera (`SURFER_ANGLE` and `SURFER_FILL` in `SurferPage.ts`); the old card has none. |
| Settings | Draws the rows of `settingsModel` and adds Credits from `src/ui/credits.ts`. A pad can move a slider or open a link. |
| Settings, Controls | At the top stands one drawing: the keyboard, the Steam Controller from the front and from the back, or the gamepad, with the name of each move at its key: "Lying down" or "Standing". What is plugged in opens first, and "Connected" stands under its name: a Steam Controller as itself, a DualSense as the gamepad with its own letters and lay, any other pad as the gamepad; of two, the one touched last; with nothing, the keyboard. A pad that comes takes the drawing along; when it goes, what is left shows. The two arrows lead to the drawing before and after, round and round, with a small sign of what comes there; once one is pressed, that choice stays until the page is opened again. The drawings come from the player's own keys and buttons, so a changed one moves at once; what is held down turns dark, at the pad and beside the name. A key that is not in the drawing (F7, the number pad) is named under it. Keys are changed in the list below, where each has its own shape and the pad's buttons have the names of the pad that is drawn; "Change keys and buttons" leads there. At the Steam Controller's drawing "Connect Steam Controller" asks the browser for one while none is there. A drawing needs 714 dots of width for type of 14: a window of 1024 by 768 has them, and beside a paused ride too (where less than 120 dots of film would be left, the page takes the whole width); a phone, or less than 1000 dots across, shows only the list, without arrows. |
| Changing a key or button | Give Space to Retry and both moves that shared it take R. If any move would lose its last input, the whole change is refused. |
| Older saves | Where two moves clash, the one that works lying down and standing keeps the input. The other keeps its spare or gets a free replacement. |
| The last button | Only buttons on the pad in hand count. With no pad, the standard layout counts. Button 17 is also the DualSense touchpad, and 17 to 21 are on the Steam Controller. |
| On the way to a ride | The page slides away, the film has the window, and one small label says "Paddling out…". |
| Left alone for 20 seconds | On the main menu and on a break's page the film has the window. Any key, click, pad button or move of the mouse brings the page back and does nothing else. While the game is on its way, or can't come, the page stays: its line has something to say. |
| Logbook | The bests of both breaks as a table. Under each ride one plain sentence says how it ended; a press opens the whole line of what let go (`endingLine`), the next closes it. The arrows or a pad walk down the rides. An empty book has only the word "Surf". |
| Multiplayer | Write your name, visit Your surfer, join by code or open Make a room. A room link fills in the code. |
| Make a room | Choose a break, conditions and player limit. The film and paper follow the room until you leave, and your own ride stays as you chose it. |
| Surf School | The lessons as a table; the mark begins on the first one not passed yet. The two starts of Free Practice stand under the introduction where the window is wide and high enough for all of it, and there left and right lead from the lessons to them and back; else, or when something has to be said about the loading, below the lessons. |
| A lesson's card, How to… | A paper beside the wave, which stands still. The camera is at the surfer already, as Start will show them. Where the words are longer than the paper, up and down read on. Esc or B leads to the lessons, in the middle of an attempt back to the wave. |
| Lesson passed | A low band of paper; the wave stands above it. Under "Next lesson" stands which one that is. |
| The pause, of a ride, the beach, a lesson and the Wave Lab | The paper comes from the left, in a tall window from below, and the picture moves by half of it, so the surfer stays in sight. "Resume" leads. The picture is back at its place within a quarter of a second, and only then the sea moves. |
| Settings from a pause | On the pause's own paper: a change can be seen on the wave at once, and nothing moves on the way in or out. The rows are those of the main menu's page. Back, Esc or B leads to the pause, with the mark on "Settings". |
| Over a ride and at the beach | The music player sits to the left of Pause. Its record stays still over the water and turns on the pause page while music plays. In narrow windows it drops the name first. On a phone the prompt starts below the buttons. The speed and meters stay on the water. |
| Recording a ride | Under Settings, Gameplay, “Record your rides” puts a round button left of the player, at the top right. A press, or V, starts a video of the ride and the next one saves it; while it records the button is a red square with the time. See [below](#recording-a-ride). |
| Wave Lab | A tool: every control where it was, with the kit's paper, letters and buttons. |

Still in the old look, whole: the sound check of the Wave Lab (a tool for us). The card at the end of a ride has no new look, because it never comes: the owner took it away on 31 October (`showsEndCard` in `RideEndCard.ts` always says no). In a room with others the music player joins the old display and pause panel. The order for these pages was [round 3](../style/orders/round-3.md).

## Where things are

- `index.html`: the main menu's markup, the film's frame with the names of its files, and the script that picks the look before the first picture.
- `src/ui/magazine/home.css`: the values and what the first page needs, inside the page. `pages.css`: the rest. The names are the kit's.
- `Magazine.ts`: turning pages, the papers beside the game, the one yellow mark, the step from word to word, the rest. `FilmFrame.ts`: the frame with the pictures and films. `WavePage.ts`, `SurferPage.ts`, `SettingsPage.ts`, `LogbookPage.ts`, `OnlinePage.ts`, `SchoolPage.ts`, `PausePage.ts`: the pages and papers, on the models of the old screens.
- `controlsPicture.ts` and `controls.css`: the drawn keyboard and gamepad, and which drawing shows. `steamPicture.ts`: the Steam Controller. `padParts.ts`: the names of the moves, their places beside a pad and the shapes of its buttons, for both pads. `src/ui/inputMarks.ts`: the shape of one key or button, for the drawings and the list.
- What stands over a ride and in the Wave Lab has no page of its own: `RideHud.ts`, `BeachScreen.ts` and `WaveLabScreen.ts` serve both looks, and two parts of `pages.css` with their names dress them.
- `public/films/`: the thirteen scenes behind the menus, each a film and its first picture by one name: `canyon-midday.mp4`, `canyon-midday.webp`. An hour can have more scenes (`canyon-midday-2`, `canyon-midday-3`). These are the small files (1080 lines); `public/films/sharp/` has every scene once more in 3840 by 2160 (`.mp4` in HEVC, `.avif`), for a screen with more than 1200 lines of its own pixels; the sharp film comes only where the graphics chip plays it. The one list is `menuFilms.ts` in the root; the build writes on `#frame` which of them are there. An hour without a film shows its still, and without a still the film of midday. How they are made: [the films](../style/films/README.md).
- The order on the main menu (`filmRound.ts`): one round of all scenes, laid out so that two beside each other are never the same break at the same hour. Pictures come first, five seconds each; a scene whose film has come shows the film instead, and once enough films are there only films run. On a break's page stands that sea alone, its picture and then its film. `filmStore.ts` comes by `import()` after the page's first script; without it the pictures go on alone. It fetches the films one after the other, only once the game's own files are there, stops while a ride is on its way, goes on from where it was, and keeps them in the browser's store for the next visit. With less motion there is one picture; a player who saves data, or whose line is too slow, gets pictures alone.

## The checks

```sh
npx vitest run src/ui src/capture src/menuBundle.test.ts src/game/Bindings.test.ts src/game/Settings.test.ts
npx vite build --outDir <folder>
node scripts/browser/magazine-check.mjs <folder>
node scripts/browser/menu-habits-check.mjs <folder>
node scripts/browser/pause-check.mjs <folder>
node scripts/browser/music-check.mjs <folder>
node scripts/browser/record-check.mjs <folder>
node scripts/browser/start-check.mjs <folder> --look=magazine   # and --look=today
```

`menuBundle.test.ts` belongs to every change of the menus: it weighs the page's first script, which has to be there soon on a slow line (90,000 bytes packed, 88,425 on 29 December 2026). What the first page doesn't need comes later by `import()`, as the drawing of the keys and the credits do (`extras.ts`).

`magazine-check.mjs` walks the real menus, including the Logbook empty and with rides: windows of twelve shapes with the normal and the largest type; the same with and without a song, where nothing may move; the name of every song, readable whole when it begins, with the sound on; the note about the big-wave light, which comes and goes without moving anything; exactly one yellow mark at every step; every part by the arrows alone; on Settings, Controls every key and button of the list in the drawing or named beside it, for three kinds of pad, as they come and with changed keys, nothing touching and nothing under 14 px (`keys`); there too, which drawing opens for what is plugged in, pads that come and go, the arrows by mouse, key and pad, and each drawing whole in five windows and beside a paused ride (`views`); from the menu into the water with a pad alone; the rest and what wakes it; the film running on from page to page.

`menu-habits-check.mjs` tries what only a real browser can say: a key's change that is left, the sound's word from the first press on, the sound with a pad alone, presses before the script has come, less motion while a film runs, a film that stands still, the wheel, a second window.

`pause-check.mjs` plays: where the paper, the picture and the surfer are, for each kind of pause and for a lesson's papers, in five shapes of window; the settings of a pause, where nothing may move and a change must be seen on the wave; ten pauses in one ride, picture by picture; the camera at the start of every lesson; less motion; the words over a ride and the Wave Lab beside the old look, box by box.

`record-check.mjs` records rides and a walk and plays the files: the pictures beside the game's own, the length, the sound, the song's name, a changed window, a lost graphics card, a film that breaks off in the middle, a recorder that comes too late, the browsers that record the plain way or not at all. `--films=<folder>` keeps the files.

The tools that measure the game press the menus from before (`menuLook=today`): `scripts/browser/cdp.mjs` asks for them unless the address names a look.

## The start times

Not measured yet. To come: three starts each on 50, 10 and 3 Mbit/s with `scripts/browser/boot-times.mjs` (`--look=magazine` for this look), beside the same starts of the build before. Known already: `index.html` is 9.7 KB packed (gzip); the build before had 5.9 KB.

## The songs

The test game starts muted. On a ride, press Play beside “Sound off” to turn on the game and start the music. The same song continues through loading, the ride, a walk, a lesson, the Wave Lab, pauses and their settings. It plays 4 dB lower in the game. The Wave Lab has the player on its pause paper only. Use the arrows or pad on the paper. Over the wave, a click gives the keys back to the surfer.

Under Settings → Audio, “Music while you surf” starts on, including for old saves. Switch it off for music in the menus alone. Setting Master or Music to zero hides the player too. The old look (`?menuLook=today`) keeps its menu music and has no player.

Stop keeps the place until Play, Next or Previous. Previous goes back a song in the first three seconds and otherwise starts this one again. Next follows the songs already heard, then picks by the hour. The 1.5 second gap comes only after a natural ending. Where supported, the browser’s media keys do the same.

Two songs suit the day, two the evening and two either hour. The build reads `public/music/songs.json`. The makers and licences are in `public/music/CREDITS.txt`. On the main menu a name too long for the line takes the place of the film’s caption for six seconds when the song begins.

## Recording a ride

The switch is off at first. Then no button is to be seen, V belongs to nobody (another move can have it without a swap), and no recorder, no sound for it and nothing on the graphics card is made. It is not offered in the old look, nor where the browser can't record.

- **What is in the video.** The game's picture without words and buttons, in the shape the window had at the start, at most 1920 by 1080, thirty pictures a second. A window that changes in the middle is fitted in, with black beside it. The sound is taken before the mute, so a muted game still gives a video with sound. A player who has touched nothing but a pad since the page was opened hears no game at all, because the browser waits for a key or a click, and has no sound in the video either. Each song's title, maker and licence stand in the lower left corner for its first five seconds: the songs are CC BY 4.0 and ask for it.
- **When it ends.** With the second press, on leaving the ride, when the switch goes off, when the graphics card is lost, and after ten minutes (`LONGEST`). When something fails, the browser takes no more pictures, or none has come for a second of the ride, it ends early, and the line says so; the ride itself hears nothing of it. In a pause it waits; in a room with others the ride goes on, and so does the video. Closing the page asks first, until the last video is in the downloads. The file comes half a second after the end, that of a film under three seconds a little later: the recorder waits for its last pictures.
- **With a pad.** No button is free in both stances, so none is set. A player gives it one in Settings, Controls: B or X, whose calls to the others only a room needs, or the DualSense's touchpad.
- **Where it goes.** Into the browser's downloads, as `Breakline Canyon 2026-12-29 15.48.03.mp4`. Nothing is sent anywhere. Chrome may ask once whether the page may download several files, when a second video is saved without a press (by leaving the ride, say).

`src/capture/`: `RideVideo.ts` is the course of it (time, pause, songs, end), `rideFilm.ts` the file and `pictureReader.ts` the way out of the graphics card: these two are fetched only once the switch is on. `src/ui/recordButton.ts` is the button. `App.syncVideo` tells it what the ride does.

**Why the picture is read in such a roundabout way.** The sea is worked out on the same graphics card. The plain way, drawing the game's canvas onto another one, made a third of its steps late on an M1, and the sea guard then took the game's picture down from 1440 to 884 dots within a minute. A smaller video did not help. So `PictureReader` copies the picture inside the game's own WebGL context, turns it into film colours there, and reads the bytes 8 ms later. Browsers without `MediaStreamTrackGenerator` (Safari, Firefox) get the plain way, and with it perhaps a smaller picture of the game while they record.

Whole rides of 60 s on the M1 (Medium at 30, Canyon, 1440 by 810, the sea guard on), in turns: without the recording 29.96, 29.31 and 29.98 real pictures a second, with it 29.97, 29.97 and 29.99. The game's picture kept its 1440 dots in five of them; in the second ride without it the guard went down to 1040 by itself. Five more after the repairs that followed the review of the code: 29.92 and 29.98 without, 29.94, 29.87 and 29.96 with it. Four of them kept 1440; one with the recording had 1224 for its first twenty seconds. Low at 60, two rides each: 59.48 and 60.00 without, 59.94 and 59.99 with it, and the picture kept its 1080 dots in all but one ride without. That is why the film takes thirty pictures a second, not more: with all sixty Low fell to 53.8 and 58.4.

One ride with the recording on for the whole ten minutes (the same ride, Medium): it ended by itself, with 600.0 s and 684 MB in a file that plays to its end. The browser's processes held 631 to 853 MB from the first minute to the last, without a rise, so the film does not lie in the memory. The game gave 29.7 to 30.0 real pictures a second in nine of the minutes and 27.6 in the ninth, when the system itself was at work (load 17.5). The sea guard took the picture from 1440 down to 1224 dots twice before that and gave them back; in that minute it went to 884 and was at 1224 again when the film ended. A ride of that length without a recording was not compared.

## What is open

- **Films.** All six are there since 28 December 2026, made on an M4 Pro ([how](../style/films/README.md)). The pictures of the strip were taken at midday and look so at every hour.
- **Safari.** Our own server sends films and songs in parts now, which Safari asks for (`server/staticFiles.ts`). Nobody has looked at the menus in Safari yet.
- **"Connect Steam Controller" on the main menu: for the owner to choose.** At 1440 by 810 it takes the room of the song's name, so beside it only the record and the three music buttons stand (the name comes for six seconds when a song begins, see above). It stands on the main menu only while the browser knows a Steam Controller that is not connected yet, and its row stands in Settings, Controls, already. On a phone with large type (from about 1.25) the song's line is left out on the main menu and on a break's page.
- **Settings, Controls, a button the drawn pad lacks:** the list offers R4 while the gamepad without rear buttons is drawn.
- **Settings, Controls, beside a ride at 1280 by 720:** nothing shows that the list follows below the Steam Controller.
- **Not looked at:** Safari, Firefox, a real phone, a real pad and a screen reader. The checks run in a hidden Chrome, and the pad in them is a pretended one.
- **First visit.** The film doesn't wait for the test of the graphics any more. On an M1 it ran 4.1 to 5.0 s after the page was opened (five first visits, hidden Chrome, two pixels to a point); before, it took 26 and 29 s (two visits). See [the quick start](../app-shell/README.md).

## For the next builder

**How it hangs together.** `App` stays the one that knows which screen stands. When `#app[data-look]` says magazine it makes one `Magazine`, and that is all it does differently: `render()` asks for another page, and `show()` hands the change to `turn()`. Without that word on `#app` no `Magazine` exists. Each `?.` on `magazine` in `App.ts` is a place where the two looks part.

- `Magazine` holds what belongs to no page: the classes `bl` and `bl-app` on `#app` (all new CSS stands below them), the mark, the rest, the song's line.
- `FilmFrame` is the picture. It stands in `#app` beside the pages, so it lives on when they change. `move(change)` does a change of layout and lets the frame glide from its old place to the new one: put every change of layout inside it.
- A page is a function that gives back its root. It draws its rows from the old screen's model and calls the old handlers. `parts.ts` has the words, choices and `redraw()`, which keeps the mark on the part with the same `focusKey`.

**What `Magazine` must be told when a page comes or goes**

1. The page's `ScreenId` in `PAGES` (`Magazine.ts`) if it stands over the main menu, in `SHEETS` if it is a paper beside the game. An id that is in neither gets the old look, whole.
2. `data-bl-page` on `#app` is that id. Give it a grid in `pages.css`, for wide windows and for tall ones. `data-nav-default` marks the word that is first.
3. A slot `[data-line]` takes the game's quiet line and `[data-song]` the song's. Without a slot it is simply not there.
4. `turnWave` is set by a break's page alone; `turn()` clears it.
5. `RESTS` lists the pages that may give way to the film.
6. A page that holds something open gives its `dispose` to `App.disposeScreen`, as before.

**A paper beside the game** (`SHEETS`) is not a page: `#app` gets the class `is-beside` and no `bl`, so its root carries `bl` itself, with `bl-sheet`. The game's own picture, `#scene`, moves by half of the paper with CSS (`--bl-sheet`, `--bl-make-room`); nothing is drawn anew. To the game it goes only through `App.home()`, which lets `Magazine.leave()` bring the picture back and calls the game after that; until then no key counts. That is a quarter of a second after "Resume"; a `show()` in it would bring the paper back and end the way home. None can come there without a press: of the calls of `this.show()` in `App.ts`, those that nobody pressed for run on other screens only (a lesson being ridden, the main menu, Multiplayer, a room), or lead out of the pause themselves.

**Who calls what.** `App.frame()` calls `tick()` in every picture: it keeps the mark and counts the quiet time. `MenuInput` calls `step()` for an arrow or a pad, and `wake()` for a new press on a pad. `rest()` counts only while neither a notice nor the game's line stands: what must be read has to be one of the two. Keys, clicks and the mouse are heard first by `touched()`, before anyone else. `App.showLoading()` calls `wait()`: the page slides away and only the card's words stay.

**Traps**

- `.ui` is `display: contents` under `.bl-app`: its children are the grid's children, and `position: absolute` in them is measured from `#app`.
- Under the loading card everything is `inert`, and nothing there can take the focus. `tick()` rests then.
- The tests have no browser: `testPart.ts` stands in for an element. Give it what a page newly asks of one.
- `redraw()` and `store.subscribe()` make new elements. Don't keep one over a press; find it again by its `focusKey`.
- The film covers everything when the page rests, so a mouse move there never reaches `.ui`. Listen on `window`.
- What comes and goes keeps its place free. `magazine-check.mjs --only=song` finds what moves.
- `container-type` on the song's slot takes away its text's base line, so its row is centred, not set on the base line.
- An address with other words than those in `BESIDE` (`src/devTools.ts`) drops the page's own switches: add `menuLook=magazine` to it.
- The songs are built in. For a test, fill the list in the built file, not in `public/music/songs.json`.
- Two hidden browsers on one port hang each other: wait two seconds between runs, or give `--port`.
- `.bl .bl-pause …` never matches: on a paper beside the game both classes are on the same element. Write `.bl-pause …`.
- The picture that has moved reaches out of the window: `#app.is-beside` cuts it off (`overflow: clip`). Measure a paper by itself, not `#app`.
- After a pause begins, the steps of the sea that were on their way still arrive: about 0.1 s of sea, on a busy computer up to a third of a second later. It was so before.
- Over a ride `#app` has no `bl` either: the values for the words there stand on `.ride-hud` and its neighbours, and the rules hang on `#app[data-look='magazine']`.
- Nothing over the running game may have a `backdrop-filter` (`plainLabels.test.ts` says why).

**Old rules that reach a page of the magazine**

- From `page.css`: `* { box-sizing }`, `button` and `input` inherit type and colour, `[hidden]` with `!important`, `.ui > * { pointer-events: auto }`, `.ui button:focus-visible` (an orange ring; `.bl` takes it off again), `.screen-menu` (its shade; taken off for `.bl-home`), `.loading` (dressed anew by `.bl-out`), `#app::after` (the veil; taken off).
- From `ui.css`: `.notice` with its `.strip-button` (dressed anew), `.controller-status`.
- The end card has classes of its own in `ui.css`. Give the new one new names; don't write over the old.

**The checks.** Each opens a hidden browser and closes it. `magazine-check.mjs` takes `--only=shapes|song|name|note|keys|views|marks|reach|pad|rest|film`, `--sizes=944x1163`, `--scale=1.5` and `--pictures=<folder>`. A new page joins all of them with one line in its `PAGES`. `pause-check.mjs` takes `--only=beside|settings|again|lessons|calm|words|lab`, `--kinds=canyon,pool,beach,lesson,lab,card,passed`, `--sizes` and `--pictures`. `start-check.mjs --look=magazine|today` takes `--only=<words of a check>`, `--shots=<folder>` and `--port`; the parts that differ between the looks are named at its top.
