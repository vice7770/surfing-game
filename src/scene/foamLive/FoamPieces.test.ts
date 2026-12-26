import { readFileSync } from 'node:fs';
import { CustomBlending, DataTexture, Euler, FloatType, OneFactor, PerspectiveCamera, RGBAFormat, ShaderLib, Texture, Vector2, Vector4, ZeroFactor, type Mesh, type RawShaderMaterial, type Scene, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { FoamPieces, PIECES_LOOK } from './FoamPieces';
import { EARLY_DEPTH } from './earlyDepth';
import { FoamMotion } from './foamMotion';
import { FOAM_FAR_PLACES, FOAM_LIVE_PLACES } from './foamState';
import { PIECE_KIND, kindCells, readPieces, type PiecesInfo } from './piecesAsset';

const info = JSON.parse(readFileSync('public/assets/foam-engine/pieces.json', 'utf8')) as PiecesInfo;
const picture = () => Object.assign(new Texture(), { image: { width: info.cells[0] * info.pixels, height: info.cells[1] * info.pixels } });
/** A motion with foam in it. */
const motionOf = () => Object.assign(new FoamMotion({ waterSurface: { value: null }, waterFlow: { value: null }, waterGrid: { value: new Vector4() }, waterGridSize: { value: new Vector2(2, 2) } }, { foamFront: { value: null }, foamFrontRows: { value: 0 } }), { idle: false });
const make = (motion?: FoamMotion) => {
  const asset = readPieces(info, picture(), picture());
  const pieces = motion ? FoamPieces.of(asset, {}, motion) : new FoamPieces(asset, {});
  const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: ShaderLib.standard.vertexShader, fragmentShader: ShaderLib.standard.fragmentShader };
  pieces.mesh.material.onBeforeCompile(shader as never, undefined as never);
  return { pieces, shader };
};
const places = (width: number, height: number) => new DataTexture(new Float32Array(width * height * 4).fill(-1), width, height, RGBAFormat, FloatType);

const eye = new PerspectiveCamera(50, 16 / 9, 0.1, 4000);

