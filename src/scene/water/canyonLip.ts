/** Detail on Canyon's spilling ribbon only. Both sides share the same curl
 * coordinates, so the holes in the falling sheet align through its thickness. */
export const canyonLipVertex = /* glsl */ `
  // Let adjacent sections fold at slightly different heights. Keep the
  // attachment, inner wall and submerged floor on the original surface.
  float tip = smoothstep( 0.03, 0.68, curlFlow.y ) * ( 1.0 - curlFoam ) * ( 1.0 - vCurlFar );
  float fold = sin( 1.92 * position.x + 2.7 * waterTime ) + 0.46 * sin( 3.75 * position.x - 4.1 * waterTime );
  float roll = sin( 3.14159 * curlFlow.y ) * 0.51 - 1.06 * smoothstep( 0.51, 1.0, curlFlow.y );
  float bend = ( roll + 0.47 * fold ) * min( 0.13, curlSheet ) * tip;
  float space = max( 0.0, position.y - curlWall.y );
  transformed.y += max( bend, -0.86 * space );
  vLipHeight = transformed.y - curlWall.y;
`;

export const canyonLipEdge = /* glsl */ `
  // Two scales of corrugation carried down the sheet in metres of arc.
  // Continuous scroll on the repeating tile avoids cutting a new silhouette
  // at the phase reset. Sample before discarding to keep the mips stable.
  float lipAlong = vCurlFlow.y;
  vec2 lipUV = vec2( vWaterWorld.x, vCurlFlow.x );
  vec4 flutes = texture( waterChurnMap, lipUV * vec2( 0.24, 0.12 ) - waterTime * vec2( 0.016, 0.24 ) );
  vec4 flecks = texture( waterChurnMap, lipUV * vec2( 0.91, 0.39 ) - waterTime * vec2( -0.035, 0.95 ) + 0.052 * flutes.bg );
  vec4 sprayRim = texture( waterChurnMap, lipUV * vec2( 2.5, 1.37 ) - vec2( 0.12, 1.82 ) * waterTime + 0.023 * flecks.rg );
  float folds = 0.60 * flutes.b + 0.27 * flecks.b + 0.13 * sprayRim.b;
  float lipDetail = ( 1.0 - vCurlFar ) * smoothstep( 0.05, 0.46, lipAlong );
  float fray = 0.52 * curlNoise( vec2( vWaterWorld.x * 2.15, 0.68 * waterTime ) ) + 0.48 * folds;
  float lipEdge = 0.76 + 0.28 * fray + 0.12 * ( flecks.a - 0.5 ) + 0.07 * ( sprayRim.g - 0.42 );
  float lipGap = lipEdge - lipAlong;
  float lipFeather = max( 0.046, fwidth( lipGap ) );
  float lipCoverage = smoothstep( -lipFeather, lipFeather, lipGap + vCurlFar );
  if ( lipCoverage < 0.004 ) discard;
  float lipRim = ( 1.0 - smoothstep( 0.0, 0.19, lipGap ) ) * lipDetail;
`;

export const canyonLipFoam = /* glsl */ `
  // Aerated fingers collect at the torn edge and thin into glistening
  // trickles. The existing collapse still owns the white at touchdown.
  float lipThickness = vSweptSheet * ( 1.0 + lipDetail * ( 1.4 * folds - 0.70 ) );
  float curlFoam = clamp( vWaterFoam + 0.8 * vCurlFar * smoothstep( 0.4, 1.0, lipAlong ), 0.0, 1.0 );
  float beads = smoothstep( 0.47, 0.76, 0.48 * flutes.a + 0.52 * flecks.g );
  curlFoam = max( curlFoam, lipRim * ( 0.18 + 0.44 * beads + 0.22 * flecks.a + 0.18 * sprayRim.a ) );
  float crown = smoothstep( 0.22, 0.43, lipAlong ) * ( 1.0 - smoothstep( 0.48, 0.73, lipAlong ) );
  float spark = smoothstep( 0.42, 0.79, 0.55 * sprayRim.g + 0.45 * flecks.a );
  curlFoam = max( curlFoam, lipDetail * crown * ( 0.03 + 0.27 * spark + 0.11 * flecks.a ) );
  // Feather the contact with the moving face. The narrow, foamy tips
  // can still catch the light while the base shows the water underneath.
  float seam = smoothstep( 0.0, 0.24, vLipHeight + 0.12 * ( flecks.b - 0.5 ) );
  diffuseColor.a *= lipCoverage * mix( 1.0, 0.08 + 0.92 * seam, ( 1.0 - vCurlFar ) * ( 1.0 - curlFoam ) );
  float clearLip = lipDetail * ( 1.0 - curlFoam );
  diffuseColor.a *= 1.0 - clearLip * ( 0.08 + 0.21 * ( 1.0 - folds ) );
`;

export const canyonLipLight = /* glsl */ `
  // A transparent sheet still writes depth and can cut through the mist.
  if ( diffuseColor.a < 0.012 ) discard;
  // Vary the optical path across the folds. Keep sky and sun separate so
  // a backlit sheet glows through its thin parts without whitening the face.
  float sunBehind = max( 0.0, dot( waterSunDirection, normalize( vWaterWorld - cameraPosition ) ) );
  float through = 0.14 + 0.48 * sunBehind + 0.38 * max( 0.0, waterSunDirection.y );
  vec3 transmittance = exp( -waterAttenuation * lipThickness * vec3( 6.4, 1.95, 1.50 ) );
  vec3 lit = waterSunRadiance * through * transmittance;
  float threads = smoothstep( 0.41, 0.86, folds + 0.21 * ( flecks.a - 0.5 ) );
  vec3 glass = vec3( 0.006, 0.36, 0.36 ) * ( 0.21 + 0.62 * lit );
  float neck = ( 1.0 - vCurlFar ) * ( 1.0 - curlFoam ) * ( 1.0 - smoothstep( 0.1, 0.56, lipAlong ) );
  outgoingLight = mix( outgoingLight, vec3( 0.006, 0.077, 0.15 ) * ( 0.48 + 1.32 * folds ), 0.78 * neck );
  outgoingLight = mix( outgoingLight, glass, clearLip * ( 0.67 - 0.43 * threads ) );
  outgoingLight += clearLip * threads * lit * vec3( 0.055, 0.28, 0.22 );
  float glint = smoothstep( 0.61, 0.82, flutes.g * 0.35 + flecks.a * 0.65 );
  outgoingLight += waterSunRadiance * ( 0.30 * lipRim * beads + clearLip * ( 0.08 * glint + 0.12 * crown * spark ) );
`;
