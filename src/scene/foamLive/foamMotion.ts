import { DataTexture, FloatType, RedFormat, RGFormat, Vector2, Vector4, type IUniform, type WebGLRenderer } from 'three';
import { FOAM_LAWS } from '../../wave/foamEngine/foamBirths';
import { FOAM_LENS, FOAM_PACKED, FOAM_PILE_CELLS, FOAM_PILE_LEVELS, FoamPile, foamPilePars, foamRowsPars, foamBedPars, foamFacePars, foamLawPars, foamWaterPars, motionOlder, type FoamFrontUniforms, type FoamWaterUniforms } from './foamFill';
import { FoamEddies, foamChancePars, foamChancePicture, foamEddyPars } from './foamChance';
import { longMotion } from './foamLong';
import { FOAM_SPRAY, foamSprayPars } from './foamSpray';
import { FOAM_FAR_BEHIND, FOAM_FAR_CELLS, FOAM_CLOSING, FOAM_PICKS, FOAM_STRIP, FoamRows, frontsNeed, pickFar, pickFronts } from './foamPick';
import {
  FOAM_BIRTH_MOST, FOAM_BIRTH_STRIDE, FOAM_FAR_PLACES, FOAM_LIVE_HEIGHT, FOAM_LIVE_PLACES, FOAM_LIVE_WIDTH, FOAM_STEP, FOAM_THROWN_PLACES, FoamPass, FoamState, foamPasses, foamPiecePars,
} from './foamState';

/**
 * The forces on a piece of foam, and the births of the rolling mass (part 5: 3.2 and section 4 "Motion").
 *
 * **Forces.** Nothing here knows a path: a piece has its weight, the water that carries it and drags it, the air it flies
 * through, the push of what is too full, the pull of the foam round it, and eddies. In the front that pull goes by how much
 * foam lies under the piece: fast on top, slow at the bottom (`layered`). A piece that runs over the edge has nothing under it,
 * falls to the bottom, is slow there, and the front runs over it: that is the roll. Without `layered` it rolls too, out of its weight and the water's
 * drag alone, but weakly: 1.0 to 1.05 of the pace on top, where the laws want 1.1 to 1.2.
 *
 * **Births.** An empty place of the ring looks at one spot of the fronts each step, picked at random, and a piece is born
 * there with the chance that makes up, over `fillTime`, what the pile lacks there against what the wave asks for.
 */
export interface FoamForces {
  /** Water's density over the foam's: how hard a sunk piece is lifted. */
  lift: number;
  /**
   * The slope a front carries its foam on, the law's beta (`FOAM_LAWS.slope`): the water's drag over the foam's weight. So the
   * water's grip, how far the bottom lags behind and the top runs ahead, and how fast rolling foam ages all go with it, and
   * the foam stays c / (g x slope) in the mass. The numbers below are for a slope of 0.3. There is one number for it, the law's:
   * `FoamMotion.forces.slope` reads and sets that one.
   */
  slope: number;
  /** Seconds in which water takes a sunk piece of 5 cm radius along with it. */
  waterTime: number;
  /** Seconds in which the foam round a piece takes it along: the foam's own stiffness against shear. */
  pullTime: number;
  /** How far that hold is lost at the toe, 0 to 1. */
  crumbles: number;
  /**
   * How far that pull goes by the advisor's law of speed (LAWS.md, "Speed through the pile") and not by the mean of the
   * neighbours, 0 to 1; and the law: the foam's speed over the pace at its bottom and on its top, by how much of it lies below.
   */
  layered: number;
  bottom: number;
  top: number;
  /** The share of the foam, from the water up, in which that change of speed happens; what lies above it rides on it as one, so that a lump there stays a lump. 1: evenly all the way up. */
  slides: number;
  /**
   * What share of a box its loose foam fills when the box is full and pushes. 1: the pile stands as tall as its foam is deep, at the
   * law's density. It was 0.6 until 23 December 2026, and the foam stood half as tall again (LAWS.md, "How tall the pile stands").
   */
  full: number;
  /** 1: a front lies along the wave's face, thin where that is steep. 0: laid level ahead of the crest. */
  along: number;
  /** How much faster still the top of a hump runs, over the pace: it tips over ahead before it is swallowed. */
  tips: number;
  /** How hard a heap pushes sideways over how hard it presses down: 1 for water, about a third for a heap of loose grain (Rankine). It keeps a hump or a lump from running flat at once. */
  spreads: number;
  /**
   * What drives an eddy over the law's speed, its size and its life over the law's (`foamFront`). The drive is more than
   * the law's speed because weight and neighbours hold the pieces back: measured in the mass, they then run at about the law's.
   */
  eddy: number;
  /** The eddies half as large, over the large ones. */
  eddyFine: number;
  eddySize: number;
  eddyLife: number;
  /** An eddy's speed up and down over its speed along: the foam's weight holds it flat. */
  eddyUp: number;
  /**
   * Foam floats, so the roller's eddies gather it where they go down and open it where they come up: lumps and hollows, this many
   * eddies wide, that run with the front and last about one turn. `gather`: how fast they draw it together, in eddy speeds.
   */
  gather: number;
  /** Up to how many mean depths of the mass it is drawn together; higher up it goes apart again. */
  heads: number;
  lumpSize: number;
  lumpLife: number;
  /** How fast foam ages against the clock while the front stirs it, and once it is left behind. */
  rolls: number;
  spent: number;
}
/** The numbers of the births, all the advisor's (LAWS.md, "Where born", "Gusts"). */
export interface FoamFilling {
  /** Seconds in which what is missing is made up. */
  fillTime: number;
  /** Forward and upward speed at birth over the pace, least and most; the share `thrown` goes up at `thrownUp`. */
  forward: [number, number];
  up: [number, number];
  thrownUp: [number, number];
  thrown: number;
  /** How far those speeds are each piece's own chance, 1, or its lump's, 0. */
  alone: number;
  /** How uneven it is along the crest: the humps, one every `humpWide` wave heights, each with its own strength, that ride with the crest for `humpLife` s and are followed one by one by the next; and the most the long gusts, every 5 wave heights, take or give (LAWS.md, "Gusts"). */
  gusts: number;
  humpWide: number;
  humpLife: number;
  /** The small humps between and on them, over the large ones. */
  humpSmall: number;
  surges: number;
  /** What the births fill up to, over the law's foam: what lumps and gusts leave behind counts too, so that with it the front carries what the law says. */
  amount: number;
  /** How much of the foam comes in those lumps, and how far the toe strays along the crest over the law's 0.14 of the depth ahead, 1 as it says. */
  lumps: number;
  /** How much faster foam ages for every share it lies too deep. */
  runsOff: number;
  fingers: number;
  /** Spray over the law's (`foamSpray.ts`), 1 as it says, and how fast it goes up, over the pace: the slowest and the few fastest. */
  spray: number;
  sprayUp: [number, number];
  /** The smallest piece near the eye, m across, and its size over its distance from the eye further away. */
  least: number;
  leastFar: number;
  /**
   * What lies open is small, from the smallest to `skin` times it: open is under less than the first of `open`, m of loose foam,
   * and hidden from the second. A larger one that comes to the light breaks up in `breaks` s. Nobody sees how large those inside are.
   */
  skin: number;
  open: [number, number];
  /** Large ones are born only under this much foam, none and all of them: where it is thin the eddies would turn them up at once. */
  hides: [number, number];
  breaks: number;
  /**
   * A piece with this much more air than foam under it, m, flies free: in so many s it has torn into drops (kind 3: it weighs
   * nothing more in the pile, and is gone when it falls back). For what is thrown, and for a large one that leaves the mass; the
   * small bits of the mass that tumble over its edge stay foam: that is the roll.
   */
  frees: number;
  bursts: number;
  /** How far the pile sinks in by its own water, over the foam's depth where that is half a metre or more (`foamSinks`): 0, it lies on the sea; 0.45, the law's, for the sea's height has that water in it already. */
  sinks: number;
  /** The largest piece over the mean depth of the mass, and near the eye never more than this, m across. */
  largest: number;
  most: number;
}

