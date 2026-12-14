# Wave Pool controls and Gemini player

## Test the Wave Pool on a gamepad

On `codex/pool-surf-parity`, run `npm ci` in a fresh checkout, then `npm run check:pool-pad`. No API key is needed. This diagnostic can report a fall and still exit successfully. Use the existing `src/wave/pool/PoolRide.test.ts` suite for rideability assertions.

For a manual run, choose the 1.8 m Peeling wave, mid tide, calm wind, regular stance and Front camera. Double-press R2 and hold to sprint from the lineup. Press Cross when the pop-up prompt appears, release R2, then squeeze it again once standing. Steer gently left for about half a second, straighten, then draw a longer left turn at the bottom of the face. Ease the stick a little to the right as the lip comes overhead and return to neutral.

To ride out, watch for the lip to clear your head. Keep R2 down and move the left stick about halfway right for just over a second to point the nose toward shore. Centre the stick, then release R2 as the board straightens. Stay on the shoulder while there is speed left in the wave.

The diagnostic replays five input sequences through the default DualSense bindings in `Controls.poll` and `rideRequest`. It uses the CPU and disables the pocket reflex.

| Run | What it checks |
| --- | --- |
| `exit` | The ride-out video. Steer 45% right from step 620 to 699, centre the stick at 700, release R2 at 710 and coast until the board stalls. |
| `comparison` | The earlier takeoff video, with Cross at step 223 and fresh compression at step 308. |
| `delayed` | A 100 ms gap between R2 presses, Cross at step 234 and slightly gentler steering. |
| `first` | The earlier first-wave recording, with a different second turn. |
| `retry` | Historical runner-only retry after 530 steps with right-stick trim. This leaves the machine running. Solo Peeling in the app restarts the machine and board together, so use a fresh launch to reproduce the in-game retry. |

Each frame is one 60 Hz simulation step starting at zero after any wait. The pop frame is fixed for a comparison across revisions. The `cue` column records whether the HUD was offering a pop-up on that step. `popSpeedMps` measures horizontal board speed over ground just before the press. `covered` counts standing steps with at least partial cover. `lastCover` is the final such step. `inside` requires all three rendered points (hips, chest and head) to be above the face with the sheet overhead on that same step. `longestSeconds` is the longest consecutive run of those steps. The camera and AI have no role in this diagnostic.

## Run the fast player

This is a headless developer player using the same surf-zone runner as the game. It does not take over a human player's controls. The original [Jev player](jev-player.md) remains available.

```sh
npm run play:gemini -- --offline
npm run setup:gemini
npm run play:gemini -- --max-calls 5 --verbose
```

The first command tests local reactions with no network calls. The setup command prompts for a Google AI Studio key without echoing it and creates `~/.config/breakline/gemini-api-key` with owner-only permissions. It never replaces an existing file. For a session override, the Node process also accepts `GEMINI_API_KEY` or `GOOGLE_API_KEY`, in that order. Never put a key in a Vite variable or pass it as a command argument.

The last command sends up to five requests. The [Google Decisions API](https://aistudio.google.com/docs/decisions-api) receives short phrases describing the game state and the available choices. No video, player identity or key goes into the event log. Google chooses paddle, aim, riding line, weight and stance. The local motor steers every simulation step, responds to the pop-up prompt immediately and handles recovery. It also supplies a line while offline or waiting. Replies expire two simulated seconds after the observation and cannot cross a phase change.

- The default is a 30-second Peeling session. Use `--small` for the smaller wave or `--spot canyon` for Canyon practice.
- `--hz 1` is the default maximum call frequency, limited by both the wall clock and simulation time. The maximum setting is 2. Only one call can be in flight.
- `--max-calls 30` is the default session cap. Zero disables Google. There are no automatic retries. Quota, authorization and invalid request errors stop further calls. Three consecutive transient failures also stop calls.
- `--log /tmp/player.jsonl` records Google responses and latency. `--trace /tmp/ride.jsonl` records motion after takeoff. The summary distinguishes measured latency from local steps and estimates cost from reported input tokens.
- Exit codes follow the Jev runner. Zero means a completed ride of at least three seconds by default. One means no qualifying ride. Two means a setup error or every Google request failed.

[Google's standard paid price](https://aistudio.google.com/docs/models/gemini-decision-1#pricing) is $0.10 per million input tokens with no output tokens. At 500 tokens per request, 30 calls would cost $0.0015. The call cap limits requests, not dollars. The [project's recorded Jev rate](jev-player.md) is lower per token. Fewer calls can reduce session cost. Compare actual token totals and latency for the same duration before drawing conclusions.
