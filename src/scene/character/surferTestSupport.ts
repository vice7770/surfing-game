import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer';
import type { Group } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/** A committed surfer's file as the game loads it, but without its pictures, which node cannot read: the skeleton, every mesh with its shapes, and the materials' names. */
export async function readSurfer(file: string): Promise<Group> {
  const bytes = readFileSync(file);
  const length = bytes.readUInt32LE(12);
  const json = JSON.parse(bytes.subarray(20, 20 + length).toString('utf8'));
  for (const key of ['images', 'textures', 'samplers']) delete json[key];
  json.materials = json.materials.map(({ name }: { name: string }) => ({ name }));
  for (const key of ['extensionsUsed', 'extensionsRequired']) json[key] = (json[key] as string[]).filter((name) => name === 'EXT_meshopt_compression');
  const text = Buffer.from(JSON.stringify(json));
  const chunk = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, ' ')]);
  const rest = bytes.subarray(20 + length);
  const head = Buffer.alloc(20);
  head.write('glTF', 0, 'latin1');
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(20 + chunk.length + rest.length, 8);
  head.writeUInt32LE(chunk.length, 12);
  head.write('JSON', 16, 'latin1');
  const whole = Buffer.concat([head, chunk, rest]);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  return (await loader.parseAsync(whole.buffer.slice(whole.byteOffset, whole.byteOffset + whole.byteLength) as ArrayBuffer, '')).scene;
}
