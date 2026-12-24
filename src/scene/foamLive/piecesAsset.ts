import { LinearFilter, LinearMipmapLinearFilter, NoColorSpace, TextureLoader, type Texture } from 'three';

/** The kinds as the pieces carry them (part 5, 3.2). */
export const PIECE_KIND = { clump: 0, crumb: 1, strand: 2, drop: 3, mist: 4 } as const;
/** A kind as the sheet names it. */
const kindOf = (name: PiecesInfo['pieces'][number]['kind']): number => PIECE_KIND[name === 'crumbs' ? 'crumb' : name];

/**
 * The look of single pieces of foam (docs/superpowers/handoffs/2026-12-23-foam-engine-part-5-live-particles.md, "Look"): two
 * pictures with a cell a piece and what the cells are. Only their look: how many there are, where, how big and how fast is
 * the engine's.
 *
 * Cells go from the upper left. First a row an age (dense, torn, lace), the same forms in every row: clumps, then strands
 * (long along the cell's width). The last row: crumbs, drops, mist.
 * - `pieces-a.png`: the light a piece sends to the eye when lit from the right, from above, from the eye's side; its cover.
 * - `pieces-b.png`: the same lit from the left, from below, from behind; its relief, 0.5 the middle, 1 a radius nearer.
 */
export interface PiecesInfo {
  /** Columns and rows, and a cell's side in pixels. */
  cells: readonly [number, number];
  pixels: number;
  pieces: readonly {
    cell: number;
    kind: keyof typeof PIECE_KIND | 'crumbs';
    /** How far through its life a piece looks like this: 0 dense, then torn, then lace. */
    age: number;
    /** Its mean light under each of the six, right, above, eye, left, below, behind: what its own light is held against. */
    light: readonly number[];
  }[];
}

export interface PiecesAsset {
  info: PiecesInfo;
  a: Texture;
  b: Texture;
  /** What both take on the card. */
  bytes: number;
}

/** Where a kind's cells begin, how many forms it has, and how many ages (a row each). */
export function kindCells(info: PiecesInfo, kind: number): { from: number; count: number; ages: number } {
  const of = info.pieces.filter((piece) => kindOf(piece.kind) === kind);
  const young = of.filter((piece) => piece.age === of[0].age);
  return { from: Math.min(...of.map((piece) => piece.cell)), count: young.length, ages: of.length / young.length };
}

/** The cell of a piece of this kind, by a number of its own (0 … 1) and its age (a row of the sheet). The program does the same. */
export function pieceCell(info: PiecesInfo, kind: number, own: number, age: number): number {
  const { from, count, ages } = kindCells(info, kind);
  return from + Math.min(count - 1, Math.floor(own * count)) + Math.min(ages - 1, Math.max(0, age)) * info.cells[0];
}

/** The sheet from its pictures; throws when they do not fit what is said of them. */
export function readPieces(info: PiecesInfo, a: Texture, b: Texture): PiecesAsset {
  const [columns, rows] = info.cells;
  const { pixels, pieces } = info;
  const wrong = (what: string) => new Error(`Foam pieces: ${what}`);
  if (new Set(pieces.map((piece) => piece.cell)).size !== columns * rows || pieces.length !== columns * rows) throw wrong(`${pieces.length} pieces for ${columns} x ${rows} cells`);
  for (const [name, kind] of Object.entries(PIECE_KIND)) {
    // The program counts on: a kind's forms side by side, its ages row under row.
    const { from, count, ages } = kindCells(info, kind);
    const own = pieces.filter((piece) => kindOf(piece.kind) === kind).map((piece) => piece.cell).sort((p, q) => p - q);
    const counted = Array.from({ length: count * ages }, (_, n) => from + (n % count) + Math.floor(n / count) * columns);
    if (own.length === 0 || own.some((cell, n) => cell !== counted[n])) throw wrong(`the cells of ${name} are not in order`);
  }
  if (pieces.some(({ light }) => light?.length !== 6 || !light.every((v) => v >= 0) || !light.some((v) => v > 0.02))) throw wrong('a piece without its mean light');
  for (const sheet of [a, b]) {
    const { width, height } = (sheet.image ?? {}) as { width?: number; height?: number };
    if (width !== columns * pixels || height !== rows * pixels) throw wrong(`a picture of ${width} x ${height} for ${columns} x ${rows} cells of ${pixels}`);
    sheet.colorSpace = NoColorSpace;
    sheet.flipY = false;
    sheet.premultiplyAlpha = false;
    sheet.magFilter = LinearFilter;
    sheet.minFilter = LinearMipmapLinearFilter;
    sheet.generateMipmaps = true;
    sheet.needsUpdate = true;
  }
  return { info, a, b, bytes: Math.round((2 * columns * rows * pixels * pixels * 4 * 4) / 3) };
}

/** Fetch the pieces from `folder`; rejects when a file is missing or wrong. */
export async function loadPieces(folder = 'assets/foam-engine'): Promise<PiecesAsset> {
  const said = await fetch(`${folder}/pieces.json`);
  if (!said.ok) throw new Error(`${folder}/pieces.json: ${said.status}`);
  const loader = new TextureLoader();
  const [info, a, b] = await Promise.all([said.json() as Promise<PiecesInfo>, loader.loadAsync(`${folder}/pieces-a.png`), loader.loadAsync(`${folder}/pieces-b.png`)]);
  return readPieces(info, a, b);
}
