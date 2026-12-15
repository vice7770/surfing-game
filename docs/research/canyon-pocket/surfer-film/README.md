# The surfer on the Canyon's steep pocket, filmed

*The orchestration (Claude, Opus 5.5), 2026-12-15. A dev tool and its first films. Nothing here changes the game.*

The owner asked for it at about 21:41 UTC: "give me a video of a surfer surfing the worked wave". The wave is the Canyon's
second pass, `claude/canyon-pocket` 1d4590b0, with `?canyonPocket=on` beside his address (`address.txt`). Nobody has ridden it with a
controller yet. Every input here is a script.

## The films

Both were sent to the owner. They are too large for the repository; the recipes below make the same frames again.

| Film | What it shows |
| --- | --- |
| `cut-down-turn-up.json` (ride d) | Put standing by hand 9 m ahead of the foam, no Compress. Down the face to 35 km/h, a bottom turn, back up to the top, and he falls there at 4.4 s. [Frames](film/down-bottom-turn-and-back-up.png) |
| `cut-first.json` (rides b and a) | Ride b: put standing 6 m ahead of the foam, Compress held. Down the face to 37 km/h, onto the flat, and he falls at 2.8 s. Ride a: he paddles in and stands by himself, drops to the bottom ahead of the steep part, slows from 34 to about 10 km/h, and the steep part catches him at 6.4 s |

## The rides

The sea is Practice, seed 1, 64 components, on the processor. One sea, so these are first looks and no pass line.

**Put there by hand, standing** (`placed`): 384 rides at two moments (sea 30.0 and 43.2 s), at 0.55 and 0.75 of the face, 25, 40 and 55°
along the wave, 6 and 7.5 m/s, holding a line at 30 or 45° up the wave, with Compress and without.

| Metres ahead of the foam | Rides | New wave: median time up | longest | Today's wave: median | longest |
| --- | --- | --- | --- | --- | --- |
| 2 | 96 | 0.31 s | 0.7 s | 1.74 s | 6.5 s |
| 4 | 96 | 0.35 s | 1.1 s | 1.70 s | 6.8 s |
| 6 | 96 | 0.52 s | 4.7 s | 1.63 s | 6.4 s |
| 9 | 96 | 1.29 s | 4.6 s | 1.63 s | 6.3 s |

**So the steep part itself throws him.** The same start, the same inputs and the same sea last 1.1 to 1.5 s less on it within 6 m of the
foam (the median of the ride-by-ride differences). Compress makes no difference there: 0.31 to 0.34 s with it at 2 and 4 m, 0.30 to 0.41 s
without. He is set down upright on a face of 35 to 41°, so part of this may be the setting down. Nobody has looked at how he
falls yet.

**Paddling in and standing by the game's own cue** (`organic`): 64 rides on two waves, the same starts on both waves.

| | The new wave | Today's wave |
| --- | --- | --- |
| First wave, median time up | 3.8 s | 3.6 s |
| Second wave | 3.9 s | 4.1 s |
| Longest | 6.4 s | 6.5 s |
| Falls | 64 of 64 | 64 of 64 |

Ride by ride the median difference is 0.02 s. So the steep pocket makes paddled rides neither longer nor shorter yet, and the reason
is where he is when it forms: he stands about 4 s before it, drops to the foot of the wave, and it only meets him when it catches him
from behind.

**The film and the search differ.** In the film the surfer also pushes the water, so the same ride lasts 2.8 s on film and 4.7 s in the
search (ride b), 6.4 and 6.2 s (ride a). Quote the film's numbers for the film.

## The look check

The owner also asked whether the revert of Codex's water took any of Claude's work with it. [The answer in three pairs](film/water-check.png),
the same moment of the same sea in the build with Codex's water (60bc4662) and in his build today (b4a0dd21):

