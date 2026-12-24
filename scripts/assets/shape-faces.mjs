// Sculpt the packed MakeHuman meshes once, in bind space. Units below are mm
// from the centre height and front surface of the eyes, with +z facing forward.
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import { Matrix3, Vector3 } from 'three';

const profiles = {
  surfer5: { mouth: -70, chin: -103, cheek: 3.3, jaw: -1.6, bridge: 2.8, lid: 0.13, smile: 3.6, brow: 2.1 },
  surfer1: { mouth: -62, chin: -91, cheek: 3.3, jaw: -3.8, bridge: 1.3, lid: 0.15, smile: 3.0, brow: 0.4, lift: 0.74 },
  surfer2: { mouth: -63, chin: -90, cheek: 2.7, jaw: -3.1, bridge: -0.4, lid: 0.13, smile: 3.2, brow: 0.3, lift: 0.75 },
  surfer3: { mouth: -71, chin: -102, cheek: 4.2, jaw: -1.6, bridge: 2.2, lid: 0.16, smile: 1.8, brow: 2.6 },
  surfer4: { mouth: -76, chin: -106, cheek: 3.6, jaw: -3.8, bridge: 2.4, lid: 0.06, smile: 2.7, brow: 1.8 },
};

function shape(x, y, z, face) {
  // Ease asymmetric brow and mouth offsets across the midline. A sign
  // jump here makes the normal derivative spike between the eyebrows.
  const side = face.lift ? Math.tanh(x / 7) : Math.sign(x);
  const u = Math.abs(x);
  const patch = (cx, cy, width, height) =>
    Math.exp(-(((u - cx) / width) ** 2 + ((y - cy) / height) ** 2));
  // Fade into the temples, scalp and underside of the jaw.
  const gate = Math.min(1, (z + 70) / 46, (62 - y) / 30, (y - face.chin + 40) / 27, (86 - u) / 20);
  if (gate <= 0) return new Vector3(x, y, z);
  const weight = gate * gate * (3 - 2 * gate);
  const cheek = patch(43, -22, 20, 15);
  const hollow = patch(48, -49, 18, 19);
  const socket = patch(31, 0, 19, 11);
  const brow = patch(30, 12, 21, 8);
  const corner = patch(23, face.mouth, 11, 10);
  const chin = patch(0, face.chin, 22, 13);
  const jaw = patch(49, face.chin + 20, 19, 24);

  // Carry the expression up the cheek into the lower lid. The wide
  // falloff keeps the lip corners and the skin around them together.
  const lift = face.lift ?? 0;
  const smile = lift * patch(29, face.mouth + 8, 17, 18);
  const dx = side * (1.6 * cheek - 2.2 * hollow + face.jaw * jaw + 1.4 * corner + 2.4 * smile)
    + 0.6 * patch(0, -31, 13, 16);
  const dy = (face.smile + side * 0.6) * corner + 1.2 * cheek
    - face.lid * (y + 1) * socket + (0.7 + side * 0.6) * brow
    + 1.7 * smile + lift * (1.5 * cheek + 0.6 * patch(40, -4, 17, 8) + 2.6 * patch(17, 14, 18, 9) + 1.05 * patch(40, 15, 14, 7));
  const dz = face.cheek * cheek - 2.1 * hollow + face.brow * brow - 1.8 * socket
    + face.bridge * patch(0, -15, 9, 17) + 1.6 * patch(0, -35, 10, 8)
    - 1.4 * patch(0, face.mouth + 12, 4, 6) - 1.6 * corner
    + 2.9 * chin - 1.3 * patch(0, face.mouth - 14, 14, 5)
    - 1.7 * smile + lift * (1.45 * patch(33, -29, 20, 17) + 0.88 * patch(30, -7, 17, 4)
      - 0.59 * patch(32, -11, 16, 3) - 0.8 * patch(6, face.mouth - 12, 9, 5));
  // Subtle planes at the nasal wings, cupid's bow and lower orbital rim.
  // Warp the base and both expressions together, including the lash line.
  const relief = lift * (1.25 * patch(12, -34, 5, 5) - 0.94 * patch(17, -37, 4, 6)
    + 1.21 * patch(5, face.mouth + 6, 4, 4) + 1.05 * patch(0, face.mouth - 5, 11, 4)
    + 1.23 * patch(37, -14, 14, 7) - 0.74 * patch(21, -11, 8, 5)
    + (1.15 + side * 0.34) * patch(40, 15, 13, 7));
  return new Vector3(x + weight * dx, y + weight * dy, z + weight * (dz + relief));
}

