# The two guards on paper (31 December 2026)

The guards of the picture's size are pure: times in, a size out. Here they run on the load of rides that were really ridden, so a rule is tried in seconds and only the best one is ridden.

- `loads.json.gz`: two seas (7232 and 1000), each ridden three times for 8 minutes on the M1 (1d22423e9, Medium at 30, Big waves): with no guard, with the sea's guard alone, with both. What every
  step of the sea took, and the width drawn at that moment.
- `replay.mjs`: the page's loop with the game's own limit, hold, step clock and guards. What a step takes at a sea time and a width comes from the ride whose width was nearest under or over it.
- `same.mjs`: two versions of both guards side by side through random callbacks (limits, screens, places, pauses, seas, new settings, heavy waves); every size, wait and count has to be the same bits. Use it after a change that should change nothing:
  `zsh bundle.sh <old copy> old.mjs; zsh bundle.sh <new copy> new.mjs; node same.mjs old.mjs new.mjs`. Against a version from before "The player's 30" (1d22423e9) with `--held=never`.
- `bundle.sh`: one version's guards as a file for it. `trial.patch`: switches for the ideas in `rules.txt` (never part of the game).

`zsh bundle.sh <copy> today.mjs; node replay.mjs today.mjs asis 480`

**Can it be believed?** It was held against the rides it is made of, real FPS / slow seconds / width:

| | Ridden, 8 minutes on each sea | On paper |
|---|---|---|
| No guard | 28.1 / 17.3 % / 100 % | 28.1 / 17.4 % / 100 % |
| The sea's guard alone | 29.6 / 2.0 % / 78 % | 29.5 / 1.9 % / 73 % |
| Both | 29.6 / 1.9 % / 73 % | 29.6 / 1.8 % / 62 % |

And 25 minutes of sea 7232 with the sea's guard alone, which is not in it: ridden 29.5 / 2.6 % / 72 %, on paper (both seas) 29.5 / 2.1 % / 70 %. So speed and slow seconds are good to half a point, the width to about ten.
What it can't know: a width that none of the three rides had at that moment is mixed from its neighbours, and heat is only in it as far as it was in the rides.
