/** Material names come from the Blender strand layers. Colours are linear RGB.
 * Short coils flex less than a long free end under the same head movement. */
interface StrandStyle {
  root: readonly number[];
  tip: readonly number[];
  flex: number;
  specular: number;
  fine?: boolean;
  tied?: boolean;
  /** One closed surface with its colour and strands baked (`scripts/assets/people/hairpaint.py`). Its vertex colour holds the hair's direction (rgb) and how freely it swings (a). */
  baked?: boolean;
  /** Single hairs hang beside the head: their picture stays sharp where they are seen aslant. */
  singles?: boolean;
  /** A tail down the back: it is kept out of the back (`HairMotion`). */
  hangs?: boolean;
}

const blond = { root: [0.058, 0.024, 0.011], tip: [0.88, 0.51, 0.237], flex: 1, specular: 0.37 };
const coils = { root: [0.004, 0.0026, 0.002], tip: [0.046, 0.024, 0.014], flex: 0.16, specular: 0.19 };
const sidesweep = { root: [0.005, 0.003, 0.002], tip: [0.068, 0.038, 0.022], flex: 0.74, specular: 0.31 };
const twists = { root: [0.011, 0.0065, 0.0048], tip: [0.117, 0.055, 0.027], flex: 0.43, specular: 0.17, tied: true };
const saltpony = { root: [0.124, 0.065, 0.034], tip: [1.0, 0.72, 0.394], flex: 0.94, specular: 0.21, tied: true };

// The surfers of `?surfers=new` keep the hair colours of today's surfers.
const swept = { ...blond, flex: 0.62, specular: 0.42 };
const tiedBack = { root: saltpony.root, tip: saltpony.tip, flex: 0.9, specular: 0.36 };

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
  'People.swept': { ...swept, baked: true },
  'People.tied': { ...tiedBack, baked: true, hangs: true },
  'People.fringe': { ...sidesweep, flex: 0.55, baked: true, singles: true },
  'People.knot': { root: twists.root, tip: twists.tip, flex: 0.35, specular: 0.24, baked: true, singles: true },
  'People.coils': { ...coils, baked: true },
};
