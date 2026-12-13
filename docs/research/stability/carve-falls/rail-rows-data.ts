// 3.9q phase 5 (REGISTRATION.md amendment N): the rail plant measured in phase 4 at 11 and 13 m/s.
// 3.9v phase 2 (`docs/research/stability/fast-rail/BRIEF.md`): the rows moved into the game, unchanged, as
// `src/physics/railRowsData.ts` (the `?fastRail` switch reads them). This file only re-exports them, so the probe's
// `rail-rows.ts` and its readers keep their import. The rows as 3.9q phase 5 and 3.9v phase 1 ran them are this file at
// ed47fb5b.
export { MEASURED_RAIL_ROWS } from '../../../../src/physics/railRowsData';