/** Foam is 0.45 water, so a sunk piece is lifted by 1 / 0.45 of its weight. */
export const FOAM_FORCES: FoamForces = { lift: 1 / 0.45, get slope() { return FOAM_LAWS.slope; }, waterTime: 0.14, pullTime: 0.04, crumbles: 1, layered: 1, bottom: 0.5, top: 1.2, slides: 0.4, along: 1, full: 1, tips: 0.4, spreads: 0.5, eddy: 2.5, eddyFine: 0.5, eddySize: 1.4, eddyLife: 1.4, eddyUp: 0.7, gather: 0.7, heads: 2, lumpSize: 0.5, lumpLife: 0.7, rolls: 1, spent: 2.5 };
export const FOAM_FILLING: FoamFilling = { fillTime: 0.25, forward: [1.05, 1.3], up: [0.02, 0.1], thrownUp: [0.12, 0.4], thrown: 0.7, alone: 0.2, gusts: 0.32, humpWide: 0.8, humpLife: 1.6, humpSmall: 0.8, surges: 0.2, amount: 0.78, lumps: 1.2, runsOff: 2, fingers: 1, spray: 1, sprayUp: [0.2, 0.7], least: 0.035, leastFar: 0.0039, skin: 2.2, open: [0.03, 0.09], hides: [0.07, 0.2], breaks: 0.2, frees: 0.1, bursts: 0.1, sinks: 0, largest: 0.7, most: 0.24 };

/** The first row of the mass, the first of the rows that belong to the far fronts, and how long after the last birth something thrown may still be about, s. */
const FIRST_ROW = FOAM_THROWN_PLACES / FOAM_LIVE_WIDTH;
const FAR_ROW = FOAM_LIVE_HEIGHT - FOAM_FAR_PLACES / FOAM_LIVE_WIDTH;
const THROWN_LASTS = 8;

/** Places kept open for births beyond the ones the fronts' foam would fill with its smallest pieces. */
const OPEN_LEAST = 6000;

/** From here on, m from the middle of the grid, the pieces without a past take over, over 20 m; the grid ends at 124. */
export const FOAM_FAR_FROM = 100;
/** The part of a front that is looked at for births, in lengths of the mass from the crest. */
const FROM = -0.18;
const UNTO = 1.25;

const COMMON = /* glsl */ `
uint foamDice( uvec3 q ) {
  q = q * uvec3( 1597334673u, 3812015801u, 2798796415u );
  uint n = ( q.x ^ q.y ^ q.z ) * 1597334673u;
  n ^= n >> 15u; n *= 0x2c1b3c6du; n ^= n >> 12u; n *= 0x297a2d39u;
  return n ^ ( n >> 15u );
}
/** Four numbers from 0 to 1 for a place of the ring in a step. */
vec4 foamDice4( uint a, uint b, uint c ) {
  uint n = foamDice( uvec3( a, b, c ) );
  uvec4 r = uvec4( n, n * 16807u + 1u, n * 48271u + 3u, n * 69621u + 7u );
  r ^= r >> 16u; r *= 0x45d9f3bu; r ^= r >> 16u;
  return vec4( r >> 8u ) / 16777216.0;
}
${foamChancePars}
/**
 * Sizes go in fixed steps of the root of 2, with a short crossover: \`x\` and \`y\` the two steps, \`z\` the share of the second.
 * A place on the sea is a hundred metres and more from its zero: over a size that follows the wave's height, one part in
 * a hundred more height would shift the whole pattern by a lump or a hump, and every row of the front would have another one.
 */
vec3 foamSteps( float size ) {
  float l = 2.0 * log2( size );
  return vec3( exp2( 0.5 * floor( l ) ), exp2( 0.5 * floor( l ) + 0.5 ), smoothstep( 0.35, 0.65, fract( l ) ) );
}
/** Two chances of which each strays as far as the other, one going over into the other: the sum strays as far, too. */
vec2 foamShares( float over ) { return vec2( 1.0 - over, over ) / sqrt( over * over + ( 1.0 - over ) * ( 1.0 - over ) ); }
/** The same along a crest that runs toward \`way\`: read along the two axes of the sea, so it stands still while the crest runs on. */
float foamAlongOf( vec2 xz, vec2 way, float size, float t, float which ) {
  // Such chance strays by a third; a gust "of 45 %" swings that far, so by 0.7 of it.
  return 2.0 * ( way.y * way.y * foamNoise( vec3( 2.0 * xz.x / size, t, which ) ) + way.x * way.x * foamNoise( vec3( 2.0 * xz.y / size, t, which + 40.0 ) ) );
}
float foamAlong( vec2 xz, vec2 way, float size, float t, float which ) {
  vec3 steps = foamSteps( size );
  vec2 share = foamShares( steps.z );
  return ( share.x > 0.0 ? share.x * foamAlongOf( xz, way, steps.x, t, which ) : 0.0 ) + ( share.y > 0.0 ? share.y * foamAlongOf( xz, way, steps.y, t, which ) : 0.0 );
}
/**
 * A place as the front sees it: along the crest as on the sea, the other way in metres ahead of the crest, so that a pattern
 * read there runs with the front, whatever pace each row of it has. (A front that turns past 45 degrees has a seam there.)
 */
vec2 foamInFront( vec2 xz, vec2 way, float ahead ) {
  return abs( way.y ) >= abs( way.x ) ? vec2( xz.x, way.y < 0.0 ? - ahead : ahead ) : vec2( way.x < 0.0 ? - ahead : ahead, xz.y );
}
`;

