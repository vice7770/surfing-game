import { readFileSync } from 'node:fs';
import { CustomBlending, DataTexture, FloatType, OneFactor, RGBAFormat, ShaderLib, Texture, Vector2, Vector4, ZeroFactor } from 'three';
import { describe, expect, it } from 'vitest';
import { FoamPieces, PIECES_LOOK } from './FoamPieces';
import { FoamMotion } from './foamMotion';
import { PIECE_KIND, kindCells, readPieces, type PiecesInfo } from './piecesAsset';

const info = JSON.parse(readFileSync('public/assets/foam-engine/pieces.json', 'utf8')) as PiecesInfo;
const picture = () => Object.assign(new Texture(), { image: { width: info.cells[0] * info.pixels, height: info.cells[1] * info.pixels } });
const motionOf = () => new FoamMotion({ waterSurface: { value: null }, waterFlow: { value: null }, waterGrid: { value: new Vector4() }, waterGridSize: { value: new Vector2(2, 2) } }, { foamFront: { value: null }, foamFrontRows: { value: 0 } });
const make = (motion?: FoamMotion) => {
  const asset = readPieces(info, picture(), picture());
  const pieces = motion ? FoamPieces.of(asset, {}, motion) : new FoamPieces(asset, {});
  const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: ShaderLib.standard.vertexShader, fragmentShader: ShaderLib.standard.fragmentShader };
  pieces.mesh.material.onBeforeCompile(shader as never, undefined as never);
  return { pieces, shader };
};
const places = (width: number, height: number) => new DataTexture(new Float32Array(width * height * 4).fill(-1), width, height, RGBAFormat, FloatType);

