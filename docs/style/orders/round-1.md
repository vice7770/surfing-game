# Order: round 1, the feeling and three looks

*Coordinator on the M1, 28 December 2026. For the [style keeper](../../../.claude/agents/style-keeper.md). Branch `claude/style`, from `main` 1abe7333b. The owner's words are in [decisions.md](../decisions.md).*

The owner will look at pictures and say "this one", "that button", "not this". Everything here serves that moment.

## What to bring

1. **`docs/style/README.md`, the guide,** two pages at most. First the feeling, in words the owner would nod at. Then the rules it leads to: type, colour, buttons, motion, films, music, words, and a map of the way through the menus. Each rule *proposed* until the owner says yes; their own words are *decided*.
2. **`docs/style/references.md`:** what Gran Turismo's menus really do and why they feel the way they do (the way through them, type, pace, films, music, how it speaks of its cars), from pages you have opened, and three to five sources from surfing: films, magazines, places, music. For each: the link, what we take, what we leave.
3. **Three looks that are truly different** in layout, type and use of pictures. Each in the same three moments, as pictures of 1920 by 1080:
   - *the first second*: the menu is there, the game is still getting ready, and the buttons say so
   - *home*
   - *one wave's own page*: the Canyon, shown the way Gran Turismo shows a car

   And one sheet with the buttons of all three looks in every state: getting ready, ready, focused, pressed, not available.
4. **One page to click through,** `docs/style/concepts/round-1/index.html`: the three looks to switch between, and the way start, home, wave, surfer, paddle out (the last is a still). Mouse and arrow keys. Behind it slow pictures, and at least one real film loop from our own game if the tools allow it without a fight. It opens from the disk without the internet, 6 MB in all at most.
5. **`docs/style/concepts/round-1/README.md`:** each look in three sentences, what is good and what is weak about it, which one you would take and why, and one question for the owner.

## Thoughts from the coordinator (ideas, not rulings)

- In Gran Turismo the car is the star. Here it is the wave. So a wave gets what a car gets there: a name, a place, a story, its figures (height, seconds between waves, how long the ride is, how steep the face) and a slow film.
- The day could be the menu's clock. Dawn, midday and sunset are in the game already. Chill beach music by day, jazz in the evening: that answers "but can be jazz too" without a choice between the two.
- What Gran Turismo has, we have too: licences are our Surf School, the garage is boards and suits, the museum is the Logbook. The café could be the beach bar: the home of the music, the next thing worth doing, later the place to meet.
- The name of the track that plays belongs on the screen. It is good manners, and many free licences ask for it.
- What to stay away from: cream cards with a serif title and a terracotta accent (that is today's look, and everybody's), glass cards, pills everywhere, gradients for their own sake; and surfing's own clichés: hibiscus, shaka hands, graffiti, "extreme".

## What the game has

Main menu today: Surf, Surf School, Wave Lab, Multiplayer, Logbook, Settings; Fullscreen, Sound, Steam Controller. *Surf* leads to the break (Wave Pool or Canyon), size, time of day and the surfer (woman or man, two looks each, suit, colour, board), then "Paddle out" or "Walk the beach". The texts are in `src/ui/strings.ts`, the screens in `src/ui/`. Pictures of today's screens, 28 December: the scratch folder named in your brief, `boot/shots/`.

## Limits

- Pictures come from our own game: the Canyon and the pool at dawn, midday and sunset, best at High. Take them with the tools named in your brief.
- Type: draw with the fonts that are on this Mac, and name beside each the open-licence font we would ship, its licence read on its own page. Download nothing.
- No game code, no change outside `docs/style/`.
- Music is looked for by somebody else at the same time; leave its place in the guide open and don't search yourself.
- Pictures in the repository: JPEG or WebP, 300 KB each at most.