const MOTION_FRAGMENT = /* glsl */ `
uniform sampler2D foamPlace;
uniform sampler2D foamMove;
uniform sampler2D foamGoing;
uniform sampler2D foamFront;
/** Which front to look at (\`foamPick\`): its row, and how likely it is picked. */
uniform sampler2D foamPicks;
/** Which front stands in a metre of the sea along x, for the pieces beyond the grid (\`pickFar\`). */
uniform sampler2D foamFar;
uniform int foamFrontRows;
/** Only below this row of the ring are places filled: with little foam about, the rest of them stay empty and cost nothing. */
uniform int openTo;
uniform float step_;
uniform int tick;
uniform float time;
uniform vec2 wind;
uniform vec4 eye;
uniform float lift, slope_, waterTime, pullTime, crumbles, layered, bottom, top, slides, tips, spreads, eddy, eddyFine, eddySize, eddyLife, eddyUp, gather, heads, lumpSize, lumpLife, rolls, spent;
uniform float fillTime, thrown, alone, gusts, humpWide, humpLife, humpSmall, surges, amount, lumps, runsOff, fingers, spray, least, leastFar, skin, breaks, frees, bursts, sinks, largest, most;
uniform vec2 sprayUp, forward, up_, thrownUp, open, hides;
/** What stands in the foam: two ends and a thickness each, m (0: nobody). */
uniform vec4 foamBody[ 4 ];
${foamPiecePars}
${foamWaterPars}
${foamBedPars}
${foamPilePars}
${foamRowsPars}
${foamFacePars}
${COMMON}
/** Empty places of the mass's part of the ring. x: among those that are open. y: all. */
in vec2 emptyPlaces;
layout( location = 0 ) out vec4 nextPlace;
layout( location = 1 ) out vec4 nextMove;
/** How high it will be over the water of the next step, for whoever counts; far below for an empty place. */
layout( location = 2 ) out float nextOver;

${foamEddyPars}
/** The lumps, from about -1 (a hollow) to 1, at a place in front of the crest: two sizes of them, that last \`life\` and fade into the next ones. */
float foamLumpsOf( vec2 at_, float size, float life ) {
  float sum = 0.0, weight = 0.0;
  for ( int k = 0; k < 2; k ++ ) {
    float at = time / ( 2.0 * life ) + 0.5 * float( k );
    float w = 1.0 - abs( 2.0 * fract( at ) - 1.0 );
    float seed = 2.0 * mod( floor( at ), 8192.0 ) + float( k );
    sum += w * ( foamNoise( vec3( at_ / size, seed ) ) + 0.5 * foamNoise( vec3( at_ * 2.0 / size + 17.3, seed ) ) );
    weight += w * w;
  }
  return 1.6 * sum / sqrt( 1.25 * weight );
}
float foamLumps( vec2 at, float size, float life ) {
  vec3 steps = foamSteps( size );
  vec2 share = foamShares( steps.z );
  return ( share.x > 0.0 ? share.x * foamLumpsOf( at, steps.x, life ) : 0.0 ) + ( share.y > 0.0 ? share.y * foamLumpsOf( at, steps.y, life ) : 0.0 );
}

/**
 * Humps along one axis, one a unit in the mean, seen \`r\` lengths of the mass ahead of the crest. Each stands somewhere else, has its
 * own width and strength, many weak ones and few strong, comes at the crest and runs down the front from its first moment, \`runs\` lengths
 * in its life: as fast as the upper half of its own foam, else it leaves that foam standing and it dies upright. Another follows.
 * x: how much more foam there is for it. y: how far its top leans ahead already, where one is.
 */
vec2 foamHumpsAlong( float u, float r, float life, float which, float steep, float runs ) {
  vec2 sum = vec2( 0.0 );
  // Closer together here and further apart there, by up to a half: else they stand in a row like heads.
  u += 0.6 * foamNoise( vec3( u / 3.0, 7.7, which ) );
  float first = floor( u );
  for ( int k = - 1; k < 2; k ++ ) {
    float cell = first + float( k );
    float turn = time / life + foamChance4( cell, which + 61.0 ).x;
    vec4 own = foamChance4( cell, which + 7.0 * floor( turn ) );
    float since = fract( turn );
    float wide = mix( 0.3, 0.65, sqrt( own.y ) );
    float off = ( u - first - float( k ) - own.x ) / wide;
    float down = ( r - runs * since ) / 0.45;
    // Not taller than 1.2 times its width at half its height, else it is a chimney.
    float is = min( 0.35 + 1.5 * own.z * own.z, 1.2 * 1.665 * wide / steep ) * smoothstep( 0.0, 0.2, since ) * ( 1.0 - smoothstep( 0.7, 1.0, since ) ) * exp( - off * off - down * down );
    sum += is * vec2( 1.0, smoothstep( 0.05, 0.4, since ) );
  }
  return sum;
}
/** Large ones, and between and on them others 0.4 times as wide that last half as long. */
vec2 foamHumpsOf( float at, float size, float r, float which, float tall, float runs ) {
  return foamHumpsAlong( at / size, r, humpLife, which, tall / size, runs ) + humpSmall * foamHumpsAlong( at / ( 0.4 * size ) + 0.37, r, 0.5 * humpLife, which + 11.0, humpSmall * tall / ( 0.4 * size ), 0.5 * runs );
}
/** \`deep\`, \`length_\`, \`pace\`: the mass's mean depth, its length and the wave's speed: from them follow how tall a hump of strength 1 is and how far it runs. */
vec2 foamHumps( vec2 xz, vec2 way, float r, float size, float deep, float length_, float pace ) {
  float runs = min( 1.2, ( top - 1.0 + 0.5 * tips ) * slope_ / 0.3 * pace * humpLife / max( 0.1, length_ ) );
  float tall = max( 1e-3, 2.0 * gusts * deep / ${FOAM_LENS} );
  vec3 steps = foamSteps( size );
  // Along the nearer axis of the sea, as in \`foamInFront\`.
  bool alongX = abs( way.y ) >= abs( way.x );
  float at = alongX ? xz.x : xz.y, which = alongX ? 3.0 : 5.0;
  vec2 sum = vec2( 0.0 );
  if ( steps.z < 1.0 ) sum += ( 1.0 - steps.z ) * foamHumpsOf( at, steps.x, r, which, tall, runs );
  if ( steps.z > 0.0 ) sum += steps.z * foamHumpsOf( at, steps.y, r, which, tall, runs );
  // Where several lie over each other the foam doesn't pile up without end: it runs off.
  return sum / ( 1.0 + 0.5 * sum.x );
}

${foamLawPars}
/** How deep the loose foam should lie at a place, m: \`r\` lengths ahead of a crest that is \`high\` tall and runs toward \`way\`, its mass \`deep\` in the mean; the law's lens, gusts and lumps on it, fingers at its toe. */
/** Counted into two cells, smoothed over three and read between two: that spreads a point by 0.91 of a cell. */
/** The toe strays by 0.14 of the depth of the water ahead (LAWS.md, "Gusts"): in metres, whatever length the mass has; here over that length. \`foamAlong\` strays by 0.67. */
float foamStrays( float ahead, float length_ ) { return 0.14 * max( 0.0, ahead ) / max( 0.1, length_ ); }
float foamSmear( float cell, float length_ ) { return 0.91 * cell / max( 0.1, length_ ); }
float foamLens( float r, float reach ) {
  return r < 0.0 ? 1.0 - smoothstep( 0.0, ${(-FROM).toFixed(2)}, - r ) : foamLaw( 1.0 - r / max( 0.1, reach ) );
}
/**
 * \`soft\`: how far the counting smears what it counts, in lengths of the mass (\`foamSmear\`). The lens is smeared as far, else
 * the foam at the crest, with none behind it, never looks enough: with cells of 1 m the births poured in twice the law's.
 * \`strays\`: how far the toe wanders along the crest, in lengths of the mass (\`foamStrays\`).
 * \`laid\`: the pile's mean top there, m: the law's own depth, without the humps and lumps that come and go.
 * \`born\`: ahead of the toe the smear alone asks for foam, too. It may lie there, but none is born there.
 */
float foamWish( vec2 xz, vec2 way, float r, float deep, float high, float lump, float humps, float soft, float strays, bool born, out float laid ) {
  // Short: the humps, from crest to trough. Long: never more than \`surges\`, else a weak one empties metres of the front.
  float slow = 1.0 + surges * clamp( 1.2 * foamAlong( xz, way, 5.0 * high, 0.35 * time, 9.3 ), - 1.0, 1.0 );
  float gust = ( 1.0 + gusts * ( 2.0 * humps - 1.0 ) ) * slow;
  laid = 0.0;
  float reach = ( 1.0 + min( 0.3, fingers * strays ) / 0.67 * ( 0.3 * foamAlong( xz, way, high, 1.3 * time, 21.7 ) + 0.95 * foamAlong( xz, way, 0.6 * high, 1.8 * time, 51.7 ) ) ) * mix( 1.0, sqrt( gust ), 0.5 );
  if ( born && r >= reach ) return 0.0;
  float lens = 0.6667 * foamLens( r, reach ) + 0.1667 * ( foamLens( r - 1.732 * soft, reach ) + foamLens( r + 1.732 * soft, reach ) );
  laid = deep / ${FOAM_LENS} * slow * lens;
  float body = amount * deep / ${FOAM_LENS} * gust * lens, up = body * 1.1 * lumps * lump;
  // A lump on a strong hump would stand up like a chimney: not taller than 1.2 times its width, about 1.5 lumpSize.
  if ( up > 0.0 ) up /= length( vec2( 1.0, up / ( 1.8 * lumpSize * 0.3 * high ) ) );
  return max( 0.0, body + up );
}

${foamSprayPars}
/**
 * How far foam lying \`deep\` metres deep sinks into the sea, m. What lies on it presses it and makes it wetter: from half a metre on it
 * is the law's whole share, and thin foam lies nearly on top, 10 cm of it 1 cm deep. Else the water would cut every lone clump through its middle.
 */
float foamSinks( float deep ) { return sinks * deep * min( 1.0, deep / 0.5 ); }
/** The share of an empty place's looks kept for spray, and of these for mist. */
const float SPRAY_LOOKS = 0.08;
const float MIST_LOOKS = 0.25;

/** \`eye.w\`: how much wider the picture is than one of 45 degrees: through a long lens far pieces are seen as if they were near. */
/** The smallest piece that far from the eye, m. When the ring fills up they are larger and so fewer, first where nobody sees it: the foam stays, only its grain gets coarser. */
float foamGrainAt( float far ) { far *= eye.w; return max( least, leastFar * far * mix( 1.0, 1.5, smoothstep( 12.0, 40.0, far ) ) ); }
/** 0 while a third of the ring is empty, 1 when it is full. */
float foamTight( float empty ) { return 1.0 - smoothstep( 0.02, 0.3, empty / ${FOAM_LIVE_PLACES - FOAM_THROWN_PLACES - FOAM_FAR_PLACES}.0 ); }
float foamGrain( float far, float empty ) {
  return foamGrainAt( far ) * ( 1.0 + foamTight( empty ) * mix( 0.8, 2.2, smoothstep( 6.0, 25.0, far * eye.w ) ) );
}

/** How large a piece in this place of the ring may be where it lies open, over the smallest: the same all its life, so that one born small stays as it is. */
float foamShows( uint name ) { return mix( 1.1, skin, foamDice4( name, 5u, 9u ).x ); }

/** How far a place is from the middle of the grid, along the axis where it is further. */
float foamAway( vec2 xz ) {
  vec4 grid = foamPileFrom[ ${FOAM_PILE_LEVELS - 1} ];
  vec2 off = abs( xz - grid.xy - ${FOAM_PILE_CELLS / 2}.0 * grid.z );
  return max( off.x, off.y );
}

/** A piece of a far front: it has its own metre of the sea and its own place on the front, which carries it along; nothing is worked out for it but where it stands now. */
void far( ivec2 slot ) {
  nextPlace = vec4( 0.0, 0.0, 0.0, - 1.0 );
  nextMove = vec4( 0.0 );
  int own = ( slot.y - ${FOAM_LIVE_HEIGHT - FOAM_FAR_PLACES / FOAM_LIVE_WIDTH} ) * ${FOAM_LIVE_WIDTH} + slot.x;
  int metre = own % ${FOAM_FAR_CELLS};
  int row = int( texelFetch( foamFar, ivec2( metre, ( own / ${FOAM_FAR_CELLS} ) % ${FOAM_FAR_BEHIND} ), 0 ).x ) - 1;
  if ( row < 0 ) return;
  int which = own / ${FOAM_FAR_CELLS * FOAM_FAR_BEHIND};
  vec4 a = foamDice4( uint( own ), 3u, 71u );
  vec4 crest = texelFetch( foamFront, ivec2( 0, row ), 0 );
  vec4 wave = texelFetch( foamFront, ivec2( 1, row ), 0 );
  vec4 mass = texelFetch( foamFront, ivec2( 2, row ), 0 );
  float x = ( floor( ( crest.x - float( metre ) - 0.5 ) / ${FOAM_FAR_CELLS}.0 + 0.5 ) ) * ${FOAM_FAR_CELLS}.0 + float( metre ) + a.x;
  // From the crest, where the top stands against the sky, down the face.
  float r = - 0.05 + 0.25 * ( float( which ) + a.y );
  float long_ = foamFaceAt( row, 0.0, mass.y ).w;
  vec4 lies = foamFaceAt( row, r * long_, mass.y );
  float thick = mass.z * mass.y / max( 0.1, long_ ) * lies.y;
  vec2 xz = crest.xy + crest.zw * lies.x + vec2( crest.w, - crest.z ) * clamp( ( x - crest.x ) / crest.w, - 2.0, 2.0 );
  float shown = smoothstep( ${FOAM_FAR_FROM}.0, ${FOAM_FAR_FROM + 20}.0, foamAway( xz ) ) * smoothstep( 0.02, 0.15, mass.x );
  float size = mix( 0.3, 0.6, a.z ) * shown;
  if ( size < 0.05 ) return;
  vec2 slope;
  vec4 water = foamWaterAt( xz, slope );
  if ( water.x - foamBedAt( xz ) < 0.03 ) return;
  float laid;
  float deep = foamWish( xz, crest.zw, r, thick, wave.z, 2.0 * a.w - 1.0, foamHumps( xz, crest.zw, r, humpWide * wave.z, thick, long_, wave.y ).x, 0.0, foamStrays( wave.w, long_ ), true, laid );
  // In whole parts of 7919 and its own chance on top: its picture stays while it grows.
  size = ( floor( size * 7919.0 ) + 0.1 + 0.8 * a.w ) / 7919.0;
  nextMove = vec4( crest.z * wave.y, 0.0, crest.w * wave.y, size );
  nextPlace = vec4( xz.x, water.x + max( 0.1, deep - foamSinks( deep ) - size ), xz.y, 0.4 * foamLife( nextMove ) );
}

/**
 * What an empty place of the ring looks at in a step: one spot of one front, picked at random. The water, the pile, the lumps and what the front asks for
 * there are read in \`main\` by the same lines that read them for a piece that lives. On the card 32 neighbours go through the program together, and nearly
 * always some of them are empty: with lines of their own for the empty ones all 32 paid for both.
 */
struct Look {
  /** The front's four texels, and how likely it was picked. */
  vec4 crest, wave, mass, own;
  float share;
  /** The place's chances, and whether it looks for a drop of spray. */
  vec4 a, d;
  bool sprays;
  /** How far down the front it is, in lengths of the mass and as \`foamFaceAt\` says; the mass's length along the face and its mean depth there. */
  float r;
  vec4 lies;
  float long_, thick;
};
/** False: nothing can be born from there. */
bool foamLook( ivec2 slot, uint name, out Look k, out vec2 xz ) {
  if ( foamFrontRows <= 0 ) return false;
  k.a = foamDice4( name, uint( tick ), 1u );
  vec2 pick = texelFetch( foamPicks, ivec2( min( int( k.a.x * ${FOAM_PICKS}.0 ), ${FOAM_PICKS - 1} ), 0 ), 0 ).xy;
  if ( pick.y <= 0.0 ) return false;
  int row = int( pick.x );
  k.share = pick.y;
  k.crest = texelFetch( foamFront, ivec2( 0, row ), 0 );
  k.wave = texelFetch( foamFront, ivec2( 1, row ), 0 );
  k.mass = texelFetch( foamFront, ivec2( 2, row ), 0 );
  if ( k.wave.x <= 0.0 || k.mass.x < 1e-3 || k.mass.y <= 0.0 ) return false;
  k.own = texelFetch( foamFront, ivec2( 3, row ), 0 );
  k.d = foamDice4( name, uint( tick ), 4u );
  // A share of the looks is kept for spray.
  k.sprays = k.d.x < SPRAY_LOOKS;
  k.r = k.sprays ? mix( - 0.1, 0.7, k.a.y ) : mix( ${FROM.toFixed(2)}, ${UNTO.toFixed(2)}, k.a.y );
  k.long_ = foamFaceAt( row, 0.0, k.mass.y ).w;
  k.lies = foamFaceAt( row, k.r * k.long_, k.mass.y );
  k.thick = k.mass.z * k.mass.y / max( 0.1, k.long_ ) * k.lies.y;
  xz = k.crest.xy + k.crest.zw * k.lies.x + vec2( k.crest.w, - k.crest.z ) * ( k.a.z - 0.5 ) * k.wave.x;
  return true;
}

/** Spray off this front: as many pieces as its share of the water makes (\`foamSprayRate\`), more from the lumps that stand up. */
void sprays( Look k, uint name, vec2 xz, float high, float have, float lump ) {
  vec4 c = foamDice4( name, uint( tick ), 5u );
  bool mist = k.d.y < MIST_LOOKS;
  // Coarser and so fewer far off, as the foam is; each hides as much.
  float size = ( mist ? mix( 0.11, 0.19, c.w ) : mix( 0.03, 0.06, c.w ) ) * min( 5.0, foamGrainAt( distance( eye.xyz, vec3( xz.x, high, xz.y ) ) ) / least );
  float each = mist ? ${FOAM_SPRAY.puff.water.toExponential(2)} * pow( size / ${FOAM_SPRAY.puff.size.toFixed(3)}, 2.0 ) : ${FOAM_SPRAY.drop.water.toExponential(2)} * pow( size / ${FOAM_SPRAY.drop.size.toFixed(3)}, 2.0 );
  float flies = spray * foamSprayRate( k.mass.x, k.wave.y, k.own.y, slope_ ) * ( mist ? ${FOAM_SPRAY.mist.toFixed(2)} : ${(1 - FOAM_SPRAY.mist).toFixed(2)} ) * ( 1.0 + 0.8 * lump );
  float looks = max( 1.0, emptyPlaces.x ) * k.share * SPRAY_LOOKS * ( mist ? MIST_LOOKS : 1.0 - MIST_LOOKS );
  if ( k.a.w >= flies * k.wave.x * step_ / each / looks ) return;
  float rises = k.wave.y * mix( sprayUp.x, sprayUp.y, c.z * c.z );
  // The finest is stopped by the air at once: it is born where the drops have carried it.
  float over = mist ? 0.04 * rises * rises * c.x : 0.0;
  nextPlace = vec4( xz.x, high + have - foamSinks( have ) + 0.5 * size + over, xz.y, 0.0 );
  vec2 runs = k.crest.zw * k.wave.y * mix( ${FOAM_SPRAY.forward[0].toFixed(2)}, ${FOAM_SPRAY.forward[1].toFixed(2)}, c.x ) + vec2( k.crest.w, - k.crest.z ) * ( c.y - 0.5 ) * 0.3 * k.wave.y;
  size = ( floor( min( size, 0.9 ) * 7919.0 ) + 0.1 + 0.8 * k.d.z ) / 7919.0;
  nextMove = vec4( runs.x, rises, runs.y, ( mist ? 4.0 : 3.0 ) + size );
  nextOver = have + 0.5 * size + over;
}

/** Maybe a piece is born where an empty place looks: \`have\` m of foam lie there, and the front asks for \`wish\`. */
void fill( Look k, uint name, vec2 xz, float high, float have, float wish, float lump ) {
  // Towards the end of the grid the pieces without a past take over.
  float lacks = ( 1.0 - smoothstep( ${FOAM_FAR_FROM}.0, ${FOAM_FAR_FROM + 20}.0, foamAway( xz ) ) ) * wish - have;
  if ( lacks <= 0.0 ) return;
  float far = distance( eye.xyz, vec3( xz.x, high, xz.y ) );
  vec2 none = emptyPlaces;
  float empty = none.x;
  float small = foamGrain( far, none.y );
  vec4 b = foamDice4( name, uint( tick ), 2u );
  vec4 c = foamDice4( name, uint( tick ), 3u );
  // At the crest on top; lower down inside the pile, so that nothing pops up.
  float lies = b.z < 1.0 - smoothstep( 0.15, 0.45, k.r ) ? mix( 0.6, 1.0, b.w ) : 0.6 * b.w;
  // What shows is small; the few large ones that hold most of a thick mass lie under it.
  float deep = smoothstep( hides.x, hides.y, have * ( 1.0 - lies ) * least / foamGrainAt( far ) );
  float large = min( 0.9, mix( foamShows( name ) * small, max( min( largest * k.thick, most ), 1.3 * skin * small ), deep ) );
  small = min( small * mix( 1.0, skin, deep ), 0.75 * large );
  float p = 1.0 / ( small * small ), q = 1.0 / ( large * large );
  // The foam a piece stands for, on average, when every doubling of the size covers the same area.
  float each = ${(4.18879 / 8 / FOAM_PACKED).toFixed(5)} * ( large - small ) * 2.0 / ( p - q );
  float area = k.wave.x / k.share * ${(UNTO - FROM).toFixed(2)} * k.long_ * k.lies.z;
  float chance = lacks / fillTime * step_ / each * area / max( 1.0, empty ) / ( 1.0 - SPRAY_LOOKS );
  if ( k.a.w >= chance ) return;

  float size = 1.0 / sqrt( p - b.x * ( p - q ) );
  // Large ones roll with the mass: one that flies alone is a snowball.
  bool flies = b.y < thrown * ( 1.0 - deep );
  float kind = c.w < 0.07 ? 2.0 : size < 1.4 * small ? 1.0 : 0.0;
  float pace = k.wave.y;
  nextPlace = vec4( xz.x, high + have * lies - foamSinks( have ) + 0.2 * size, xz.y, 0.0 );
  nextOver = have * lies + 0.2 * size;
  // By its lump, and only a little by itself: what is born together goes on together.
  float own_ = clamp( mix( 0.5 + 0.5 * lump, c.x, alone ), 0.0, 1.0 );
  vec2 runs = k.crest.zw * pace * mix( forward.x, forward.y, own_ ) + vec2( k.crest.w, - k.crest.z ) * ( c.y - 0.5 ) * k.mass.w * alone;
  nextMove = vec4( runs.x, pace * ( flies ? mix( thrownUp.x, thrownUp.y, clamp( 0.15 + 0.2 * mix( 0.5, c.z, alone ) + 0.6 * lump, 0.0, 1.0 ) ) : mix( up_.x, up_.y, c.z ) ), runs.y, kind + size );
}

void main() {
  ivec2 slot = ivec2( gl_FragCoord.xy );
  vec4 place = texelFetch( foamPlace, slot, 0 );
  vec4 move = texelFetch( foamMove, slot, 0 );
  nextPlace = place;
  nextMove = move;
  nextOver = - 1000.0;
  if ( slot.y >= ${FOAM_LIVE_HEIGHT - FOAM_FAR_PLACES / FOAM_LIVE_WIDTH} ) { far( slot ); return; }
  uint name = uint( slot.y * ${FOAM_LIVE_WIDTH} + slot.x );
  // An empty place looks at one spot of the fronts, and maybe a piece is born there.
  bool lives = place.w >= 0.0;
  Look look;
  if ( ! lives ) {
    if ( slot.y < ${FOAM_THROWN_PLACES / FOAM_LIVE_WIDTH} || slot.y >= openTo ) return;
    nextPlace = vec4( 0.0, 0.0, 0.0, - 1.0 );
    nextMove = vec4( 0.0 );
    if ( ! foamLook( slot, name, look, place.xz ) ) return;
  }
  float kind = foamKind( move );
  float radius = foamRadius( move );
  vec3 v = move.xyz;

  vec2 cell;
  int level = foamPileLevel( place.xz, cell );
  // Outside the grid nothing is counted: a place there would never be full.
  if ( ! lives && level == ${FOAM_PILE_LEVELS} ) return;
  vec4 map = vec4( 0.0 ), going = vec4( 0.0 ), rows = vec4( 0.0 ), push = vec4( 0.0 ), pile = vec4( 0.0 );
  float have = 0.0;
  if ( level < ${FOAM_PILE_LEVELS} ) {
    vec2 at = ( foamPileTile( level ) + cell ) / ( 2.0 * ${FOAM_PILE_CELLS}.0 );
    if ( lives ) {
      map = textureLod( foamMap, at, 0.0 );
      going = textureLod( foamGoing, at, 0.0 );
    }
    if ( ! lives || map.w > 1e-3 ) {
      pile = textureLod( foamPile, at, 0.0 );
      have = dot( pile, vec4( 1.0 ) );
    }
  }
  if ( ! lives && look.sprays && have < 0.05 ) return;
  vec2 slope;
  vec4 water = foamWaterAt( place.xz, slope );
  float bed = foamBedAt( place.xz );
  if ( ! lives && water.x - bed < 0.03 ) return;
  vec3 up = normalize( vec3( - slope.x, 1.0, - slope.y ) );

  // Its front, if it has one: how far ahead of the crest it is, and whether the front still drives the foam there.
  // The water in the foam is in the sea's height already: the pile floats that much deeper.
  float floats = water.x - foamSinks( have ), over = place.y - floats;
  if ( lives && level < ${FOAM_PILE_LEVELS} ) {
    float row = foamRow( over / foamLayerOf( map ) );
    if ( row < 8.0 ) {
      rows = foamRowsRead( foamRows, level, cell, row );
      push = foamRowsRead( foamPush, level, cell, row );
    }
  }
  // 0 when it only touches the water, 1 when it is wholly under.
  float sunk = clamp( ( radius - over ) / ( 2.0 * radius ), 0.0, 1.0 );
  float drives = 0.0, under = 0.0;
  if ( map.w > 1e-3 ) {
    under = foamPileUnder( pile, foamLayerOf( map ), over );
    going /= map.w;
    float s = map.x / max( 1e-3, map.z );
    drives = smoothstep( - 0.45, - 0.05, s ) * ( 1.0 - smoothstep( 1.1, 1.6, s ) );
  }
  // Flies free, with air and no foam under it: soon torn. Foam that lies fills some 0.6 of its height. Its life begins anew, with its picture whole.
  if ( lives && kind < 2.5 && over > 1.6 * under + frees && ( slot.y < ${FIRST_ROW} || fract( move.w ) > skin * foamGrain( distance( eye.xyz, place.xyz ), emptyPlaces.y ) )
    && foamDice4( name, uint( tick ), 6u ).x < 1.0 - exp( - step_ / bursts ) ) {
    kind = 3.0;
    move.w = 3.0 + fract( move.w );
    place.w = 0.12;
  }
  // A drop has no neighbours: the foam neither holds nor pushes it.
  if ( kind > 2.5 ) { rows = vec4( 0.0 ); push = vec4( 0.0 ); }
  float full = rows.w;
  vec3 mean = full > 0.001 ? rows.xyz / full : v;

  // Foam the front no longer drives drifts with the water, and is soon gone; what flies has its own time.
  float ages = mix( rolls * slope_ / 0.3, spent, ( 1.0 - drives ) * step( 0.01, sunk ) );
  // The pile's mean top over the water, m, and whether it has one here.
  float wide = max( 0.1, lumpSize * ( lives ? going.w : look.own.z ) ), lump = 0.0, laid = 0.0, surface = 0.0, wish = 0.0;
  vec2 humps = vec2( 0.0 );
  vec2 way = lives ? normalize( going.xy + 1e-5 ) : look.crest.zw;
  float metres = ! lives ? look.r * look.long_ : map.w > 1e-3 ? map.x / map.w : 0.0;
  vec2 inFront = foamInFront( place.xz, way, metres );
  if ( ! lives || ( drives > 0.01 && going.w > 0.01 && kind < 2.5 ) ) {
    lump = foamLumps( inFront, wide, lumpLife );
    if ( lives || ! look.sprays ) {
      float r = lives ? map.x / max( 1e-3, map.z ) : look.r;
      float high = lives ? going.w / 0.3 : look.wave.z, deep = lives ? map.y / map.w : look.thick, length_ = lives ? map.z / map.w : look.long_;
      humps = foamHumps( place.xz, way, r, lives ? humpWide * going.w / 0.3 : humpWide * high, deep, length_, lives ? length( going.xy ) : look.wave.y );
      // The water ahead lies as much lower as the front falls to its toe.
      wish = foamWish( place.xz, way, r, deep, high, lump, humps.x, foamSmear( foamPileFrom[ level ].z, length_ * ( lives ? up.y : look.lies.z ) ), foamStrays( lives ? water.x - bed - max( 0.0, 1.0 - r ) * going.w / 0.3 : look.wave.w, length_ ), ! lives, laid );
      // Only where a front carries it: what trails behind the crest or runs ahead of the toe lies as it lies.
      surface = drives * smoothstep( ${FROM.toFixed(2)}, 0.0, r ) * ( 1.0 - smoothstep( 0.9, 1.0, r ) );
      // What lies there beyond what the front can carry there is left behind: else every spot keeps its highest moment, and all is level.
      ages += drives * runsOff * clamp( have / max( wish, 0.02 ) - 1.2, 0.0, 2.0 );
    }
  }
  if ( ! lives ) {
    if ( look.sprays ) sprays( look, name, place.xz, water.x, have, lump ); else fill( look, name, place.xz, water.x, have, wish, lump );
    return;
  }
  // Far away the mass is fewer and larger pieces, and a large one lives longer (foamLife). The foam must not: what a front
  // leaves behind has to be gone as soon there as near the eye.
  if ( kind < 2.5 ) ages *= sqrt( foamGrainAt( distance( eye.xyz, place.xyz ) ) / least );
  // When the ring gets full, what lies outside the fronts goes first: many small pieces with hardly any foam in them.
  if ( kind < 2.5 ) ages *= 1.0 + 4.0 * ( 1.0 - drives ) * foamTight( emptyPlaces.y );
  // Spray that falls back into the foam or the water is gone.
  float age = place.w + step_ * ( kind > 2.5 ? 1.0 + 8.0 * step( over, have ) * step( move.y, 0.0 ) : ages );
  // A row that is closed empties in time.
  if ( slot.y >= openTo ) age += step_ * foamLife( move ) / ${FOAM_CLOSING.toFixed(1)};
  // What the water leaves on the sand dries up in a moment.
  age += step_ * 5.0 * ( 1.0 - smoothstep( 0.005, 0.04, water.x - bed ) ) * step( place.y, bed + 2.0 * radius );
  if ( age > foamLife( move ) ) { nextPlace.w = - 1.0; return; }

  vec3 force = vec3( 0.0, - 9.81, 0.0 );
  // The water carries it, square to its own face.
  force += up * 9.81 * lift * sunk;
  // What stands above the pile's mean top has nothing under it that holds it up: it falls back like a thrown piece.
  float below = laid - over;
  push.y -= surface * max( 0.0, push.y ) * ( 1.0 - clamp( 0.5 + below / ( 2.0 * radius ), 0.0, 1.0 ) );
  // The rows lean with the water: a push up their height is a push up the water's own slope, too.
  force += vec3( spreads * push.x - slope.x * push.y, push.y, spreads * push.z - slope.y * push.y );

  // What takes it along, each with its own speed and its own rate.
  float drag = slope_ / 0.3;
  float grip = min( 60.0, 2.0 * drag * sunk / ( waterTime * radius / 0.05 ) );
  vec3 current = vec3( water.z, water.y + dot( slope, water.zw ), water.w );
  float rates = grip;
  vec3 pulls = grip * current;
  // It holds less at the toe: there the mass crumbles, else a tongue slides out of it like a pillow.
  float ahead = map.w > 1e-3 ? map.x / max( 1e-3, map.z ) : 0.0;
  float close = clamp( 1.5 * full, 0.0, 1.0 ) / mix( pullTime, max( pullTime, 0.16 ), crumbles * smoothstep( 0.55, 0.95, ahead ) );
  vec3 whirl = vec3( 0.0 );
  // Where no foam lies round it no eddy moves it (\`pulls\`).
  if ( full > 0.0 && drives > 0.01 && going.w > 0.01 ) {
    float size = max( 0.1, eddySize * going.w );
    whirl = vec3( 1.0, eddyUp, 1.0 ) * drives * eddy * going.z * eddies( vec3( inFront.x, place.y, inFront.y ), 0.2 * going.xy, size );
    // The pile's top blocks them: none goes through it, and an eddy as large as \`size\` is whole again half its size below (LAWS.md, "Heads").
    // Both ways: with the way up alone taken off, what is left would press the pile down out of nothing.
    whirl.y *= 1.0 - surface * ( 1.0 - sin( 1.5708 * clamp( below / ( 0.5 * size ), 0.0, 1.0 ) ) );
    float by = 0.15 * wide;
    // Drawn together at the water, it goes apart again at the top: a lump is a head, not a chimney.
    float turns = clamp( ( heads - over * map.w / max( 0.02, map.y ) ) / 0.8, - 1.0, 1.0 );
    whirl.xz += turns * drives * gather * going.z * wide / ( 2.0 * by ) * vec2(
      foamLumps( foamInFront( place.xz + vec2( by, 0.0 ), way, metres + by * way.x ), wide, lumpLife ) - foamLumps( foamInFront( place.xz - vec2( by, 0.0 ), way, metres - by * way.x ), wide, lumpLife ),
      foamLumps( foamInFront( place.xz + vec2( 0.0, by ), way, metres + by * way.y ), wide, lumpLife ) - foamLumps( foamInFront( place.xz - vec2( 0.0, by ), way, metres - by * way.y ), wide, lumpLife ) );
  }
  if ( drives * layered > 0.01 && close > 0.0 ) {
    // The front keeps the foam sheared: what lies on top of it runs ahead of the wave, what lies under it is held back.
    mean.xz = mix( mean.xz, going.xy * ( 1.0 + drag * ( mix( bottom, top + tips * min( 1.0, humps.y ) * smoothstep( 0.4, 0.9, under / max( have, 0.02 ) ), min( 1.0, under / max( have, 0.02 ) / slides ) ) - 1.0 ) * up.y ), drives * layered );
  }
  rates += close;
  // The eddies push as hard however firmly a piece holds to its neighbours: that only says how far it strays from them.
  pulls += close * mean + clamp( 1.5 * full, 0.0, 1.0 ) / 0.16 * whirl;
  float airTime = kind < 0.5 ? 1.0 : kind < 1.5 ? 0.7 : kind < 2.5 ? 0.5 : kind == 4.0 ? 0.08 : 0.8;
  float free = ( 1.0 - clamp( full, 0.0, 1.0 ) ) * ( 1.0 - sunk ) / airTime;
  rates += free;
  pulls += free * vec3( wind.x, kind == 4.0 ? - 0.2 : 0.0, wind.y );
  v = ( v + step_ * ( force + pulls ) ) / ( 1.0 + step_ * rates );

  // What runs into the water's face is slowed, more the deeper it is in.
  float into = dot( v - vec3( 0.0, water.y, 0.0 ), up );
  if ( into < 0.0 ) v -= up * into * min( 1.0, 2.0 * sunk ) * ( 1.0 - exp( - step_ * 25.0 ) );

  float fast = length( v );
  if ( fast > 25.0 ) v *= 25.0 / fast;
  nextPlace = vec4( place.xyz + step_ * v, age );
  // The surfer and the board stand in it: it goes round them.
  for ( int k = 0; k < 4; k += 2 ) {
    float thick = foamBody[ k ].w + radius;
    if ( foamBody[ k ].w <= 0.0 ) continue;
    vec3 along = foamBody[ k + 1 ].xyz - foamBody[ k ].xyz;
    vec3 from = nextPlace.xyz - foamBody[ k ].xyz;
    vec3 off = from - along * clamp( dot( from, along ) / max( 1e-4, dot( along, along ) ), 0.0, 1.0 );
    float away = length( off );
    if ( away >= thick ) continue;
    off = away > 1e-3 ? off / away : up;
    nextPlace.xyz += off * min( thick - away, 0.12 );
    v -= off * min( 0.0, dot( v, off ) );
  }
  // Nothing goes into the sand; what touches it stops soon.
  if ( nextPlace.y < bed + 0.4 * radius ) {
    nextPlace.y = bed + 0.4 * radius;
    v = vec3( v.x, max( 0.0, v.y ), v.z ) * exp( - step_ * 6.0 );
  }
  // What comes to the light breaks up into small ones; the births fill up what is lost.
  float size = fract( move.w );
  if ( kind < 2.5 ) {
    float far = distance( eye.xyz, place.xyz );
    float small = foamGrain( far, emptyPlaces.y );
    float shows = small * foamShows( name );
    float less = max( 0.0, size - shows ) * ( 1.0 - smoothstep( open.x, open.y, ( have - under ) * least / foamGrainAt( far ) ) ) * ( 1.0 - exp( - step_ / breaks ) );
    // In whole parts of 7919, so that its own chance (\`foamChance\`), and with it its picture, stays what it is.
    size -= floor( less * 7919.0 + 0.5 ) / 7919.0;
    // A small one lives shorter (foamLife): it has used up the same share of its life as before.
    nextPlace.w *= sqrt( size / max( 1e-3, fract( move.w ) ) );
  }
  nextMove = vec4( v, kind + size );
  nextOver = nextPlace.y - floats - step_ * ( water.y + dot( slope, v.xz ) );
}
`;

