/**
 * **The weights of the law of what the water does to a rolled board** (`waterLaw.ts`; the `?waterPicture` dev switch).
 *
 * Where they come from: `docs/research/stability/recorded-sea/pause/law.mjs` fitted them (feature set `terms`) to what the balance's
 * picture missed, one tick at a time, on 144 rides of today's balance in Compress (the Canyon on Big, recorded seas 1 to 3) and 68
 * rides of two earlier trial balances; the account is `docs/research/stability/recorded-sea/SEARCH.md` section 9. The fit itself is `pause/law1.json`. These are
 * its numbers to six digits, as every ride of the bench used them (`waterLaw.test.ts` holds the two together).
 *
 * A row a term, in `lawTerms`' order. Its four numbers are the term's weight on the board's roll acceleration, the body's lean
 * acceleration, the board's turn acceleration (rad/s²) and the board's slip rate (rad/s). `w` is the speed through the water
 * less 10 m/s, over 5.
 */
export const WATER_LAW: readonly (readonly [number, number, number, number])[] = [
  [91.4324, -4.16394, -46.6474, -1.54378], // roll
  [107.874, 12.469, -1.86192, -0.210457], // roll |roll|
  [-35.9675, -11.2742, -0.70864, 1.18928], // roll^3
  [-0.522523, -9.05422, 5.59059, 0.53545], // roll rate
  [27.4419, 13.509, -10.4302, -0.945272], // roll rate |roll|
  [-20.4283, -8.38449, 4.7678, 0.464685], // roll rate roll^2
  [-42.0427, 3.97906, -186.778, -3.30581], // slip
  [-356.382, -266.355, -146.899, 17.5435], // slip |roll|
  [611.281, 69.3634, 135.95, -0.462031], // slip roll^2
  [-7.7779, -7.91148, 17.5022, 0.774708], // turn
  [29.4993, 19.6721, 1.53386, -1.61025], // turn |roll|
  [-60.3312, -16.2532, 2.57577, 1.06851], // turn roll^2
  [-112.98, 0.286034, 17.2427, 0.883483], // lean
  [30.1981, -8.2782, 9.08791, 0.72334], // lean^3
  [-4.98304, 4.28321, 1.25902, -0.183941], // lean rate
  [7.41147, 6.35369, -2.04607, -0.575513], // lean rate |lean|
  [-29.2562, -20.2646, -26.6453, 0.581863], // w roll
  [31.1282, 12.581, -1.31561, -0.253139], // w roll |roll|
  [-224.368, -34.494, -204.03, 0.0855959], // w slip
  [13.8486, -0.631813, 14.4977, -0.0914443], // w turn
  [5.52248, 1.07191, 2.5337, -0.0845349], // w roll rate
  [293.166, -144.529, -29.2903, 9.13495], // w slip |roll|
  [-9.73361, -6.21552, -8.7977, 0.193209], // twist
  [-7.16344, -3.058, -1.43315, 0.16595], // upper body turn
  [147.284, -9.47071, -30.932, -0.373013], // ankle rest
  [-11.1537, -10.0192, -19.1616, 0.196818], // twist torque / 100
];
