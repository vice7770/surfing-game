import { Color, Vector2, Vector3, type ShaderMaterial } from 'three';
import { onWaterMoodChange, WATER_MOOD, waterMood } from './waterMood';

/**
 * `?moodHours=on`: the lip, the crest's spray and the thrown drops have the sky's light on them written into their programs as one
 * colour, midday's. At another hour that colour is multiplied by the hour's sky against midday's, and the sun they throw on by the
 * hour's share (`moodHours.ts`). At midday, and without the big-wave light, the programs are left as they are.
 */
export const hourTintUniforms = { hourSky: { value: new Vector3(1, 1, 1) }, hourSun: { value: 1 } };
/** What foam takes of the sun and of the sky, against midday's sums. Those give a sun low over the sea the strength of one overhead, on the side away from it too: there foam is the sky's grey blue, and only its edge glows. */
export const hourFoamUniforms = { hourFoam: { value: new Vector2(1, 1) } };
/** The sky on a limb seen through the water (the surfer's own, `riderSky`), and how much fresh foam glows against the sun: with the sun low in the view that glow was orange paint. */
export const hourUnderUniforms = { hourUnder: { value: new Vector2(WATER_MOOD.riderSky, 1) } };
/** The sun on the falling sheet, against the water's (red, green, blue): thin glass that a low sun stands behind takes all of it, and was a flat yellow. */
export const hourLipSun = new Vector3(1, 1, 1);

export const hourTintPars = 'uniform vec3 hourSky;\nuniform float hourSun;\n';
/** The fixed colours, by the program's own words. */
const PLACES = {
  lip: [
    ['vec3 lit = waterSunRadiance *', 'vec3 lit = hourSun * waterSunRadiance *'],
    ['( 0.24 + 0.53 * lit )', '( 0.24 * hourSky + 0.53 * lit )'],
    ['vec3( 0.02, 0.12, 0.145 ) *', 'hourSky * vec3( 0.02, 0.12, 0.145 ) *'],
    ['outgoingLight += waterSunRadiance *', 'outgoingLight += hourSun * waterSunRadiance *'],
  ],
  crest: [['vec3( 0.65, 0.82, 0.91 ) + sun * waterSunRadiance', 'hourSky * vec3( 0.65, 0.82, 0.91 ) + hourSun * sun * waterSunRadiance']],
  whitewater: [
    ['vec3 sky = waterFoamColor *', 'vec3 sky = hourSky * waterFoamColor *'],
    ['vec3 sun = vec3( 1.07, 0.98, 0.95 ) *', 'vec3 sun = hourSun * vec3( 1.07, 0.98, 0.95 ) *'],
  ],
} as const;

/** The program text `text` with its fixed colours under the hour's sky; without the hours the text itself. */
export function withHourTints(text: string, part: keyof typeof PLACES, on = waterMood.hours): string {
  if (!on) return text;
  let out = text;
  for (const [from, to] of PLACES[part]) {
    if (out.split(from).length !== 2) throw new Error(`hourTints: expected once in the ${part}: ${from}`);
    out = out.replace(from, () => to);
  }
  return out;
}

/** A cache key's part: empty without the hours. */
export const hourTintKey = (): string => (waterMood.hours ? '-hours' : '');

/** Keeps a sprite material's pixel program, `fragment` as it is written, under the hour's sky. */
export function tintSprites(material: ShaderMaterial, fragment: string, part: 'crest' | 'whitewater'): void {
  Object.assign(material.uniforms, hourTintUniforms);
  const write = () => {
    const text = waterMood.hours ? hourTintPars + withHourTints(fragment, part) : fragment;
    if (text === material.fragmentShader) return;
    material.fragmentShader = text;
    material.needsUpdate = true;
  };
  write();
  onWaterMoodChange(write);
}

/**
 * The thrown drops are their own white times the sum of the sky's fixed light and the sun's: under the hour's sky the white is multiplied
 * by it and the sun divided, so their programs stay as they are.
 */
export function hourWhite([r, g, b]: readonly [number, number, number]): [number, number, number] {
  const { x, y, z } = hourTintUniforms.hourSky.value;
  return [r * x, g * y, b * z];
}
/** `radiance`, the sun's, as those drops take it: what the hour's white takes from it is given back, and the hour's share is left. */
export function hourDropSun(radiance: Color): Color {
  const { x, y, z } = hourTintUniforms.hourSky.value, sun = hourTintUniforms.hourSun.value;
  return radiance.setRGB((radiance.r * sun) / x, (radiance.g * sun) / y, (radiance.b * sun) / z);
}