- **The surfer under the water** (`rides/look.json`): 16 of 16 stills are the same file, byte for byte. Nothing went.
- **The lip** (`rides/lip.json`): Codex's white, feathered lip is gone and the plain one is back. The build from before Codex's lip
  (0a273fca) has the same plain lip, apart from Codex's crest spray, which stayed.
- **The edge of the beach** (the merge builder's stills): Codex's clear water over the sand is gone and the milky water is back.

## The lip

Asked which piece of the water looks missing, the owner answered "The lip" (2026-12-15, about 22:30 UTC). Checked the same evening:

- **The lip is drawn on both waves, and it hardly shows.** It is about 1.3 m long from root to tip, 9 cm thick and clear water until it lands.
- **How much of it there is** (`lip-length.ts`; Practice, seed 1, the films' wave on the start peak's right arm). On both waves it
  starts about 20 m wide in pieces, 28.5 to 29 s into the sea. After that it is 5 to 7 m wide beside the foam on the new wave until 32.5 s, and 2 to 5 m on
  today's. So the new wave did not lose it.
- **It is the lip from before Codex's** (`SpillingCurlMesh.ts`: the only difference is Codex's crest spray, which stayed).
- [The lip now and Codex's lip, on both waves](film/lip-now-and-codex.png). Codex's shows well. The plain one reads as a few clear, flat
  pieces with straight edges.
- A quick draft of a white edge on the plain lip was not good enough to show: its white came out as flat patches and stray strips.
  A better lip needs work on its shape too, not only on its colour.

## The wave's line

In these films the owner saw that the wave isn't straight. That is measured and ordered on `claude/straight-wave`
(`docs/research/canyon-straight-2026-12-15/BRIEF.md`): the sandbar bends it, and the steep part moves it by 1 m at most.

## Making a film

1. `node receiver.mjs <out folder> 5282 rides` takes the frames and serves the ride files. Names take letters, digits and dots only.
2. Serve this branch with `vite` on a port of its own (`server: { hmr: false }`).
3. Open, in a muted headless Chrome with its own profile: `/<address.txt>&canyonPocket=on&record&inpage&components=64&graphics=high&source=practice&spot=canyon&surferFilm=1&ride=rided.json&receiver=http://127.0.0.1:5282&frames=1&noMovie=1`.
   The log ends with `"finished"`.
4. Link the frames as `<ride><view>.NNN.jpg` beside `cut.json`, serve that folder with a second receiver, and open
   `film-assemble.html?receiver=...`. It writes one captioned MP4.

**The wave alone.** `rides/wavelip.json` films the start peak from two cameras that travel with the crest, with no speed box
(`"box": false`) and the rider left out at sea. Run it once with `canyonPocket=on` and once without: the same sea, the same moments.
`cut-steep-part.json` is the film made from the two on 15 December: in `cut.json`, a part's `under` puts a second film below the
first, the same strip of each (`crop`, its top in px of 720).

**Read the log, not only the pictures.** Every warning and error of the page is written to the receiver's log. A program the browser
refuses leaves its mesh undrawn and nothing else: that is how the steep part's raised foam went missing until 15 December.

**Which piece draws what.** `"probe": [102, 150]` in a ride file draws those frames again with the raised foam off (`-nofront`), the
lip off (`-nolip`) and the water without the steep part (`-plainwater`), and logs which programs linked, the lip's slices and the
foam's pieces.

`ride-search.ts` (built with rolldown) is how the rides were chosen. The placed search:
`PLACE='30@-87.5,43.2@-74.5' D=2,4,6,9 F=0.55,0.75 A=25,40,55 SPEED=6,7.5 PDRIVES=L30_c,L45_c,L30_n,L45_n ORGANIC='' END=50`.
The paddled one: `ORGANIC=0,6,12,18,24 ODRIVES=L35_c_0.5_0.3,L50_c_0.5_0.3,L35_n_0.5_0.3,L50_n_0.5_0.3,L50_c_0.4_0,turn,straight,tall END=64`.
