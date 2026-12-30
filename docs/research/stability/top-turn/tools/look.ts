/**
 * Bench only: `solverSteepSea` (`src/wave/SteepFaceTracker.ts`) with its memory in the open. The steep wall looks for its white in a sixth of the columns at a step, in turn, and which sixth is next, and what the others had, stand inside that function, where
 * `copy.ts` can't take them along: a copied sea then begins the turn anew, its wall comes a step sooner or later, and the ride parts at the wall. Same looks, same order, same numbers.
 */
type Any = any;
const WHITE = 0.15, WHITE_DEPTH = 0.5, STRETCH = 8, WHITE_TO = 48, LOOK = { near: 8, every: 6 };
export function remembering(sea: Any, solver: Any): Any {
  const { nx, nz, dx, xCenters, zCenters, h, bed, breakingStrength, restLevel } = solver;
  let from = 0; while (from < nz - 1 && zCenters[from] < -245) from += 1;
  let to = from; while (to < nz && zCenters[to] <= -WHITE_TO) to += 1;
  const most = Math.ceil((zCenters[to - 1] - zCenters[from]) / STRETCH) + 1;
  return {
    nodeZ: sea.nodeZ, column: sea.column, stillDepthAt: sea.stillDepthAt, turn: -1, last: new Float64Array(nx), count: new Uint8Array(nx), found: new Float64Array(nx * most),
    look(west: number, east: number): void {
      if (east <= west) return;
      const { last, count, found } = this as Any; last.fill(-Infinity, west, east); count.fill(0, west, east);
      for (let row = from; row < to; row += 1) {
        const z = zCenters[row], end = row * nx + east;
        for (let cell = row * nx + west; cell < end; cell += 1) {
          if (!(breakingStrength[cell] > WHITE) || !(h[cell] > 0.05) || !(restLevel - bed[cell] > WHITE_DEPTH)) continue;
          const column = cell - row * nx;
          if (z - last[column] >= STRETCH) found[column * most + count[column]++] = z;
          last[column] = z;
        }
      }
    },
    whites(visit: (x: number, z: number) => void, xFrom = -Infinity, xTo = Infinity, fronts?: number[]): void {
      const me = this as Any; let west = 1, east = nx - 1;
      while (west < east && xCenters[west] < xFrom) west += 1;
      while (east > west && xCenters[east - 1] > xTo) east -= 1;
      const wide = Math.ceil((east - west) / LOOK.every);
      if (!fronts || me.turn < 0) me.look(west, east); else {
        const start = west + me.turn * wide, end = Math.min(east, start + wide); me.look(start, end);
        for (const front of fronts) {
          const middle = Math.round((front - xCenters[0]) / dx), reach = Math.round(LOOK.near / dx), first = Math.max(west, middle - reach), last = Math.min(east, middle + reach + 1);
          me.look(first, Math.min(last, start)); me.look(Math.max(first, end), last);
        }
      }
      me.turn = (me.turn + 1) % LOOK.every;
      for (let column = west; column < east; column += 1) for (let n = 0; n < me.count[column]; n += 1) visit(xCenters[column], me.found[column * most + n]);
    },
  };
}
/** From the sea's first step on: a new surf zone runs 22 s before a kept sea is laid into it, and the look keeps its turn and its last whites from there. Set in later, it begins otherwise than the game's own, and the ride parts from the game's own as soon as it meets the wall. */
export function openLook(simulation: { prototype: Any }): void {
  const { prototype } = simulation, was = prototype.afterWater;
  prototype.afterWater = function (this: Any, ...rest: Any[]): Any {
    const sea = this.steepSea;
    if (sea && sea.turn === undefined) Object.assign(sea, remembering({ ...sea }, this.solver));
    return was.apply(this, rest);
  };
}
