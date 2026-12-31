# What the owner said about the style

The owner's words stand here as they were written, newest first. Only they decide taste. *Decided* means the owner said yes to exactly this; *proposed* is anybody else's idea; *dropped* says why.

## 30 December 2026, about 02:03 UTC: laptop and desktop only, and no controls drawn on the screen

The owner:

> ignore any phone work right now, this is a laptop desktop game for now. need a controller or keyboard to be played

and within the same minute:

> fix the display and layout if you want but do not put stuff on the screen for controllers

Read as: a page may adapt to any window, but nobody designs, checks or tunes for phones, and no buttons or sticks for steering are drawn over a ride. They were told that reading at once. **Today** a laptop shows none: the old touch buttons (Settings, Gameplay, "Touch controls", at "Auto") come only where a finger is the main pointer; they stay as they are and nobody works on them. **Windows to look at from now on:** 1440x900, 1280x720 and 1920x1080.

## 30 December 2026, about 01:04 UTC: the balance bar tells it in time

The owner, after reading that today's bar shows "empty" a tenth of a second after the balance is gone:

> merge the balance bar fix to main when the checks pass

The bar looks as it did. Only its time is another: less is shown at once, more rises within a tenth of a second as before. Nine real falls at 60 pictures a second: in eight the bar is empty as soon as the balance is gone, at most one picture later (before: 5 to 7 pictures later, still showing 0.09 to 0.41); in the ninth, gone and fallen are the same picture. **A rule for every display that warns:** falling values are never eased.

**A few minutes earlier, about 00:58 UTC,** on what comes after the pieces in hand:

> just finish what you doing and ask m4 for what to do later

So nothing new begins for the style on this side until the M4 Pro's coordinator or the owner asks for it. Two calmer displays (`claude/instruments`, `line` and `board`) are finished as a trial and go into the owner's test branch, switched off; a third, with dark margins that close in, was dropped before the owner saw it, because it hides the breaking part of the wave.

## 30 December 2026, about 00:46 UTC: no more lesson screens for now

The owner, while the new stance names were being checked on a lesson's page:

> finish this lessons screen from now on, do it for this last one but dont do it for others

Read as: finish the one in hand, then stop with the lesson screens. They were told that reading at once; they have not confirmed or corrected it yet. **Parked with it,** each on its branch: Surf School and the pool's practice waves in the newer light, with the Canyon's fine foam (`claude/school-light`, `claude/practice-foam`); pictures of the move each lesson teaches; another wave for the lessons.

**The stances' names, 29 December, about 23:45 UTC.** To the question "Rename Normal to Mid and Compress to Low?":

> Yes, rename them

Crouch and Snap stay. In `main` since 30 December, 00:56 UTC. In the list of controls it says "Low stance", because Low alone is also a graphics setting; on the drawings, the phone's button and the display it says "Low" and "Mid". The code keeps `normal` and `compress`.

## 29 December 2026, about 21:03 UTC: the Controls page is good

The owner, after seeing the Steam Controller and the keyboard drawn on the new page:

> controllers page looks good, lets merge it

In `main` since 21:31 UTC. With that the ink-line look of the drawings is decided too.

**The same evening, the menu repairs.** "Your surfer" showed a second surfer behind the player's own, since the films behind the menus show people surfing. Now only the third of the film stands there in which nobody surfs. The owner, after the pictures of before and after, about 22:20 UTC:

> merge the menu repairs to main when the checks pass

## 29 December 2026, about 19:50 UTC: the Steam Controller itself, and an arrow from drawing to drawing

The owner, after seeing the keyboard and the pad drawn on one page:

> the controls image you shared is not the steam controller which exited in the previous design, also add a arrow to switch between views. like a arrow to go from keyboard to controller. Also show by default the one that is plugin

"The previous design" is the drawing of 18 December 2026 (`src/ui/steamDiagram.ts` in commit bbf8ee1ab, never in `main`): the front with two square trackpads, and the back.