// Transform the original smooth normals with the local inverse transpose.
// This preserves shading across UV seams and avoids splitting the hair cards.
function sculpt(positions, normals, face, eyeY, eyeZ) {
  const step = 0.01;
  const normalMatrix = new Matrix3();
  const normal = new Vector3();
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i] * 1000;
    const y = positions[i + 1] * 1000 - eyeY;
    const z = positions[i + 2] * 1000 - eyeZ;
    if (y > 62 || y < face.chin - 40 || z < -70 || Math.abs(x) > 86) continue;
    const point = shape(x, y, z, face);
    const dx = shape(x + step, y, z, face).sub(point);
    const dy = shape(x, y + step, z, face).sub(point);
    const dz = shape(x, y, z + step, face).sub(point);
    normalMatrix.set(dx.x, dy.x, dz.x, dx.y, dy.y, dz.y, dx.z, dy.z, dz.z);
    if (normalMatrix.determinant() <= 0) throw new Error('Folded facial surface');
    normal.fromArray(normals, i).applyNormalMatrix(normalMatrix.invert().transpose()).toArray(normals, i);
    positions[i] = point.x / 1000;
    positions[i + 1] = (point.y + eyeY) / 1000;
    positions[i + 2] = (point.z + eyeZ) / 1000;
  }
}

export async function shapeFaces(bytes, id) {
  const face = profiles[id];
  if (!face) return bytes;
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
  const end = 20 + bytes.readUInt32LE(12);
  const gltf = JSON.parse(bytes.subarray(20, end));
  const binary = bytes.subarray(end + 8);
  const parts = gltf.nodes.filter(node => node.mesh !== undefined).map(node => {
    const mesh = gltf.meshes[node.mesh];
    const primitive = mesh.primitives[0];
    const { POSITION, NORMAL } = primitive.attributes;
    const expressions = (primitive.targets ?? []).filter((_, i) =>
      ['Smile', 'SunSmile'].includes(mesh.extras?.targetNames?.[i]));
    return { name: node.name, position: gltf.accessors[POSITION], normal: gltf.accessors[NORMAL], expressions };
  });
  const eyes = parts.find(part => part.name === 'Human.high-poly').position;
  const eyeY = (eyes.min[1] + eyes.max[1]) * 500;
  const eyeZ = eyes.max[2] * 1000;
  const decoded = new Map();
  function vectors(accessor) {
    const view = gltf.bufferViews[accessor.bufferView].extensions.EXT_meshopt_compression;
    if (view.byteStride !== 12 || accessor.componentType !== 5126 || accessor.type !== 'VEC3') {
      throw new Error('Facial sculpt requires unquantized float vectors (-noq)');
    }
    if (!decoded.has(view)) {
      const data = new Uint8Array(view.count * view.byteStride);
      MeshoptDecoder.decodeGltfBuffer(data, view.count, view.byteStride,
        binary.subarray(view.byteOffset, view.byteOffset + view.byteLength), view.mode);
      decoded.set(view, data);
    }
    return new Float32Array(decoded.get(view).buffer, accessor.byteOffset ?? 0, accessor.count * 3);
  }
  function bounds(position, points) {
    position.min = [Infinity, Infinity, Infinity];
    position.max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < points.length; i++) {
      const axis = i % 3;
      position.min[axis] = Math.min(position.min[axis], points[i]);
      position.max[axis] = Math.max(position.max[axis], points[i]);
    }
  }
  for (const { position, normal, expressions } of parts) {
    const points = vectors(position), normals = vectors(normal);
    // All expression deltas refer to the same original, unsculpted base.
    const original = expressions.length ? points.slice() : null;
    const originalNormals = expressions.length ? normals.slice() : null;
    sculpt(points, normals, face, eyeY, eyeZ);
    for (const smile of expressions) {
      const dp = vectors(gltf.accessors[smile.POSITION]);
      const dn = vectors(gltf.accessors[smile.NORMAL]);
      const posed = original.map((p, i) => p + dp[i]);
      const posedNormals = originalNormals.map((n, i) => n + dn[i]);
      sculpt(posed, posedNormals, face, eyeY, eyeZ);
      for (let i = 0; i < points.length; i++) {
        dp[i] = posed[i] - points[i];
        dn[i] = posedNormals[i] - normals[i];
      }
      bounds(gltf.accessors[smile.POSITION], dp);
    }
    bounds(position, points);
  }

  // Repack only the edited streams. Indices, textures, UVs and rig data pass through.
  const chunks = [];
  let length = 0;
  for (const view of gltf.bufferViews) {
    const stream = view.extensions?.EXT_meshopt_compression ?? view;
    const start = stream.byteOffset ?? 0;
    const data = decoded.has(stream)
      ? MeshoptEncoder.encodeGltfBuffer(decoded.get(stream), stream.count, stream.byteStride, stream.mode)
      : binary.subarray(start, start + stream.byteLength);
    stream.byteOffset = length;
    stream.byteLength = data.byteLength;
    const padding = Buffer.alloc((4 - data.byteLength % 4) % 4);
    chunks.push(data, padding);
    length += data.byteLength + padding.length;
  }
  gltf.buffers[0].byteLength = length;
  const json = Buffer.from(JSON.stringify(gltf));
  const padded = Buffer.alloc(Math.ceil(json.length / 4) * 4, 0x20);
  json.copy(padded);
  const header = Buffer.from(bytes.subarray(0, 20));
  const binHeader = Buffer.from(bytes.subarray(end, end + 8));
  header.writeUInt32LE(28 + padded.length + length, 8);
  header.writeUInt32LE(padded.length, 12);
  binHeader.writeUInt32LE(length, 0);
  return Buffer.concat([header, padded, binHeader, ...chunks]);
}
