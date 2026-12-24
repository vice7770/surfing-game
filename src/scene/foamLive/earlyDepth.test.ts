import { describe, expect, it } from 'vitest';
import { EARLY_DEPTH, earlyDepth } from './earlyDepth';

/** A context that notes the texts it is given, with `shaderSource` on its prototype as in a browser. */
class Context {
  readonly texts: string[] = [];
  constructor(private readonly can: boolean) {}
  getExtension(name: string): object | null { return this.can && name === 'EXT_conservative_depth' ? {} : null; }
  shaderSource(_: unknown, text: string): void { this.texts.push(text); }
}
const as = (context: Context) => context as unknown as WebGL2RenderingContext;

describe('the early depth test', () => {
  it('switches the extension on in the one program that wants it, right after its version, and is gone again', () => {
    const context = new Context(true), gl = as(context);
    expect(earlyDepth(gl)).toBe(true);
    const other = '#version 300 es\nvoid main() {}', ours = `#version 300 es\n#define varying in\n${EARLY_DEPTH}\nvoid main() {}`;
    gl.shaderSource({}, other);
    gl.shaderSource({}, ours);
    expect(Object.hasOwn(context, 'shaderSource')).toBe(false);
    gl.shaderSource({}, other);
    expect(context.texts[0]).toBe(other);
    expect(context.texts[1].split('\n').slice(0, 3)).toEqual(['#version 300 es', '#extension GL_EXT_conservative_depth : require', '#define varying in']);
    expect(context.texts[2]).toBe(other);
  });

  it('leaves another\'s own hook in place', () => {
    const context = new Context(true), gl = as(context), seen: string[] = [];
    const hook = (_: unknown, text: string) => { seen.push(text); };
    (gl as { shaderSource: unknown }).shaderSource = hook;
    earlyDepth(gl);
    gl.shaderSource({}, `#version 300 es\n${EARLY_DEPTH}`);
    expect(gl.shaderSource).toBe(hook);
    expect(seen[0]).toContain('GL_EXT_conservative_depth');
  });

  it('changes nothing on a card that can\'t, or without one', () => {
    const context = new Context(false);
    expect(earlyDepth(as(context))).toBe(false);
    expect(Object.hasOwn(context, 'shaderSource')).toBe(false);
    expect(earlyDepth(undefined)).toBe(false);
  });
});
