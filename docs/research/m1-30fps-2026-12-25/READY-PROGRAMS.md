# Picture programs made ready behind the loading picture

A picture program tells the graphics card how to draw one kind of thing. The browser makes it the first time the thing is drawn, and the card then builds its own form of it with that first drawing. For one of the water's programs both together take two to four seconds on a machine that has never seen it. The picture stands still meanwhile. These standstills came in the middle of a walk or a ride.

## What is new

1. The programs of the steep wall are made at the start also when a wall already stands somewhere out of view (e0094af45).
2. Behind the loading picture everything a walk or a ride can show is drawn once, so nothing new is left for play. Pictures and models are waited for first, ten seconds at the most (63979d775).
3. All programs are asked for at once. The browser makes them side by side, away from the page (122a7d38a).
4. The solid water and the solid wall use the programs of the water without the wash. They were the same programs under other names (3c4330516).
5. A broken program is said in the console of a build too (f706c9a5b).
6. A file that never comes is waited for once, not at every scene. A second scene stops the work on the first at once. The menu's sea no longer starts to play behind the loading picture of a walk or a room (3ec9d20d6, with 91fe0d670).

7. The see-through steep wall's program is ready also when all three waves that can have a wall stand at the start (c0b52d10d, on `claude/ready-programs-2`).

What is ready when:

| Loading picture of | Ready when it goes |
|---|---|
| The menu | Every program its beach shows. With the Canyon in the menu, eight of the water's programs that a walk and a ride there use too. |
| A walk | Everything the walk can show, the walker and the beach bar with it. |
| A ride | Everything the ride can show: the water in all its kinds, the wall, the live foam, the spray, the wet surfer. |
| An online room | Nothing beforehand, as before. |

## A first visit, before and after

Two visits with each build on the M1, Medium with a limit of 30 pictures a second, the Canyon in the menu. The menu's beach is drawn by lot, and it decides how much of the water is made before the walk or the ride. Seconds from the click to the third picture, both visits:

| Build | Menu | Walk | Ride | Longest picture in play |
|---|---|---|---|---|
| Before (f0dfbe698) | 20.8 / 23.9 s | 23.7 / 33.9 s | 21.2 / 27.3 s | 0.23 / 0.45 s |
| Everything drawn once (points 1, 2 and 4) | 26.2 / 22.6 s | 28.6 / 23.3 s | 23.2 / 17.3 s | none over 0.06 s |
| All asked for at once too (all points) | 24.3 / 25.9 s | 27.7 / 25.6 s | 20.9 / 20.3 s | none over 0.06 s |

- **Play:** nothing new is made after the loading picture, and no picture stands still. Before, one to three pictures did in each visit.
- **Does the menu or the ride open later?** Not by more than the spread between two visits with the same build. The means: menu 22.4 s before, 24.4 and 25.1 s now; walk 28.8 s before, 26.0 and 26.7 s now; ride 24.3 s before, 20.3 and 20.6 s now. Loading did not get shorter as a whole either.
- **Asking for all at once brings no gain in time.** Menu, walk and ride together took 72.9 and 71.8 s with it, 78.0 and 63.2 s without. It stays in, because the later cures are built on it and the checks below ran with it. It is not counted as a saving.
- Play was watched for 7 s a scene, and for 26 s in one visit with all points.
- The machine was quiet through only one of the six visits (the second of the middle row). The fixed sum in the page took up to 23 ms in the others; under 16 ms counts as quiet. A third round was planned and left out.

## With the wall, as the owner will play it

The owner's address with `canyonFace=steep&steepPace=half`, Medium settings, the Canyon in the menu, a ride of 40 s on a first visit (`firsts.mjs`, `--fresh`). One visit for each row. The other branch is the clean one with this work in it.

| Build | Waves | Click to third picture | Standstills after that, and when |
|---|---|---|---|
| The wall alone (ebcb99a7c) | Medium | 28.0 s | 12.2 s at once, 2.1 s, 5.2 s (all within 20 s), 0.13 s at 27 s |
| The clean branch (bc83f96ae) | Medium | 32.6 s | none |
| The wall alone (ebcb99a7c) | Big | 52.3 s | 2.1 s at once, 4.1 s (within 6 s), 0.10 s at 9 s, 1.4 s at 43 s |
| The clean branch (bc83f96ae) | Big | 43.6 s | one picture of 0.10 s at 33 s, with no new program in it |