/**
 * The ring is drawn in strips of rows: first the ones in use, then the one of the far fronts. Each strip counts the empty places in itself,
 * one in eight looked at and others each step, and takes the others for alike: that costs a few looks and no picture of its own.
 */
const MOTION_VERTEX = /* glsl */ `
uniform sampler2D foamPlace;
uniform int tick, openTo, filled;
out vec2 emptyPlaces;
void main() {
  int strip = gl_VertexID / 6, corner = gl_VertexID - 6 * strip;
  int row = strip * ${FOAM_STRIP};
  if ( row >= filled ) row += ${FAR_ROW} - filled;
  int open = openTo - ${FIRST_ROW};
  // What was thrown has no births of its own, but it too has to know how full the ring is.
  int from = row < ${FIRST_ROW} ? ${FIRST_ROW} + row % max( ${FOAM_STRIP}, open ) : row;
  float n = 0.0;
  if ( open > 0 && row < ${FAR_ROW} ) for ( int j = 0; j < ${FOAM_STRIP}; j += 2 ) for ( int i = 0; i < ${FOAM_LIVE_WIDTH}; i += 4 )
    if ( texelFetch( foamPlace, ivec2( i + ( ( tick + j / 2 ) & 3 ), from + j + ( ( tick >> 2 ) & 1 ) ), 0 ).w < 0.0 ) n += 8.0;
  n *= float( open ) / ${FOAM_STRIP}.0;
  emptyPlaces = vec2( n, n + float( ( ${FAR_ROW} - openTo ) * ${FOAM_LIVE_WIDTH} ) );
  vec2 side = vec2( corner == 1 || corner == 2 || corner == 4 ? 1.0 : 0.0, corner == 2 || corner == 4 || corner == 5 ? 1.0 : 0.0 );
  gl_Position = vec4( side.x * 2.0 - 1.0, ( float( row ) + side.y * ${FOAM_STRIP}.0 ) / ${FOAM_LIVE_HEIGHT}.0 * 2.0 - 1.0, 0.0, 1.0 );
}
`;

