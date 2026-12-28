# Round 2: the surf magazine, as pages to click through

*28 December 2026. The base is **decided**: the owner chose look B, "i think b is a good base for what i want". Everything on this page is **proposed**.*

**Play it:** open [index.html](index.html) in a browser. Mouse, arrow keys with Enter and Esc, or a game pad. L changes the paper, H the hour. It works without the internet and plays no sound. The dark bar at the bottom belongs to this page, not to the game. To pack it into one file: `node docs/style/tools/one-file.mjs docs/style/concepts/round-2 dist/round-2.html`.

## The question for the owner

**Should the page always be white, or should the paper take the light of the hour: cool at dawn, white at midday, warm at sunset, dark in the evening?**

![The four papers](10-the-paper-takes-the-light.jpg)

- **Always white:** the clearest, the same in every picture of the game, and nothing more to build.
- **The paper takes the light:** the menu feels like the hour you surf in. It costs one film for each hour, and every new page must be checked four times.

The game has dawn, midday and sunset today. The evening would be new. On a wave's page the paper follows the hour you choose there; on Home it follows the last one chosen.

## What is new since round 1

1. **The strip is our mark.** Six pictures of one ride. They fill up while the game gets ready ([picture](7-getting-ready.jpg)) and stay there when the connection is lost ([picture](8-no-connection.jpg)). In round 1 "Surf" filled up in yellow. Now it fills in quiet grey, and the yellow comes when you can press it: yellow always means "you are here". Later they teach a move and show your own ride.
2. **The film never stops.** It stands at the right on [Home](1-home.jpg) ([with another word chosen](12-home-another-word.jpg)), becomes a wide band on the page of a [wave](2-canyon.jpg) and a narrow one in the [settings](4-settings.jpg). The frame moves, and the film in it runs on.
3. **Left alone, it becomes a film.** After 20 quiet seconds the page slides away and the sea [fills the screen](5-left-alone.jpg). Any key brings the page back.
4. **The music has a place.** It starts with "Sound off". When the sound is on, a small record turns beside the song's name and its maker.
5. **Your surfer** has [its own page](3-your-surfer.jpg).
6. **It fits a phone** [held upright](9-phone.jpg), and the button to start always stays in sight.
7. **The name:** [three drafts](11-the-name.jpg) of the word Breakline as a mark. Not today's question; look at them when you like.

## The page after a ride

![After a ride](6-after-a-ride.jpg)

Your ride, picture by picture, and its figures under it. The pictures and figures here are examples.

On 31 October the owner had the window at the end of a ride taken away. So this page must **not** open by itself. It could be the page of one ride in the Logbook.

## What is real and what is not

- **Real:** the words, the rows, the wave heights and seconds, the settings and the keys. They are read out of the game's own code by [real-parts.mjs](../../tools/real-parts.mjs). The game writes "2.3–2.3 m" for Practice at the Canyon; here it stands as "2.3 m".
- **Not real yet:** the loading figures count to an invented size. The page after a ride is a drawing.
- **Missing:** a real ride in the big film, and films for dawn and the evening. The Wave Pool has a film for midday only. They are ordered in [the films](../../films/README.md).
- Surf School, Multiplayer, Logbook and Wave Lab don't open yet. They come in round 3.

## Checked

Measured at 1280 by 720, 1440 by 810, 1920 by 1080 and 2560 by 1440, with normal and with the largest type: no words are cut off or touch each other. On a phone, 390 by 844. The smallest type is 15 px and the weakest contrast is 4.1 to 1: the big waiting "Surf" on its grey at dawn. All small words have 4.9 or more. With "less motion" there are only stills. Nothing is fetched from outside.

The page after a ride is drawn for a wide screen only.

Not checked: a real game pad (only a made-up one), a phone held sideways, other browsers than Chrome.

The parts for the builders are in [the kit](../../kit/kit.html). Codex looked twice: [first look](../../reviews/2026-12-28-round-2-codex.md), [second look](../../reviews/2026-12-28-round-2-codex-2.md), [my answers](../../reviews/2026-12-28-round-2-keeper.md).
