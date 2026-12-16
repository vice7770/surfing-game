# Two films of the owner's game as it is now

Made on 2026-12-16 at the owner's word: "I cannot play now, but you can record videos and show me". The new balance (`?waterPicture=on`) and the straight, held wave (`?canyonLine=straight&canyonHold=on`) had gone into the game an hour before.

**What is in them** (Canyon at Big, sea seed 4, Compress held from 0.2 s after the stand, the game's own camera, 1920×1080, 30 frames a second):

| ride | drive | old balance | the owner's game (`376a5dcdf`) | next balance (`515b27686`, `?waterPicture=plan`) |
| --- | --- | --- | --- | --- |
| right, along the wave (`a.json`, `w1r`) | `line0.8-50-4R` | fell after 3.5 s | up for the 14.4 s filmed | |
| left, along the wave (`b.json`, `w3l`) | `line0.8-50-4L` | 6.2 s | 12.4 s, lost the board | |
| up and down the face (`a.json`, `w8r`) | `surf0.8-60-4R` | 3.5 s | 10.9 s, at 9 km/h | |
| the cutback (`c.json`, `c3r`) | the clip's line, `surf0.2-70-1.5Rc2.5n5-60-20` | 2.4 s, never began it | 7.6 s, never got across | 14.1 s, back and round again |

The old balance is the owner's address without `waterPicture=on`; the next one also has `foamLayer=steady`, `standRise=gentle` and `balanceKnees=off`.

**How.** Each ride file goes to `surfer-film.html` of the build to be filmed (`src/dev/surferFilm.ts`; new: the bench's `surf` drive, so that a ride of the bench can be filmed from the game itself). It writes pictures from two cameras and one row a tick. `film-show.html` (`src/dev/showFilm.ts`, new) joins them by a cut file (`first.json`, `second.json`):
- `full`: one ride over the whole picture, with speed, time standing, the balance bar (red under 0.3), the stick, Compress and a close-up in the corner.
- `strips`: the same wave and drive with two or three balances side by side, the time counted from the stand.
- `card`: words or a table.

The pictures are named `<ride><camera><number>.jpg`, letters and digits only, because the receiver strips the rest. `&still=<n>,<n>` sends stills in place of the film: look at those first.