### On High, and with a wall on every wave

The joined version (`claude/next-splash`, ab20c87aa) with the game's own address, Big waves, a ride of 40 s on a first visit, one visit for each row:

| Build | Settings | Click to third picture | Standstills after that, and when |
|---|---|---|---|
| ab20c87aa | Medium | 40.6 s | 0.35 s at 34 s, with no new program |
| ab20c87aa | High | 49.5 s | **2.47 s at 12 s: the see-through wall's program**; 0.95 s at 42 s and two of 0.15 and 0.18 s at the start and at 6 s, with no new program |
| c0b52d10d (with the mend, point 7) | High | 38.4 s | 0.10 and 0.12 s at 6 and 9 s, 0.72 s at 30 s, with no new program |

- **The cause.** The wall's program is asked for with an empty wave in one of the three places that has no wall. At High on Big waves all three were taken when the ride began, so nothing was asked for, and the program came when the first wave reached thin water. The other computer (M4 Pro) had the same picture 1.3 s into its ride: 0.33 s of waiting and 0.35 s for the first drawing.
- **The mend.** With no free place the wall gets a piece without corners. That still asks for the program, and the loading picture draws a triangle with it.
- **The test** (`src/scene/WaterSurface.test.ts`) goes through the ride's water as the loading picture does, with 0, 1, 2 and 3 walls, and lists the eight programs it must have drawn with. On the old code it fails with three walls, and only this program is missing. It covers the water. The other programs of a ride are only seen in a real visit.
- **After the mend** all three places were taken again, at the same moment of the sea. The program was made and first drawn 0.2 s before the start, and nothing new came in the 40 s.
- **Open:** the pictures of 0.95 s and 0.72 s (High) and 0.35 s (Medium) that had no new program. We did not look for their cause. The machine was not quiet: the fixed sum took 21 to 23 ms at the end of all three, and under 16 ms counts as quiet.

### More about these visits

- In the visits of the first table of this part (the wall alone against the clean branch) the machine was not quiet either: the fixed sum was 21 to 22 ms at the end of all four. So the seconds are longer than on a quiet machine, and the times to the third picture say nothing about which build loads faster.
- **The live foam's list** of drawn pieces has four passes of its own (`foamStand.ts`). All four were made when the ride began, and nothing new came in 40 s of it, while the foam grew from 512 to 640 places (Medium, one visit).
- **An error while a scene is made ready stops no game.** We put one in on purpose (Medium, one visit). The menu and the ride came, and the console said "Not every picture program could be made ready" with the place in the code. But one picture stood still for 19 s behind the loading picture, and two in play, for 0.13 and 3.35 s. So a player sees such a fault only as standstills.

## The same picture

The wall's build (ebcb99a7c) and the clean branch (bc83f96ae) were held at the same moment of the sea and drawn from five places: the player's own view, near a crest, from above, along the shore and under water. Medium settings, 960 × 540 points, pictures 2, 10 and 60 after the start. One run of each build and scene.

| Scene | The sea's own numbers | The pictures |
|---|---|---|
| Ride (Big waves, the surfer put on a steep face) | The same bytes at all three moments | Under water and from above: at most 22 of 518,400 points differ by more than 8 of 255. Near the crest none at picture 2, 1,833 and 8,614 later. Along the shore 42,738, 27,840 and 8,500: the belt below. In the player's own view 1,733, 5,530 and 42,969. |
| Walk | The same bytes at all three moments | At most 109 points differ by more than 8, but 1,413 in the walker's own view at picture 60: the foam at the water's edge. |
| Menu | Not at the same moment: 11 steps of the sea apart | Not compared. A retake at the same step was dropped. |

- **The foam does not repeat itself exactly.** The wall's build against a second run of itself differs by up to 37,097 points in the player's view at picture 60. The clean branch against itself: none at picture 2, up to 28,322 at picture 60.
- In the player's own view the camera stood a small part of a point apart in the two builds, so the outlines of the surfer and of the clouds differ too.
- In one of two runs the wall's build showed its picture 2 before the photo of the sky was in. The clean branch waits for the photo.