/** The live foam: what is thrown goes in as rows, the mass fills itself up, and every piece moves by one step. The look reads `state.uniforms` and `pile.uniforms`. */
export class FoamMotion {
  readonly state = new FoamState();
  readonly pile: FoamPile;
  readonly forces: FoamForces = { ...FOAM_FORCES };
  readonly filling: FoamFilling = { ...FOAM_FILLING };
  readonly wind = new Vector2();
  private readonly chance = foamChancePicture();
  private readonly eddies = new FoamEddies();
  /** How many of the smallest pieces the fronts' foam would make now (`frontsNeed`). */
  needs = 0;
  /** The rows of the ring in use: thrown and mass below `filled`; the pieces of the far fronts have their own at the end. */
  readonly rows = new FoamRows(FIRST_ROW, FAR_ROW, FOAM_LIVE_WIDTH, OPEN_LEAST);
  /** Steps for which the far fronts' rows still have to be drawn, seconds since a piece was thrown, whether the last step counted, and whether there was no foam at all. */
  private farSteps = 0;
  private thrownFor = Infinity;
  private counted = false;
  idle = true;
  /** The surfer's body and the board, each from one end (with its thickness, m; 0 when nobody is there) to the other. */
  readonly body = Array.from({ length: 4 }, () => new Vector4());
  private readonly eye = new Vector4();
  /** Where the last step was seen from. */
  get from(): Readonly<Vector4> { return this.eye; }
  private readonly pass: FoamPass;
  /** The same for a step of 1/30 s (`foamLong.ts`), once somebody asked for it. */
  private long?: FoamPass;
  private readonly far = new DataTexture(new Float32Array(FOAM_FAR_CELLS * FOAM_FAR_BEHIND), FOAM_FAR_CELLS, FOAM_FAR_BEHIND, RedFormat, FloatType);
  private readonly picks = new DataTexture(new Float32Array(2 * FOAM_PICKS), FOAM_PICKS, 1, RGFormat, FloatType);
  private steps = 0;

