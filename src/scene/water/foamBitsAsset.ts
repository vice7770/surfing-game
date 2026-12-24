import { DataTexture, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, NearestFilter, NoColorSpace, RGBAFormat, TextureLoader, type Texture } from 'three';

/**
 * The particles a simulated roller throws, baked (docs/superpowers/handoffs/2026-12-23-canyon-foam-from-blender.md, "The
 * particle texture"; written by docs/research/foam-engine/slice/pack.mjs): a texture with a column a frame and a row a slot.
 * It plays on its body's own clock (`foamHeadAsset.ts`), so a drop leaves the foam where the simulated foam threw it.
 *
 * A texel: across the slab, m; ahead and up in the body's own shares (0 the crest … 1 the toe; heads over the wave's face);
 * and its kind and size, 0 … 1 a drop, 1 … 2 a torn clump, 2 … 3 mist, the fraction its radius in shares of `BIT_WIDE`.
 * Slots are used again: between two particles stand two frames of no size, so nothing is ever seen to jump. The rows are in
 * strips across the slab, the same number each, in no order within a strip: its first half is a fair half of it.
 */
export interface FoamBitsInfo {
  name: string;
  source: string;
  frames: number;
  rate: number;
  wide: number;
  /** Strips across the slab, and slots a strip. */
  bins: number;
  slots: number;
  reach: number;
  rise: number;
  pace: number;
  runPerFrame: number;
  /** What the simulated roller loses, W a metre of crest; water in the air, kg a metre, and leaving, kg a second a metre, each by kind. */
  power: number;
  air: [number, number, number];
  leave: [number, number, number];
}

export interface FoamBitsAsset {
  info: FoamBitsInfo;
  place: DataTexture;
  /** 4 × 4 sprites: eight torn clumps, two round drops and two drawn out, four of mist; normal, light, cover. */
  sheet: Texture;
  bytes: { file: number; card: number };
}

/** The radius a whole share stands for, m. */
export const BIT_WIDE = 0.32;

/** The particles from their files; throws when they do not fit each other. */
export function readFoamBits(info: FoamBitsInfo, data: ArrayBuffer, sheet: Texture): FoamBitsAsset {
  const rows = info.bins * info.slots;
  if (!(info.power > 0) || !(rows * info.frames > 0) || data.byteLength !== rows * info.frames * 8) throw new Error(`Foam bits ${info.name}: ${data.byteLength} bytes for ${rows} slots and ${info.frames} frames`);
  // Its frames are told apart by the program: a kind cannot be blended.
  const place = new DataTexture(new Uint16Array(data), info.frames, rows, RGBAFormat, HalfFloatType);
  place.magFilter = NearestFilter;
  place.minFilter = NearestFilter;
  place.generateMipmaps = false;
  place.needsUpdate = true;
  sheet.colorSpace = NoColorSpace;
  sheet.flipY = false;
  sheet.magFilter = LinearFilter;
  sheet.minFilter = LinearMipmapLinearFilter;
  sheet.generateMipmaps = true;
  sheet.needsUpdate = true;
  const { width = 512, height = 512 } = (sheet.image ?? {}) as { width?: number; height?: number };
  return { info, place, sheet, bytes: { file: data.byteLength, card: data.byteLength + Math.round((width * height * 16) / 3) } };
}

/** Fetch a body's particles and the sheet they share; rejects when one is missing or wrong, and the head keeps its own spray. */
export async function loadFoamBits(url: string): Promise<FoamBitsAsset> {
  const fetched = async (path: string) => {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    return response;
  };
  const [info, data, sheet] = await Promise.all([
    fetched(`${url}-bits.json`).then((r) => r.json() as Promise<FoamBitsInfo>),
    fetched(`${url}-bits.bin`).then((r) => r.arrayBuffer()),
    new TextureLoader().loadAsync(url.replace(/[^/]*$/, 'bits.png')),
  ]);
  return readFoamBits(info, data, sheet);
}
