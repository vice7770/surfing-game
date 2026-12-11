/**
 * Small, world-locked sand albedo variation. This is deliberately procedural: the Canyon's render window can move
 * without carrying a texture, and the same grain is seen on either side of the waterline. The caller supplies a sand
 * mask so a Canyon rock cover (or any future non-sand floor) never receives the sand pattern.
 */
export const sandTexturePars = /* glsl */ `
varying float vSeabedSand;
uniform float sandTide;
float sandHash( vec2 p ) {
  p = fract( p * vec2( 123.34, 456.21 ) );
  p += dot( p, p + 45.32 );
  return fract( p.x * p.y );
}
float sandValue( vec2 p ) {
  vec2 i = floor( p );
  vec2 f = smoothstep( vec2( 0.0 ), vec2( 1.0 ), fract( p ) );
  float a = sandHash( i );
  float b = sandHash( i + vec2( 1.0, 0.0 ) );
  float c = sandHash( i + vec2( 0.0, 1.0 ) );
  float d = sandHash( i + vec2( 1.0, 1.0 ) );
  return mix( mix( a, b, f.x ), mix( c, d, f.x ), f.y );
}
vec2 sandRotate( vec2 p ) {
  // Keep the world-locked pattern from advertising the render grid's axes.
  return p * mat2( 0.83, -0.56, 0.56, 0.83 );
}
float sandMottle( vec2 p ) {
  // Two soft, incommensurate scales make clustered grains rather than a tiled
  // checker of equal-sized marks. The warp breaks up the square cells without
  // introducing screen-space detail.
  vec2 q = sandRotate( p );
  vec2 warp = vec2(
    sandValue( q * 0.72 + vec2( 11.0, -7.0 ) ),
    sandValue( q * 0.61 + vec2( -19.0, 23.0 ) )
  ) - 0.5;
  return 0.62 * sandValue( q * 1.18 + warp * 0.7 + vec2( 5.0, 17.0 ) )
    + 0.38 * sandValue( q * 3.9 - warp * 0.45 + vec2( -29.0, 13.0 ) );
}
`;

/** Apply broad dune-scale variation and anti-aliased grain to `diffuseColor`. */
export function sandTextureFragment(water: boolean): string {
  const shoreline = water
    ? `
  // Use the same height and swash history as the rest of the seabed. The tide band
  // also gives the exposed lower beach some moisture before the first wave reaches it.
  float sandWaterDepth = waterHeightAt( vSeabedWorld.xz ) - vSeabedWorld.y;
  float sandSwash = texture2D( waterWetSand, ( ( vSeabedWorld.xz - waterGrid.xy ) / waterGrid.z + 0.5 ) / waterGridSize ).r;
  float sandSurfaceDamp = sandSwash * ( 1.0 - smoothstep( 0.025, 0.14, sandWaterDepth ) );
  float sandWet = max( sandTideDamp, max( sandSwash, smoothstep( 0.0, 0.23, sandWaterDepth ) ) );`
    : '  float sandSurfaceDamp = 0.0;\n  float sandWet = sandTideDamp;';
  return /* glsl */ `
{
  vec2 sandWorld = vSeabedWorld.xz;
  float sandBroad = 2.0 * sandValue( sandWorld / 7.0 + vec2( 17.0, -31.0 ) ) - 1.0;
  // A slower, independent field keeps the Canyon from reading as one flat
  // colour band when the camera is low over the beach.
  float sandLow = 2.0 * sandValue( sandWorld / 15.0 + vec2( -43.0, 29.0 ) ) - 1.0;
  // Sub-metre mottling gives the walking camera a believable bed of gathered
  // grains. It is deliberately smooth so it cannot shimmer into a pixel grid.
  float sandMottled = 2.0 * sandMottle( sandWorld ) - 1.0;
  vec2 sandGrainCoord = sandRotate( sandWorld * 26.0 );
  float sandGrainWidth = max( fwidth( sandGrainCoord.x ), fwidth( sandGrainCoord.y ) );
  float sandGrain = 2.0 * sandValue( sandGrainCoord + vec2( 41.0, -17.0 ) ) - 1.0;
  // Fade detail once the pixel footprint is large relative to its texel scale.
  float sandGrainFade = 1.0 - smoothstep( 0.45, 1.8, sandGrainWidth );
  float sandMottleFade = 1.0 - smoothstep( 3.5, 14.0, sandGrainWidth );
  float sandTideDamp = 1.0 - smoothstep( -0.07, 0.22, vSeabedWorld.y - sandTide + 0.035 * sandBroad );
${shoreline}
  float sandDetail = 0.028 * sandMottled * sandMottleFade + 0.024 * sandGrain * sandGrainFade;
  float sandDamp = max( 0.48 * sandTideDamp, sandSurfaceDamp );
  vec3 sandDryTone = vec3( 1.0, 0.985, 0.94 ) + sandLow * vec3( 0.026, 0.020, 0.012 );
  vec3 sandWetTone = vec3( 0.78, 0.72, 0.65 ) + sandLow * vec3( 0.018, 0.014, 0.010 );
  vec3 sandTone = mix( sandDryTone, sandWetTone, sandDamp );
  // Wet sand keeps its broad colour shift but loses the dry granular sparkle.
  sandTone *= 1.0 + 0.065 * sandBroad + sandDetail * mix( 1.0, 0.20, sandWet );
  diffuseColor.rgb *= mix( vec3( 1.0 ), sandTone, clamp( vSeabedSand, 0.0, 1.0 ) );
}
`;
}
