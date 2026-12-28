# Order: the game's server sends its files quickly

*From the coordinator on the M1, 28 December 2026. Branch `claude/server-files`, from `main`. Built by Codex.*

The owner wants the game on the web one day, without a wait: "for the future i dont want the user do download and waigt for the page to load". The menu and the order of loading are done on `claude/app-shell`. This is the other half: `server/staticFiles.ts`, which sends the built game (`server/main.ts` starts it).

## What is wrong today

1. Text goes out unpacked, though every browser would take it packed.
2. Files without a hash in their name (skies, surfers, the wave library: 2 to 5 MB each) carry `no-cache` and nothing to compare, so a browser fetches all of them again at every visit.
3. No parts of a file (`Range`), and no type for films (`.mp4`, `.webm`). Safari plays no film from such a server.

## What to build, only in `server/`

1. **Packed text.** Brotli or gzip, whichever the browser accepts, for html, js, css, json, svg, txt and wasm. Pack a file once and keep it; keep at most 32 MB of packed files; pack nothing that is already packed (pictures, sounds, films, fonts). Send `vary: accept-encoding`. Measure `.glb`, `.hdr`, `.bin` and `.sea` from `public/` with gzip: add a kind only if it gets at least 15 % smaller, and write the figures down here.
2. **A fingerprint for every file** (`etag`), and `304` without a body when the browser has the same one. `no-cache` stays for files without a hash: the browser asks, and usually hears "unchanged". The packed and the plain form have fingerprints of their own.
3. **Parts of a file:** `accept-ranges: bytes`, one range per request with `206` and `content-range`, `416` for one outside the file. Parts are always sent plain, never packed.
4. The two film types.

## What must stay

- Nothing outside the root is ever served; GET and HEAD only; hashed `/assets/` files are kept for good; `index.html` is always asked for anew.
- No new package: Node's own `zlib` and `crypto`.
- A file that changes on disk while the server runs is sent as it is now, never from the store.
- The memory stays small when many people come at once: large files are streamed, not read whole.

## Proof

Tests in `server/staticFiles.test.ts`, with made-up requests and responses (no port: the sandbox has no network): each kind of packing, a browser that takes neither, `HEAD`, `304`, a changed file, a range at the start, in the middle, open at the end, from the end, outside the file, a path that tries to leave the root. Then `npx tsc -p server/tsconfig.json` and `npx vitest run server`.

At the end add a part "What was built" to this file: at most 200 words in simple English, with the figures of point 1 and anything not done.

## Correction by the coordinator, 14:15 UTC

Point 1 asked for packing on the first request and a store in memory. **That was wrong, and it was my mistake.** The first reader packs at the speed of its own line, and everybody else who wants the file waits for that. Tried with the first build: one reader that stops reading a sky, and the next one gets no byte in 8 seconds. One sleeping phone would stop the game for all. So:

1. **Pack when the game is built, not when it is asked for.** A small script, `scripts/pack-files.mjs <folder>`, writes `name.br` and `name.gz` beside each file of the kinds measured (html, js, mjs, css, json, svg, txt, wasm, hdr, bin), where that saves at least 15 %. It says how many files and how many megabytes. It is called wherever the build for the server is made (`package.json`), so that nobody has to think of it; an ordinary `npm run build` stays as quick as it is.
2. **The server sends the packed neighbour** if the browser takes it, it is there, and it isn't older than the file. Otherwise the file itself, plain. No store, no queue, no budget: that code goes.
3. **The fingerprint comes from what is in the file,** not from its time and place. Otherwise every new build makes a returning player fetch 20 MB of unchanged skies and surfers again. Work it out once for a file as it stands (name, size, time of change) and remember only the fingerprint. The packed forms add `-br` or `-gz` to it.

Parts, types, `304`, `416` and the paths are right and stay. The table of what gzip saves stays too.

## What was built

`build:server` keeps Brotli and gzip copies that save at least 15%. Each reader gets a separate stream. The server skips stale copies and keeps only fingerprints. Unchanged files keep their tags across builds.

Gzip results for `public/`

| Type | Files | Original bytes | Gzip bytes | Saved |
| --- | ---: | ---: | ---: | ---: |
| .glb | 13 | 34,184,860 | 29,690,505 | 13.1% |
| .hdr | 3 | 6,291,606 | 2,469,742 | 60.7% |
| .bin | 30 | 32,514,884 | 18,804,870 | 42.2% |
| .sea | 3 | 6,590,575 | 6,492,986 | 1.5% |

All 66 copies unpacked correctly. Safari is untested.

## Read and measured by the coordinator (M1, 28 December 2026)

- **What a ride brings over the line,** counted at the server from opening `?physical` until nothing more came, one try each, hidden Chrome:

| | First visit | Second visit |
| --- | ---: | ---: |
| before | 12.63 MB | 7.50 MB |
| now | **6.83 MB** | **0.00 MB** (7 files, all answered "unchanged") |

- **The sleeping phone:** with one reader that stops, the next one has the whole sky after 13 ms.
- **Mended while reading:** `surfer1-jacket.glb` and `sand-2k-normal.jpg` counted as files with a hash in their name, so a returning player would have kept old ones for a year. Only Vite's own files, right in `/assets/`, are kept for good now.
- All tests of `server/` pass here, those with real ports too.
- Not tried: Safari, a real host, many players at once.
