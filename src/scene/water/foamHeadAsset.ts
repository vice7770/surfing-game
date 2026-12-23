import { Data3DTexture, DataTexture, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RGFormat, RepeatWrapping, UnsignedByteType } from 'three';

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
  /** The grain of its skin in space, two shares of light (slice/grain.mjs), with its smaller copies. */
  grain: Data3DTexture;
  /** On disk, and on the graphics card, bytes. */
  bytes: { file: number; card: number };
}

/** The grain from its file, or an even one without it. */
export function readFoamGrain(data?: ArrayBuffer): Data3DTexture {
  const side = data ? Math.round(Math.cbrt(data.byteLength / 2)) : 1;
  if (data && side ** 3 * 2 !== data.byteLength) throw new Error(`Foam grain: ${data.byteLength} bytes`);
  const texture = new Data3DTexture(data ? new Uint8Array(data) : new Uint8Array([128, 128]), side, side, side);
  texture.format = RGFormat;
  texture.type = UnsignedByteType;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.wrapS = texture.wrapT = texture.wrapR = RepeatWrapping;
  texture.unpackAlignment = 1;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

/** The asset from its files; throws when they do not fit each other. */
export function readFoamHead(info: FoamHeadInfo, data: ArrayBuffer, grain?: ArrayBuffer): FoamHeadAsset {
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
    grain: readFoamGrain(grain),
    bytes: { file: data.byteLength + (grain?.byteLength ?? 0), card: texels * 12 + Math.round((grain?.byteLength ?? 0) * 8 / 7) },
  };
}

/** Fetch a head's two files and the grain all heads share; rejects when one is missing or wrong, and the page keeps today's foam. */
export async function loadFoamHead(url: string): Promise<FoamHeadAsset> {
  const [info, data, grain] = await Promise.all([`${url}.json`, `${url}.bin`, url.replace(/[^/]*$/, 'grain.bin')].map(async (path) => {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    return path.endsWith('.json') ? response.json() : response.arrayBuffer();
  }));
  return readFoamHead(info as FoamHeadInfo, data as ArrayBuffer, grain as ArrayBuffer);
}
