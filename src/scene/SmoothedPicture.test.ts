import { PerspectiveCamera, Scene, SRGBColorSpace, type Vector2, type WebGLRenderer, type WebGLRenderTarget } from 'three';
import { describe, expect, it } from 'vitest';
import { SmoothedPicture } from './SmoothedPicture';

function stub(width: number, height: number) {
  let target: WebGLRenderTarget | null = null;
  const drawn: { object: unknown; target: WebGLRenderTarget | null }[] = [];
  const renderer = {
    capabilities: { maxSamples: 4 },
    getDrawingBufferSize: (out: Vector2) => out.set(width, height),
    setRenderTarget: (next: WebGLRenderTarget | null) => { target = next; },
    render: (object: unknown) => { drawn.push({ object, target }); },
  };
  return { renderer: renderer as unknown as WebGLRenderer, drawn, resize: (w: number, h: number) => { width = w; height = h; } };
}

describe('the picture smoothed in a target of its own', () => {
  it('draws the scene with so many samples as the screen shows it, then lays a copy on the canvas', () => {
    const picture = new SmoothedPicture();
    const { renderer, drawn, resize } = stub(1440, 810);
    const scene = new Scene();
    const camera = new PerspectiveCamera();
    picture.render(renderer, scene, camera, 2);
    const first = picture.drawn!;
    expect(drawn.map((d) => d.target)).toEqual([first, null]);
    expect(drawn[0].object).toBe(scene);
    // The canvas's stencil too (the barrel's fallback draws through it), and three's own way to bring the light to the screen's colours.
    expect(first).toMatchObject({ width: 1440, height: 810, samples: 2, depthBuffer: true, stencilBuffer: true, isXRRenderTarget: true });
    expect([first.texture.colorSpace, first.texture.internalFormat]).toEqual([SRGBColorSpace, 'RGBA8']);
    resize(1080, 607);
    picture.render(renderer, scene, camera, 2);
    expect(picture.drawn).toBe(first);
    expect([first.width, first.height]).toEqual([1080, 607]);
    picture.render(renderer, scene, camera, 4);
    expect(picture.drawn).not.toBe(first);
    expect(picture.drawn!.samples).toBe(4);
    picture.dispose();
    expect(picture.drawn).toBeUndefined();
  });
});