  /** `pileTwo`: `?foamPile=two`, the pile worked out over two steps (`FoamPile`). */
  constructor(sea: FoamWaterUniforms, private readonly front: FoamFrontUniforms, pileTwo = false) {
    Object.defineProperty(this.forces, 'slope', { enumerable: true, get: () => FOAM_LAWS.slope, set: (slope: number) => { (FOAM_LAWS as { slope: number }).slope = slope; } });
    this.pile = new FoamPile(this.state, sea, front, pileTwo);
    const uniforms: Record<string, IUniform> = {
      ...this.state.uniforms, ...this.pile.uniforms, ...this.pile.waterUniforms, waterBed: sea.waterBed ?? { value: null }, ...this.pile.inner, foamFront: front.foamFront, foamFrontRows: front.foamFrontRows,
      filled: { value: 0 }, foamChanceMap: { value: this.chance }, foamEddies: { value: this.eddies.picture }, openTo: { value: 0 }, foamPicks: { value: this.picks }, foamFar: { value: this.far }, step_: { value: FOAM_STEP }, tick: { value: 0 }, time: { value: 0 }, wind: { value: this.wind }, eye: { value: this.eye }, foamBody: { value: this.body },
      sprayUp: { value: new Vector2() }, forward: { value: new Vector2() }, up_: { value: new Vector2() }, thrownUp: { value: new Vector2() }, open: { value: new Vector2() }, hides: { value: new Vector2() },
    };
    for (const name of ['slope_', ...Object.keys(this.forces).filter((key) => key !== 'slope'), 'fillTime', 'thrown', 'alone', 'gusts', 'humpWide', 'humpLife', 'humpSmall', 'surges', 'amount', 'lumps', 'runsOff', 'fingers', 'spray', 'least', 'leastFar', 'skin', 'breaks', 'frees', 'bursts', 'sinks', 'largest', 'most']) uniforms[name] = { value: 0 };
    uniforms.along = this.pile.along;
    if (pileTwo) Object.assign(uniforms, { foamPileOlder: this.pile.older, foamOverAhead: this.pile.overAhead });
    this.pass = new FoamPass(uniforms, pileTwo ? motionOlder(MOTION_FRAGMENT) : MOTION_FRAGMENT, { vertex: MOTION_VERTEX, triangles: true });
  }