/** The sun's uniform for the foam's pieces: the water's own, `water`, times the hour's share, worked out as it is read. */
export function hourFoamSun(water: Record<string, { value: unknown }>): Record<string, { value: unknown }> {
  const { waterSunRadiance: sun } = water, own = new Color();
  return sun ? { waterSunRadiance: { get value() { return own.copy(sun.value as Color).multiplyScalar(hourFoamUniforms.hourFoam.value.x); } } } : {};
}
/** The sky's strength on the foam's pieces, `intensity` the water's. */
export const hourFoamSky = (intensity: number): number => intensity * hourFoamUniforms.hourFoam.value.y;

/** The flat foam's words for its sun and sky: the big-wave light's own (once), and on the steep face the lace's (`steepLace.ts`). */
const FLAT = [
  ['mix( moodSun, ', 'mix( moodSun, hourFoam.x * '],
  ['mix( moodSky, vec3( 1.0 ), waterGlitterCover )', 'mix( moodSky, vec3( hourFoam.y ), waterGlitterCover )'],
] as const;
const LACE = [
  ['vec3 laceSun = ', 'vec3 laceSun = hourFoam.x * '],
  ['vec3 laceSky = ', 'vec3 laceSky = hourFoam.y * '],
  ['laceLit -= waterSunRadiance * max( 0.0, dot( steepWall, waterSunDirection ) ) + getIBLIrradiance( normal );', 'laceLit -= hourFoam.x * waterSunRadiance * max( 0.0, dot( steepWall, waterSunDirection ) ) + hourFoam.y * getIBLIrradiance( normal );'],
] as const;
/**
 * The wind chop's six waves are endless and straight (`waterChop.ts`), and the crests of three run out to sea, 20 to 40 degrees to the
 * right: away from the eye, so upright in the picture. A low sun's road ended on such a crest, in a line as of a ruler. With the hours
 * each crest swings to and fro over twice the wave's length, as far as takes its mean along the line to nothing (2.4, the Bessel
 * function's first root). The slopes stay as steep as they were.
 */
const CHOP_PHASE = 'float phase = k * dot( wave.xy, p ) - sqrt( 9.81 * k ) * t + float( i ) * 1.7;';
export const CHOP_SWING = ' + 2.4 * sin( 0.5 * k * dot( vec2( -wave.y, wave.x ), p ) + float( i ) * 2.3 )';
/** What only some of the programs have: the steep wall's light over the calm slope's (`steepGlsl.ts`), fresh foam's glow against the sun, the old roller's foam (`rollerGlsl.ts`) and the limbs' sky. */
const CALM_SKY = 'getIBLIrradiance( normalize( ( viewMatrix * vec4( steepLit, 0.0 ) ).xyz ) ) - getIBLIrradiance( normal )';
const SOME = [
  ['vec3 steepMore = waterSunRadiance *', 'vec3 steepMore = hourFoam.x * waterSunRadiance *'],
  [`steepMore += ${CALM_SKY};`, `steepMore += hourFoam.y * ( ${CALM_SKY} );`],
  // As the day's program has it and as `foamLook.ts` writes it again (`waterFreshness`).
  ['totalEmissiveRadiance += 0.18 * waterFresh', 'totalEmissiveRadiance += hourUnder.y * 0.18 * waterFresh'],
  ['waterRollerCover * waterBandAlbedo * waterSunRadiance', 'waterRollerCover * waterBandAlbedo * hourFoam.x * waterSunRadiance'],
  [`iblIrradiance = mix( iblIrradiance, ${WATER_MOOD.riderSky.toFixed(6)} * getIBLIrradiance(`, 'iblIrradiance = mix( iblIrradiance, hourUnder.x * getIBLIrradiance('],
  [CHOP_PHASE, CHOP_PHASE.replace(';', `${CHOP_SWING};`)],
] as const;
/** The water's pixel program in the big-wave light, after every other rewrite: its flat foam and the limbs seen through it under the hour's sun and sky. Without the hours the program as it is. */
export function withHourFoam(shader: { uniforms: Record<string, { value: unknown }>; fragmentShader: string }, on = waterMood.hours): void {
  // Where the light has nothing to build on, the water has none of it (`moodRewrite`).
  if (!on || !shader.fragmentShader.includes(FLAT[0][0])) return;
  let f = shader.fragmentShader;
  for (const [from, to] of f.includes(LACE[0][0]) ? [...FLAT, ...LACE] : FLAT) {
    if (f.split(from).length !== 2) throw new Error(`hourTints: expected once in the water's foam: ${from}`);
    f = f.replace(from, () => to);
  }
  for (const [from, to] of SOME) f = f.replaceAll(from, () => to);
  Object.assign(shader.uniforms, hourFoamUniforms, hourUnderUniforms);
  shader.fragmentShader = `uniform vec2 hourFoam;\nuniform vec2 hourUnder;\n${f}`;
}