| What | State |
|---|---|
| The Steam Controller is drawn as itself, front and back, in the proportions of that drawing, in ink lines | decided; built |
| An arrow leads from one drawing to the next | decided |
| What is plugged in shows first | decided |
| One drawing at a time, in the order keyboard, Steam Controller, gamepad, round and round; an arrow on each side of the name, with a small sign of what comes there | proposed; built |
| The front stands above the back: side by side there is no room for the names with type of 14 px. The buttons on the shoulders and at the back are named at the back alone, where all of them can be seen | proposed; built |
| Once an arrow is pressed, that drawing stays until the page is opened again. Before that, a pad that comes or goes changes it | proposed; built |
| "Connected" under the name of what is plugged in; "Connect Steam Controller" in a free corner of its drawing while none is | proposed; built |
| Taken back: one pad of our own shape for every controller, with four boxes at the grips for a Steam Controller ([point 4 there](reviews/2026-12-29-keyboard-and-pad-keeper.md)) | by the owner's words |

Codex on the first picture, and what was taken: [its words](reviews/2026-12-29-one-drawing-codex.md), [the answers](reviews/2026-12-29-one-drawing-keeper.md).

## 29 December 2026, about 15:46 and 16:18 UTC: record a ride

The owner, to the coordinator on the M1:

> also I would like to get a way to record a gameplay, settings to allow to. Then a button to trigger chapture and stop then would just download to the user machine

And half an hour later:

> merge the ride recording to main when the checks pass

| What | State |
|---|---|
| A setting that allows it, a button that starts and stops, and the video lands in the player's downloads | decided |
| It goes to `main` as soon as its checks pass | decided |
| The setting is off at first; the key is V; the button stands beside Pause and the player; the video shows the game without its words and buttons; it waits while the ride is paused and is saved when the ride is left | proposed; built |
| The songs are lent to us on the condition that they are named, so the video names each one itself for five seconds | needed |
| A red square and the time while it records, the only red in the game. It was a red dot at first; Codex's reason against it: the only square on the screen belonged to the music, so somebody who wants to end the video could stop the song | proposed by the style keeper and Codex; the owner's word on how it looks is open |

## 29 December 2026, about 15:06 UTC: no keys in the words while paddling

In answer to a picture of the ride. The owner:

> also merge the keyboard and pad page when its checks pass
> also remove the text while in paddle mode for the keys. They dont need to be there

| What | State |
|---|---|
| While the surfer lies on the board, no text over the ride names a key: in both looks, with keyboard, pad and touch | decided |
| So these went: the row at the bottom (Paddle, Pop up, Steer, Pause), "Hold Space to paddle into a wave", and the one-time hint for the duck-dive | built |
| "Pop up now" stays, because a player can't guess when; the key's name behind it went | built |
| What stays as it was: every line after a fall, "Getting up…", the hints while standing, and the lines of Surf School, where the keys are the lesson | our reading of the words |
| The page with the keyboard and the pad goes to `main` as soon as its checks pass | decided |

## 29 December 2026, before that: the keyboard and the pad as pictures

The owner:

> I need the image of the keyboard with the keys and the console pad like it was before into the new page

| What | State |
|---|---|
| A keyboard and a pad stand drawn at the top of Settings, Controls, with the name of each move at its key | decided; built |
| How they are drawn: ink lines on paper, one choice between "Lying down" and "Standing" because many keys do one thing lying and another standing, the names from the player's own keys, the letters of the pad used last, and dark what is held down | proposed by the style keeper; the owner's word on how it looks is open |
| In the list under them every key and button has its own shape, the keyboard on one side and the pad on the other | proposed; built |

## 29 December 2026, about 14:28 UTC: music while riding

The owner, to the coordinator on the M1:

> Also the music should be running on the top right while playing. can be used as a player to stop and move to next previous song like a player. This setting can be set off in the settings.

| What | State |
|---|---|
| The song of the menu goes on into the ride, the beach walk, a lesson and the Wave Lab, without a break | decided |
| A small player at the top right, beside Pause: previous, stop or play, next, the title and its maker | decided; how it looks is built and open to the owner's word |
| Settings, Audio, "Music while you surf" switches both off | decided |
| Over a ride the music is 4 dB quieter than in the menus, so that the sea stays in front | proposed: nobody here can hear it, the owner judges |
| The same three buttons in the menus' song line and on the pause page | proposed, built |

## 28 December 2026, about 19:18 UTC: the M4 records the films

The owner, to the coordinator on the M1:

> let the m4 record the videos, handover that to him. M1 doesnt have enough processing for the graphics, just code evertyhign then onboaed the instrutions. The can start recording those videos

| What | State |
|---|---|
| The M4 Pro makes the films behind the menus, on the game's highest graphics level. The M1 makes the code and [the instructions](films/README.md) | decided |
| All six are made and in the menus since the same evening: the Canyon and the Wave Pool at dawn, midday and sunset ([how they look](films/six-menus.jpg)). Nothing was done to their colour | built; the owner's word on how they look is open |

