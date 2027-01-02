# The tools behind the record

- **`count.sh <folder> [stick|keys]`** rides the 126 rides again on this working copy's wave and prints what section 4's three lines ask for. It needs node 22 and the packages installed.
- **`count.py`**, **`hands.py`**, **`tubes.py`** read the ride files: the count, hand by hand, and who came out of the tube. `count.py` is the one all shares in the record come from.
- **`scripts/pool-wave.ts`** is the ride bench itself (`MODE=ride`); its head says what it takes. A hand with `#press`, `#hold` or `#tap` steers with the game's own keyboard, one without with a stick.
- **`drive.ts`**: what the wave drives a board with, place by place. **`cross.ts`**: the largest step of the water between two places a millimetre apart (`WAY=across|time|along`). Both are bundled as `count.sh` bundles the rides, with `IN=` the file.
- **`switches.txt`**: the switches of the owner's page on 2 January 2027, with `tubeRun=on`.
