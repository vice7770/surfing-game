/**
 * **Step 3.6m (`DesignWeights.picture: 'measured'`): the balance's picture of the board fitted to its measured response.**
 *
 * 3.6e (`docs/research/stability/board-fit/README.md` §3) fitted multipliers on `plantAt`'s own quantities — the water's
 * twelve scales, the board's roll and yaw inertia, the body's frontal inertia, the twist's stiffness and damping and the
 * yaw split between the legs and the trunk — to the board's open-loop answer to small ankle and twist nudges (3.6d's
 * kicked twins, Canyon Big seeds 1–3, straight rides), per stance and per speed bin. On nudges it had not seen (seeds 4–5)
 * the chosen fits' median error is 0.514 (Compress), 0.443 (the tuck) and 0.411 (standing tall) of today's picture's.
 *
 * **The numbers are descriptions of the response, not physical constants**: some inertias run to their bound at 0, the
 * water's scales reach ×10–36 above 8.7 m/s, and the bootstrap intervals are wide (3.6e §3.1). This file only carries
 * them (it imports nothing); `predictiveBalance.measuredPlantAt` applies them and `scheduledDesign` reads it when the weights ask for `picture: 'measured'`, which no default does.
 *
 * The values are set (c) of the chosen fit, copied from the JSON (`measuredPicture.test.ts` checks every entry):
 * standing tall and Compress the registered fit (`results/fit/`), the tuck the speed-following fit (`results/fit-ltv/`,
 * its board yaw inertia held at 1). 3.6m's rules (`docs/research/stability/measured-picture/README.md` §0.1): the
 * speed takes the stance's own bin; between the stances' depths (0, 0.30, 0.45 m) the multipliers interpolate in 3.6e's
 * parameter space (log for the inertias and the twist, linear for the water's scales); every rail takes the same.
 */
/** The twelve water scales in `plantAt`'s order (roll N, Y, K; slip N, Y, K; yaw rate N, Y, K; roll rate N, Y, K). */
export const MEASURED_WATER = ['rollN', 'rollY', 'rollK', 'slipN', 'slipY', 'slipK', 'yawN', 'yawY', 'yawK', 'rateN', 'rateY', 'rateK'] as const;
/** The multipliers fitted in log space (3.6e's `isLog`); the water's scales are linear. */
export const MEASURED_LOG = ['Ix', 'Iz', 'J', 'kt', 'ct', 'lower', 'upper'] as const;
export type MeasuredMultipliers = Partial<Record<(typeof MEASURED_WATER)[number] | (typeof MEASURED_LOG)[number], number>>;
export interface MeasuredStance { fit: 'registered' | 'speed-following'; edges: readonly [number, number]; bins: readonly MeasuredMultipliers[] }
/** The stances' depths, m: standing tall, Compress, the tuck. */
export const MEASURED_DEPTHS = [0, 0.3, 0.45] as const;

