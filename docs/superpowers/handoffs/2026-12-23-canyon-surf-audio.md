# Canyon surf audio on M4

The branch is `codex/surf-audio`, based on `claude/snap-try` at `62088d886`. The real surf update follows the paddle timing changes in `ce0cfac0a` and nearby impact mix in `22e580331`. It changes the selected recordings and leaves the rider, water and mix controls alone.

## Play the comparison

On this branch run `npm run build` and `npm run preview -- --host 127.0.0.1 --port 5198 --strictPort`. [Open Canyon seed 12](http://127.0.0.1:5198/?physical&steepRide=12&canyonWaves=true&rider=new&canyonLine=straight&canyonHold=on&canyonPocket=on&foamLayer=steady). Reload any tab already playing. Paddle, stop and listen as a crest breaks beside the surfer. The remaining judgement is whether the impact and wash feel natural during a live ride. Gameplay recording stays off.

The [source and cut list](../../ASSETS.md#ocean-field-recordings--23-december-2026) covers the eight breaks and two loops. Wave Lab retains the earlier generated candidates for comparison. The four active sound names in `public/assets/audio/sounds.json` are `lipRoller`, `lipJet`, `roar` and `distant`.

The build and 100 focused tests passed. Chrome decoded all ten new clips. An offline mix using Canyon water events and a separate stress test with ten overlapping impacts stayed below full scale. No live ride was recorded.
