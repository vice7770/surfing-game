import { DataTexture, HalfFloatType, LinearFilter, RGBAFormat, RepeatWrapping, UnsignedByteType } from 'three';

/**
 * A rolling head's motion, baked (docs/research/foam-engine/README.md, "The asset"): one mesh of `columns` × `around` points,
 * always joined the same way, and a texture row a frame for where each point is and one for how it is lit. Any source that
 * writes this format plays the same way: the made-up shape, the simulated slice, or a Blender study.
 *
 * `<name>.json` is the head below; `<name>.bin` the place texture (RGBA16F), then the light texture (RGBA8):
 * - place: where its column comes up out of the wake (the same at all its points), ahead (0 at the crest, 1 at the toe), above
 *   the wave's face (shares of the head's height), thin (0 a film … 1 half a metre and more);
 * - light: the normal, face taken away, −1…1 (along, up, ahead), and how open to the sky the point lies.
 * The columns join across the piece's width and the frames join in a loop.
 */
export interface FoamHeadInfo {
  name: string;
  source: string;
  columns: number;
  around: number;
  frames: number;
  rate: number;
  /** The baked slice's width, its crest's distance behind the toe, its head's height and its bore's pace, m and m/s. */
  wide: number;
  reach: number;
  rise: number;
  pace: number;
  /** How far the bore runs in one frame, m: what turns the head. */
  runPerFrame: number;
}

export interface FoamHeadAsset {
  info: FoamHeadInfo;
  place: DataTexture;
  light: DataTexture;
  /** On disk, and on the graphics card, bytes. */
  bytes: { file: number; card: number };
}

/** The asset from its two files; throws when they do not fit each other. */
export function readFoamHead(info: FoamHeadInfo, data: ArrayBuffer): FoamHeadAsset {
  const width = info.columns * info.around;
  const texels = width * info.frames;
  if (!(texels > 0) || data.byteLength !== texels * 12) throw new Error(`Foam head ${info.name}: ${data.byteLength} bytes for ${width} points and ${info.frames} frames`);
  const make = (pixels: Uint16Array | Uint8Array, half: boolean) => {
    const texture = new DataTexture(pixels as unknown as BufferSource & Uint8Array, width, info.frames, RGBAFormat, half ? HalfFloatType : UnsignedByteType);
    // Along a row a point is met at its own texel; from row to row the motion runs on, round the loop.
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearFilter;
    texture.wrapT = RepeatWrapping;
    texture.wrapS = RepeatWrapping;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;
    return texture;
  };
  return {
    info,
    place: make(new Uint16Array(data, 0, texels * 4), true),
    light: make(new Uint8Array(data, texels * 8, texels * 4), false),
    bytes: { file: data.byteLength, card: texels * 12 },
  };
}

/** Fetch a head's two files; rejects when either is missing or wrong, and the page keeps today's foam. */
export async function loadFoamHead(url: string): Promise<FoamHeadAsset> {
  const [info, data] = await Promise.all([`${url}.json`, `${url}.bin`].map(async (path) => {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    return path.endsWith('.json') ? response.json() : response.arrayBuffer();
  }));
  return readFoamHead(info as FoamHeadInfo, data as ArrayBuffer);
}
