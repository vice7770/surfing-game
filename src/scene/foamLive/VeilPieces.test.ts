import { readFileSync } from 'node:fs';
import { ShaderLib, Texture, Vector2, Vector4, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { SnapFoam } from '../../wave/snapFoam';
import { FoamBoard } from './foamBoard';
import { FoamMotion } from './foamMotion';
import { blurred, evenly, VeilPieces } from './VeilPieces';
import { readPieces, type PiecesInfo } from './piecesAsset';

const info = JSON.parse(readFileSync('public/assets/foam-engine/pieces.json', 'utf8')) as PiecesInfo;
const picture = () => Object.assign(new Texture(), { image: { width: info.cells[0] * info.pixels, height: info.cells[1] * info.pixels } });
function veil() {
  const motion = new FoamMotion({ waterSurface: { value: null }, waterFlow: { value: null }, waterGrid: { value: new Vector4() }, waterGridSize: { value: new Vector2(2, 2) } } as never, { foamFront: { value: null } } as never, 128);
  const wall = new SnapFoam();
  return new VeilPieces(readPieces(info, picture(), picture()), {}, new FoamBoard(motion, () => 0, wall), wall, new Vector2(0, 1));
}

describe('the veil as it is drawn', () => {
  it('finds every place in three\'s program it puts its own into, and leaves nothing of its lights', () => {
    const { mesh } = veil(), shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.standard.vertexShader, fragmentShader: ShaderLib.standard.fragmentShader };
    mesh.material.onBeforeCompile(shader as never, {} as WebGLRenderer);
    expect(shader.vertexShader).toContain('vec3 at = veilFlies( age );');
    expect(shader.vertexShader).not.toMatch(/#include <(project_vertex|begin_vertex|beginnormal_vertex)>/);
    expect(shader.fragmentShader).toContain('float fpCover = vVeilCover');
    expect(shader.fragmentShader).toContain('outgoingLight = diffuseColor.rgb * RECIPROCAL_PI');
    expect(shader.fragmentShader).not.toMatch(/#include <lights_(physical_fragment|fragment_begin|fragment_maps|fragment_end)>/);
    // Each number in it is one: nothing came out as `NaN` or `undefined`.
    expect(shader.vertexShader + shader.fragmentShader).not.toMatch(/NaN|undefined|Infinity/);
    expect(Object.keys(shader.uniforms)).toEqual(expect.arrayContaining(['veilNow', 'veilWind', 'veilTile', 'foamBody']));
  });

  it('isn\'t drawn while nothing hangs, and once at the start so that its program is there', () => {
    const one = veil();
    one.follow(1, 0);
    expect(one.mesh.visible).toBe(false);
    one.follow(1, 0, undefined, 0, true);
    expect(one.mesh.visible).toBe(true);
    expect(one.mesh.geometry.instanceCount).toBe(1);
    one.follow(1.1, 0);
    expect(one.mesh.visible).toBe(false);
  });

  it('is torn by a tile whose every value is as large a share of it as it says, and which joins its own ends', () => {
    const side = 32, field = Float32Array.from({ length: side * side }, (_, k) => Math.sin(k * 12.9898) * 43758.5 % 1), even = evenly(field), soft = blurred(field, side, 3);
    for (const share of [0.1, 0.35, 0.8]) expect(even.filter((v) => v < share).length / even.length).toBeCloseTo(share, 2);
    // The same places moved round the tile's end give the same blur, moved.
    const moved = field.map((_, k) => field[Math.floor(k / side) * side + ((k + 5) % side)]), again = blurred(moved, side, 3);
    for (let k = 0; k < field.length; k += 37) expect(again[k]).toBeCloseTo(soft[Math.floor(k / side) * side + ((k + 5) % side)], 4);
  });
});