## 28 December 2026: a picture of the game is the game

The owner's praise of round 2 was "exactly images of the game". Some of its pictures were not. The coordinator on the M1 made this rule the same day:

**Films and pictures of the game are shown in the game's own light, colour and shape. They are only cut to size. Nothing else without the owner's word.**

These were changed by me, the style keeper, and I did not say so when I did it:

| Picture | What was changed | Now |
|---|---|---|
| The Canyon at dawn, in the menus and in both rounds | brightness +16 %, colours +12 % | in the menus replaced on 28 December by a picture that nobody touched |
| The six pictures of a ride, in the menus and in round 2, at dawn | the page showed them with colours -30 %, hue +8 degrees, brightness -3 % | taken out of the menus on 28 December. The files themselves were never changed |
| The same six at sunset | 42 % sepia, colours +5 %, hue -12 degrees, brightness +2 % | the same |
| `sea-dawn` and `surfer-dawn`, round 1 | brightness +16 %, colours +12 % | only in the concepts |
| `beach-out`, round 1 | mirrored, left to right | only in the concepts |
| The seven prints and `print-wave`, round 1 | made into flat inks: that was the idea of look C | only in the concepts |
| "Evening", round 2 | the sunset film, darker by 26 %, colours +25 %. The game has no evening | only in the concepts |

Nothing else was changed: not the three films, nor the stills of the Canyon at midday and sunset and of the pool. In the films the last second is blended into the first, so that they go round without a jump. The old concept pictures stay as they are; this list is enough.

## 28 December 2026, about 16:43 and 16:47 UTC: Multiplayer, and one branch for `main`

First:

> skip the multiplayer screens this will come later

Four minutes later, when they heard that two of its pages were built already and parked on a branch of their own:

> its ok dont leave it in its own branchs put all in this branch to be merged to main. If the pages are built its is fine it can all go to main even if not used

| What | State |
|---|---|
| Everything that is built of the new menus goes into one branch, `claude/new-menus`, and that branch goes to `main` | decided |
| The first page of Multiplayer and "Make a room" are part of it, in the new look | decided |
| No new work on Multiplayer now: the pause in a room, the signs and words in a room stay as they are | decided |

## 28 December 2026, about 15:44 UTC: the six songs

The coordinator had asked: "May I download these six songs from the makers' pages and put them in the menus? You can also name only the ones you like." The owner:

> download them yes

| What | State |
|---|---|
| Six songs are fetched and go into the menus: Bossa Antigua and Beach Resort by day, Quiet Night and Backbay Lounge in the evening, Local Forecast - Slower and Tropical Contact at any hour | decided |
| Whether each of them fits when it is heard in the game | open: the owner has not heard them there yet. A song goes out by deleting its line in `public/music/songs.json` |
| Their makers are named beside "Next song" while a song plays; a page with all credits comes with round 3 | the licence asks for it |

## 28 December 2026, about 13:45 UTC: round 2 looks great

The owner, after the page of [round 2](concepts/round-2/README.md) and its pictures:

> looks great, exactly images of the game in a relaxed setting

| What | State |
|---|---|
| Round 2 is the way the menus go: big words on paper, the film in its frame, the strip | decided |
| The films and pictures are the game itself, in a relaxed setting. The clips they saw run at half speed, with no cut, on the wave alone | decided |
| Always white paper, or paper that takes the light of the hour | asked, not answered. The coordinator suggests the light; both are built, and one line decides |
| The name as a mark, the page after a ride | open |

## 28 December 2026, about 12:25 UTC: B is the base

The owner, after seeing the three looks of [round 1](concepts/round-1/README.md) side by side and the page to click through:

> i think b is a good base for what i want

| What | State |
|---|---|
| Look B, "Surf magazine", is the base of the game's style | decided |
| What is added to it, and what comes over from A and C | [round 2](orders/round-2.md), see above |
| Its two typefaces, Barlow Condensed and Source Serif 4, are fetched from Google Fonts into the project ("yes", about 12:40 UTC). Both are free to ship under the Open Font License 1.1; the files and the licence texts are in [kit/fonts/](kit/fonts/) | decided |
| A and C as looks of their own | dropped: the owner chose B. Single ideas from them may live on in B |

