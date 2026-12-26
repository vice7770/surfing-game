/**
 * A tile of the water with half its lines (`?steadyMedium=on`, `steadyMedium.ts`): four cells drawn as one, but for the tile's rim, which
 * keeps every corner, so it meets its neighbours corner on corner whatever they draw and no crack can open.
 *
 * What was sharp stays sharp: a tile is drawn so only where no point of the surface moves by more than `THIN.pixels` of the picture's
 * pixels: at 810 lines that is 2 cm 35 m away, and 3 mm beside the board. After the far water's lines of `?farLines=on` (docs/research/picture-budget-2026-12-23).
 */
export const THIN = {
  /** The most a point of the surface may move, pixels of the picture. */
  pixels: 0.5,
} as const;

/** Triangles of a thin tile of `x` by `z` cells (both even): two for four cells, and one more for each two cells of the rim. */
export const thinTriangles = (x: number, z: number): number => (x * z) / 2 + x + z;

/** The tile's triangles, wound as the mesh's own, whose cell is (0,0) (0,1) (1,0), then (0,1) (1,1) (1,0). `node`: the mesh's corner at a column and a row. */
export function thinTile(node: (column: number, row: number) => number, x0: number, z0: number, x: number, z: number, put: (corner: number) => void): void {
  /** The triangle a, c, b with its sides a–c and a–b cut in two where asked. */
  const half = (a: number, c: number, b: number, ac: number | undefined, ab: number | undefined) => {
    const corners = ac === undefined ? (ab === undefined ? [a, c, b] : [a, c, ab, c, b, ab])
      : ab === undefined ? [a, ac, b, ac, c, b] : [a, ac, ab, ac, c, b, ac, b, ab];
    for (const corner of corners) put(corner);
  };
  const [x1, z1] = [x0 + x, z0 + z];
  for (let r = z0; r < z1; r += 2) {
    for (let c = x0; c < x1; c += 2) {
      const [a, b, d, e] = [node(c, r), node(c + 2, r), node(c, r + 2), node(c + 2, r + 2)];
      half(a, d, b, c === x0 ? node(c, r + 1) : undefined, r === z0 ? node(c + 1, r) : undefined);
      half(e, b, d, c + 2 === x1 ? node(c + 2, r + 1) : undefined, r + 2 === z1 ? node(c + 1, r + 2) : undefined);
    }
  }
}