### A belt of foam from the menu's sea

Seen towards the beach, the wall's build has a pale belt of foam at the foot of the white water, and a thin white line behind it. The clean branch has neither.

- **It is foam left over from the menu's sea.** The live foam stays alive from the menu to the ride. At a new sea it only asked whether the sea's time is later than before, and if so it kept its fronts (`start` in `src/scene/foamLive/FoamLive.ts`). In our run 227 fronts came over from the menu, at 199.06 s, into the ride's sea at 219.14 s.
- **The clean branch is right.** Before play the foam is told to forget (`forget`, point 2), so the ride begins with its own.
- **The proof:** the wall's build held at picture 2, once as it is and once made to forget the menu's foam (one run). White points:

| | As it is | Menu's foam forgotten | Clean branch |
|---|---|---|---|
| The belt | 7,613 | 140 | 140 |
| The thin line | 627 | 0 | 0 |

- **How long such a front can live**, from the code, with paces and depths we assumed: at most 8 s for a wave of 0.5 m, 21 s for 1.5 m and 33 s for 3 m. Nine tenths of its foam are gone after 5 to 10 s. It ends sooner when it runs onto the sand or onto a real front. In the pictures we followed it for one second only.
- **The owner's game had this fault too** until 21:14 UTC on 26 December (5844e8fac has the same lines). That is from reading the code, not from a run. The version he has since then holds the clean branch, so there it is gone. It needs a sea at the Canyon with the new foam earlier in the visit, at an earlier time of the sea.
- **A small difference stays.** At picture 2 the right part of that wave is whiter in the clean branch (6,267 against 2,808 points). At picture 10 it is even (6,220 against 6,450). Probably the foam has read the sea once behind the loading picture and knows it a step sooner. Not tested.

### A correction, and what was not compared

- **A correction.** We first said that the ride's pictures differ only in foam that does not repeat itself. For the view along the shore that was wrong: the belt was there in every run of the wall's build and in none of the clean branch.
- **Not compared:** the rides on High and Low, the menu, and every beach but the Canyon. The High and Low runs were asked for, got a wrong folder from the script, and were then dropped.
- The mended wall (c0b52d10d) was not compared either. It changes nothing in a picture: a piece without corners draws nothing in play.

## What a player sees when a file does not come

- Shown by tests without a browser: a file that failed counts as come, so nothing waits for it. A file that hangs costs ten seconds once. Leaving the scene ends the wait.
- An online room starts as before, and new programs can still stop its first pictures.
- In the browser, Medium 30, the Canyon in the menu, one run each, no error on the page:

| Held back | What happened |
|---|---|
| The live foam's file never comes | The menu waited 10 s for it, on its coloured background. The walk and the ride did not wait again. Today's foam was drawn. |
| The sky's files come 20 s late, one after the other | The menu showed the painted sky. The walk's loading took 35 s, because the photo came in then and most programs were made for both skies. The walk and the ride then had the photo. |
| The beach bar's model fails | Nothing waited. The simple kiosk stood there, as before, and the console says so. |
| The sky and the live foam never come, and the player makes a room | The room (the Wave Pool) opened 16.5 s after the click, with the painted sky. No error. |

- The list of skies (`skies.json`) is fetched outside three.js, so the wait does not know of it. On a very slow line the sky's programs can be made twice, as in the second row.

## Two clicks

- While a walk or a ride loads, a second click on either does nothing. That was so before (`oncePerFlight`).
- The menu does not wait for its sea, so a click can come while the menu's programs are still being made. That work now ends before it touches the page again. A test goes through every moment at which the click can come.
- One fault was found here. The menu's sea could finish while the loading picture of a walk or a room was up, and the game then stepped and drew behind it. The game now stands still as long as either is loading.
- In the browser, Medium 30, one run each: a walk and a ride asked for right after "Quit to menu", a walk asked for while the menu's programs were being made, another beach (the Point) while the menu loaded, and three clicks at once on ride, walk and ride. Each ended in the scene that was asked for. Each had one worker, one timer that repeats, one sound engine and the same things in the scene as the same start made calmly. The sea did not step on behind the loading picture, except for four steps (0.08 s) in one run that were already on their way.
- The first of these runs found a fault of ours: the walk did not start and the player was back at the choice of beaches. The check for broken programs asked about a program that no longer existed. Mended in 91fe0d670, with a test.
- The same clicks on the build before were not run.

