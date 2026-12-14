# Wave Pool controls and Gemini player

## Reproduce the two gamepad runs

On `codex/pool-surf-parity`, run `npm ci` in a fresh checkout, then `npm run check:pool-pad`. No API key is needed. This diagnostic can report a fall and still exit successfully. Use the existing `src/wave/pool/PoolRide.test.ts` suite for rideability assertions.

The two input sequences use the default DualSense mapping through `Controls.poll` and `rideRequest`. They run on the CPU with the Front steering direction, a 1.8 m Peeling wave, mid tide, no wind, a regular stance and no pocket reflex. The first paddles from launch. The second lets 530 simulation steps pass and presses Triangle to retry from the normal lineup. Both double-press R2, press Cross, then press R2 again to compress. The retry also uses the right stick for trim.

Each frame is one 60 Hz simulation step starting at zero after any wait. The pop frame is fixed for a comparison across revisions. The `cue` column records whether the HUD was offering a pop-up on that step. `popSpeedMps` measures horizontal board speed over ground just before the press. `covered` includes partial cover while standing. `inside` requires all three rendered points (hips, chest and head) to be above the face with the sheet overhead on that same step. `longestSeconds` is the longest consecutive run of those steps. The camera and AI have no role in this diagnostic.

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