  /** Make the programs of the long step, too, so that the next step draws with both once and no later one waits for them. */
  readyLong(): void {
    const { uniforms } = this.pass;
    this.long ??= new FoamPass({ ...uniforms, step_: { value: FOAM_STEP } }, longMotion(MOTION_FRAGMENT, FOAM_PILE_LEVELS, uniforms.steepHead !== undefined), { vertex: MOTION_VERTEX, triangles: true });
    this.pile.readyLong();
  }
  private drawnBoth = false;

  /**
   * One step of the pieces, up to `time` seconds into the sea: its fronts in `foamFront`, the `count` rows of thrown foam born
   * in it, and the eye. `middle`: the place the grid stands round, the eye's own unless given. `fresh`: the seconds the sea's
   * textures went on since they were last looked at, 0 when there is no such last look, 'same' when they still are. `lag`: how long after this step that state of the sea is.
   * `long`: one step for so many of 1/60 s, two at most, with the programs of `foamLong.ts`; those thrown in the second of them come in as `bornHalfWay` leaves them.
   */
  step(renderer: WebGLRenderer, time: number, thrown: Float32Array, count: number, eye: { x: number; y: number; z: number; w?: number }, { middle = eye, fresh = FOAM_STEP, lag = 0, long = 0 }: { middle?: { x: number; z: number }; fresh?: number | 'same'; lag?: number; long?: number } = {}): void {
    const { uniforms } = this.pass;
    const seconds = long > 0 ? long * FOAM_STEP : FOAM_STEP, half = long > 0 ? seconds / 2 : 0;
    if (long > 0) this.readyLong();
    if (this.long) this.long.uniforms.step_.value = half || FOAM_STEP;
    for (const [name, value] of [...Object.entries(this.forces), ...Object.entries(this.filling)] as [string, number | [number, number]][]) {
      if (typeof value === 'number') uniforms[name === 'slope' ? 'slope_' : name].value = value;
      else (uniforms[name === 'up' ? 'up_' : name].value as Vector2).set(...value);
    }
    this.pile.stiff.w = this.forces.full;
    // The noise and the eddies read the time in single precision: it starts again every hour or so.
    uniforms.time.value = time % 4096;
    // A long step's looks go through the ring's places one after the other, too.
    uniforms.tick.value = Math.round(time / (long > 1 ? 2 * FOAM_STEP : FOAM_STEP)) % 0x7fffffff;
    const wide = eye.w ?? 1;
    this.eye.set(eye.x, eye.y, eye.z, wide);
    const { least, leastFar } = this.filling;
    const fronts = (this.front.foamFront.value as DataTexture | null)?.image.data as Float32Array | undefined;
    // The same grain as the program's, but for the ring's own.
    const grain = (distance: number) => { const far = distance * wide; const t = Math.min(1, Math.max(0, (far - 12) / 28)); return Math.max(least, leastFar * far * (1 + 0.5 * t * t * (3 - 2 * t))); };
    // A chance ends at 1: in a full ring a far front has so few looks that one long step would bear a third less than two short ones. So it gets as many looks as in two, from 80 m on; near the eye that costs less than a look in a hundred.
    const looks = long > 1 ? (distance: number) => grain(distance) / Math.cbrt(1 + Math.min(1, Math.max(0, (distance * wide - 40) / 40))) : grain;
    pickFronts(fronts ?? [], fronts ? this.front.foamFrontRows.value : 0, eye, looks, this.picks.image.data as Float32Array, (this.steps * 0.6180339887) % 1);
    this.picks.needsUpdate = true;
    this.needs = fronts ? frontsNeed(fronts, this.front.foamFrontRows.value, eye, grain, middle, FOAM_FAR_FROM + 20) : 0;
    this.rows.take(this.needs, seconds);
    uniforms.openTo.value = this.rows.open;
    uniforms.filled.value = this.rows.filled;
    this.eddies.at(uniforms.time.value as number, this.forces.eddyLife, this.forces.eddySize, this.forces.eddyFine);
    // Both pictures of the ring lose the last of them.
    this.farSteps = pickFar(fronts ?? [], fronts ? this.front.foamFrontRows.value : 0, middle, FOAM_FAR_FROM - 4, this.far.image.data as Float32Array) > 0 ? 3 : Math.max(0, this.farSteps - 1);
    this.far.needsUpdate = true;
    this.thrownFor = count > 0 ? 0 : this.thrownFor + seconds;
    // Without foam near the eye nothing is counted: only what was thrown moves. Without any foam nothing runs at all.
    const near = this.rows.filled > FIRST_ROW, was = this.idle;
    this.idle = !near && this.farSteps === 0 && this.thrownFor > THROWN_LASTS;
    this.steps += 1;
    if (this.idle) {
      if (!was) foamPasses(renderer, () => this.state.clear(renderer));
      return;
    }
    foamPasses(renderer, () => {
      // After a pause there is no last height of the sea to tell its rise by.
      if (was) this.pile.takeWater(renderer, 0);
      else if (fresh !== 'same') this.pile.takeWater(renderer, fresh);
      this.pile.waterUniforms.foamWaterLag.value = lag;
      this.state.bear(renderer, thrown, count);
      if (long > 0 && count > FOAM_BIRTH_MOST) this.state.bear(renderer, thrown.subarray(FOAM_BIRTH_MOST * FOAM_BIRTH_STRIDE), count - FOAM_BIRTH_MOST);
      // The first count after none or after a pause, and the last one, that empties the pictures, are worked out at once.
      if (was || near !== this.counted) this.pile.startAnew();
      // Once more after the last of it, so that the pictures are empty.
      if (near || this.counted) this.pile.count(renderer, middle.x, middle.z, this.rows.filled * FOAM_LIVE_WIDTH, half, this.long !== undefined && !this.drawnBoth);
      this.counted = near;
      const points = 6 * (this.rows.filled / FOAM_STRIP + (this.farSteps > 0 ? 1 : 0));
      // Once with the other one, too: its picture is wiped at once.
      if (this.long && !this.drawnBoth) { (long > 0 ? this.pass : this.long).draw(renderer, this.state.target, { points }); this.drawnBoth = near; }
      this.state.wipe(renderer);
      (long > 0 ? this.long! : this.pass).draw(renderer, this.state.target, { points });
      this.state.swap();
    });
  }

