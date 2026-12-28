# Music for the menus

**State: numbers 1, 2, 3, 4, 8 and 13 of the table are in the menus since 28 December 2026 ("download them yes"). The others are proposed.** The owner's own words about music are in [decisions.md](decisions.md); what the guide makes of them is in [README.md](README.md).

Checked on 28 December 2026. The coordinator opened the track pages again on the same day and found each licence as the table says it (Kevin MacLeod's five by his catalogue list and his FAQ).

**I cannot hear music.** I chose from what the makers write, their tags and the genre. Please listen before you choose. I downloaded nothing and played nothing.

### The six in the game

- Fetched on 28 December 2026 at 15:44 UTC from the makers' pages in the table. That minute the two pages of Beach Resort and Quiet Night, the front page of audionautix.com and the FAQ of incompetech.com all named CC BY 4.0. Their credits lie beside the files: `public/music/CREDITS.txt`.
- Made smaller, not cut: 48 MB as MP3 became 18.8 MB as AAC at 112 kbit/s. The game fetches only the song that plays.
- Set to one loudness, measured after ITU-R BS.1770. The makers' files lie 11 dB apart (-21.7 to -10.7 LUFS); with the levels in `public/music/songs.json` all sound like -19.1 LUFS, the loudest that no song's peak forbids. The settings' "Music" starts at 0.6, 4.4 dB less.
- Another song: `node docs/style/tools/songs.mjs <folder with the files> <folder for the game>` on a Mac makes the file and says its level. Give it all songs at once, since the measure is common to all.

## 1. Tracks we may use (best fit first)

"Day" and "evening" are my guess from the title and tags.

| # | Track (listen) | Maker | Length | When | Licence | File | Why it fits |
|---|---|---|---|---|---|---|---|
| 1 | [Bossa Antigua](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700069) | Kevin MacLeod | 4:43 | Day | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | MP3 | Slow bossa nova: guitar, bass, drums. His note mentions a view of the beach. |
| 2 | [Local Forecast - Slower](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1300011) | Kevin MacLeod | 3:20 | Both | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | MP3 | Very laid-back jazz with a tiki feel. He says it loops cleanly: good for the main menu. |
| 3 | [Tropical Contact](https://audionautix.com/free-music/lo-fi) | Jason Shaw | 3:25 | Both | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | MP3 | Tagged cool, chill, bossa nova, jazz. |
| 4 | [Beach Resort](https://opengameart.org/content/beach-resort) | Purrple Cat | 2:10 | Day | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | MP3, 5.2 MB | Easy lo-fi with a summer feel. The maker says it suits menus. |
| 5 | [Beach and Surf (ID 2361)](https://freemusicarchive.org/music/Lobo_Loco/free-for-you-cc-by/beach-and-surf-id-2361/) | Lobo Loco | 4:49 | Day | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | MP3 | Tagged jazz and lo-fi, instrumental. |
| 6 | [Ocean Breeze](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/ocean-breeze-lofi-ukulele-peaceful-mp3/) | HoliznaCC0 | 3:17 | Day | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | MP3 | Lo-fi with ukulele. The title says peaceful. |
| 7 | [Tokyo Sunset](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/tokyo-sunset-lofi-peaceful-soft/) | HoliznaCC0 | 2:18 | Evening | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | MP3 | Lo-fi. The title says peaceful and soft. |
| 8 | [Quiet Night](https://opengameart.org/content/quiet-night) | Purrple Cat | 4:03 | Evening | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | MP3, 9.9 MB | A soft, slow lo-fi beat made for a quiet evening. |
| 9 | [vintage hawaii](https://opengameart.org/content/vintage-hawaii) | Tarush Singhal | not shown | Day | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | MP3, 2.7 MB | Lo-fi summer beach track, guitar and ukulele. |
| 10 | [Tiki Bar Mixer](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN2000006) | Kevin MacLeod | 3:32 | Day | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | MP3 | Slow steel drum and marimba, tagged relaxed. |
| 11 | [Panama Lounge](https://freemusicarchive.org/music/John_Bartmann/hot-equatorial-night/panama-lounge/) | John Bartmann | 3:22 | Evening | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | MP3 | Exotic lounge. The album note also calls the music good for dancing, so listen first. |
| 12 | [Wave Maker](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/wave-maker-lofi-dreamy-retro/) | HoliznaCC0 | 3:05 | Evening | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | MP3 | Lo-fi, dreamy and retro (from the title): near the Soft Sunday mood. |
| 13 | [Backbay Lounge](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700068) | Kevin MacLeod | 4:27 | Evening | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | MP3 | Piano and guitar lounge, tagged relaxed. |
| 14 | [Sock Hop](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100495) | Kevin MacLeod | 2:47 | Day | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | MP3 | Trembling guitar and vibraphone. He says it is nearly surf music. A bit livelier. |

**Surf guitar is the gap.** I found no slow surf-guitar track and no real slack-key track with a clear licence. Number 14 is the nearest calm one. Louder surf, for a replay or result screen:

- [Wave Rider](https://www.silvermansound.com/free-music/wave-rider), Shane Ivers, 2:40, CC BY 4.0, fast surf rock in the style of the early 1960s
- [Exotica](https://freemusicarchive.org/music/Juanitos/Exotica/juanitos_-_06_-_exotica/), Juanitos, 3:45, CC BY 2.0 France

### Where I read each licence

- Kevin MacLeod: [his FAQ](https://incompetech.com/music/royalty-free/faq.html) and the list behind his catalogue. It names video games.
- Jason Shaw: [front page](https://audionautix.com/) and [FAQ](https://audionautix.com/faqs.php). The FAQ names video games.
- Purrple Cat: the two track pages above, and the [album on Bandcamp](https://purrplecat.bandcamp.com/album/just-relax). An older copy elsewhere may say BY-SA (I could not open it). Take the files from the pages above.
- All others: on the track page in the table.

### Credit lines (for a Credits screen)

```
"Bossa Antigua", "Local Forecast - Slower", "Tiki Bar Mixer",
"Backbay Lounge", "Sock Hop" by Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
https://creativecommons.org/licenses/by/4.0/

"Tropical Contact" by Jason Shaw (audionautix.com)
CC BY 4.0  https://creativecommons.org/licenses/by/4.0/

"Beach Resort", "Quiet Night"
Music: Purrple Cat (purrplecat.com), licensed under CC BY 4.0
https://creativecommons.org/licenses/by/4.0/

"Beach and Surf (ID 2361)" by Lobo Loco
CC BY 4.0  https://creativecommons.org/licenses/by/4.0/
```

HoliznaCC0, Tarush Singhal and John Bartmann (CC0) need no credit. Naming them is still polite.

### Three rules

1. With CC BY: name the maker, link the licence, and say if you changed the track (cut it, looped it).
2. Save a copy of the licence page on the day you take the file.
3. CC0 and CC BY depend on the uploader telling the truth. Nobody checks it for us.

### Left out

- Pixabay Music: its [terms](https://pixabay.com/service/terms/) allow commercial use, but I found no words about games or apps.
- FreePD.com: the site is closed.

## 2. Asking the owners of your three examples

### "Soft Sunday" (slowerpace 音楽): the maker cannot give us a licence

- The maker writes on [Bandcamp](https://slowerpace.bandcamp.com/): "Almost everything is plundered… nothing here is totally original." (Plundered means taken from other people.)
- The [video text](https://www.youtube.com/watch?v=n2guBXa2Bg4) lists Paul Hardcastle, Kim Hyun Chul, Yuji Toriyama, Julie Roberts, Ghia and Tyrone Tyree.
- The part you like (from 2:00) is in the first track, "waking up on velvet". Its [page](https://slowerpace.bandcamp.com/track/waking-up-on-velvet) credits Paul Hardcastle.
- **Trap:** that same page says CC BY 4.0. [A reissue](https://rabbitholeclub.bandcamp.com/album/soft-sunday) says CC BY-SA 4.0. The [album page](https://slowerpace.bandcamp.com/album/soft-sunday) says all rights reserved. Do not trust these labels. Nobody can license another person's record.
- **Barber beats** is usually made from other people's records: slowed-down pieces of jazz, lounge and R&B ([Melodigging](https://www.melodigging.com/genre/barber-beats); see also [Vapor95](https://vapor95.com/blogs/darknet/barber-beats-a-controversial-music-genre)).
- Released by the maker (Brazil), July 2023. Contact: the "Contact" link on Bandcamp, or Instagram @slowerpacemusic.

### "Offshore Thoughts" and "Tropical Division VI" (Bon Chic): you can ask

- Released by **Yacht Club** through the distributor DistroKid ([video text](https://www.youtube.com/watch?v=v81wzQl-d3s), [video text](https://www.youtube.com/watch?v=y1KjZm14biI)).
- Contact: it stands on their [YouTube page](https://www.youtube.com/@BonChicMusic/about), listed for sponsorship. Also Instagram @bonchic.music.
- They sell the albums in their [shop](https://bonchic.lemonsqueezy.com/) and have a [Bandcamp page](https://bonchic.bandcamp.com/).
- Licences: I saw nothing about them on the YouTube page, the two video texts or the shop's front page. Buying an album is normally not permission to put it in a game.

What to ask:

1. Do you own every sound in these tracks? Any samples or loops from other records?
2. Was AI used to make them?
3. May we use them in a web game that may be sold? On what terms and price? Please answer in writing.

## 3. Makers who could give the game one voice

1. **[HoliznaCC0](https://freemusicarchive.org/music/holiznacc0/)** (CC0). Slow lo-fi, no credit needed, nearest to the warm mood of your examples. The page shows 742 tracks. The ones I opened were CC0, but I did not open all. Take only from this page, not from the maker's paid Patreon.
2. **[Kevin MacLeod](https://incompetech.com/)** (CC BY 4.0). All 1,443 pieces in his catalogue list carry this licence. The widest choice: bossa, lounge, tiki. His music is used very often, so players may know it. If people will stream the game, he asks you to email him, so he can try to stop false copyright claims on videos.
3. **[Jason Shaw](https://audionautix.com/)** (CC BY 4.0). The site says its free music is his (a few tracks are marked as a guest's) and that games may use it. Fewer chill tracks.

My suggestion: HoliznaCC0 as the main voice, with a few MacLeod bossa tracks.

## What I could not check

- How anything sounds, or if a track is really unhurried with no big build-up.
- The single-track links for Kevin MacLeod: I made them from his catalogue list and did not open them in a browser.
- The length of "vintage hawaii", and most file sizes.
- If a site asks you to sign in before you download.
- Which old songs are inside "Soft Sunday". The video text says they are listed below, but I could not read that part.
- Pages that did not open: a slowerpace interview (kjhk.org), Bon Chic on X, Purrple Cat on itch.io, WhoSampled.