/** A renderer that only notes what is drawn where. */
const noting = () => {
  const drawn: { into: unknown; pass: string }[] = [];
  let target: unknown = null;
  const renderer = {
    autoClear: true, getRenderTarget: () => target, setRenderTarget: (to: unknown) => { target = to; }, getClearAlpha: () => 1, getClearColor: (c: unknown) => c, setClearColor: () => {}, clear: () => {},
    render: (scene: Scene) => { drawn.push({ into: target, pass: ((scene.children[0] as Mesh).material as RawShaderMaterial).fragmentShader }); },
  } as unknown as WebGLRenderer;
  return { renderer, drawn, target: () => target };
};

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
    // An open handful is twice its radius across: a fleck of it is a drop of 1 to 3 cm, and few enough are there to stand alone.
    const { most, times, sizes, misses } = PIECES_LOOK.spray, wide = (2 * most) / ((times[0] + times[1]) / 2);
    expect(wide * sizes[0]).toBeGreaterThan(0.005);
    expect(wide * sizes[1]).toBeLessThan(0.03);
    expect(1 - misses).toBeLessThan(0.2);
    // Each row is shifted by its own amount, and each fleck lies in its own way in its room.
    expect(shader.fragmentShader).toContain('fpAt.x += fpDice(');
    expect(shader.fragmentShader).toContain('( fpFleck.yz - 0.5 ) * ( 1.0 - fpSize )');
  });

  it('turns what stands clear over a thin edge to flecks, little by little, and leaves deep foam its lumps', () => {
    const { vertexShader } = make().shader;
    // The shader's own lines, worked out here: a piece of `size` m whose middle is `clear` m over the top of foam `deep` m deep.
    const line = (from: string) => { const at = vertexShader.indexOf(from); expect(at, from).toBeGreaterThan(0); return vertexShader.slice(at + from.length, vertexShader.indexOf(';', at)); };
    const math = 'const { max, min } = Math, mix = (a, b, t) => a + (b - a) * t, fract = (v) => v - Math.floor(v), smoothstep = (a, b, v) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };';
    const looseOf = new Function('alone', 'first', 'clear_', 'lumps', `${math} return ${line('float loose = ')}`) as (...v: number[]) => number;
    const clump = new Function('loose', 'radius', `${math} return radius * (${line('if ( ! drop ) radius *= ')})`) as (...v: number[]) => number;
    const flecks = new Function('loose', 'whole', 'own', 'fpPlace', 'drop', `${math} return ${line('if ( spray ) radius = ')}`) as (...v: unknown[]) => number;
    const size = 0.12;
    const radius = (clear: number, deep: number, first: number) => {
      const loose = looseOf(0, first, clear, Math.min(deep, PIECES_LOOK.spray.deep[3]));
      return loose > 0.5 ? { spray: true, r: flecks(loose, 1, 0.5, { w: 1 }, false) } : { spray: false, r: clump(loose, size) };
    };
    for (const first of [0, 0.5, 1]) for (const deep of [0.05, 0.4, 1]) {
      let was = radius(-0.1, deep, first);
      expect(was).toEqual({ spray: false, r: size });
      for (let clear = -0.1; clear < 0.8; clear += 0.01) {
        const now = radius(clear, deep, first);
        // A centimetre higher is never a quarter of a piece more or less, also where the clump goes and its flecks come.
        expect(Math.abs(now.r - was.r), `${clear} m over ${deep} m`).toBeLessThan(0.25 * size);
        if (was.spray) expect(now.spray).toBe(true);
        was = now;
      }
      expect(was.spray).toBe(true);
    }
    // Over a hand's breadth of foam nothing the size of a plate stands clear by 28 cm; on deep foam a lump of 15 cm is whole.
    expect(radius(0.28, 0.1, 1).spray).toBe(true);
    expect(radius(0.15, 0.8, 0)).toEqual({ spray: false, r: size });
  });

  it('takes the light the flat foam beside it takes: the water\'s own sky, and the sun by its height and with its colour', () => {
    const { renderer } = noting(), motion = motionOf(), asset = readPieces(info, picture(), picture());
    const sky = { envMap: new Texture(), envMapIntensity: 0.6, envMapRotation: new Euler(0, 1, 0) };
    const pieces = FoamPieces.of(asset, {}, motion, undefined, sky);
    expect(pieces.mesh.material.envMap).toBeNull();
    pieces.follow(motion, renderer, eye);
    // The scene's sky is the surfer's: under the big-wave light three times the water's.
    const under = pieces.mesh.material;
    expect([under.envMap, under.envMapIntensity, under.envMapRotation.y]).toEqual([sky.envMap, 0.6, 1]);
    Object.assign(sky, { envMap: new Texture(), envMapIntensity: 0.2 });
    pieces.follow(motion, renderer, eye);
    expect([under.envMap, under.envMapIntensity]).toEqual([sky.envMap, 0.2]);
    const { fragmentShader } = make().shader;
    expect(fragmentShader).toContain('* max( 0.1, waterSunDirection.y ) * waterSunRadiance');
    expect(fragmentShader).not.toContain('0.85 * mix(');
  });

  it('lets the sun through a thin edge that stands before it, and nowhere with the sun beside or behind the eye', () => {
    const { vertexShader } = make().shader;
    const line = (from: string) => { const at = vertexShader.indexOf(from); expect(at, from).toBeGreaterThan(0); return vertexShader.slice(at + from.length, vertexShader.indexOf(';', at)); };
    const glow = new Function('ahead', `const { max, pow } = Math; const glow = ${line('float glow = ')}; return glow / (1 + glow);`) as (ahead: number) => number;
    const at = (degrees: number) => glow(Math.cos((degrees * Math.PI) / 180));
    for (const beside of [70, 90, 120, 180]) expect(at(beside), `${beside} degrees from the sun`).toBe(0);
    expect(at(35)).toBeGreaterThan(0.5);
    for (let degrees = 1; degrees <= 180; degrees += 1) expect(at(degrees)).toBeLessThanOrEqual(at(degrees - 1));
  });

  it('lights a wall evenly near the eye and gives it back its shade far away, by one distance for the whole piece', () => {
    const { vertexShader } = make().shader, { least, through, afar } = PIECES_LOOK;
    const line = (from: string) => { const at = vertexShader.indexOf(from); expect(at, from).toBeGreaterThan(0); return vertexShader.slice(at + from.length, vertexShader.indexOf(';', at)); };
    // The piece's own middle and the way to the eye: neither its corners nor which way the eye looks.
    const far = line('float fpFar = ');
    expect(far).toContain('distance( fpPlace.xyz, cameraPosition )');
    const smoothstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const share = (metres: number) => new Function('smoothstep', 'distance', 'fpPlace', 'cameraPosition', `return ${far};`)(smoothstep, () => metres, {}, 0) as number;
    expect([share(1), share(afar.from), share(afar.to), share(40)]).toEqual([0, 0, 1, 1]);
    for (let at = 0.5; at <= 40; at += 0.5) {
      expect(share(at)).toBeGreaterThanOrEqual(share(at - 0.5));
      // No step along a wall that runs away from the eye.
      expect(share(at) - share(at - 0.5)).toBeLessThan(0.08);
    }
    const mix = (a: number, b: number, by: number) => a + (b - a) * by;
    const numbers = (text: string) => [...text.matchAll(/\d+\.\d+/g)].map((m) => Number(m[0]));
    expect(numbers(line('vec2 fpLeast = '))).toEqual([...least, ...afar.least]);
    const glow = (by: number) => new Function('mix', 'fpFar', `return ${line('float fpMost = ')};`)(mix, by) as number;
    expect([glow(0), glow(1)]).toEqual([through.most, afar.most]);
  });

  it('tears a piece\'s foot away before the water would cut it along a line: nothing at the water, whole a few centimetres up', () => {
    const { vertexShader, fragmentShader } = make().shader;
    const line = (code: string, from: string) => { const at = code.indexOf(from); expect(at, from).toBeGreaterThan(0); return code.slice(at + from.length, code.indexOf(';', at)); };
    const foot = new Function('up', 'radius', `const { max, min } = Math, world = { y: up }, sea = 0; return ${line(vertexShader, 'vFpFoot = ')};`) as (up: number, radius: number) => number;
    const cover = new Function('white', 'vFpFoot', `const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, dot = () => 0;
      const fpA = { a: white }, fpLevel = 0, vFpIn = 0, vFpNext = { y: 1, z: 1 }; return ${line(fragmentShader, 'float fpCover = ')};`) as (white: number, foot: number) => number;
    for (const radius of [0.01, 0.05, 0.2]) {
      expect(cover(1, foot(0, radius))).toBe(0);
      for (const white of [0.2, 0.5, 1]) expect(cover(white, foot(0.06, radius))).toBeCloseTo(cover(white, 9), 9);
      // The thin rim goes first, the middle of the piece last: a torn foot, not a fading one.
      const half = foot(0.5 * Math.min(0.06, 0.8 * radius), radius);
      expect(cover(0.4, half)).toBe(0);
      expect(cover(1, half)).toBeGreaterThan(0.5);
    }
    // A drop of a centimetre is whole again after eight millimetres.
    expect(foot(0.008, 0.01)).toBeGreaterThanOrEqual(1);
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
    pieces.follow(motion, noting().renderer, eye);
    expect(shader.uniforms.foamPlace.value).toBe(motion.state.present.textures[0]);
    expect(shader.uniforms.foamMove.value).toBe(motion.state.present.textures[1]);
    const before = shader.uniforms.foamPlace.value;
    motion.state.swap();
    pieces.follow(motion, noting().renderer, eye);
    expect(shader.uniforms.foamPlace.value).not.toBe(before);
    for (const [name, uniform] of Object.entries(motion.pile.uniforms)) expect(shader.uniforms[name]).toBe(uniform);
    motion.dispose();
  });

  it('works no light out where no foam lies near, and says so to the corners', () => {
    const motion = motionOf();
    const { pieces, shader } = make(motion);
    const { renderer, drawn } = noting();
    pieces.follow(motion, renderer, eye);
    const { pass } = drawn[0] as { pass: string };
    const main = pass.slice(pass.indexOf('void main()'));
    // Before the water's height, the dear part, is asked for, and marked only after.
    const [skips, height, marks] = ['if ( ! foamNear() ) return;', 'waterHeightAt( xz )', 'lies.w = 1.0;'].map((text) => main.indexOf(text));
    expect(skips).toBeGreaterThan(0);
    expect(height).toBeGreaterThan(skips);
    expect(marks).toBeGreaterThan(skips);
    // A corner reads its light between the middles of cells: with one of them not worked out it does so itself.
    expect(shader.vertexShader).toContain('if ( lies.w < 0.999 ) return false;');
    // The nine looks, each between the middles of four cells, take in every cell from three before to two after and the one itself.
    const seen = new Set([0, 1, 2].flatMap((k) => { const at = 0.5 + 2 * k - 2.5; return [Math.floor(at - 0.5), Math.floor(at - 0.5) + 1]; }));
    expect([...seen].sort((a, b) => a - b)).toEqual([-3, -2, -1, 0, 1, 2]);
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
    const drawing = shader.vertexShader.slice(shader.vertexShader.indexOf('float fpTop('));
    expect(drawing).toContain('fpPileAt(');
    expect(drawing).not.toContain('foamPileAt(');
  });

  it('works the light on the mass out once a picture, by the pile\'s cells, and reads it at the corners', () => {
    const motion = motionOf();
    const { pieces, shader } = make(motion);
    const { renderer, drawn, target } = noting();
    pieces.follow(motion, renderer, eye);
    // After it the list of the pieces that are drawn (`foamStand.ts`).
    expect(drawn).toHaveLength(5);
    const { into, pass } = drawn[0] as { into: { textures: Texture[]; width: number; height: number }; pass: string };
    // As many cells as the pile has, whatever the number of pieces, and the renderer is left as it was.
    const pile = motion.pile.uniforms.foamPile.value.image as { width: number; height: number };
    expect([into.width, into.height]).toEqual([pile.width, pile.height]);
    expect(target()).toBe(null);
    expect([shader.uniforms.foamShadeLies.value, shader.uniforms.foamShadeSun.value]).toEqual(into.textures);
    // Both work it out with the same words: in the pass by cells, at a corner only where the pile has none.
    const words = (text: string) => text.slice(text.indexOf('float fpTop('), text.indexOf('\n}', text.indexOf('vec3 fpLight(')));
    expect(words(pass).length).toBeGreaterThan(500);
    expect(words(shader.vertexShader)).toBe(words(pass));
    const corner = shader.vertexShader.slice(shader.vertexShader.indexOf('// The pile\'s light where this corner is'));
    expect(corner).toContain('if ( ! fpShadeAt( at, up, ray, fpLeast, lit ) ) lit = fpLightOnce( world, sea, up, ray, fpLeast );');
    expect(corner.match(/waterHeightAt\(|fpPileAt\(|fpTop\(/g)).toEqual(['waterHeightAt(']);
    motion.dispose();
  });

  it('draws only the rows of the ring that hold foam, and those of the far fronts at its end', () => {
    const motion = motionOf();
    const { pieces, shader: { uniforms } } = make(motion);
    // Without a list of the pieces (`foamStand.ts`) the drawing goes over the places itself.
    const { shader } = make();
    const drawn = () => (pieces.mesh.geometry.instanceCount * pieces.mesh.geometry.index!.count) / 6;
    motion.rows.filled = 96;
    pieces.follow(motion, noting().renderer, eye);
    expect(drawn()).toBe(96 * 512 + FOAM_FAR_PLACES);
    expect(uniforms.fpUsed.value).toBe(96 * 512);
    // The shader's own sum: the last of the used places, the first of the far ones, the very last.
    const said = /if \( fpPiece >= fpUsed \) fpPiece \+= textureSize\( foamPlace, 0 \)\.x \* textureSize\( foamPlace, 0 \)\.y - (\d+) - fpUsed;/.exec(shader.vertexShader)!;
    const at = (n: number) => (n >= 96 * 512 ? n + FOAM_LIVE_PLACES - Number(said[1]) - 96 * 512 : n);
    expect([96 * 512 - 1, 96 * 512, 96 * 512 + FOAM_FAR_PLACES - 1].map(at)).toEqual([96 * 512 - 1, FOAM_LIVE_PLACES - FOAM_FAR_PLACES, FOAM_LIVE_PLACES - 1]);
    // Without any foam nothing is drawn at all, and no light is worked out.
    motion.idle = true;
    const { renderer, drawn: passes } = noting();
    pieces.follow(motion, renderer, eye);
    expect([pieces.mesh.visible, pieces.mesh.geometry.instanceCount, passes.length]).toEqual([false, 0, 0]);
    motion.idle = false;
    // A full ring is drawn whole, each place once.
    motion.rows.filled = (FOAM_LIVE_PLACES - FOAM_FAR_PLACES) / 512;
    pieces.follow(motion, noting().renderer, eye);
    expect(drawn()).toBe(FOAM_LIVE_PLACES);
    expect(uniforms.fpUsed.value).toBe(FOAM_LIVE_PLACES);
    motion.dispose();
  });

  it('looks nothing up for a piece outside the picture', () => {
    const { vertexShader } = make(motionOf()).shader;
    const body = vertexShader.slice(vertexShader.indexOf('vec4 mvPosition = viewMatrix'));
    const asks = body.indexOf('if ( radius > 0.0 )');
    expect(asks).toBeGreaterThan(0);
    expect(body.search(/waterHeightAt\(|fpPileAt\(|foamLayerAt\(|foamSpeedAt\(|foamStand/)).toBeGreaterThan(asks);
    // The room it is given holds the largest handful of spray, drawn out as far as it goes, and a piece that sinks.
    const [, times, more] = /float room = ([\d.]+) \* radius \+ ([\d.]+);/.exec(vertexShader)!.map(Number);
    const far = Math.hypot(Math.sqrt(PIECES_LOOK.long[1]), 1 / Math.sqrt(PIECES_LOOK.long[0]));
    expect(more).toBeGreaterThan(1.4 * PIECES_LOOK.spray.most * far);
    expect(times).toBeGreaterThan(far + Math.sqrt(PIECES_LOOK.long[1]) + 1 - PIECES_LOOK.stands);
    expect(more).toBeGreaterThanOrEqual(0.3);
  });

  it('stands each square where its relief comes nearest to the eye, so that hidden pieces can be thrown away unworked', () => {
    const { pieces, shader } = make();
    expect(shader.fragmentShader).not.toContain(EARLY_DEPTH);
    const can = { uniforms: {}, vertexShader: ShaderLib.standard.vertexShader, fragmentShader: ShaderLib.standard.fragmentShader };
    pieces.mesh.material.onBeforeCompile(can as never, { getContext: () => ({ getExtension: () => ({}), shaderSource: () => {} }) } as never);
    expect(can.fragmentShader).toContain(EARLY_DEPTH);
    expect(can.vertexShader).toContain('gl_Position.z = - ( projectionMatrix[ 2 ][ 2 ] + projectionMatrix[ 3 ][ 2 ] / ( mvPosition.z + 1.01 * vFpCell.w ) ) * gl_Position.w;');
    expect(can.fragmentShader).toContain('float fpZ = vFpLight.z + ( 2.0 * fpB.a - 1.0 ) * vFpCell.w;');
    // The same sums here: what the shader writes is never nearer than where the square stands.
    const { projectionMatrix: { elements: P } } = new PerspectiveCamera(45, 16 / 9, 0.1, 4000);
    const depth = (z: number) => 0.5 - 0.5 * (P[10] + P[14] / z);
    for (const away of [0.4, 1, 8, 60, 400]) for (const relief of [0, 0.001, 0.02, 0.026 * away]) for (const b of [0, 0.5, 1]) {
      expect(Math.fround(depth(-away + (2 * b - 1) * relief))).toBeGreaterThanOrEqual(Math.fround(depth(-away + 1.01 * relief)));
    }
  });

  it('draws every place without the list, by a program of its own', () => {
    const motion = motionOf(), asset = readPieces(info, picture(), picture());
    const [listed, each] = [true, false].map((list) => FoamPieces.of(asset, {}, motion, undefined, undefined, list));
    expect(each.mesh.material.customProgramCacheKey()).not.toBe(listed.mesh.material.customProgramCacheKey());
    const { renderer, drawn } = noting();
    each.follow(motion, renderer, eye);
    // The light alone.
    expect(drawn).toHaveLength(1);
    motion.dispose();
  });

  it('leaves room in the sixteen textures a program may read', () => {
    const { vertexShader, fragmentShader } = make(motionOf()).shader;
    const named = (text: string) => [...text.matchAll(/^\s*uniform (?:highp |lowp )?sampler\w* (\w+);/gm)].map((m) => m[1]);
    // What three's own text could read stands behind its switches, which this material leaves off; the sky is one more.
    const threes = new Set(named(`${ShaderLib.standard.vertexShader}\n${ShaderLib.standard.fragmentShader}`));
    const ours = new Set(named(`${vertexShader}\n${fragmentShader}`).filter((name) => !threes.has(name)));
    expect([...ours].sort()).toEqual(['foamHeap', 'foamMap', 'foamMove', 'foamPile', 'foamPlace', 'foamShadeLies', 'foamShadeSun', 'foamStandFoam', 'foamStandRuns', 'fpSheetA', 'fpSheetB', 'waterSurface']);
  });
});
