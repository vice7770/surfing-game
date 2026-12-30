# Breakline's style: the guide

*Kept by the [style keeper](../../.claude/agents/style-keeper.md). **Decided** = the owner said yes. **Proposed** = my idea, the owner decides. The owner's own words: [decisions.md](decisions.md). Where ideas come from: [references.md](references.md). Pictures: [round 1](concepts/round-1/README.md), [round 2](concepts/round-2/README.md). Parts for the builders: [the kit](kit/kit.html).*

## The feeling

**Decided:** a Gran Turismo for surfing. Chill surf and beach music, jazz welcome. Films while you move through the menus. Buttons and an app with a style of their own. The main menu is there at once.

**Proposed, what that means here:** Gran Turismo takes cars seriously and takes its time. We do the same with waves. The wave is the star, as the car is there. The menu is a place to be, not a list to get through: a slow film of a wave, a good song, a few calm words. Nothing shouts and nothing blinks. You could leave it open all evening.

A test for every screen: *would you leave it on while you make coffee?*

**Decided on 28 December 2026: the base is look B, the surf magazine.** White paper, big narrow letters, one large film, clear figures, one yellow mark.

## The rules (proposed, unless one says "decided")

**The wave comes first**
1. Every screen shows our own water, surfers or beach. No stock pictures and no empty panels.
2. Each break has its own page, as a car has in Gran Turismo: name, one line about it, height, seconds between waves, which way it breaks. Every figure comes from the game.
3. One thing leads on each screen. On the main menu that is Surf.
   **In a window of any shape:** the words and the choices take the room they need, and the film gets what is left. If there is too little room, the page scrolls and "Paddle out" stays in sight. [A test](tools/shapes.mjs) walks through all pages and must find nothing: `node docs/style/tools/shapes.mjs 944x1163 1024x768 844x390 390x844 1920x1080`.

**Type**

4. One typeface leads, one more at most. Big words are really big, all others stay quiet.
5. The smallest text is 14 px on any screen, 20 px on a big one.
6. Sentence case. No words in capitals only, no wide-spaced letters. The mark of the name may be an exception.
7. **Decided:** Barlow Condensed for the big words, Source Serif 4 for the small ones. Both have an open licence and lie in [kit/fonts](kit/fonts/).

**Colour**

8. Colour comes from the sea and the light. One signal colour is added, yellow, and it means one thing: "you are here". So there is only ever one yellow mark, and nothing is yellow that can't be pressed. It stands from the first moment, also while the window has no keyboard yet: a browser shows no `:focus` then, so the page puts the class `is-focus` on the word itself. *Open, for the owner: is the paper always white, or does it take the light of the hour?*
9. Text stands on calm ground: sky, paper or flat colour. Never on moving water, and never on a dark veil over a picture. Contrast 4.5 to 1 at least, 3 to 1 for big words.

**Buttons**

10. Five states that nobody can mix up: getting ready, ready, focused, pressed, not available. *Focused* (where you are) is yellow, *chosen* (what is set) is a dark block, and one can see both at once.
11. A button that waits is already in its place and readable. When it wakes, nothing moves. It waits only for what it needs.
12. While the game gets ready, one line says what is true: "Getting the sea ready, 4 of 9 MB". The figures are real. If it fails, the line says so and offers "Try again". **The strip** under it, six pictures of one ride, fills up meanwhile. It is our mark: later it teaches a move, and after a ride it shows your own.
13. "Paddle out" is always in sight on the way to a wave.
14. No cream cards, glass panels, pills or glow, and no hibiscus or shaka hands.

**Motion**

15. The film is slow. The menu answers fast: the focus moves in about a third of a second, a page changes in half a second.
16. Move with one thing at a time. If the player asks their computer for less motion, films become stills and nothing slides.

**Films** ([how they are made](films/README.md))

17. Films show real surfing: whole rides, no labels, no test clutter (**decided**). They are loops without a visible cut and load after the menu. **Films and pictures of the game are shown in the game's own light, colour and shape.** They are only cut to size; nothing else without the owner's word ([what was changed before](decisions.md)).
18. **The film never stops.** One film runs on while the page changes; only its frame moves. The horizon is at 58 % of the height in every film.
19. A still is always there first. The film comes when it is ready, and never holds up a button. Left alone for 20 seconds, the page slides away and the film fills the screen. Any key brings it back. Behind "Your surfer" only a third of the film is seen, so that nobody else stands there: the right one of an hour's first film, the left one of its second. No film may have its surfer in that third ([a look at every film](tools/film-crops.swift) before it goes in).
20. The light may follow the time of day: dawn, midday, sunset. *Today the Canyon wears its big-wave light at every hour, so dawn and sunset look like midday there. This rule needs the owner's yes to change that.*

**Music** (six songs are in the menus since 28 December 2026, **decided**: "download them yes"; all about them in [music.md](music.md))

21. The music follows the light. *Day:* bossa nova and easy lo-fi. *Evening:* slow lo-fi and calm jazz. Two songs fit any hour. Eight more tracks with a clean licence wait in the list.
22. When the sound is on, the screen says what plays and who made it. A Credits page names every maker and licence: most of the licences ask for it. The song goes on while one surfs, with a small player beside Pause: previous, stop, next, title and maker (**decided**, 29 December 2026); one switch in the settings ends it.
23. The game starts with the sound off while it is a test version (**decided**). So "Sound off" is the first thing the song's place says.
24. "Soft Sunday" can't be licensed: we take its mood, not the track. Bon Chic can be asked; that is the owner's step.
25. **Gap:** we have no slow surf guitar with a clean licence yet.

**Words**

26. Short, plain, calm. Say what happens: "Paddle out", not "Start session". No jokes on errors, no exclamation marks.
27. Real surf words, explained once in Surf School.

## The way through the menus (proposed)

```
First second ─ the menu is there, the buttons get ready
     │
   Home ── Surf ── a wave's own page ── Paddle out ── in the water
     │              Canyon ⇄ Wave Pool     └─ Walk the beach
     │              └─ Your surfer (its own page, like a garage)
     ├── Surf School   the driving licences: one move at a time
     ├── Logbook       the museum: your bests and rides
     ├── Multiplayer   a room by link or code; later: meet at the beach bar
     └── small words, always in one corner: Wave Lab (a tool), sound, Settings, fullscreen, Credits
```

- From Home to the water: three presses. The last choices are remembered. On a phone held upright the pages scroll, and "Paddle out" stays at the bottom. Since 30 December 2026 the game is for laptops and desktops only, played with a keyboard or a controller: no work for phones, and no controls drawn on the screen ([decisions](decisions.md)).
- Esc, or B on a pad, always goes one step back. Left and right turn to the next wave.
- After three quiet seconds, or when a pad is first used, small hints show the keys. They fade on the first move.
- The bar on our beach, Medão, could become what the café is in Gran Turismo: music, and the next thing worth doing.

## Later rounds

- Surf School, the Wave Lab, the Logbook's page of one ride. Multiplayer later, by the owner's word.
- The ride itself: hints and pause. What stands over the running game stands on plain paper (**decided**: "Yes, plain").
- Moving pictures of the surfer's outfits, in place of long names.
- The sounds of the buttons.

## How a round goes

I draw. Codex looks at the pictures without knowing which look I prefer (**decided**: "use codex also to bounce style reviews"). I answer every point, mend, and Codex looks once more. Then the owner sees the pictures and both reviews. Codex advises; only the owner decides. The steps: [reviews/README.md](reviews/README.md).