## Which water programs could be fewer

- The menu made three of its programs twice (`WATER-steep`, the edge band and the fine water). The live foam's files came after the first pictures, and the foam changes the program (`-lace` in its name). Now the files are waited for and each is made once.
- `WATER-steep-deep` was `WATER-steep`, and `WATER-steep-wall-deep` was `WATER-steep-wall`. They are now shared. That is two programs fewer, about 2.5 to 4 s of making and first drawing each time (one run, other work beside it).
- The ride's water (`surf`) is the walk's water (`walk`) without 46 lines for the walker's steps. Those lines end at once when there are no steps. If the ride used the walk's programs, a player who does both would make four programs fewer. The price is one call and one short sum for each point of water near the shore. Not built.
- The water without a wash is another matter. It has about 41 lines less and hides what is behind it. One program for both would cost the card that saving over the whole sea. Not advised.
- The programs of the deep water (calm, under, foamy) differ on purpose. They leave work out.

## What the menu could make ready

- The menu shows one of six beaches by lot, and another one each time a player comes back to it (`nextBackdropSpot`). Only the Canyon's water has the new foam and the steep wall in its programs.
- When the menu shows the Canyon, it makes the ten water programs that a walk and a ride there also use (eight since point 4 above). A walk then needs four more, and so does a ride.
- When it shows another beach, which is five times out of six, the walk or the ride makes nearly all of its water itself. The earlier measurements all had the Canyon in the menu, because the test fixes the lot. So they show the best case.
- The cheapest help is to show the Canyon in the first menu of a visit. That is one line, but the owner would see it, so it is his choice.
- The other way is to ask for the Canyon's programs while the menu plays. Asking alone should not make the menu's pictures late, because the browser makes programs away from the page. The page still has to put the text of each together, one a picture. This is not measured.
- The first drawing is the other half, 1.3 to 1.6 s for each (one run, other work beside it). The card does nothing else meanwhile, so the menu's sea would stand still that long. It should stay behind the loading picture.

## An older fault, left as it is

- `drawRollerFront` in `src/game/PhysicalMode.ts` hides the old roller front where the live foam is drawn, but a few lines later `mesh.update` shows it again in every picture that has a new step of the sea. So it comes and goes from picture to picture. This is so since the live foam came (84b2adf78, 24 December); the older hiding rule in `mesh.update` is from 995883f46, 20 October. Taking it away changes the picture, so it is for the owner's build.
- The other computer mends this in 1cc14b0f8 (`claude/foam-old-front`).
- Two programs belong to the old front alone: `breakline-roller-front` and `breakline-canyon-whitewater`. We make both ready behind the loading picture. In one run, with other work beside it, their first drawings took 0.32 s and 0.11 s, once for a visit. Once the old front is no longer drawn beside the live foam, they are needed only when the live foam's files do not come. They can then leave the list (`shownLater` in `src/game/PhysicalMode.ts`). Nothing is changed here.

## Not checked, and still open

- A second visit on the same machine was not timed. The wait for files is at most ten seconds, once, and it ends as soon as they are in.
- The price of the haze that is now always there, for one picture, was not measured by itself.
- The first visit with another beach in the menu was not timed. It must take longer, as said above.
- Three slow pictures in play without a new program have no known cause: 0.95 and 0.72 s on High, 0.35 s on Medium, each on a machine that was not quiet.
- Low had no first visit of its own, and High only the two above. Each visit with the wall is one visit.
- The list of skies is not waited for (`skies.json`, see above). A known gap.
- An online room makes nothing ready. New programs can still stop its first pictures.
- The surfer on the Surf screen is blank until the model is in, and then stands there at once.
- The loading itself is as long as before: 20 to 30 s a scene on a first visit on this machine.
