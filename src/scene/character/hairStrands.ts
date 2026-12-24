import { DataTexture, DoubleSide, type MeshStandardMaterial, LinearFilter, LinearMipmapLinearFilter } from 'three';
import { seededRandom } from '../../wave/random';

let strands: DataTexture | undefined;

/** Four different groups of fibres for the curved Blender hair cards. Red
 * stores coverage, green the coverage-weighted strand tone, blue the slope.
 * Filtering these together keeps fine blonde hairs from acquiring dark edges. */
export function hairStrands(): DataTexture {
  if (strands) return strands;
  const random = seededRandom(7063);
  const width = 128, height = 512, groups = 4;
  const pixels = new Uint8Array(groups * width * height * 4);
  for (let group = 0; group < groups; group++) {
    for (let i = 0; i < 78; i++) {
      const centre = 0.5 + (random() + random() - 1) * 0.46;
      const start = random() ** 3 * 0.12;
      const end = 0.995 - random() ** 2 * 0.30;
      const phase = random() * Math.PI * 2;
      const sweep = (random() - 0.5) * 0.24;
      const twist = 4 + random() * 12;
      const light = 0.16 + 0.70 * random();
      const thickness = 0.41 + 0.89 * random();
      for (let j = Math.ceil(start * height); j < end * height; j++) {
        const t = j / height;
        const x = width * (centre + sweep * t + 0.046 * Math.sin(phase + twist * t)
          + 0.017 * Math.cos(phase + 31 * t));
        const r = thickness * Math.min(1, (t - start) * 24, (end - t) * 9);
        for (let k = Math.floor(x) - 1; k <= Math.floor(x) + 2; k++) {
          if (k < 3 || k >= width - 3) continue;
          const weight = Math.min(1, Math.max(0, r + 0.45 - Math.abs(x - k)));
          const offset = 4 * (j * width * groups + group * width + k);
          pixels[offset] = Math.round(pixels[offset] * (1 - weight) + 255 * weight);
          pixels[offset + 1] = Math.round(pixels[offset + 1] * (1 - weight) + 255 * weight * light);
          const slope = 0.5 + 0.44 * Math.sin((x - k) * 1.8);
          pixels[offset + 2] = Math.round(pixels[offset + 2] * (1 - weight) + 255 * weight * slope);
          pixels[offset + 3] = 255;
        }
      }
    }
  }
  strands = new DataTexture(pixels, width * groups, height);
  strands.generateMipmaps = true;
  strands.magFilter = LinearFilter;
  strands.minFilter = LinearMipmapLinearFilter;
  strands.needsUpdate = true;
  return strands;
}

/** The optional palette leaves the studio clay dye-free, with the same
 * silhouette as the textured and soaked poses. */
export function applyHairCards(material: MeshStandardMaterial, style?: { root: readonly number[]; tip: readonly number[]; tied?: boolean }): void {
  material.side = DoubleSide;
  material.alphaTest = 0.30;
  material.alphaToCoverage = true;
  material.onBeforeCompile = shader => {
    shader.uniforms.uStrands = { value: hairStrands() };
    const strand = 'centroid varying vec2 vStrand;\n';
    shader.vertexShader = strand + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvStrand = uv;');
    shader.fragmentShader = strand + 'uniform sampler2D uStrands;\n' + shader.fragmentShader
      .replace('#include <map_fragment>', `
        float group = floor(vStrand.x);
        float u = fract(vStrand.x);
        float t = clamp((1.0 - vStrand.y) * (group >= 100.0 ? (1.0/0.19) : 1.0), 0.0, 1.0);
        vec3 strand = texture2D(uStrands, vec2((mod(group, 4.0) + u) * 0.25, t)).rgb;
        float widthFade = smoothstep(0.0, 0.16, min(u, 1.0-u));
        diffuseColor.a = strand.r * widthFade * smoothstep(0.0, 0.07, t) * (1.0 - smoothstep(0.78, 1.0, t));
        // Single flyaways occupy one tapered card each.
        if (group >= 300.0) diffuseColor.a = 1.0 - smoothstep(0.06, 0.33, abs(u - 0.5) + 0.19*t*t);
        vec2 fibre = strand.gb / max(0.04, strand.r) - 0.5;
        float base = mod(group, 100.0) * 0.01;
        float tip = smoothstep(0.03, 0.95, t) * (group >= 100.0 ? 0.34 : 1.0);
        // The part is shaded at the roots. Break the larger bands into
        // groups that stay attached to the lock as the wet shape bends.
        float shaft = smoothstep(0.0, 0.32, t);
        float ridges = sin(29.0 * u + group + 0.67 * sin(11.0 * t));
        ridges *= 1.0 - smoothstep(0.05, 0.15, fwidth(u));
        float tone = clamp(0.052 + 0.41 * base + 0.092 * shaft + 0.22 * tip
                          + ${style?.tied ? '0.76 * fibre.x + 0.092 * ridges' : '0.48 * fibre.x + 0.051 * ridges'}, 0.0, 1.0);
        ${style ? `diffuseColor.rgb = mix(vec3(${style.root}), vec3(${style.tip}), tone * tone);` : ''}
        ${style?.tied ? `
          // A finer broken glint along the comb direction. Filter it before
          // individual fibres shrink below a pixel.
          float phase = 59.0 * u + group + 0.85 * sin(7.0 * t + group);
          float glimmer = pow(0.5 + 0.5 * cos(phase), 5.0);
          diffuseColor.rgb *= 1.0 + (glimmer - 0.23) * 0.72 * (1.0 - smoothstep(0.8, 3.0, fwidth(phase)));
        ` : ''}
        // A continuous tangent from the UV gradient follows the bent,
        // skinned card. Use a broad reflection to avoid flickering wisps.
        vec3 dpdx = -dFdx(vViewPosition), dpdy = -dFdy(vViewPosition);
        vec3 along = dpdy * dFdx(vStrand.x) - dpdx * dFdy(vStrand.x);
        along *= inversesqrt(max(1.e-20, dot(along, along)));
      `)
      .replace('#include <alphatest_fragment>', `
        // Adjacent fibres can have opposite coverage. A full fwidth ramp
        // would make even their opaque centres translucent and sparkly.
        float feather = clamp(fwidth(diffuseColor.a) * 0.45, 0.01, 0.055);
        diffuseColor.a = smoothstep(alphaTest - feather, alphaTest + feather, diffuseColor.a);
        if (diffuseColor.a == 0.0) discard;
      `)
      .replace('#include <normal_fragment_maps>', `
        vec3 across = cross(normal, along);
        // A broad glint shifts across the shaft with the view.
        float glint = 1.0 - smoothstep(0.10, 0.49, abs(dot(along, normalize(vViewPosition)) + 0.19));
        diffuseColor.rgb *= 0.88 + 0.29 * glint + 0.055 * ridges;
        normal = normalize(normal + across * (0.21 * fibre.y + 0.24 * (u - 0.5)));
      `);
  };
}
