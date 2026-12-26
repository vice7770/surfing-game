import { devParam } from '../../devTools';

/**
 * `?lightThrift=<ways>`, off by default: cheaper ways to draw the Canyon's big-wave light on Medium (`?mediumLight=on`), each by itself
 * or together (`all`), so that each can be priced and looked at alone (docs/research/medium-ocean-2026-12-26). They act on
 * Medium's sea only: with the rich sea (High, Ultra) the programs are the light's own, letter for letter.
 *
 * - `filter`: the ripple map is read twice along a flat view in place of eight times.
 */
export const THRIFT_WAYS = ['filter'] as const;
export type ThriftWay = (typeof THRIFT_WAYS)[number];

/** The ways an address names, in `THRIFT_WAYS`' order; none without the switch, all with `all`. */
export function lightThriftSwitch(search?: string): readonly ThriftWay[] {
  const named = (devParam('lightThrift', search) ?? '').toLowerCase().split(/[\s,-]+/);
  return named.includes('all') ? THRIFT_WAYS : THRIFT_WAYS.filter((way) => named.includes(way));
}

/** The part of a program's key that tells the ways that change its text (`filter` is a value of the map itself). */
export function thriftKey(ways: readonly ThriftWay[]): string {
  const written = ways.filter((way) => way !== 'filter');
  return written.length ? `-thrift-${written.join('-')}` : '';
}

/** How many readings along a flat view the map's filter takes, with `filter` and without. */
export const THRIFT_ANISOTROPY = 2;
export const MOOD_ANISOTROPY = 8;

type Texts = { vertexShader: string; fragmentShader: string };

/** The ways on a program that carries the light, after `moodRewrite`; the far sea has no corners. */
export function thriftRewrite(shader: Texts, part: 'tank' | 'far', ways: readonly ThriftWay[]): void {
  void shader; void part; void ways;
}