## 28 December 2026, about 11:30 UTC: Codex looks too

The owner, to the coordinator on the M1:

> use codex also to bounce style reviews

| What | State |
|---|---|
| Codex reviews each round of the style before the owner sees it. It advises and settles nothing; how a round goes is in [reviews/](reviews/README.md) | decided |

## 28 December 2026: a Gran Turismo for surfing

The owner, to the coordinator on the M1:

> Now I want to work on the style of the app, feeling philosophy. What i need now is a agent or reviewer that keeps a record of the style and concept art for the game. Example the game right now is a default style. I want the game to be like a grand tourism type for surfing but instead of jazz is surf chill beach music but can be jazz too. Then also the type of menu flow and videos while navigating the app too. then the styles of the button and the app.

> Also I would like to struture my app as a lazy loading so the user doesnt wait for download or someting. Right now is local but for the future i dont want the user do download and waigt for the page to load. I want a static probably shell and for the user to see the main menu and then enable the buttons once the game is good to go.

| What | State |
|---|---|
| The feeling: Gran Turismo, for surfing | decided |
| Music: chill surf and beach music; jazz is welcome too | decided |
| The way through the menus is part of the style, with films while one moves through them | decided |
| Buttons and the whole app get a style of their own; today's look is "a default style" | decided |
| The main menu is seen at once; its buttons come alive when the game is ready | decided |
| Which look exactly | B is the base (see above); round 2 works it out |
| Which tracks | six are decided (see above), from the 14 in [music.md](music.md) |

### Music the owner gave as examples

| Link | What it is | What the owner said |
|---|---|---|
| [Soft Sunday](https://youtu.be/n2guBXa2Bg4), slowerpace 音楽 | 28 min; its tags say lo-fi, lounge, downtempo, jazzwave, barber beats, retro, calm | "then the 2 min after is enough" |
| [Offshore Thoughts](https://www.youtube.com/watch?v=v81wzQl-d3s), Bon Chic | 3 min 28 s, from "Corporate Dreams III: Offshore Thoughts" | an example |
| [Tropical Division VI](https://www.youtube.com/watch?v=y1KjZm14biI), Bon Chic | 2 min 45 s, from "Corporate Dreams VI: Tropical Division" | an example |

None of the three may be put into the game as it is: each needs its owner's licence. *Soft Sunday* can't be licensed at all: its maker built it from other people's records, so we take the mood and not the track. Bon Chic can be asked; that step is the owner's ([music.md](music.md), part 2). "Can i use directly music on my app from youtube like a player": only as a player one can see, at least 200 by 200 px, with nothing over it and its adverts left in. YouTube's [rules](https://developers.google.com/youtube/terms/developer-policies) forbid a player that plays in the background or isn't on the screen, and taking the sound apart from the picture. Spotify's [rules](https://developer.spotify.com/policy) forbid games altogether. Read on 28 December 2026.

## Earlier words that bind the style

| Date | The owner's word or decision | State |
|---|---|---|
| 26 December 2026 | "all i want is the fps counter in telemetry, you can toggle down and see everything but i want to toggle and see the fps and see speed. Things that matter for the final user" | decided |
| 26 December 2026 | Only the Wave Pool and the Canyon stay in the game | decided |
| 26 December 2026, about 21:31 UTC | "Yes, plain", to the question whether labels over the running game shall lose their blurred glass. So anything drawn over the running game stands on a plain ground (told by the M4 Pro's coordinator) | decided |
| 25 December 2026, 22:57 UTC | On films: "can you record a actual video of surfing a wave, none of the videos you posted is good. just surfing and cutting the wave with all thing you worked on". So our films show whole rides and the wave being cut, with no labels and no test clutter (told by the M4 Pro's coordinator) | decided |
| 14 December 2026, about 15:20 UTC | "run the app by default muted because its annoying for testing". So while the game is a test version it starts silent, and the menu's music begins only when the player turns the sound on (told by the M4 Pro's coordinator) | decided |
| 26 September 2026 | English only for now; native CSS, no frameworks | decided |
| 26 September 2026 | Live waves behind the menu, to be replaced by a filmed wave once the physics is finished. The words of 28 December ("videos while navigating the app") now ask for films | decided |
| 26 September 2026 | The Wave Lab and the telemetry are tools for us and will probably be switched off for players later | decided |
| 26 September 2026 | Later: playing together starts on the sand, with a beach bar to meet in | decided, not begun |
