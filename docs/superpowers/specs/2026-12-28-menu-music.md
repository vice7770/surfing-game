# The song under the menus

*28 December 2026. Branch `claude/menu-music`, from `claude/app-shell` 988c23451. Built by Codex; the coordinator on the M1 reads it, tries it in a browser and commits.*

## Why

The owner wants "a grand tourism type for surfing", with "surf chill beach music" while you move through the menus. They haven't chosen the songs yet, so this is the player without songs. **With an empty list the game behaves as it does today and fetches nothing more.**

## What it does

1. **Where.** In the menus only (`stack.base === 'menu'`). When the loading card comes up over the menus it fades out in 1.2 s, then rests and keeps its place in the song. Back in the menus, or when the start failed and the card goes, it fades in over 1.5 s from there. A ride's pause page has no music: the sea is heard there.
2. **When.** Only while sound can be heard (`audible` in `audioState.ts`: a click or key came, not muted, not out of view), and only once the first ride is ready: the same gate as the recordings (`App.fetchSounds`). Until then neither a song nor the list is asked for. A song never takes the line from the game.
3. **How.** One `<audio>` element for all songs, `preload="none"`, so a song streams; never the whole file into memory. It goes through `AudioEngine` as a bus of its own, "music", straight to Master: volume, mute, mono and the limiter hold for it, the muffles don't. When sound can't be heard, the element is paused too, so no song runs on unheard and nothing is fetched for it.
4. **Which song.** Each says when it fits: `day` (dawn, midday), `evening` (sunset) or `both`. The hour is the one on the Surf page (`surfChoice.conditions.time`). Another hour never cuts a song short; the next song follows it. Every song of the hour comes once, in a mixed order, before one comes again, and the last of a round is never the first of the next, unless there is only one. 1.5 s of quiet between two songs.
5. **When something fails.** A song that can't be played is left out until the page is loaded anew, and the next one comes. When none is left there is silence and no further try. A refused `play()` (`NotAllowedError`) is no failed song: it is tried again at the next click or key. If something else pauses the element (a media key, the system), it rests until the player comes back to the menus or turns the sound on.
6. **The setting.** A slider "Music" in Settings > Audio, id `music`, right after "Master", 0 to 1 in steps of 0.05, first value 0.6. Settings stored before today get 0.6 and keep everything else.
7. **What can be seen.** `nowPlaying` (title and maker, or nothing), `next()`, and a way to hear of changes. `src/ui/songLine.ts` makes the small line from them, in the look's own words: `<span class="bl-song"><i class="bl-disc"></i><span>Title, <em>maker</em></span><button class="bl-small">Next</button></span>`, hidden while nothing plays. Give the button `data-nav` like the other menu buttons. No CSS: the style's kit has it. **Don't place it on a page**: the new menus are being built on another branch and will do it.
8. **The list.** `public/music/songs.json`: `{ "songs": [] }`. One song: `file`, `title`, `maker`, `when`, `licence`, `page` (where it comes from), and if needed `level` in dB. An entry without one of the first five is left out with one warning. The licence and page are for the Credits page that comes later.

## Where

- Suggestion: `src/audio/MenuMusic.ts` decides (no browser in it: the element, the clock and the random number are given from outside), `AudioEngine` has the bus and the fades, and `GameSound` owns both, since it alone knows when sound can be heard. `App.ts` then only says "in the menus or not, and which hour".
- **`App.ts`: at most 12 new lines.** Another builder is changing it on another branch at this moment.
- You may change: `src/audio/`, `src/game/Settings.ts`, `src/ui/settingsModel.ts`, `src/ui/strings.ts`, `src/ui/App.ts`, their tests, the new `src/ui/songLine.ts`, `public/music/songs.json`, and the last part of this file. Nothing else, and nothing in `src/physics` or `src/wave`.
- No new package. Comments as in the code around them: one or two short sentences that say why.

## Proof

- Tests first, one for each point above, with a made-up element and clock. Among them: nothing is asked for before both gates of point 2 are open; a quick "ride, back, ride" within one fade ends silent and paused; a mute in the middle of a fade; every song failing ends quietly.
- `npx tsc -b --force` without a fault in your files.
- The coordinator tries it in a real browser with two test tones.

At the end add a part "What was built": at most 150 words in simple English, with anything not done.

## What was built

One audio element plays through Music and Master. The player shuffles by hour, fades, keeps its place and skips broken songs. Music starts at 60%. The menu builder can use `songLine(sound.music)`, mount its `root` and call `dispose()` on removal. No songs or page placement yet.

Vite bundles `public/music/songs.json` so the empty list adds no request to the built game. Rebuild after edits. Use file names relative to `public/music/`. Vite’s dev server may request the JSON module at startup. The player waits for an audible menu and the first ride before reading entries.

Browsers control buffering. Pausing cannot guarantee downloads stop. `main`'s game server ignores byte ranges, which can affect Safari playback and seeking; the branch `claude/server-files` repairs that.

### Tried in a browser (Claude, 28 December 2026)

Chrome without a window, on the built game, one try each, with two test tones of 12 s in the list and the loudness read at the speaker:

- Sound off: no song is asked for. Sound on: the first song is asked for once the first ride is ready (4 s after the button in this try).
- "Paddle out": the song stops 1.1 s after the press. Silent in the ride and in the pause.
- Back in the menu: the same song goes on from second 8.9, where it stopped, and comes in over 1.5 s.
- At the end of a song the other one comes, after a gap of 1.5 s.
- One file missing: the other song plays at once. Empty list: nothing is asked for.

Not tried: Safari, Firefox, real songs, a phone.
