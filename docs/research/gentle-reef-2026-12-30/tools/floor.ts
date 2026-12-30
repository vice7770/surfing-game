/**
 * The trial's floor, set in this process only (first import of `record.ts` and `ride.ts`): REEF_FACE, how steeply the Canyon's reef climbs along the waves' own way
 * (`CANYON_TERRACE.reefFace`, 0.14 as it ships). The wall's gate (`CLIMB.seaward`, 14 m) is a constant inside `SteepFaceTracker.ts`; `build.sh` makes it read SEAWARD in the recorder's bundle.
 */
import { CANYON_TERRACE } from '../../../../src/wave/Bathymetry';

if (process.env.REEF_FACE) (CANYON_TERRACE as unknown as { reefFace: number }).reefFace = Number(process.env.REEF_FACE);