  /** Runs every pass once, those too that wait for a wave to break or for thrown foam, so that their programs are there (`ReadyPrograms`). Nothing of it stays. */
  rehearse(renderer: WebGLRenderer): void {
    const { state, pile } = this;
    foamPasses(renderer, () => {
      state.bear(renderer, new Float32Array(FOAM_BIRTH_STRIDE), 1);
      pile.takeWater(renderer, 0);
      pile.count(renderer, 0, 0, FOAM_LIVE_WIDTH, 0, this.long !== undefined);
      this.pass.draw(renderer, state.target, { points: 6 });
      this.long?.draw(renderer, state.target, { points: 6 });
      this.drawnBoth = this.long !== undefined;
      state.swap();
    });
    this.clear(renderer);
  }

  /** Another sea: no piece of the last one stays. */
  clear(renderer: WebGLRenderer): void {
    foamPasses(renderer, () => this.state.clear(renderer));
    this.steps = 0;
    this.rows.clear();
    this.farSteps = 0;
    this.thrownFor = Infinity;
    this.idle = true;
    this.pile.startAnew();
  }

  get parts(): { passes: Record<string, FoamPass>; targets: Record<string, unknown> } {
    return { passes: { ...this.pile.parts.passes, motion: this.pass, ...(this.long ? { motionLong: this.long } : {}) }, targets: { ...this.pile.parts.targets, motion: this.state.target } };
  }

  dispose(): void {
    this.state.dispose();
    this.pile.dispose();
    this.long?.dispose();
    for (const thing of [this.pass, this.picks, this.far, this.chance, this.eddies.picture]) thing.dispose();
  }
}
