import { Group, Texture, TextureLoader } from 'three';
import { expect, it, vi } from 'vitest';
import { beachMaterials } from './BeachMaterials';

it('loads only the requested maps, lights the counter at dusk and ignores late loads', () => {
  const requests: string[] = [];
  const pending: (() => void)[] = [];
  const loader = vi.spyOn(TextureLoader.prototype, 'load').mockImplementation((url, done) => {
    requests.push(url);
    const texture = new Texture<HTMLImageElement>();
    pending.push(() => done?.(texture));
    return texture;
  });
  try {
    const root = new Group();
    const grain = new Texture();
    const bar = beachMaterials(root, grain, 0.1);
    bar.setDetail('low');
    expect(requests).toHaveLength(0);
    bar.setDetail('medium');
    expect(requests).toEqual(['/assets/medao/wood-1k.jpg', '/assets/medao/sand-1k.jpg']);
    expect(root.children).toHaveLength(0);
    bar.setDetail('high');
    expect(root.children).toHaveLength(1);
    bar.setDetail('ultra');
    bar.setDetail('ultra');
    expect(root.children).toHaveLength(3);
    expect(requests).toHaveLength(10);
    expect(requests.slice(-4).every(url => url.includes('2k'))).toBe(true);
    pending.slice(-4).forEach(load => load());
    expect(bar.wood.normalMap).toBeInstanceOf(Texture);
    expect(bar.sand.map?.anisotropy).toBe(8);
    bar.setDetail('low');
    pending.slice(0, 6).forEach(load => load());
    expect(bar.wood.map).toBe(grain);
    expect(bar.sand.normalMap).toBeNull();
    expect(root.children).toHaveLength(0);
    bar.dispose();
    const day = beachMaterials(root, grain, 0.8);
    day.setDetail('ultra');
    expect(root.children).toHaveLength(0);
    day.dispose();
  } finally {
    loader.mockRestore();
  }
});
