// Turns a packed surfer GLB (meshopt-compressed) back into a plain one, which Blender can open.
//   node scripts/assets/people/unpack.mjs <in.glb> <out.glb>
import { readFileSync, writeFileSync } from 'node:fs';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const [from, to] = process.argv.slice(2);
await MeshoptDecoder.ready;
const file = readFileSync(from);
const jsonLength = file.readUInt32LE(12);
const gltf = JSON.parse(file.subarray(20, 20 + jsonLength).toString());
const bin = file.subarray(20 + jsonLength + 8);
const parts = [];
let length = 0;
for (const view of gltf.bufferViews) {
  const packed = view.extensions?.EXT_meshopt_compression ?? view.extensions?.KHR_meshopt_compression;
  let bytes;
  if (packed) {
    const start = packed.byteOffset ?? 0;
    bytes = new Uint8Array(packed.count * packed.byteStride);
    MeshoptDecoder.decodeGltfBuffer(bytes, packed.count, packed.byteStride, bin.subarray(start, start + packed.byteLength), packed.mode, packed.filter);
    delete view.extensions;
  } else {
    bytes = bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength);
  }
  while (length % 4) { parts.push(Buffer.alloc(1)); length += 1; }
  view.buffer = 0;
  view.byteOffset = length;
  view.byteLength = bytes.length;
  parts.push(Buffer.from(bytes));
  length += bytes.length;
}
while (length % 4) { parts.push(Buffer.alloc(1)); length += 1; }
gltf.buffers = [{ byteLength: length }];
for (const key of ['extensionsUsed', 'extensionsRequired']) {
  if (!gltf[key]) continue;
  gltf[key] = gltf[key].filter((name) => !name.includes('meshopt'));
  if (!gltf[key].length) delete gltf[key];
}
let json = Buffer.from(JSON.stringify(gltf));
json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]);
const head = Buffer.alloc(20);
head.write('glTF', 0);
head.writeUInt32LE(2, 4);
head.writeUInt32LE(28 + json.length + length, 8);
head.writeUInt32LE(json.length, 12);
head.write('JSON', 16);
const binHead = Buffer.alloc(8);
binHead.writeUInt32LE(length, 0);
binHead.write('BIN\0', 4);
writeFileSync(to, Buffer.concat([head, json, binHead, ...parts]));
