import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain script of the development tools, without types
import { translateProgram } from './glsl-to-wgsl.js';
// @ts-expect-error the same
import { CASES, REFUSED, pointText, vertexText } from './rules.js';

type Case = { name: string; rules: string[]; main: string; head?: string };
const rulesOf = (c: Case) => { const { stats } = translateProgram(vertexText(c), pointText(c)); return Object.keys({ ...stats.vertex.rules, ...stats.fragment.rules }); };

describe('the translator from GLSL to WGSL', () => {
  it.each((CASES as Case[]).map((c) => [c.name, c] as const))('%s', (_, c) => { expect(rulesOf(c)).toEqual(expect.arrayContaining(c.rules)); });
  it('has a case for every rule it knows', () => {
    const source = readFileSync(new URL('./glsl-to-wgsl.js', import.meta.url), 'utf8'), known = new Set([...source.matchAll(/this\.rule\((['`])(.+?)\1/g)].map((m) => m[2]!)), tried = new Set((CASES as Case[]).flatMap((c) => c.rules)); known.delete('spelling');
    expect([...known].filter((r) => !tried.has(r))).toEqual([]);
  });
  it.each(REFUSED as [string, string, string, RegExp][])('stops at %s', (_, head, main, says) => { expect(() => translateProgram(vertexText({ give: ['out float corner;', ''] }), pointText({ head, main }))).toThrow(says); });
  it('stops at points of a size: a card draws them one point wide', () => { const c = (CASES as Case[])[0]!; expect(() => translateProgram(vertexText(c).replace('gl_Position =', 'gl_PointSize = 2.0; gl_Position ='), pointText(c))).toThrow(/gl_PointSize is not known/); });
  it('names the line it stops at', () => { expect(() => translateProgram(vertexText({}), pointText({ main: 'o = vec4( 1.0 );\n\no = nothing;' }))).toThrow(/line 10/); });
  it('gives the same bytes each time', () => { const c = (CASES as Case[])[0]; for (const upright of [false, true]) { const one = () => { const r = translateProgram(vertexText(c), pointText(c!), { upright }); return JSON.stringify([r.vertex, r.fragment, r.uniforms, r.textures]); }; expect(one()).toBe(one()); } });
});
