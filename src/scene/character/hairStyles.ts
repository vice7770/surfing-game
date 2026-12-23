/** Material names come from the Blender strand layers. Colours are linear RGB.
 * Short coils flex less than a long free end under the same head movement. */
interface StrandStyle {
  root: readonly number[];
  tip: readonly number[];
  flex: number;
  specular: number;
  fine?: boolean;
  tied?: boolean;
}

const blond = { root: [0.058, 0.024, 0.011], tip: [0.88, 0.51, 0.237], flex: 1, specular: 0.37 };
const coils = { root: [0.004, 0.0026, 0.002], tip: [0.046, 0.024, 0.014], flex: 0.16, specular: 0.19 };
const sidesweep = { root: [0.005, 0.003, 0.002], tip: [0.068, 0.038, 0.022], flex: 0.74, specular: 0.31 };
const twists = { root: [0.008, 0.0048, 0.0039], tip: [0.061, 0.025, 0.014], flex: 0.43, specular: 0.17, tied: true };
const saltpony = { root: [0.034, 0.014, 0.008], tip: [0.39, 0.17, 0.073], flex: 0.94, specular: 0.24, tied: true };

export const strandStyles: Readonly<Record<string, StrandStyle | undefined>> = {
  'Human.twists': twists,
  'Human.twistsFine': { ...twists, fine: true },
  'Human.saltpony': saltpony,
  'Human.saltponyFine': { ...saltpony, fine: true },
  'Human.curls': blond,
  'Human.locks': { ...blond, fine: true },
  'Human.coils': coils,
  'Human.coilsFine': { ...coils, fine: true },
  'Human.sidesweep': sidesweep,
  'Human.sidesweepFine': { ...sidesweep, fine: true },
};