export const MEASURED_PICTURE: { tall: MeasuredStance; compress: MeasuredStance; tuck: MeasuredStance } = {
  tall: {
    fit: 'registered',
    edges: [9.2, 10.4],
    bins: [
      { rollN: -0.3426176631331866, rollY: 1.500468040298238, rollK: -2138.5147569062374, slipN: 0.8933350051069887, slipY: 1.1592194221263366, slipK: -6711.776431831293, yawN: -0.42366706007519794, yawY: 1.0257520652104173, yawK: -4772.302119050132, rateN: -4.010501506692897, rateY: 0.6685845444291014, rateK: 35854.01003378161, Ix: 0, Iz: 3.9903191996330594e-156, J: 0.5971464857930117, kt: 0.9621231551979194, ct: 1.2238976885754969, lower: 1.8275053429825312, upper: 0.8483263426178296 },
      { rollN: 1.692160783328275, rollY: 1.01953544859647, rollK: 0.784976938969933, slipN: 2.413496258462296, slipY: 1.4446700917441306, slipK: 1.0262382039966942, yawN: 2.3774848561821114, yawY: 1.143267406609577, yawK: -0.027696907887998543, rateN: 2.049009126130051, rateY: 0.756042690703165, rateK: 4.293768408270556, Ix: 0.8181381029369297, Iz: 0.000013414330886321884, J: 0, kt: 0.9774485443583328, ct: 1.0520267820609077, lower: 1.217982888633746, upper: 1.008033560903533 },
      { rollN: 0.550291197889692, rollY: 1.7518902910899905, rollK: -0.027697268630091327, slipN: 1.7219549037111868, slipY: 0.9252214174493884, slipK: 2.3943252614068324, yawN: 0.9776900866407499, yawY: 0.7032369830890923, yawK: -1.4271046686300635, rateN: 1.1078116615776405, rateY: 0.39200567814743487, rateK: 1.6319318415072879, Ix: 7.997786558489527, Iz: 2.6072798549622704, J: 0.4027526374513265, kt: 1.0364032557329208, ct: 0.900341742806691, lower: 7.440728820834631e-20, upper: 1.0576024505741204 },
    ],
  },
  compress: {
    fit: 'registered',
    edges: [8.7, 10.1],
    bins: [
      { rollN: 0.8771543883609461, rollY: 0.7975715132842436, rollK: -1.8109211103117522, slipN: 3.158739757853332, slipY: 1.0004369610141461, slipK: 7.675870559396457, yawN: 5.814187724463296, yawY: 3.741348272806736, yawK: -9.5961377158594, rateN: -4.690459682123555, rateY: 2.082034017683032, rateK: 226.4136341418605, Ix: 23.787460221873463, Iz: 1.7248165297024602e-306, J: 1.2599850847113512, kt: 0.927505936032082, ct: 1.163463223366053, lower: 0.19681082229520797, upper: 1.0141372656434398 },
      { rollN: -0.8802737701514427, rollY: 3.023640763832658, rollK: 0.2352470893076301, slipN: 15.38312188442574, slipY: 11.20042338642633, slipK: -2.0857900384128216, yawN: 3.4432546831963666, yawY: 2.105758006729784, yawK: -1.4650008838985251, rateN: 17.88867700770132, rateY: 11.374687478046091, rateK: 18.214720312091714, Ix: 0.9695560595973134, Iz: 3.4232745534849887, J: 1.481454607758543e-29, kt: 1.0063960210298923, ct: 0.9671663811112348, lower: 2.73140576377617e-52, upper: 1.0098525561512652 },
      { rollN: -0.4042468224752676, rollY: 2.8939942435949497, rollK: 0.7075339893920553, slipN: 17.92626999585583, slipY: 13.36993940723273, slipK: -1.4302253165143297, yawN: 11.848987774041436, yawY: 8.457938064900954, yawK: -1.3371361305373437, rateN: 36.18771075865306, rateY: 23.571683982774676, rateK: 10.133573818587474, Ix: 1.0944305180041454, Iz: 2.5148765254405907, J: 1.4201525998849945e-58, kt: 1.0322790523623657, ct: 0.968618468783893, lower: 0, upper: 1.0417828604394803 },
    ],
  },
  tuck: {
    fit: 'speed-following',
    edges: [8.5, 10],
    bins: [
      { rollN: -1.5205105103953078, rollY: 3.782991994726521, rollK: -0.9739577554898394, slipN: 12.453045467567579, slipY: 11.705123156182319, slipK: 5.449704978735472, yawN: 8.329339467328898, yawY: 10.243712881440288, yawK: -0.20218446583790634, rateN: 0.46045393269117607, rateY: 4.428957861985831, rateK: 7.897876616995501, Ix: 2.2661608950861782, J: 1.9768070555392079, kt: 0.7797788508354973, ct: 1.7685839360143938, lower: 0.45586538405190663, upper: 0.777267358926689 },
      { rollN: 1.3347228511673082, rollY: 0.21394295345078693, rollK: 1.2469626586261005, slipN: 1.3310059593161474, slipY: 1.3601819975148037, slipK: 2.190479056717884, yawN: 1.3505811352858894, yawY: 1.890799801338725, yawK: 0.1210757109939395, rateN: 0.4214097581949838, rateY: 1.6826729539758236, rateK: -0.7335703518312648, Ix: 6.2444366437022785, J: 0.3704132578593562, kt: 0.7668329888849345, ct: 1.4511687327293172, lower: 0.489387649023712, upper: 0.8677287004317253 },
      { rollN: 0.23338570546711904, rollY: 2.408577784084643, rollK: 0.7908518299093465, slipN: 3.4512540488084325, slipY: 3.29738250359823, slipK: 1.1745582764396516, yawN: 2.2585553897430275, yawY: 1.7932422375483599, yawK: 0.14834657488521175, rateN: 3.347649602950227, rateY: 2.9256363594075316, rateK: 1.4925771371478973, Ix: 1.8575246613056036, J: 0.09120725318249656, kt: 0.9543354203535678, ct: 1.0322938799160186, lower: 0.21433434455114908, upper: 0.9685164472703288 },
    ],
  },
};

/** The bin of a speed by a stance's edges: [·, e₁) → 0, [e₁, e₂) → 1, [e₂, ∞) → 2 (below 4 m/s takes the lowest). */
export function measuredBin(speed: number, edges: readonly [number, number]): number {
  return speed < edges[0] ? 0 : speed < edges[1] ? 1 : 2;
}
/** Every multiplier at 1 (the identity control's table: the shipped plant, bit for bit). */
export const MEASURED_ONES: typeof MEASURED_PICTURE = (() => {
  const one = (s: MeasuredStance): MeasuredStance => ({ ...s, bins: s.bins.map((b) => Object.fromEntries(Object.keys(b).map((k) => [k, 1]))) });
  return { tall: one(MEASURED_PICTURE.tall), compress: one(MEASURED_PICTURE.compress), tuck: one(MEASURED_PICTURE.tuck) };
})();

/**
 * The multipliers at a speed and depth (README §0.1): each stance at its own bin for the speed; between two stances'
 * depths, linear in 3.6e's parameter space (ln for `MEASURED_LOG`, ln 0 = −∞ so a bound at either end stays 0; the
 * water's scales linear); held beyond the ends. A multiplier a fit does not carry is 1.
 */
export function measuredMultipliers(speed: number, depth: number, table: typeof MEASURED_PICTURE = MEASURED_PICTURE): Required<MeasuredMultipliers> {
  const stances = [table.tall, table.compress, table.tuck];
  const at = (s: MeasuredStance) => s.bins[measuredBin(speed, s.edges)];
  const d = Math.max(MEASURED_DEPTHS[0], Math.min(MEASURED_DEPTHS[2], depth));
  const i = d <= MEASURED_DEPTHS[1] ? 0 : 1;
  const f = (d - MEASURED_DEPTHS[i]) / (MEASURED_DEPTHS[i + 1] - MEASURED_DEPTHS[i]);
  const a = at(stances[i]), b = at(stances[i + 1]);
  const out = {} as Record<string, number>;
  for (const k of MEASURED_WATER) {
    const x = a[k] ?? 1, y = b[k] ?? 1;
    out[k] = f === 0 ? x : f === 1 ? y : x + f * (y - x);
  }
  for (const k of MEASURED_LOG) {
    const x = a[k] ?? 1, y = b[k] ?? 1;
    out[k] = f === 0 ? x : f === 1 ? y : Math.exp((1 - f) * Math.log(x) + f * Math.log(y));
  }
  return out as Required<MeasuredMultipliers>;
}