describe('the drawing of single pieces', () => {
  it('has nothing of its own to draw: no body, only what stands in the engine\'s two textures', () => {
    const { pieces, shader } = make();
    // No shape is sent, only the order in which a square's corners are joined.
    expect(Object.keys(pieces.mesh.geometry.attributes)).toEqual([]);
    expect(pieces.mesh.geometry.index!.count % 6).toBe(0);
    pieces.show(undefined);
    expect(pieces.mesh.visible).toBe(false);
    expect(pieces.mesh.geometry.instanceCount).toBe(0);
    const [place, move] = [places(512, 256), places(512, 256)];
    pieces.show(place, move);
    expect(pieces.mesh.visible).toBe(true);
    // A square for every place, and not one more than fills the last draw.
    const squares = (pieces.mesh.geometry.instanceCount * pieces.mesh.geometry.index!.count) / 6;
    expect(squares).toBe(512 * 256);
    expect(shader.uniforms.foamPlace.value).toBe(place);
    expect(shader.uniforms.foamMove.value).toBe(move);
    // The textures swap each step: the compiled program follows.
    pieces.show(move, place);
    expect(shader.uniforms.foamPlace.value).toBe(move);
  });

  it('are solid and write depth, so nothing is sorted and no haze of half-clear pieces builds up', () => {
    const { material } = make().pieces.mesh;
    expect(material.transparent).toBe(false);
    expect(material.depthWrite).toBe(true);
    expect(material.depthTest).toBe(true);
    expect(material.alphaToCoverage).toBe(true);
    expect(make().shader.fragmentShader).toContain('gl_FragDepth =');
  });

  it('throws no rows of flecks and no pearls: a drop is as small as a fleck of spray', () => {
    const { shader } = make();
    const room = PIECES_LOOK.spray.most / PIECES_LOOK.spray.times[0];
    expect(PIECES_LOOK.drop).toBeLessThan(room);
    expect(shader.vertexShader).toContain(`if ( drop ) radius = min( radius, ${PIECES_LOOK.drop} );`);
    // Each row is shifted by its own amount, and each fleck lies in its own way in its room.
    expect(shader.fragmentShader).toContain('fpAt.x += fpDice(');
    expect(shader.fragmentShader).toContain('( fpFleck.yz - 0.5 ) * ( 1.0 - fpSize )');
  });

  it('takes each kind from its own cells of the sheet', () => {
    const { vertexShader } = make().shader;
    const said = /vec3 fpCells\( float kind \) \{(.*)\}/.exec(vertexShader)![1];
    const cells = [...said.matchAll(/vec3\( ([\d.]+), ([\d.]+), ([\d.]+) \)/g)].map((m) => m.slice(1, 4).map(Number));
    expect(cells).toEqual(['clump', 'crumb', 'strand', 'drop'].map((name) => { const { from, count, ages } = kindCells(info, PIECE_KIND[name as keyof typeof PIECE_KIND]); return [from, count, ages]; }));
    // Every cell has its mean light, above none: a piece may add light and dark, never change how bright the mass is.
    const means = /fpMeans\[ (\d+) \] = vec3\[ \d+ \]\((.*)\);/.exec(vertexShader)!;
    expect(Number(means[1])).toBe(2 * info.pieces.length);
    const numbers = [...means[2].matchAll(/-?\d+\.?\d*/g)].map((m) => Number(m[0])).filter((_, n) => n % 4 !== 0);
    expect(numbers.length).toBe(6 * info.pieces.length);
    expect(Math.min(...numbers)).toBeGreaterThanOrEqual(0.02);
  });

  it('follows a motion: its pieces as the last swap left them, lit by its pile', () => {
    const motion = motionOf();
    const { pieces, shader } = make(motion);
    pieces.follow(motion);
    expect(shader.uniforms.foamPlace.value).toBe(motion.state.present.textures[0]);
    expect(shader.uniforms.foamMove.value).toBe(motion.state.present.textures[1]);
    const before = shader.uniforms.foamPlace.value;
    motion.state.swap();
    pieces.follow(motion);
    expect(shader.uniforms.foamPlace.value).not.toBe(before);
    for (const [name, uniform] of Object.entries(motion.pile.uniforms)) expect(shader.uniforms[name]).toBe(uniform);
    motion.dispose();
  });

  it('leaves the picture\'s own alpha alone, so that the page behind the canvas does not shine through torn edges', () => {
    const { material } = make(motionOf()).pieces.mesh;
    expect(material.alphaToCoverage).toBe(true);
    expect([material.blending, material.blendSrc, material.blendDst]).toEqual([CustomBlending, OneFactor, ZeroFactor]);
    expect([material.blendSrcAlpha, material.blendDstAlpha]).toEqual([ZeroFactor, OneFactor]);
  });

  it('reads one size of the pile\'s cells more and more softly toward its end, so that no shade runs over the front', () => {
    const { shader } = make(motionOf());
    expect(shader.vertexShader).toContain('level < 3 ? 1.5 * ( 1.0 - smoothstep( 2.0, 18.0, min( within.x, within.y ) ) ) : 0.0');
    // The drawing itself reads the pile in no other way.
    const drawing = shader.vertexShader.slice(shader.vertexShader.indexOf('float fpOver('));
    expect(drawing).toContain('fpPileAt(');
    expect(drawing).not.toContain('foamPileAt(');
  });

  it('leaves room in the sixteen textures a program may read', () => {
    const { vertexShader, fragmentShader } = make(motionOf()).shader;
    const named = (text: string) => [...text.matchAll(/^\s*uniform (?:highp |lowp )?sampler\w* (\w+);/gm)].map((m) => m[1]);
    // What three's own text could read stands behind its switches, which this material leaves off; the sky is one more.
    const threes = new Set(named(`${ShaderLib.standard.vertexShader}\n${ShaderLib.standard.fragmentShader}`));
    const ours = new Set(named(`${vertexShader}\n${fragmentShader}`).filter((name) => !threes.has(name)));
    expect([...ours].sort()).toEqual(['foamHeap', 'foamMap', 'foamMove', 'foamPile', 'foamPlace', 'fpSheetA', 'fpSheetB', 'waterSurface']);
  });
});
