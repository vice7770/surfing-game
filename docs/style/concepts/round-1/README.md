# Round 1: three looks for the same three moments

*28 December 2026. All of it is **proposed**: the owner chooses. **Play it: open [index.html](index.html)** in a browser. Mouse, or arrow keys, Enter and Esc; 1, 2 and 3 change the look. It works without the internet. The dark bar at the bottom belongs to this page, not to the looks.*

Every sea, surfer and beach is our own game.

## A. Slow film

![Home](a-slow-film-2-home.jpg)

A film of our own sea fills the whole screen, and the words stand in the empty sky. One orange sun shows where you are: it rises while the game gets ready, stands behind the word you are on, and sinks flat into the horizon when you press. There is no box anywhere.

- **Good:** nearest to the owner's words. The wave is the star, the film never stops, and the sun belongs to this game only.
- **Weak:** it needs good films with calm sky, and those are the biggest download (1.7 MB each). Long lists fit badly into a sky.
- Pictures: [first second](a-slow-film-1-first-second.jpg), [home](a-slow-film-2-home.jpg), [Canyon](a-slow-film-3-canyon.jpg)

## B. Surf magazine

![Home](b-surf-magazine-2-home.jpg)

White paper, big narrow letters, one large picture and clear figures. A yellow block shows where you are, and a strip of ride pictures fills up while the game gets ready. The Canyon page is a table you read in three seconds.

- **Good:** the clearest of the three, the easiest to build, and it shows text and lists best.
- **Weak:** the coolest in feeling. It could also be a sports news site.
- Pictures: [first second](b-surf-magazine-1-first-second.jpg), [home](b-surf-magazine-2-home.jpg), [Canyon](b-surf-magazine-3-canyon.jpg)

## C. Record sleeve

![Home](c-record-sleeve-2-home.jpg)

The menu is a stack of record sleeves in flat sunny colours, printed from pictures of our game. A record looks out of the sleeve, and its groove fills while the game gets ready. The Canyon is an opened sleeve, with the wave sizes as its songs.

- **Good:** you know it again at once, even on a T-shirt. Tiny to load. It carries the music best.
- **Weak:** it shows the least of the real sea, its home has no film, and it is the loudest.
- Pictures: [first second](c-record-sleeve-1-first-second.jpg), [home](c-record-sleeve-2-home.jpg), [Canyon](c-record-sleeve-3-canyon.jpg)

## Buttons

[All three looks, every state](buttons-every-state.jpg): getting ready, ready, focused, pressed, not available; and for choices: chosen and not chosen, with and without focus.

## Which one I would take

**A.** The owner asked for films while you move through the menus and for a chill feeling. In A the film *is* the menu. From B I would keep the table of wave sizes for places with many figures, and C's prints would make good pictures for Surf School or a loading page. But first the owner chooses.

Codex looked twice, without knowing my choice, and finds A nearest to the owner's words too. Its reviews and my answers: [first look](../../reviews/2026-12-28-round-1-codex.md), [second look](../../reviews/2026-12-28-round-1-codex-2.md), [answers](../../reviews/2026-12-28-round-1-keeper.md).

## The one question for the owner

**Which of the three feels like your game when you open it: A, B or C?**

---

### Where the figures and words come from

- **Heights and seconds:** the forecast in the game (`src/wave/surfForecast.ts`, `src/game/SurfConditions.ts`). Small 1.2 to 1.3 m, 9 s. Medium 1.9 to 2.0 m, 11 s. Big 2.8 to 3.0 m, 14 s.
- **"To the right, 119 m":** `src/game/testWave.ts`, measured on the small test wave; the direction I read in the running game.
- **"4 of 9 MB"** is an example. In the game this must be the real figure.
- **New words of mine**, not in the game yet: "Surf the same waves together.", "Your bests and your recent rides.", "Next: Wave Pool", "Between waves", "They break to the right and run 119 m along it.", "Back to the menu", and the short lines below the pictures in B.
- **Songs** named on the screens are from [music.md](../../music.md). None is chosen, and none plays.

### Typefaces

The page shows typefaces that are on every Mac, so nothing is downloaded. In the game we would ship the open one beside it. All four have the SIL Open Font License 1.1; I read each licence on its own page.

| Look | On this page | In the game |
|---|---|---|
| A | Futura | [Jost](https://github.com/google/fonts/tree/main/ofl/jost) |
| B | DIN Condensed, Charter | [Barlow Condensed](https://github.com/google/fonts/tree/main/ofl/barlowcondensed), [Source Serif 4](https://github.com/google/fonts/tree/main/ofl/sourceserif4) |
| C | Superclarendon | [Besley](https://github.com/google/fonts/tree/main/ofl/besley) |

They look close, not equal. A picture with the open ones comes when a look is chosen.

### Limits

- Only A has a layout for phones.
- Surf School, Multiplayer and Logbook show their picture and don't open.
- The page doesn't read a gamepad yet.
