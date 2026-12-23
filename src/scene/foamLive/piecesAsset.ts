import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, TextureLoader, type Texture } from 'three';

/**
 * The look of single pieces of foam (docs/superpowers/handoffs/2026-12-23-foam-engine-part-5-live-particles.md, "Look"): two
 * pictures with a cell a piece and what the cells are. Only their look: how many there are, where, how big and how fast is
 * the engine's.
 *
 * Cells go from the upper left. First `ages` rows: `clumps` torn clumps, then `strands` (long along the cell's width), the
 * same forms in every row, dense, torn, lace. The last row: `crumbs`, `drops`, `mist`.
 * - `pieces-a.png`: the light a piece sends to the eye when lit from the right, from above, from the eye's side; its cover.
 * - `pieces-b.png`: the same lit from the left, from below, from behind; its relief, 0.5 the middle, 1 a radius nearer.
 */
export interface PiecesInfo {
  name: string;
  source: string;
  columns: number;
  rows: number;
  /** A cell's side, pixels. */
  cell: number;
  clumps: number;
  strands: number;
  ages: number;
  crumbs: number;
  drops: number;
  mist: number;
}

export interface PiecesAsset {
  info: PiecesInfo;
  a: Texture;
  b: Texture;
  /** What both take on the card. */
  bytes: number;
}

/** The kinds as the pieces carry them (part 5, 3.2). */
export const PIECE_KIND = { clump: 0, crumb: 1, strand: 2, drop: 3, mist: 4 } as const;

/** Where a kind's cells begin and how many it has; `ages` when it has a row an age. */
export function kindCells(info: PiecesInfo, kind: number): { from: number; count: number; ages: boolean } {
  const last = info.ages * info.columns;
  switch (kind) {
    case PIECE_KIND.clump: return { from: 0, count: info.clumps, ages: true };
    case PIECE_KIND.strand: return { from: info.clumps, count: info.strands, ages: true };
    case PIECE_KIND.crumb: return { from: last, count: info.crumbs, ages: false };
    case PIECE_KIND.drop: return { from: last + info.crumbs, count: info.drops, ages: false };
    default: return { from: last + info.crumbs + info.drops, count: info.mist, ages: false };
  }
}

/** The cell of a piece of this kind, by a number of its own (0 … 1) and its age (a row of the sheet). The program does the same. */
export function pieceCell(info: PiecesInfo, kind: number, own: number, age: number): number {
  const { from, count, ages } = kindCells(info, kind);
  return from + Math.min(count - 1, Math.floor(own * count)) + (ages ? Math.min(info.ages - 1, Math.max(0, age)) * info.columns : 0);
}

/** The sheet from its pictures; throws when they do not fit what is said of them. */
export function readPieces(info: PiecesInfo, a: Texture, b: Texture): PiecesAsset {
  const { columns, rows, cell } = info;
  if (!(columns * rows * cell > 0) || info.ages + 1 !== rows || info.clumps + info.strands !== columns || info.crumbs + info.drops + info.mist !== columns) throw new Error(`Foam pieces ${info.name}: ${columns} x ${rows} cells do not hold its kinds`);
  for (const sheet of [a, b]) {
    const { width, height } = (sheet.image ?? {}) as { width?: number; height?: number };
    if (width !== columns * cell || height !== rows * cell) throw new Error(`Foam pieces ${info.name}: a picture of ${width} x ${height} for ${columns} x ${rows} cells of ${cell}`);
    sheet.colorSpace = NoColorSpace;
    sheet.flipY = false;
    sheet.premultiplyAlpha = false;
    sheet.magFilter = LinearFilter;
    sheet.minFilter = LinearMipmapLinearFilter;
    sheet.generateMipmaps = true;
    sheet.needsUpdate = true;
  }
  return { info, a, b, bytes: Math.round((2 * columns * rows * cell * cell * 4 * 4) / 3) };
}

/** Fetch the pieces from `folder`; rejects when a file is missing or wrong. */
export async function loadPieces(folder = 'assets/foam-engine'): Promise<PiecesAsset> {
  const said = await fetch(`${folder}/pieces.json`);
  if (!said.ok) throw new Error(`${folder}/pieces.json: ${said.status}`);
  const loader = new TextureLoader();
  const [info, a, b] = await Promise.all([said.json() as Promise<PiecesInfo>, loader.loadAsync(`${folder}/pieces-a.png`), loader.loadAsync(`${folder}/pieces-b.png`)]);
  return readPieces(info, a, b);
}
