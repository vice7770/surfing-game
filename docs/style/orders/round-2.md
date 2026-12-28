# Order: round 2, the magazine worked out

*From the coordinator on the M1, 28 December 2026.*

The owner chose: "i think b is a good base for what i want". So B is the base, and it may still grow. After this round a builder can put the main menu and the way to a wave into the real game. So this round makes fewer pictures and more parts that work.

## What B must gain

Both reviews name the same weak point: B could be a sports news site, and it is the coolest of the three in feeling. The cure comes from surf magazines and from our own game, not from decoration. Try these and keep what works:

1. **The sequence is our mark.** A strip of pictures of one ride is what a surf magazine has and a news site hasn't. Let it run through the whole app: it fills while the game loads, it teaches a move in Surf School, and after a ride it shows *your* ride, picture by picture. This round needs that last page only as a picture.
2. **The film never stops.** That is the owner's "videos while navigating". One film runs on while the page changes around it: framed at the right on Home, a wide band on the page of a wave. The frame moves; the film doesn't jump.
3. **Left alone, it becomes a film.** After about 20 quiet seconds the white page slides away and the film fills the screen, with the song's name small in a corner. Any key, click or pad button brings the page back. This is A's strength inside B.
4. **The page and the light.** Make two versions, one key apart: *white at every hour*, and *the paper takes the light* (cool at dawn, white at midday, warm at sunset, dark with light letters in the evening). The contrast rules hold in all of them. Not today's cream. The owner chooses.
5. **The music has a place.** The song's name and its maker, and perhaps C's record, small, beside them. Only if it looks right.
6. **The name.** Three drafts of the word "Breakline" as a mark, in B's kind of letters, on one picture.

## What to bring back

1. **The kit**, first of all: `docs/style/kit/kit.css` and `kit.html`. Colours, sizes, spaces and times as variables in one place, then the parts: a main word (getting ready, ready, focused, pressed, not available), a small word, a choice (chosen or not, focused or not), the table of sizes, a slider, a switch, a field for a room's code, the strip, a caption, the song line, the loading line with its failure and "Try again", a short note. Plain HTML and CSS with class names that begin with `bl-`; no script is needed for how they look. A builder takes this over as it is.
2. **A page to click through** with Home, Canyon, Wave Pool, Your surfer, Settings, the loading and a failure. Mouse, keys and a game pad. Pack it into one file with `docs/style/tools/one-file.mjs`, because the app's browser pane shows only single files; the packed file goes to `dist/` (git ignores it), not into git.
3. **Pictures**, 1920 by 1080, each up to 300 KB: Home, Canyon, Your surfer, Settings, the film at rest, the page after a ride; Home and Canyon on a phone held upright; Home in the four lights; the three drafts of the name.
4. **How our films are made:** a small tool or the exact commands, so that every film can be made again when the sea or the surfer looks better. A table: which film, what it shows, how long, how big.
5. `concepts/round-2/README.md`, Codex's two looks and your answers, as in round 1. End with the one question for the owner.

## Mind

- **Real parts.** Read `src/ui/` for what the menus really hold: every choice on the Surf screen, every row in Settings, the real words in `src/ui/strings.ts`. A row that is missing in the picture will be missing in the game. Read only.
- **"They run 119 m"** was measured on one small test wave (`src/game/testWave.ts`). Leave such a figure out until it is measured for the size it stands beside.
- **Fonts.** The owner is asked for the two open ones (Barlow Condensed, Source Serif 4). Until the coordinator tells you they are there, use this Mac's.
- **Four sizes of screen:** 1280 by 720, 1440 by 810, 1920 by 1080 and 2560 by 1440. Nothing may touch or be cut off. In round 1 the surfer's hair touched a title at 1440 by 810.
- Smallest type 14 px; contrast 4.5 to 1, big words 3 to 1; less motion if the player's computer asks for it; no sound before the first press.
- The page must stay quick: the kit's CSS up to 20 KB, no film before the menu can be used.

## In this order

Kit, then the page, then the pictures, then Codex. Push after each. If time runs out, leave out the drafts of the name first, then the four lights.

**Not now:** Surf School, Logbook, Multiplayer, the pause and what one sees during a ride. They come in round 3.
